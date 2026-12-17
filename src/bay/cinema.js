import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  disk,
  ring,
  star,
  oval,
  surface,
  tube,
  paint,
  assemble,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { smooth, randomStream } from '../routes.js';
import { walk } from './farm.js';
import { person } from './figures.js';
import { rigPoint } from './fleet.js';
import { lampGlow } from '../world/coast.js';
import { projectionist } from './projector.js';
import { DAY } from './map.js';
const { sin, cos, PI } = Math;

function clothAndWood(maps) {
  return {
    black: paint(0x243330, 0.347, 0.24, { roughnessMap: maps.powder }),
    dark: paint(0x403431, 0.61, 0.387),
    brass: paint(0xe1ad62, 0.318, 0.57, { roughnessMap: maps.enamel }),
    patch: paint(0xf0cd91, 0.83, 0, { map: maps.knit }),
    lens: paint(0xffe6a3, 0.211, 0.125, { emissive: 0xffae33, emissiveIntensity: 1.817 }),
    light: paint(0xffdaa2, 0.463, 0, { emissive: 0xffaa33, emissiveIntensity: 1.771 }),
    cord: paint(0xb28048, 0.758, 0, { map: maps.knit }),
    twine: paint(0x885438, 0.894, 0, { map: maps.knit }),
    red: paint(0xe44027, 0.793, 0, { map: maps.knit }),
    oak: paint(0xd79c65, 0.704, 0, { map: maps.oak, bumpMap: maps.varnish, bumpScale: 0.0012 }),
    timber: paint(0xa98258, 0.962, 0, { map: maps.bark, bumpMap: maps.bark, bumpScale: 0.0076 }),
    rug: paint(0xe39261, 0.856, 0, {
      map: maps.check,
      bumpMap: maps.knit,
      bumpScale: 0.003,
      side: T.DoubleSide
    }),
    knit: paint(0x3e756a, 0.91, 0, { map: maps.knit, side: T.DoubleSide })
  };
}

function rolled(camper, m) {
  const load = group(camper, [0.447, 2.528, 0.075]);
  disk(load, m.patch, [0, 0, 0], 0.177, 2.624, [H, 0, 0], 0.185, 36);
  for (const z of [-1.327, 1.327])
    for (let i = 0; i < 6; i++)
      ring(load, i % 2 ? m.patch : m.cord, [0, 0, z], 0.05 + 0.021 * i, 0.01, null, 34);
  for (const z of [-0.852, 0.872]) {
    ring(load, m.twine, [0, 0, z], 0.183, 0.018);
    block(load, m.brass, [0.19, -0.011, z], [0.026, 0.061, 0.061], 0.007);
  }
  block(load, m.patch, [0.16, -0.042, -0.067], [0.047, 0.286, 0.431], 0.022, [0, 0.019, 0.197]);
  star(load, m.red, [0.192, -0.032, -0.077], 0.132, 0.008, 5, [0.16, H, 0.08]);
  for (let i = 0; i < 13; i++)
    bar(
      load,
      m.twine,
      [0.183, -0.132, -0.267 + 0.031 * i],
      [0.183, -0.132, -0.25 + 0.031 * i],
      0.003,
      0.003,
      4
    );
  return assemble(load, 'The sail under two leather straps', false);
}

