import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  frame,
  group,
  mesh,
  oval,
  paint,
  panel,
  ring,
  star,
  surface,
  tube
} from '../camper/workshop.js';
import { curtain, dial, print } from '../camper/cabin.js';
import { lacquer } from './finishes.js';
import { cow, plushPalette } from '../camper/plush.js';

const sides = [-1, 1],
  face = [H, 0, 0];

// Longitudinal stations run from the stem to the transom. Water is at y=0.
function section(u, v) {
  const reach = 1 - (1 - u) ** 5.57;
  const transom = 1 - 0.206 * u ** 5;
  const flare = 0.58 + 0.42 * (1 - (1 - v) ** 1.62);
  const x = 1.504 * reach * transom * flare;
  const top = 0.919 + 0.292 * (1 - u) ** 5 + 0.083 * u ** 4;
  return [
    x,
    -0.539 + v * (top + 0.539),
    -3.54 + 6.812 * u + (0.378 * (1 - u) ** 6 + 0.193 * u ** 3) * (1 - v) - 0.302 * (1 - u) ** 5
  ];
}

function hull(g, m) {
  const transverse = (u, v) => {
    const [x, y, z] = section(1, v);
    return [(u * 2 - 1) * x, y, z];
  };
  surface(g, m.blue, 5, 14, transverse);
  // A continuous sheer and a narrower band just above the waterline.
  for (const s of sides) {
    const edge = (u, v) => {
      const [x, y, z] = section(u, v);
      return [s * x, y, z];
    };
    surface(g, m.blue, 68, 17, (u, v) => edge(s < 0 ? u : 1 - u, v));
    function rail(v, h, material, r, a = 0, b = 1) {
      tube(
        g,
        material,
        Array.from({ length: 31 }, (_, i) => {
          const [x, y, z] = edge(a + ((b - a) * i) / 30, v);
          return [x, y + h, z];
        }),
        r,
        false,
        49,
        7
      );
    }
    for (const v of [0.517, 0.629, 0.741, 0.853]) rail(v, 0, m.navy, 0.005);
    rail(0.429, 0, m.gold, 0.023);
    rail(0.967, 0, m.gold, 0.013);
    rail(1, 0, m.walnut, 0.057);
    rail(1, 0.039, m.gold, 0.021);
    rail(1, 0.372, m.gold, 0.026, 0.008, 0.288);
    rail(1, 0.369, m.gold, 0.022, 0.813, 1);
    for (const u of [0.012, 0.071, 0.168, 0.288, 0.813, 0.915, 1]) {
      const [x, y, z] = edge(u, 1);
      disk(g, m.gold, [x, y + 0.193, z], 0.016, 0.364, null, 0.018, 10);
      disk(g, m.brass, [x, y + 0.068, z], 0.036, 0.044, null, 0.045, 12);
      oval(g, m.gold, [x, y + 0.371, z], [0.032, 0.032, 0.032], null, 10);
    }
    for (const u of [0.243, 0.628, 0.882]) {
      const [x, y, z] = edge(u, 1);
      const f = group(g, [x + s * 0.111, y - 0.32, z], [0.122, 0, 0.073 * s]);
      for (const d of sides) {
        bar(f, m.linen, [-s * 0.16, 0.371, d * 0.113], [0, 0.191, 0], 0.012);
        oval(f, m.navy, [0, d * 0.139, 0], [0.09, 0.068, 0.09], null, 12);
        ring(f, m.brass, [0, d * 0.151, 0], 0.091, 0.009, face, 16);
      }
      disk(f, m.cream, [0, 0, 0], 0.092, 0.271, null, 0.093, 15);
      for (const d of [-0.087, -0.066, 0.062, 0.083]) ring(f, m.walnut, [0, d, 0], 0.093, 0.004, face, 18);
    }
    for (const u of [0.334, 0.476, 0.743]) {
      const [x, y, z] = edge(u, 0.759);
      const dx = section(u + 0.005, 0.759)[0] - section(u - 0.005, 0.759)[0];
      const portal = group(g, [x, y, z], [0, s * (H + Math.atan(dx / 0.06812)), 0]);
      disk(portal, m.gold, [0, 0, 0], 0.148, 0.13, face);
      disk(portal, m.navy, [0, 0, 0.07], 0.112, 0.021, face);
      ring(portal, m.brass, [0, 0, 0.081], 0.13, 0.009);
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6;
        disk(
          portal,
          m.gold,
          [0.13 * Math.sin(a), 0.13 * Math.cos(a), 0.094],
          0.009,
          0.008,
          face,
          undefined,
          6
        );
      }
    }
    for (const u of [0.104, 0.945]) {
      const [x, y, z] = edge(u, 1);
      const cleat = group(g, [x * 0.86, y + 0.065, z]);
      for (const dz of [-0.064, 0.064]) disk(cleat, m.brass, [0, 0, dz], 0.022, 0.119);
      bar(cleat, m.gold, [0, 0.06, -0.142], [0, 0.06, 0.142], 0.022);
    }
  }
  for (const [v, r, material] of [
    [0.429, 0.022, m.gold],
    [0.964, 0.014, m.gold],
    [1, 0.055, m.walnut]
  ]) {
    bar(g, material, transverse(0, v), transverse(1, v), r);
  }
  tube(
    g,
    m.gold,
    Array.from({ length: 7 }, (_, i) => section(0, i / 6)),
    0.03
  );
  surface(g, m.maple, 6, 56, (u, v) => {
    const [x, y, z] = section(1 - v, 1);
    return [(2 * u - 1) * x, y, z, u * 4, v * 5];
  });
  for (let i = 1; i < 37; i++) {
    let [x, y, z] = section(i / 37, 1);
    bar(g, m.walnut, [-x, y - 0.002, z], [x, y - 0.002, z], 0.005, 0.005, 5);
  }
  for (const s of sides) {
    const cleat = group(g, [s * 0.547, 1.002, -2.576], [0.094, 0, s * 0.217]);
    block(cleat, m.brass, [0, 0.018, 0], [0.085, 0.024, 0.219], 0.009);
    for (const z of [-0.053, 0.053]) disk(cleat, m.gold, [0, 0.064, z], 0.021, 0.067, null, 0.029, 10);
    bar(cleat, m.brass, [0, 0.098, -0.144], [0, 0.098, 0.144], 0.023, 0.022, 10);
  }
  const winch = group(g, [0, 1.028, -2.72]);
  disk(winch, m.navy, [0, 0.026, 0], 0.136, 0.064, null, 0.161);
  disk(winch, m.gold, [0, 0.095, 0], 0.084, 0.111, null, 0.097);
  for (let j = 0; j < 4; j++)
    ring(winch, m.linen, [0, 0.077 + j * 0.018, 0], 0.093 + j * 0.001, 0.011, face, 24);
  disk(winch, m.brass, [0, 0.163, 0], 0.121, 0.031);
  tube(
    g,
    m.linen,
    [
      [0, 1.166, -2.804],
      [0.11, 1.105, -2.84],
      [0.42, 1.058, -2.71],
      [0.53, 1.073, -2.589]
    ],
    0.012
  );
  for (let j = 0; j < 6; j++)
    ring(g, m.linen, [0.046, 0.99 + 0.011 * j, 2.911], 0.218 + j * 0.004, 0.019, face);
  bar(g, m.gold, [-1.171, 1.371, 3.271], [1.171, 1.371, 3.271], 0.027);
  for (const x of [-0.629, 0.629]) disk(g, m.gold, [x, 1.195, 3.269], 0.017, 0.362);
}

