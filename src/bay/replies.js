import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  tube,
  oval,
  disk,
  ring,
  surface,
  paint,
  V,
  HALF_PI as H,
  TAU,
  assemble
} from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { person } from './figures.js';
import { animal } from './animals.js';
import { lantern } from './lantern.js';
import { pierFlyby } from './map.js';

const { sin, cos, PI } = Math;
const sides = [-1, 1];
const up = V(0, 1, 0);

export function stretch(rod, from, to) {
  rod.position.copy(from).lerp(to, 0.5);
  const delta = to.clone().sub(from);
  rod.scale.y = delta.length();
  rod.quaternion.setFromUnitVectors(up, delta.normalize());
}

function paper(parent, stock, trim) {
  const vessel = group(parent),
    fold = group(vessel);
  // Fold a single sheet into a diamond, then open the two pockets along its keel.
  for (const s of sides) {
    const ridge = [s * 0.629, 0.306, 0];
    bar(fold, trim, [s * 0.366, -0.043, 0], ridge, 0.014, 0.017, 5);
    for (const n of sides) {
      surface(fold, stock, 4, 2, (u, v) => {
        const x = u * (0.361 + v * 0.268);
        return [s * x, -0.05 + (0.226 + 0.13 * u) * v, n * (1 - u) * (0.151 + 0.126 * v)];
      });
      bar(fold, trim, [0, 0.177, n * 0.278], ridge, 0.014, 0.017, 5);
      surface(fold, stock, 2, 2, (u, v) => [s * u * 0.264 * (1 - v), 0.038 + 0.445 * v, n * 0.134 * (1 - v)]);
    }
  }
  assemble(fold, 'Folded paper hull', false);
  return vessel;
}

function ways(root, m) {
  const wood = group(root);
  for (const z of [-0.21, 0, 0.21]) {
    bar(wood, m.pine, [-64.732, 1.122, 83.206 + z], [-67.751, -0.166, 83.206 + z], 0.052, 0.051, 7);
    if (z) bar(wood, m.brass, [-64.742, 1.213, 83.206 + z], [-67.76, -0.069, 83.206 + z], 0.021, 0.02, 6);
  }
  for (const x of [-64.858, -66.38]) {
    const h = x < -66 ? 0.411 : 1.074;
    for (const z of [-0.178, 0.178])
      disk(wood, m.oak, [x, h - 0.661, 83.206 + z], 0.063, 1.309, null, 0.084, 8);
  }
  const pier = group(wood, [-99.312, 0.562, 40.31]);
  for (let i = 0; i < 32; i++) {
    block(pier, i % 5 ? m.oak : m.pine, [0, -0.076, (i - 15.5) * 0.251], [3.928, 0.152, 0.246]);
  }
  for (const x of [-1.76, 1.76]) {
    block(pier, m.dark, [x, -0.266, 0], [0.178, 0.217, 7.867]);
    for (const z of [-3.69, -1.617, 0.474, 2.52, 3.719]) {
      disk(pier, m.oak, [x, -0.184, z], 0.086, 1.849, null, 0.119, 11);
      disk(pier, m.brass, [x, 0.736, z], 0.091, 0.052, null, 0.095, 9);
      for (let j = 0; j < 3; j++) ring(pier, m.twine, [x, 0.38 + j * 0.041, z], 0.097, 0.027, [H, 0, 0], 12);
    }
    tube(
      pier,
      m.twine,
      [
        [-3.69, 0.418],
        [-2.629, 0.257],
        [-1.617, 0.418],
        [-0.65, 0.296],
        [0.474, 0.416],
        [1.408, 0.254],
        [2.52, 0.438],
        [3.03, 0.368],
        [3.719, 0.411]
      ].map(([z, y]) => [x, y, z]),
      0.027,
      false,
      36,
      6
    );
  }
  for (let i = 0; i < 10; i++)
    block(pier, m.oak, [0, 0.093 + 0.331 * i, -4.21 - 0.247 * i], [1.766, 0.195, 0.386]);
  const bucket = group(pier, [0.546, 0, 2.265]);
  disk(bucket, m.paint, [0, 0.177, 0], 0.204, 0.354, null, 0.161, 14);
  disk(bucket, m.charcoal, [0, 0.356, 0], 0.196, 0.006, null, 0.162, 14);
  ring(bucket, m.brass, [0, 0.35, 0], 0.208, 0.013, [H, 0, 0], 18);
  ring(bucket, m.iron, [0, 0.276, 0], 0.21, 0.012, null, 15);
  for (let i = 0; i < 5; i++)
    ring(pier, m.twine, [-0.975, 0.034 + i * 0.033, 2.111], 0.239 + i * 0.013, 0.023, [H, 0, 0], 17);
  assemble(wood, 'Slipway and landing under the light');
}

