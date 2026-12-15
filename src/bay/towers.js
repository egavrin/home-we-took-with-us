import * as T from '../../vendor/three.module.min.js';
import {
  assemble,
  group,
  block,
  panel,
  bar,
  disk,
  ring,
  surface,
  TAU,
  HALF_PI as H
} from '../camper/workshop.js';

const leftRight = [-1, 1];
const face = [H, 0, 0];
const spires = [
  [0, -5, 4.78, 22.47, 13.71],
  [-9, -1, 3.54, 16.9, 10.36],
  [9, -4, 3.03, 18.3, 9.626],
  [-15, 4, 2.489, 11.759, 7.45],
  [15, 4, 2.808, 12.611, 8.948],
  [-5, 7.9, 2.134, 9.85, 6.11],
  [5, 7.9, 2.134, 9.85, 6.11]
];

function lancet(g, m, x, y, z, w, h, lit) {
  const shape = new T.Shape()
    .moveTo(-w / 2, 0)
    .lineTo(-w / 2, h * 0.7)
    .quadraticCurveTo(-w * 0.5, h * 0.851, 0, h)
    .quadraticCurveTo(w * 0.5, h * 0.851, w * 0.5, h * 0.7)
    .lineTo(w / 2, 0)
    .closePath();
  const part = group(g, [x, y, z]);
  panel(part, m.charcoal, shape, [0, 0, 0], 0.121, 0);
  const sash = panel(part, lit ? m.lamp : m.railGlass, shape, [0, 0.104, 0.081], 0.105, 0);
  sash.scale.set(0.724, 0.888, 1);
  const { uv, position } = sash.geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + position.getX(i) / w, position.getY(i) / h);
  block(part, m.bronze, [0, h * 0.433, 0.173], [0.056, h * 0.811, 0.081]);
  for (const a of [0.328, 0.642]) block(part, m.bronze, [0, h * a, 0.171], [w * 0.795, 0.06, 0.076]);
  block(part, m.trimStone, [0, 0.02, 0], [w + 0.28, 0.167, 0.358]);
}