function lifeRing(parent, m, side) {
  const buoy = group(parent, [side * 1.225, 1.759, 1.596], [0, side * H, 0.14]);
  ring(buoy, m.orangeRed, [0, 0, 0], 0.343, 0.09, null, 56);
  for (let q = 0; q < 4; q++) {
    mesh(buoy, m.ivory, new T.TorusGeometry(0.343, 0.093, 10, 9, 0.391), [0, 0, 0], [0, 0, q * H - 0.195]);
  }
  const rope = Array.from({ length: 32 }, (_, i) => {
    const a = (TAU * i) / 32;
    const r = 0.438 + 0.042 * (0.5 - 0.5 * Math.cos(a * 4));
    return [r * Math.cos(a), r * Math.sin(a), 0];
  });
  tube(buoy, m.cream, rope, 0.012, true, 66, 6);
  block(buoy, m.gold, [0, 0.435, -0.059], [0.091, 0.055, 0.15], 0.018);
}

function helm(parent, m) {
  const wheel = group(parent, [-0.298, 1.232, -0.967], [-0.387, 0, 0]);
  ring(wheel, m.walnut, [0, 0, 0], 0.273, 0.029, null, 64);
  ring(wheel, m.gold, [0, 0, 0.027], 0.276, 0.003, null, 64);
  disk(wheel, m.brass, [0, 0, 0.014], 0.086, 0.072, face);
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8;
    const arm = group(wheel, [0, 0, 0], [0, 0, a]);
    bar(arm, m.oak, [0, 0.079, 0], [0, 0.281, 0], 0.018, 0.011, 14);
    bar(arm, m.gold, [0, 0.228, 0], [0, 0.301, 0], 0.019, 0.024, 12);
    oval(arm, m.walnut, [0, 0.344, 0], [0.021, 0.067, 0.022], null, 16);
    oval(arm, m.gold, [0, 0.09, 0.003], [0.022, 0.018, 0.02], null, 10);
    oval(arm, m.gold, [0, 0.066, 0.049], [0.007, 0.007, 0.005], null, 8);
  }
  disk(wheel, m.blue, [0, 0, 0.053], 0.047, 0.015, face);
  star(wheel, m.gold, [0, 0, 0.063], 0.033, 0.005, 5);
  return assemble(wheel, 'Eight-spoke helm', false);
}

