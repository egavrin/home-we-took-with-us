import { Vector3 } from '../vendor/three.module.min.js';
import { DURATION, STILL, smooth } from './routes.js';
import { boatCamera, railCamera, boatEdit, railEdit } from './vehicles/shots.js';

// First frame of the dissolve, incoming camera and overlap in seconds.
// Both cameras follow the same moving vehicle throughout each dissolve.
const edit = [
  [10.6, 'seat', 1.5],
  [22.2, 'pass', 1.45],
  [37.6, 'valley', 1.65],
  [52, 'tail', 1.45],
  [63, 'seat', 1.57],
  [75, 'track', 1.5],
  [87, 'reverse', 1.66],
  [101, 'seat', 1.75],
  [116, 'arrival', 1.85],
  [132, 'seat', 1.95],
  [153, 'bank', 2.15],
  [160.4, 'room', 2.34]
];

export const firstDissolve = edit[0][0];
// Visit the lit cabin, then leave the two lights together in the final frame.
const seaside = [...edit.slice(0, -2), [153, 'room', 2.15], [164, 'bank', 2.34]];
const manualViews = [null, 'seat', 'follow', 'front', 'room', 'wide'];

export function sequence(t, manual, transition, route) {
  if (transition && t < transition.time + 0.68 && t < DURATION) {
    // At most two live views, even if a parent switches during a scheduled dissolve.
    const dominant = (mode) => {
      const [a, b, w] = sequence(t, mode, null, route);
      return w > 0.5 ? b : a;
    };
    return [dominant(transition.from), dominant(manual), smooth(transition.time, transition.time + 0.68, t)];
  }
  if (manual) return [manualViews[manual]];
  let current = 'opening';
  const shots =
    route?.id === 'train' ? railEdit : route?.id === 'boat' ? boatEdit : route?.coast ? seaside : edit;
  for (const [at, next, overlap] of shots) {
    if (t < at) break;
    if (t < at + overlap) return [current, next, smooth(at, at + overlap, t)];
    current = next;
  }
  return [current];
}