function signal(root, m, map) {
  const keeper = person(root, {
    name: 'Lighthouse keeper',
    hat: 'guard',
    coat: 0x206956,
    trim: 0xf4ca75,
    legs: 0x222e43,
    hair: 0xe4d6b7,
    beard: true,
    scale: 1.037
  });
  const base = V(-99, map.height(-99, 26) - 0.55, 26);
  keeper.root.position.copy(base).add(V(2.36, 14.261, 0.582));
  keeper.root.rotation.y = 1.154;
  const lamp = lantern(root, m);
  const eye = keeper.root.position.clone().add(V(0, 1.221, 0));
  return {
    eye,
    keeper,
    lamp,
    update(t, time) {
      keeper.root.position.copy(base).add(V(2.36, 14.261, 0.582));
      keeper.root.rotation.y = 1.154;
      const greet =
        smooth(172.77, 176.8, t) - smooth(184, 189, t) + smooth(295, 298, t) - smooth(304, 309, t);
      const lift = smooth(173.13, 176.47, t) - smooth(196.54, 201, t);
      keeper.pose(time, {
        wave: greet,
        turn: -0.17 + 0.197 * sin(1.38 * time),
        nod: 0.116,
        left: [-0.337 - 0.081 * lift, 0.164 + 0.772 * lift, 0.369 + 0.088 * lift]
      });
      keeper.hands[0].getWorldPosition(lamp.root.position);
      lamp.root.position.y -= 0.318;
      lamp.root.rotation.set(0, 1.278, 0.113 * sin(time * 1.584));
      lamp.turn((smooth(175.2, 176.86, t) - smooth(216, 223, t)) * (0.91 - 0.088 * cos(2 * t)));
    }
  };
}

function wharf(root, m) {
  const angler = person(root, {
    name: 'Grandfather',
    hat: 'straw',
    coat: 0x816340,
    trim: 0x3c8782,
    beard: true,
    hair: 0xdbccae
  });
  const child = person(root, {
    name: 'Little sailor',
    hat: 'rain',
    coat: 0xffaf2c,
    trim: 0xad2921,
    child: true,
    skin: 0xb8764e
  });
  angler.root.position.set(-99.97, 0.574, 43.866);
  angler.root.rotation.y = 0.238;
  child.root.position.set(-98.564, 0.574, 43.893);
  child.root.rotation.y = -0.428;
  const pole = group(root);
  const walnut = disk(pole, m.oak, [0, 0, 0], 0.016, 1, null, 0.032, 10);
  const line = disk(pole, m.canvas, [0, 0, 0], 0.0053, 1, null, 0.0053, 6);
  const float = group(root);
  oval(float, m.poppy, [0, 0.007, 0], [0.037, 0.076, 0.037], null, 9);
  oval(float, m.ivory, [0, -0.041, 0], [0.034, 0.046, 0.034], null, 9);
  const eye = V(-99.194, 1.421, 44.124);
  return {
    angler,
    child,
    eye,
    update(t, time, packet, star, reply) {
      const reel = smooth(282.19, 290.1, t);
      const offer = smooth(289.71, 294.86, t);
      const release = smooth(293.69, 296.24, t);
      const sky = reply * (smooth(303.13, 306.14, t) - smooth(315.16, 320, t));
      const show = smooth(294.847, 298.927, t) - smooth(314.77, 318.7, t);
      child.root.rotation.y = -0.428 - 1.865 * sky;
      const present = smooth(290.3, 294.67, t) - smooth(319.518, 324, t);
      const salute = smooth(296, 298, t) - smooth(307.98, 310.88, t);
      const draw = reel - smooth(310, 314, t);
      angler.pose(time, {
        nod: 0.19 + 0.118 * sin(1.313 * time),
        turn: 0.361 * present,
        lean: 0.221 * (1 - draw),
        right: [0.228 + 0.116 * draw, 0.168 + 0.381 * draw, 0.516 - 0.142 * draw],
        left: [-0.122, 0.161 + 0.189 * draw, 0.382 + 0.036 * draw]
      });
      child.pose(time, {
        turn: -0.245 + 0.192 * sin(time),
        nod: 0.231 - 0.3 * show - 0.483 * sky,
        wave: salute,
        left: [-0.286 - 0.065 * present, 0.142 + 0.355 * present + 0.433 * show, 0.178 + 0.321 * present]
      });
      const hand = angler.hands[1].getWorldPosition(V(0, 0, 0));
      const palm = child.hands[0].getWorldPosition(V(0, 0, 0));
      const tip = hand.clone().add(V(0.596 + 0.317 * present, 0.366 + 1.085 * draw, 1.586 - 1.189 * draw));
      stretch(walnut, hand.clone().lerp(tip, -0.165), tip);
      const rest = V(-99.142, 0.092, 45.947);
      const catchPoint = packet.position.clone().add(V(0, 0.698, 0));
      const transfer = palm.clone().add(V(0, -0.021, 0));
      const hook = rest.clone().lerp(catchPoint, smooth(279.37, 282.125, t));
      hook.lerp(V(-99.254, 1.752, 45.08), reel).lerp(transfer, offer);
      const coil = tip.clone().add(V(0.018, -0.376, 0));
      const loose = hook
        .clone()
        .lerp(coil, release)
        .lerp(rest, smooth(310.45, 315.06, t));
      float.position.copy(loose);
      stretch(line, tip, loose);
      star.root.position.copy(t < 282.19 ? catchPoint : hook).y -= 0.241;
      star.root.rotation.y = 0.911 + 0.262 * cos(t * 0.64) - 0.649 * offer + 0.539 * sky;
      star.root.rotation.z = 0.069 * cos(t * 1.224);
    }
  };
}