function aftCabin(g, m, open) {
  const at = 2.43;
  const wall = new T.Shape();
  wall.moveTo(-1.058, 0.936).lineTo(1.058, 0.936).lineTo(1.058, 2.351).lineTo(-1.058, 2.351).closePath();
  for (const s of sides) {
    const x = s * 0.581;
    const hole = new T.Path();
    for (let i = 0; i < 48; i++) {
      const a = (i * TAU) / 48;
      hole[i ? 'lineTo' : 'moveTo'](x + 0.251 * Math.sin(a), 1.871 + 0.251 * Math.cos(a));
    }
    hole.closePath();
    wall.holes.push(hole);
    if (!open || s > 0) disk(g, m.window, [x, 1.871, at], 0.257, 0.018, face);
    for (const dir of sides) {
      ring(g, m.brass, [x, 1.871, at + 0.042 * dir], 0.277, 0.037, null, 52);
      ring(g, m.gold, [x, 1.871, at + 0.063 * dir], 0.24, 0.013, null, 52);
      for (let j = 0; j < 10; j++) {
        const a = (j * TAU) / 10;
        disk(
          g,
          m.gold,
          [x + 0.278 * Math.sin(a), 1.871 + 0.278 * Math.cos(a), at + 0.082 * dir],
          0.01,
          0.012,
          face,
          undefined,
          6
        );
      }
    }
  }
  panel(g, m.oak, wall, [0, 0, at], 0.092);
  for (const y of [1.459, 2.246]) block(g, m.walnut, [0, y, at], [2.125, 0.067, 0.148], 0.018);
  // A brass compass rose between the two round windows.
  ring(g, m.brass, [0, 1.868, at - 0.059], 0.133, 0.008);
  star(g, m.gold, [0, 1.868, at - 0.077], 0.176, 0.012, 4);
  star(g, m.ivory, [0, 1.868, at - 0.089], 0.119, 0.012, 4, [0, 0, H / 2]);
  oval(g, m.brass, [0, 1.868, at - 0.099], [0.022, 0.022, 0.012]);
  for (const s of sides) block(g, m.oak, [s * 0.973, 1.827, at - 0.057], [0.107, 1.024, 0.117], 0.018);
}

