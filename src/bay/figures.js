import * as T from '../../vendor/three.module.min.js';
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import {
  group,
  oval,
  bar,
  tube,
  surface,
  disk,
  ring,
  star,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';

const { sin, cos, sqrt, max } = Math;
const sides = [-1, 1];
const ink = 0x24212a,
  linen = 0xffedce,
  brass = 0xf1ad3e,
  red = 0xb72622;

export function joint(parent, x = 0, y = 0, z = 0) {
  const part = new T.Bone();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}

// Keep the joints. Bake the rigid pieces and their different pigments into one draw per figure.
export function bind(root, name) {
  const bones = [root],
    parts = [],
    remove = [];
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  root.traverse((part) => {
    if (part.isBone) bones.push(part);
    if (!part.isMesh) return;
    let hinge = part.parent;
    while (hinge !== root && !hinge.isBone) hinge = hinge.parent;
    const slot = bones.indexOf(hinge);
    const geo = part.geometry;
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld));
    const { position, normal } = geo.attributes;
    const n = position.count;
    const rgb = new Float32Array(3 * n),
      slots = new Uint8Array(4 * n),
      weights = new Uint8Array(4 * n);
    const pigment = new T.Color(part.material);
    for (let i = 0; i < n; i++) {
      const shade = 0.887 + 0.113 * normal.getY(i);
      rgb[3 * i] = pigment.r * shade;
      rgb[3 * i + 1] = pigment.g * shade;
      rgb[3 * i + 2] = pigment.b * shade;
      slots[i * 4] = slot;
      weights[i * 4] = 255;
    }
    const uv = geo.attributes.uv;
    for (let i = 0; i < n; i++)
      uv.setXY(
        i,
        (position.getX(i) + 0.69 * position.getZ(i)) * 1.51,
        (position.getY(i) - 0.41 * position.getZ(i)) * 1.51
      );
    if (!geo.index) geo.setIndex(Array.from({ length: n }, (_, i) => i));
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3));
    geo.setAttribute('skinIndex', new T.BufferAttribute(slots, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(weights, 4, true));
    parts.push(geo);
    remove.push(part);
  });
  for (const part of remove) part.removeFromParent();
  const geometry = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  const surface = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, side: T.DoubleSide });
  const body = new T.SkinnedMesh(geometry, surface);
  const rest = bones.map((b) => b.matrixWorld.clone().invert().multiply(root.matrixWorld));
  body.bind(new T.Skeleton(bones, rest), new T.Matrix4());
  body.castShadow = body.receiveShadow = true;
  body.layers.enable(1);
  // A swinging arm or tail can extend past the rest bounds. Cull the whole actor in the view pass.
  body.frustumCulled = false;
  root.name = name;
  root.add(body);
  return root;
}

function section(g, color, profile, folds = 0) {
  surface(g, color, 16, profile.length - 1, (u, v) => {
    const [y, rx, rz, z = 0] = profile[Math.round(v * (profile.length - 1))];
    const a = TAU * u,
      r = 1 + folds * sin(7 * a + 0.9 * v) * sin(v * Math.PI);
    return [r * rx * sin(a), y, z + r * rz * cos(a)];
  });
}

