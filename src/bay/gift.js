import * as T from '../../vendor/three.module.min.js';
import {
  assemble,
  group,
  block,
  ring,
  disk,
  bar,
  oval,
  star,
  surface,
  paint,
  TAU,
  HALF_PI as H
} from '../camper/workshop.js';
import { cushion } from '../vehicles/berth.js';
import { smooth, randomStream } from '../routes.js';
import { lightHouse } from './harbor.js';
import { palace } from './towers.js';
import { jellyLamp } from './tide.js';

const lamp = (tint, glow = tint) => paint(tint, 0.379, 0.079, { emissive: glow, emissiveIntensity: 0.1 });
const dome = () =>
  paint(0x9adde7, 0.163, 0.086, {
    transparent: true,
    opacity: 0.117,
    depthWrite: false,
    envMapIntensity: 1.381
  });
const rise = (t) => smooth(155.1, 165.48, t);

function nightlight(parent, m) {
  const base = group(parent, [-0.294, 1.103, 0.535], [0, Math.PI + 0.21, 0]);
  const beam = lamp(0xffe6a3, 0xffbd52);
  const chalk = paint(0xffefcf, 0.65);
  const red = paint(0xad3827, 0.56);
  const dark = paint(0x224357, 0.49, 0.2);
  disk(base, m.walnut, [0, 0.017, 0], 0.103, 0.034, null, 0.115, 32);
  ring(base, m.brass, [0, 0.032, 0], 0.101, 0.004, [H, 0, 0], 32);
  const tower = group(base, [0, 0.039, 0]);
  tower.scale.setScalar(0.0162);
  lightHouse(tower, {
    stone: m.brass,
    trimStone: chalk,
    chalk,
    oxide: red,
    charcoal: dark,
    iron: dark,
    oak: m.walnut,
    brass: m.brass,
    lamp: beam
  });
  assemble(base, 'The lighthouse in miniature', false);
  return (t) => {
    beam.emissiveIntensity = 0.12 + 2.67 * rise(t);
  };
}

function city(parent, m) {
  const lantern = group(parent, [-0.294, 1.103, 0.535], [0, Math.PI + 0.21, 0]);
  lantern.scale.setScalar(0.924);
  const copper = paint(0x906439, 0.317, 0.656),
    light = lamp(0xffee9e, 0xffbb39);
  const base = group(lantern),
    r = 0.124;
  for (const [h, y, w] of [
    [0.021, 0.011, 0.133],
    [0.008, 0.026, 0.128],
    [0.01, 0.24, 0.13],
    [0.009, 0.25, 0.135]
  ])
    disk(base, copper, [0, y, 0], w, h, null, w, 8);
  const glass = dome();
  meshPanes(base, copper, glass, r, 0.029, 0.236);
  disk(base, copper, [0, 0.28, 0], 0.047, 0.062, null, 0.138, 8);
  disk(base, m.brass, [0, 0.319, 0], 0.036, 0.02, null, 0.045, 12);
  ring(base, copper, [0, 0.361, 0], 0.033, 0.0041);
  for (let i = 0; i < 8; i++) {
    const a = (TAU * (i + 0.5)) / 8;
    oval(base, light, [0.086 * Math.cos(a), 0.281, 0.086 * Math.sin(a)], [0.005, 0.005, 0.005], null, 6);
  }
  assemble(base, 'Brass lantern', false);
  const mini = group(lantern, [0, 0.031, 0], [0, -0.373, 0]);
  const stone = paint(0x62baa6, 0.467, 0.182, { emissive: 0x287a5d });
  const roof = paint(0x127862, 0.372, 0.348, { emissive: 0x055c5e, side: T.DoubleSide });
  palace(
    mini,
    { trimStone: stone, stone: m.brass, bronze: copper, verdigris: roof, brass: m.brass, lamp: light },
    true
  );
  for (let j = -5; j <= 5; j++)
    for (const y of [2.737, 7.049]) {
      block(mini, light, [j * 2.15, y, 5.562], [0.943, 2.126, 0.31], 0.111);
      if (Math.abs(j) < 2) block(mini, light, [j * 1.67, y + 11, -0.68], [0.794, 2.477, 0.462], 0.106);
    }
  assemble(mini, 'The seven towers in miniature', false);
  mini.scale.setScalar(0.00506);
  return (t) => {
    const f = rise(t);
    light.emissiveIntensity = 0.1 + 2.32 * f;
    stone.emissiveIntensity = 0.034 + 0.947 * f;
    roof.emissiveIntensity = 0.07 + 0.818 * f;
    mini.rotation.y = -0.373 + 0.391 * f;
  };
}

