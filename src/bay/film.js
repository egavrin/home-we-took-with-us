import { projection, orientSky } from '../projection.js';
import * as T from '../../vendor/three.module.min.js';
import { STILL } from '../routes.js';
import { canopyShadows, skyVertex } from '../world/light.js';
import { clipMirror, windSea, lakeVertex, lakeShader } from '../world/waves.js';
import { bay } from './map.js';
import { daylight, land, makeSky } from './land.js';
import { wonders } from './wonders.js';
import { stories } from './stories.js';
import { falls } from './falls.js';
import { grove } from './grove.js';
import { harbour } from './harbor.js';
import { fleet } from './fleet.js';
import { reef } from './reef.js';
import { deepSky, shoal } from './undersea.js';
import { director, compose } from './director.js';

const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const value = (value) => ({ value });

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
      uniforms: { ...u, vehicle: u.launch, course: u.beam },
      defines: { AT_SEA: 1, BAY: 1 },
      vertexShader: lakeVertex,
      fragmentShader: lakeShader
    })
  );
  surface.frustumCulled = false;
  scene.add(surface);
}
export function createBay(renderer, route, maps, compact, probe) {
  const map = bay(route.endless),
    scene = new T.Scene();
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
    snow: value(0),
    aurora: value(0),
    gilded: value(route.id === 'emerald' ? 1 : 0),
    sunDir: value(vec(1, 0.48, -1).normalize()),
    blue: value(vec(0.339, 0.549, 0.783)),
    mist: value(vec(0.772, 0.797, 0.842)),
    density: value(0.00144),
    end: value(1000),
    coast: value(0),
    timber: value(0),
    mountains: value(1),
    vehicle: value(vec()),
    car: value(vec()),
    headlight: value(new T.Vector4()),
    course: value(new T.Vector2()),
    speed: value(1),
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
    capsule: value(vec()),
    surfacing: value(new T.Vector4())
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
  land(scene, map, u, maps.alps, compact);
  ocean(scene, u, compact);
  falls(scene, u);
  const port = harbour(scene, map, u, route.id);
  const trees = grove(scene, map, u, port.sites, compact);
  const crew = fleet(scene, map, route, maps, u, sea);
  const wildlife = shoal(scene, u, compact);
  const garden = reef(scene, map, u, compact);
  const events = wonders(scene, map, u, port, wildlife, compact);
  if (route.endless) events.tales = stories(scene, map, port, crew, maps);
  const shadow = canopyShadows(renderer, scene, u, compact);
  const shots = director(map, route, Math.floor(Math.random() * 4294967296));
  const screen = projection(renderer, camera, quad, view);
  function paint(eye, background, target) {
    orientSky(eye, u);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(background, eye);
    renderer.shadowMap.needsUpdate = target === reflection;
    renderer.render(scene, eye);
  }
  function view(take, t, look) {
    const room = take.shot === 'room',
      deep = take.id === 'dive' && !room;
    const { width, height } = renderer.domElement;
    camera.aspect = width / height;
    compose(camera, take, t, crew, wildlife, map, look, events);
    crew.frame(camera, room, take.shot === 'seat' || take.shot === 'wing' ? take.id : null);
    camera.layers.set(deep ? 3 : 0);
    scene.fog = deep ? deepFog : islandFog;
    if (deep) {
      garden.view(camera.position);
      return paint(camera, submerged, null);
    }
    events.tales?.view(camera);
    u.vehicle.value.copy(
      take.story ? events.tales.focus : crew.subject[room ? crew.cabinId : take.id].position
    );
    sun.target.position.copy(u.vehicle.value).y += 1.55;
    sun.position.copy(sun.target.position).addScaledVector(u.sunDir.value, 32);

    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ');
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    clipMirror(mirror, 0);
    // Both views need this subject’s shadows, even when the clock is paused.
    trees(mirror, true);
    shadow.update();
    paint(mirror, sky, reflection);
    trees(camera);
    paint(camera, sky, null);
  }
  function draw(time, manual = 0, look = null, change = null, who = 'auto') {
    const t = route.endless ? time : Math.min(time, STILL);
    u.seconds.value = t;
    daylight(u, route.id, t);
    const dusk = u.warmth.value,
      night = u.night.value;
    arch.intensity = 1.62 - 0.48 * dusk - 0.31 * night;
    arch.groundColor.setRGB(0.637 - 0.296 * night, 0.469 - 0.156 * night, 0.317 + 0.18 * night);
    sun.intensity = 2.61 - 1.11 * dusk - 0.155 * night;
    sun.color.setRGB(
      1 - 0.55 * night,
      0.791 - 0.37 * dusk + 0.279 * night,
      0.554 - 0.396 * dusk + 0.813 * night
    );
    scene.environmentIntensity = 0.888 - 0.288 * dusk - 0.276 * night;
    islandFog.color.setRGB(...u.mist.value.toArray()).convertSRGBToLinear();
    sea.update(t);
    port.update(t);
    crew.update(t);
    wildlife.update(t);
    events.update(t);
    events.tales?.update(t);
    screen.show(shots.take(t, manual, who, change), t, look);
    return !route.endless && time >= STILL && !look?.x && !look?.y;
  }
  return {
    draw,
    subjectAt: shots.subjectAt,
    warmUp() {
      // Compile close-up materials and the first dissolve before starting the audio clock.
      if (route.endless) {
        for (const id of Object.keys(crew.subject)) draw(14, 1, null, null, id);
        draw(1, 4, null, { time: 0, from: 0 });
      } else {
        draw(14);
        if (route.id === 'aurora') draw(34);
        if (route.id === 'plane') draw(60);
        draw(154.67);
        if (route.id === 'dive') draw(STILL);
      }
      // A flying view can see vehicles that were outside every earlier frame.
      if (route.endless || route.id === 'plane') renderer.compile(scene, camera);
      draw(0);
    },
    dispose() {
      screen.dispose(scene, maps, [
        reflection,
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