function compass(g, m) {
  const stand = group(g, [-0.081, 1.382, -1.464], [0, -0.116, 0]);
  disk(stand, m.walnut, [0, 0.012, 0], 0.094, 0.023, null, 0.107, 36);
  disk(stand, m.gold, [0, 0.029, 0], 0.081, 0.013, null, 0.092, 36);
  for (const s of sides) {
    bar(stand, m.brass, [s * 0.064, 0.029, 0], [s * 0.093, 0.099, 0], 0.008);
    disk(stand, m.gold, [s * 0.089, 0.095, 0], 0.013, 0.026, [0, 0, H], 0.011, 12);
  }
  const bowl = group(stand, [0, 0.09, 0], [0.718, 0, 0]);
  disk(bowl, m.brass, [0, 0, 0], 0.083, 0.062, null, 0.056, 32);
  disk(bowl, m.navy, [0, 0.032, 0], 0.077, 0.007, null, 0.077, 40);
  ring(bowl, m.gold, [0, 0.036, 0], 0.081, 0.004, face, 44);
  star(bowl, m.gold, [0, 0.036, 0], 0.043, 0.001, 8, [-H, 0, 0]);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32;
    const mark = group(bowl, [0.064 * Math.sin(a), 0.038, 0.064 * Math.cos(a)], [0, a, 0]);
    block(mark, m.cream, [0, 0, 0], [i % 4 === 0 ? 0.0032 : 0.0018, 0.001, i % 4 === 0 ? 0.014 : 0.006]);
  }
  const needle = group(bowl, [0, 0.041, 0], [0, 0.32, 0]);
  for (const s of sides)
    bar(needle, s < 0 ? m.orangeRed : m.ivory, [0, 0, 0], [0, 0, s * 0.059], 0.0085, 0.0006, 4);
  disk(bowl, m.gold, [0, 0.048, 0], 0.007, 0.008, null, 0.008, 12);
  const lens = paint(0x9fe0eb, 0.094, 0.1, {
    transparent: true,
    opacity: 0.143,
    depthWrite: false,
    envMapIntensity: 1.75
  });
  oval(bowl, lens, [0, 0.038, 0], [0.079, 0.024, 0.079], null, 24);
}
function wheelhouse(g, m, photo, open) {
  compass(g, m);
  for (const s of sides) block(g, m.enamel, [1.028 * s, 1.071, 0.364], [0.126, 0.578, 4.137], 0.041);
  block(g, m.enamel, [0, 1.073, -1.653], [2.166, 0.578, 0.118], 0.037);
  block(g, m.walnut, [0, 1.154, -1.58], [2.111, 0.356, 0.226], 0.071);
  block(g, m.walnut, [0, 1.341, -1.529], [2.092, 0.079, 0.519], 0.029);
  block(g, m.gold, [0, 1.317, -1.267], [2.001, 0.018, 0.02], 0.006);
  const gauges = group(g, [-0.304, 1.238, -1.252], [-0.385, 0, 0]);
  block(gauges, m.blue, [0, 0.004, -0.046], [0.931, 0.267, 0.103], 0.033);
  for (const x of [-0.244, 0, 0.249]) dial(gauges, m, x, 0, x === 0 ? 0.104 : 0.079);
  bar(g, m.brass, [-0.298, 1.146, -1.267], [-0.298, 1.232, -0.967], 0.042);
  print(g, m, photo, [0.247, 1.495, -1.557], 0.234, 0.213, [-0.147, -0.093, -0.059]);
  cow(g, plushPalette(m), [0.674, 1.378, -1.47], 1.081, -0.323);
  for (const side of sides) {
    const front = group(g, [0.513 * side, 1.821, -1.647], [-0.089, 0, 0]);
    frame(front, m.walnut, [0, 0, 0], 1.047, 1.023, 0.081, 0.065, 0.114);
    frame(front, m.gold, [0, 0, -0.063], 0.958, 0.941, 0.069, 0.018, 0.016);
    block(front, m.window, [0, 0, 0], [0.946, 0.923, 0.013]);
    const wall = group(g, [1.041 * side, 0, 0], [0, -H, 0]);
    for (const [z, w] of [
      [-1.11, 1.079],
      [-0.038, 1.082],
      [1.452, 1.963]
    ]) {
      const cover = z > 1;
      frame(wall, m.enamel, [z, 1.832, 0], w, 1.131, 0.077, 0.064, 0.097);
      frame(wall, m.walnut, [z, 1.831, -0.021 * side], w - 0.094, 1.023, 0.07, 0.057, 0.086);
      block(wall, cover ? m.enamel : m.window, [z, 1.831, 0], [w - 0.178, 0.885, 0.022]);
      if (!cover) curtain(wall, m, z + w * 0.33, 1.379, 0.062 * side, 0.889, 0.159, -1);
    }
    for (const z of [-1.636, 0.491, 2.394]) block(wall, m.oak, [z, 1.811, 0], [0.103, 1.074, 0.136], 0.016);
    block(wall, m.walnut, [0.339, 1.332, 0], [4.143, 0.067, 0.178], 0.013);
    block(wall, m.walnut, [0.339, 2.299, 0], [4.152, 0.107, 0.166], 0.018);
    block(wall, m.gold, [0.342, 1.161, -0.066 * side], [4.115, 0.049, 0.043], 0.012);
    lifeRing(g, m, side);
    const lamp = group(g, [side * 0.882, 2.23, -0.328]);
    bar(lamp, m.brass, [0, 0, 0], [0, -0.092, 0], 0.016);
    disk(lamp, m.brass, [0, -0.106, 0], 0.046, 0.086, null, 0.099);
    oval(lamp, m.light, [0, -0.149, 0], [0.054, 0.046, 0.054]);
  }
  aftCabin(g, m, open);
  block(g, m.walnut, [0, 2.364, 0.363], [2.367, 0.157, 4.493], 0.071);
  block(g, m.gold, [0, 2.36, 0.363], [2.39, 0.031, 4.495], 0.011);
  block(g, m.enamel, [0, 2.431, 0.36], [2.242, 0.108, 4.348], 0.051);
  const hatch = group(g, [0, 2.489, 1.369]);
  block(hatch, m.walnut, [0, 0.042, 0], [1.152, 0.107, 1.29], 0.026);
  for (const s of sides) {
    const lid = group(hatch, [0.265 * s, 0.137, 0], [0, 0, -0.178 * s]);
    block(lid, m.gold, [0, 0, 0], [0.528, 0.063, 1.187], 0.015);
    block(lid, m.navy, [0, 0.031, 0], [0.469, 0.019, 1.098], 0.009);
    block(lid, m.window, [0, 0.047, 0], [0.462, 0.011, 1.09]);
    for (let i = 0; i < 4; i++)
      block(lid, m.oak, [0, 0.053, -0.457 + i * 0.305], [0.503, 0.032, 0.039], 0.008);
    for (const z of [-0.438, 0.438])
      bar(lid, m.brass, [0.236 * s, 0.036, z - 0.058], [0.236 * s, 0.036, z + 0.058], 0.016);
  }
  bar(hatch, m.walnut, [0, 0.213, -0.6], [0, 0.213, 0.6], 0.031);
  for (const z of [-1.061, -0.224, 0.637, 1.375, 2.154])
    block(g, m.oak, [0, 2.273, z], [2.006, 0.082, 0.084], 0.014);
}

