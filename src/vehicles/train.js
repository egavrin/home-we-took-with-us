import * as T from '../../vendor/three.module.min.js';
import { randomStream, smooth } from '../routes.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  frame,
  group,
  oval,
  paint,
  ring,
  star,
  surface,
  tube
} from '../camper/workshop.js';
import { curtain, print } from '../camper/cabin.js';
import { lacquer } from './finishes.js';
import { cow, plushPalette } from '../camper/plush.js';

const sides = [-1, 1];
const axle = [0, 0, H],
  boiler = [H, 0, 0],
  rim = [0, H, 0];
const spacing = 8.44;
const wheelRadius = 0.599;
const throwRadius = 0.205;

function engine(parent, m) {
  const g = group(parent);
  block(g, m.under, [0, 0.86, 0], [1.73, 0.421, 6.45], 0.069);
  block(g, m.graphite, [0, 1.121, 0], [2.43, 0.144, 6.91], 0.044);
  block(g, m.redPaint, [0, 1.071, 0], [2.46, 0.052, 6.9], 0.012);
  for (const s of sides) {
    const z = s * 3.431;
    block(g, m.redPaint, [0, 0.913, z], [2.57, 0.412, 0.153], 0.037);
    for (const x of [-0.967, 0.967]) {
      disk(g, m.graphite, [x, 0.917, z + s * 0.17], 0.126, 0.31, boiler);
      disk(g, m.steel, [x, 0.917, z + s * 0.314], 0.202, 0.074, boiler);
    }
    for (let i = 0; i < 11; i++)
      disk(g, m.iron, [-1.126 + i * 0.223, 0.781, z + s * 0.08], 0.019, 0.018, boiler, undefined, 9);
    bar(g, m.under, [0, 0.772, z], [0, 0.733, z + 0.462 * s], 0.093);
    bar(g, m.brass, [s * 1.103, 1.186, -2.86], [s * 1.103, 1.245, 1.421], 0.027);
  }
  // Firebox, smokebox, rolled boiler bands, safety valves and the flared chimney.
  disk(g, m.green, [0, 1.997, -0.427], 0.812, 4.36, boiler, undefined, 48);
  disk(g, m.graphite, [0, 1.997, -2.613], 0.831, 1.1, boiler, undefined, 52);
  for (const z of [-3.15, -2.061, -1.936, -0.972, 0.16, 1.183]) {
    disk(g, m.gold, [0, 1.997, z], 0.838, 0.049, boiler, undefined, 48);
    ring(g, m.brass, [0, 1.997, z - 0.015], 0.837, 0.009, null, 48);
  }
  disk(g, m.iron, [0, 1.997, -3.192], 0.691, 0.133, boiler, undefined, 42);
  oval(g, m.graphite, [0, 1.997, -3.245], [0.652, 0.652, 0.099], null, 28);
  ring(g, m.gold, [0, 1.997, -3.292], 0.57, 0.022);
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    disk(
      g,
      m.brass,
      [0.743 * Math.sin(a), 1.997 + 0.743 * Math.cos(a), -3.177],
      0.027,
      0.058,
      boiler,
      0.028,
      9
    );
  }
  for (const side of sides) {
    const y = 1.997 + side * 0.238;
    block(g, m.iron, [-0.495, y, -3.335], [0.313, 0.073, 0.054], 0.014);
    disk(g, m.steel, [-0.647, y, -3.341], 0.044, 0.184, null, 0.043, 12);
    for (const x of [-0.571, -0.422]) disk(g, m.zinc, [x, y, -3.368], 0.018, 0.024, boiler, 0.018, 8);
    bar(g, m.gold, [0.447, y, -3.361], [0.524, y, -3.389], 0.017);
  }
  bar(g, m.brass, [0.524, 1.733, -3.389], [0.524, 2.26, -3.389], 0.019);
  bar(g, m.steel, [-0.137, 1.576, -3.337], [0.154, 1.632, -3.345], 0.023);
  disk(g, m.brass, [0, 1.606, -3.356], 0.054, 0.039, boiler);
  for (const [x, y, z, s] of [
    [0, 2.095, -3.366, 1],
    [-0.883, 1.357, -3.065, 0.462],
    [0.883, 1.357, -3.065, 0.462]
  ]) {
    const lens = group(g, [x, y, z]);
    lens.scale.setScalar(s);
    disk(lens, m.gold, [0, 0, -0.045], 0.317, 0.305, boiler);
    ring(lens, m.iron, [0, 0, -0.2], 0.269, 0.03);
    oval(lens, m.headlamp, [0, 0, -0.205], [0.257, 0.257, 0.038]);
    ring(lens, m.brass, [0, 0, -0.229], 0.26, 0.012);
  }
  for (const [y, top, bottom, h, finish] of [
    [2.77, 0.326, 0.454, 0.185, m.graphite],
    [2.924, 0.267, 0.335, 0.207, m.iron],
    [3.197, 0.294, 0.265, 0.418, m.graphite],
    [3.474, 0.416, 0.288, 0.149, m.graphite],
    [3.567, 0.441, 0.423, 0.064, m.gold],
    [3.619, 0.395, 0.426, 0.053, m.iron],
    [3.65, 0.335, 0.339, 0.027, m.under]
  ])
    disk(g, finish, [0, y, -2.317], top, h, null, bottom, 40);
  for (const [z, r, h, surface] of [
    [-0.286, 0.362, 0.466, m.green],
    [0.752, 0.177, 0.235, m.gold],
    [-1.324, 0.152, 0.252, m.gold]
  ]) {
    disk(g, m.brass, [0, 2.807, z], r * 1.28, 0.116, null, r * 1.5);
    disk(g, surface, [0, 2.813 + h / 2, z], r, h);
    oval(g, surface, [0, 2.81 + h, z], [r, 0.58 * r, r]);
    ring(g, m.gold, [0, 2.774 + h, z], r * 0.998, 0.017, boiler);
    disk(g, m.gold, [0, 2.886 + h + 0.56 * r, z], r * 0.343, 0.136);
  }
  for (const side of sides) {
    const x = side * 0.884;
    for (let i = 0; i < 16; i++) {
      const a = (i / 15) * 2.844 - 1.42;
      const y = 1.997 + 0.82 * Math.sin(a),
        b = side * 0.82 * Math.cos(a);
      for (const z of [-2.114, -3.083])
        oval(g, m.steel, [b * 1.013, y + 0.009 * Math.sin(a), z], [0.022, 0.022, 0.023], null, 7);
    }
    for (let j = 0; j < 20; j++) {
      disk(g, m.brass, [side * 1.221, 1.472, -1.489 + j * 0.164], 0.014, 0.016, axle, 0.012, 7);
    }
    for (const z of [-1.752, -0.812, 0.326, 1.276]) {
      block(g, m.iron, [side * 0.792, 1.612, z], [0.089, 0.096, 0.073], 0.013);
      bar(g, m.brass, [side * 0.685, 1.591, z], [side * 0.843, 1.688, z], 0.017);
    }
    tube(
      g,
      m.steel,
      [
        [side * 0.492, 2.621, 1.533],
        [side * 0.53, 2.636, 0.861],
        [side * 0.539, 2.64, -0.276],
        [side * 0.472, 2.679, -1.272],
        [side * 0.347, 2.713, -1.339]
      ],
      0.023,
      false,
      27,
      9
    );
    tube(
      g,
      m.gold,
      [
        [x, 2.016, -2.55],
        [x, 2.01, -2.18],
        [x, 2.037, -1.41],
        [x, 2.064, 0.099],
        [x, 2.058, 1.596]
      ],
      0.024
    );
    for (let i = 0; i < 8; i++)
      bar(g, m.brass, [x * 0.864, 2.016, -2.38 + i * 0.527], [x, 2.026, -2.38 + i * 0.527], 0.026);
    tube(
      g,
      m.brass,
      [
        [x, 1.29, -2.29],
        [x, 1.47, -2.03],
        [x, 1.5, -1.62],
        [x, 1.49, 0.29],
        [x, 1.62, 0.57],
        [x, 1.655, 1.61]
      ],
      0.046
    );
    disk(g, m.green, [side * 1.025, 0.84, -2.197], 0.318, 0.944, boiler);
    for (const z of [-2.674, -1.748]) disk(g, m.gold, [side * 1.025, 0.84, z], 0.326, 0.054, boiler);
    disk(g, m.iron, [side * 1.025, 0.84, -2.711], 0.264, 0.044, boiler);
    block(g, m.green, [side * 1.085, 1.359, 0.07], [0.268, 0.372, 3.376], 0.061);
    block(g, m.gold, [side * 1.219, 1.341, 0.069], [0.018, 0.027, 3.23]);
  }
  const cab = group(g, [0, 0, 2.325]);
  for (const z of [-0.906, 0.91]) block(cab, m.green, [0, 2.629, z], [2.361, 1.537, 0.096], 0.026);
  block(cab, m.green, [0, 1.616, 0], [2.484, 1.086, 2.009], 0.081);
  for (const side of sides) {
    block(cab, m.green, [side * 1.197, 2.635, -0.834], [0.145, 1.47, 0.412], 0.028);
    block(cab, m.green, [side * 1.197, 2.635, 0.795], [0.145, 1.47, 0.47], 0.028);
    const pane = group(cab, [side * 1.208, 2.644, -0.035], [0, H, 0]);
    block(pane, m.window, [0, 0, 0], [1.237, 1.09, 0.041]);
    frame(pane, m.gold, [0, 0, 0.071 * side], 1.302, 1.124, 0.152, 0.046, 0.048);
    bar(pane, m.gold, [-0.65, -0.48, 0.093 * side], [-0.65, -1.414, 0.093 * side], 0.022);
    frame(pane, m.gold, [0, -0.999, side * 0.046], 1.586, 0.731, 0.088, 0.017, 0.024);
    star(pane, m.gold, [0, -0.992, 0.075 * side], 0.184, 0.02);
    for (const z of [-0.906, 0.91]) {
      disk(cab, m.iron, [side * 0.755, 2.739, z * 1.083], 0.308, 0.061, boiler);
      ring(cab, m.gold, [side * 0.755, 2.739, z * 1.129], 0.289, 0.033);
      disk(cab, m.lit, [side * 0.755, 2.739, z * 1.125], 0.261, 0.037, boiler);
    }
    for (let i = 0; i < 3; i++)
      block(cab, m.iron, [side * 1.254, 0.463 + 0.21 * i, 0.293], [0.326, 0.051, 0.77], 0.015);
  }
  for (const sign of sides) {
    const x = sign * 1.307;
    for (let j = 0; j < 6; j++)
      block(cab, m.iron, [x, 0.97 + 0.071 * j, -0.674], [0.053, 0.028, 0.512], 0.006);
    for (const z of [-0.793, 0.723]) {
      bar(cab, m.gold, [x, 1.074, z], [x, 2.158, z], 0.02);
      for (const y of [1.096, 2.138]) bar(cab, m.brass, [x, y, z], [sign * 1.192, y, z], 0.022);
    }
  }
  block(cab, m.graphite, [0, 3.408, 0], [2.793, 0.168, 2.452], 0.072);
  block(cab, m.gold, [0, 3.332, 0], [2.775, 0.033, 2.411], 0.014);
  block(cab, m.green, [0, 3.517, 0], [2.557, 0.121, 2.11], 0.053);
  block(cab, m.iron, [0, 3.588, 0.122], [1.157, 0.126, 0.967], 0.042);
  for (let j = 0; j < 5; j++)
    block(cab, m.graphite, [0, 3.656, -0.215 + j * 0.168], [1.073, 0.056, 0.119], 0.017, [0.159, 0, 0]);
  assemble(g, 'Emerald tank engine');
}

