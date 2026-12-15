import { CatmullRomCurve3, Vector3 } from '../../vendor/three.module.min.js';
import { distance, ramp, smooth } from '../routes.js';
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
export const DAY = tau / 0.01291;
export const pasture = [210, 17.28, 94];
export const gardenPlot = [134.74, 5.779, -180.812];

// Local time relative to the camper passing the cottage. It runs on its own clock.
function nearestPass(offset, period) {
  return offset - period * Math.round(offset / period);
}
export function gardenTime(paths, t) {
  return nearestPass(t - 453, paths.camper.length / 7.12);
}
export function letterTime(paths, t) {
  return nearestPass(t - 179.33, paths.camper.length / (2 * 7.12));
}

// At the pier the lighthouse can hide the balloon on a different part of its circuit.
export function pierFlyby(map, start) {
  const balloon = map.actor('balloon', start + 312, 'world').point;
  return hypot(balloon.x + 114.6, balloon.z - 3.1) < 8.6;
}

// Integral of smoothstep. Joining two legs leaves both speed and acceleration at zero.
function leg(elapsed, duration, rise, fall) {
  const length = duration - 0.5 * (rise + fall);
  if (elapsed < rise) return (rise * ramp(elapsed / rise)) / length;
  if (elapsed > duration - fall) return 1 - (fall * ramp((duration - elapsed) / fall)) / length;
  return (elapsed - 0.5 * rise) / length;
}

export const POST_CAR = 16.85;
function mailRun(paths) {
  const pier = paths.boat.station(12 / 22);
  const rail = paths.train;
  // At both stops, align the crane on the last car with the receiving platform.
  const viaduct = 17.17;
  const toStation = rail.length * 2 + rail.station(0.356) + 8.4 + POST_CAR - viaduct;
  return (id, t) => {
    // Keep unwrapped wheel distances even on the first frame of the next day.
    if (id === 'train') {
      const n = Math.floor((t - 35) / DAY);
      const elapsed = t - n * DAY;
      const start = viaduct + n * rail.length * 3;
      const rest = rail.length * 3 - toStation;
      if (elapsed < 399.1) return start + toStation * leg(elapsed - 35, 364.1, 7, 7);
      if (elapsed < 406.74) return start + toStation;
      if (elapsed < DAY + 14) return start + toStation + rest * leg(elapsed - 406.74, DAY - 392.74, 7, 7.556);
      return start + rail.length * 3;
    }
    if (id === 'plane') {
      const n = Math.floor((t - 118) / DAY);
      const elapsed = t - 118 - n * DAY;
      const flight = DAY - (118 - 99);
      const progress = elapsed < flight ? leg(elapsed, flight, 10, 11) : 1;
      return 40 + paths.plane.length * 4 * (n + progress);
    }
    const n = Math.floor((t - 31) / DAY);
    const elapsed = t - n * DAY;
    const arch = 7.75,
      travel = paths.boat.length * 2;
    const here = arch + n * travel;
    if (elapsed < 99) return here + (pier - arch) * leg(elapsed - 31, 68, 9, 10);
    if (elapsed < 117) return pier + n * travel;
    if (elapsed > DAY + 14.5) return here + travel;
    return pier + n * travel + (travel + arch - pier) * leg(elapsed - 117, DAY - 102.5, 9, 7);
  };
}

// The train rounds the high pasture. Keep a window to the farm between the two wooded spurs.
export function glade(x, z) {
  return hypot((x - 242) / 37, (z - 111) / 45);
}
function farmHill(x, z) {
  const d = hypot(x - pasture[0], z - pasture[2]);
  if (d < 13) return pasture[1];
  let y = height(x, z);
  if (abs(x - gardenPlot[0]) < 4.2 && abs(z - gardenPlot[2]) < 4.2) {
    const radius = hypot(x - gardenPlot[0], z - gardenPlot[2]);
    y += (gardenPlot[1] - y) * (1 - smooth(2.84, 4.2, radius));
  }
  const k = glade(x, z);
  if (k < 1.17) {
    const a = bearing(x, z),
      r = radius(x, z);
    const open =
      (1 - smooth(0.71, 1.17, k)) *
      smooth(3.684, 12.76, railRadius(a) - r) *
      smooth(4, 11, r - roadRadius(a));
    const meadow = 18.238 + 1.489 * sin(0.137 * x) * cos(0.083 * z) + 0.039 * (z - 91);
    y += open * (Math.min(meadow, y) - y);
  }
  return pasture[1] + (y - pasture[1]) * smooth(13, 21, d);
}

export function bay(live = false) {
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
      ...(live
        ? [
            [-112, 0, 59],
            [-93, 0, 76],
            [-74, 0, 77.5],
            [-58, 0, 77.5],
            [-39, 0, 77.5],
            [-12, 0, 59]
          ]
        : [
            [-108, 0, 53],
            [-36, 0, 52]
          ]),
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
  // Regular services pass the first coach nine seconds into the opening shot.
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
  const service = live && mailRun(paths);
  function meters(id, t, story) {
    if (service && story === 'world' && (id === 'boat' || id === 'train' || id === 'plane'))
      return service(id, t);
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
    let travelled = t * speed + offset;
    if (service && story === 'world' && id === 'camper') {
      const dt = gardenTime(paths, t);
      travelled -= 4.488 * dt * Math.exp((-dt * dt) / 48);
    }
    return travelled;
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
  return { paths, height: live ? farmHill : height, actor, meters, live };
}
