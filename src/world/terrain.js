import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';

export function grid(rows, cols, point) {
  const pos = new Float32Array(rows * cols * 3),
    uv = new Float32Array(rows * cols * 2);
  const index = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const [x, y, z, u, v] = point(i, j);
      pos.set([x, y, z], k * 3);
      uv.set([u, v], k * 2);
      if (i && j) index.push(k - cols - 1, k - cols, k, k - cols - 1, k, k - 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

const fract = (x) => x - Math.floor(x);
const hash = (x, y) => fract(Math.sin(x * 413.3 + y * 81.6) * 5487.8427);
const lerp = (a, b, t) => a + (b - a) * t;
function valueNoise(x, z) {
  const i = Math.floor(x),
    k = Math.floor(z);
  const a = smooth(0, 1, x - i),
    b = smooth(0, 1, z - k);
  return lerp(lerp(hash(i, k), hash(i + 1, k), a), lerp(hash(i, k + 1), hash(i + 1, k + 1), a), b);
}

export function relief(x, z) {
  return (
    valueNoise(x, z) * 0.556 +
    valueNoise(2 * x + 8.8, z * 2.013) * 0.276 +
    valueNoise(x * 4.18, z * 4.07 + 8.32) * 0.122 +
    valueNoise(x * 8.01, z * 8.31) * 0.046
  );
}

// Concentric ranges surround the route. Every ridge has slopes on both sides.
export function mountains(alps) {
  const [columns, rows] = alps;
  if (columns * rows !== alps.length - 2) throw new Error('Incomplete alpine height field');
  return grid(rows, columns + 1, (i, j) => {
    const a = (i / columns) * 2 * Math.PI;
    const r = 730 + (j / (rows - 1)) * 1780;
    const y = alps[2 + j * columns + (i % columns)] / 80;
    return [r * Math.sin(a), y * 1.155, -r * Math.cos(a), i / columns, j / (rows - 1)];
  });
}
