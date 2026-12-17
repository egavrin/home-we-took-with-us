import { projection, orientSky } from '../projection.js';
import * as T from '../../vendor/three.module.min.js';
import { STILL } from '../routes.js';
import { canopyShadows, skyVertex } from '../world/light.js';
import { clipMirror, windSea, lakeVertex, lakeShader } from '../world/waves.js';
import { bay } from './map.js';
import { microphone } from './soundscape.js';
import { pod } from '../world/pod.js';
import { daylight, land, makeSky } from './land.js';
import { episodes } from './episodes.js';
import { weather } from './weather.js';
import { wonders } from './wonders.js';
import { stories } from './stories.js';
import { falls } from './falls.js';
import { grove } from './grove.js';
import { harbour } from './harbor.js';
import { prepareCast } from './cast.js';
import { fleet } from './fleet.js';
import { reef } from './reef.js';
import { deepSky, shoal } from './undersea.js';
import { director, compose } from './director.js';

const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const value = (value) => ({ value });

// Three reuses its depth material across trips. Opaque casters need no
// colour sampler. Leaving it bound can re-upload a texture from the last trip.
function shadowSurface(renderer, object, eye, light, geometry, depth) {
  if (!depth.alphaTest) depth.map = null;
}

function chart(map, compact) {
  const size = compact ? 512 : 1024;
  const pixels = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = (((i % size) + 0.5) / size - 0.5) * 860,
      z = ((Math.floor(i / size) + 0.5) / size - 0.5) * 860;
    if (Math.abs(x) < 251 && Math.abs(z) < 231) {
      const bed = map.height(x, z);
      pixels[i * 4 + 2] = 255 * (0.49 - bed / 8);
      pixels[i * 4 + 3] = (-255 * bed) / 24;
    }
  }
  const tex = new T.DataTexture(new Uint8Array(pixels.buffer), size, size);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