function lamplitBank(stage, m, u, compact) {
  const bank = group(stage);
  for (const [x, z, r, w, d] of [
    [-1.164, 4.433, -0.156, 1.873, 1.547],
    [1.293, 4.793, 0.128, 1.782, 1.695],
    [-2.348, 5.195, -0.317, 1.237, 1.114]
  ]) {
    const rug = group(bank, [x, 0.031, z], [0, r, 0]);
    surface(rug, x > 0 ? m.knit : m.rug, 29, 25, (u, v) => [
      w * (u - 0.5),
      0.011 + 0.012 * cos(v * 21 + u * 5) + 0.01 * sin(u * 24 - v * 14),
      d * (v - 0.5)
    ]);
    for (const s of [-1, 1])
      for (let i = 0; i < 36; i++) {
        const a = (w * (i + 0.48)) / 36 - w * 0.5,
          edge = d * 0.5;
        bar(
          rug,
          m.patch,
          [a, 0.009, s * edge],
          [a + 0.018 * sin(i), -0.013, s * (edge + 0.084 + 0.017 * sin(i * 0.777))],
          0.0067,
          0.004,
          4
        );
      }
  }
  const r = randomStream(74838);
  for (const [x, z, yaw] of [
    [1.94, 5.42, -0.811],
    [-1.987, 4.566, 0.624],
    [-0.722, 5.137, 0.261]
  ]) {
    const cushion = group(bank, [x, 0.112, z], [0.044, yaw, 0.017]);
    block(cushion, x > 0 ? m.rug : m.knit, [0, 0, 0], [0.558, 0.166, 0.449], 0.08, null, 4);
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        oval(cushion, m.cord, [s * 0.136, 0.086, k * 0.124], [0.019, 0.008, 0.019], null, 8);
  }
  const glow = lampGlow({ value: 0.276 });
  for (const [x, z] of [
    [-2.857, 3.682],
    [2.811, 2.14],
    [-1.776, 6.223],
    [1.701, 6.25]
  ]) {
    const g = group(bank, [x, 0.019, z]);
    oval(g, glow, [0, 0.156, 0], [0.374, 0.376, 0.366], null, 12);
    for (const y of [0.059, 0.253]) disk(g, m.dark, [0, y, 0], 0.084, 0.055, null, 0.097, 14);
    disk(g, m.light, [0, 0.166, 0], 0.062, 0.172, null, 0.072, 16);
    for (let i = 0; i < 4; i++)
      bar(
        g,
        m.brass,
        [0.077 * cos(i * H), 0.043, 0.077 * sin(i * H)],
        [0.077 * cos(i * H), 0.25, 0.077 * sin(i * H)],
        0.009,
        0.008,
        5
      );
    ring(g, m.brass, [0, 0.304, 0], 0.071, 0.009);
  }
  const line = [];
  for (let i = 0; i <= 36; i++) {
    const u = i / 36,
      side = -3.844 + 0.924 * u;
    const p = [side, 2.845 - 0.595 * sin(PI * u) + 0.37 * u, 6.338 - 6.344 * u];
    line.push(p);
    if (i % 3 === 0) {
      bar(bank, m.dark, p, [p[0], p[1] - 0.065, p[2]], 0.017);
      oval(bank, m.light, [p[0], p[1] - 0.087, p[2]], [0.031, 0.043, 0.031], null, 9);
      oval(bank, glow, [p[0], p[1] - 0.092, p[2]], [0.173, 0.187, 0.173], null, 11);
    }
  }
  bar(bank, m.timber, [-3.844, -0.234, 6.338], [-3.844, 3.02, 6.338], 0.044);
  tube(bank, m.dark, line, 0.009, false, 41, 5);
  for (let i = 0; i < 127; i++) {
    const x = (i % 2 ? -1 : 1) * (2.779 + 0.37 * r()),
      z = 0.008 + 5.734 * r(),
      h = 0.135 + 0.361 * r();
    const a = sin(i * 1.711) * 0.107;
    bar(bank, m.knit, [x, 0, z], [x + a, h, z], 0.006, 0.002, 4);
    for (let j = 0; j < 4; j++)
      oval(
        bank,
        j % 2 ? m.cord : m.patch,
        [x + a + 0.019 * sin(i + j), h - j * 0.028, z + 0.021 * cos(i + j)],
        [0.022, 0.028, 0.02],
        null,
        5
      );
  }
  assemble(bank, 'Bank under the string lights');
  const motes = new T.BufferGeometry();
  const buf = [];
  for (let i = 0; i < (compact ? 121 : 247); i++)
    buf.push((r() - 0.5) * 8.522, 0.12 + r() ** 3 * 1.943, r() * 6.112);
  motes.setAttribute('position', new T.Float32BufferAttribute(buf, 3));
  const insects = new T.Points(
    motes,
    new T.ShaderMaterial({
      uniforms: { time: u.seconds, night: u.night },
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time,night;
      varying float glint;
      void main(){
        float i=position.x*5.7+position.z*7.9;
        vec3 p=position+.177*vec3(sin(i+time*.886),cos(i*6.38+.765*time),sin(i*3.+time*.42));
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(34./max(.4,-v.z),1.,13.);
        float flash=.5+.5*cos(i*6.+1.97*time);
        glint=pow(flash,6.)*smoothstep(.41,.84,night)*smoothstep(.3,1.864,abs(p.x))*(1.-smoothstep(8.,23.,-v.z));
      }`,
      fragmentShader: `
      varying float glint;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        gl_FragColor=vec4(1.,.823,.312,glint*(exp(-10.*d)+.427*exp(-4.3*d)));
      }`
    })
  );
  stage.add(insects);
}

function flutter(stage, m) {
  const g = group(stage),
    silk = paint(0xfff2bf, 0.641, 0, { emissive: 0xfebb6e, emissiveIntensity: 0.586 });
  oval(g, m.twine, [0, 0, 0], [0.008, 0.01, 0.025]);
  const wings = [-1, 1].map((s) => {
    const f = group(g);
    oval(f, silk, [0.034 * s, 0, -0.013], [0.037, 0.005, 0.024], [0, s * 0.457, 0], 14);
    oval(f, silk, [0.024 * s, 0, 0.012], [0.024, 0.004, 0.021], null, 11);
    oval(f, m.cord, [0.043 * s, 0.005, -0.019], [0.005, 0.002, 0.006], null, 9);
    bar(f, m.twine, [0, 0, -0.012], [0.017 * s, 0.012, -0.041], 0.0011);
    return assemble(f, 'Silk wing', false);
  });
  return {
    g,
    update(t) {
      const a = t - 142;
      g.visible = a > -4.3 && a < 12.5;
      g.position.set(
        -1.176 + 0.179 * a + 0.826 * sin(1.019 * a),
        1.574 - 0.041 * a + 0.233 * cos(1.362 * a),
        1.94 + 0.654 * sin(a * 0.661) + 0.266 * a
      );
      const beat = sin(t * 26.32);
      for (const [i, w] of wings.entries()) w.rotation.z = (2 * i - 1) * (0.447 + 0.694 * beat);
    }
  };
}

function theAudience(stage, m, events) {
  const { dog, child, yard } = events.tales.hill;
  const fisher = person(stage, {
    name: 'Mender of sails',
    hat: 'rain',
    coat: 0xd9a03c,
    trim: 0x366b65,
    beard: true,
    hair: 0xe4cda2,
    scale: 0.935
  });
  const keeper = person(stage, {
    name: 'Projectionist',
    scale: 0.913,
    coat: 0x256282,
    hat: 'guard',
    beard: true,
    trim: 0xdf5c38
  });
  const neighbour = person(stage, {
    name: 'Passenger with picnic basket',
    scale: 0.834,
    coat: 0x8e4523,
    trim: 0xefb653,
    hat: 'bow',
    braid: true
  });
  const chair = group(stage);
  const legs = [-1, 1].map((s) => {
    const support = group(chair, [0, 0.237, 0]);
    for (const k of [-1, 1])
      bar(support, m.oak, [k * 0.238, -0.319, 0], [k * 0.238, s === 1 ? 0.311 : 0.689, 0], 0.024);
    bar(support, m.timber, [-0.238, -0.243, 0], [0.238, -0.243, 0], 0.022);
    if (s === -1) {
      block(support, m.knit, [0, 0.548, 0], [0.463, 0.215, 0.024], 0.009);
      for (const y of [0.426, 0.661]) bar(support, m.oak, [-0.24, y, 0], [0.24, y, 0], 0.026);
    }
    return assemble(support, 'Folding chair frame', false);
  });
  const canvas = block(chair, m.rug, [0, 0.476, 0], [0.49, 0.044, 0.383], 0.016);
  const cards = group(stage);
  block(cards, m.red, [0, 0, 0], [0.348, 0.147, 0.245], 0.026);
  block(cards, m.patch, [0, 0.079, 0], [0.361, 0.022, 0.253], 0.009);
  star(cards, m.red, [0, 0.094, 0], 0.083, 0.007, 5, [-H, 0, 0]);
  for (const s of [-1, 1]) ring(cards, m.brass, [s * 0.17, 0.025, 0], 0.044, 0.006, [0, H, 0]);
  assemble(cards, 'Biscuit tin full of drawings', false);
  const tie = walk(
    [
      [-2.761, 0.472],
      [-2.876, 0.614],
      [-2.947, 1.27],
      [-2.312, 2.186],
      [-1.848, 3.578],
      [-1.689, 4.625]
    ],
    48.1,
    57.22,
    1.108,
    [56.41, 58.43, 2.793]
  );
  const bring = walk(
    [
      [-3.519, 7.193],
      [-2.791, 6.38],
      [-1.058, 6.022],
      [-0.459, 5.991]
    ],
    54.31,
    62.711,
    1.074,
    [61.8, 63.231, 2.18]
  );
  const settle = walk(
    [
      [-0.459, 5.991],
      [-0.827, 5.154],
      [-0.925, 4.551]
    ],
    80.6,
    84.67,
    1.084,
    [83.37, 85.423, 2.964]
  );
  const picnic = walk(
    [
      [2.368, 7.484],
      [2.399, 6.668],
      [1.593, 5.579],
      [1.751, 5.14]
    ],
    56.46,
    65.8,
    1.047,
    [64.681, 66.345, -2.889]
  );
  const carry = walk(
    [
      [-1.872, 7.972],
      [-1.912, 5.761],
      [-2.111, 3.349],
      [-2.734, 1.876],
      [-2.217, 0.618]
    ],
    24.45,
    39.46,
    0.747,
    [38.73, 40.93, 2.852]
  );
  const home = walk(
    [
      [-2.217, 0.618],
      [-1.295, 1.827],
      [0.046, 2.558],
      [0.471, 3.407],
      [0.638, 4.367]
    ],
    54.51,
    64.7,
    0.768,
    [63.74, 65.31, -2.961]
  );
  const path = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU * 2;
    path.push([0.544 + 1.151 * cos(a), 3.959 + 0.819 * sin(a)]);
  }
  path.unshift([2.546, 6.951], [2.289, 5.666]);
  path.push([1.491, 3.195], [1.257, 3.273]);
  const curl = walk(path, 59.02, 78.063, 0.802, [77.41, 79.7, -2.909]);
  const listen = walk(
    [
      [1.257, 3.273],
      [0.928, 3.214],
      [0.534, 3.269],
      [0.035, 3.236]
    ],
    141.93,
    146.8,
    0.663,
    [146.3, 147.834, 2.836]
  );
  function transpose(actor) {
    const g = actor.root;
    g.position.applyMatrix4(stage.matrixWorld);
    yard.worldToLocal(g.position);
    g.rotation.y += stage.rotation.y;
  }
  const point = V();
  function grip(who) {
    const l = who.hands[0].getWorldPosition(point);
    return stage.worldToLocal(l.lerp(who.hands[1].getWorldPosition(V()), 0.5));
  }
  function update(time, t, desk) {
    stage.updateWorldMatrix(true, false);
    const tieOn = smooth(34.34, 42.1, t) - smooth(47.2, 49.12, t),
      leave = smooth(46.225, 48.38, t);
    keeper.root.userData.offDuty = t < 48;
    desk.visible = t >= 48;
    const f = tie(fisher.root, t);
    fisher.root.rotation.y += (2.601 - tie.entry) * (1 - leave);
    const line = (cleat) => [cleat * 0.242, 0.123 + 0.331 * tieOn, 0.278 + 0.187 * tieOn];
    fisher.pose(time, {
      ...f,
      left: line(-1),
      right: line(1),
      lean: 0.192 * tieOn,
      sit: smooth(58, 60.9, t),
      turn: 0.153 * sin(t * 0.71) - 0.501 * tieOn,
      nod: 0.18 * tieOn - 0.221 * leave
    });
    const childGait = t < 54.5 ? carry(child.root, t) : home(child.root, t);
    if (t >= 54.5) child.root.rotation.y += (2.852 - home.entry) * (1 - smooth(54.5, 55.783, t));
    transpose(child);
    const hold = smooth(37.93, 40.916, t) - smooth(52.4, 54.2, t);
    const sit = smooth(65.297, 68.49, t);
    const fetch = smooth(34.87, 37.14, t) - smooth(38.27, 40.33, t);
    const fold = smooth(36.637, 38.17, t);
    child.pose(time, {
      ...childGait,
      turn: -0.17 * sin(time * 0.572),
      sit,
      crouch: fetch * 0.89,
      lean: 0.317 * fetch,
      nod: 0.611 * fetch - 0.191 - 0.296 * hold,
      left: [-0.213, 0.141 + 0.041 * hold, 0.331 + 0.143 * hold],
      right: [0.219, 0.133 + 0.132 * hold, 0.33 + 0.211 * hold]
    });
    cards.position.copy(grip(child)).lerp(V(-2.256, 0.112, 2.518), fold);
    cards.rotation.y = 0.114 + 0.266 * sin(t * 0.97) * (1 - fold);
    const gait = t < 80.54 ? bring(keeper.root, t) : settle(keeper.root, t);
    if (t >= 80.54) keeper.root.rotation.y += (2.18 - settle.entry) * (1 - smooth(80.54, 81.927, t));
    const set = smooth(63.18, 65.44, t),
      put = smooth(62.1, 65.321, t) - smooth(65.72, 68.746, t);
    const turn = smooth(94.46, 97.163, t) - smooth(99.133, 101.819, t);
    const pointOut = smooth(124, 126.83, t) - smooth(129, 131.24, t);
    keeper.pose(time, {
      ...gait,
      lean: 0.296 * put,
      turn: 0.14 * sin(t * 0.69),
      nod: -0.241 + 0.716 * put,
      sit: smooth(84.61, 87.656, t),
      crouch: 0.906 * put,
      wave: smooth(103.3, 104.68, t) - smooth(108.3, 110.14, t),
      left: [-0.314, 0.176 - 0.106 * put, 0.411 + 0.17 * put],
      right: [0.311, 0.173 - 0.102 * put + 0.664 * pointOut, 0.422 + 0.136 * put + 0.243 * pointOut]
    });
    keeper.head.rotation.z += 0.694 * turn;
    desk.position
      .copy(grip(keeper))
      .sub(V(0, 0.207, 0.178))
      .lerp(V(0, 0, 5.182), set);
    desk.rotation.y = 0.089 * (1 - set);
    const takeSeat = smooth(63.67, 66.91, t);
    neighbour.pose(time, {
      ...picnic(neighbour.root, t),
      turn: -0.246 * sin(0.369 * t),
      sit: smooth(66.261, 69.517, t),
      nod: -0.178,
      right: [0.292, 0.12, 0.281]
    });
    chair.position
      .copy(grip(neighbour))
      .sub(V(0.371, 0.597, 0))
      .lerp(V(2.35, 0.032, 5.621), takeSeat);
    chair.rotation.y = -2.537;
    for (const [i, support] of legs.entries())
      support.rotation.x = (i === 0 ? -1 : 1) * (0.034 + takeSeat * 0.654);
    canvas.scale.z = 0.118 + 0.882 * takeSeat;
    const dogGait = t < 141.93 ? curl(dog.root, t) : listen(dog.root, t);
    if (t >= 141.93) dog.root.rotation.y += (-2.909 - listen.entry) * (1 - smooth(141.93, 143.316, t));
    const rise = smooth(140.62, 143.61, t);
    const alert = smooth(145.65, 147.95, t);
    dog.root.position.y += 0.035;
    transpose(dog);
    const rest = smooth(78.1, 81.39, t) - rise;
    const glance = smooth(148.374, 150.277, t) - smooth(155.763, 157.717, t);
    const tilt = 0.68 * (smooth(149.391, 151.531, t) - smooth(153.267, 155.538, t));
    dog.pose(time, {
      ...dogGait,
      sit: alert,
      crouch: 0.938 * rest,
      turn: 0.286 * sin(time * 0.77) * (1 - 0.91 * glance) - 0.876 * alert + 0.683 * glance,
      tilt,
      rest: 0.711 * rest,
      wag: 0.246 + rise * 0.326,
      nod: 0.321 * rest - 0.166 * rise - 0.227 * glance + 0.394 * tilt
    });
  }
  return { dog, child, fisher, keeper, update };
}

export function sailCinema({ scene, route, crew, events, maps, u, map, compact }) {
  const stage = group(scene, [-207.65, 6.704, -34.35], [0, -2.43, 0]);
  const camper = crew.subject.camper;
  const m = clothAndWood(maps);
  const sail = rolled(camper, m);
  const moth = flutter(stage, m);
  const cast = theAudience(stage, m, events);
  const show = projectionist({
    scene,
    stage,
    camper,
    dog: cast.dog,
    moth: moth.g,
    maps,
    u,
    m,
    route,
    compact
  });
  lamplitBank(stage, m, u, compact);
  events.tales.register(stage);
  // The bank and desk never move. Keep their lamps in both views when the props disappear.
  // Changing the light count makes Three.js rebuild the scene’s shaders during playback.
  for (const light of show.lights) scene.attach(light);
  const timeFor = (time) => (route.endless ? ((time % DAY) - 168) * 1.547 : time);
  let lit = 0,
    local = 0;
  function update(time) {
    local = timeFor(time);
    const active = !route.endless || (map.day(time) % 4 === 0 && local > 0 && local < 184);
    stage.visible = active;
    sail.visible = active && !route.endless && local < 27.61;
    lit = 0;
    if (!active) {
      for (const light of show.lights) light.intensity = 0;
      u.showLight.value.w = 0;
      return;
    }
    moth.update(local);
    cast.update(time, local, show.desk);
    lit = show.set(local);
    show.lamp?.turnOn(local);
  }
  function project(renderer) {
    if (lit > 0) show.projector.project(renderer);
    if (show.lamp && local > 157) show.lamp.project(renderer);
  }
  function frame(take, time, view) {
    const k = smooth(-1, 11, time - take.at);
    const site = (...xyz) => rigPoint(stage, ...xyz),
      van = (...xyz) => rigPoint(camper, ...xyz);
    const face = (actor) => actor.head.getWorldPosition(V());
    switch (take.shot) {
      case 'patch':
        return view(
          van(2.072 + 0.349 * k, 2.914 + 0.761 * k, 0.931 + 0.732 * k),
          van(0.169, 2.291 + 0.157 * k, -0.168),
          37.26
        );
      case 'causeway':
        return view(
          site(5.036 + 3.517 * k, 8.489 - 2.483 * k, 20.913 - 1.322 * k),
          van(0, 1.359, -0.891),
          43.72
        );
      case 'case':
        if (route.endless)
          return view(
            site(-4.64 - 0.884 * k, 1.438 + 0.372 * k, 2.94 + 2.682 * k),
            face(cast.child).add(V(0, -0.212, 0)),
            41.4
          );
        return view(
          site(1.642 - 1.693 * k, 1.44 - 0.268 * k, 7.189 - 3.78 * k),
          face(cast.child).add(V(0, -0.171, 0)),
          41.2
        );
      case 'raising':
        return view(site(3.399 - 0.503 * k, 1.593 - 0.379 * k, 6.881), site(-0.471, 1.333, -0.041), 42.671);
      case 'knot':
        return view(
          site(-1.026 + 0.923 * k, 1.243 - 0.11 * k, 1.43 - 0.618 * k),
          site(-2.435, 1.114, 0.374),
          42.163
        );
      case 'waiting':
        return view(
          site(-0.876 + 0.571 * k, 0.94 + 0.147 * k, 1.42 - 0.27 * k),
          site(-2.421, 1.016, 0.428),
          36.654
        );
      case 'tieUp':
        return events.films.pier.frame(take, time, view);
      case 'passage':
        return view(
          site(0.711 + 0.019 * k, 1.58 - 0.701 * k, 7.691 + 0.238 * k),
          site(-0.382 + 0.104 * k, 1.109 - 0.567 * k, 5.681),
          42.867
        );
      case 'circles':
        return view(site(1.137 + 0.58 * k, 5.171 + 0.47 * k, 5.319), site(0.194, 0.311, 4.201), 44.41);
      case 'reels':
        return view(site(1.25 + 0.32 * k, 0.55 + 0.23 * k, 5.648), site(0, 0.398, 5.383), 39.605);
      case 'show':
        return view(site(1.884 - 0.487 * k, 1.502 + 0.353 * k, 7.637), site(-0.153, 1.549, 0.336), 37.47);
      case 'turnHeads':
        return view(site(1.067 + 0.529 * k, 1.026 - 0.201 * k, 1.814), face(cast.keeper), 27.86);
      case 'answer':
        return view(site(-1.418 + 0.611 * k, 1.006 + 0.116 * k, 6.317), site(-0.337, 1.315, 0.787), 36.51);
      case 'flippers':
        return view(
          site(2.239 - 1.496 * k, 1.321 + 0.19 * k, 5.17 + 0.19 * k),
          site(0.007, 1.637, 0.01),
          35.81
        );
      case 'basket':
        return view(site(-2.97 + 0.39 * k, 1.191 + 0.681 * k, 5.696), site(-0.247, 1.351, 1.674), 39.7);
      case 'memory':
        return view(site(1.182 + 1.773 * k, 1.638 - 0.22 * k, 6.523), site(-0.163, 1.391, 0.429), 36.92);
      case 'moth':
        return view(
          site(2.117 + 0.94 * k, 0.754 + 0.157 * k, 4.035 - 0.084 * k),
          site(-0.009, 1.186 - 0.246 * k, 2.019 + 0.955 * k),
          43.281
        );
      case 'ears':
        return view(
          site(4.801 - 0.597 * k, 1.037 - 0.149 * k, 4.957 - 0.213 * k),
          site(0.044, 1.29, 2.256 - 0.157 * k),
          45.37 - 0.916 * k
        );
      case 'curtain':
        return view(
          van(0.424 - 0.415 * k, 1.681 - 0.231 * k, 0.331 - 0.469 * k),
          van(-0.111, 1.565 - 0.137 * k, 1.63),
          31.674 + 2.874 * k
        );
    }
  }
  return { stage, update, frame, project, projector: show.projector, lamp: show.lamp, saved: show.saved };
}
