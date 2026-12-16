import {
  group,
  block,
  bar,
  disk,
  oval,
  tube,
  paint,
  assemble,
  V,
  TAU,
  HALF_PI as H
} from '../camper/workshop.js';
import { rigPoint } from './fleet.js';
import { swan } from './animals.js';
import { stationGarden } from './seedlings.js';
import { randomStream, smooth } from '../routes.js';
import { DAY } from './map.js';
import { stitchStar } from './mending.js';
import { DoubleSide } from '../../vendor/three.module.min.js';

const { sin, cos, PI } = Math;
const both = [-1, 1];

function driftwood({ stage, skipper }, maps, m, register) {
  const desk = group(stage);
  const wood = paint(0xdb9861, 0.821, 0, { map: maps.oak, bumpMap: maps.oak, bumpScale: 0.006 });
  const branch = group(desk);
  tube(
    branch,
    wood,
    [
      [-0.989, 0.028, 0.017],
      [-0.655, 0.006, -0.079],
      [-0.114, 0.024, -0.064],
      [0.811, -0.022, 0.028],
      [0.981, 0.008, 0.034]
    ],
    0.083,
    false,
    19,
    12
  );
  for (const s of both) {
    bar(branch, m.bark, [0.747 * s, 0.004, -0.046], [0.931 * s, 0.119, -0.171], 0.053, 0.031);
    disk(branch, m.pine, [0.981 * s, 0.017, 0.024], 0.077, 0.018, [0, 0, H]);
    for (let i = 0; i < 5; i++)
      disk(branch, m.twine, [s * (0.613 + i * 0.029), 0.008, -0.019 + s * 0.064], 0.096, 0.021, [0, 0, H]);
  }
  assemble(branch, 'The crooked bough', false);
  const bench = group(desk, [0, 0, 4.997]);
  for (const s of both) {
    for (const z of [-0.207, 0.207])
      bar(bench, m.oak, [s * 0.714, 0, z], [s * 0.686, z > 0 ? 0.931 : 0.433, z], 0.065);
    block(bench, wood, [0.699 * s, 0.391, 0.038], [0.114, 0.114, 0.64], 0.012);
  }
  for (const z of [-0.145, 0.122]) block(bench, wood, [0, 0.486, z], [1.934, 0.087, 0.254], 0.021);
  block(bench, m.trim, [0, 0.737, 0.214], [1.619, 0.133, 0.071], 0.013);
  assemble(bench, 'Finished driftwood seat', false);
  const cord = disk(desk, m.twine, [0, 0, 0], 0.014, 1, null, 0.014, 7);
  const up = V(0, 1, 0);
  register(desk);
  return (day, t, time) => {
    const reg = day > 1 ? 142 : day === 0 ? t - DAY : t;
    const lifting = smooth(39.3, 46.6, reg);
    const landing = smooth(45, 50.89, reg);
    const floating = 1 - lifting;
    branch.visible = reg > -105;
    branch.position.set(
      -1.418 * floating,
      -1.021 + 0.075 * sin(time * 1.6) * floating + 2.163 * lifting - 0.241 * landing,
      5.193 + 0.913 * floating + 4.124 * (1 - smooth(-79, 33.417, reg))
    );
    branch.rotation.set(0.117 * sin(time) * floating, 0.532 * floating, 0.042 * cos(time) * floating);
    bench.visible = reg > 37.1;
    cord.visible = reg > 30 && reg < 55.52;
    if (reg < 28 || reg > 82) return;
    const crouch = smooth(35, 38.52, reg) - smooth(40, 45, reg);
    const sit = smooth(58.7, 62.654, reg);
    const turn = smooth(52.154, 58.4, reg);
    skipper.root.userData.offDuty = false;
    skipper.root.position.set(-0.37 - 0.47 * (1 - lifting), 0.013 + 0.089 * sit, 4.326 + 0.442 * sit);
    skipper.root.rotation.y = -0.248 * (1 - landing) - PI * turn;
    const hand = (s) => [s * 0.283, 0.18 - 0.26 * crouch - 0.097 * sit, 0.489 - 0.281 * sit];
    skipper.pose(time, {
      crouch,
      lean: 0.459 * crouch + 0.143,
      nod: 0.337 * crouch + 0.156 - 0.241 * turn,
      sit,
      turn: 0.115 * cos(0.74 * t) + 0.324 * turn,
      right: hand(1),
      left: hand(-1)
    });
    const end = branch.position.clone().add(V(0.299, 0.051, 0.056));
    const grip = stage.worldToLocal(skipper.hands[1].getWorldPosition(V()));
    cord.position.copy(grip).lerp(end, 0.5);
    cord.scale.y = grip.distanceTo(end);
    cord.quaternion.setFromUnitVectors(up, end.sub(grip).normalize());
  };
}