function ocean(scene, u, compact) {
  const n = compact ? 84 : 132;
  const surface = new T.Mesh(
    new T.PlaneGeometry(2, 2, n, n),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: lakeVertex,
      fragmentShader: lakeShader
    })
  );
  surface.frustumCulled = false;
  scene.add(surface);
}
export function createBay(renderer, route, maps, compact, probe) {
  const seed = route.endless ? Math.floor(Math.random() * 4294967296) : 0;
  const map = bay(route.id, seed, route.visit),
    scene = new T.Scene();
  prepareCast(scene, maps);
  scene.environment = probe;
  const camera = new T.PerspectiveCamera(54, 16 / 9, 0.029, 3200);
  camera.rotation.order = 'YXZ';
  const mirror = camera.clone();
  mirror.layers.set(1);
  const islandFog = new T.FogExp2(0xdacdbf, 0.00144);
  const deepFog = new T.FogExp2(0x08616d, 0.054);
  const sea = windSea(71803, compact);
  const reflection = new T.WebGLRenderTarget(compact ? 464 : 960, compact ? 261 : 540, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true
  });
  const softMirror = reflection.clone();
  softMirror.setSize(compact ? 288 : 544, compact ? 162 : 306);
  const refraction = new T.WebGLRenderTarget(compact ? 384 : 768, compact ? 216 : 432);
  const arch = new T.HemisphereLight(0xe4eeff, 0xd4be9e, 1.52);
  const sun = new T.DirectionalLight(0xffcd86, 2.42);
  arch.layers.enable(1);
  sun.layers.enable(1);
  sun.castShadow = true;
  const resolution = compact ? 768 : 1536;
  sun.shadow.mapSize.set(resolution, resolution);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, bottom: -14, top: 14, near: 1.9, far: 68 });
  sun.shadow.bias = -0.00014;
  sun.shadow.normalBias = 0.007;
  const shaft = new T.DirectionalLight(0xb7ffff, 2.15);
  shaft.position.set(0.35, 0.91, -0.56);
  const aqua = new T.HemisphereLight(0x90eeff, 0x346878, 1.54);
  for (const light of [aqua, shaft]) light.layers.set(3);
  scene.add(arch, sun, sun.target, aqua, shaft);
  const bank = chart(map, compact);
  const u = {
    seconds: value(0),
    warmth: value(0),
    night: value(0),
    overcast: value(0),
    rain: value(0),
    haze: value(0),
    wet: value(0),
    rainbow: value(0),
    snow: value(0),
    season: value(new T.Vector4(1, 0, 0, 0)),
    breeze: value(1),
    mirrorNight: value(0),
    harbourRay: value(new T.Vector4(0, 1, 0, 1)),
    showLight: value(new T.Vector4()),
    windTime: value(0),
    aurora: value(0),
    sunDir: value(vec(1, 0.48, -1).normalize()),
    blue: value(vec(0.339, 0.549, 0.783)),
    mist: value(vec(0.772, 0.797, 0.842)),
    coast: value(route.coast ? 1 : 0),
    timber: value(route.timber ?? 0),
    mountains: value(route.coast || route.timber || route.id === 'river' ? 0 : 1),
    vehicle: value(vec()),
    car: value(vec()),
    headlight: value(new T.Vector4()),
    course: value(new T.Vector2()),
    speed: value(1),
    propWash: value(0),
    tender: value(new T.Vector4()),
    floatWake: value(new T.Vector4()),
    launch: value(vec()),
    beam: value(new T.Vector2()),
    curve: value(0),
    plane: value(vec()),
    heading: value(new T.Vector2()),
    thrust: value(0),
    treeMatrix: value(new T.Matrix4()),
    shadows: value(null),
    contact: value(bank),
    bottomChart: value(bank),
    camperMap: {
      get value() {
        return sun.shadow.map?.texture ?? null;
      }
    },
    camperMatrix: value(sun.shadow.matrix),
    lens: value(new T.Vector2()),
    orientation: value(new T.Matrix3()),
    swell: value(sea.texture),
    reflected: value(reflection.texture),
    submerged: value(refraction.texture),
    underWings: value(false),
    capsule: value(vec()),
    surfacing: value(new T.Vector4()),
    calf: value(new T.Vector4()),
    whaleHeading: value(new T.Vector2()),
    swans: value(Array.from({ length: 4 }, () => new T.Vector4()))
  };
  for (const [key, texture] of Object.entries(maps))
    if (texture?.isTexture && key !== route.id && !route.gallery.includes(key))
      u[key === 'canopy' ? 'leafTile' : key] = value(texture);
  daylight(u, route.id, 0);
  const quad = new T.PlaneGeometry(2, 2);
  const sky = makeSky(u, quad);
  const submerged = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: skyVertex,
      fragmentShader: deepSky,
      depthWrite: false,
      depthTest: false
    })
  );
  submerged.frustumCulled = false;
  submerged.layers.set(3);
  const ground = land(scene, map, u, maps.alps, compact);
  falls(scene, u);
  const port = harbour(scene, map, u, route.id);
  const swim = pod(scene, port.materials, map.paths.boat, u);
  ocean(scene, u, compact);
  const trees = grove(scene, map, u, port, compact, maps.woodland, ground);
  const crew = fleet(scene, map, route, maps, u, sea);
  // Only one side of the water needs a transmission image at a time. From
  // below, render the actual aircraft from underneath into the same buffer.
  const up = new T.OrthographicCamera(-16, 16, 9, -9, 0.02, 125);
  up.layers.set(7);
  up.rotation.x = Math.PI / 2;
  crew.subject.plane.traverse((o) => {
    if (o.isMesh) o.layers.enable(7);
  });
  const wildlife = shoal(scene, u, compact);
  const garden = reef(scene, map, u, compact);
  const events = wonders(scene, map, u, port, wildlife, compact);
  events.tales = stories(scene, map, port, crew, maps, u.swans.value, sea.height);
  events.films = episodes(scene, route, map, u, crew, events, port, maps, compact, wildlife, sea.height);
  const forecast = weather(scene, u, compact, seed, route, map);
  scene.traverse((o) => {
    if (o.isMesh && o.castShadow && o.material.map) o.onBeforeShadow = shadowSurface;
  });
  const shadow = canopyShadows(renderer, scene, u, compact);
  const shots = director(map, route, seed);
  const screen = projection(renderer, camera, quad, view);
  const shaded = vec();
  function paint(eye, background, target, cast = false) {
    orientSky(eye, u);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(background, eye);
    renderer.shadowMap.needsUpdate = cast;
    renderer.render(scene, eye);
  }
  function transmit(eye) {
    const alpha = renderer.getClearAlpha();
    renderer.setRenderTarget(refraction);
    renderer.setClearAlpha(0);
    renderer.clear();
    renderer.render(scene, eye);
    renderer.setClearAlpha(alpha);
  }
  let hearing, weight;
  function view(take, t, look, faint) {
    const room = take.shot === 'room',
      deep = take.id === 'dive' && !room;
    const { width, height } = renderer.domElement;
    camera.aspect = width / height;
    compose(camera, take, t, crew, wildlife, map, look, events);
    if (weight !== null) hearing = microphone(t, camera, take, crew, map, u, hearing, weight);
    crew.frame(camera, room, take.shot === 'seat' || take.shot === 'wing' ? take.id : null);
    camera.layers.set(deep ? 3 : 0);
    scene.fog = deep ? deepFog : islandFog;
    events.tales.view(camera);
    const plane = u.plane.value;
    u.underWings.value = deep && plane.y > 1.3 && camera.position.distanceToSquared(plane) < 5184;
    if (deep) {
      if (u.underWings.value) {
        up.position.set(plane.x, -0.34, plane.z);
        transmit(up);
      }
      garden.view(camera.position);
      return paint(camera, submerged, null);
    }
    u.vehicle.value.copy(
      take.story || take.relay ? events.tales.focus : crew.subject[room ? crew.cabinId : take.id].position
    );
    sun.target.position.copy(u.vehicle.value).y += 1.55;
    sun.position.copy(sun.target.position).addScaledVector(u.sunDir.value, 32);

    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    clipMirror(mirror, 0);
    // Two cameras tracking the same subject have a single light-space projection.
    const cast = !shaded.equals(u.vehicle.value);
    trees(mirror, true);
    if (cast) {
      shaded.copy(u.vehicle.value);
      shadow.update();
    }
    const water = faint ? softMirror : reflection;
    u.reflected.value = water.texture;
    paint(mirror, sky, water, cast);
    // Refract the visible parts of the dolphins and the humpback family.
    if (u.podVisible.value) {
      camera.layers.set(4);
      u.submergedView.value = true;
      transmit(camera);
      u.submergedView.value = false;
      camera.layers.set(0);
    }
    const pool = events.films.rain?.pool;
    if (pool?.near(camera)) {
      mirror.position.y += 2 * pool.level;
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      clipMirror(mirror, pool.level);
      // The puddle sees a different hillside from the one visible at sea level.
      trees(mirror, true, pool.level);
      paint(mirror, sky, pool.image);
    }
    const lens = take.shot === 'bead' && events.films.rain.lens;
    if (lens) {
      trees(lens.scope);
      paint(lens.scope, sky, lens.image);
      lens.glass.visible = true;
    }
    trees(camera);
    paint(camera, sky, null);
    if (lens) lens.glass.visible = false;
  }
  function draw(time, manual = 0, look = null, change = null, who = 'auto', listen = false) {
    const t = route.endless ? map.clock(time) : Math.min(time, STILL);
    u.seconds.value = t;
    forecast?.(t);
    daylight(u, route.id, t);
    const dusk = u.warmth.value,
      night = u.night.value,
      sky = u.overcast.value;
    arch.intensity = 1.69 - 0.38 * dusk - 0.31 * night + sky * 0.19;
    arch.groundColor.setRGB(0.637 - 0.296 * night, 0.469 - 0.156 * night, 0.317 + 0.18 * night);
    sun.intensity = (2.77 - 1.08 * dusk - 0.155 * night) * (1 - 0.72 * sky);
    sun.color.setRGB(
      1 - 0.55 * night,
      0.791 - 0.37 * dusk + 0.279 * night,
      0.554 - 0.396 * dusk + 0.813 * night
    );
    scene.environmentIntensity = 0.991 - 0.147 * dusk - 0.356 * night;
    islandFog.density = 0.00144 + 0.00282 * u.haze.value + 0.00087 * sky;
    islandFog.color.setRGB(...u.mist.value.toArray()).convertSRGBToLinear();
    sea.update(t, u.breeze.value);
    port.update(u.windTime.value);
    crew.update(t);
    swim(t, crew.subject.boat.userData.meters);
    const tideTime = route.id === 'wings' ? 104.9 + t * 0.721 : t;
    wildlife.update(t, tideTime);
    events.update(t, tideTime);
    events.tales.update(t);
    for (const film of Object.values(events.films)) film.update(t);
    events.films.cinema?.project(renderer);
    const cut = change && route.endless ? { ...change, time: t - (time - change.time) } : change;
    shaded.setScalar(Infinity);
    const views = shots.take(t, manual, who, cut);
    hearing = null;
    weight = listen ? (views[2] ?? 0) : null;
    screen.show(views, t, look, !manual && who === 'auto' ? events.films.paint?.pencil : 0);
    return !route.endless && time >= STILL && !look?.x && !look?.y;
  }
  return {
    draw,
    get hearing() {
      return hearing;
    },
    calendarDay: (time) => map.day(map.clock(time)),
    keepsakeAt: (time) => map.keepsakeAt(map.clock(time)),
    subjectAt: (time) => shots.subjectAt(map.clock(time)),
    warmUp() {
      // Compile close-up materials and the first dissolve before starting the audio clock.
      if (route.endless) {
        for (const id of Object.keys(crew.subject)) draw(14, 1, null, null, id);
        draw(1, 4, null, { time: 0, from: 0 });
      } else {
        draw(14);
        if (route.id === 'rain') {
          draw(7.5);
          draw(98.4);
        }
        if (route.id === 'apples') draw(97.4);
        if (route.id === 'aurora') draw(34);
        if (route.id === 'plane') draw(60);
        if (route.id === 'wings') {
          // Both sides of the submersible window use the underwater layer.
          draw(65);
          draw(100);
        }
        draw(154.67);
        if (route.id === 'dive') draw(STILL);
      }
      // Prepare both the reflected and direct view before starting the audio clock.
      renderer.setRenderTarget(reflection);
      renderer.compile(scene, mirror);
      renderer.setRenderTarget(null);
      renderer.compile(scene, camera);
      // Three.js r180 reads linked uniforms and attributes lazily on the first draw.
      for (const program of renderer.info.programs) program.getUniforms();
      draw(0);
    },
    dispose() {
      screen.dispose(scene, maps, [
        reflection,
        softMirror,
        refraction,
        events.films.rain?.pool.image,
        events.films.rain?.lens?.image,
        ...(events.films.cinema?.saved ?? []),
        bank,
        garden.shade,
        shadow,
        sea.texture,
        probe,
        sun.shadow,
        sky.material,
        submerged.material
      ]);
    }
  };
}
