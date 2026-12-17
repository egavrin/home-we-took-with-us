import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  disk,
  bar,
  tube,
  oval,
  ring,
  surface,
  assemble,
  paint,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { DAY, MORNING } from './map.js';
import { bun, shade } from './cafe.js';
import { person } from './figures.js';
import { animal } from './animals.js';

const { sin, cos, PI } = Math;
const sides = [-1, 1];

function hamper(root, m, maps) {
  const basket = group(root),
    wood = group(basket);
  const willow = paint(0xce853d, 0.81, 0, { map: maps.oak, bumpMap: maps.powder, bumpScale: 0.0015 });
  const band = paint(0xb64329, 0.86, 0, { map: maps.check, side: T.DoubleSide });
  const rim = (a, v, dr = 0) => [
    (0.168 + 0.039 * v + dr) * sin(a),
    0.02 + 0.144 * v,
    (0.127 + 0.02 * v + dr) * cos(a)
  ];
  const around = (n, f) => Array.from({ length: n }, (_, i) => f((i * TAU) / n));
  oval(wood, m.leather, [0, 0.02, 0], [0.177, 0.019, 0.132], null, 18);
  for (const a of around(28, (a) => a)) bar(wood, willow, rim(a, -0.045), rim(a, 1.04), 0.0063, 0.006, 5);
  for (let i = 0; i <= 11; i++) {
    const v = i / 11;
    tube(
      wood,
      i === 11 || i === 0 ? m.leather : willow,
      around(56, (a) => rim(a, v, 0.0047 * cos(a * 14 + i * PI))),
      i % 11 ? 0.0067 : 0.0094,
      true,
      62,
      5
    );
  }
  // The checked wrapper folds over one lip of the willow basket.
  surface(wood, band, 24, 16, (u, v) => {
    const a = (u - 0.5) * 2.12,
      f = smooth(0.03, 0.54, v);
    const [x, , z] = rim(a, 1, -0.102 + 0.123 * f);
    return [
      x,
      0.078 + 0.099 * f - 0.114 * smooth(0.58, 1, v) + 0.008 * sin(19 * u + v),
      z + 0.009 * sin(u * 37),
      u,
      v
    ];
  });
  for (const s of sides) {
    const loop = [];
    for (let i = 0; i <= 20; i++)
      loop.push([0.181 * s, 0.154 + 0.069 * sin((i * PI) / 20), 0.086 * cos((PI * i) / 20)]);
    tube(wood, m.brown, loop, 0.01, false, 22, 6);
  }
  assemble(wood, 'Willow and the checked towel', false);
  const rolls = group(basket);
  block(rolls, m.fabric, [0, 0, 0], [0.332, 0.014, 0.243], 0.006);
  for (const z of [-0.119, 0.119]) bar(rolls, m.leather, [-0.157, 0.013, z], [0.157, 0.013, z], 0.007);
  for (const s of sides)
    for (const d of sides) {
      const roll = bun(rolls, m, 0.079 * s, 0.008, 0.057 * d);
      roll.rotation.y = -0.12 * s * d;
      roll.scale.setScalar(0.896);
    }
  const top = bun(basket, m, 0.012, 0.162, -0.012);
  assemble(top, 'The last apple bun', false);
  assemble(rolls, 'Four rolls to share', false);
  return { basket, rolls, top };
}

