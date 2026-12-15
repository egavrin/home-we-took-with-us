import { CatmullRomCurve3, Vector3 } from '../../vendor/three.module.min.js';
import { distance, smooth } from '../routes.js';
import { relief } from '../world/terrain.js';

const { sin, cos, abs, atan2, hypot, PI } = Math;
const tau = 2 * PI;
export const islands = [
  [-99, 26, 17, 13],
  [96, 43, 23, 11],
  [112, 62, 7, 3.8],
  [-79, 30, 5, 3.4],
  [63, -169, 27, 42],
  [86, -160, 12, 16],
  [-128, -74, 9, 5],
  [6, 144, 14, 7]
];
export function coast(a) {
  return 213 + 8 * sin(3 * a - 0.28) + 11 * cos(2 * a + 0.2) + 6 * sin(5 * a);
}
export function roadRadius(a) {
  return coast(a) + 14.4 + 3.46 * sin(8 * a + 0.53);
}
export const streetLevel = (a) => 5.28 + 1.54 * sin(3 * a) + 0.52 * cos(7 * a + 0.3) + 0.87 * cos(a + 2);
export function railRadius(a) {
  const r = 286 + 10 * cos(3 * a + 1.4) + 9 * sin(2 * a),
    k = 0.9 * cos(a);
  // A soft minimum eases the bend into a long, almost straight crossing.
  return r - (smooth(0.08, 0.33, k) * 22 * Math.log1p(Math.exp((r * k - 124) / 22))) / Math.max(0.08, k);
}
const railLevel = (a) => 17.84 + 1.46 * sin(a - 0.2) + 0.52 * cos(3 * a);
export const radius = (x, z) => hypot(x, z / 0.9);
export const bearing = (x, z) => atan2(x, -z / 0.9);
export const polar = (a, r, y) => new Vector3(r * sin(a), y, -0.9 * r * cos(a));

function height(x, z) {
  const r = radius(x, z),
    a = bearing(x, z),
    d = r - coast(a);
  const road = roadRadius(a),
    rail = railRadius(a);
  const fine = relief(x * 0.066, z * 0.066) - 0.48;
  const hill = relief(x * 0.009, z * 0.009);
  // The kelp beds grow on submerged lava shelves below the inner island chain.
  let y = Math.max(-19.163 + fine * 4.82 + hill * 2.9, 0.434 * d + fine * 3.1);
  if (r < 132) {
    const shelf = smooth(0.427, 0.804, relief(x * 0.039 + 1.6, z * 0.036 - 2.8));
    y += (shelf * 2.32 + 0.52 * sin(0.26 * x + 0.17 * z)) * (1 - smooth(112, 132, r));
  }
  if (d > -6) {
    const edge = streetLevel(a);
    const rise = Math.max(0, d - 17) * (0.1 + 0.54 * hill);
    y = Math.min(y, edge + rise + fine * 2.7);
    y += smooth(8, 53, d) * ((hill - 0.57) * 17 + fine * 6);
    y += (edge - 0.055 - y) * (1 - smooth(3.26, 9.3, abs(r - road)));
    const shoulder = r > rail ? 34 : 22;
    const grade =
      smooth(9, 19, rail - road) *
      smooth(3.26, 8.15, abs(r - road)) *
      (1 - smooth(2.42, shoulder, abs(r - rail)));
    // A meadow to the south opens a second view of the mountains behind the wooded foothills.
    const gap = 0.28 + 0.38 * smooth(-0.3, 0.75, cos(a * 3 + 0.2) + 0.32 * sin(a * 7));
    const far = smooth(62, 175, d);
    const crest = 43 + 19 * sin(4 * a + hill * 2) + 123 * hill * gap + fine * 12;
    y += (crest - y) * far;
    const foothills = 35 + 69 * hill + 26 * sin(4 * a + hill * 2) + 18 * sin(r * 0.048 + 3 * a);
    y += (foothills - y) * smooth(266, 397, d);
    y *= 1 - 0.79 * smooth(411, 528, d);
    y += (railLevel(a) - 0.477 - y) * grade;
  }
  for (const [ix, iz, w, h] of islands) {
    if (abs(x - ix) > w * 1.6 || abs(z - iz) > w * 1.6) continue;
    const bend = (x - ix) * 0.011;
    const k = hypot(x - ix + (z - iz) * 0.14, (z - iz) * 1.12) / w;
    const block = k + fine * 0.298 + Math.sin(7 * bend) * smooth(0.197, 0.62, k) * 0.086;
    const surface = h - (h + 21) * smooth(0.091, 1.583, block);
    let top = surface + smooth(0.148, 0.642, k) * (fine * h * 0.43 + 0.612 * Math.sin(x * 0.77 + z * 0.44));
    if (h > 30) {
      const crack = relief(x * 0.189, z * 0.173);
      top += 1.46 * Math.sin(0.694 * top + x * 0.197 + crack * 2.7) + 4.67 * (crack - 0.51);
    }
    y = Math.max(y, top);
  }
  if (z >= -171 && z <= -141 && x > 46 && x < 75) {
    const t = (z + 171) / 30,
      [mid, water, width] = cascadeBed(t);
    const apron = 1 - smooth(width * 0.42, width + 2.51, abs(x - mid));
    y += (water - 1.11 - y) * apron * smooth(0, 0.067, t);
  }
  return y;
}

export function cascadeBed(t) {
  const x = 63 - 6.4 * t + 1.316 * sin(5 * t);
  const lip =
    41.72 -
    3.6 * t -
    9.2 * smooth(0.068, 0.325, t) -
    12.46 * smooth(0.39, 0.614, t) -
    17.5 * smooth(0.66, 0.938, t);
  return [x, lip, 2.38 + 1.731 * t + 0.693 * sin(14 * t) + 0.26 * sin(36 * t)];
}

