import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  tube,
  oval,
  ring,
  disk,
  V,
  HALF_PI as H,
  TAU,
  assemble,
  mesh
} from '../camper/workshop.js';
import { villageHouse } from '../world/ports.js';
import { randomStream, smooth, ramp } from '../routes.js';
import { pasture } from './map.js';
import { person } from './figures.js';
import { animal } from './animals.js';
import { lantern } from './lantern.js';
import { kite } from './kite.js';

const { sin, cos, PI } = Math;
const sides = [-1, 1];
const gateZ = 4.78;

function homestead(parent, m) {
  const fittings = group(parent),
    home = group(fittings, [4.34, -0.104, -7.16], [0, -0.339, 0]);
  villageHouse(home, m, m.ochre, false);
  const r = randomStream(92947);
  for (const s of sides) {
    const bed = group(home, [s * 2.236, 1.598, 3.151]);
    block(bed, m.paint, [0, 0, 0], [1.588, 0.255, 0.34], 0.024);
    for (const x of [-0.611, 0.611]) block(bed, m.iron, [x, 0.01, 0], [0.052, 0.286, 0.354]);
    for (let i = 0; i < 17; i++) {
      const x = -0.704 + i * 0.085,
        y = 0.144 + r() * 0.217,
        z = 0.18 * r();
      bar(bed, m.verdigris, [x, 0.041, 0], [x, y, z], 0.011, 0.008, 5);
      oval(bed, m.verdigris, [x, y - 0.05, z], [0.089, 0.054, 0.072], null, 6);
      oval(bed, r() > 0.36 ? m.poppy : m.ivory, [x, y + 0.025, z], [0.061, 0.079, 0.065], null, 6);
    }
    const cable = [];
    for (let i = 0; i < 13; i++) {
      const p = [s * 0.317 + i * s * 0.286, 3.882 - 0.471 * sin((PI * i) / 12), 3.372];
      cable.push(p);
      if (i % 2 === 0) continue;
      disk(home, m.iron, p, 0.022, 0.113, null, 0.029, 7);
      oval(home, m.lamp, [p[0], p[1] - 0.107, p[2]], [0.053, 0.066, 0.053], null, 9);
    }
    tube(home, m.charcoal, cable, 0.013, false, 18, 5);
  }
  const hook = group(home, [-1.171, 1.784, 3.126]);
  bar(hook, m.iron, [0, 0.212, -0.23], [0, 0.212, 0.211], 0.019);
  bar(hook, m.iron, [0, 0.21, 0.182], [0, -0.159, 0.182], 0.017);
  for (let i = 0; i < 6; i++) {
    const p = V(2.94 - 0.365 * i, -0.041, -3.137 + 0.398 * i);
    const step = disk(fittings, i % 2 ? m.stone : m.trimStone, p.toArray(), 0.352, 0.109, null, 0.468, 7);
    step.scale.set(1 + 0.26 * r(), 1, 0.761 + r() * 0.22);
    step.rotation.y = 0.333 * i;
  }
  // Visitors pass through one operable gate. The flock stays well uphill of the road.
  const gate = group(parent, [-1.14, 0, gateZ]);
  for (const s of sides) {
    const first = -2.371 + s * 1.231;
    const count = s === 1 ? 6 : 4;
    for (let i = 0; i <= count; i++) {
      const x = first + i * 1.763 * s;
      const h = 1.063 + r() * 0.101;
      block(fittings, m.oak, [x, h * 0.41, gateZ], [0.15, h * 1.2, 0.164], 0.014);
      block(fittings, m.pine, [x, h + 0.01, gateZ], [0.174, 0.064, 0.187]);
      if (i === count) continue;
      for (const y of [0.391, 0.85]) {
        block(fittings, m.pine, [x + s * 0.886, y, gateZ + 0.063], [1.816, 0.113, 0.087]);
        for (const z of [-1, 1])
          disk(fittings, m.charcoal, [x, y, gateZ + 0.089 * z], 0.024, 0.066, [H, 0, 0], 0.024, 7);
      }
    }
  }
  for (const h of [0.261, 0.633, 1.007]) block(gate, m.paint, [-1.238, h, 0], [2.248, 0.103, 0.071], 0.013);
  for (const x of [-0.182, -2.27]) block(gate, m.paint, [x, 0.631, -0.013], [0.122, 0.965, 0.117], 0.013);
  block(gate, m.paint, [-1.23, 0.633, -0.067], [2.247, 0.097, 0.083], 0.011, [0, 0, -0.316]);
  for (const h of [0.286, 0.937]) {
    disk(gate, m.iron, [-0.061, h, 0], 0.046, 0.144, null, 0.046, 8);
    block(gate, m.iron, [-0.213, h, -0.086], [0.388, 0.068, 0.025]);
  }
  block(gate, m.brass, [-2.304, 0.935, -0.097], [0.289, 0.071, 0.061]);
  const trough = group(fittings, [4.621, 0, 6.37], [0, -0.16, 0]);
  block(trough, m.dark, [0, 0.277, 0], [2.004, 0.244, 0.63]);
  for (const s of sides) {
    block(trough, m.oak, [0, 0.397, s * 0.291], [2.073, 0.343, 0.056]);
    for (const z of [-0.242, 0.242])
      bar(trough, m.oak, [s * 0.796, -0.007, z], [s * 0.796, 0.421, -z], 0.052, 0.065, 6);
  }
  block(trough, m.straw, [0, 0.427, 0], [2.005, 0.147, 0.56]);
  for (let i = 0; i < 36; i++) {
    const x = r() * 1.812 - 0.906,
      z = r() * 0.4 - 0.2;
    bar(
      trough,
      i % 4 ? m.straw : m.gold,
      [x, 0.429, z],
      [x + 0.223 * (r() - 0.5), 0.57 + 0.144 * r(), z + 0.137],
      0.021,
      0.009,
      5
    );
  }
  const hay = group(fittings, [-7.977, 0, 6.72], [0, -0.389, 0]);
  for (let i = 0; i < 3; i++) {
    const x = (i === 2 ? 0 : i - 0.5) * 1.48;
    const y = i === 2 ? 1.921 : 0.736;
    disk(hay, m.straw, [x, y, 0], 0.713, 1.367, [H, 0, 0], 0.713, 17);
    for (const z of [-0.462, 0.462]) ring(hay, m.twine, [x, y, z], 0.713, 0.018, null, 19);
  }
  // Keep the porch hook in yard coordinates before the static mesh is baked.
  const peg = hook.localToWorld(V(0, -0.157, 0.182)).sub(parent.position);
  assemble(gate, 'Hinged gate', false);
  assemble(fittings, 'Farmhouse and paddock');
  for (const object of fittings.children)
    if ([m.ochre, m.stone, m.oak].includes(object.material)) object.layers.enable(2);
  const ground = mesh(
    parent,
    new T.ShadowMaterial({ opacity: 0.34, color: 0x221b1d }),
    new T.CircleGeometry(11.9, 48),
    [0, 0.011, 0],
    [-H, 0, 0]
  );
  ground.receiveShadow = true;
  return { gate, peg };
}

