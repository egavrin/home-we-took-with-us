import { CatmullRomCurve3, Vector3 } from '../../vendor/three.module.min.js';
import { distance, ramp, smooth, randomStream } from '../routes.js';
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
// Angles are fractions of one clockwise circuit. The short journeys use the same
// turnouts, in the same order, as the camper in the continuous film.
export const stops = {
  river: 0.0045,
  emerald: 0.194,
  lake: 0.343,
  forest: 0.598,
  sunset: 0.782
};
const turns = Object.values(stops).map((u) => (u > 0.5 ? u - 1 : u) * tau);
export function turnout(a) {
  if (a > PI) a -= tau;
  for (const center of turns) {
    const d = abs(a - center);
    if (d < 0.186) {
      // Spread the turn over thirty metres. Ease both steering and speed.
      const k = smooth(0.024, 0.186, d);
      return 5.32 * (1 - k);
    }
  }
  return 0;
}
function woodland(a) {
  if (a > PI) a -= tau;
  return smooth(-3.13, -2.803, a) * (1 - smooth(-2.586, -2.255, a));
}
export function roadRadius(a) {
  const uphill = woodland(a) * (26.1 + 6.9 * sin(13 * a + 1.94));
  return coast(a) + 14.4 + 3.46 * sin(8 * a + 0.53) + uphill;
}
export function streetLevel(a) {
  const y = 5.28 + 1.54 * sin(3 * a) + 0.52 * cos(7 * a + 0.3) + 0.87 * cos(a + 2);
  return y + 4.35 * woodland(a) - 3.28 * smooth(0.859, 0.984, cos(a - 0.151));
}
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
    const shoulderDistance = Math.max(0, r - road, road - turnout(a) - r);
    y += (edge - 0.055 - y) * (1 - smooth(3.26, 9.3, shoulderDistance));
    const shoulder = r > rail ? 34 : 22;
    const grade =
      smooth(9, 19, rail - road) *
      smooth(3.26, 8.15, shoulderDistance) *
      (1 - smooth(2.42, shoulder, abs(r - rail)));
    // A meadow to the south opens a second view of the mountains behind the wooded foothills.
    const gap = 0.28 + 0.38 * smooth(-0.3, 0.75, cos(a * 3 + 0.2) + 0.32 * sin(a * 7));
    const far = smooth(62, 175, d);
    const crest = 43 + 19 * sin(4 * a + hill * 2) + 123 * hill * gap + fine * 12;
    y += (crest - y) * far;
    const foothills = 35 + 69 * hill + 26 * sin(4 * a + hill * 2) + 18 * sin(r * 0.048 + 3 * a);
    y += (foothills - y) * smooth(266, 397, d);
    y *= 1 - 0.79 * smooth(411, 528, d);
    // A broad, nearly level clearing opens between the rails and the pines.
    const clearing =
      (1 - smooth(0.064, 0.221, abs(a - stops.forest * tau + tau))) * (1 - smooth(8, 28, shoulderDistance));
    const turf = edge + 0.38 * (hill - 0.51) + 0.58 * fine + 0.043 * (r - road);
    y += (turf - y) * clearing * smooth(3.26, 7.88, shoulderDistance);
    y += (railLevel(a) - 0.477 - y) * grade;
  }
  // The river passes behind the cascade island and rejoins the lake beside the viaduct.
  if (a > 0.073 && a < 0.848 && d < 0) {
    const bank = 33 + 4.7 * sin(11 * a - 0.42) + 1.21 * sin(29 * a);
    const reach = smooth(0.073, 0.18, a) * (1 - smooth(0.697, 0.848, a));
    const shore = (12.8 - abs(d + bank)) * 0.483 + 2.85 * fine;
    y += (Math.max(shore, y) - y) * reach;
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
export function course(sample, steps = 4096) {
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
  // Shortest signed distance along the loop, including the join between laps.
  const offset = (delta) => delta - length * Math.round(delta / length);
  return { at, length, station, offset };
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
export const MORNING = 48;
const rollsIn = 74,
  rollsOut = 132;
// The village follows the sun. Its high point drifts a little against the timetable.
export function hourAngle(t) {
  return 0.41 + t * (tau / DAY) + 0.24 * sin(t * 0.00419) - 0.16 * sin(t * 0.00791);
}
export const pasture = [210, 17.28, 94];
// Inside the rail loop, clear of the sleepers and the road.
export const deerGlades = [
  [250.77, 100.81, 19.34, 482],
  [-247.67, -66.13, 15.36, 1304]
];
export const gardenPlot = [134.74, 5.779, -180.812];

// Key roadside gestures to actual distance, including slow approaches and layovers.
export function gardenTime(map, t) {
  return map.pass(t, 0.095);
}
export function letterTime(map, t) {
  return map.pass(t, 0.675);
}

// At the pier the lighthouse can hide the balloon on a different part of its circuit.
export function pierFlyby(map, start) {
  const balloon = map.actor('balloon', start + 312, 'world').point;
  return hypot(balloon.x + 114.6, balloon.z - 3.1) < 8.6;
}

// Integral of smoothstep. Joining two legs leaves both speed and acceleration at zero.
export function leg(elapsed, duration, rise, fall) {
  const length = duration - 0.5 * (rise + fall);
  if (elapsed < rise) return (rise * ramp(elapsed / rise)) / length;
  if (elapsed > duration - fall) return 1 - (fall * ramp((duration - elapsed) / fall)) / length;
  return (elapsed - 0.5 * rise) / length;
}

export const POST_CAR = 16.85;
export const WESTERN_BEND = 1242;
const takeoff = 118,
  alight = 99;
const airborne = DAY - (takeoff - alight);
const flightLaps = 4;
// The siding branches from the same rails as the passenger and mail services.
// Local -Z goes into the shed. The engine turns round before it backs in.
function railwayYard(track, route, day) {
  const station = track.station(0.356),
    pivot = station + 28;
  const center = track.at(pivot);
  const ahead = track
    .at(pivot + 1)
    .sub(track.at(pivot - 1))
    .normalize();
  const platform = track.at(station);
  const from = track
    .at(station + 1)
    .sub(track.at(station - 1))
    .normalize();
  const platformYaw = atan2(-from.x, -from.z);
  const terrace = new Vector3(
    platform.x + 10.92 * cos(platformYaw),
    platform.y + 0.886,
    platform.z - 10.92 * sin(platformYaw)
  );
  const commons = terrace.clone();
  commons.x += 18.56 * sin(platformYaw) - 3.4 * cos(platformYaw);
  commons.z += 18.56 * cos(platformYaw) + 3.4 * sin(platformYaw);
  const yaw = atan2(-ahead.x, -ahead.z),
    turn = PI - 1.073;
  const angle = yaw - 1.073;
  const point = (x, y, z) =>
    new Vector3(
      center.x + x * cos(angle) + z * sin(angle),
      center.y + y,
      center.z + z * cos(angle) - x * sin(angle)
    );
  const pad = point(0, 0, -12),
    car = point(1.43, 0.8975, 7.828);
  function ground(x, z) {
    let base = farmHill(x, z);
    // The cinema lawn is a level extension of the western turnout.
    if (x < -197 && x > -216 && abs(z + 35.5) < 14) {
      const blend = (1 - smooth(5.2, 9.79, abs(x + 208.07))) * (1 - smooth(6.6, 11.86, abs(z + 35.5)));
      base += (6.691 - base) * blend * smooth(-215.2, -212.96, x);
    }
    if (abs(x - terrace.x) < 26 && abs(z - terrace.z) < 26) {
      const a = x - terrace.x,
        b = z - terrace.z;
      const edge = a * cos(platformYaw) - b * sin(platformYaw);
      const along = a * sin(platformYaw) + b * cos(platformYaw);
      const level = Math.min(base, terrace.y - 0.36);
      const k = (1 - smooth(6.31, 9.21, abs(edge))) * (1 - smooth(11.9, 17.41, Math.max(-along, along - 13)));
      base += (level - base) * k;
    }
    if (abs(x + 204) < 10 && abs(z + 46) < 9) {
      const run = ((x + 209.93) * 12.174 - (z + 42.48) * 8.927) / 227.927;
      const across = abs((x + 209.93) * 8.927 + (z + 42.48) * 12.174) / 15.096;
      const ramp = 6.639 - 5.786 * Math.min(1, Math.max(0, run));
      const cut =
        (1 - smooth(0.763, 2.411, across)) * smooth(-0.14, 0.043, run) * (1 - smooth(1.02, 1.18, run));
      base += (Math.min(base, ramp - 0.247) - base) * cut;
    }
    const dx = x - pad.x,
      dz = z - pad.z;
    if (abs(dx) > 32 || abs(dz) > 32) return base;
    const a = dx * cos(angle) - dz * sin(angle),
      b = dx * sin(angle) + dz * cos(angle);
    const edge = Math.max(abs(a) - 6.4, abs(b) - 10.8);
    const level = center.y - 0.395 + 0.024 * sin(0.55 * x + 0.39 * z);
    const blend = Math.max(1 - smooth(0, 6, edge), 1 - smooth(12.9, 19.5, hypot(dx - 2, dz + 1)));
    const road = radius(x, z) - roadRadius(bearing(x, z));
    const grade = base + (level - base) * blend * smooth(4, 11, road);
    return grade + (Math.min(grade, car.y - 0.38) - grade) * (1 - smooth(0.3, 1, trackSide(x, z)));
  }
  function trackSide(x, z) {
    const dx = x - center.x,
      dz = z - center.z;
    const edge = -dx * cos(yaw) + dz * sin(yaw);
    const along = dx * sin(yaw) + dz * cos(yaw);
    return Math.max((edge - 10) / 5, (3 - edge) / 2, (along - 44) / 5, (2 - along) / 3);
  }
  function time(t) {
    if (route === 'depot') return t;
    if (route !== 'world' || day(t) % 4 !== 2) return 0;
    const local = t % DAY;
    // The early train collects its coaches before the mail call.
    if (local < 182 || local >= 296) return 0;
    return Math.max(0, Math.min(171.2, 32 + (local - 182) * 1.8, 32 + (296 - local) * 3.29));
  }
  function move(t) {
    const h = time(t);
    const roll = leg(h - 43, 18.3, 4, 5),
      rotate = turn * smooth(63, 84, h);
    const reverse = 13.45 * leg(h - 86, 20.23, 5, 6);
    return { roll, rotate, reverse, h };
  }

  return {
    station,
    platform,
    platformYaw,
    terrace,
    commons,
    pivot,
    center,
    point,
    angle,
    yaw,
    move,
    time,
    ground,
    car
  };
}

function mailRun(paths, day, sightings) {
  const pier = paths.boat.pier;
  const rail = paths.train;
  // At both stops, align the crane on the last car with the receiving platform.
  const viaduct = 17.17;
  const platform = rail.station(0.356) - viaduct;
  const rest = rail.length - platform - 8.4 - POST_CAR;
  // Three summer circuits, two during the apple harvest, one with the winter
  // workshop stop, then three in spring. Keep the odometer continuous at dawn.
  const circuits = [0, 3, 5, 6, 9];
  const initial = day(0);
  function mileage(n) {
    if (initial < 0) return 3 * n; // Standalone stories use the regular timetable.
    const d = n + initial,
      year = Math.floor(d / 4);
    return year * 9 + circuits[d - year * 4];
  }
  const origin = mileage(0);
  return (id, t) => {
    // Keep unwrapped wheel distances even on the first frame of the next day.
    if (id === 'train') {
      const n = Math.floor((t - 35) / DAY);
      const elapsed = t - n * DAY;
      const before = mileage(n);
      const start = viaduct + (before - origin) * rail.length;
      const travel = (mileage(n + 1) - before) * rail.length;
      const toStation = travel - rest;
      if (elapsed < 399.1) {
        const season = day(n * DAY + 1) % 4;
        if (season === 1 || season === 2 || season === 3) {
          const arrival = season === 3 ? MORNING + rollsIn : season === 1 ? 184 : 182,
            departure = season === 3 ? MORNING + rollsOut : season === 1 ? 254 : 373;
          if (elapsed < arrival) return start + platform * leg(elapsed - 35, arrival - 35, 9, 10);
          return (
            start + platform + (toStation - platform) * leg(elapsed - departure, 399.1 - departure, 9, 8)
          );
        }
        return start + toStation * leg(elapsed - 35, 364.1, 7, 7);
      }
      if (elapsed < 406.74) return start + toStation;
      if (elapsed < DAY + 14) return start + toStation + rest * leg(elapsed - 406.74, DAY - 392.74, 7, 7.556);
      return start + travel;
    }
    if (id === 'plane') {
      const n = Math.floor((t - takeoff) / DAY);
      const elapsed = t - takeoff - n * DAY;
      const progress = elapsed < airborne ? leg(elapsed, airborne, 10, 11) : 1;
      return 40 + paths.plane.length * flightLaps * (n + progress);
    }
    const n = Math.floor((t - 31) / DAY);
    const elapsed = t - n * DAY;
    const arch = 7.75,
      travel = paths.boat.length * 2;
    const here = arch + n * travel;
    if (elapsed < 99) return here + (pier - arch) * leg(elapsed - 31, 68, 9, 10);
    if (elapsed < 117) return pier + n * travel;
    if (elapsed > DAY + 14.5) return here + travel;
    const season = day(n * DAY + 1) % 4;
    const anchored = season >= 0 && sightings(n * DAY + 1).still;
    if (anchored || season === 0 || season === 3) {
      const seat = anchored
        ? paths.boat.station(23.67 / 25)
        : paths.boat.length + (season === 0 ? paths.boat.landing : paths.boat.slip);
      const arrival = anchored ? 242 : season === 0 ? 231 : 235,
        departure = anchored ? 281 : season === 0 ? 267 : 274;
      if (elapsed < arrival)
        return pier + n * travel + (seat - pier) * leg(elapsed - 117, arrival - 117, 10, 11);
      return (
        seat + n * travel + (travel + arch - seat) * leg(elapsed - departure, DAY + 14.5 - departure, 10, 7)
      );
    }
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
  for (const [cx, cz, level] of deerGlades) {
    if (abs(x - cx) < 7.8 && abs(z - cz) < 7.8)
      y += (level - y) * (1 - smooth(4.7, 7.8, hypot(x - cx, z - cz)));
  }
  return pasture[1] + (y - pasture[1]) * smooth(13, 21, d);
}

// Positions stay unwrapped for the wheels. Only one lap is cached, so a seek,
// a long pause and an uninterrupted run all give the same answer.
function roadService(road, seed) {
  const laybys = Object.values(stops).map(road.station);
  const origin = laybys.at(-1),
    lap = 284 + (seed % 23);
  let page, runs;
  function schedule(n) {
    const random = randomStream(seed ^ Math.imul(n + 23, 0x7f4a7c15));
    let prev = origin,
      moving = 0,
      waiting = 0;
    runs = laybys.map((station) => {
      const start = prev;
      prev = station + road.length;
      const wait = 11 + 12 * random();
      const weight = (prev - start) * (0.887 + 0.237 * random());
      moving += weight;
      waiting += wait;
      return { start, length: prev - start, weight, wait };
    });
    let at = 0;
    for (const run of runs) {
      run.at = at;
      run.travel = 8 + ((lap - waiting - 8 * runs.length) * run.weight) / moving;
      at += run.travel + run.wait;
    }
    page = n;
  }
  function drive(time) {
    const t = time + 14.2;
    const n = Math.floor(t / lap),
      local = t - n * lap;
    if (n !== page) schedule(n);
    const run = runs.findLast((s) => s.at <= local);
    const progress = leg(local - run.at, run.travel, 8, 8);
    return n * road.length + run.start + run.length * progress;
  }
  // Midpoints of the actual layovers next to the cabinetmaker's door.
  function workshop(day, second = false) {
    const from = DAY * day;
    for (let i = Math.floor((from + 14.2) / lap); i * lap < from + DAY; i++) {
      if (i !== page) schedule(i);
      const run = runs[1];
      const at = i * lap + run.at + run.travel + run.wait / 2 - 14.2 - from;
      if (at < 17 || at > DAY - 17) continue;
      if (!second) return at;
      second = false;
    }
  }
  return { drive, workshop };
}

function shortDrive(road, end) {
  const names = Object.keys(stops),
    count = names.length;
  const visit = (i) => road.station(stops[names[(i + count) % count]]) + Math.floor(i / count) * road.length;
  const i = names.indexOf(end);
  const a = visit(i - 2),
    b = visit(i - 1),
    c = visit(i);
  const first = 12 + (111 * (b - a)) / (c - a);
  const rest = 13;
  return (t) =>
    a + (b - a) * leg(t - 2, first, 11, 12) + (c - b) * leg(t - 2 - first - rest, 135 - first, 9.5, 15);
}

// The first year introduces each place. After that, these particular
// conditions return on different visits, independently of camera selection.
function weatherWindows(day) {
  const r = randomStream(Math.imul(day + 53, 0x632be5ab));
  const year = Math.floor(day / 4);
  return {
    fair: year === 0 || (year > 1 && randomStream(Math.imul(year + 7, 0x7816de37))() < 0.367),
    bow: day === 0 || (day > 3 && day % 4 !== 2 && r() < 0.32),
    herd: day === 0 || r() < 0.237,
    fireflies: day % 4 === 0 && (day < 5 || r() < 0.62),
    fog: day === 2 || r() < 0.184,
    starlings: day === 2 || (day > 3 && r() < 0.31),
    still: day === 1 || (day > 3 && (day % 4 === 1 || day % 4 === 2) && r() < 0.207)
  };
}

export function bay(route = 'world', seed = 0, visit = 0) {
  const paths = {
    camper: course((t) => polar(t * tau, roadRadius(t * tau) - turnout(t * tau), streetLevel(t * tau))),
    train: course((t) => polar(t * tau, railRadius(t * tau), railLevel(t * tau))),
    boat: loop([
      [0, 0, -124],
      [0, 0, -153],
      [-26, 0, -172],
      [-54, 0, -150],
      [-54, 0, -124],
      [-60, 0, -95],
      [-103, 0, -61],
      [-152, 0, -59],
      [-182, 0, -57.7],
      [-187.75, 0, -46.408],
      [-185.48, 0, -24.631],
      [-151, 0, 23],
      [-112, 0, 59],
      [-93, 0, 76],
      [-74, 0, 77.5],
      [-58, 0, 77.5],
      [-39, 0, 77.5],
      [-12, 0, 59],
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
  paths.boat.landing = paths.boat.station(9 / 25);
  paths.boat.pier = paths.boat.station(15 / 25);
  paths.boat.slip = paths.boat.landing + 18.74;
  if (route === 'wings') {
    paths.dive = loop([
      [-13, -11, 47],
      [66, -10, 28],
      [44, -12.63, -3.3],
      [18, -12, -6],
      [-18, -9, -18],
      [-52, -11, 17]
    ]);
    // A lower circuit from the pontoon, clear of the two surfacing whales.
    paths.plane = loop(
      [
        [-59.5, 0.02, 89],
        [4, 0.02, 89],
        [72, 4.657, 88],
        [137, 23, 87],
        [173, 39, 39],
        [149, 32, -21],
        [99, 21, -24],
        [50, 15.2, -6.5],
        [1, 24, -14],
        [-71, 41, -39],
        [-147, 47, -21],
        [-172, 29, 44],
        [-144, 12, 83],
        [-109, 0.02, 89]
      ],
      true
    );
  }
  const yard = railwayYard(paths.train, route, day);
  const mail = mailRun(paths, route === 'world' ? day : () => -1, sightings);
  const road = paths.camper;
  const { drive: camper, workshop } = roadService(road, seed);
  const bays = Object.entries(stops).map(([id, f]) => [id, road.station(f)]);
  function pullIn(s) {
    return bays.find(([, at]) => Math.abs(road.offset(s - at)) < 32)?.[0];
  }
  const drives = Object.fromEntries(Object.keys(stops).map((id) => [id, shortDrive(road, id)]));
  const riverside = road.station(stops.river);
  const approach = road.length + riverside - road.station(stops.sunset);
  const glade = road.station(stops.forest);
  drives.paint = (t) =>
    glade -
    164 * (1 - leg(t - 1, 45, 9, 13)) +
    (road.station(stops.sunset) - glade) * leg(t - 62, 71, 10, 14);
  drives.beacon = (t) => road.station(stops.sunset) - 301 * (1 - leg(t - 1, 132, 11, 24));
  drives.brook = (t) => road.station(stops.sunset) - 194 * (1 - leg(t - 1, 39, 8, 11));
  drives.cinema = (t) => road.station(stops.sunset) - 103.6 * (1 - leg(t - 1, 26, 6, 9));
  drives.rain = (t) => riverside - approach * (1 - leg(t - 2, 52, 10, 14));
  // These excursions run between mail deliveries. The train, launch and plane
  // have already handed the parcel to the family on the hill.
  const afterPost = [
    'apples',
    'bread',
    'brook',
    'beacon',
    'depot',
    'cinema',
    'paint',
    'wings',
    'rain',
    'train',
    'boat',
    'plane',
    'dive',
    'aurora'
  ].includes(route);
  const localTime = (time) => (afterPost ? time + 174 : time);
  const farmDelay = (n) => (n ? 3.776 * randomStream(seed ^ Math.imul(n, 0x6da178b3))() - 2.35 : 0);
  const station = paths.train.station(0.356);
  const pier = paths.boat.pier;
  const journeys = {
    plane: ['plane', 0, paths.plane.length],
    wings: ['plane', 0, paths.plane.length],
    balloon: ['balloon', 0, paths.balloon.length],
    dive: ['dive', 0, paths.dive.length],
    train: ['train', -311, 311 + station],
    boat: ['boat', -192, 192 + pier],
    aurora: ['train', -485, 485 + station]
  };
  let lastVisit, sights;
  function sightings(t) {
    const today = day(t);
    if (today !== lastVisit) {
      lastVisit = today;
      sights = weatherWindows(today);
    }
    return sights;
  }
  const airRoute = paths.balloon;
  const launch = airRoute.station(4 / 11) - 2.64 * 9;
  // The actual deck crossing closest to the evening, in seconds since dawn.
  function airStop(n) {
    const s = launch + n * DAY * 2.64;
    return (Math.round((s + 2.64 * 319) / airRoute.length) * airRoute.length - s) / 2.64;
  }
  function meters(id, t, story = route) {
    if (id === 'camper') {
      if (drives[story]) return drives[story](t);
      if (story === 'balloon') return drives.sunset(t);
      if (story === 'wings') return road.station(stops.sunset);
      if (story === 'apples' || story === 'bread' || story === 'depot') return road.station(stops.lake);
      return camper(t);
    }
    if (id === 'boat' && story === 'brook') return paths.boat.landing - 233 * (1 - leg(t - 2, 83, 9.5, 14));
    if (id === 'boat' && story === 'cinema')
      return paths.boat.landing - 145.381 * (1 - leg(t - 1, 57.8, 8, 11));
    if (story === 'wings') {
      if (id === 'dive') return paths.dive.station(2 / 6) + 0.493 * (t - 65);
      if (id === 'boat') return paths.boat.station(19 / 25) + 1.373 * (t - 78);
    }
    if (id === 'train' && story === 'beacon') return WESTERN_BEND + (t - 126) * 4;
    if (id === 'train' && story === 'rain') return (t - 95) * 2.21;
    if (id === 'train' && story === 'depot') return station - 121 * (1 - leg(t - 1, 31, 5, 12));
    if (id === 'train' && story === 'bread')
      return station - 329 * (1 - leg(t - 3, rollsIn - 3, 10, 12)) + 138 * leg(t - rollsOut, 33, 7, 9);
    if (id === 'train' && story === 'apples')
      return station - 323 * (1 - leg(t - 2, 49, 9, 12)) + 162 * leg(t - 121, 30, 7, 9);
    const target = journeys[story];
    if (target?.[0] === id) return target[1] + distance(t, target[2]);
    if (id === 'boat' && (story === 'dive' || story === 'plane')) {
      const mooring = story === 'dive' ? pier - 17.8 : pier;
      return -39 + distance(t, mooring + 39);
    }
    if (id === 'balloon') {
      const d = launch + 2.64 * t;
      if (story !== 'world' || day(t) % 4 !== 1) return d;
      const n = Math.floor(t / DAY),
        hold = t - n * DAY - airStop(n);
      return d - 2.64 * hold * (1 - smooth(21, 51, abs(hold)));
    }
    if (id === 'dive') return 1.81 * t;
    return mail(id, story === 'world' ? t : localTime(t));
  }
  // The gulls keep flying past the harbour while the plane is moored.
  // They take a slower arc over the docks, then meet it above the ridge.
  function flight(t) {
    const length = paths.plane.length;
    let s;
    if (route === 'plane' || route === 'wings') s = (length * (t - 8.5)) / 119;
    else {
      const elapsed = localTime(t) - (takeoff + alight) * 0.5;
      const a = elapsed - DAY * Math.floor(elapsed / DAY);
      const catchup = 14.5 * smooth(0, 82, a) + 15 * smooth(DAY - 82, DAY, a);
      // A full air circuit includes a 10 s takeoff and an 11 s landing.
      s = 40 + flightLaps * length * (Math.floor(elapsed / DAY) + (a - catchup) / (airborne - 10.5));
    }
    const angle = (tau * s) / length;
    // The ridge gives the flock a lift. It passes ahead of the passenger window
    // and falls back alongside over the water.
    const lead = 12.22 * smooth(0.06, 0.68, -cos(angle));
    return s + lead + 25 * cos(angle - 2.24) + 11 * cos(0.091 * t);
  }
  function pass(t, fraction) {
    const delta = meters('camper', t) - road.station(fraction);
    return road.offset(delta) / 6.85;
  }
  function actor(id, t, story = route) {
    const s = meters(id, t, story),
      path = paths[id],
      point = path.at(s);
    if (id === 'camper' && (story === 'apples' || story === 'bread' || story === 'depot')) {
      const yaw = yard.angle - 1.446;
      return { point: yard.car.clone(), forward: new Vector3(-sin(yaw), 0, -cos(yaw)), meters: s, bend: 0 };
    }
    // A longer wheelbase filters tiny changes of curvature before they reach the flight deck.
    const delta = id === 'plane' ? 29 : id === 'boat' ? 11.3 : id === 'dive' ? 4.5 : 1.32;
    const ahead = path.at(s + delta),
      behind = path.at(s - delta);
    const forward = ahead.clone().sub(behind).normalize();
    const across = ahead.add(behind).addScaledVector(point, -2);
    const bend = (across.x * forward.z - across.z * forward.x) / (delta * delta);
    return { point, forward, meters: s, bend };
  }
  // Derive every arrival from elapsed time. The mild tempo changes cannot
  // separate a traveller from the boat, train or person they are meeting.
  const phase = tau * (seed / 4294967296);
  function clock(t) {
    if (route !== 'world') return t;
    return t + 10 * (sin(0.0083 * t + phase) - sin(phase)) + 6 * (sin(0.01178 * t - phase) + sin(phase));
  }
  function day(t) {
    return visit + Math.floor(t / DAY);
  }
  // The mesh and the four contact patches share the same small undulations.
  function roadSurface(x, z) {
    return (
      yard.ground(x, z) +
      0.059 +
      0.014 * sin(1.217 * x + 0.752 * z) * cos(0.913 * z - 0.329 * x) +
      0.007 * sin(0.327 * x - 1.42 * z)
    );
  }
  return {
    paths,
    day,
    // These are completion times in the bay, independent of the selected camera.
    keepsakeAt(t) {
      const hour = t % DAY;
      switch (day(t) % 4) {
        case 0:
          return hour >= 264 ? 'brook' : null;
        case 2:
          return hour >= 157 ? 'beacon' : null;
        case 3:
          return hour >= MORNING + 123 ? 'bread' : null;
        default:
          return null;
      }
    },
    yard,
    airStop,
    workshop,
    sightings,
    roadSurface,
    height: yard.ground,
    actor,
    meters,
    flight,
    pass,
    localTime,
    clock,
    pullIn,
    farmDelay
  };
}