function stitchRoom(pier, register, maps, m) {
  const desk = group(pier.stage, [-0.148, 0, -0.478]);
  const top = group(desk);
  const linen = paint(0xf4d9a8, 0.886, 0, { map: maps.knit, normalMap: maps.fleece, side: DoubleSide });
  for (const s of both)
    for (const d of both)
      bar(top, m.oak, [s * 0.703, 0.019, d * 0.248], [s * 0.701, 0.729, d * 0.231], 0.047);
  for (let i = -1; i <= 1; i++) block(top, m.oak, [0, 0.719, i * 0.245], [1.696, 0.073, 0.237], 0.009);
  block(top, linen, [0, 0.781, 0], [1.702, 0.041, 0.687], 0.018);
  disk(top, linen, [-0.659, 0.896, 0.001], 0.1, 0.704, [H, 0, 0]);
  disk(top, m.oxide, [0.626, 0.881, -0.029], 0.048, 0.131);
  for (const y of [0.811, 0.951]) disk(top, m.pine, [0.626, y, -0.029], 0.081, 0.018);
  stitchStar(group(top, [0.014, 0.811, 0], [-H, 0, 0.098]), { ...m, patch: m.straw, red: m.oxide });
  assemble(top, 'The sailmaker’s table', false);
  const thread = bar(desk, m.oxide, [0, 0, 0], [0, 1, 0], 0.0023);
  const worker = pier.helper;
  register(desk);
  return (day, t, time) => {
    desk.visible = day % 4 === 0 && t > 101 && t < 161;
    if (!desk.visible) return;
    worker.root.userData.offDuty = false;
    worker.root.position.set(-0.229, 0, -1.118);
    worker.root.rotation.y = 0.041;
    const turn = 0.5 + 0.5 * cos(t * 2.37);
    worker.pose(time, {
      lean: 0.314,
      nod: 0.544,
      turn: 0.174 * sin(t * 0.731),
      right: [0.27, 0.103 + 0.223 * turn, 0.503 - 0.031 * turn],
      left: [-0.147, 0.053, 0.51]
    });
    const edge = V(0.223, 0.833, -0.193 + 0.224 * smooth(104, 150, t));
    const hand = desk.worldToLocal(worker.hands[1].getWorldPosition(V()));
    thread.position.copy(edge).lerp(hand, 0.5);
    thread.scale.y = hand.distanceTo(edge);
    thread.quaternion.setFromUnitVectors(V(0, 1, 0), hand.sub(edge).normalize());
  };
}