// Only the seated cameras inherit the heading and slope of the van.
// Outside cameras run on independent rails along or across the road.
export function positionCamera(camera, shot, t, route, van) {
  const s = -van.position.z;
  const wood = route.id === 'forest',
    meadow = route.id === 'lake';
  const local = (x, y, z) => new Vector3(x, y, z).applyQuaternion(van.quaternion).add(van.position);
  const road = (d, h, back) => new Vector3(route.path(s - back) + d, route.road(s - back) + h, back - s);
  const place = (eye, goal, fov) => {
    camera.position.copy(eye);
    // Keep the 16:9 composition intact. Open the frame vertically on folding and portrait screens.
    camera.fov =
      (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * Math.max(1, 16 / (9 * camera.aspect)));
    camera.updateProjectionMatrix();
    camera.lookAt(goal);
  };
  if (route.id === 'train') return railCamera(shot, t, local, road, place);
  if (route.id === 'boat') return boatCamera(shot, t, local, road, place);
  if (shot === 'seat') {
    const u = smooth(0, 170, t);
    const bay = route.coast ? 0.185 * (smooth(42, 87, t) - smooth(112, 132, t)) : 0;
    return place(local(0.053, 1.726, -0.875), local(0.159 + u * 0.065 + bay, 1.61, -2.16), 52.5);
  }
  if (shot === 'room') {
    const u = smooth(route.coast ? 162.1 : 160.4, STILL, t);
    if (route.coast)
      return place(
        local(-0.026 + u * 0.094, 1.676 - u * 0.028, -0.656 + 0.409 * u),
        local(0.158 - u * 0.088, 1.473 - u * 0.035, 1.535),
        53 - u * 3.93
      );
    // The paper boat sits low, the fireflies land close, the balloon needs room above it.
    const finish = (eye, goal, lens) =>
      place(
        local(-0.026, 1.676, -0.656).lerp(eye, u),
        local(0.158, 1.473, 1.535).lerp(goal, u),
        53 + (lens - 53) * u
      );
    if (wood) return finish(local(0.046, 1.536, 0.113), local(-0.105, 1.362, 1.386), 38.5);
    if (meadow) return finish(local(0.155, 1.689, -0.19), local(-0.179, 1.463, 1.342), 45.4);
    return finish(local(0.241, 1.643, -0.172), local(-0.022, 1.336, 1.39), 44.6);
  }
  if (shot === 'wide') {
    const back = wood ? 20.9 : 23.8;
    const pass = route.bridge ? 1 - smooth(5, 35, Math.abs(s - back - route.bridge)) : 0;
    return place(road(-0.28, (wood ? 7.2 : 10.4) - 6.8 * pass, back), road(0.8, 1.2, -4.6), 39);
  }
  if (shot === 'follow') return place(road(-1.92, 2.88, 8.48), road(0.3, 1.13, -0.86), 36);
  if (shot === 'front') return place(road(-2.31, 1.58, -7.27), road(0.13, 1.23, -0.33), 34.55);
  if (route.coast) {
    // Keep the sea horizon level even as the lane curves back inland.
    const offset = (x, y, z) => new Vector3(x, y, z).add(van.position);
    if (shot === 'opening') {
      const k = 1 - smooth(-1, 13, t);
      return place(
        offset(-1.12 - 2.2 * k, 2.24 + 3.6 * k, 8.6 + 12.35 * k),
        offset(1.47 + 1.78 * k, 1.76 + 1.87 * k, -1.86),
        36 + 4.3 * k
      );
    }
    if (shot === 'pass') {
      const u = smooth(19, 42, t);
      return place(
        road(-9.1, 2.42 - 0.85 * u, -19.11 + 24.7 * u),
        offset(0.34, 1.44, -0.95),
        31.7 + 7.01 * u
      );
    }
    if (shot === 'valley') {
      const u = smooth(34, 57, t);
      return place(
        offset(-10.4 - 15.9 * u, 7.97 + 9.18 * u, 22.53 + 15.5 * u),
        offset(5.18 + 7.6 * u, 4.36 + 4.57 * u, -4.7),
        37.5 + 2.8 * u
      );
    }
    if (shot === 'tail') {
      const u = smooth(49.6, 67, t);
      return place(
        offset(-0.74 - 2.69 * u, 1.26 + 2.19 * u, 7.55 + 3.72 * u),
        offset(1.96, 1.54 + 1.19 * u, -1.96),
        36.1 + 4.3 * u
      );
    }
    if (shot === 'track') {
      const u = smooth(71, 92, t);
      return place(
        offset(-12.2 + 3.81 * u, 2.09 + 0.71 * u, 12.21 - 13.82 * u),
        offset(0.61, 1.65, -2.7 + 2.39 * u),
        33.65 + 4.6 * u
      );
    }
    if (shot === 'reverse') {
      const u = smooth(84, 105, t);
      return place(
        road(2.07 + 8.74 * u, 2.36 + 3.94 * u, -10.54 - 3.06 * u),
        offset(-1.09, 1.55, -0.61),
        31.48 + 5.61 * u
      );
    }
    if (shot === 'arrival') {
      const u = smooth(112, 137, t);
      return place(
        offset(-14.21 + 9.81 * u, 12.24 - 8.2 * u, 32.7 - 17.9 * u),
        offset(7.21 - 2.12 * u, 5.91 - 3.78 * u, -3.1),
        39.9 - 3.47 * u
      );
    }
    const u = smooth(161, STILL, t);
    return place(
      offset(-3.1 + 0.98 * u, 3.52 - 0.83 * u, 12.84 - 2.19 * u),
      offset(5.01 - 0.78 * u, 1.54, -1.49),
      36.85
    );
  }
  if (shot === 'opening') {
    const u = smooth(-4.7, 14, t),
      k = 1 - u;
    const x = wood ? -1.4 + 2.7 * k : -2.34 - (meadow ? 16.8 : 4.29) * k;
    return place(
      road(x, 2.04 + k * (wood ? 6.29 : meadow ? 9.94 : 6.78), 6.87 + k * (meadow ? 23.6 : 17.2)),
      road(0.35 + k * (wood ? 0.15 : 3.72), 1.25 + (meadow ? 3.9 * k * k : 0), -0.89 - 5.2 * k),
      36.6 + 4.4 * k
    );
  }
  if (shot === 'pass') {
    // The camera glides more slowly than the camper. It can pass the lens without a fast pan.
    const u = (t - 22.2) / 16.85;
    if (wood) {
      // More clearance for the high-contrast rock and snow passing the near edge.
      const offset = -16.25 + 17.73 * u + 3.12 * u * (1 - u);
      return place(road(-9.38, 3.83 - 1.11 * u, offset), road(0.18, 1.26, -0.37), 38.64 + 4.51 * u);
    }
    const gap = -22.1 + 27.1 * u + 4.4 * u * (1 - u);
    const d = meadow ? -5.79 : -7.61;
    return place(
      road(d, 1.91 + 0.64 * Math.cos(1.86 * u), gap),
      road(0.1, 1.21, -0.57),
      31.2 + 9.74 * smooth(0.0, 0.76, u)
    );
  }
  if (shot === 'valley') {
    const u = smooth(33, 57, t);
    if (wood) return place(road(-3.06 - 2.27 * u, 3.8 + 7.86 * u, 11.3 + 17 * u), road(-1.2, 1.34, -3), 38);
    if (meadow)
      return place(
        road(-9.57 - 21 * u, 5.83 + 10.98 * u, 20.87 + 22.2 * u),
        road(2.22 + 3.75 * u, 4.7 + 3.88 * u, -4.58 - 4.42 * u),
        38.21 + 2.06 * u
      );
    return place(
      road(-2.39 - 6.57 * u, 6.24 + 10.55 * u, 15.92 + 15.2 * u),
      road(2.03 + 3.61 * u, 3.54 + 2.92 * u, -3.14 - 5.3 * u),
      40.76 + 3.64 * u
    );
  }
  if (shot === 'tail') {
    const u = smooth(49.6, 68, t);
    return place(
      road(-0.76 - 4.8 * u, 1.21 + 3.06 * u, 6.33 + 4.07 * u),
      road(0.31 + 1.02 * u, wood ? 1.26 : 1.55 + 1.85 * u, -0.56 - 1.42 * u),
      wood ? 36.9 : 39.6 + 6.6 * u
    );
  }
  if (shot === 'track') {
    const u = smooth(69.7, 94.22, t);
    if (meadow)
      return place(
        road(-11.84 + 3.26 * u, 1.66 + 0.36 * u, 12.19 - 16.47 * u),
        local(0.31, 2.38, -2.62 + u * 1.35),
        37.3 + 4.19 * u
      );
    if (wood)
      return place(
        road(-10.73 - 4.39 * Math.sin(Math.PI * u), 5.41 + 1.79 * u, 5.38 - 10.61 * u),
        local(0.1, 1.6, -0.64 - 0.32 * u),
        35.4 + 5.81 * u
      );
    return place(
      road(-6.24 - 1.64 * u, 1.55 + 0.38 * u, 5.64 - 12.72 * u),
      local(0.1, 1.19, -0.25 - 0.51 * u),
      43.41 - 5.68 * u
    );
  }
  if (shot === 'reverse') {
    const u = smooth(83, 107, t);
    if (wood)
      return place(
        road(1.12 - 2.9 * u, 7.86 - 6.46 * u, -30.75 + 22.4 * u),
        road(0.31, 1.24, -1.03),
        32.3 + 2.25 * u
      );
    return place(
      road(12.81 + u * 19.68, 4.57 + u * 6.28, -29.4 + u * 22.2),
      road(-1.62, meadow ? 3.84 : 1.28, -2.3),
      32.1 + 2.1 * u
    );
  }
  if (shot === 'arrival') {
    const u = smooth(110.7, 138, t);
    if (wood)
      return place(road(-0.38 - 17.82 * u, 4.76 + 3.27 * u, 12 + 6.6 * u), road(1.18, 1.39, -3.22), 35.9);
    return place(
      road(meadow ? -18.7 + 12.08 * u : -3.24 + 3.6 * u, 8.98 - 4.26 * u, 24.35 - 11.42 * u),
      road(2.12, meadow ? 4.84 - 1.73 * u : 3.86 - 1.41 * u, -4.31),
      38.64
    );
  }
  const u = smooth(151, 164, t);
  if (wood)
    return place(local(-9.24 + 1.29 * u, 1.27 + 0.21 * u, 4.84 + 1.44 * u), local(-0.91, 1.463, -1.34), 39.6);
  if (meadow)
    return place(
      local(-7.71 + 1.68 * u, 2.14 - 0.31 * u, 12.6 - 1.85 * u),
      local(-1.09 - 0.55 * u, 1.81, -2.62 + 0.51 * u),
      36.7
    );
  return place(
    local(4.91 - 1.42 * u, 2.08 + 0.36 * u, 11.31 - 1.58 * u),
    local(1.31 - 0.23 * u, 1.53, -1.69),
    36.28
  );
}
