import { Shape } from '../../vendor/three.module.min.js';
import { assemble, bar, block, disk, group, panel } from '../camper/workshop.js';

const sides = [-1, 1];
const deck = 8.41;
const span = 51.2;
const pier = 9.83;

function masonry(g, m, x, width) {
  const inner = width / 2 - 1.42;
  const arch = new Shape();
  arch.moveTo(-width / 2, -1.85);
  arch.lineTo(-inner, -1.85);
  arch.lineTo(-inner, 2.1);
  arch.bezierCurveTo(-inner, 8.29, inner, 8.29, inner, 2.1);
  arch.lineTo(inner, -1.85);
  arch.lineTo(width / 2, -1.85);
  arch.lineTo(width / 2, deck - 0.44);
  arch.lineTo(-width / 2, deck - 0.44);
  arch.closePath();
  panel(g, m.stone, arch, [x, 0, 0], 4.88, 0.014);
  for (const sign of sides) {
    // Radial voussoirs follow the same cubic curve as the opening.
    const positions = [];
    const blocks = 23;
    for (let i = 0; i <= blocks; i++) {
      const v = i / blocks;
      positions.push([x + inner * (2 * v * v * (3 - 2 * v) - 1), 2.1 + 18.57 * v * (1 - v)]);
    }
    for (let i = 1; i <= blocks; i++) {
      const [a, b] = positions[i - 1],
        [c, d] = positions[i];
      const y = (b + d) * 0.5;
      const theta = Math.atan2(d - b, c - a);
      block(
        g,
        i % 4 === 0 ? m.stone : m.trimStone,
        [(a + c) * 0.5 - 0.32 * Math.sin(theta), y + 0.32 * Math.cos(theta), 2.444 * sign],
        [Math.hypot(d - b, c - a) * 1.01, 0.636, 0.115],
        0.012,
        [0, 0, theta],
        1
      );
    }
    for (const side of sides)
      block(g, m.trimStone, [x + side * (inner + 0.35), 0.52, sign * 2.445], [0.67, 3.2, 0.118]);
  }
}

function bowstring(g, m, x) {
  const l = span / 2;
  for (const sign of sides) {
    const z = sign * 2.19;
    const floor = deck - 0.44;
    for (let i = 0; i < 12; i++) {
      const a = i / 12,
        b = (i + 1) / 12;
      const left = x - l + a * span,
        right = x - l + b * span;
      const lo = floor + 1.29 + 35.5 * a * (1 - a),
        hi = floor + 1.29 + 35.5 * b * (1 - b);
      bar(g, m.iron, [left, lo, z], [right, hi, z], 0.314, 0.314, 8);
      block(g, m.iron, [left, (lo + floor) / 2, z], [0.281, lo - floor, 0.293]);
      const p = [left, i % 2 ? floor : lo, z],
        q = [right, i % 2 ? hi : floor, z];
      bar(g, m.iron, p, q, 0.134, 0.134, 6);
      if (i > 1 && i < 11) {
        bar(g, m.iron, [left, lo, z], [left, lo, -z], 0.126);
        bar(g, m.iron, [left, lo, z], [right, hi, -z], 0.063, 0.063, 5);
      }
      block(g, m.bronze, [left, lo, z], [0.57, 0.58, 0.555], 0.052, null, 1);
    }
    block(g, m.iron, [x, floor, z], [span, 1.18, 0.348]);
    block(g, m.iron, [x, floor - 0.566, z], [span, 0.16, 0.54]);
  }
}