function wheels(parent, m, z, r, powered) {
  const pair = group(parent, [0, r, z]);
  const cast = group(pair);
  disk(cast, m.under, [0, 0, 0], 0.104, 1.897, axle, undefined, 12);
  for (const s of sides) {
    const x = s * 0.743;
    disk(cast, m.graphite, [x, 0, 0], r, 0.155, axle, undefined, 48);
    disk(cast, m.under, [s * 0.675, 0, 0], r + 0.033, 0.037, axle, undefined, 28);
    ring(cast, m.zinc, [s * 0.836, 0, 0], r - 0.041, 0.033, rim, 28);
    ring(cast, powered ? m.redPaint : m.steel, [s * 0.842, 0, 0], r - 0.086, 0.029, rim, 28);
    if (powered)
      for (let i = 0; i < 14; i++) {
        const a = (i * TAU) / 14;
        bar(
          cast,
          m.redPaint,
          [s * 0.854, 0, 0],
          [s * 0.86, Math.cos(a) * (r - 0.079), Math.sin(a) * (r - 0.079)],
          0.029,
          0.025,
          5
        );
      }
    disk(cast, powered ? m.gold : m.steel, [s * 0.86, 0, 0], r * 0.267, 0.106, axle, undefined, 14);
    if (powered) {
      const crank = group(cast, null, [s > 0 ? H : 0, 0, 0]);
      disk(crank, m.redPaint, [s * 0.926, throwRadius, 0], 0.091, 0.122, axle);
      disk(crank, m.gold, [s * 1.022, throwRadius, 0], 0.072, 0.061, axle, undefined, 12);
      disk(crank, m.iron, [s * 0.878, -0.317, 0], 0.144, 0.057, axle, undefined, 18);
    }
  }
  assemble(cast, 'Wheelset', false);
  return (meters, rail, station) => {
    // Let each coach axle turn into the bend. The three coupled driving axles stay rigid.
    if (!powered && rail) {
      const point = parent.worldToLocal(rail.at(station - z));
      const dir = parent.worldToLocal(rail.at(station - z + 0.34)).sub(point);
      pair.position.copy(point);
      pair.position.y += r;
      pair.rotation.y = Math.atan2(-dir.x, -dir.z);
    } else {
      pair.position.set(0, r, z);
      pair.rotation.y = 0;
    }
    pair.rotation.order = 'YXZ';
    pair.rotation.x = -meters / r;
  };
}