// Move at ground speed around the bends. Use the same distance for footsteps and paw strikes.
export function walk(points, start, end, period, look) {
  const line = new T.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z)));
  const length = line.getLength(),
    ease = Math.min(1.11, 0.25 * (end - start));
  const radius = Math.min(0.11, 0.557 / length);
  function bearing(u) {
    const facing = line.getPointAt(Math.min(1, u + radius)).sub(line.getPointAt(Math.max(0, u - radius)));
    return Math.atan2(facing.x, facing.z);
  }
  function move(g, t) {
    const amount = (ease * (ramp((t - start) / ease) - ramp((t - end + ease) / ease))) / (end - start - ease);
    const u = T.MathUtils.clamp(amount, 0, 1);
    g.position.copy(line.getPointAt(u));
    g.rotation.y = bearing(u);
    if (look && t >= look[0]) {
      const turn = look[2] - g.rotation.y;
      g.rotation.y += Math.atan2(sin(turn), cos(turn)) * smooth(look[0], look[1], t);
    }
    const walk = smooth(start, start + ease, t) - smooth(end - ease, end, t);
    return { stride: (length * u * TAU) / period, period, walk };
  }
  move.entry = bearing(0);
  move.exit = bearing(1);
  return move;
}

function flock(yard, m) {
  const herder = person(yard, {
    name: 'Shepherdess',
    hat: 'bow',
    coat: 0x357261,
    apron: true,
    trim: 0xffd385,
    scale: 0.974
  });
  herder.root.position.set(-3.834, 0, 4.264);
  const crook = group(herder.root, [-0.31, 0, 0.224]);
  bar(crook, m.oak, [0, 0, 0], [0, 1.677, 0], 0.025, 0.021, 9);
  tube(
    crook,
    m.oak,
    [
      [0, 1.67, 0],
      [0, 1.78, 0],
      [-0.061, 1.848, 0],
      [-0.161, 1.842, 0],
      [-0.211, 1.769, 0],
      [-0.213, 1.707, 0]
    ],
    0.025,
    false,
    16,
    8
  );
  for (const y of [1.035, 1.063, 1.092]) disk(crook, m.twine, [0, y, 0], 0.031, 0.02, null, 0.031, 10);
  const dog = animal(yard, 'dog'),
    lamb = animal(yard, 'lamb'),
    mother = animal(yard, 'ewe');
  const grazers = [
    [2.77, 7.94, 1.69],
    [5.87, 6.088, -1.286],
    [0.551, 8.671, -0.435],
    [-6.33, 8.08, 0.32]
  ].map(([x, z, a]) => {
    const sheep = animal(yard, 'ewe');
    sheep.root.position.set(x, 0, z);
    sheep.root.rotation.y = a;
    return sheep;
  });
  const wayHome = walk(
    [
      [-8.26, -1.39],
      [-6.866, -0.364],
      [-4.01, 1.6],
      [-2.568, 3.11],
      [-2.344, 4.865],
      [-2.515, 6.412]
    ],
    60.86,
    68.79,
    0.941
  );
  // The dog waits for the child's hand under the porch light. Each turn ends on the next path.
  const wait = -0.653;
  const run = walk(
    [
      [-0.549, -0.799],
      [2.167, -0.184],
      [5.047, 2.009],
      [3.892, 3.404],
      [0.656, 2.321],
      [-3.13, 3.182]
    ],
    365.72,
    378.61,
    1.255,
    [383, 386, wait]
  );
  const returnToBox = walk(
    [
      [1.804, -2.974],
      [1.38, -2.241],
      [0.379, -1.842],
      [-0.461, -1.538],
      [-0.549, -0.799]
    ],
    326.1,
    334.15,
    1.077,
    [334.15, 336.09, run.entry]
  );
  const heel = walk(
    [
      [-0.549, -0.799],
      [-0.475, -1.646],
      [0.337, -2.263],
      [1.06, -2.586],
      [1.804, -2.974]
    ],
    245.46,
    249.833,
    1.101,
    [322, 325.7, returnToBox.entry]
  );
  const greet = walk(
    [
      [2.13, -2.733],
      [0.477, -3.116],
      [-1.481, -2.817],
      [-1.798, -0.682],
      [-0.549, -0.799]
    ],
    150.934,
    157.794,
    1.101,
    [242, 244.5, heel.entry]
  );
  const back = walk(
    [
      [-1.913, 5.619],
      [-2.462, 4.522],
      [-1.418, 1.084],
      [2.198, -0.188],
      [2.13, -2.733]
    ],
    77,
    87,
    1.172,
    [98.3, 101.4, greet.entry]
  );
  const alongside = walk(
    [
      [-9.18, -2.023],
      [-7.069, -0.287],
      [-4.056, 0.657],
      [-2.731, 2.091],
      [-1.917, 3.681],
      [-1.913, 5.619]
    ],
    61.45,
    69.92,
    1.294,
    [70.88, 73.8, back.entry]
  );
  const fetch = walk(
    [
      [-3.13, 3.182],
      [-4.74, 2.476],
      [-7.351, 2.11],
      [-9.525, 1.16],
      [-9.833, -1.819],
      [-9.18, -2.023]
    ],
    50.51,
    57.94,
    1.22,
    [57.94, 59.56, alongside.entry]
  );
  mother.root.position.set(-2.492, 0, 7.553);
  mother.root.rotation.y = PI;
  function update(t, time, gate) {
    const raised = smooth(47, 50, t) - smooth(80, 84, t) + smooth(419, 422, t) - smooth(442, 445, t);
    gate.rotation.y = 1.689 * raised;
    const point =
      smooth(48.28, 49.94, t) - smooth(51.5, 53.35, t) + smooth(67.61, 69.72, t) - smooth(74, 76, t);
    const latch = smooth(45.06, 46.84, t) - smooth(47.06, 47.77, t);
    herder.root.rotation.y =
      2.16 -
      1.947 * (smooth(44.6, 46.71, t) - smooth(47.2, 49.79, t)) +
      1.43 * (smooth(49.91, 53.61, t) - smooth(63.53, 68.4, t));
    const arm = V(0.338, 0.116 + 0.503 * point, 0.197 + 0.239 * point);
    if (latch) {
      const knob = V(-2.304, 0.935, -0.097).applyQuaternion(gate.quaternion).add(gate.position);
      knob
        .sub(herder.root.position)
        .applyQuaternion(herder.root.quaternion.clone().invert())
        .divideScalar(herder.root.scale.x);
      arm.lerp(knob.sub(V(0, 0.85, 0)), latch);
    }
    herder.pose(time, {
      left: [-0.303, 0.23, 0.234],
      right: arm.toArray(),
      nod: 0.127 + 0.217 * point + 0.316 * latch,
      turn: 0.327 * sin(time * 0.71)
    });
    const lost = t > 410 ? 60.86 + (438 - t) * 0.681 : t;
    const stride = wayHome(lamb.root, lost);
    const nuzzle = smooth(68.51, 69.931, lost) - smooth(72, 73.48, lost);
    lamb.root.rotation.y -= 1.622 * (smooth(53.616, 57.859, t) - smooth(59.487, 61.168, t));
    lamb.pose(time, {
      ...stride,
      nod: 1.234 * (1 - smooth(53.71, 56.45, lost)) + 0.182 * sin(4 * time) - 0.256 * nuzzle,
      turn: -0.816 * (smooth(55, 58.4, lost) - smooth(59.15, 61.885, lost)) - 0.11 * stride.walk,
      hop:
        0.19 * Math.sin(smooth(64.42, 65.312, lost) * PI) ** 2 +
        0.052 * stride.walk * Math.abs(cos(stride.stride))
    });
    if (t > 422 && t < 442) lamb.root.rotation.y += PI * (smooth(422, 426, t) - smooth(438, 442, t));
    mother.pose(time, {
      nod: 1.281 - 0.879 * (smooth(44.37, 47.4, t) - smooth(73.77, 76.8, t)) + 0.076 * cos(time * 2.32),
      turn: 0.235 * sin(time * 1.37)
    });
    grazers.forEach((g, i) =>
      g.pose(time + 3 * i, {
        nod: 0.23 + 1.036 * smooth(-0.516, 0.328, sin(time * 0.837 + i * 3.71)),
        turn: 0.26 * cos(time * 0.572 + i)
      })
    );
    const guide =
      t < 60
        ? fetch
        : t < 74
          ? alongside
          : t < 120
            ? back
            : t < 245
              ? greet
              : t < 326
                ? heel
                : t < 340
                  ? returnToBox
                  : run;
    const gait = guide(dog.root, t);
    if (t < 50.51) dog.root.rotation.y += (wait - fetch.entry) * (1 - smooth(48.81, 50.51, t));
    const together = smooth(248.3, 250.12, t) - smooth(255, 259, t);
    dog.pose(time, {
      ...gait,
      turn: 0.238 * sin(1.74 * time) * (1 - together),
      wag: 0.18 + 0.573 * Math.abs(sin(0.742 * time)) + 0.249 * together,
      crouch: 0.544 * (smooth(56, 58, t) - smooth(59.85, 61.623, t)),
      nod:
        0.125 +
        0.194 * sin(1.457 * time) -
        0.36 * together -
        0.501 * (smooth(148, 151, t) - smooth(155, 157, t))
    });
  }
  return { dog, lamb, update };
}