function face(head, { skin, hair, hat, coat, child, braid, beard }) {
  const watch = joint(head, 0, 0, 0.001);
  const cap = hat === 'guard';
  const brim = hat === 'rain';
  const bun = hat === 'bow';
  const flush = new T.Color(skin).lerp(new T.Color(0xd46a48), 0.43);
  section(head, skin, [
    [-0.156, 0.019, 0.027, 0.039],
    [-0.148, 0.061, 0.061, 0.032],
    [-0.106, 0.108, 0.103, 0.015],
    [-0.054, 0.129, 0.124, 0.011],
    [0.022, 0.137, 0.129],
    [0.104, 0.13, 0.115],
    [0.15, 0.095, 0.089],
    [0.17, 0, 0]
  ]);
  oval(head, hair, [0, 0.047, -0.045], [0.152, 0.163, 0.128], [-0.32, 0, 0], 16);
  if (beard) {
    oval(head, hair, [0, -0.106, 0.028], [0.133, 0.096, 0.112], [0.07, 0, 0], 14);
    for (let j = -2; j <= 2; j++)
      oval(
        head,
        hair,
        [j * 0.033, -0.157, 0.081],
        [0.033, 0.046 - 0.005 * Math.abs(j), 0.039],
        [0.04, 0, j * 0.06],
        9
      );
  }
  for (const s of sides) {
    oval(head, skin, [s * 0.132, -0.023, -0.01], [0.029, 0.046, 0.023], null, 10);
    oval(head, flush, [s * 0.139, -0.022, 0.009], [0.013, 0.028, 0.007], null, 8);
    oval(head, hair, [s * 0.124, 0.044, -0.002], [0.024, 0.071, 0.074], [0.23, 0, 0], 12);
    oval(head, flush, [s * 0.082, -0.056, 0.107], [0.033, 0.017, 0.007], [0, s * 0.58, 0.131 * s], 12);
    const x = s * 0.056;
    oval(watch, ink, [x, -0.011, 0.125], [0.011, child ? 0.016 : 0.013, 0.0076], [0, s * 0.34, 0], 10);
    oval(watch, linen, [x + 0.002, -0.006, 0.132], [0.003, 0.003, 0.0024], null, 6);
    tube(
      head,
      hair,
      [
        [x - s * 0.023, 0.017, 0.127],
        [x, 0.026, 0.122],
        [x + s * 0.021, 0.021, 0.111]
      ],
      0.005,
      false,
      5,
      5
    );
    if (beard)
      oval(head, hair, [s * 0.034, -0.077, 0.14], [0.054, 0.021, 0.024], [0, 0.2 * s, -0.23 * s], 10);
    if (braid) {
      for (let j = 0; j < 5; j++)
        oval(
          head,
          hair,
          [s * (0.124 + 0.009 * (j % 2)), -0.05 - j * 0.041, -0.083 + j * 0.005],
          [0.04 - j * 0.003, 0.048, 0.045],
          null,
          9
        );
      oval(head, red, [s * 0.127, -0.208, -0.057], [0.042, 0.014, 0.042], null, 8);
    }
  }
  oval(head, skin, [0, -0.046, 0.134], [0.022, 0.022, 0.021], [0.2, 0, 0], 12);
  tube(
    head,
    0x844339,
    [
      [-0.028, -0.085, 0.129],
      [0, -0.092, 0.131],
      [0.028, -0.085, 0.129]
    ],
    0.0042,
    false,
    8,
    5
  );
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.405;
    oval(
      head,
      hair,
      [0.124 * sin(a), 0.074 + 0.014 * sin(4 * a), 0.109 * cos(a)],
      [0.061, 0.037, 0.033],
      [-0.1, a, 0.32],
      10
    );
  }
  if (bun) {
    oval(head, hair, [0, 0.145, -0.143], [0.101, 0.088, 0.09], null, 14);
    for (const s of sides)
      oval(head, red, [s * 0.058, 0.19, -0.068], [0.073, 0.041, 0.045], [0, 0, s * 0.4], 10);
    return watch;
  }
  const cover = group(head, [0, 0.097, 0], [hat === 'straw' ? -0.172 : 0.09, 0, -0.036]);
  const wool = hat === 'wool';
  const color = cap ? 0x193246 : brim ? coat : wool ? red : 0x96673f;
  if (!wool) cover.scale.set(1.08, 1.08, 1.124);
  if (wool) {
    oval(cover, color, [0, 0.047, 0], [0.162, 0.124, 0.153], null, 16);
    disk(cover, 0x941b14, [0, 0.015, 0], 0.166, 0.072, null, 0.159, 20);
    for (let j = 0; j < 20; j++) {
      const a = (j * TAU) / 20;
      bar(
        cover,
        color,
        [0.16 * sin(a), -0.014, 0.16 * cos(a)],
        [0.166 * sin(a), 0.046, 0.166 * cos(a)],
        0.006,
        0.006,
        5
      );
    }
    oval(cover, linen, [0, 0.18, -0.045], [0.054, 0.054, 0.054], null, 10);
  } else {
    if (cap) {
      disk(cover, ink, [0, 0.011, 0], 0.159, 0.062, null, 0.148, 22);
      oval(cover, ink, [0, -0.016, 0.134], [0.147, 0.016, 0.105], [-0.086, 0, 0], 16);
      disk(cover, color, [0, 0.064, -0.008], 0.192, 0.093, null, 0.158, 22);
      disk(cover, brass, [0, 0.036, 0], 0.17, 0.012, null, 0.168, 24);
      star(cover, brass, [0, 0.059, 0.181], 0.035, 0.008);
    } else {
      section(cover, color, [
        [-0.038, 0.246, 0.256, -0.026],
        [0.014, 0.18, 0.176],
        [0.019, 0.15, 0.149],
        [0.094, 0.139, 0.129],
        [0.128, 0.074, 0.071],
        [0.13, 0, 0]
      ]);
      disk(cover, brim ? 0xce7620 : red, [0, 0.033, 0], 0.151, 0.025, null, 0.155, 22);
    }
  }
  return watch;
}