// The cranks on opposite sides are a quarter turn apart. A sliding bearing
// at cylinder height constrains each main rod to its actual length.
function linkage(loco, m, side) {
  const x = side * 1.114,
    length = 1.38;
  const coupling = group(loco);
  block(coupling, m.zinc, [side * 0.961, 0, 0], [0.066, 0.084, 2.533], 0.027);
  disk(coupling, m.iron, [side * 1.077, 0, 0], 0.089, 0.15, axle);
  disk(coupling, m.gold, [side * 1.169, 0, 0], 0.057, 0.041, axle, undefined, 12);
  assemble(coupling, 'Coupling rod', false);
  const cross = group(loco);
  disk(cross, m.chrome, [0, 0, -0.386], 0.041, 0.775, boiler);
  block(cross, m.iron, [0, 0, 0], [0.149, 0.167, 0.162], 0.023);
  disk(cross, m.gold, [side * 0.084, 0, 0], 0.052, 0.051, axle, undefined, 12);
  assemble(cross, 'Crosshead', false);
  const main = bar(loco, m.chrome, [x, 0, 0], [x, length, 0], 0.049, 0.061);
  main.name = 'Connecting rod';
  main.castShadow = true;
  return (angle) => {
    const a = angle + (side > 0 ? H : 0);
    const y = wheelRadius + throwRadius * Math.cos(a),
      z = throwRadius * Math.sin(a);
    coupling.position.set(0, y, z);
    const dy = 0.84 - y,
      dz = -Math.sqrt(length * length - dy * dy);
    cross.position.set(x, 0.84, z + dz);
    main.position.set(x, y + dy / 2, z + dz / 2);
    main.rotation.x = Math.atan2(dz, dy);
  };
}