export function farm(root, m, mail) {
  const yard = group(root, pasture),
    { gate, peg } = homestead(yard, m);
  const herd = flock(yard, m);
  const child = person(yard, {
    name: 'Keeper of the star',
    hat: 'wool',
    coat: 0xd64722,
    trim: 0xffc749,
    braid: true,
    child: true
  });
  const porch = V(2.561, 0, -3.29);
  const hurry = walk(
    [
      [porch.x, porch.z],
      [1.285, -2.701],
      [0.814, -2.058],
      [0.662, -1.45]
    ],
    151.5,
    158.348,
    0.889
  );
  const lamp = lantern(yard, m),
    wind = kite(yard, m);
  const fly = walk(
    [
      [0.872, -1.45],
      [1.992, -0.141],
      [3.765, 1.097],
      [2.841, 2.38],
      [0.213, 2.33],
      [-1.761, 1.025],
      [-4.158, 0.469]
    ],
    351.7,
    364.81,
    0.94
  );
  const retrieve = walk(
    [
      [-4.158, 0.469],
      [-0.263, 1.46],
      [1.91, 0.54],
      [2.72, -0.848],
      [porch.x, porch.z]
    ],
    412.7,
    427.64,
    0.871,
    [428, 431.71, hurry.entry]
  );
  const lit = new T.PointLight(0xff9a32, 0, 3.8, 1.91);
  yard.add(lit);
  function update(t, time, color) {
    herd.update(t, time, gate);
    const unbox = smooth(157.8, 160.3, t) - smooth(162.94, 165.73, t);
    const lift = smooth(162.64, 165.688, t);
    const home = smooth(191, 192.34, t);
    const approach = t > 304 ? t - 181.131 : t > 180 ? 158.348 - (t - 180) * 0.669 : t;
    const motion = hurry(child.root, approach);
    if (t > 180 && t <= 304) motion.stride *= -1;
    child.root.position.x += 0.21 * smooth(155, 158, approach);
    child.root.rotation.y +=
      -0.301 * smooth(154.7, 158.18, approach) + PI * (smooth(177.3, 180, t) - smooth(190.5, 193.33, t));
    const waiting = smooth(143, 150, t) - smooth(193, 199, t);
    const holding = smooth(159, 161, t) - home;
    const stroke = smooth(249.37, 250.72, t) - smooth(254.13, 255.8, t);
    const pet = smooth(245.2, 249.35, t) - smooth(256.7, 260.5, t);
    const left = V(-0.266, 0.138 + 0.774 * holding * lift, 0.14 + 0.287 * holding);
    if (stroke) {
      const ear = herd.dog.head.localToWorld(V(0, 0.08, 0.032 + 0.063 * sin(3.57 * time)));
      const reach = child.root.worldToLocal(ear).sub(V(0, 0.85, 0));
      left.lerp(reach, stroke);
    }
    child.pose(time, {
      ...motion,
      turn: -0.187 + 0.13 * sin(time),
      nod:
        waiting * (-0.53 + 0.99 * smooth(153, 156.47, t) - 0.31 * lift + 0.079 * cos(0.993 * time)) +
        0.583 * pet,
      lean: 0.311 * unbox,
      crouch: unbox,
      pet: stroke,
      reach: Math.max(unbox, holding, pet),
      left: left.toArray(),
      right: [0.229, 0.156 + 0.153 * holding * lift, 0.138 + 0.474 * holding - 0.206 * lift]
    });
    const p = mail.stop.clone().sub(yard.position);
    const palm = child.hands[0].getWorldPosition(V(0, 0, 0)).sub(yard.position);
    lamp.root.position.copy(p).y += 0.223;
    lamp.root.position.lerp(palm.add(V(0, -0.318, 0)), lift).lerp(peg, home);
    lamp.root.rotation.set(0, 0.27 - 0.18 * home, 0.084 * Math.sin(t * 2));
    if (t > 319) {
      const unfold = smooth(337.61, 340.1, t) - smooth(343.6, 346.7, t);
      const up = smooth(342.7, 350.749, t) - smooth(410.841, 426.845, t);
      let steps = motion;
      if (t < 351.7) child.root.rotation.y += (fly.entry - hurry.exit + 0.301) * smooth(348.6, 351.66, t);
      else {
        steps = t < 407 ? fly(child.root, t) : retrieve(child.root, t);
        if (t < 407)
          child.root.rotation.y +=
            (retrieve.entry - TAU - fly.exit) * 0.5 * (smooth(363.02, 367.017, t) + smooth(404, 406.99, t));
      }
      child.pose(time, {
        ...steps,
        reach: Math.max(unfold, up),
        crouch: unfold,
        lean: 0.34 * unfold,
        turn: -0.187 + 0.13 * sin(time),
        nod: -0.597 * up + 0.307 * unfold,
        left: [-0.227, 0.169 + 0.643 * up, 0.203 + 0.295 * up],
        right: [0.253, 0.213 * up, 0.147 + 0.244 * up]
      });
    }
    wind.update(t, child, color);
    lamp.root.visible = t > 160.54 && t < 343.77;
    const on = (smooth(160.63, 163.91, t) - smooth(330, 343, t)) * (0.944 + 0.056 * sin(t * 3));
    lamp.turn(on);
    lit.position.copy(lamp.root.position).z += 0.089;
    lit.intensity = on * (0.822 + pet * 2.345);
  }
  return { yard, ...herd, child, lamp, wind, update };
}
