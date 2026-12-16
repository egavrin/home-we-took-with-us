import {
  group,
  block,
  bar,
  disk,
  ring,
  oval,
  tube,
  paint,
  assemble,
  V,
  TAU,
  HALF_PI as H
} from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { rigPoint } from './fleet.js';
import { walk } from './farm.js';
const { sin, cos, PI } = Math;
const both = [-1, 1];

function sunflower(g, m, i) {
  const root = group(g, [5.445 + 0.492 * i, 0.058, 7.144 - 0.054 * sin(i)]);
  const h = 1.565 + 0.201 * sin(2.69 * i);
  const gold = group(root);
  tube(
    gold,
    m.sage,
    [
      [0, 0, 0],
      [-0.045, 0.64, 0.063],
      [0.033, h - 0.194, 0],
      [0, h, -0.127]
    ],
    0.018
  );
  for (let j = 0; j < 7; j++) {
    const a = 2.431 * j;
    const leaf = group(gold, [0.012, 0.21 + j * 0.158, 0.012], [0, a, 0]);
    bar(leaf, m.sage, [0, 0, 0], [0, 0.124, 0.144], 0.0096);
    oval(leaf, m.leaf, [0, 0.134, 0.198], [0.097, 0.019, 0.137], [-0.255, 0, 0], 10);
    bar(leaf, m.sage, [0, 0.15, 0.117], [0, 0.169, 0.309], 0.0037);
  }
  const face = group(gold, [0, h, -0.119], [0.26, PI - 0.24 + 0.496 * sin(i * 0.713), 2.431 * i]);
  oval(face, m.sage, [0, 0, 0], [0.151, 0.151, 0.044], null, 13);
  for (let j = 0; j < 19; j++) {
    const a = (TAU * j) / 19;
    oval(
      face,
      j % 2 ? m.gold : m.honey,
      [0.158 * sin(a), 0.158 * cos(a), 0.036],
      [0.033, 0.088, 0.017],
      [0.28, 0, -a],
      9
    );
  }
  oval(face, m.seeds, [0, 0, 0.048], [0.118, 0.118, 0.053], null, 15);
  for (let j = 0; j < 58; j++) {
    const r = 0.014 * Math.sqrt(j),
      a = 2.39996 * j;
    oval(face, m.husk, [r * sin(a), r * cos(a), 0.1 - 2.32 * r * r], [0.006, 0.007, 0.006], null, 6);
  }
  assemble(gold, 'Flower and seed head', false);
  root.name = i === 4 ? 'Last sunflower' : 'Station sunflower';
  return root;
}

function littleGlove(parent, maps) {
  const palm = paint(0xdf3027, 0.917, 0, { map: maps.knit, normalMap: maps.fleece });
  const cuff = paint(0xffe6bc, 0.974, 0, { map: maps.fleece });
  const glove = group(parent);
  glove.rotation.order = 'YXZ';
  oval(glove, palm, [0, -0.071, 0.003], [0.066, 0.085, 0.033]);
  oval(glove, palm, [0.054, -0.034, 0], [0.032, 0.053, 0.025], [0, 0.054, 0.612]);
  block(glove, palm, [0, 0.001, 0], [0.111, 0.063, 0.071], 0.023);
  for (let i = 0; i < 13; i++)
    oval(glove, cuff, [(i - 6) * 0.0085, 0.023, 0.013], [0.007, 0.019, 0.029], null, 8);
  for (let i = 0; i < 6; i++)
    bar(
      glove,
      cuff,
      [0, -0.055, 0.035],
      [0.033 * sin((i * TAU) / 6), -0.055 + 0.033 * cos((i * TAU) / 6), 0.037],
      0.0034
    );
  ring(glove, palm, [-0.019, 0.054, 0], 0.024, 0.0067);
  return assemble(glove, 'A red mitten', false);
}