function rig(g, m) {
  const lantern = group(g, [0, 2.702, -1.624]);
  disk(lantern, m.brass, [0, -0.163, 0], 0.071, 0.177, null, 0.094);
  disk(lantern, m.navy, [0, 0, 0], 0.149, 0.233, face, 0.116);
  ring(lantern, m.gold, [0, 0, -0.119], 0.137, 0.023);
  oval(lantern, m.headlamp, [0, 0, -0.111], [0.13, 0.13, 0.048], null, 24);
  for (const sign of sides) {
    bar(g, m.gold, [sign * 0.842, 2.626, -1.34], [sign * 0.842, 2.626, 1.969], 0.023);
    for (let i = 0; i < 4; i++)
      disk(g, m.brass, [sign * 0.842, 2.553, -1.34 + i * 1.103], 0.022, 0.145, null, 0.036);
    bar(g, m.brass, [sign * 0.102, 2.926, 0.221], [sign * 0.931, 2.926, 0.221], 0.017);
    bar(g, m.linen, [0, 3.892, 0.22], [sign * 0.878, 2.61, 1.136], 0.008);
    bar(g, m.linen, [0, 3.914, 0.207], [sign * 0.699, 2.545, -1.014], 0.008);
    oval(g, m.light, [sign * 0.864, 2.956, 0.22], [0.049, 0.069, 0.047]);
  }
  disk(g, m.walnut, [0, 3.301, 0.221], 0.033, 1.677, null, 0.071, 20);
  disk(g, m.brass, [0, 2.575, 0.221], 0.081, 0.191, null, 0.137);
  for (const y of [2.754, 2.93, 3.716, 4.052]) disk(g, m.gold, [0, y, 0.221], y > 3 ? 0.046 : 0.072, 0.043);
  oval(g, m.gold, [0, 4.151, 0.221], [0.067, 0.067, 0.067]);
}