function cycle(root, m) {
  const bicycle = group(root),
    frame = group(bicycle),
    wheels = [];
  const tyre = paint(0x302b29, 0.76);
  for (const z of [-0.503, 0.547]) {
    const wheel = group(bicycle, [0, 0.331, z]);
    ring(wheel, tyre, [0, 0, 0], 0.306, 0.024, [0, H, 0], 36);
    ring(wheel, m.cream, [0, 0, 0], 0.297, 0.012, [0, H, 0], 36);
    ring(wheel, m.brass, [0, 0, 0], 0.281, 0.008, [0, H, 0], 28);
    disk(wheel, m.dark, [0, 0, 0], 0.036, 0.138, [0, 0, H], 0.036, 12);
    for (let j = 0; j < 20; j++) {
      const a = (j * TAU) / 20;
      bar(
        wheel,
        m.brass,
        [j % 2 ? 0.054 : -0.054, 0.02 * sin(a), 0.02 * cos(a)],
        [0, 0.285 * sin(a + 0.264), 0.285 * cos(a + 0.264)],
        0.0024,
        0.002,
        4
      );
    }
    wheels.push(assemble(wheel, 'Spoked wheel', false));
    for (const s of sides) {
      const hub = [s * 0.064, 0.331, z];
      bar(frame, m.teal, hub, [0, z < 0 ? 0.802 : 0.827, z < 0 ? -0.169 : 0.36], 0.014);
      if (z < 0) bar(frame, m.teal, hub, [s * 0.04, 0.296, 0], 0.017);
      else bar(frame, m.teal, hub, [s * 0.113, 0.869, 0.603], 0.01);
    }
    tube(
      frame,
      m.teal,
      Array.from({ length: 18 }, (_, i) => [
        0,
        0.331 + 0.367 * cos((i - 8) * 0.16),
        z + 0.367 * sin((i - 8) * 0.16)
      ]),
      0.031,
      false,
      24,
      6
    );
  }
  const post = [0, 0.832, -0.164];
  for (const high of [0.693, 0.824])
    bar(frame, m.teal, [0, high, 0.369], [0, high === 0.824 ? 0.461 : 0.291, 0], 0.023);
  bar(frame, m.teal, [0, 0.298, 0], post, 0.024);
  bar(frame, m.teal, [0, 0.318, 0], [0, 0.446, 0.013], 0.024);
  bar(frame, m.brass, [0, 0.757, 0.399], [0, 1.099, 0.304], 0.017);
  tube(
    frame,
    m.brass,
    [
      [-0.238, 1.042, 0.174],
      [-0.194, 1.086, 0.329],
      [0, 1.099, 0.305],
      [0.194, 1.086, 0.329],
      [0.238, 1.042, 0.174]
    ],
    0.016
  );
  for (const s of sides) {
    bar(frame, m.leather, [s * 0.212, 1.067, 0.229], [s * 0.243, 1.041, 0.146], 0.022);
    bar(frame, m.dark, [0.086, 0.301 + 0.087 * s, 0], [0.086, 0.332 + 0.046 * s, -0.502], 0.0048);
  }
  disk(frame, m.brass, [0, 0.31, 0], 0.091, 0.029, [0, 0, H]);
  ring(frame, m.dark, [0.029, 0.31, 0], 0.084, 0.008, [0, H, 0]);
  oval(frame, m.leather, [0, 0.828, -0.166], [0.11, 0.041, 0.148], null, 12);
  block(frame, m.teal, [0, 0.898, 0.623], [0.353, 0.04, 0.327], 0.013);
  disk(frame, m.brass, [0, 0.776, 0.725], 0.056, 0.058, [H, 0, 0]);
  disk(frame, m.bulb, [0, 0.776, 0.76], 0.045, 0.014, [H, 0, 0]);
  assemble(frame, 'Enamel post bicycle', false);
  const pedals = sides.map((s) => {
    const pedal = group(bicycle);
    block(pedal, m.dark, [s * 0.147, 0.133, 0], [0.112, 0.028, 0.095], 0.007);
    const arm = bar(pedal, m.brass, [s * 0.1, 0, 0], [s * 0.1, 0.133, 0], 0.012);
    const shoe = V();
    return { pedal, arm, shoe };
  });
  const rider = person(bicycle, {
    name: 'Morning cyclist',
    coat: 0x125e68,
    trim: 0xf9bd45,
    hat: 'wool',
    braid: true,
    scale: 0.98,
    seated: true
  });
  rider.root.position.set(0, 0.044, -0.164);
  shade(bicycle, m, 0, 0.009, 0, 0.592, 1.984);
  const contact = pedals.map((p) => p.shoe);
  function ride(time, meters, look, arm, grip) {
    for (const rim of wheels) rim.rotation.x = meters / 0.33;
    const spin = meters / 0.837;
    for (const [i, { pedal, arm, shoe }] of pedals.entries()) {
      const a = spin + PI * i,
        y = 0.133 * cos(a),
        z = 0.133 * sin(a);
      pedal.position.set(0, 0.31 + y - 0.133, z);
      arm.position.set(sides[i] * 0.1, 0.133 - 0.5 * y, -z * 0.5);
      arm.rotation.x = a;
      shoe.set(sides[i] * 0.147, 0.325 + y, z - 0.057);
    }
    rider.pose(time, {
      nod: 0.116 + 0.17 * arm,
      lean: 0.211,
      turn: look,
      footTargets: contact,
      left: [-0.242, 0.216, 0.361],
      right: [0.242, 0.216, 0.361],
      leftContact: { weight: arm, point: grip ?? V() },
      rightContact: { weight: 1, point: V(0.23, 1.055, 0.187) }
    });
  }
  return { bicycle, ride };
}