function railcar(g, m, x, index) {
  const car = group(g, [x, 0, 0]);
  const leading = index === 0,
    last = index === 3;
  block(car, m.charcoal, [0, 0.77, 0], [16.36, 0.63, 2.72], 0.16, null, 1);
  block(car, m.scarlet, [0, 1.61, 0], [16.32, 1.38, 2.888], 0.22, null, 2);
  block(car, m.ivory, [0, 2.81, 0], [16.24, 1.512, 2.91], 0.201, null, 2);
  block(car, m.scarlet, [0, 3.478, 0], [16.36, 0.286, 2.958], 0.112, null, 1);
  block(car, m.roof, [0, 3.728, 0], [16.34, 0.573, 3.023], 0.263, null, 2);
  for (const a of [-4.94, 1.24, 4.59]) block(car, m.iron, [a, 4.078, 0], [1.098, 0.213, 1.51], 0.054, null, 1);
  for (const side of sides) {
    const z = side * 1.464;
    block(car, m.trim, [0, 1.916, z], [16.02, 0.083, 0.05]);
    for (let i = 0; i < 8; i++) {
      const at = -5.465 + 1.56 * i;
      block(car, m.iron, [at, 2.8, z], [1.319, 1.127, 0.059], 0.029, null, 1);
      block(car, m.railGlass, [at, 2.83, 1.503 * side], [1.188, 0.985, 0.044], 0.018, null, 1);
      block(car, m.silvery, [at - 0.146, 3.112, 1.531 * side], [1.165, 0.028, 0.022]);
    }
    for (const a of [-7.08, 7.08]) {
      block(car, m.scarlet, [a, 2.075, z], [1.014, 2.711, 0.049]);
      block(car, m.railGlass, [a, 2.81, side * 1.51], [0.78, 1.031, 0.037], 0.014, null, 1);
      block(car, m.iron, [a, 0.754, side * 1.47], [1.21, 0.112, 0.227]);
    }
    for (const a of [-6.732, -4.975, 4.975, 6.732]) {
      disk(car, m.charcoal, [a, 0.433, side * 0.808], 0.437, 0.25, [Math.PI / 2, 0, 0], 0.437, 12);
      block(car, m.iron, [a, 0.625, side * 1.145], [1.256, 0.547, 0.486]);
    }
    if (leading || last) {
      const x = leading ? -8.14 : 8.14;
      block(car, m.railGlass, [x, 2.79, side * 0.638], [0.077, 1.079, 1.205], 0.033, null, 1);
      disk(
        car,
        leading ? m.window : m.scarlet,
        [x * 1.008, 1.527, 0.958 * side],
        0.16,
        0.135,
        [0, 0, Math.PI / 2],
        0.16,
        12
      );
      block(car, m.iron, [x, 1.003, 0.887 * side], [0.563, 0.292, 0.386], 0.065, null, 1);
    }
  }
  if (!last) block(car, m.charcoal, [8.263, 2.01, 0], [1.42, 2.851, 1.923], 0.157, null, 1);
}

// The track crosses the valley on its own level. The road remains on the dry bank.
export function railway(scene, land, m, route) {
  const origin = [route.path(route.bridge), 0, -route.bridge],
    turn = [0, 0.092, 0];
  const bridge = group(land, origin, turn);
  const end = pier + span * 3;
  for (let i = 0; i < 5; i++) masonry(bridge, m, pier - (i + 0.5) * 20.67, 20.67);
  for (let i = 0; i < 4; i++) masonry(bridge, m, end + (i + 0.5) * 19.82, 19.82);
  for (let i = 0; i < 3; i++) bowstring(bridge, m, pier + span * (i + 0.5));
  for (let i = 0; i <= 3; i++) {
    const x = pier + i * span;
    block(bridge, m.stone, [x, 2.08, 0], [3.62, 10.572, 5.86], 0.192, null, 1);
    block(bridge, m.trimStone, [x, 7.205, 0], [4.32, 0.81, 6.294], 0.076, null, 1);
    block(bridge, m.stone, [x, -0.17, 0], [4.19, 1.83, 6.562], 0.152, null, 1);
  }
  const left = pier - 5 * 20.67,
    right = end + 19.82 * 4;
  const center = (left + right) * 0.5,
    width = right - left;
  block(bridge, m.iron, [center, deck - 0.62, 0], [width, 0.648, 4.62]);
  for (const j of sides) {
    block(bridge, m.bronze, [center, deck - 0.113, j * 0.808], [width, 0.216, 0.147]);
    block(bridge, m.iron, [center, deck + 0.576, j * 2.122], [width, 0.081, 0.099]);
  }
  for (let x = left; x < right; x += 2.166) {
    for (const j of sides) block(bridge, m.iron, [x, deck + 0.063, j * 2.11], [0.081, 1.069, 0.113]);
    block(bridge, m.oak, [x, deck - 0.247, 0], [0.263, 0.155, 3.771]);
  }
  const train = group(scene, origin, turn);
  const cars = group(train);
  for (let i = 0; i < 4; i++) railcar(cars, m, i * 16.98, i);
  assemble(cars, 'Evening local', false);
  for (const piece of cars.children) {
    piece.castShadow = false;
    piece.layers.enable(1);
  }
  return (time) => {
    const x = 7.21 * (63.4 - time);
    train.visible = x < right + 11 && x > left - 64;
    cars.position.set(x + 8.2, deck, 0);
  };
}