function nesting({ scene, events, port, height, u }) {
  const m = port.materials,
    root = group(scene, [-81.343, 0, 33.271]),
    island = group(root);
  const random = randomStream(777912);
  const stem = paint(0x838437, 0.91);
  oval(island, m.oak, [0, -0.164, 0], [1.62, 0.327, 1.187], null, 18);
  for (let i = 0; i < 118; i++) {
    const a = TAU * random();
    const d = 0.771 + random() * 0.879;
    const x = sin(a) * d,
      z = 0.754 * d * cos(a);
    const h = 0.053 + random() ** 2 * 0.422 + Math.max(0, -z) * 0.7;
    bar(island, stem, [x, -0.38, z], [x + 0.136 * cos(a), h, z - 0.066], 0.021, 0.009, 5);
    if (i % 3) continue;
    oval(
      island,
      m.oak,
      [x + 0.139 * cos(a), h, z - 0.065],
      [0.029, 0.146, 0.027],
      [0.038, 0.017, -0.25 * cos(a)],
      8
    );
  }
  for (let i = 0; i < 130; i++) {
    const a = i * 2.4,
      r = 0.31 + 0.25 * random();
    const d = 0.176 + random() * 0.36;
    const x = r * sin(a),
      z = r * cos(a),
      y = 0.246 + 0.071 * random() - 0.092 * (1 - r);
    bar(
      island,
      i % 3 ? m.straw : m.oak,
      [x + cos(a) * d, y - 0.013, z - sin(a) * d],
      [x - cos(a) * d, y + 0.024, z + sin(a) * d],
      0.013,
      0.018,
      5
    );
  }
  assemble(island, 'Quiet reed bank');
  const eggs = group(root);
  for (let i = 0; i < 3; i++) {
    const a = (TAU * i) / 3;
    oval(eggs, m.ivory, [sin(a) * 0.12, 0.241, cos(a) * 0.103], [0.071, 0.083, 0.101], [0.41, a, 0.13], 14);
  }
  assemble(eggs, 'Swan eggs');
  const mate = swan(root, false);
  const straw = bar(root, m.straw, [0, 0, 0], [0.433, 0.034, 0.046], 0.013, 0.006, 6);
  events.tales.register(root);
  const family = events.tales.family;
  function update(day, t, time) {
    const spring = day % 4 === 3;
    const building = spring && t > 85 && t < 141;
    eggs.visible = spring && t >= 145 && t < 352;
    const h = height(root.position.x, root.position.z);
    const dip = building ? 0.463 + 0.471 * sin(1.37 * time) : 0.07;
    mate.root.position.set(-0.618, 0.163 + h, -0.547);
    mate.root.rotation.y = 0.758;
    mate.root.userData.offDuty = !spring && day % 4 !== 0;
    mate.update(time, 0.669 * dip);
    straw.visible = building;
    if (building) {
      const bill = mate.bill();
      root.worldToLocal(bill);
      straw.position.copy(bill).sub(V(0.215, 0.01, 0));
      straw.rotation.z = 0.267 * sin(1.17 * t);
    }
    const here = spring ? 1 - smooth(361, 448, t) : 0;
    const hatch = day % 4 === 0 || day % 4 === 1 || (spring && t >= 352);
    for (const [i, bird] of family.entries()) {
      const obj = bird.root;
      obj.userData.offDuty = i > 0 && !hatch;
      if (obj.userData.offDuty) u.swans.value[i].set(-600, -600, 0, 0);
      if (!here) continue;
      const perch = i ? V(0.25 * cos(2 * i), 0.382, 0.26 * sin(2 * i)) : V(0.819, 0.121 + h, -0.378);
      obj.position.lerp(perch.add(root.position), here);
      obj.rotation.y +=
        Math.atan2(sin(-1.08 + i * 0.7 - obj.rotation.y), cos(-1.08 + i * 0.7 - obj.rotation.y)) * here;
      if (!obj.userData.offDuty)
        u.swans.value[i].set(obj.position.x, obj.position.z, sin(obj.rotation.y), cos(obj.rotation.y));
    }
  }
  return { update, root };
}

export function neighbours(context, sets) {
  const { events, map, port, maps } = context;
  const { register } = events.tales;
  const station = stationGarden(sets.apples, events, port, maps, register);
  const drift = driftwood(sets.pier, maps, port.materials, register);
  const mend = stitchRoom(sets.pier, register, maps, port.materials);
  const nest = nesting(context);
  const p = (...point) => rigPoint(sets.pier.stage, ...point);
  const w = (...point) => rigPoint(nest.root, ...point);
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 11.3, time - at);
    switch (shot) {
      case 'driftwood':
        return view(
          p(2.917 - 0.574 * k, 1.221 + 0.583 * k, 6.237 + 0.918 * k),
          p(-0.669, 0.174, 4.941),
          42.36
        );
      case 'benchMade':
        return view(
          p(1.795 + 0.589 * k, 1.058 + 0.241 * k, 1.913 + 0.347 * k),
          p(-0.121, 0.77, 4.934),
          39.51
        );
      case 'sew':
        return view(
          p(0.964 - 0.171 * k, 1.516 - 0.467 * k, 0.379 - 0.198 * k),
          p(-0.013, 0.888, -0.501),
          32.494
        );
      case 'mended': {
        const q = (...point) => events.sloop.localToWorld(V(...point));
        return view(
          q(-2.44 + 1.399 * k, 3.737 + 1.721 * k, 3.6 + 7.86 * k),
          q(-1.639, 3.43 - 0.482 * k, 0.262),
          36.4 + 3.1 * k
        );
      }
      case 'reed':
        return view(
          w(1.272 - 0.49 * k, 1.374 - 0.367 * k, 2.567 - 0.27 * k),
          w(-0.321, 0.563, -0.16),
          31.322
        );
      case 'cygnets':
        return view(
          w(0.813 - 0.554 * k, 1.096 + 0.418 * k, 2.382 + 0.334 * k),
          w(0.023, 0.452, -0.146),
          29.31
        );
      default:
        return station.frame(shot, k, view, time % DAY);
    }
  }
  function update(time) {
    const day = map.day(time),
      t = time % DAY;
    station.update(day, t, time);
    drift(day, t, time);
    mend(day, t, time);
    nest.update(day, t, time);
  }
  return { update, frame };
}