function meshPanes(root, copper, glass, r, start, end) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      x = r * Math.sin(a),
      z = r * Math.cos(a);
    bar(root, copper, [x, start, z], [x, end, z], 0.0032);
    const pane = group(root, null, [0, a + TAU / 16, 0]);
    block(pane, glass, [0, (start + end) / 2, 0.921 * r], [r * 0.757, end - start, 0.0011]);
  }
}

function mobile(parent, m) {
  const top = group(parent, [-0.311, 2.067, 0.881]);
  const halo = group(top),
    clouds = [],
    filament = paint(0xf4d8a2, 0.687);
  const candle = lamp(0xffdc89, 0xffb64a);
  bar(top, m.brass, [0, 0, 0], [0, -0.062, 0], 0.0027);
  ring(halo, m.brass, [0, -0.154, 0], 0.213, 0.0041, [H, 0, 0], 70);
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6,
      x = 0.212 * Math.sin(a),
      z = 0.212 * Math.cos(a);
    const low = -0.305 - 0.037 * (i % 3);
    if (i % 2 === 0) bar(halo, filament, [0, -0.056, 0], [x, -0.154, z], 0.00134);
    bar(halo, filament, [x, -0.154, z], [x, low, z], 0.00115);
    if (i % 2 === 0) {
      const cloud = group(halo, [x, low, z], [0, 0.417 * Math.sin(a), 0]);
      clouds.push(cloud);
      for (const [x, y, t] of [
        [0, 0, 0.044],
        [-0.039, -0.012, 0.03],
        [0.037, -0.008, 0.035],
        [0.063, -0.017, 0.02]
      ])
        oval(cloud, m.cream, [x, y, 0], [t, t * 0.89, t * 0.643], null, 16);
      bar(cloud, filament, [0, -0.003, 0], [0, -0.088, 0], 0.001);
      star(cloud, candle, [0, -0.094, 0], 0.016, 0.005, 5, [0, Math.PI, 0.17]);
    } else {
      star(halo, candle, [x, low, z], 0.029, 0.007, 5, [0, Math.PI, i * 0.611]);
    }
  }
  const toy = group(halo, [0, -0.34, 0]);
  bar(halo, filament, [0, -0.052, 0], [0, -0.34, 0], 0.0016);
  for (let i = 0; i < 12; i++) {
    surface(toy, i % 2 ? m.cream : m.orange, 5, 14, (u, v) => {
      const a = (TAU * (i + u)) / 12,
        t = Math.PI * v;
      const r = 0.069 * Math.sin(t) * (0.762 + 0.352 * v + 0.052 * Math.sin(Math.PI * u));
      return [r * Math.sin(a), -0.096 * Math.cos(t), r * Math.cos(a)];
    });
  }
  for (const s of [-1, 1]) bar(toy, m.brass, [s * 0.021, -0.077, 0], [s * 0.017, -0.12, 0], 0.0018);
  block(toy, m.oak, [0, -0.129, 0], [0.044, 0.034, 0.045], 0.005);
  for (const cloud of clouds) {
    halo.remove(cloud);
    assemble(cloud, 'Felt cloud', false);
  }
  assemble(halo, 'Folded brass stars and a sewn balloon', false);
  halo.add(...clouds);
  return (t) => {
    const f = smooth(151, 171, t);
    halo.rotation.y = 0.245 + 0.968 * f;
    halo.rotation.z = 0.023 * Math.sin(f * TAU);
    for (const cloud of clouds) cloud.rotation.y = -halo.rotation.y + 0.127 * Math.sin(f * 4.771);
    candle.emissiveIntensity = 0.017 + 1.679 * rise(t);
  };
}

