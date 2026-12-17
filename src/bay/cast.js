import * as T from '../../vendor/three.module.min.js';

const companies = new WeakMap();

// All actors in a trip share the same packed geometry and animation samples.
export async function readCast(file) {
  const response = await fetch('assets/materials/' + file + '.bin');
  if (!response.ok) throw new Error('Missing character meshes');
  const bytes = window.DecompressionStream
    ? await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : (await import('../../vendor/gunzip.js')).gunzipSync(new Uint8Array(await response.arrayBuffer()))
        .buffer;
  const length = new DataView(bytes).getUint32(0, true);
  const index = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length)));
  const view = (Type, start, count) => new Type(bytes, 4 + length + start, count);
  const models = {};
  for (const [id, info] of Object.entries(index)) {
    const { n, count, rig } = info;
    const geometry = new T.BufferGeometry();
    const floats = (key, array, size, scale) =>
      geometry.setAttribute(key, new T.BufferAttribute(Float32Array.from(array, scale), size));
    floats('position', view(Int16Array, info.xyz, n * 3), 3, (v) => v / 10000);
    floats('color', view(Uint8Array, info.rgb, n * 3), 3, (v) => (v / 255) ** 2);
    const uvScale = info.repeat ? 1024 : 32767;
    floats('uv', view(Int16Array, info.st, n * 2), 2, (v) => v / uvScale);
    geometry.setAttribute('normal', new T.BufferAttribute(view(Int8Array, info.normal, n * 3), 3, true));
    geometry.setAttribute('skinIndex', new T.BufferAttribute(view(Uint8Array, info.joints, n * 4), 4));
    geometry.setAttribute(
      'skinWeight',
      new T.BufferAttribute(view(Uint8Array, info.weights, n * 4), 4, true)
    );
    geometry.setIndex(new T.BufferAttribute(view(Uint16Array, info.faces, count), 1));
    for (const name of ['blink', 'smile', 'curl']) {
      if (!info[name]) continue;
      const delta = view(Int16Array, ...info[name]);
      const xyz = new Float32Array(n * 3);
      for (let i = 0; i < delta.length; i += 4) {
        const to = delta[i] * 3;
        for (let k = 0; k < 3; k++) xyz[to + k] = delta[i + 1 + k] / 24000;
      }
      const attr = new T.BufferAttribute(xyz, 3);
      attr.name = name;
      geometry.morphTargetsRelative = true;
      (geometry.morphAttributes.position ??= []).push(attr);
    }
    const clips = {};
    for (const [name, [start, frames, bones]] of Object.entries(info.clips ?? {})) {
      const poses = view(Int16Array, start, frames * bones.length * 7);
      clips[name] = { frames, bones, poses };
    }
    const palette = info.palette && view(Uint8Array, info.palette, n);
    models[id] = { geometry, rig, clips, palette, cycle: info.cycle, texture: info.tex };
  }
  return models;
}

export function prepareCast(scene, maps) {
  companies.set(scene, maps);
}

// Change only the cloth and hair colours. Share the skin, weights, expressions and clips.
function wardrobe(model, shades) {
  const { geometry, palette } = model;
  const colors = shades.map((c) => new T.Color(c));
  const copy = new T.BufferGeometry();
  copy.index = geometry.index;
  copy.attributes = { ...geometry.attributes };
  copy.morphAttributes = geometry.morphAttributes;
  copy.morphTargetsRelative = geometry.morphTargetsRelative;
  const color = geometry.attributes.color.clone();
  for (let i = 0; i < palette.length; i++) {
    if (!palette[i]) continue;
    const c = colors[palette[i] - 1];
    color.setXYZ(i, c.r * color.getX(i), c.g * color.getY(i), c.b * color.getZ(i));
  }
  copy.setAttribute('color', color);
  return copy;
}

export function actor(parent, type, name = type, shades) {
  let scene = parent;
  while (scene.parent) scene = scene.parent;
  const maps = companies.get(scene);
  const model = maps.cast[type];
  const { rig, clips, texture, cycle } = model;
  const geometry = shades ? wardrobe(model, shades) : model.geometry;
  const root = new T.Group();
  root.name = name;
  const joints = {},
    bones = [],
    offsets = [];
  for (const [key, owner, x, y, z] of rig) {
    const bone = new T.Bone();
    bone.name = key;
    bone.position.set(x, y, z);
    (bones[owner] ?? root).add(bone);
    joints[key] = bone;
    bones.push(bone);
    offsets.push(bone.position.clone());
  }
  root.updateMatrixWorld(true);
  const material = new T.MeshStandardMaterial({
    roughness: 0.81,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: shades ? 0.32 : 0,
    map: maps[texture] ?? null
  });
  const mesh = new T.SkinnedMesh(geometry, material);
  mesh.bind(new T.Skeleton(bones), new T.Matrix4());
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.layers.enable(1);
  // A swinging arm or tail can extend past its rest bounds. Cull the actor as a whole.
  mesh.frustumCulled = false;
  root.add(mesh);
  parent.add(root);

  function reset() {
    for (let i = 0; i < bones.length; i++) {
      bones[i].position.copy(offsets[i]);
      bones[i].quaternion.identity();
    }
  }
  // Sample by story time or distance, so a pause, a cut or a seek never advances the pose.
  const v = new T.Vector3(),
    a = new T.Quaternion(),
    b = new T.Quaternion();
  function play(clip, phase, weight = 1) {
    if (weight <= 0) return;
    const { frames, bones: tracks, poses } = clips[clip];
    const sample = (phase - Math.floor(phase)) * frames;
    const left = Math.floor(sample),
      blend = sample - left;
    let i = left * tracks.length * 7,
      j = ((left + 1) % frames) * tracks.length * 7;
    for (const k of tracks) {
      const bone = bones[k];
      v.set(
        poses[i] + blend * (poses[j] - poses[i]),
        poses[i + 1] + blend * (poses[j + 1] - poses[i + 1]),
        poses[i + 2] + blend * (poses[j + 2] - poses[i + 2])
      )
        .multiplyScalar(0.0001)
        .add(offsets[k]);
      bone.position.lerp(v, weight);
      a.fromArray(poses, i + 3).normalize();
      b.fromArray(poses, j + 3).normalize();
      bone.quaternion.slerp(a.slerp(b, blend), weight);
      i += 7;
      j += 7;
    }
  }
  return { root, mesh, joints, reset, play, cycle };
}