// Reparameterize by measured length. Carriage spacing and wheel rotation use metres.
function course(sample, steps = 4096) {
  const points = [],
    arc = [0];
  for (let i = 0; i <= steps; i++) {
    const p = sample(i / steps);
    points.push(p);
    if (i) arc[i] = arc[i - 1] + p.distanceTo(points[i - 1]);
  }
  const length = arc[steps];
  function at(m) {
    const s = m - Math.floor(m / length) * length;
    let lo = 0,
      hi = steps;
    while (hi - lo > 1) {
      const k = (lo + hi) >> 1;
      if (arc[k] <= s) lo = k;
      else hi = k;
    }
    return points[lo].clone().lerp(points[hi], (s - arc[lo]) / (arc[hi] - arc[lo]));
  }
  const station = (u) => arc[Math.round((u - Math.floor(u)) * steps)];
  return { at, length, station };
}
function loop(knots, clampWater = false) {
  const spline = new CatmullRomCurve3(
    knots.map((p) => new Vector3(...p)),
    true
  );
  return course((u) => {
    const p = spline.getPoint(u);
    if (clampWater) p.y = Math.max(0.02, p.y);
    return p;
  });
}
// A humpback returns for air at the open end of its reef circuit.
export function breathing(t) {
  return smooth(0.803, 0.993, Math.cos((t - 159.7) * 0.0371));
}
export function bay() {
  const paths = {
    camper: course((t) => polar(t * tau, roadRadius(t * tau), streetLevel(t * tau))),
    train: course((t) => polar(t * tau, railRadius(t * tau), railLevel(t * tau))),
    boat: loop([
      [0, 0, -124],
      [0, 0, -153],
      [-26, 0, -172],
      [-54, 0, -150],
      [-54, 0, -124],
      [-60, 0, -95],
      [-103, 0, -61],
      [-157, 0, -28],
      [-151, 0, 23],
      [-108, 0, 53],
      [-36, 0, 52],
      [41, 0, 39],
      [65, 0, 16],
      [100, 0, 4],
      [147, 0, -16],
      [126, 0, -73],
      [66, 0, -94],
      [21, 0, -91]
    ]),
    plane: loop(
      [
        [-99, 0.02, 89],
        [-37, 0.02, 89],
        [36, 0.02, 89],
        [91, 3, 89],
        [170, 44, 96],
        [260, 112, 115],
        [350, 161, 34],
        [348, 156, -122],
        [185, 131, -220],
        [31, 104, -241],
        [-132, 117, -230],
        [-308, 146, -163],
        [-367, 168, -18],
        [-305, 135, 66],
        [-208, 72, 97],
        [-144, 16, 92]
      ],
      true
    ),
    balloon: loop([
      [-224, 10.12, 46],
      [-226, 25.46, 22],
      [-223, 39, -32],
      [-179, 54, -84],
      [-91, 69, -107],
      [-42, 74, -68],
      [-43, 55, -7],
      [-102, 39, 1],
      [-156, 33, 25],
      [-196, 28, 58],
      [-214, 17.8, 53]
    ]),
    dive: loop([
      [-42, -9, 48],
      [-72, -11, 2],
      [-39, -13, -55],
      [7, -9, -57],
      [56, -11, -39],
      [74, -11, -2],
      [36, -9, 31],
      [10, -12, 56]
    ])
  };
  // The launch passes under the first coach nine seconds into the shared film.
  const voyages = {
    train: [8.6, -9 * 8.6],
    boat: [4.33, -9 * 4.33],
    camper: [7.12, paths.camper.station(0.849) - 18 * 7.12],
    plane: [20.6, paths.plane.station(9 / 16) - 9 * 20.6],
    balloon: [2.64, paths.balloon.station(4 / 11) - 2.64 * 9],
    dive: [1.81, 0]
  };
  const stories = {
    plane: ['plane', 0, paths.plane.length],
    balloon: ['balloon', 0, paths.balloon.length],
    dive: ['dive', 0, paths.dive.length],
    aurora: ['train', -485, 485 + paths.train.station(0.356)],
    emerald: ['camper', -608, 608 + paths.camper.station(0.194)]
  };
  function meters(id, t, story) {
    const target = stories[story];
    if (target?.[0] === id) return target[1] + distance(t, { length: target[2] });
    if (id === 'camper' && story === 'balloon') {
      const end = paths.camper.station(0.712);
      return end - 697 + distance(t, { length: 697 });
    }
    if (id === 'boat' && (story === 'dive' || story === 'plane')) {
      const mooring = story === 'dive' ? paths.boat.station(10 / 18) - 5.8 : paths.boat.station(9 / 18);
      const start = voyages.boat[1];
      return start + distance(t, { length: mooring - start });
    }
    const [speed, offset] = voyages[id];
    return t * speed + offset;
  }
  function actor(id, t, story) {
    const s = meters(id, t, story),
      path = paths[id],
      point = path.at(s);
    // A longer wheelbase filters tiny changes of curvature before they reach the flight deck.
    const delta = id === 'plane' ? 29 : id === 'boat' ? 7.37 : id === 'dive' ? 4.5 : 1.32;
    const ahead = path.at(s + delta),
      behind = path.at(s - delta);
    const forward = ahead.clone().sub(behind).normalize();
    const across = ahead.add(behind).addScaledVector(point, -2);
    const bend = (across.x * forward.z - across.z * forward.x) / (delta * delta);
    return { point, forward, meters: s, bend };
  }
  return { paths, height, actor, meters };
}