function limb(root, color, length, radius, cuff) {
  const limb = joint(root);
  oval(limb, color, [0, -0.026, 0], [radius, radius, radius], null, 10);
  oval(limb, color, [0, -length + 0.026, 0], [radius * 0.82, radius * 0.85, radius * 0.82], null, 10);
  bar(limb, color, [0, -0.045, 0], [0, -length + 0.018, 0], radius, radius * 0.782, 12);
  if (cuff)
    bar(limb, cuff, [0, -length + 0.079, 0], [0, -length + 0.024, 0], radius * 0.87, radius * 0.831, 12);
  return limb;
}

const down = V(0, -1, 0);
function bend(upper, lower, origin, tip, length, pole) {
  const line = tip.clone().sub(origin);
  const d = line.length();
  line.normalize();
  const normal = pole.addScaledVector(line, -pole.dot(line)).normalize();
  const hinge = origin
    .clone()
    .lerp(tip, 0.5)
    .addScaledVector(normal, sqrt(max(0.00009, length * length - d * d * 0.25)));
  upper.position.copy(origin);
  lower.position.copy(hinge);
  for (const [part, to] of [
    [upper, hinge],
    [lower, tip]
  ]) {
    const vector = to.clone().sub(part.position);
    part.scale.y = vector.length() / length;
    part.quaternion.setFromUnitVectors(down, vector.normalize());
  }
}