function airPost(root, m, balloon) {
  const pilot = person(balloon, {
    name: 'Aeronaut',
    hat: 'guard',
    coat: 0x36675f,
    skin: 0xb27550,
    scale: 0.935
  });
  pilot.root.position.set(-0.347, 0.154, 0.041);
  const lamp = lantern(balloon, m);
  const deck = group(root, [-224, 10.12, 46]);
  const attendant = person(deck, {
    name: 'Ground crew',
    hat: 'wool',
    trim: 0xf6b541,
    coat: 0x214465,
    scale: 0.992,
    beard: true
  });
  attendant.root.position.set(2.899, 0, -1.444);
  const pole = group(deck, [3.104, 0, -2.682]);
  disk(pole, m.iron, [0, 1.76, 0], 0.035, 3.54, null, 0.056, 10);
  for (const y of [0.122, 0.373, 2.994, 3.38]) disk(pole, m.brass, [0, y, 0], 0.081, 0.087, null, 0.083, 10);
  const cloth = group(pole, [0, 3.37, 0]);
  for (let i = 0; i < 6; i++) {
    const radius = 0.242 - 0.026 * i;
    disk(
      cloth,
      i % 2 ? m.ivory : m.poppy,
      [0.635 + i * 0.267, -0.044 * i, 0],
      radius,
      0.284,
      [0, 0, H - 0.166],
      radius - 0.026,
      12
    );
  }
  for (const s of sides) bar(cloth, m.twine, [0, 0, 0], [0.496, 0.237 * s, 0], 0.012);
  ring(cloth, m.brass, [0.503, 0, 0], 0.237, 0.016, [0, H, 0], 18);
  assemble(cloth, 'Windsock', false);
  function update(time, t, reply) {
    cloth.rotation.set(
      0.078 * sin(time * 1.11),
      -0.514 + 0.632 * sin(0.394 * time),
      0.107 * sin(1.47 * time) - 0.171
    );
    const near = 1 - smooth(5.33, 26, deck.position.distanceTo(balloon.position));
    const direction = deck.worldToLocal(balloon.position.clone()).sub(attendant.root.position);
    attendant.root.rotation.y = -1.477 + near * (Math.atan2(direction.x, direction.z) + 1.477);
    attendant.pose(time, { turn: 0.261 * sin(0.77 * time), nod: -0.53 + 0.47 * near, wave: near });
    const see = reply * (smooth(303.54, 307.49, t) - smooth(323.94, 329.35, t));
    const lift = reply * (smooth(315.33, 319.14, t) - smooth(323.97, 327.899, t));
    const blink = reply * (smooth(317.27, 319.46, t) - smooth(328.7, 337.34, t));
    pilot.root.rotation.y = -1.428 + 1.634 * near;
    pilot.pose(time, {
      wave: Math.max(near, see),
      turn: 0.059 + 0.16 * sin(0.67 * time),
      nod: 0.029 + 0.084 * see + 0.168 * near,
      left: [-0.347 - 0.068 * lift, 0.619 + 0.331 * lift, 0.513 - 0.045 * lift]
    });
    pilot.hands[0].getWorldPosition(lamp.root.position);
    balloon.worldToLocal(lamp.root.position);
    lamp.root.position.y -= 0.318;
    lamp.root.rotation.set(0, -1.397, 0.137 * sin(time * 1.816));
    lamp.turn(blink * (0.947 + 0.052 * sin(3.21 * time)));
  }
  return { update, attendant };
}