function atlas(parent, m) {
  const g = group(parent, [0.287, 1.114, 0.529], [-0.304, Math.PI + 0.073, 0, 'YXZ']);
  block(parent, m.walnut, [0.287, 1.109, 0.535], [0.359, 0.026, 0.107], 0.011, [0, 0.073, 0]);
  const sky = paint(0x152858, 0.591, 0.124, { emissive: 0x1f4089 });
  const stars = lamp(0xffedc4, 0xffcd6a),
    line = lamp(0x7897ad, 0x6ab8db);
  const r = randomStream(456);
  for (const s of [-1, 1]) {
    const page = group(g, [s * 0.002, 0.0, 0], [0, -s * 0.264, 0]);
    block(page, m.leather, [s * 0.082, 0.116, 0], [0.176, 0.227, 0.018], 0.008);
    block(page, m.cream, [s * 0.082, 0.115, 0.012], [0.165, 0.213, 0.013], 0.004);
    block(page, sky, [s * 0.08, 0.115, 0.019], [0.154, 0.207, 0.003], 0.001);
    for (const x of [0.01, 0.153]) bar(page, m.brass, [s * x, 0.018, 0.021], [s * x, 0.211, 0.021], 0.00081);
    for (const y of [0.018, 0.211]) bar(page, m.brass, [s * 0.01, y, 0.021], [s * 0.153, y, 0.021], 0.00081);
    for (const radius of [0.042, 0.061]) ring(page, m.brass, [s * 0.082, 0.13, 0.021], radius, 0.00064);
    for (let i = 0; i < 73; i++) {
      const w = 0.00042 + 0.001076 * r();
      oval(
        page,
        i % 3 ? line : stars,
        [s * (0.014 + 0.133 * r()), 0.025 + 0.178 * r(), 0.022],
        [w, w, w],
        null,
        5
      );
    }
    const chart =
      s > 0
        ? [
            [0.037, 0.182],
            [0.059, 0.124],
            [0.084, 0.164],
            [0.105, 0.113],
            [0.136, 0.129]
          ]
        : [
            [0.024, 0.175],
            [0.049, 0.163],
            [0.057, 0.128],
            [0.066, 0.105],
            [0.11, 0.124],
            [0.137, 0.083],
            [0.084, 0.067],
            [0.066, 0.105]
          ];
    const p = chart.map(([x, y]) => [s * x, y, 0.023]);
    for (let i = 0; i < p.length; i++) {
      if (i) bar(page, line, p[i - 1], p[i], 0.0011);
      star(page, stars, p[i], i === 1 ? 0.008 : 0.005, 0.0015, 4);
    }
  }
  bar(g, m.brass, [0, 0.006, 0], [0, 0.23, 0], 0.005);
  bar(g, m.leather, [0, 0.164, 0], [0, 0.033, -0.126], 0.0096);
  assemble(g, 'Pocket star charts', false);
  return (t) => {
    const light = rise(t);
    stars.emissiveIntensity = 0.096 + light * 3.07;
    sky.emissiveIntensity = 0.086 + 0.717 * light;
    line.emissiveIntensity = 0.016 + 0.93 * light;
  };
}

function aquarium(parent, m, u) {
  const g = group(parent, [0.287, 1.103, 0.529]);
  const brass = group(g);
  disk(brass, m.walnut, [0, 0.011, 0], 0.114, 0.022, null, 0.121, 48);
  disk(brass, m.brass, [0, 0.027, 0], 0.113, 0.01, null, 0.115, 48);
  disk(brass, m.oak, [0, 0.035, 0], 0.11, 0.011, null, 0.111, 48);
  const glass = dome();
  glass.opacity = 0.091;
  surface(brass, glass, 48, 21, (a, v) => {
    const angle = Math.max(0, 1.745 * (v - 0.431));
    const radius = 0.106 * Math.cos(angle * 1.576);
    return [radius * Math.sin(a * TAU), 0.036 + 0.3 * v - 0.035 * v * v, radius * Math.cos(a * TAU)];
  });
  const lampLight = lamp(0x77caed, 0x27c6ff);
  ring(brass, lampLight, [0, 0.041, 0], 0.079, 0.004, [H, 0, 0], 48);
  assemble(brass, 'Glass jellyfish nightlight', false);
  const bell = jellyLamp(u.seconds);
  bell.scale.setScalar(0.263);
  g.add(bell);
  return (t) => {
    const f = rise(t);
    lampLight.emissiveIntensity = 0.141 + 1.439 * f;
    bell.position.y = 0.158 + 0.0415 * f;
    bell.rotation.y = 1.026 * f;
    bell.rotation.z = 0.122 * Math.sin(5.42 * f);
  };
}

