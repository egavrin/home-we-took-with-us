import * as T from '../vendor/three.module.min.js';
import { createBay } from './bay/film.js';
import { readCast } from './bay/cast.js';
import { smooth } from './routes.js';
import { occlusion } from './camper/shading.js';

const loader = new T.TextureLoader();

export async function pictures(route, onFile) {
  const maps = { cast: {} };
  const cabinId = route.cabin;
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
    ...[
      'oak',
      'check',
      'moss',
      'leather',
      'fleece',
      'canopy',
      'woods',
      'farwoods',
      'strata',
      'shale',
      'tideline',
      'shingle',
      'banks',
      'masonry',
      'siding',
      'slates',
      'outcrop',
      'enamel',
      'varnish',
      'powder',
      'knit',
      'gneiss'
    ].map((name) => load(name, 'materials/' + name + '.webp')),
    ...['folk', 'fur'].map(async (id) => Object.assign(maps.cast, await readCast(id))),
    ...['deerhide', 'pile', 'folk', 'pelts', 'wool', 'plume'].map(async (id) => {
      await load(id, 'materials/' + id + '.webp');
      maps[id].colorSpace = T.SRGBColorSpace;
    }),
    fetch('assets/materials/banks.bin').then(async (response) => {
      if (!response.ok) throw new Error('Missing woodland meshes');
      maps.woodland = new Int16Array(await response.arrayBuffer());
    }),
    fetch('assets/scene/bernese.bin').then(async (response) => {
      if (!response.ok) throw new Error('Missing mountain relief');
      maps.alps = new Int16Array(await response.arrayBuffer());
    }),
    load('skyMap', 'scene/' + (route.skyMap ?? 'skyMap') + '.webp'),
    load('spruce', 'materials/pine.png'),
    load('aspen', 'materials/aspen.png'),
    load('irradiance', 'materials/' + (cabinId === 'camper' ? 'last' : cabinId) + '-light.webp'),
    load('bark', 'materials/pine.webp'),
    load(route.id, 'personal/' + (route.print ?? route.id) + '.jpg', true),
    ...route.gallery.map((name) => load(name, 'personal/album/' + name + '.jpg', true)),
    occlusion(cabinId).then((result) => {
      maps.bake = result;
    })
  ];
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
function eveningProbe() {
  const w = 256,
    h = 128,
    pixels = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = (x / w - 0.5) * Math.PI * 2;
      const elevation = (y / h - 0.5) * Math.PI;
      const ridge = 0.107 + 0.063 * Math.sin(a * 8) + 0.035 * Math.sin(a * 21) + 0.026 * Math.cos(a * 50);
      const brightness = Math.max(0, Math.cos(a + 1.57 - 0.532)) ** 13;
      const warm = [1, 0.786, 0.507],
        earth = [0.42, 0.373, 0.281],
        leaves = [0.19, 0.25, 0.159];
      const c = elevation > ridge ? [0.281, 0.522, 0.749] : elevation < -0.164 ? earth : leaves;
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
  return createBay(renderer, route, maps, compact, eveningProbe());
}