export function buildLaunch(vehicle, m, route, maps, uniforms, openPort) {
  Object.assign(m, {
    blue: lacquer(0x075667, 0.313, 0.201),
    navy: paint(0x0b303d, 0.318, 0.24),
    gold: paint(0xecaf59, 0.321, 0.641),
    orangeRed: paint(0xe94721, 0.47, 0.03)
  });
  const craft = group(vehicle);
  hull(craft, m);
  wheelhouse(craft, m, maps[route.id], openPort);
  rig(craft, m);
  assemble(craft, 'Cedar and brass launch');
  const chair = group(vehicle);
  disk(chair, m.brass, [-0.318, 0.816, -0.465], 0.089, 0.414);
  block(chair, m.leather, [-0.318, 0.986, -0.428], [0.559, 0.136, 0.512], 0.059);
  block(chair, m.leather, [-0.318, 1.178, -0.183], [0.559, 0.48, 0.101], 0.047);
  assemble(chair, 'Helm chair', false);
  const wheel = helm(vehicle, m);
  const pennant = surface(vehicle, paint(0xf34923, 0.71, 0, { side: T.DoubleSide }), 13, 1, (u, v) => [
    0,
    4.036 - 0.161 * u - 0.302 * (1 - v) * (1 - u),
    0.236 + 0.823 * u
  ]);
  const { position, uv } = pennant.geometry.attributes;
  const glow = new T.PointLight(0xffaf52, 0.328, 2.89, 1.9);
  glow.position.set(-0.227, 2.052, -0.415);
  vehicle.add(glow);
  return (_meters, turn, t) => {
    wheel.rotation.z = turn * 6.9;
    glow.intensity = 0.377 + 0.658 * smooth(0.19, 0.84, uniforms.warmth.value);
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      position.setX(i, u * (0.185 + 0.088 * Math.sin(10.3 * u - 3.1 * t)) - 0.003);
    }
    position.needsUpdate = true;
    pennant.geometry.computeVertexNormals();
  };
}