// Distance, wheel rotation and pedal stroke all come from the same clock.
function street(points) {
  const bend = new T.CatmullRomCurve3(points.map(([x, z]) => V(x, 0.007, z)));
  const length = bend.getLength();
  return (g, t) => {
    g.position.copy(bend.getPointAt(t));
    const tangent = bend.getTangentAt(t);
    g.rotation.y = Math.atan2(tangent.x, tangent.z);
    return length * t;
  };
}

export function breakfast({ route, crew, map, events, maps }, apples) {
  const { stage, m, baker, blind, curls, pastryLight } = apples;
  const { train } = crew.subject;
  const sash = train.getObjectByName('Buffet sash');
  const garden = group(stage),
    service = group(train);
  const platform = group(stage);
  for (let i = 0; i < 45; i++) {
    const x = -4.853 + i * 0.188;
    block(platform, m.leather, [x, -0.069, 8.514], [0.185, 0.144, 1.397]);
    if (i % 4 === 0) bar(platform, m.brown, [x, -0.09, 9.12], [x, -1.22, 9.12], 0.073);
  }
  bar(platform, m.cream, [-4.92, 0.005, 9.034], [3.42, 0.005, 9.034], 0.016);
  assemble(platform, 'Bread platform');
  const { basket, rolls, top } = hamper(garden, m, maps);
  basket.name = 'Morning basket';
  const onCounter = shade(garden, m, 0.391, 1.049, 1.39, 0.659, 0.513);
  const inCar = shade(service, m, 0.739, 2.046, 0, 0.587, 0.627);
  const reading = new T.PointLight(0xffcf90, 0, 1.94, 1.76);
  reading.position.set(0.284, 2.916, 0.129);
  train.add(reading);
  const tray = group(service, [0.626, 2.035, 0]);
  block(tray, m.leather, [0, -0.021, 0], [0.839, 0.042, 0.767], 0.016);
  block(tray, m.cream, [0, 0.004, 0.119], [0.598, 0.009, 0.465], 0.004);
  for (const s of sides) bar(tray, m.brass, [0.193, -0.031, s * 0.28], [0.347, -0.308, s * 0.28], 0.022);
  assemble(tray, 'Serving hatch', false);
  const breakfastPlate = group(service);
  breakfastPlate.add(top, rolls);
  const carriageTurn = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -H);
  const fromStage = train.quaternion.clone();
  const clothShadow = shade(service, m, 0.428, 2.045, 0.121, 0.576, 0.546);
  const porter = person(service, {
    name: 'Breakfast conductor',
    hat: 'guard',
    coat: 0x1e5164,
    trim: 0xf6c067,
    scale: 0.845
  });
  porter.root.position.set(0.513, 1.476, -0.529);
  const child = person(service, {
    name: 'On the morning train',
    hat: 'wool',
    coat: 0xf4a344,
    scale: 0.707,
    child: true,
    seated: true
  });
  child.root.position.set(0.736, 1.302, 0.481);
  child.root.rotation.y = PI;
  const dog = animal(garden, 'dog');
  dog.root.scale.setScalar(0.765);
  dog.root.position.set(-0.42, 0.013, 3.849);
  dog.root.rotation.y = 2.465;
  const { bicycle, ride } = cycle(garden, m);
  const come = street([
    [2.6, 6.42],
    [1.477, 5.471],
    [1.862, 3.089],
    [1.721, 1.967],
    [1.01, 1.967]
  ]);
  const go = street([
    [1.01, 1.967],
    [-0.374, 1.967],
    [-1.458, 3.629],
    [-2.202, 5.468],
    [-3.61, 6.804],
    [-3.419, 8.433],
    [-1.704, 8.88],
    [-0.623, 8.88]
  ]);
  const home = street([
    [-0.623, 8.88],
    [0.686, 8.88],
    [1.648, 8.388],
    [1.673, 6.678],
    [0.918, 4.382],
    [1.374, 2.749],
    [1.262, 2.019],
    [1.01, 1.967]
  ]);
  events.tales.register(garden);
  events.tales.register(service, false);
  const p = (...v) => stage.localToWorld(V(...v));
  const aboard = (...v) => train.localToWorld(V(...v));
  const pos = (...v) => stage.worldToLocal(aboard(...v));
  const rackPoint = () => garden.worldToLocal(bicycle.localToWorld(V(0, 0.918, 0.623)));
  let t = 0;
  function update(time) {
    const day = map.day(time);
    t = route.endless ? (time % DAY) - MORNING : time;
    const available = !route.endless || (day % 4 === 3 && t >= -4 && t < 173);
    garden.visible = service.visible = available;
    const up = available ? smooth(75.31, 80.39, t) - smooth(123.25, 129, t) : 0;
    reading.intensity = 0.578 * up;
    sash.scale.y = 1 - 0.76 * up;
    sash.position.y = 2.316 + 0.438 * up;
    if (!available) {
      baker.root.position.z = 0.894;
      return;
    }
    const opened = smooth(2, 10.48, t) - smooth(144, 154, t);
    curls.visible = t > 4 && t < 153;
    pastryLight.intensity = 1.94 * opened;
    blind.rotation.x = 1.26 * (1 - opened) + 0.028 * sin(1.134 * time);
    baker.root.userData.offDuty = false;
    const meet = smooth(13, 25.9, t) - smooth(42.46, 51.58, t);
    const meters = come(bicycle, smooth(15.53, 30.29, t));
    const away = t >= 41.7 ? go(bicycle, smooth(41.7, 66.97, t)) : 0;
    const backHome = t >= 127 ? home(bicycle, smooth(127, 149, t)) : 0;
    const pick = smooth(32.4, 34.41, t),
      toCarrier = smooth(34.15, 38.52, t);
    const take = smooth(83.1, 89.41, t),
      back = smooth(115.91, 121.93, t);
    const share = take - back;
    const lift =
      smooth(82.36, 84.36, t) -
      smooth(89.02, 91.74, t) +
      smooth(113.9, 116.36, t) -
      smooth(121.43, 123.51, t);
    onCounter.visible = pick < 0.52;
    onCounter.scale.setScalar(1 - smooth(0, 0.52, pick));
    inCar.visible = share > 0.974 && lift < 0.51;
    inCar.scale.setScalar(1 - smooth(0, 0.51, lift));
    const position = basket.position.set(0.391, 1.047, 1.39).lerp(rackPoint(), toCarrier);
    position.y += 0.224 * (pick - smooth(36.53, 39.17, t));
    if (t > 81 && t < 125) position.lerp(pos(0.739, 2.047, 0), share).y += 0.337 * lift;
    // Keep the side loops on the counter's long axis while it is being loaded.
    basket.rotation.y = t < 41.7 ? 0 : bicycle.rotation.y + H;
    const serve = smooth(30, 32.33, t) - smooth(39.19, 40.86, t);
    const grip = (s) => ({ point: position.clone().add(V(s * 0.184, 0.207, 0)), weight: serve });
    baker.root.position.z = 0.923 + (0.202 + 0.103 * toCarrier) * serve;
    baker.pose(time, {
      turn: 0.246 * cos(time * 0.846) - 0.35 * meet,
      nod: 0.122 + 0.244 * serve,
      lean: 0.081 + 0.244 * serve,
      left: [-0.264, 0.191, 0.348],
      right: [0.264, 0.191, 0.348],
      leftContact: grip(-1),
      rightContact: grip(1)
    });
    const extend =
      smooth(80.31, 82.33, t) -
      smooth(85.81, 87.36, t) +
      smooth(118.19, 120.69, t) -
      smooth(123.49, 125.82, t);
    const touch = bicycle.worldToLocal(garden.localToWorld(position.clone().add(V(-0.18, 0.214, 0))));
    ride(time, meters + away + backHome, 0.751 * meet - 0.825 * up, extend, touch);
    const wag = smooth(19, 24, t) - smooth(51, 57, t);
    dog.pose(time, {
      wag: 0.93 * wag + 0.12,
      sit: 0.87 * (1 - wag),
      turn: 0.55 * cos(time * 0.318) + 0.416 * wag,
      tilt: 0.224 * sin(time * 0.8),
      nod: -0.28 * wag
    });
    const receiving =
      smooth(84.61, 85.81, t) -
      smooth(92.28, 94.08, t) +
      smooth(111.74, 113.78, t) -
      smooth(118.5, 119.98, t);
    const local = service.worldToLocal(garden.localToWorld(position.clone()));
    const handle = local.clone().add(V(0, 0.209, -0.181));
    const forward = smooth(0.91, 1.64, local.x) * receiving;
    const passTray = smooth(93.7, 95.46, t) - smooth(100.81, 102.34, t);
    const uncovered = smooth(96.61, 99.81, t);
    clothShadow.visible = uncovered > 0.993;
    const takeRoll = smooth(100.37, 102.78, t);
    // Map the basket into the moving carriage. Lift its linen insert clear of the rim
    // before setting it down on the table. The empty basket can now travel back.
    fromStage.copy(train.quaternion).invert().multiply(stage.quaternion).multiply(basket.quaternion);
    breakfastPlate.position
      .copy(local)
      .add(V(0, 0.081, 0))
      .lerp(V(0.393, 2.054, 0.121), uncovered);
    breakfastPlate.position.y += 0.223 * (smooth(95.47, 96.92, t) - smooth(99.61, 100.96, t));
    breakfastPlate.quaternion.copy(fromStage).slerp(carriageTurn, uncovered);

    const gripTray = breakfastPlate.position.clone().add(V(0.077, 0.008, -0.144));
    porter.root.position.x = 0.476 + 0.195 * receiving + 0.539 * forward;
    porter.root.position.z = -0.498 + 0.077 * receiving + 0.18 * passTray;
    porter.root.rotation.y = 0.248 + 0.763 * forward - 0.431 * passTray;
    porter.pose(time, {
      lean: 0.098 + 0.118 * receiving,
      turn: 0.217 + up * 0.48,
      nod: 0.218,
      left: [-0.18, 0.16, 0.241],
      right: [0.232, 0.101, 0.312],
      leftContact: { point: handle, weight: receiving },
      rightContact: { point: gripTray, weight: passTray },
      wave: 0.692 * (smooth(125.1, 127.6, t) - smooth(131, 135, t))
    });
    const meal = smooth(99.94, 101.45, t);
    const eat = smooth(103.21, 105.55, t) - smooth(106.59, 109.63, t);
    const bite = breakfastPlate.position
      .clone()
      .add(V(0, 0.078, 0))
      .lerp(V(0.731, 2.213 + 0.094 * eat, 0.207 + 0.111 * eat), takeRoll);
    top.position
      .copy(bite)
      .sub(breakfastPlate.position)
      .applyQuaternion(breakfastPlate.quaternion.clone().invert());
    top.scale.setScalar(0.889 - 0.255 * smooth(105.4, 106.24, t));
    const hold = (s) => ({ point: bite.clone().add(V(s * 0.055, 0.006, 0.003)), weight: meal, cup: true });
    child.pose(time, {
      turn: -0.83 * (1 - up) + 0.114 * sin(time * 1.1) - 0.451 * (meal - takeRoll),
      nod: 0.231 - 0.214 * eat,
      left: [-0.174, 0.126, 0.252],
      right: [0.174, 0.126, 0.252],
      leftContact: hold(1),
      rightContact: hold(-1)
    });
  }
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 11, time - at);
    const aim = (...v) => bicycle.localToWorld(V(...v));
    switch (shot) {
      case 'shuttersUp':
        return view(p(-5.3 + 2.7 * k, 2.329 - 0.45 * k, 6.117 - k), p(0.095, 1.338, 0.676), 40.17);
      case 'baker':
        return view(
          p(-0.889 + 0.749 * k, 1.477 + 0.159 * k, 3.425 - 0.322 * k),
          p(0.442, 1.344, 1.186),
          32.18
        );
      case 'crumble':
        return view(
          p(0.891 + 0.328 * k, 1.412 + 0.134 * k, 1.983 + 0.124 * k),
          p(0.402, 1.164, 1.451),
          36.51
        );
      case 'greeting':
        return view(p(-1.37 - 0.477 * k, 0.76 + 0.696 * k, 4.994), p(0.531, 1.041, 2.768), 40.1);
      case 'load':
        return view(p(-1.571 + 0.694 * k, 1.637 + 0.066 * k, 2.896), p(0.394, 1.334, 1.649), 36.8);
      case 'pedal': {
        // Ease the camera around the bend instead of pivoting it with the front fork.
        const { x, z } = bicycle.position;
        const arc = -0.316 + 1.432 * k;
        return view(p(x + 2.214 * sin(arc), 0.513 + 0.421 * k, z + 2.214 * cos(arc)), p(x, 0.614, z), 38.64);
      }
      case 'courtyard':
        return view(p(3.564 - 1.812 * k, 4.396 - 0.37 * k, 10.69), aim(0, 0.886, 0.33), 42.182);
      case 'arrivalBread':
        return view(p(-3.59 + 0.51 * k, 2.2 - 0.51 * k, 7.205), p(-1.752 + 1.342 * k, 1.28, 9.58), 45.97);
      case 'openSash':
        return view(p(1.761 + 0.327 * k, 1.736 - 0.391 * k, 7.434), p(-0.171, 1.363, 9.617), 38.64);
      case 'hamper':
        return view(p(0.661 - 0.31 * k, 1.739 - 0.097 * k, 8.187), p(-0.138, 1.498, 9.616), 43.72);
      case 'share':
        return view(
          aboard(-0.629 + 0.162 * k, 2.476 + 0.238 * k, 0.429 - 0.678 * k),
          aboard(0.669, 2.246, 0.038),
          43.04
        );
      case 'breakfast':
        return view(aboard(0.178 - 0.163 * k, 2.416, -0.211), aboard(0.723, 2.315, 0.396), 39.11);
      case 'returnBread':
        return view(p(-0.058 + 0.28 * k, 1.537 + 0.136 * k, 7.651), p(-0.014, 1.369, 9.52), 39.8);
      case 'basketHome':
        return view(p(0.741 + 1.549 * k, 1.36 + 0.19 * k, 7.42 - 0.43 * k), aim(0, 1.051, 0.419), 39.88);
      case 'picnic':
        return apples.frame({ shot: 'tray', at }, time, view);
    }
  }
  return { update, frame };
}