export function replies(root, m, map, balloon) {
  ways(root, m);
  const gallery = signal(root, m, map),
    watch = wharf(root, m),
    air = airPost(root, m, balloon);
  const cat = animal(root, 'cat');
  const lamp = lantern(root, m);
  lamp.root.scale.setScalar(0.823);
  const paperLight = paint(0xffe6aa, 0.96, 0, { emissive: 0xff8f22, side: T.DoubleSide });
  const seal = paint(0xab2513, 0.48);
  const fleet = Array.from({ length: 7 }, (_, i) => {
    const ship = paper(root, paperLight, seal);
    if (i) {
      const size = 0.382 + 0.061 * (i % 4);
      ship.scale.setScalar(size);
      const small = lantern(ship, m);
      small.root.scale.setScalar(0.737);
      small.root.position.y = 0.457;
      return { ship, small };
    }
    return { ship };
  });
  const lead = fleet[0].ship;
  const passage = new T.CatmullRomCurve3(
    [
      [-67.497, 83.206],
      [-75.231, 82.431],
      [-82.875, 77.117],
      [-94.21, 64.14],
      [-99.179, 54.39],
      [-99.142, 45.947]
    ].map(([x, z]) => V(x, 0.051, z))
  );
  const bounce = new T.PointLight(0xffae51, 0, 3.939, 1.93);
  root.add(bounce);
  function update(t, time, color) {
    seal.color.set(color);
    gallery.update(t, time);
    const reply = t > 300 && t < 338 && pierFlyby(map, time - t) ? 1 : 0;
    air.update(time, t, reply);
    const glow = smooth(184.26, 186.593, t) - smooth(315.15, 322.54, t);
    const launch = smooth(187.57, 191.149, t);
    const journey = smooth(187.58, 282.29, t);
    const night = glow * (0.921 + 0.079 * sin(1.483 * t));
    const arrive = smooth(201, 248, t);
    paperLight.emissiveIntensity = 0.1 + night * 0.97;
    for (const [i, { ship, small }] of fleet.entries()) {
      const travel = T.MathUtils.clamp(journey - (i % 3) * 0.033 * smooth(191, 239, t), 0, 1);
      const p = passage.getPointAt(travel),
        f = passage.getTangentAt(travel);
      const d = (i % 2 ? 1 : -1) * Math.ceil(i * 0.5);
      const sway = sin(i * 4.111 + t * 0.745);
      p.x += d * -f.z * (0.846 + 0.23 * arrive);
      p.z += d * f.x * (0.846 + 0.23 * arrive);
      p.y += 0.041 * sway;
      if (i) {
        p.x -= 1.5 + 0.25 * i - 3.414 * arrive;
        p.z += 0.771 * cos(i * 3.61) + 0.31 * i;
        small.turn(night);
        small.root.rotation.y = PI / 2 - 0.281 * i;
      } else p.lerp(V(-64.841, 1.174, 83.206), 1 - launch);
      ship.position.copy(p);
      ship.rotation.set(
        0.048 * sway,
        -Math.atan2(f.z, f.x),
        -0.407 * (1 - launch) + 0.064 * launch * cos(t * 1.581 + 3.066 * i),
        'YXZ'
      );
      ship.visible = t > (i ? 172 : 153) && t < 324;
    }
    const out = smooth(175, 186, t),
      back = smooth(204, 214, t);
    const catWalk = out - back;
    cat.root.position.set(-62.81 - 1.871 * catWalk, 0.786, 82.058 + 0.477 * catWalk);
    cat.root.rotation.y =
      -1.321 + PI * (smooth(200.4, 204, t) - smooth(215, 218.6, t)) + 0.064 * sin(0.863 * time);
    cat.pose(time, {
      walk: smooth(0, 0.031, catWalk) * (1 - smooth(0.969, 1, catWalk)),
      stride: (out + back) * TAU * 3.5,
      period: 0.552,
      turn: 0.334 * sin(0.975 * time),
      nod: 0.19 + 0.272 * (launch - smooth(199, 203, t)),
      wag: 0.299
    });
    watch.update(t, time, lead, lamp, reply);
    lamp.root.visible = t > 153 && t < 324;
    lamp.turn(night);
    const light = gallery.lamp.root.position;
    bounce.position.copy(light).lerp(lamp.root.position, smooth(182, 184.18, t));
    bounce.position.y += 0.074;
    bounce.intensity = 0.816 * (smooth(174, 176, t) - smooth(315, 320, t));
  }
  return { lead, watch, lamp, gallery, air, bounce, update };
}
