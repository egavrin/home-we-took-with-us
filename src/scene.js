import * as T from '../vendor/three.module.min.js';
import { distance, smooth, STILL } from './routes.js';
import { firstDissolve, sequence, positionCamera } from './direction.js';
import { canopyShadows, skyShader, skyVertex } from './world/light.js';
import { details } from './world/places.js';
import { ground } from './world/terrain.js';
import { instances } from './world/growth.js';
import { riverside } from './world/trees.js';
import { pinewood, foothills, coastline, islandPines, valleyPines } from './world/pines.js';
import { verge, skerries } from './world/verge.js';
import { buildBody } from './camper/coachwork.js';
import { buildCabin } from './camper/cabin.js';
import { glazing } from './camper/glass.js';
import { finishes } from './camper/materials.js';
import { occlusion, shadeCamper } from './camper/shading.js';
import { lastLight } from './camper/last-light.js';
import { berth, nightLight } from './vehicles/berth.js';
import { buildTrain } from './vehicles/train.js';
import { buildLaunch } from './vehicles/launch.js';
import { weathering } from './vehicles/finishes.js';
import { clipMirror, soundings, windSea } from './world/waves.js';

const vegetation = {
  river: riverside,
  forest: pinewood,
  lake: foothills,
  sunset: coastline,
  train: valleyPines,
  boat: islandPines
};
const loader = new T.TextureLoader();
const vec = (x, y, z) => new T.Vector3(x, y, z);

export async function pictures(route, onFile) {
  const maps = {};
  async function load(name, file, print = false) {
    let tex;
    try {
      tex = await loader.loadAsync('assets/' + file);
    } catch (error) {
      if (!print) throw error;
      tex = await loader.loadAsync('assets/selector/van.webp');
    }
    if (print) tex.colorSpace = T.SRGBColorSpace;
    else tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    maps[name] = tex;
  }
  const files = [
    ...['ground', 'earth', 'gravel', 'noise', 'pasture', 'hay'].map((name) =>
      load(name, 'scene/' + name + '.webp')
    ),
    ...['oak', 'check', 'moss', 'leather', 'fleece', 'canopy'].map((name) =>
      load(name, 'materials/' + name + '.webp')
    ),
    route.mountains
      ? fetch('assets/scene/bernese.bin').then(async (response) => {
          if (!response.ok) throw new Error('Missing mountain relief');
          maps.alps = new Int16Array(await response.arrayBuffer());
        })
      : null,
    load('skyMap', 'scene/' + (route.skyMap ?? (route.id === 'river' ? 'afterlight' : 'skyMap')) + '.webp'),
    ...(route.berth
      ? [
          load('spruce', 'materials/pine.png'),
          load('aspen', 'materials/aspen.png'),
          ...['masonry', 'siding', 'slates', 'outcrop', 'enamel', 'varnish'].map((name) =>
            load(name, 'materials/' + name + '.webp')
          ),
          route.viaduct ? load('powder', 'materials/powder.webp') : null
        ]
      : []),
    load('irradiance', 'materials/' + (route.berth ? route.id : 'last') + '-light.webp'),
    load('knit', 'materials/knit.webp'),
    load('gneiss', 'materials/gneiss.webp'),
    load('bark', route.id === 'river' ? 'scene/bark.webp' : 'materials/pine.webp'),
    load(route.id, 'personal/' + route.id + '.jpg', true),
    ...route.gallery.map((name) => load(name, 'personal/album/' + name + '.jpg', true)),
    occlusion(route.berth ? route.id : 'camper').then((result) => {
      maps.bake = result;
    })
  ].filter(Boolean);
  await Promise.all(
    files.map(async (file) => {
      await file;
      onFile?.(files.length);
    })
  );
  return maps;
}

export function makeRenderer(canvas, capture = false) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: capture,
    powerPreference: 'high-performance'
  });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.autoClear = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.255;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  return renderer;
}

// A small light probe for metal and glass. The visible sky and the landscape are rendered separately.
function eveningProbe(route) {
  const w = 256,
    h = 128,
    pixels = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = (x / w - 0.5) * Math.PI * 2;
      const elevation = (y / h - 0.5) * Math.PI;
      const ridge = 0.107 + 0.063 * Math.sin(a * 8) + 0.035 * Math.sin(a * 21) + 0.026 * Math.cos(a * 50);
      const brightness = Math.max(0, Math.cos(a + 1.57 - route.sun[0])) ** 13;
      const warm = [1, 0.786, 0.507],
        earth = [0.42, 0.373, 0.281],
        leaves = [0.19, 0.25, 0.159];
      const c = elevation > ridge ? route.sky : elevation < -0.164 ? earth : leaves;
      const scatter =
        smooth(0.98, 0.062, Math.abs(elevation)) *
        (0.51 + 0.44 * brightness) *
        (elevation > ridge ? 1 : 0.21);
      for (let i = 0; i < 3; i++) pixels[(y * w + x) * 4 + i] = 255 * (c[i] + (warm[i] - c[i]) * scatter);
      pixels[(y * w + x) * 4 + 3] = 255;
    }
  const map = new T.DataTexture(pixels, w, h);
  map.mapping = T.EquirectangularReflectionMapping;
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

