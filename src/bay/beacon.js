import * as T from '../../vendor/three.module.min.js';
import {
  group,
  V,
  disk,
  bar,
  ring,
  tube,
  block,
  oval,
  surface,
  assemble,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { smooth, clamp } from '../routes.js';
import { DAY, leg } from './map.js';
import { person } from './figures.js';

const { sin, cos, PI } = Math;
const sides = [-1, 1];
const quay = 0.562;
const round = (angle, r, y) => V(-99 + r * sin(angle), y, 26 + r * cos(angle));

function tender(parent, m) {
  const vessel = group(parent),
    wood = group(vessel);
  vessel.name = 'Lamp tender';
  function beam(z) {
    return 0.752 * (1 - 0.724 * Math.pow(Math.abs(z / 2.01), 2.16)) * (1 - 0.947 * smooth(0.87, 2.01, -z));
  }
  function strake(s, z, h) {
    return [
      s * beam(z) * Math.sqrt(0.119 + 0.881 * h),
      -0.187 + h * (0.692 + 0.127 * Math.pow(z * 0.49, 2)),
      z
    ];
  }
  for (const s of sides) {
    for (let i = 0; i < 8; i++) {
      const mat = [m.charcoal, m.oxide, m.paint, m.paint, m.paint, m.ivory, m.paint, m.oak][i];
      surface(wood, mat, 26, 2, (u, v) => strake(s, -2.01 + 4.02 * u, (i + v * 1.044) / 8));
    }
    const rail = Array.from({ length: 21 }, (_, i) => strake(s, -2.01 + i * 0.201, 1));
    tube(wood, m.pine, rail, 0.044, false, 38, 7);
    for (const z of [-1.4, -0.78, -0.31, 0.318, 0.826, 1.467]) {
      const x = beam(z) * s;
      bar(wood, m.oak, [x * 0.69, 0.046, z], [x * 0.97, 0.497, z], 0.026);
    }
    for (const z of [-0.792, 0.679]) {
      const x = beam(z) * s;
      tube(
        wood,
        m.twine,
        [
          [x * 0.88, 0.381, z - 0.076],
          [x * 1.027, 0.567, z],
          [x * 1.118, 0.283, z + 0.005]
        ],
        0.012
      );
      oval(wood, m.ivory, [x * 1.116, 0.24, z], [0.067, 0.188, 0.067], null, 10);
    }
  }
  surface(wood, m.oak, 1, 7, (u, v) => strake(u * 2 - 1, 2.01, v));
  for (let n = -4; n <= 4; n++)
    block(wood, m.pine, [n * 0.092, 0.093, 0.194], [0.088, 0.057, 2.77 - 0.439 * Math.abs(n / 4)]);
  for (const z of [-1.261, 0.263, 1.406])
    block(wood, m.oak, [0, z === 0.263 ? 0.646 : 0.423, z], [beam(z) * 1.974, 0.086, 0.416], 0.017);
  for (const x of [-0.565, 0.565]) block(wood, m.iron, [x, 0.331, 0.263], [0.058, 0.586, 0.32]);
  block(wood, m.pine, [-0.34, 0.259, -0.069], [0.686, 0.042, 0.663], 0.017);
  for (let i = 0; i < 3; i++)
    ring(wood, m.twine, [0.061, 0.491 + 0.039 * i, -1.309], 0.181 - 0.016 * i, 0.021, [H, 0, 0], 17);
  block(wood, m.oak, [-0.34, 0.329, -0.461], [0.442, 0.442, 0.346], 0.028);
  block(wood, m.pine, [-0.34, 0.577, -0.461], [0.467, 0.089, 0.366], 0.023);
  for (const x of [-0.511, -0.174]) block(wood, m.brass, [x, 0.547, -0.461], [0.031, 0.163, 0.379], 0.009);
  for (const s of sides) {
    bar(wood, m.pine, [s * 0.447, 0.551, 0.131], [s * 0.279, 0.824, 1.746], 0.034);
    bar(wood, m.brass, [s * 0.469, 0.563, 0.032], [s * 0.469, 0.729, 0.032], 0.022);
    block(wood, m.oak, [s * 0.304, 0.509, 1.168], [0.082, 0.27, 0.112], 0.031);
  }
  disk(wood, m.iron, [0, 0.388, 1.996], 0.071, 0.856, null, 0.061, 12);
  block(wood, m.paint, [0, 0.193, 2.068], [0.073, 0.696, 0.219], 0.041);
  bar(wood, m.pine, [0, 0.756, 2.025], [0.192, 0.827, 1.15], 0.049, 0.026);
  assemble(wood, 'Lapstrake boat', false);
  const operator = person(vessel, {
    name: 'Lamplighter',
    seated: true,
    scale: 0.962,
    coat: 0xad5729,
    hat: 'wool',
    trim: 0xf9ce74,
    braid: true
  });
  operator.root.position.set(-0.256, -0.006, 0.229);
  const path = new T.CatmullRomCurve3([
    V(-68, 0, 90),
    V(-74, 0, 73.6),
    V(-88, 0, 60.8),
    V(-95, 0, 53.8),
    V(-96.577, 0, 46.6),
    V(-96.577, 0, 41.32)
  ]);
  return { vessel, operator, path };
}

// One survey drives carpentry, posture and cameras. The lower stairs hug the
// rock, then wind round the narrowing brickwork to the gallery.
export function wayUp(parent, m, top, map) {
  const stairs = group(parent);
  const marks = [
    V(-97.945, quay, 41.32),
    V(-98.862, quay, 40.31),
    V(-99.61, quay, 38.835),
    V(-99.42, quay, 38.096)
  ];
  for (let i = 0; i <= 30; i++) {
    const k = i / 30;
    marks.push(round(k * 2.554, 12.096 - 7.856 * Math.pow(k, 1.52), quay + 15.762 * k));
  }
  for (let i = 1; i <= 38; i++) {
    const k = i / 38;
    marks.push(round(2.554 + 5.025 * k, 4.24 - 0.872 * smooth(0, 0.37, k), 16.324 + (top - 16.324) * k));
  }
  const path = new T.CatmullRomCurve3(marks);
  path.arcLengthDivisions = 778;
  const length = path.getLength(),
    n = 164;
  const steps = Array.from({ length: n + 1 }, (_, i) => path.getPointAt(i / n));
  const edge = (i, s = 0, h = 0) => {
    const p = steps[i].clone(),
      v = steps[Math.min(n, i + 1)].clone().sub(steps[Math.max(0, i - 1)]);
    const angle = Math.atan2(v.x, v.z);
    p.x += s * 0.546 * cos(angle);
    p.z -= s * 0.546 * sin(angle);
    p.y += h;
    return p;
  };
  const decks = [];
  for (let i = 0; i <= n; i++) {
    const p = steps[i],
      v = steps[Math.min(n, i + 1)].clone().sub(steps[Math.max(0, i - 1)]);
    if (p.y <= quay + 0.022) continue;
    const steel = p.y > 16,
      angle = Math.atan2(v.x, v.z),
      width = 1.236;
    decks.push(i);
    const tread = group(stairs, p.toArray(), [0, angle, 0]);
    block(tread, steel ? m.iron : m.oak, [0, -0.071, 0], [width, 0.142, 0.34]);
    block(tread, steel ? m.bronze : m.pine, [0, -0.017, -0.149], [width, 0.039, 0.037]);
    if (i % 4 === 0 || i === n) {
      for (const s of sides) {
        const side = edge(i, s);
        bar(
          stairs,
          steel ? m.iron : m.dark,
          [side.x, p.y - 0.226, side.z],
          [side.x, p.y + 0.804, side.z],
          0.034,
          0.029,
          6
        );
        if (!steel && i % 8 === 0) {
          const baseY = map.height(side.x, side.z);
          if (baseY < p.y - 0.19)
            bar(
              stairs,
              m.dark,
              [side.x, baseY - 0.183, side.z],
              [side.x, p.y - 0.139, side.z],
              0.081,
              0.078,
              7
            );
        }
      }
      if (steel) {
        const d = V(p.x + 99, 0, p.z - 26).normalize();
        bar(
          stairs,
          m.iron,
          p
            .clone()
            .addScaledVector(d, -1.738)
            .add(V(0, -0.79, 0))
            .toArray(),
          edge(i, -0.83, -0.162).toArray(),
          0.063,
          0.044,
          6
        );
      }
    }
  }
  for (const s of sides) {
    for (const h of [-0.158, 0.414, 0.81]) {
      const rail = decks
        .filter((i, j) => j === 0 || i % 4 === 0 || i === n)
        .map((i) => edge(i, s, h).toArray());
      tube(
        stairs,
        h < 0 ? m.charcoal : h < 0.7 ? m.iron : m.bronze,
        rail,
        h < 0 ? 0.069 : 0.033,
        false,
        147,
        6
      );
    }
  }
  const landing = round(1.295, 3.319, top);
  block(stairs, m.iron, [landing.x, top - 0.108, landing.z], [1.488, 0.216, 1.4], 0, [0, 1.295, 0]);
  const socket = round(1.371, 2.916, top + 1.231);
  const foot = round(1.371, 2.916, top + 0.001);
  bar(
    stairs,
    m.iron,
    foot.toArray(),
    socket
      .clone()
      .add(V(0, -0.26, 0))
      .toArray(),
    0.051
  );
  disk(stairs, m.brass, [socket.x, socket.y - 0.214, socket.z], 0.212, 0.09, null, 0.104, 16);
  assemble(stairs, 'Stair to the lantern');
  function climb(keeper, t) {
    const distance = leg(t - 49.38, 51.57, 2.49, 2.93);
    const p = path.getPointAt(distance);
    const a = path.getPointAt(clamp(distance + 0.015)).sub(path.getPointAt(clamp(distance - 0.015)));
    const entering = smooth(47.8, 50.43, t),
      arriving = smooth(98.67, 101.16, t);
    const towards = Math.atan2(a.x, a.z);
    const facing = H + Math.atan2(sin(towards - H), cos(towards - H)) * entering;
    keeper.position.copy(p);
    keeper.rotation.y = facing + Math.atan2(sin(-1.85 - facing), cos(-1.85 - facing)) * arriving;
    // Each foot holds a different physical tread while the other one clears its nosing.
    const climbing = smooth(52.48, 54.39, t) - smooth(99.43, 100.95, t);
    const footTargets =
      climbing > 0
        ? sides.map((s) => {
            const phase = distance * n;
            const parity = s > 0 ? 1 : 0;
            const i = 2 * Math.floor((phase + 0.5 - parity) / 2) + parity;
            const swing = clamp(phase - i - 0.5);
            const shoe = edge(Math.max(0, i), s * 0.207);
            const next = edge(Math.min(n, i + 2), s * 0.207);
            const y = shoe.y + (next.y - shoe.y) * smooth(0, 0.758, swing) + 0.076 * sin(PI * swing);
            shoe.lerp(next, smooth(0, 1, swing)).y = y;
            return keeper.localToWorld(V(s * 0.109, 0, 0)).lerp(shoe, climbing);
          })
        : null;
    return {
      period: 1.04,
      stride: (distance * length * TAU) / 1.186,
      walk: smooth(49.38, 51.86, t) - smooth(98.1, 100.95, t),
      footTargets
    };
  }
  return { climb, socket };
}

// Decelerate across the headland. This is the same lamp the keeper uses to
// answer the little boats at night, including on days without a close shot.
export function watchLight({ scene, route, map, crew, events, port, height, u, stair }) {
  const { gallery, bounce } = events.tales.lights;
  const { keeper, lamp } = gallery;
  lamp.root.name = 'Harbour lantern';
  const base = keeper.root.position.clone();
  const { climb, socket } = stair;
  const { operator, vessel, path } = tender(scene, port.materials);
  const aboard = (...v) => vessel.localToWorld(V(...v));
  const { camper, train } = crew.subject;
  events.tales.register(vessel);
  let heading = 0;
  function update(time) {
    const t = route.endless ? (time % DAY) - 46 : time;
    const active = !route.endless || (map.day(time) % 4 === 2 && t >= -40 && t < 129);
    vessel.visible = active;
    if (!active) {
      u.tender.value.set(0, 0, 0, 0);
      return;
    }
    const travel = leg(t - 1, 38, 5.864, 9);
    const p = path.getPointAt(travel);
    const d = path
      .getPointAt(clamp(travel + 0.049))
      .sub(path.getPointAt(clamp(travel - 0.049)))
      .normalize();
    heading = Math.atan2(-d.x, -d.z);
    const swell = (along, across) =>
      height(p.x + d.x * along - d.z * across, p.z + d.z * along + d.x * across);
    const bow = swell(1.47, 0),
      stern = swell(-1.47, 0);
    vessel.position.copy(p);
    vessel.position.y = 0.5 * (bow + stern);
    vessel.rotation.set(
      Math.atan((bow - stern) / 2.94),
      heading,
      Math.atan((swell(0, 0.63) - swell(0, -0.63)) / 1.26),
      'YXZ'
    );
    const moving = smooth(1, 6, t) - smooth(29, 38, t);
    u.tender.value.set(p.x, p.z, d.x * moving, d.z * moving);

    const ride = climb(keeper.root, t);
    const step = route.endless ? smooth(119.5, 125.94, t) : 0;
    if (step > 0) {
      keeper.root.position.lerp(base, step);
      keeper.root.rotation.y += step * (1.154 - keeper.root.rotation.y);
      ride.stride += step * TAU;
      ride.walk = 0.74 * sin(PI * step);
    }
    const unload = smooth(36.75, 41.64, t),
      hold = smooth(42.4, 44.87, t),
      take = smooth(45.72, 48.52, t);
    const install = smooth(101.28, 106.34, t);
    const switchOn = smooth(106.83, 111.42, t);
    const passing = V(-97.394, 1.513, 41.436);
    const start = aboard(-0.34, 1.135, -0.461);
    const receiving = start.lerp(passing, unload);
    const turn = smooth(37.49, 42.31, t);
    operator.root.rotation.y = -PI + 0.052 + 1.398 * turn;
    const grip = vessel.worldToLocal(receiving.clone()).add(V(0, -0.022, 0.026));
    operator.pose(time, {
      turn: 0.11 * sin(time * 0.45),
      nod: 0.212 - 0.179 * hold,
      lean: 0.073 + 0.237 * smooth(31.21, 36.3, t) * (1 - take),
      left: [-0.211, -0.127, 0.251],
      right: [0.219, -0.08, 0.38],
      rightContact: { point: grip, weight: smooth(32.4, 36.58, t) - smooth(45.01, 46.94, t) }
    });
    const hang = keeper.root.localToWorld(
      V(
        -0.311,
        -0.017 * cos(ride.stride * 2) * ride.walk + 1.033,
        0.293 + 0.078 * cos(ride.stride) * ride.walk
      )
    );
    const gripPos = receiving
      .clone()
      .lerp(hang, take)
      .lerp(socket.clone().add(V(0, 0.319, 0)), install);
    // After relighting the lens, unhook the star to answer the floating lights.
    const reply = route.endless ? smooth(113, 119, t) : 0;
    keeper.pose(time, {
      ...ride,
      lean: 0.107 * hold * (1 - take) + 0.123 * ride.walk + 0.061 * install,
      nod: 0.231 - 0.298 * switchOn,
      turn: 0.204 * sin(0.657 * time),
      crouch: 0.395 * ride.walk,
      left: [-0.294, 0.014, 0.327],
      leftContact: {
        point: gripPos.clone().add(V(0, -0.021, -0.021)),
        weight: hold - smooth(107.24, 109.8, t) + reply * (1 - smooth(119, 120, t))
      }
    });
    const lifted = keeper.hands[0].getWorldPosition(V());
    lamp.root.position
      .copy(gripPos)
      .lerp(lifted, smooth(119, 120, t) * reply)
      .add(V(0, -0.318, 0));
    lamp.root.rotation.set(
      0,
      -1.62 + 1.693 * unload + 1.937 * install,
      0.081 * sin(time * 1.583) * ride.walk
    );
    lamp.turn(0.17 + 0.768 * switchOn);
    bounce.position.copy(lamp.root.position);
    bounce.position.y += 0.074;
    bounce.intensity = (0.429 + 1.079 * switchOn) * (1 - step);
    const fast = Math.max(0, 123.51 - t);
    let angle =
      -1.7565 + (0.198 * fast * fast) / (fast + 1.79) - 0.0181 * (t - 124.5) - 0.083 * Math.max(0, t - 148);
    if (step) {
      const turn = 0.158 * time - 0.53 - angle;
      angle += step * Math.atan2(sin(turn), cos(turn));
    }
    events.lamp(time, angle, switchOn, 1.033 + (u.night.value * 0.62 - 1.033) * step);
  }
  function frame({ at, shot }, time, view) {
    const k = smooth(-1, 11, time - at);
    // Hold the lens level above the swells even in the close tracking move.
    const track = (x, y, z) =>
      V(
        vessel.position.x + x * cos(heading) + z * sin(heading),
        y,
        vessel.position.z + z * cos(heading) - x * sin(heading)
      );
    const foot = (...v) => keeper.root.position.clone().add(V(...v));
    const fromCar = (...v) => camper.localToWorld(V(...v));
    switch (shot) {
      case 'tender':
        return view(track(5.149 - 1.6 * k, 2.214 + 0.97 * k, -6.03), track(0, 0.641, -0.137), 33.39);
      case 'cargo':
        return view(track(-1.746 + 0.245 * k, 1.168 + 0.21 * k, -1.986), track(-0.193, 1.026, -0.145), 39.47);
      case 'headland':
        return view(track(9.78 + 1.076 * k, 3.54, 11.366), V(-98, 11.311, 31.247), 62.37);
      case 'berth':
        return view(V(-100.97 + 0.397 * k, 2.454 - 0.518 * k, 44.005), V(-97.166, 1.612, 41.104), 34.621);
      case 'takeLight':
        return view(V(-97.261 - k * 0.386, 1.991 + 0.083 * k, 43.988), V(-97.396, 1.554, 41.341), 38.817);
      case 'gangway':
        return view(foot(3.622 + k * 1.294, 1.116 + 0.643 * k, 4.234), foot(0.164, 0.974, -0.247), 37.42);
      case 'switchback':
        return view(foot(5.937 + 0.663 * k, 3.666 - 2.224 * k, 6.327), foot(0.029, 0.776, -0.344), 34.815);
      case 'steep':
        return view(foot(4.642 + k, 1.672 + k, -4.477), foot(-0.345, 1.067, -0.222), 31.74);
      case 'helix':
        return view(foot(-1.168 - 4.81 * k, 3.856 - 1.74 * k, -7.381), foot(0, 1.471, 0.311), 39.72);
      case 'lastSteps':
        return view(
          foot(0.526 + 5.413 * k, 1.752 + 1.12 * k, 5.284 - 1.434 * k),
          foot(0.268, 1.036, -0.104),
          35.39
        );
      case 'socket':
        return view(V(-95.056 + 0.283 * k, 28.679, 24.417), V(-95.975, 27.977, 26.794), 39.297);
      case 'lanternOn':
        return view(
          V(-83.851 + 3.025 * k, 31.887 + 2.29 * k, 30.143 - 2.329 * k),
          V(-99.643, 28.939, 30.416),
          36.522
        );
      case 'goldTrain':
        return view(
          train.localToWorld(V(-5.644 + 0.87 * k, 2.455 + 0.341 * k, -5.146 + 4.661 * k)),
          train.localToWorld(V(-0.246, 1.842, -7.02 + 4.992 * k)),
          47.16
        );
      case 'warmVillage':
        return view(
          V(-205.252 - 5.184 * k, 29.128 - 5.727 * k, -17.519),
          V(-241.384, 11.871, -37.4 - 7.117 * k),
          35.931
        );
      case 'glimmer':
        return view(fromCar(5.51 - 1.094 * k, 1.422 + 0.757 * k, -5.284), fromCar(0, 1.342, -0.536), 33.751);
      case 'littleLight':
        return view(
          fromCar(0.069 - 0.152 * k, 1.397 + 0.051 * k, -0.509),
          fromCar(-0.282, 1.319, 0.595),
          29.759
        );
    }
  }
  return { update, frame };
}