function polarLight(m, u) {
  const cloth = m.orange;
  const before = cloth.onBeforeCompile;
  const base = cloth.customProgramCacheKey();
  cloth.customProgramCacheKey = () => base + ':borealis';
  cloth.onBeforeCompile = (shader, renderer) => {
    before.call(cloth, shader, renderer);
    shader.uniforms.seconds = u.seconds;
    shader.uniforms.foldNoise = u.noise;
    shader.vertexShader =
      'varying vec3 sheet;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n sheet=position;');
    shader.fragmentShader =
      `uniform float seconds;
      uniform sampler2D foldNoise;
      varying vec3 sheet;
    ` +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      vec2 p=sheet.xz;
      float time=seconds*.34;
      float dusk=smoothstep(153.,163.,seconds);
      float noiseV=texture2D(foldNoise,p*.46+vec2(.014*time,0.)).r;
      float warp=.125*sin(5.471*p.x+time)+.047*cos(14.891*p.x+time*.711)+.062*(noiseV-.5);
      float wave=p.y-.65+warp+.318*(sheet.y-1.11);
      float pillar=texture2D(foldNoise,vec2(p.x*3.91+wave*.441+.046*time,.458)).r;
      vec3 forest=mix(vec3(.026,.119,.206),vec3(.039,.039,.096),noiseV);
      float stripe=exp(-10.*abs(wave))+.443*exp(-18.*abs(wave-.234));
      vec3 hue=mix(vec3(.064,1.011,.608),vec3(.534,.119,.977),smoothstep(.0,.194,wave));
      float veil=dusk*(1.-smoothstep(.83,1.42,p.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,forest,veil*.912);
      totalEmissiveRadiance+=veil*hue*stripe*(.45+.84*pillar);
      vec2 sky=p*48.;
      vec2 cell=floor(sky);
      vec2 pick=texture2D(foldNoise,cell*.067).rg;
      float star=1.-smoothstep(.034,.12,length(fract(sky)-.16-pick*.68));
      totalEmissiveRadiance+=vec3(.815,.845,.782)*veil*star*smoothstep(.625,.831,pick.x);
    `
      );
  };
  return () => {};
}

export function souvenir(id, u) {
  if (id === 'dive') return (root, m) => aquarium(root, m, u);
  if (id === 'plane') return atlas;
  if (id === 'aurora') return (root, m) => polarLight(m, u);
}

export function camperGift(vehicle, cabin, m, id) {
  const cloud = id === 'balloon';
  vehicle.userData.mobile = cloud;
  if (!cloud) cushion(cabin.parts[1], m, false);
  const beacon = id === 'beacon';
  const render = cloud ? mobile(vehicle, m) : beacon ? nightlight(vehicle, m) : city(vehicle, m);
  const light = {
    value: new T.Vector4(-0.294, cloud ? 1.713 : beacon ? 1.417 : 1.261, cloud ? 0.881 : 0.535, 0)
  };
  return {
    uniforms: { smallLight: light },
    fragment: `
    uniform vec4 smallLight;
    vec3 keepsakeLight(vec3 local){
      vec3 delta=local-smallLight.xyz;
      vec3 c=smallLight.y>1.4?vec3(1.,.616,.183):vec3(.129,1.,.553);
      return c*smallLight.w*.096/(.038+dot(delta,delta));
    }`,
    update(t) {
      render(t);
      light.value.w = rise(t);
    }
  };
}