// A railway tea glass in a perforated brass holder, with a folded linen coaster.
function tea(parent, m) {
  const seat = group(parent, [0.916, 1.909, -1.621], [0, -0.213, 0]);
  const glass = paint(0xedece3, 0.115, 0.08, {
    transparent: true,
    opacity: 0.187,
    side: T.DoubleSide,
    depthWrite: false
  });
  const amber = paint(0x823410, 0.188, 0.037, { emissive: 0x761f04, emissiveIntensity: 0.152 });
  block(seat, m.linen, [0, 0.002, 0], [0.159, 0.006, 0.178], 0.002);
  for (const z of [-0.074, 0.074]) block(seat, m.wine, [0, 0.005, z], [0.149, 0.0009, 0.003]);
  disk(seat, m.brass, [0, 0.011, 0], 0.054, 0.012, null, 0.06, 40);
  disk(seat, m.gold, [0, 0.02, 0], 0.048, 0.009, null, 0.053, 40);
  disk(seat, glass, [0, 0.087, 0], 0.046, 0.137, null, 0.041, 40);
  disk(seat, amber, [0, 0.076, 0], 0.044, 0.109, null, 0.04, 40);
  disk(seat, m.brass, [0, 0.044, 0], 0.046, 0.043, null, 0.044, 40);
  for (const y of [0.014, 0.028, 0.061, 0.084, 0.093])
    ring(seat, m.gold, [0, y, 0], y < 0.021 ? 0.055 : 0.046, 0.0026, boiler, 40);
  for (let i = 0; i < 14; i++) {
    const a = (TAU * i) / 14;
    const inset = group(seat, [Math.sin(a) * 0.045, 0.073, Math.cos(a) * 0.045], [0, a, 0]);
    ring(inset, m.brass, [0, 0, 0], 0.0093, 0.00176, null, 12);
  }
  star(seat, m.gold, [-0.047, 0.042, 0], 0.0145, 0.002, 5, [0, -H, 0]);
  ring(seat, glass, [0, 0.155, 0], 0.045, 0.0024, boiler, 44);
  tube(
    seat,
    m.brass,
    [
      [0, 0.087, 0.046],
      [0, 0.106, 0.066],
      [0, 0.093, 0.081],
      [0, 0.056, 0.076],
      [0, 0.034, 0.048]
    ],
    0.0048,
    false,
    22,
    7
  );
  for (const y of [0.033, 0.089]) oval(seat, m.gold, [0, y, 0.048], [0.008, 0.009, 0.006], null, 8);
}
function coach(parent, m, first, art, serving) {
  const g = group(parent);
  block(g, m.under, [0, 0.721, 0], [2.042, 0.415, 8.82], 0.066);
  block(g, m.wine, [0, 1.251, 0], [2.511, 0.849, 8.859], 0.068);
  block(g, m.walnut, [0, 1.667, 0], [2.406, 0.066, 8.711]);
  block(g, m.gold, [0, 1.657, 0], [2.565, 0.067, 8.795], 0.021);
  block(g, m.brass, [0, 0.957, 0], [2.551, 0.048, 8.77]);
  for (const side of sides) {
    const x = side * 1.225;
    for (const z of [-4.337, 4.337]) {
      block(g, m.enamel, [x, 2.313, z], [0.133, 1.34, 0.235], 0.027);
    }
    const wall = group(g, [x, 0, 0], [0, -H, 0]);
    for (let i = -2; i <= 2; i++) {
      const z = 1.695 * i;
      block(wall, m.enamel, [z - 0.83, 2.34, 0], [0.197, 1.372, 0.121]);
      frame(wall, m.enamel, [z, 2.314, 0], 1.61, 1.367, 0.122, 0.104, 0.121);
      frame(wall, m.gold, [z, 2.316, -0.072 * side], 1.424, 1.19, 0.084, 0.031, 0.034);
      if (serving && side > 0 && !i) {
        const sash = block(parent, m.window, [x, 2.316, 0], [0.016, 1.153, 1.37]);
        sash.name = 'Buffet sash';
      } else block(wall, m.window, [z, 2.316, 0], [1.37, 1.153, 0.016]);
      frame(wall, m.gold, [z, 1.292, -0.043 * side], 1.563, 0.528, 0.084, 0.016, 0.018);
      block(wall, m.walnut, [z, 1.714, 0.069 * side], [1.516, 0.082, 0.211], 0.014);
      if (first && (side > 0 || i >= 1)) {
        for (const sign of sides)
          curtain(wall, m, z + 0.631 * sign, 1.746, 0.126 * side, 1.092, 0.293, -sign);
      } else {
        for (const s of sides)
          block(
            wall,
            m.linen,
            [z + s * 0.551, 2.34, 0.079 * side],
            [0.247, 1.172, 0.076],
            0.034,
            [0, 0, s * 0.044],
            1
          );
      }
      if (!first || i < 1) {
        block(g, m.leather, [side * 0.78, 1.898, z + 0.665], [0.762, 0.495, 0.136], 0.051, null, 1);
        block(g, m.tan, [side * 0.78, 1.759, z + 0.424], [0.75, 0.129, 0.538], 0.04, null, 1);
        disk(g, m.lit, [side * 0.898, 2.714, z + 0.49], 0.059, 0.168, null, 0.116, 14);
        bar(g, m.brass, [side * 0.91, 2.73, z + 0.49], [side * 0.91, 2.992, z + 0.49], 0.014);
      }
    }
    block(g, m.walnut, [side * 1.148, 2.963, 0], [0.144, 0.156, 8.746], 0.018);
    bar(g, m.gold, [side * 1.071, 2.844, -4.24], [side * 1.071, 2.844, 4.24], 0.017);
    block(g, m.enamel, [0, 2.311, side * 4.348], [2.4, 1.34, 0.122], 0.052);
    block(g, m.walnut, [0, 2.322, side * 4.259], [2.321, 1.316, 0.059], 0.029);
    for (const x of [-0.797, 0.797]) {
      block(g, m.red, [x, 1.164, side * 4.456], [0.141, 0.163, 0.073], 0.04);
      disk(g, m.iron, [x, 0.831, side * 4.571], 0.152, 0.235, boiler);
    }
    block(g, m.wine, [0, 1.973, side * 4.449], [0.793, 2.061, 0.064], 0.024);
    block(g, m.iron, [0, 2.307, side * 4.496], [0.533, 0.846, 0.036], 0.015);
    block(g, m.gold, [0, 2.321, side * 4.526], [0.587, 0.057, 0.032]);
    bar(g, m.under, [0, 0.731, side * 4.39], [0, 0.727, side * 4.93], 0.103);
    for (let i = 0; i < 8; i++) {
      const z = i - 3.5;
      bar(g, m.steel, [side * 1.067, 0.646, z - 0.47], [side * 1.067, 0.86, z + 0.43], 0.04);
    }
  }
  block(g, m.graphite, [0, 3.079, 0], [2.813, 0.211, 9.184], 0.083);
  block(g, m.walnut, [0, 2.979, 0], [2.466, 0.068, 8.846]);
  block(g, m.gold, [0, 2.995, 0], [2.786, 0.049, 9.119], 0.017);

  // Rolled metal roof with raised transverse seams and four mushroom vents.
  const roof = (u, v) => {
    const x = 2.7 * (u - 0.5);
    return [x, 3.333 - 0.179 * (x / 1.35) ** 2, 4.562 - v * 9.124];
  };
  surface(g, m.graphite, 24, 2, roof);
  for (const s of [0, 1]) {
    surface(g, m.iron, 24, 1, (u, v) => {
      const [x, y, z] = roof(s ? 1 - u : u, s);
      return [x, 3.124 + (y - 3.124) * v, z];
    });
  }
  for (let j = 0; j <= 10; j++) {
    const seam = Array.from({ length: 13 }, (_, i) => roof(i / 12, 0.003 + (0.994 * j) / 10));
    tube(g, m.iron, seam, 0.012, false, 18, 6);
  }
  for (const z of [-3, -1, 1, 3]) {
    disk(g, m.graphite, [0, 3.367, z], 0.123, 0.164);
    disk(g, m.zinc, [0, 3.449, z], 0.161, 0.036);
  }
  for (const z of [-2.982, 2.982]) {
    block(g, m.under, [0, 0.602, z], [1.951, 0.316, 2.074], 0.06);
    for (const s of sides)
      for (const d of [-0.596, 0.596]) {
        block(g, m.steel, [s * 1.019, 0.485, z + d], [0.189, 0.206, 0.326], 0.038, null, 1);
      }
  }
  if (first) {
    // A window table in the travelling compartment, clear of the glass.
    block(g, m.maple, [0.919, 1.873, -1.584], [0.611, 0.069, 1.063], 0.031);
    block(g, m.walnut, [0.625, 1.862, -1.585], [0.038, 0.052, 1.058], 0.018);
    print(g, m, art, [0.976, 2.039, -1.913], 0.282, 0.217, [-0.015, -H - 0.241, 0.106]);
    tea(g, m);
    cow(g, plushPalette(m), [0.938, 1.911, -1.308], 1.092, -1.87);
    block(g, m.wine, [0, 2.079, 4.192], [2.304, 0.879, 0.071], 0.024);
    for (let i = -3; i <= 3; i++) star(g, m.gold, [i * 0.225, 2.593, 4.21], 0.026 + i * i * 0.0018, 0.011);
    block(g, m.maple, [0, 2.724, 4.19], [1.9, 0.033, 0.059], 0.009);
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.141;
      const y = 2.882 - 0.11 * Math.abs(Math.cos(i * 0.524));
      oval(g, m.lit, [x, y, 4.104], [0.018, 0.027, 0.018], null, 8);
      bar(g, m.brass, [x, y + 0.026, 4.104], [x, 2.931, 4.119], 0.004);
    }
  }
  assemble(g, first ? 'Sleeping compartment' : 'Second carriage');
}