// A flared copper skirt continues into a ribbed lantern and a narrow finial.
// The little lantern inside the cabin uses the same skyline at a different scale.
export function palace(g, m, small = false) {
  const count = small ? 8 : 16;
  for (const [x, z, r, h, cap] of spires) {
    const tower = group(g, [x, 0, z]);
    disk(tower, m.trimStone, [0, h * 0.5, 0], r * 0.978, h, null, r, count);
    for (const level of [0.14, 0.704, 0.943, 1])
      disk(
        tower,
        level === 1 ? m.bronze : m.stone,
        [0, h * level, 0],
        r * (level + 0.28 > 1 ? 1.09 : 1.04),
        level === 0.943 ? 0.484 : 0.301,
        null,
        r * 1.042,
        count
      );
    const profile = [
      [1.27, 0],
      [1.14, 0.056],
      [0.814, 0.229],
      [0.598, 0.474],
      [0.468, 0.56],
      [0.391, 0.8],
      [0.163, 0.95],
      [0.007, 1]
    ];
    const hood = group(tower, [0, h, 0]);
    const pin = (j, a) => [
      r * profile[j][0] * Math.sin(a),
      cap * profile[j][1],
      r * profile[j][0] * Math.cos(a)
    ];
    surface(hood, m.verdigris, count, profile.length - 1, (u, v) => [
      ...pin(Math.round(v * (profile.length - 1)), u * TAU),
      u * 5,
      v
    ]);
    if (!small)
      for (let k = 0; k < count; k += 2) {
        const a = (k * TAU) / count;
        for (let j = 1; j < profile.length; j++)
          bar(hood, m.brass, pin(j - 1, a), pin(j, a), 0.042, 0.042, 4);
        const bay = group(tower, null, [0, a + Math.PI / count, 0]);
        const wall = r * 0.954;
        lancet(bay, m, 0, h * 0.746, wall, Math.min(1.11, r * 0.359), h * 0.164, k % 3 !== 2);
        if (r > 2.65) lancet(bay, m, 0, h * 0.351, wall, 1.04, 2.856, k % 4 !== 2);
        if (x === 0) lancet(bay, m, 0, h * 0.552, wall, 0.904, 2.659, k % 3 !== 1);
      }
    disk(hood, m.brass, [0, cap * 0.572, 0], r * 0.488, 0.239, null, r * 0.509, count);
    disk(hood, m.brass, [0, cap + 0.271, 0], 0.047, 0.896, null, 0.136, 7);
    disk(hood, m.lamp, [0, cap + 0.79, 0], 0.1, 0.346, null, 0.191, 7);
  }
  block(g, m.stone, [0, 0.34, 0], [32, 1.42, 19.1]);
  block(g, m.trimStone, [0, 5.6, 1.2], [26.5, 10.84, 8.51]);
  block(g, m.stone, [0, 10.61, 1.2], [27.73, 0.497, 9.32]);
  for (const s of leftRight) {
    block(g, m.verdigris, [0, 12.322, 1.2 + s * 2.569], [27.263, 0.29, 5.84], 0, [s * 0.442, 0, 0]);
    block(g, m.stone, [s * 9.65, 3.472, 7.16], [11.27, 6.26, 3.07]);
    block(g, m.trimStone, [s * 9.65, 6.54, 7.16], [11.36, 0.346, 3.41]);
    for (let i = 0; i < 6; i++)
      block(g, m.trimStone, [s * (5.68 + 1.77 * i), 7.04, 8.3], [0.826, 0.878, 0.862]);
  }
  if (small) return;
  for (let i = -6; i <= 6; i++) {
    for (const y of [2.28, 7.247])
      lancet(g, m, i * 1.946, y, 5.491, 0.986, 2.863, (i + Math.floor(y)) % 3 !== 0);
  }
  for (const s of leftRight) {
    const extension = group(g, [15.51 * s, 5.19, 2.92]);
    for (let i = 0; i < 4; i++) {
      const plinth = group(extension, [s * 1.74, 2.25 * i, -3.92]);
      block(plinth, m.trimStone, [0, 0, 0], [0.678, 0.371, 0.697]);
      disk(plinth, m.trimStone, [0, 1.034, 0], 0.189, 2, null, 0.237, 8);
    }
  }
  block(g, m.trimStone, [0, 5.742, 7.821], [8.49, 9.891, 2.528]);
  lancet(g, m, 0, 0.842, 9.158, 4.04, 6.17, true);
  disk(g, m.charcoal, [0, 8.726, 9.241], 1.53, 0.152, face);
  disk(g, m.lamp, [0, 8.726, 9.335], 1.321, 0.078, face);
  ring(g, m.brass, [0, 8.726, 9.401], 1.451, 0.099);
  for (let i = 0; i < 12; i++) {
    const rib = group(g, [0, 8.726, 9.423], [0, 0, (i * TAU) / 12]);
    block(rib, m.verdigris, [0, 0.714, 0], [0.097, 1.347, 0.112]);
  }
  block(g, m.verdigris, [0, 10.773, 7.78], [9.21, 0.454, 3.522]);
}

export function towers(root, m, sites) {
  const hill = group(root, [234, 14.231, -37.4], [0, -1.803, 0]);
  palace(hill, m);
  block(hill, m.stone, [0, -6.219, 0], [32.01, 12.52, 18.9]);
  block(hill, m.trimStone, [0, -0.496, 0], [32.82, 0.612, 19.17]);
  for (let i = 0; i < 48; i++) {
    const z = 9.52 + i * 0.327;
    const y = 0.831 - i * 0.234;
    block(hill, m.trimStone, [0, y - 0.312, z], [4.964, 0.64, 0.416]);
    if (i % 6 === 0)
      for (const s of leftRight) {
        block(hill, m.stone, [2.783 * s, y + 0.18, z], [0.619, 1.63, 0.689]);
        disk(hill, m.bronze, [2.783 * s, y + 1.034, z], 0.314, 0.122);
        disk(hill, m.lamp, [2.783 * s, y + 1.356, z], 0.262, 0.544, null, 0.197, 6);
        disk(hill, m.verdigris, [2.783 * s, y + 1.837, z], 0.057, 0.43, null, 0.377, 6);
      }
  }
  for (const s of leftRight) {
    bar(hill, m.bronze, [2.793 * s, 1.73, 9.52], [2.793 * s, -9.41, 25.19], 0.106);
    for (let i = 0; i < 6; i++) {
      const x = s * (4.372 + i * 2.01);
      block(hill, m.stone, [x, -2.16, 9.342], [0.633, 5.662, 0.712]);
      lancet(hill, m, x + 0.957 * s, -3.701, 9.472, 1.01, 2.869, i % 2 === 0);
    }
  }
  sites.push([234, -37.4, 21.861], [216, -42, 6.27]);
  assemble(hill, 'The copper observatory and its stairway');
}