function layBed(stage, m, maps) {
  const garden = group(stage);
  const bed = group(garden);
  block(bed, m.seeds, [6.46, 0.06, 7.18], [2.644, 0.107, 0.415]);
  for (const s of both) {
    block(bed, m.wood, [6.46, 0.084, 7.17 + s * 0.213], [2.701, 0.168, 0.042], 0.009);
    block(bed, m.wood, [6.46 + 1.328 * s, 0.084, 7.167], [0.042, 0.17, 0.446]);
  }
  for (const x of [5.312, 6.677, 7.678]) {
    block(bed, m.wood, [x, 0.687, 7.542], [0.142, 1.42, 0.144], 0.012);
    disk(bed, m.cream, [x, 1.453, 7.542], 0.012, 0.169, null, 0.133, 4);
  }
  bar(bed, m.pin, [6.677, 1.212, 7.576], [6.677, 1.24, 7.393], 0.014);
  assemble(bed, 'Day at the station');
  const flowers = Array.from({ length: 5 }, (_, i) => sunflower(garden, m, i));
  const packet = group(garden);
  block(packet, m.cream, null, [0.156, 0.211, 0.041], 0.007);
  for (let i = 0; i < 11; i++) {
    const a = (TAU * i) / 11;
    oval(
      packet,
      m.gold,
      [0.046 * cos(a), 0.036 + 0.046 * sin(a), 0.024],
      [0.012, 0.021, 0.005],
      [0, 0, a - H],
      8
    );
  }
  oval(packet, m.husk, [0, 0.036, 0.025], [0.031, 0.031, 0.007]);
  bar(packet, m.sage, [0, -0.099, 0.022], [0, 0.017, 0.024], 0.006);
  const seed = oval(garden, m.husk, [0, 0, 0], [0.014, 0.028, 0.021]);
  const mitten = littleGlove(garden, maps);
  assemble(packet, 'Seed packet', false);
  return { flowers, packet, seed, mitten, garden };
}

function restoring(stage, m) {
  const bits = group(stage);
  const tin = group(bits, [2.911, 0, 2.52]);
  disk(tin, m.teal, [0, 0.127, 0], 0.131, 0.245);
  ring(tin, m.pin, [0, 0.247, 0], 0.13, 0.011, [H, 0, 0]);
  disk(tin, m.cream, [0, 0.264, 0], 0.114, 0.011);
  for (const s of both) bar(tin, m.pin, [s * 0.132, 0.216, 0], [s * 0.071, 0.373, 0], 0.008);
  bar(tin, m.husk, [-0.075, 0.375, 0], [0.075, 0.375, 0], 0.014);
  for (let i = 0; i < 4; i++)
    block(bits, m.wood, [1.688, 0.052 + 0.073 * i, 2.419], [2.976, 0.073, 0.105], 0.008, [
      0,
      0.079 * sin(i),
      0
    ]);
  assemble(bits, 'Paint tin and boards');
  const roller = group(stage);
  bar(roller, m.wood, [0, 0, 0], [0, 0.136, 0.309], 0.022, 0.018);
  bar(roller, m.pin, [0, 0.136, 0.309], [0.184, 0.269, 0.391], 0.011);
  bar(roller, m.pin, [0.184, 0.269, 0.391], [-0.144, 0.269, 0.391], 0.011);
  disk(roller, m.teal, [0, 0.269, 0.393], 0.053, 0.312, [0, 0, H]);
  assemble(roller, 'Fresh paint', false);
  const old = group(stage);
  for (let i = 0; i < 21; i++) {
    block(old, m.wood, [-3.97 + i * 0.397, 0.478, 1.269], [0.392, 0.794, 0.018], 0.006);
    disk(old, m.pin, [-3.97 + i * 0.397, 0.786, 1.28], 0.012, 0.021, [H, 0, 0], 0.012, 7);
  }
  assemble(old, 'The whitewash', false);
  const brush = group(stage, [3.79, 0, 0]);
  for (let i = 0; i < 7; i++) block(brush, m.teal, [-i * 0.324, 0.417, 1.296], [0.326, 0.778, 0.024], 0.004);
  assemble(brush, 'Wet teal boards', false);
  return { bits, roller, old, brush };
}

