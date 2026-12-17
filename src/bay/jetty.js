import { group, block, bar, disk, ring, assemble, HALF_PI as H, V } from '../camper/workshop.js';
import { rigPoint } from './fleet.js';
import { person } from './figures.js';
import { walk } from './farm.js';
import { clamp, smooth } from '../routes.js';
import { DAY } from './map.js';
const { sin, cos } = Math;

// The stairs drop from the west picnic lawn to the sheltered side of the jetty.
// The passenger launch berths outside the two fenders, facing along the pier.
export function westPier({ scene, map, port, crew, events, route }) {
  const root = group(scene, [-191.373, 1.076, -46.024], [0, -0.214, 0]);
  const m = port.materials;
  const base = group(root);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = 2.512 * (i - 2),
        x = 1.169 * s;
      bar(base, m.dark, [x, -5.843, z], [x, 0.323, z], 0.125, 0.102, 10);
      disk(base, m.iron, [x, 0.285, z], 0.113, 0.124, null, 0.115, 12);
      if (i % 2 !== 0) {
        ring(base, m.iron, [1.294 * s, -0.467, z], 0.263, 0.084, [0, H, 0], 25);
        for (let l = 0; l < 6; l++)
          ring(base, m.twine, [x, 0.03 + 0.026 * l, z], 0.117, 0.012, [H, 0, 0.032], 16);
      }
    }
    block(base, m.oak, [s * 0.956, -0.213, 0], [0.219, 0.244, 10.472]);
  }
  for (let i = 0; i < 41; i++) {
    const z = (i - 21.5) * 0.24;
    block(base, m.oak, [0, -0.056, z], [2.46, 0.11, 0.228]);
    for (const sign of [-1, 1]) disk(base, m.iron, [sign * 0.923, 0.002, z], 0.017, 0.006, null, 0.017, 6);
  }
  for (const z of [-4.711, 3.719]) {
    const x = -1.071;
    bar(base, m.oak, [x, -0.659, z], [x, 1.017, z], 0.083);
    disk(base, m.iron, [x, 1.052, z], 0.149, 0.088);
    disk(base, m.lamp, [x, 1.218, z], 0.096, 0.27, null, 0.103, 12);
    disk(base, m.dark, [x, 1.391, z], 0.033, 0.126, null, 0.172, 8);
    for (let j = 0; j < 4; j++)
      bar(
        base,
        m.iron,
        [x + 0.085 * sin(H * j), 1.109, z + 0.085 * cos(H * j)],
        [x + 0.085 * sin(H * j), 1.361, z + 0.085 * cos(H * j)],
        0.012
      );
  }
  for (let i = 0; i < 6; i++)
    ring(
      base,
      m.twine,
      [-0.631, 0.058 + i * 0.026, 2.073],
      0.237 + 0.014 * sin(i),
      0.021,
      [H + 0.061 * cos(i), 0, 0],
      22
    );
  for (let j = 0; j < 25; j++)
    block(base, j % 7 ? m.deck : m.pine, [-1.407 - 0.25 * j, -0.063, -3.907], [0.24, 0.104, 1.553]);
  for (const s of [-1, 1]) {
    const z = -3.907 + 0.668 * s;
    block(base, m.oak, [-4.34, -0.195, z], [6.236, 0.214, 0.133]);
    for (let j = 0; j < 4; j++)
      bar(base, m.oak, [-1.673 - 1.833 * j, -4.664, z], [-1.673 - 1.833 * j, 0.6, z], 0.088);
    bar(base, m.pine, [-1.667, 0.59, z], [-7.176, 0.59, z], 0.051);
  }
  assemble(base, 'Western jetty • mooring rings and coiled rope');
  const steps = group(scene);
  const a = V(-209.93, 6.724, -42.48);
  const end = rigPoint(root, -7.38, 0.043, -3.907);
  const dir = end.clone().sub(a);
  const count = 34,
    across = V(-dir.z, 0, dir.x).normalize();
  const yaw = Math.atan2(-dir.z, dir.x);
  const step = (i) => a.clone().lerp(end, i / count);
  for (let i = 0; i <= count; i++) {
    const p = step(i);
    block(steps, i % 4 ? m.oak : m.deck, [p.x, p.y - 0.061, p.z], [0.471, 0.123, 1.388], 0, [0, yaw, 0]);
    if (i % 5 && i !== count) continue;
    for (const s of [-1, 1]) {
      const foot = p.clone().addScaledVector(across, 0.631 * s);
      const high = foot.clone().add(V(0, 0.866, 0));
      bar(steps, m.dark, [foot.x, foot.y - 2.674, foot.z], high.toArray(), 0.063, 0.059, 8);
      if (i === count) continue;
      const to = step(Math.min(count, i + 5))
        .addScaledVector(across, 0.631 * s)
        .add(V(0, 0.866, 0));
      bar(steps, m.pine, high.toArray(), to.toArray(), 0.048);
    }
  }
  assemble(steps, 'Stairway from the picnic lawn');
  const boards = [0, 1, 2].map(() => {
    const g = group(root);
    block(g, m.pine, null, [2.46, 0.11, 0.228], 0.009, null, 1);
    for (const s of [-1, 1]) disk(g, m.iron, [0.923 * s, 0.057, 0], 0.017, 0.006, null, 0.017, 7);
    return assemble(g, 'The last three boards', false);
  });
  const skipper = person(root, {
    name: 'Boatman on the west pier',
    hat: 'guard',
    coat: 0x9e4733,
    trim: 0xffd388,
    scale: 0.946,
    beard: true,
    hair: 0x523626
  });
  const helper = person(root, {
    name: 'Jetty carpenter',
    hat: 'wool',
    coat: 0x387967,
    trim: 0xeb9c2f,
    scale: 0.932
  });
  const worker = walk(
    [
      [-0.423, 1.64],
      [-0.188, 2.84],
      [-0.053, 3.603]
    ],
    18,
    22.14,
    0.917,
    [21.1, 22.11, 0]
  );
  const catchLine = walk(
    [
      [-1.256, -2.841],
      [-0.447, -2.694],
      [0.511, -2.517]
    ],
    47,
    55.6,
    1.019,
    [53.73, 55.791, 1.53]
  );
  const cable = group(root);
  const rope = bar(cable, m.twine, [0, 0, 0], [0, 1, 0], 0.024);
  const bow = V(),
    axis = V(0, 1, 0);
  const ship = crew.subject.boat;
  events.tales.register(root);
  function update(time) {
    const t = time % DAY;
    const site = route.endless && map.day(time) === 0;
    const progress = site ? t : 88;
    helper.root.userData.offDuty = !site || t < 11 || t > 73;
    const index = Math.max(0, Math.min(boards.length - 1, Math.floor((progress - 22) / 13)));
    const beat = progress - 13 * index;
    for (const [i, piece] of boards.entries()) {
      const start = 25 + 13 * i;
      const up = smooth(start, start + 2.21, progress),
        down = smooth(start + 3.1, start + 6.382, progress);
      piece.position.set(
        -0.705 + 0.688 * up,
        -0.058 + (1 - up) * (0.247 + 0.114 * (2 - i)) + 0.923 * (up - down),
        3.402 + 0.641 * up + (0.637 + 0.24 * i) * down
      );
      piece.rotation.y = -H * (1 - up);
      piece.rotation.x = 0.114 * sin(up * Math.PI);
    }
    if (!helper.root.userData.offDuty) {
      const board = boards[index];
      const pick = smooth(22.19, 24.97, beat) - smooth(25.46, 27.1, beat);
      const put = smooth(28.3, 31.32, beat) - smooth(32, 34.04, beat);
      const carry = smooth(23.58, 24.95, beat) - smooth(31.42, 32.69, beat);
      const across = smooth(27.81, 31.19, beat) - smooth(32.24, 34.93, beat);
      const turn = smooth(22.3, 24.87, beat) - smooth(25.12, 27.18, beat);
      const gait = worker(helper.root, progress);
      const reach = 0.45 + 0.226 * index;
      const step = 4 * (clamp((beat - 27.69) / 3.52) - clamp((beat - 32.03) / 2.92));
      helper.root.rotation.y -= H * turn;
      helper.root.position.x -= 0.143 * turn;
      helper.root.position.z += across * reach - 0.199 * turn;
      // The trailing foot closes the stance before the carpenter bends to lay the board.
      const feet = [-1, 1].map((s) => {
        const offset = s < 0 ? 0 : 1;
        const swivel = smooth(offset + 0.045, offset + 0.955, 2 * turn);
        const first = smooth(offset + 0.043, offset + 0.957, step);
        const last = smooth(offset + 2.043, offset + 2.957, step);
        const lift = swivel * (1 - swivel) + first * (1 - first) + last * (1 - last);
        return V(-0.053 + s * 0.127, 0, 3.603)
          .lerp(V(-0.196, 0, 3.404 + s * 0.127), swivel)
          .add(V(0, 0.262 * lift, reach * (last + ((first - last) * (1 + offset)) / 3)));
      });
      const hold = (s) => ({ point: rigPoint(board, 0.368 * s, 0.097 - 0.009 * put, -0.07), weight: carry });
      helper.pose(time, {
        ...gait,
        left: [-0.321, -0.035, 0.192],
        right: [0.321, -0.035, 0.192],
        leftContact: hold(-1),
        rightContact: hold(1),
        footTargets: progress >= 22.14 ? feet : null,
        crouch: pick * (0.781 + index * 0.202) + 1.405 * put,
        lean: 0.592 * pick + 0.796 * put,
        nod: 0.273 * carry + 0.35 * (pick + put)
      });
    }
    const visit = route.id === 'cinema' ? time : route.endless && map.day(time) % 4 === 0 ? t - 172.2 : -1;
    const arrived = visit > 37 && visit < (route.endless ? 95 : 175);
    skipper.root.userData.offDuty = !arrived;
    cable.visible = arrived && visit > 55.6;
    if (!arrived) return;
    const arm = smooth(54.61, 56.86, visit) - smooth(61.68, 64.33, visit);
    skipper.pose(time, {
      ...catchLine(skipper.root, visit),
      crouch: 0.781 * arm,
      lean: 0.318 * arm,
      nod: 0.412 * arm,
      left: [-0.218, 0.137, 0.397],
      right: [0.224, 0.156, 0.537],
      wave: smooth(65.81, 67.1, visit) - smooth(70.33, 71.681, visit)
    });
    if (!cable.visible) return;
    bow.copy(rigPoint(ship, 1.098, 0.962, 2.326));
    root.worldToLocal(bow);
    const hand = root.worldToLocal(skipper.hands[1].getWorldPosition(V()));
    hand.lerp(V(1.164, 0.131, -2.514), smooth(57.939, 60.737, visit));
    const delta = hand.clone().sub(bow);
    rope.position.copy(hand).lerp(bow, 0.5);
    rope.scale.y = delta.length();
    rope.quaternion.setFromUnitVectors(axis, delta.normalize());
  }
  return {
    stage: root,
    stairs: { a, end, across, count },
    skipper,
    helper,
    update,
    frame(take, time, view) {
      const k = smooth(-1, 10.4, time - take.at);
      const p = (...xyz) => rigPoint(root, ...xyz);
      if (take.shot === 'craft')
        return view(
          p(2.94 - 0.203 * k, 1.59 + 0.403 * k, 6.93),
          p(-0.122, 0.814 - 0.245 * k, 3.94 + 0.291 * k),
          40.1
        );
      return view(p(-3.247 + 0.812 * k, 2.423 - 0.87 * k, 2.927), p(1.79, 1.176, -1.472), 37.42);
    }
  };
}