// All poses face local +Z. Grip targets are in the jacket's coordinates.
export function person(parent, style) {
  const { coat, child = false, hat, skin = 0xe6a078, trim = linen, legs = 0x304353, hair = 0x673c26 } = style;
  const root = group(parent),
    body = joint(root, 0, 0.85, 0),
    head = joint(body, 0, 0.739, 0.018);
  const dark = new T.Color(coat).multiplyScalar(0.59);
  const worker = hat === 'guard' || hat === 'rain';
  const boot = 0x452a24;
  if (child) head.scale.setScalar(1.19);
  const eyes = face(head, { ...style, hair, skin });
  const phase = style.name.length * 0.736 + style.name.charCodeAt(0) * 0.322;
  section(
    body,
    coat,
    [
      [-0.077, 0, 0],
      [-0.076, 0.248, 0.18],
      [-0.045, 0.246, 0.176],
      [0.16, 0.19, 0.143],
      [0.365, 0.218, 0.14],
      [0.472, 0.23, 0.123],
      [0.533, 0.202, 0.094],
      [0.557, 0.112, 0.082],
      [0.559, 0, 0]
    ],
    0.039
  );
  section(body, dark, [
    [-0.074, 0.25, 0.182],
    [-0.048, 0.25, 0.182]
  ]);
  disk(body, skin, [0, 0.574, 0], 0.082, 0.159, null, 0.088, 12);
  tube(
    body,
    dark,
    [
      [0, -0.09, 0.161],
      [0, 0.17, 0.143],
      [0, 0.36, 0.146],
      [0, 0.535, 0.09]
    ],
    0.009,
    false,
    13,
    6
  );
  for (let i = 0; i < 4; i++)
    oval(body, brass, [0.003, 0.021 + i * 0.119, 0.153], [0.013, 0.013, 0.008], null, 7);
  for (const s of sides) {
    if (worker) {
      tube(
        body,
        dark,
        [
          [s * 0.068, 0.079, 0.14],
          [s * 0.14, 0.128, 0.108],
          [s * 0.164, 0.167, 0.084]
        ],
        0.013,
        false,
        6,
        6
      );
      if (hat === 'guard')
        bar(body, brass, [s * 0.093, 0.543, 0], [s * 0.236, 0.504, 0.003], 0.014, 0.018, 8);
    }
  }
  if (style.apron) {
    section(body, 0xc0c7ac, [
      [-0.19, 0.273, 0.268, 0.022],
      [-0.175, 0.269, 0.261, 0.022],
      [0.03, 0.246, 0.208],
      [0.147, 0.203, 0.151]
    ]);
    section(body, trim, [
      [0.13, 0.207, 0.158],
      [0.17, 0.204, 0.156]
    ]);
    for (const s of sides)
      tube(
        body,
        trim,
        [
          [s * 0.158, 0.144, 0.097],
          [s * 0.142, 0.393, 0.117],
          [s * 0.127, 0.547, 0.038]
        ],
        0.024,
        false,
        6
      );
  }
  if (!style.noScarf) {
    const scarf = hat === 'guard' ? 0xc8361c : trim;
    const collar = ring(body, scarf, [0, 0.538, 0], 0.115, 0.039, [H + 0.153, 0, 0], 16);
    collar.scale.x = 1.173;
    tube(
      body,
      scarf,
      [
        [0.065, 0.522, 0.113],
        [0.068, 0.443, 0.161],
        [0.102, 0.368, 0.143],
        [0.076, 0.26, 0.159]
      ],
      0.039,
      false,
      10
    );
  }
  if (hat === 'guard' || hat === 'rain') {
    const badge = joint(body, -0.114, 0.36, 0.125);
    badge.rotation.y = -0.34;
    disk(badge, brass, [0, 0, 0], 0.044, 0.009, [H, 0, 0], 0.044, 14);
    star(badge, linen, [0, 0, 0.007], 0.03, 0.008);
  }
  const limbs = sides.map((s) => {
    const upper = limb(body, coat, 0.322, 0.09),
      lower = limb(body, coat, 0.322, 0.077, hat === 'guard' ? brass : dark);
    const hand = joint(body);
    oval(hand, skin, [0, 0, 0], [0.047, 0.071, 0.055], null, 12);
    oval(hand, skin, [-s * 0.03, 0.011, 0.036], [0.025, 0.044, 0.026], [0.23, 0, s * 0.26], 9);
    const thigh = limb(root, legs, 0.392, 0.097),
      shin = limb(root, legs, 0.392, 0.082, boot),
      foot = joint(root);
    oval(foot, boot, [0, 0.07, 0.046], [0.088, 0.077, 0.155], [0.14, 0, 0], 12);
    oval(foot, ink, [0, 0.026, 0.053], [0.091, 0.029, 0.16], null, 12);
    disk(foot, boot, [0, 0.129, -0.011], 0.082, 0.086, null, 0.078, 12);
    return { s, upper, lower, hand, thigh, shin, foot };
  });
  bind(root, style.name);
  root.userData.seated = !!style.seated;
  root.scale.setScalar(style.scale ?? (child ? 0.733 : 1));
  function pose(
    t,
    {
      stride = 0,
      walk = 0,
      wave = 0,
      sit = 0,
      crouch = 0,
      lean = 0,
      turn = 0,
      nod = 0,
      left = null,
      right = null
    } = {}
  ) {
    const breath = 0.005 * sin(2.5 * t + phase);
    const bob = 0.024 * walk * Math.cos(stride * 2);
    body.position.set(
      0.028 * walk * cos(stride),
      0.85 - 0.347 * crouch - 0.476 * sit + breath + bob,
      0.042 * crouch
    );
    body.rotation.set(
      lean + 0.247 * crouch + 0.062 * walk,
      0.074 * walk * sin(stride),
      -0.024 * walk * cos(stride)
    );
    head.rotation.set(
      nod - 0.5 * body.rotation.x + 0.021 * sin(t * 2.08),
      turn + 0.031 * sin(t * 1.94),
      -0.054 * sin(t * 1.363)
    );
    eyes.scale.y = 1 - 0.96 * Math.pow(max(0, cos(t * 1.485 + phase)), 340);
    for (const { s, upper, lower, hand, thigh, shin, foot } of limbs) {
      const step = s * sin(stride) * walk;
      const swing = max(0, -s * cos(stride)) * walk;
      const goal = V(s * 0.278, -0.149 + 0.052 * Math.abs(step), 0.15 + 0.287 * step + 0.112 * crouch);
      const grip = s === 1 ? right : left;
      if (grip) goal.set(...grip);
      if (s === 1 && wave)
        goal.lerp(V(0.449 + 0.118 * sin(5.96 * t), 0.935 + 0.031 * cos(t * 5.96), 0.257), wave);
      bend(upper, lower, V(s * 0.219, 0.461, 0), goal, 0.322, V(s * 0.43, -0.75, -1));
      hand.position.copy(goal);
      hand.rotation.x = -0.45 * wave;
      if (style.seated) foot.position.set(0.135 * s, 0.297, 0.468);
      else foot.position.set(0.124 * s, 0.124 * swing, -0.295 * step - 0.011 + 0.223 * crouch * s);
      if (sit) {
        foot.position.x += s * 0.067 * sit;
        foot.position.z += 0.492 * sit;
      }
      foot.rotation.x = 0.214 * swing + 0.27 * sit;
      const socket = body.position.clone().add(V(0.102 * s, -0.008, 0));
      bend(thigh, shin, socket, foot.position.clone().add(V(0, 0.097, 0)), 0.392, V(s * 0.26, 0, 1));
    }
  }
  return { root, head, pose, hands: limbs.map((l) => l.hand) };
}