// The neighbour and gardener use their usual models. Only the small objects
// carry over into later visits. The shared clock also handles backward seeks.
export function stationGarden(apples, events, port, maps, register) {
  const { stage, lad, harvest, blind } = apples;
  const { gran, plot, treat } = events.tales.patch;
  const m = {
    wood: paint(0xcd9866, 0.91, 0, { map: maps.oak }),
    seeds: paint(0x482419),
    husk: paint(0x875227),
    gold: paint(0xffaf21),
    honey: paint(0xffd340),
    leaf: paint(0x6a9c31),
    sage: paint(0x52893a),
    teal: paint(0x2a766d, 0.511),
    cream: paint(0xffedc4),
    pin: port.materials.iron
  };
  const { flowers, packet, seed, mitten, garden } = layBed(stage, m, maps);
  const { bits, roller, old, brush } = restoring(stage, m);
  for (const root of [garden, bits, roller, old, brush]) register(root);
  const lose = walk(
    [
      [10.74, 4.78],
      [8.93, 5.972],
      [7.82, 6.104],
      [6.43, 6.074],
      [5.2, 5.81],
      [3.58, 5.64],
      [1.379, 5.842]
    ],
    301,
    320,
    0.781
  );
  const find = walk(
    [
      [9.672, 5.751],
      [7.952, 5.78],
      [7.003, 5.964],
      [6.41, 6.276]
    ],
    353.13,
    359.55,
    1.134,
    [358.17, 359.77, 0]
  );
  const toPost = walk(
    [
      [6.41, 6.276],
      [6.41, 6.532],
      [6.431, 6.835]
    ],
    364.38,
    366.729,
    1.079,
    [365.91, 366.74, 0]
  );
  const hook = V(6.694, 1.17, 7.369),
    ground = V(6.645, 0.039, 6.583);
  const position = (who, side) => stage.worldToLocal(who.hands[side].getWorldPosition(V()));
  function update(day, t, time) {
    const winter = day % 4 === 2,
      spring = day % 4 === 3;
    const early = day === 0 || spring;
    const work = day === 0 && t > 278 && t < 308;
    bits.visible = old.visible = day === 0 && t < 306;
    roller.visible = work;
    brush.visible = work && t > 286;
    if (work) {
      const arm = 0.521 + 0.251 * sin(t * 2.381);
      harvest.root.userData.offDuty = false;
      harvest.root.position.set(3.47 - 1.583 * smooth(285, 300, t), 0, 1.971);
      harvest.root.rotation.y = PI;
      harvest.pose(time, {
        crouch: 0.792,
        lean: 0.227,
        nod: 0.32,
        turn: 0.123 * sin(0.83 * time),
        right: [0.215, -0.128 + arm * 0.346, 0.336],
        left: [-0.27, 0.022, 0.261]
      });
      roller.position.copy(position(harvest, 1));
      roller.rotation.y = PI;
      brush.scale.x = 0.124 + 0.876 * smooth(285, 300, t);
    }
    blind.visible = day > 0 || t >= 311;
    const sow = early && t > 50 && t < 94;
    const grow =
      day === 0
        ? smooth(73, 362, t)
        : spring
          ? smooth(74, 478, t)
          : day % 4 === 1
            ? 1 - smooth(263, 388, t)
            : winter
              ? 0
              : 1;
    for (const [i, plant] of flowers.entries()) {
      const h = 0.114 + 0.883 * grow;
      plant.visible = grow > 0.002 || (early && t > 74);
      plant.scale.set(0.19 + 0.806 * h, h, 0.19 + 0.806 * h);
      plant.rotation.z = 0.047 * sin(time * 0.78 + i * 0.731);
    }
    packet.visible = sow;
    seed.visible = sow && t < 74.61;
    if (sow) {
      const low = smooth(63.93, 68.79, t) - smooth(75, 79.18, t);
      lad.root.userData.offDuty = false;
      lad.root.position.set(6.254, 0, 6.637);
      lad.root.rotation.y = 0;
      lad.pose(time, {
        crouch: low,
        lean: 0.417 * low,
        nod: 0.438 + 0.16 * low,
        turn: 0.134 * sin(t * 0.82),
        left: [-0.218, 0.193, 0.294],
        right: [0.243, 0.247 - 0.175 * low, 0.421 + 0.083 * low]
      });
      packet.position.copy(position(lad, 0));
      packet.rotation.y = PI;
      seed.position.copy(position(lad, 1)).lerp(V(6.435, 0.095, 7.18), smooth(72.68, 74.62, t) ** 2);
    }
    mitten.visible = (winter && t > 297) || (spring && t < 61);
    mitten.position.copy(ground);
    mitten.rotation.set(-H, 1.885, -1.031);
    if (!mitten.visible) return;
    const drop = spring ? 1 : smooth(309.82, 310.74, t);
    const onPost = spring ? 1 : smooth(367.47, 369.53, t);
    const low = smooth(358.74, 361, t) - smooth(362.83, 365.37, t);
    const reach = smooth(365, 366.974, t) - smooth(369.7, 371.94, t);
    if (winter && t < 323) {
      lad.root.userData.offDuty = false;
      lad.pose(time, { ...lose(lad.root, t), turn: 0.232 * sin(time * 0.627), nod: -0.214 });
      mitten.position.copy(position(lad, 1)).lerp(ground, drop * drop);
      mitten.rotation.set(-H * drop, 0.213 + 1.672 * drop, -0.354 - 0.677 * drop);
      return;
    }
    if (winter && t > 348 && t < 379) {
      const pose = (t > 364.38 ? toPost : find)(gran.root, t);
      stage.localToWorld(gran.root.position);
      plot.worldToLocal(gran.root.position);
      gran.root.rotation.y += stage.rotation.y - plot.rotation.y;
      treat.visible = false;
      gran.pose(time, {
        ...pose,
        crouch: low,
        lean: 0.57 * low,
        nod: 0.169 + 0.384 * low - 0.176 * reach,
        left: [-0.271, 0.107, 0.207],
        right: [0.244, 0.053 - 0.159 * low + 0.344 * reach, 0.292 + 0.236 * low + 0.272 * reach]
      });
      const pick = smooth(360.767, 362.42, t);
      mitten.position.lerp(position(gran, 1), pick);
      mitten.rotation.set(-H * (1 - pick), 1.885 + 1.18 * pick, -1.031 * (1 - pick));
    }
    mitten.position.lerp(hook, onPost);
    mitten.rotation.x *= 1 - onPost;
    mitten.rotation.y += (PI - mitten.rotation.y) * onPost;
    mitten.rotation.z += (0.079 * sin(time * 1.83) - mitten.rotation.z) * onPost;
  }
  const p = (...point) => rigPoint(stage, ...point);
  function frame(shot, k, view, t) {
    switch (shot) {
      case 'sow': {
        const low = smooth(63.93, 68.79, t) - smooth(75, 79.18, t);
        return view(
          p(8.412 - 0.466 * k, 1.232 - 0.258 * low, 7.19 + 0.108 * k),
          p(6.291, 0.681 - 0.173 * low, 6.916),
          36.32
        );
      }
      case 'sunflowers':
        return view(p(4.102 + 0.626 * k, 1.739 - 0.389 * k, 4.737), p(6.361, 1.29, 7.176), 34.12);
      case 'whitewash':
        return view(
          p(0.211 - 0.591 * k, 1.392 - 0.257 * k, 2.978 - 0.369 * k),
          p(2.802 - 0.521 * k, 0.637, 1.717),
          34.94
        );
      case 'lost': {
        const drop = smooth(308.97, 312.32, t);
        const x = lad.root.position.x;
        return view(
          p(8.323 - 1.04 * k, 1.102 - 0.244 * drop, 4.432 + 0.714 * drop),
          p(x + (6.648 - x) * drop, 0.777 - 0.718 * drop, 6.019 + 0.564 * drop),
          50.32 - 11.6 * drop
        );
      }
      case 'found':
        return view(
          p(4.21 + 0.19 * k, 1.335 - 0.29 * k, 6.977),
          p(7.43 - 0.914 * k, 0.787 - 0.16 * k, 6.18 + 0.18 * k),
          47.15
        );
      case 'fence':
        return view(
          p(8.309 + 0.25 * k, 1.364 - 0.134 * k, 5.846 - 0.167 * k),
          p(6.569, 1.067 + 0.107 * k, 7.127),
          36.93
        );
    }
  }
  return { update, frame };
}