function plume(scene, route, uniforms, loco) {
  const seeds = [],
    r = randomStream(route.seed + 3968);
  for (let i = 0; i < 87; i++) seeds.push(i / 87, r(), r());
  const geometry = new T.BufferGeometry();
  const centers = new T.BufferAttribute(new Float32Array(seeds.length), 3);
  centers.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', centers);
  geometry.setAttribute('seed', new T.Float32BufferAttribute(seeds, 3));
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...uniforms, pixelHeight: { value: 0 } },
      vertexShader: `
      attribute vec3 seed;
      uniform float seconds,pixelHeight;
      varying vec3 plume;
      void main(){
       float u=fract(seed.x+seconds*.29);
       plume=vec3(u,seed.yz);
       vec4 v=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*v;
       gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*(.177+sqrt(u)*1.51+u*.661)*(.669+.57*seed.y)/max(.4,-v.z),1.,480.);
      }`,
      fragmentShader: `
      uniform sampler2D noise;
      uniform float seconds,warmth;
      varying vec3 plume;
      void main(){
        vec2 st=gl_PointCoord-.5;
        float age=plume.x;
        float n=texture2D(noise,st*.259+plume.yz+vec2(.016,-.024)*seconds).g;
        float eddy=texture2D(noise,st*.572-plume.zy+vec2(.048,-.078)*seconds).r;
        float d=length(st)+.267*(n-.513)+.115*(eddy-.5);
        float a=(1.-smoothstep(.021,.491,d))*(1.-smoothstep(.25,1.,age))*smoothstep(.0,.051,age);
        vec3 steam=mix(vec3(1.,.976,.929),vec3(.871,.816,.865),warmth);
        float pulse=.782+.218*sin(seconds*5.113-age*16.8);
        float shade=.833+.114*n+.11*eddy-.138*st.y;
        gl_FragColor=vec4(steam*shade,.337*a*pulse);
      }`
    })
  );
  points.frustumCulled = false;
  points.onBeforeRender = (renderer) => {
    points.material.uniforms.pixelHeight.value = renderer.domElement.height;
  };
  scene.add(points);
  const chimney = new T.Vector3();
  return (time) => {
    loco.localToWorld(chimney.set(0, 3.669, -2.317));
    const stack = (at) => {
      const { roll, rotate, reverse } = route.yard.move(at);
      if (roll === 1) {
        const p = route.yard.point(0, 0, -reverse),
          a = route.yard.yaw + rotate;
        p.x -= 2.317 * Math.sin(a);
        p.z -= 2.317 * Math.cos(a);
        return p;
      }
      return route.track.at(
        route.station(at) + spacing + 2.317 + roll * (route.yard.pivot - route.yard.station - spacing)
      );
    };
    const now = stack(time);
    const dx = chimney.x - now.x,
      dz = chimney.z - now.z;
    for (let i = 0; i < centers.count; i++) {
      const age = (seeds[3 * i] + time * 0.29) % 1;
      const at = time - age / 0.29;
      const center = stack(at);
      const right = (seeds[3 * i + 1] - 0.5) * age * 2.38 + Math.sin(at * 4) * age * 0.56;
      centers.setXYZ(
        i,
        center.x + dx + right + 2.746 * age * age,
        center.y + 3.67 + age * (4.73 + 1.66 * seeds[3 * i + 2]),
        center.z + dz + age * 2.1
      );
    }
    centers.needsUpdate = true;
  };
}

