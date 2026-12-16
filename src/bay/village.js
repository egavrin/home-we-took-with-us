import { group, block, bar, disk, star, V, HALF_PI as H, TAU, assemble } from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { letterTime } from './map.js';
import { person } from './figures.js';

const { sin, PI } = Math;

// Walk along the worn path of an actual house. Leave the last few metres clear of traffic.
function letterBox(root, m, map, [, , , door, lane], style, i) {
  const way = lane.clone().sub(door).setY(0);
  const length = Math.min(8.43, way.length() - 5.17);
  const angle = Math.atan2(way.x, way.z);
  const from = lane.clone().addScaledVector(way.normalize(), -3.116);
  const stage = group(root, [from.x, map.height(from.x, from.z) + 0.029, from.z], [0, angle, 0]);
  const post = group(stage, [0.319, 0, 0.758]);
  const h = style.child ? 0.792 : 1.101;
  const front = group(post, [0, h, 0]);
  block(post, m.oak, [0, 0.331, 0], [0.148, 0.938, 0.145]);
  block(post, m.iron, [0, 0.083, 0], [0.214, 0.274, 0.204]);
  block(front, m.brick, [0, -0.116, 0], [0.531, 0.476, 0.384], 0.036);
  block(front, m.dark, [0, 0, -0.196], [0.423, 0.067, 0.017]);
  block(front, m.brass, [0, 0.042, -0.223], [0.452, 0.03, 0.096]);
  for (const s of [-1, 1]) {
    block(front, m.paint, [0, 0.133, s * 0.125], [0.621, 0.042, 0.32], 0.015, [s * 0.22, 0, 0]);
    block(front, m.canvas, [0, -0.18, 0.199 * s], [0.331, 0.192, 0.014]);
    for (const a of [-1, 1])
      bar(front, m.brick, [0, -0.174, 0.217 * s], [a * 0.164, -0.094, 0.217 * s], 0.011, 0.011, 5);
    star(front, m.oxide, [0, -0.185, 0.222 * s], 0.043, 0.011);
  }
  assemble(post, 'Village postbox');
  const flag = group(stage, [0.602, h - 0.144, 0.752]);
  bar(flag, m.brass, [0, 0, 0], [0, 0.476, 0], 0.021, 0.021, 7);
  disk(flag, m.brass, [0, 0, 0], 0.051, 0.075, [0, 0, H], 0.052, 10);
  block(flag, m.poppy, [0, 0.421, -0.083], [0.023, 0.132, 0.178]);
  assemble(flag, 'Collection flag', false);
  const neighbor = person(stage, style);
  const envelope = group(stage);
  block(envelope, m.canvas, [0, 0, 0], [0.313, 0.017, 0.19], 0.008);
  for (const a of [-1, 1])
    bar(envelope, m.brick, [0, 0.013, 0.021], [a * 0.15, 0.013, -0.089], 0.006, 0.006, 5);
  star(envelope, m.oxide, [0, 0.014, 0.017], 0.039, 0.008, 5, [-H, 0, 0]);
  assemble(envelope, 'A letter with a star seal', false);

  function update(time) {
    const t = letterTime(map, time + 13.41 * i);
    const enter = smooth(-15.53, -3.88, t),
      leave = smooth(6.07, 18.16, t);
    const along = enter - leave;
    const turn = smooth(3.63, 6.42, t) - smooth(18.47, 20.72, t);
    const g = neighbor.root;
    g.position.set(0, 0, -length * (1 - along));
    const v = stage.localToWorld(g.position.clone());
    g.position.y = map.height(v.x, v.z) + 0.029 - stage.position.y;
    g.rotation.y = turn * PI;
    const hold = smooth(-26.52, -25.34, t) - smooth(0.23, 1.9, t);
    const reach = smooth(-3.39, -1.34, t) - smooth(0.249, 1.712, t);
    const scale = g.scale.x;
    const hnd = V(0.278, -0.149, 0.15)
      .lerp(V(0.332, 0.113, 0.342), hold)
      .lerp(V(0.315 / scale, h / scale - 0.85, 0.505 / scale), reach);
    neighbor.pose(time, {
      walk: smooth(0, 0.068, along) * (1 - smooth(0.932, 1, along)),
      period: 1.116 * scale,
      stride: ((enter + leave) * length * TAU) / (1.116 * scale),
      right: hold ? hnd.toArray() : null,
      turn: 0.189 * sin(0.841 * time),
      nod: 0.116 + 0.201 * reach,
      wave: smooth(1.686, 2.355, t) - smooth(3.61, 4.27, t)
    });
    envelope.visible = t < 0.21 && hold > 0;
    envelope.scale.setScalar(hold);
    neighbor.hands[1].getWorldPosition(envelope.position);
    stage.worldToLocal(envelope.position);
    const send = smooth(-1.32, 0.19, t);
    envelope.position.z += 0.076;
    envelope.position.lerp(V(0.317, h, 0.691), send);
    envelope.rotation.x = -0.268 * (1 - reach);
    flag.rotation.x = H * (1 - smooth(-0.21, 0.889, t) + smooth(24.83, 27.17, t));
  }
  return { stage, neighbor, update };
}

export function village(root, m, map, sites) {
  const paths = sites.filter((site) => site[4]);
  /** @type {Array<[number,number,object]>} */
  const residents = [
    [-210, 107, { name: 'Letter writer', coat: 0x436d92, hat: 'bow', trim: 0xf7a449, braid: true }],
    [-247, 35, { name: 'Mill worker', coat: 0x775135, hat: 'straw', beard: true }],
    [-247, -51, { name: 'Postcard', coat: 0xb3482c, hat: 'rain', trim: 0x28464e, child: true }],
    [-223, 121, { name: 'Hill walker', coat: 0x16695f, hat: 'wool', trim: 0xe5b67e, skin: 0xb56b47 }]
  ];
  const neighbours = residents.map(([x, z, style], i) => {
    const dist = (site) => (x - site[0]) ** 2 + (z - site[1]) ** 2;
    const lane = paths.reduce((a, b) => (dist(a) < dist(b) ? a : b));
    return letterBox(root, m, map, lane, style, i);
  });
  return {
    lane: neighbours[0],
    update(time) {
      for (const person of neighbours) person.update(time);
    }
  };
}