export function createTrip(renderer, route, maps, compact = false) {
  const rail = route.id === 'train',
    sea = route.id === 'boat';
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 16 / 9, 0.029, 2960);
  camera.rotation.order = 'YXZ';
  const mirror = camera.clone();
  mirror.layers.set(1);
  const probe = eveningProbe(route);
  scene.environment = probe;
  scene.environmentIntensity = 0.859;
  const [az, elev] = route.sun;
  const [turn, fall, attenuation] = route.dusk;
  const sunDir = vec(Math.sin(az), Math.tan(elev), -Math.cos(az)).normalize();
  const uniforms = {
    seconds: { value: 0 },
    warmth: { value: 0 },
    vehicle: { value: vec(0, 0, 0) },
    course: { value: new T.Vector2() },
    speed: { value: 0 },
    end: { value: route.length },
    roadWidth: { value: route.width },
    sunDir: { value: sunDir },
    treeMatrix: { value: new T.Matrix4() },
    shadows: { value: null },
    contact: { value: null },
    blue: { value: vec(...route.sky) },
    mist: { value: vec(...route.haze) },
    grass: { value: vec(...route.grass) },
    density: { value: route.fog },
    timber: { value: route.timber },
    mountains: { value: route.mountains },
    coast: { value: route.coast ? 1 : 0 },
    waterline: { value: Number.isFinite(route.water) ? route.water : -1000 },
    waterColor: { value: route.mountains ? vec(0.118, 0.327, 0.448) : vec(0.153, 0.32, 0.346) },
    lens: { value: new T.Vector2() },
    orientation: { value: new T.Matrix3() }
  };
  for (const [k, v] of Object.entries(maps))
    if (v?.isTexture) uniforms[k === 'canopy' ? 'leafTile' : k] = { value: v };
  const seaState = route.berth ? windSea(route.seed, compact) : null;
  if (seaState) {
    uniforms.swell = { value: seaState.texture };
    uniforms.bottomChart = { value: soundings(route) };
    if (rail) uniforms.viaduct = { value: new T.Vector2(...route.viaduct) };
  }
  const underwater = sea ? new T.WebGLRenderTarget(compact ? 384 : 768, compact ? 216 : 432) : null;
  if (underwater) uniforms.submerged = { value: underwater.texture };
  const reflection = Number.isFinite(route.water)
    ? new T.WebGLRenderTarget(compact ? 384 : 768, compact ? 216 : 432)
    : null;
  if (seaState) {
    reflection.setSize(compact ? 528 : 1152, compact ? 296 : 648);
    reflection.texture.minFilter = T.LinearMipmapLinearFilter;
    reflection.texture.generateMipmaps = true;
  }
  uniforms.reflected = { value: reflection?.texture };
  uniforms.puddles = { value: route.creek ? reflection.texture : null };

  const arch = new T.HemisphereLight(route.timber ? 0xdef2ff : 0xf4e1df, 0xe2bc9f, 1.336);
  const sun = new T.DirectionalLight(route.coast ? 0xffb779 : 0xffd5a4, route.sunlight);
  if (route.coast) {
    arch.color.setHex(0xf6d8d1);
    arch.groundColor.setHex(0xd9ad95);
  }
  sun.castShadow = true;
  const resolution = compact ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution, resolution);
  const radius = rail ? 15.4 : sea ? 4.65 : 3.71;
  const lightDistance = rail ? 22.2 : 8.48;
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    bottom: -radius,
    top: radius,
    near: 1.9,
    far: rail ? 2 * lightDistance - 0.46 : 16.5
  });
  sun.shadow.bias = -0.00012;
  sun.shadow.normalBias = 0.0034;
  // The shadow pass populates this texture just before ground and plants are drawn.
  uniforms.camperMap = {
    get value() {
      return sun.shadow.map?.texture ?? null;
    }
  };
  uniforms.camperMatrix = { value: sun.shadow.matrix };

  ground(scene, route, uniforms, maps.alps, compact);
  const scenery = details(scene, route, uniforms);
  const { distribute, finish } = instances(scene, uniforms);
  const layout = { route, distribute, compact };
  vegetation[route.id](layout);
  if (sea) skerries(layout);
  else verge(layout);
  finish();
  const shadow = canopyShadows(renderer, scene, uniforms, compact);
  scene.add(arch, sun, sun.target);
  const vehicle = new T.Group();
  scene.add(vehicle);
  const materials = finishes(maps);
  const build = rail ? buildTrain : sea ? buildLaunch : buildBody;
  const roll = build(vehicle, materials, route, maps, scene, uniforms);
  // Integrate the centerline length so rolling distance follows the bend and the grade.
  const length = new Float64Array(route.length + 2);
  for (let i = 1; i < length.length; i++) {
    length[i] =
      length[i - 1] + Math.hypot(1, route.path(i) - route.path(i - 1), route.road(i) - route.road(i - 1));
  }
  const cabin = route.berth
    ? berth(vehicle, materials, maps, route)
    : buildCabin(vehicle, materials, maps, route);
  if (route.berth) weathering(materials, maps);
  const evening = route.berth
    ? nightLight(cabin, materials, route, maps)
    : lastLight(vehicle, cabin, maps, materials.light, route);
  shadeCamper(vehicle, maps.bake, uniforms);

  const quad = new T.PlaneGeometry(2, 2);
  function screen(vertexShader, fragmentShader, transparent = false) {
    const item = new T.Mesh(
      quad,
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent,
        depthWrite: false,
        depthTest: false
      })
    );
    item.frustumCulled = false;
    item.layers.enable(1);
    return item;
  }
  const sky = screen(skyVertex, skyShader);
  if (route.berth) {
    // Compile the wake and the snow only for the journeys that use them.
    const defines = rail ? { BY_RAIL: 1 } : { AT_SEA: 1 };
    sky.material.defines = defines;
    materials.window.defines = defines;
    scene.traverse((o) => {
      if (o.material?.isShaderMaterial) Object.assign(o.material.defines, defines);
    });
    arch.layers.enable(1);
    sun.layers.enable(1);
    vehicle.traverse((o) => {
      if (o.isMesh && o.parent !== cabin && o.parent?.parent !== cabin && !o.material.transparent)
        o.layers.enable(1);
    });
  }
  let frame = null;
  uniforms.previous = { value: null };
  uniforms.mixRatio = { value: 0 };
  const dissolve = screen(
    'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    'varying vec2 st;uniform sampler2D previous;uniform float mixRatio;void main(){gl_FragColor=vec4(texture2D(previous,st).rgb,mixRatio);}',
    true
  );
  const sections = scene.children.filter((item) => item.userData.section);
  const orient = (eye) => {
    eye.updateMatrixWorld();
    uniforms.orientation.value.setFromMatrix4(eye.matrixWorld);
    uniforms.lens.value.set(1 / eye.projectionMatrix.elements[0], 1 / eye.projectionMatrix.elements[5]);
  };
  sun.position.copy(sunDir).multiplyScalar(lightDistance);
  const windows = glazing(renderer, scene, vehicle, materials.window, sky, route, orient, compact);
  let updateShadow;
  const view = (eye, target) => {
    orient(eye);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(sky, eye);
    renderer.shadowMap.needsUpdate = !target && updateShadow;
    if (!target) updateShadow = false;
    renderer.render(scene, eye);
  };
  function render(which, t, look) {
    windows.inside.value = which === 'seat' || which === 'room' || which === 'footplate';
    const frame = renderer.domElement;
    camera.aspect = frame.width / frame.height;
    positionCamera(camera, which, t, route, vehicle);
    camera.rotation.y += look?.x || 0;
    camera.rotation.x += look?.y || 0;
    for (const obj of sections) {
      const [a, b] = obj.userData.section;
      obj.visible = -camera.position.z > a && -camera.position.z < b;
    }
    if (reflection) {
      mirror.position.copy(camera.position);
      const roadSurface = route.road(-vehicle.position.z);
      const level = route.creek
        ? T.MathUtils.lerp(roadSurface, route.water, smooth(194, 248, -vehicle.position.z))
        : route.water;
      mirror.position.y = 2 * level - camera.position.y;
      mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      if (seaState) clipMirror(mirror, level);
      view(mirror, reflection);
    }
    if (underwater && uniforms.podVisible.value) {
      // Only the submerged part of the three swimmers needs the refraction pass.
      const alpha = renderer.getClearAlpha();
      const layers = camera.layers.mask;
      camera.layers.set(4);
      uniforms.submergedView.value = true;
      renderer.setRenderTarget(underwater);
      renderer.setClearAlpha(0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setClearAlpha(alpha);
      uniforms.submergedView.value = false;
      camera.layers.mask = layers;
    }
    view(camera, null);
  }
  function draw(t, manual = 0, look = null, transition = null) {
    const s = distance(t, route),
      x = route.path(s);
    const yaw = Math.atan((route.path(s + 2.5) - route.path(s - 2.5)) / 5);
    // Ease the last ripples, fireflies and lantern swing to rest before the held frame.
    const time = Math.min(t, STILL);
    const settling = route.coast ? 0 : Math.max(0, time - 169.8);
    uniforms.seconds.value = time - (settling * settling) / 2.8;
    seaState?.update(uniforms.seconds.value);
    scenery?.(uniforms.seconds.value);
    const dusk = smooth(5, 171, t);
    uniforms.warmth.value = dusk;
    const bearing = az + turn * dusk;
    const altitude = elev - fall * dusk;
    sunDir.set(Math.sin(bearing), Math.tan(altitude), -Math.cos(bearing)).normalize();
    vehicle.position.set(x, route.road(s) - 0.008, -s);
    const grade = ((route.road(s + 1.35) - route.road(s - 1.35)) * Math.cos(yaw)) / 2.7;
    vehicle.rotation.set(Math.atan(grade), -yaw, 0, 'YXZ');
    if (sea) seaState.floatHull(vehicle, yaw, dusk);
    uniforms.vehicle.value.copy(vehicle.position);
    uniforms.course.value.set(Math.cos(yaw), Math.sin(yaw));
    if (sea) uniforms.speed.value = smooth(2, 15, t) * (1 - smooth(105, 150, t));
    const curve = ((route.path(s + 2.5) + route.path(s - 2.5) - 2 * x) * Math.cos(yaw) ** 3) / 6.25;
    const i = Math.floor(s);
    roll(T.MathUtils.lerp(length[i], length[i + 1], s - i), Math.atan(2.706 * curve), uniforms.seconds.value);
    sun.target.position.copy(vehicle.position).y += 1.22;
    sun.position.copy(sun.target.position).addScaledVector(sunDir, lightDistance);
    sun.intensity = route.sunlight * (1 - attenuation * dusk);
    arch.intensity = 1.58 - 0.58 * dusk;
    scene.environmentIntensity = 0.92 - 0.33 * dusk;
    if (sea) {
      arch.color.setRGB(0.63, 0.762, 1);
      arch.groundColor.setRGB(0.497, 0.49, 0.539);
      arch.intensity = 1.72 - 0.93 * dusk;
      scene.environmentIntensity = 0.96 - 0.515 * dusk;
    }
    evening(uniforms.seconds.value, sunDir, dusk);
    if (route.coast) {
      sun.color.setRGB(1, 0.493 - 0.21 * dusk, 0.184 - 0.111 * dusk);
    } else {
      sun.color.setRGB(1, 0.692 - 0.328 * dusk, 0.426 - 0.289 * dusk);
    }
    shadow.update();
    updateShadow = true;
    const [a, b, weight] = sequence(t, manual, transition, route);
    render(a, t, look);
    if (b && weight > 0) {
      const { width, height } = renderer.domElement;
      if (!frame || frame.image.width !== width || frame.image.height !== height) {
        frame?.dispose();
        frame = new T.FramebufferTexture(width, height);
        uniforms.previous.value = frame;
      }
      renderer.copyFramebufferToTexture(frame);
      render(b, t, look);
      uniforms.mixRatio.value = 1 - weight;
      renderer.render(dissolve, camera);
    }
    // Let the compositor hold the finished picture while the score fades.
    return t >= STILL && !b && !look?.x && !look?.y;
  }

  return {
    draw,
    warmUp() {
      // Compile the cabin view and the dissolve before the sound clock starts.
      draw(firstDissolve + 0.1);
      draw(0);
    },
    dispose() {
      const objects = new Set([
        quad,
        frame,
        windows,
        reflection,
        underwater,
        shadow,
        uniforms.contact.value,
        seaState?.texture,
        uniforms.bottomChart?.value,
        probe,
        sun.shadow,
        sky.material,
        dissolve.material,
        maps.bake?.data
      ]);
      for (const tex of Object.values(maps)) if (tex?.isTexture) objects.add(tex);
      scene.traverse((item) => {
        if (!item.isMesh && !item.isPoints) return;
        objects.add(item.geometry);
        objects.add(item.material);
        if (item.isInstancedMesh) objects.add(item);
        for (const tex of Object.values(item.material)) if (tex?.isTexture) objects.add(tex);
      });
      for (const obj of objects) obj?.dispose();
      renderer.renderLists.dispose();
    }
  };
}