export function buildTrain(vehicle, m, route, maps, scene, uniforms) {
  Object.assign(m, {
    graphite: paint(0x282e36, 0.372, 0.543),
    iron: paint(0x373a38, 0.39, 0.62),
    redPaint: lacquer(0xb72d1e, 0.36, 0.285),
    green: lacquer(0x096048, 0.296, 0.376),
    gold: paint(0xe4aa51, 0.32, 0.622),
    wine: lacquer(0x85352c, 0.348, 0.227),
    lit: paint(0xffcc89, 0.366, 0, { emissive: 0xffa447, emissiveIntensity: 1.04 })
  });
  const loco = group(vehicle),
    rear = group(vehicle);
  loco.name = 'Locomotive';
  rear.name = 'Passenger coach';
  loco.position.z = -spacing;
  rear.position.z = 9.455;
  engine(loco, m);
  const controls = group(loco, [0, 0, 2.325]);
  block(controls, m.leather, [0.831, 1.883, 0.147], [0.593, 0.136, 0.587], 0.043);
  for (const dx of [-0.186, 0.186]) {
    bar(controls, m.brass, [0.889 + dx, 1.921, -0.589], [0.921 + dx, 2.161, -0.318], 0.023);
    oval(controls, m.walnut, [0.921 + dx, 2.161, -0.318], [0.044, 0.069, 0.045]);
  }
  assemble(controls, 'Driver controls', false);
  coach(vehicle, m, true, maps.train, route.serving);
  coach(rear, m, false);
  const axles = [];
  for (const coach of [vehicle, rear])
    for (const z of [-3.578, -2.386, 2.386, 3.578]) axles.push(wheels(coach, m, z, 0.395, false));
  for (const z of [-2.764, 2.666]) axles.push(wheels(loco, m, z, 0.393, false));
  for (const z of [-1.226, 0, 1.226]) axles.push(wheels(loco, m, z, wheelRadius, true));
  const links = sides.map((s) => linkage(loco, m, s));
  const smoke = plume(scene, route, uniforms, loco);
  const inverse = new T.Quaternion();
  const align = (part, at) => {
    const rail = route.track;
    const vec = rail
      .at(at + 2)
      .sub(rail.at(at - 2))
      .normalize();
    part.position.copy(rail.at(at)).sub(vehicle.position).applyQuaternion(inverse);
    part.rotation.set(Math.asin(vec.y), Math.atan2(-vec.x, -vec.z), 0, 'YXZ');
    part.quaternion.premultiply(inverse);
  };
  return (meters, _turn, t) => {
    inverse.copy(vehicle.quaternion).invert();
    const yard = route.yard,
      { roll, rotate, reverse, h } = yard.move(t);
    const travel = meters + (yard.pivot - yard.station - spacing) * roll;
    align(loco, travel + spacing);
    if (roll === 1) {
      loco.position
        .copy(yard.point(0, 0, -reverse))
        .sub(vehicle.position)
        .applyQuaternion(inverse);
      loco.rotation.set(0, yard.yaw + rotate, 0, 'YXZ');
      loco.quaternion.premultiply(inverse);
    }
    align(rear, meters - 9.455);
    const engine = travel - reverse;
    for (const [i, spin] of axles.entries()) {
      if (i < 8) spin(meters, route.track, i < 4 ? meters : meters - 9.455);
      else spin(engine, roll < 1 ? route.track : null, travel + spacing);
    }
    for (const move of links) move(-engine / wheelRadius);
    if (roll > 0) {
      const lamp = loco.localToWorld(new T.Vector3(0, 2, -3.62)),
        dir = loco.getWorldDirection(new T.Vector3());
      uniforms.headlight.value.set(lamp.x, lamp.z, -dir.x, -dir.z);
    }
    m.lit.emissiveIntensity =
      (0.33 + 1.49 * smooth(0.31, 0.88, uniforms.warmth.value)) * (1 - 0.83 * smooth(130, 139, h));
    smoke(t);
  };
}
