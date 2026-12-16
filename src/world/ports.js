import * as T from '../../vendor/three.module.min.js';
import { HALF_PI as H, TAU, bar, block, disk, group, oval, panel } from '../camper/workshop.js';

const sides = [-1, 1];
const face = [H, 0, 0];

export function villageHouse(parent, m, paint, snow, station = false) {
  const front = group(parent);
  block(front, m.stone, [0, -0.96, 0], [7.77, 2.73, 5.87]);
  block(front, m.dark, [0, 0.391, 0], [7.83, 0.217, 5.92]);
  block(front, m.slate, [0, 6.114, 0], [0.193, 0.173, 6.91], 0.042);
  block(front, paint, [0, 2.085, 0], [7.56, 3.54, 5.7]);
  const roof = snow ? m.ivory : m.slate;
  for (const s of sides) {
    const gable = new T.Shape().moveTo(-3.78, 3.68).lineTo(0, 6.11).lineTo(3.78, 3.68);
    panel(front, paint, gable, [0, 0, 2.82 * s], 0.08, 0);
    block(front, roof, [2.07 * s, 4.76, 0], [5.16, 0.241, 6.79], 0, [0, 0, -0.582 * s]);
    block(front, m.oak, [2.07 * s, 4.64, 0], [5.17, 0.179, 6.69], 0, [0, 0, -0.582 * s]);
    for (const z of [-2.859, 2.859]) block(front, m.trim, [3.75 * s, 2.073, z], [0.157, 3.6, 0.176]);
    block(front, m.dark, [4.129 * s, 3.319, 0], [0.197, 0.312, 6.834]);
    block(front, m.trim, [4.196 * s, 3.4, 0], [0.089, 0.168, 6.873]);
    block(front, m.trim, [2.065 * s, 4.676, 3.419], [5.16, 0.205, 0.117], 0, [0, 0, -0.582 * s]);
    for (let i = 0; i < 8; i++) {
      const z = -2.998 + 0.86 * i;
      block(front, m.oak, [3.967 * s, 3.354, z], [0.751, 0.137, 0.129], 0, [0, 0, -0.582 * s]);
    }
    const pipe = 3.958 * s;
    disk(front, m.iron, [pipe, 1.771, 2.572], 0.064, 3.012, null, 0.067, 8);
    bar(front, m.iron, [pipe, 3.217, 2.572], [4.121 * s, 3.368, 2.572], 0.063);
    for (const z of [-1.43, 1.43]) {
      block(front, m.dark, [3.804 * s, 2.272, z], [0.122, 1.658, 1.082]);
      block(front, m.lamp, [3.875 * s, 2.283, z], [0.041, 1.43, 0.884]);
      block(front, m.trim, [3.917 * s, 2.236, z], [0.054, 0.073, 0.884]);
      block(front, m.trim, [3.918 * s, 2.264, z], [0.041, 1.491, 0.058]);
      block(front, m.dark, [3.897 * s, 1.425, z], [0.321, 0.113, 1.32]);
      block(front, m.trim, [3.89 * s, 3.132, z], [0.286, 0.119, 1.337]);
      oval(front, m.glow, [3.891 * s, 2.283, z], [1.09, 1.763, 1.362], null, 10);
    }
    const x = 2.245 * s;
    block(front, m.trim, [x, 2.314, 2.916], [1.358, 1.671, 0.151]);
    block(front, m.lamp, [x, 2.331, 3.002], [1.129, 1.372, 0.036]);
    oval(front, m.glow, [x, 2.331, 3.015], [1.532, 1.789, 1.197], null, 10);
    block(front, m.oak, [x, 2.306, 3.036], [0.082, 1.478, 0.055]);
    block(front, m.oak, [x, 2.361, 3.036], [1.238, 0.073, 0.055]);
    for (const a of sides) {
      const offset = x + 0.877 * a;
      block(front, m.dark, [offset, 2.334, 2.961], [0.339, 1.631, 0.114]);
      for (let j = 0; j < 8; j++)
        block(front, m.oak, [offset, 1.643 + j * 0.194, 3.026], [0.296, 0.141, 0.04], 0, [-0.193, 0, 0]);
      for (const h of [1.73, 2.88]) block(front, m.iron, [offset, h, 3.065], [0.32, 0.052, 0.03]);
    }
    block(front, m.oak, [x, 1.481, 3.079], [1.632, 0.126, 0.436]);
    if (snow) block(front, m.ivory, [x, 1.563, 3.139], [1.566, 0.08, 0.381]);
  }
  block(front, m.brick, [-2.08, 4.94, 0.09], [0.616, 2.277, 0.639]);
  block(front, m.stone, [-2.08, 6.067, 0.09], [0.76, 0.18, 0.77]);
  block(front, m.dark, [-2.08, 6.156, 0.09], [0.894, 0.071, 0.901]);
  for (const z of [-0.062, 0.242]) {
    disk(front, m.brick, [-2.08, 6.328, z], 0.129, 0.301, null, 0.139, 9);
    disk(front, m.iron, [-2.08, 6.469, z], 0.145, 0.052, null, 0.146, 9);
  }
  block(front, m.trim, [0, 1.644, 2.906], [1.44, 2.741, 0.156]);
  block(front, m.dark, [0, 1.599, 2.991], [1.226, 2.685, 0.106]);
  block(front, m.lamp, [0, 2.155, 3.063], [0.808, 1.153, 0.038]);
  block(front, m.oak, [0, 2.148, 3.092], [0.047, 1.174, 0.036]);
  block(front, m.oak, [0, 2.138, 3.092], [0.827, 0.054, 0.036]);
  oval(front, m.gold, [0.458, 1.372, 3.096], [0.061, 0.061, 0.061], null, 6);
  for (let i = 0; i < 3; i++)
    block(front, m.stone, [0, 0.246 - i * 0.178, 3.249 + i * 0.308], [1.947, 0.19, 0.429]);
  disk(front, m.dark, [0, 4.386, 2.888], 0.611, 0.149, face);
  disk(front, station ? m.lamp : m.window, [0, 4.386, 2.995], 0.499, 0.074, face);
  if (!station) {
    for (const angle of [0, H])
      block(front, m.oak, [0, 4.386, 3.047], [0.077, 1.017, 0.055], 0, [0, 0, angle]);
  }
  if (station) {
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      block(
        front,
        m.charcoal,
        [0.419 * Math.sin(a), 4.386 + 0.419 * Math.cos(a), 3.051],
        [0.038, 0.106, 0.019],
        0,
        [0, 0, -a]
      );
    }
    bar(front, m.iron, [0, 4.386, 3.067], [-0.095, 4.759, 3.067], 0.028);
    bar(front, m.iron, [0, 4.386, 3.067], [-0.217, 4.317, 3.067], 0.039);
    block(front, m.dark, [0, 3.589, 3.84], [9.1, 0.211, 2.41]);
    block(front, m.ivory, [0, 3.706, 3.84], [9.22, 0.077, 2.44]);
    for (const x of [-4.26, -1.47, 1.47, 4.26]) {
      block(front, m.oak, [x, 1.748, 4.53], [0.166, 3.54, 0.18]);
      bar(front, m.pine, [x, 2.371, 4.537], [x, 3.499, 3.684], 0.071);
    }
    for (let i = 0; i < 35; i++) {
      const y = 3.463 - 0.359 * Math.abs(Math.sin((i / 34) * Math.PI * 3));
      disk(front, m.lamp, [-4.3 + i * 0.255, y, 4.94], 0.043, 0.114, null, 0.067, 7);
    }
  }
}
