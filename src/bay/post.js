import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  tube,
  oval,
  ring,
  disk,
  star,
  surface,
  paint,
  V,
  HALF_PI as H,
  TAU,
  assemble
} from '../camper/workshop.js';
import { smooth, ramp } from '../routes.js';
import { person } from './figures.js';
import { pasture, POST_CAR, WESTERN_BEND } from './map.js';
import { flightAngle, rigPoint } from './fleet.js';

const { sin, cos, PI, abs } = Math;
const sides = [-1, 1];
const upright = V(0, 1, 0);
const heading = (a) => new T.Quaternion().setFromAxisAngle(upright, a);
const stop = V(pasture[0] + 0.26, pasture[1] + 0.027, pasture[2] - 0.93);
const apron = [-1.343, 1.446, 1.977];
const rack = [1.296, 1.504, 2.911];

export function flatbed(van, m) {
  block(van, m.charcoal, [0, 0.55, 0], [4.42, 0.357, 1.934], 0.071);
  block(van, m.deck, [0, 0.826, 0], [4.608, 0.183, 2.44], 0.036);
  for (const s of sides) {
    const z = s * 1.181;
    block(van, m.brick, [0, 0.671, z], [4.525, 0.212, 0.142]);
    block(van, m.brass, [0, 0.716, z + s * 0.082], [4.526, 0.031, 0.042]);
    for (let j = 0; j < 20; j++)
      disk(van, m.iron, [-2.185 + 0.23 * j, 0.636, z + s * 0.076], 0.027, 0.023, null, 0.028, 8).rotation.x =
        H;
    for (const x of [-1.486, 1.486]) {
      disk(van, m.charcoal, [x, 0.379, 0.754 * s], 0.377, 0.146, [H, 0, 0], 0.377, 22);
      disk(van, m.iron, [x, 0.379, 0.849 * s], 0.27, 0.048, [H, 0, 0], 0.269, 18);
      disk(van, m.brass, [x, 0.379, 0.882 * s], 0.096, 0.046, [H, 0, 0], 0.102, 12);
      block(van, m.charcoal, [x, 0.499, 0.97 * s], [0.211, 0.29, 0.145], 0.026);
      for (let j = 0; j < 3; j++)
        block(van, m.iron, [x, 0.418 + 0.061 * j, 1.043 * s], [0.8 - 0.147 * j, 0.034, 0.06]);
    }
    block(van, m.iron, [2.319 * s, 0.57, 0], [0.445, 0.171, 0.29]);
    for (const z of [-1.106, 1.106]) bar(van, m.brass, [2.141 * s, 0.9, z], [2.141 * s, 1.77, z], 0.024);
    for (const h of [1.32, 1.76]) bar(van, m.brass, [2.141 * s, h, -1.106], [2.141 * s, h, 1.106], 0.026);
  }
}
function postalVan(root, m) {
  const wagon = group(root),
    van = group(wagon);
  flatbed(van, m);
  const shed = group(van, [1.461, 0, 0.089]);
  block(shed, m.brick, [0, 1.939, 0], [1.257, 2.053, 1.984], 0.047);
  for (let i = 0; i < 9; i++)
    block(shed, m.ochre, [-0.592 + i * 0.148, 1.409, -0.996], [0.018, 0.913, 0.016]);
  block(shed, m.trim, [0, 2.332, -1], [0.998, 0.85, 0.063], 0.035);
  block(shed, m.railGlass, [0, 2.33, -1.036], [0.872, 0.745, 0.042]);
  block(shed, m.oak, [0, 2.334, -1.064], [0.045, 0.783, 0.036]);
  block(shed, m.trim, [0, 1.851, -1.044], [1.068, 0.064, 0.125]);
  block(shed, m.oak, [0, 3.019, 0], [1.511, 0.131, 2.264], 0.047);
  block(shed, m.charcoal, [0, 3.102, 0], [1.578, 0.087, 2.318], 0.039);
  block(shed, m.dark, [-0.645, 1.917, 0], [0.043, 1.953, 1.294]);
  block(shed, m.paint, [-0.684, 1.882, 0], [0.046, 1.829, 1.154]);
  for (const z of [-0.261, 0.261]) block(shed, m.lamp, [-0.716, 2.359, z], [0.021, 0.651, 0.414]);
  disk(shed, m.brass, [-0.732, 1.774, 0.459], 0.047, 0.054, [0, 0, H]);
  for (const x of [-2.143, -0.594, 0.72]) bar(van, m.brass, [x, 0.916, 1.117], [x, 1.768, 1.117], 0.026);
  for (const y of [1.32, 1.76]) bar(van, m.brass, [-2.143, y, 1.117], [0.72, y, 1.117], 0.024);
  block(van, m.oak, [-1.758, 1.221, 0.479], [0.683, 0.608, 0.832], 0.014);
  for (const z of [0.156, 0.816]) block(van, m.iron, [-1.758, 1.221, z], [0.704, 0.622, 0.054]);
  for (const x of [-2.224, -2.14]) {
    disk(van, m.charcoal, [x, 1.859, -1.023], 0.093, 0.314, null, 0.087, 12);
    disk(van, m.scarlet, [x, 1.865, -1.052], 0.105, 0.191, null, 0.094, 12);
  }
  block(van, m.paint, [0.049, 1.073, -0.809], [0.935, 0.313, 0.752], 0.015);
  block(van, m.brass, [0.049, 1.229, -0.809], [0.965, 0.051, 0.77], 0.012);
  // A sliding beam clears the iron railing before the winch can lower its load.
  disk(van, m.charcoal, [0.051, 2.193, 0.36], 0.101, 2.576, null, 0.167, 12);
  for (const y of [1.079, 1.32, 1.958, 2.996, 3.421])
    disk(van, m.brass, [0.051, y, 0.36], 0.169, 0.093, null, 0.169, 12);
  bar(van, m.iron, [0.051, 1.646, 0.36], [0.051, 3.51, -0.687], 0.057, 0.069, 8);
  block(van, m.charcoal, [0.049, 3.494, 0.153], [0.24, 0.337, 1.793], 0.031);
  disk(van, m.iron, [-0.109, 1.957, -0.395], 0.197, 0.377, [0, 0, H], 0.197, 16);
  for (let i = 0; i < 6; i++)
    ring(van, m.twine, [-0.244 + i * 0.051, 1.957, -0.395], 0.207, 0.024, [0, H, 0], 17);
  for (const x of [-0.343, 0.12]) disk(van, m.brass, [x, 1.957, -0.395], 0.26, 0.072, [0, 0, H], 0.26, 16);
  bar(van, m.iron, [0.035, 1.96, 0.367], [0.035, 1.96, -0.396], 0.097);
  assemble(van, 'Brake van and winch');
  const handle = group(wagon, [-0.397, 1.957, -0.395]);
  bar(handle, m.brass, [0, 0, 0], [0, 0.141, 0], 0.023);
  bar(handle, m.dark, [0, 0.141, 0], [-0.099, 0.141, 0], 0.028);
  const beam = group(wagon, [0.05, 3.49, 0.117]);
  block(beam, m.iron, [0, 0, -0.496], [0.123, 0.191, 1]);
  for (const h of [-0.095, 0.095]) block(beam, m.brass, [0, h, -0.5], [0.177, 0.033, 1]);
  const pulley = group(wagon);
  for (const x of [-0.081, 0.081]) disk(pulley, m.brass, [x, 0, 0], 0.15, 0.048, [0, 0, H], 0.151, 14);
  disk(pulley, m.dark, [0, 0, 0], 0.111, 0.126, [0, 0, H], 0.111, 14);
  return { wagon, handle, beam, pulley };
}

function pier(root, m, maps) {
  const deck = group(root, [-60.5, 0.776, 83.185]);
  const grain = paint(0xdfad75, 0.806, 0, { map: maps.oak });
  grain.color.multiplyScalar(1.74);
  for (let i = 0; i < 34; i++) {
    const z = (i - 16.5) * 0.229;
    const plank = block(deck, grain, [0, -0.061, z], [9, 0.122, 0.218], 0.009, null, 1);
    const uv = plank.geometry.attributes.uv;
    for (let j = 0; j < uv.count; j++)
      uv.setXY(j, uv.getX(j) * 2.864 + i * 0.397, uv.getY(j) * 0.105 + i * 0.111);
    for (const x of [-4.277, 4.277, -1.66, 1.66])
      disk(deck, m.iron, [x, 0.002, z], 0.012, 0.013, null, 0.013, 6);
  }
  for (const x of [-4.371, -3.214, -1.673, 1.673, 3.214, 4.371]) {
    block(deck, m.dark, [x, -0.21, 0], [0.173, 0.261, 7.777]);
    if (abs(x) < 2) continue;
    for (const s of sides) {
      disk(deck, m.oak, [x, -0.464, 3.583 * s], 0.128, 1.723, null, 0.146, 12);
      disk(deck, m.brass, [x, 0.377, 3.583 * s], 0.135, 0.069, null, 0.139, 12);
      for (let i = 0; i < 4; i++)
        ring(deck, m.twine, [x, 0.129 + i * 0.037, 3.583 * s], 0.143, 0.021, [H, 0, 0], 14);
    }
  }
  for (const s of sides) {
    block(deck, m.iron, [0, -0.295, 3.761 * s], [9, 0.318, 0.261]);
    for (const x of [-3.61, 3.611]) {
      ring(deck, m.charcoal, [x, -0.341, 3.877 * s], 0.266, 0.091, null, 16);
      tube(
        deck,
        m.twine,
        [
          [x, 0.182, 3.631 * s],
          [x, 0.028, 3.896 * s],
          [x, -0.168, 3.891 * s]
        ],
        0.023,
        false,
        7,
        5
      );
    }
    block(deck, m.iron, [s * 4.388, -0.297, 0], [0.233, 0.342, 7.7]);
    for (const z of [-2.3, -1.154, 0, 1.154, 2.3])
      disk(deck, m.paint, [s * 3.86, -0.569, z], 0.429, 1.026, [0, 0, H], 0.429, 12);
  }
  for (let j = 0; j < 5; j++) {
    const crate = group(
      deck,
      [
        3.221 + (j % 2) * 0.73 + j * 0.025,
        0.322 + Math.floor(j / 4) * 0.673,
        0.471 - Math.floor((j % 4) / 2) * 0.81
      ],
      [0, 0.11 * j, 0]
    );
    block(crate, m.pine, [0, 0, 0], [0.674, 0.625, 0.719]);
    for (const z of [-0.303, 0.303]) block(crate, m.oak, [0, 0, z], [0.701, 0.645, 0.047]);
    bar(crate, m.dark, [-0.34, -0.277, -0.321], [-0.34, 0.27, 0.325], 0.032, 0.032, 5);
  }
  const post = group(deck, [3.893, 0, -2.445]);
  disk(post, m.oak, [0, 1.046, 0], 0.082, 2.136, null, 0.107, 12);
  disk(post, m.iron, [0, 1.953, 0], 0.246, 0.173, null, 0.247, 12);
  disk(post, m.lamp, [0, 2.21, 0], 0.167, 0.366, null, 0.172, 14);
  disk(post, m.paint, [0, 2.471, 0], 0.046, 0.183, null, 0.304, 14);
  for (const z of [-0.157, 0.157]) bar(post, m.iron, [0, 1.963, z], [0, 2.406, z], 0.024);
  block(post, m.verdigris, [0, 1.327, 0], [0.231, 0.693, 0.742], 0.043);
  block(post, m.trim, [0.127, 1.354, 0], [0.011, 0.471, 0.56]);
  for (const s of sides) bar(post, m.brick, [0.141, 1.325, 0], [0.141, 1.552, s * 0.278], 0.021);
  for (let j = 0; j < 5; j++)
    ring(deck, m.twine, [2.379, 0.027 + 0.032 * j, -1.949], 0.313 + j * 0.017, 0.028, [H, 0, 0], 20);
  assemble(deck, 'Lake post office');
}

function ribbonedBox(root, m) {
  const box = group(root),
    wrap = group(box),
    lid = group(box, [0, 0.408, -0.268]),
    cover = group(lid, [0, 0, 0.268]);
  const paper = paint(0xffbb39, 0.8),
    ink = paint(0x9c521b, 0.9),
    scarlet = paint(0xd71923, 0.38, 0.085);
  block(wrap, paper, [0, 0.017, 0], [0.631, 0.044, 0.531], 0.012);
  block(wrap, ink, [0, 0.036, 0], [0.574, 0.008, 0.485]);
  for (const s of sides) {
    block(wrap, paper, [s * 0.304, 0.211, 0], [0.026, 0.394, 0.529], 0.009);
    block(wrap, paper, [0, 0.211, s * 0.255], [0.601, 0.394, 0.026], 0.009);
    block(wrap, scarlet, [s * 0.319, 0.21, 0], [0.012, 0.391, 0.074], 0.004);
    block(wrap, scarlet, [0, 0.21, s * 0.272], [0.081, 0.399, 0.011], 0.004);
    const seal = group(wrap, [0, 0.235, 0.284 * s], [0, s < 0 ? PI : 0, 0]);
    disk(seal, m.trim, [0, 0, 0], 0.109, 0.011, [H, 0, 0], 0.109, 24);
    star(seal, scarlet, [0, 0, 0.009], 0.078, 0.012);
    const stamp = group(wrap, [0.141 * s, 0.245, 0.277 * s], [0, s < 0 ? PI : 0, -0.107]);
    block(stamp, m.canvas, [0, 0, 0], [0.132, 0.084, 0.013]);
    for (let i = 0; i < 3; i++)
      block(stamp, ink, [-0.011, 0.015 - i * 0.017, 0.007], [0.088 - 0.013 * i, 0.006, 0.003]);
  }
  block(cover, paper, [0, 0.01, 0], [0.672, 0.082, 0.574], 0.016);
  block(cover, scarlet, [0, 0.012, 0], [0.684, 0.088, 0.083], 0.011);
  block(cover, scarlet, [0, 0.012, 0], [0.086, 0.092, 0.592], 0.009);
  for (const s of sides)
    tube(
      cover,
      scarlet,
      [
        [0, 0.079, 0],
        [0.156 * s, 0.177, 0],
        [s * 0.219, 0.117, 0],
        [0.137 * s, 0.077, 0],
        [0, 0.083, 0]
      ],
      0.022,
      false,
      20,
      7
    );
  oval(cover, scarlet, [0, 0.089, 0], [0.056, 0.042, 0.044], null, 12);
  ring(cover, m.brass, [0, 0.162, 0], 0.072, 0.013, null, 20);
  assemble(wrap, 'Golden post parcel');
  assemble(cover, 'Ribbon and brass loop');
  return { box, lid, scarlet };
}

function silk(root, m, stripe) {
  const g = group(root);
  for (let i = 0; i < 12; i++) {
    const angle = (u) => (TAU * (u + i)) / 12;
    const seam = (u, v) => {
      const a = angle(u),
        r = 2.415 * cos(v * H) * (1 + 0.036 * sin(PI * u));
      return [sin(a) * r, 3.262 + 1.478 * sin(v * H) + 0.197 * sin(PI * u) * (1 - v), cos(a) * r];
    };
    surface(g, i % 2 ? m.ivory : stripe, 6, 9, seam);
    tube(
      g,
      m.brass,
      Array.from({ length: 10 }, (_, j) => seam(0, j / 9)),
      0.013,
      false,
      13,
      5
    );
    const a = angle(0);
    bar(g, m.canvas, [0.058 * sin(a), 0.018, 0.058 * cos(a)], seam(0, 0), 0.012, 0.013, 5);
  }
  assemble(g, 'Twelve silk gores');
  return g;
}

// The red bands on the sides are the two physical grips. The courier faces the opposite stamp.
function grips(position, rotation, weight, facing = 1) {
  const grip = (side) => ({
    point: V(0.325 * side * facing, 0.209, 0).applyQuaternion(rotation).add(position),
    weight
  });
  return { leftContact: grip(-1), rightContact: grip(1) };
}

function depot(root, map, m) {
  const way = map.paths.train;
  const at = map.meters('train', 402, 'world') - POST_CAR;
  const center = way.at(at),
    ahead = way.at(at + 1.83).sub(way.at(at - 1.83));
  center.y = map.actor('train', 150, 'aurora').point.y + 0.887;
  const stage = group(root, center.toArray(), [0, Math.atan2(-ahead.z, ahead.x), 0]);
  const cart = group(stage, [3.19, 0, -4.649]);
  for (const z of [-0.38, 0.38]) {
    for (const x of [-0.607, 0.607]) {
      disk(cart, m.charcoal, [x, 0.187, z], 0.187, 0.076, [H, 0, 0], 0.187, 18);
      disk(cart, m.brass, [x, 0.187, z * 1.1], 0.133, 0.029, [H, 0, 0], 0.133, 14);
      bar(cart, m.iron, [x, 0.174, z], [x, 0.44, z], 0.043);
    }
    block(cart, m.verdigris, [0, 0.547, z], [1.977, 0.294, 0.041]);
    block(cart, m.brass, [0, 0.685, z], [1.98, 0.041, 0.046]);
    for (const x of [-0.931, 0.931]) bar(cart, m.oak, [x, 0.333, z], [x, 0.863, z], 0.036);
    bar(cart, m.iron, [0.812, 0.409, z], [1.36, 1.076, z], 0.029);
    block(cart, m.canvas, [0, 0.524, z * 1.07], [0.361, 0.193, 0.018]);
    for (const sign of sides)
      bar(cart, m.brick, [0, 0.527, z * 1.105], [sign * 0.182, 0.611, z * 1.105], 0.008);
  }
  bar(cart, m.oak, [1.36, 1.076, -0.407], [1.36, 1.076, 0.407], 0.046);
  block(cart, m.oak, [0, 0.399, 0], [1.955, 0.118, 0.817], 0.02);
  for (const x of [-0.579, 0.102, 0.724]) {
    block(cart, m.brick, [x, 0.706, 0], [0.513, 0.487, 0.511], 0.053);
    for (const dx of [-0.182, 0.182]) block(cart, m.brass, [x + dx, 0.701, 0], [0.033, 0.516, 0.548], 0.018);
    block(cart, m.canvas, [x, 0.976, 0], [0.462, 0.061, 0.469], 0.017, [0, x * 0.187, 0]);
    block(cart, m.twine, [x, 0.993, 0], [0.036, 0.054, 0.514]);
  }
  assemble(cart, 'Letter bundles');
  const clerk = person(stage, {
    name: 'Station post',
    hat: 'guard',
    coat: 0x106559,
    trim: 0xffcb70,
    braid: true,
    hair: 0xa74217
  });
  const boy = person(stage, {
    name: 'Station visitor',
    child: true,
    hat: 'wool',
    coat: 0xed8a25,
    trim: 0x26536d,
    hair: 0x432722
  });
  boy.root.position.set(0.991, 0, -4.024);
  const parcel = V(0, 0, 0);
  function update(t, time) {
    const draw = smooth(383.42, 386, t),
      turn = smooth(386.51, 389.62, t);
    const outward = smooth(390.73, 398.13, t),
      returning = smooth(416.3, 423.7, t);
    const step = outward - returning;
    const set = smooth(396.144, 398.84, t);
    const pass = smooth(401.79, 402.61, t);
    const leave = smooth(412.19, 415.67, t) + smooth(422.49, 425.66, t);
    const holding = smooth(382.4, 383.4, t) - pass;
    const wave = smooth(404.04, 405.61, t) - smooth(410.6, 412.19, t);
    const grip = (s) => [s * (0.278 + 0.039 * holding), -0.149 + 0.362 * holding, 0.15 + 0.339 * holding];
    clerk.root.position.set(3.24 - 3.19 * step, 0, -3.856 + 0.267 * step + 0.191 * sin(PI * step));
    clerk.root.rotation.y = -PI + H * (turn + set + leave);
    parcel.set(3.241, 1.017, -4.659).lerp(rigPoint(clerk.root, 0, 0.828, 0.489), draw);
    clerk.pose(time, {
      ...grips(parcel, clerk.root.quaternion, holding),
      lean: 0.315 * (holding - draw + pass),
      walk: smooth(0, 0.081, step) * (1 - smooth(0.919, 1, step)),
      period: 1.081,
      stride: (outward + returning) * 3 * TAU,
      reach: holding,
      left: grip(-1),
      right: grip(1),
      turn: -0.399 * set * (1 - leave * 0.5) + 0.129 * sin(0.92 * time),
      nod: 0.328 - 0.592 * set + 0.296 * leave + 0.278 * wave,
      wave
    });
    boy.root.rotation.y = -0.238 + 0.352 * sin(time * 0.71);
    boy.pose(time, {
      wave: smooth(395.68, 397.23, t) - smooth(410.37, 412.01, t),
      nod: -0.341,
      turn: -0.231 + 0.141 * sin(0.743 * time)
    });
    parcel.applyQuaternion(stage.quaternion).add(stage.position);
  }
  return { stage, parcel, clerk, update };
}

export function post(root, map, m, fleet, maps) {
  const { train, plane, boat } = fleet.subject;
  const { wagon, handle, beam, pulley } = postalVan(root, m);
  const guard = person(wagon, {
    name: 'Mail guard',
    hat: 'guard',
    coat: 0x1d4662,
    beard: true,
    hair: 0x946342
  });
  guard.root.position.set(-0.801, 0.921, -0.003);
  guard.root.rotation.y = PI;
  const rope = disk(root, m.dark, [0, 0, 0], 0.019, 1, null, 0.017, 8);
  const hook = group(root);
  ring(hook, m.brass, [0, 0, 0], 0.074, 0.023, [0, H, 0], 16);
  disk(hook, m.iron, [0, 0.143, 0], 0.066, 0.15, null, 0.058, 12);
  const aboard = group(boat);
  block(aboard, m.oak, [rack[0], rack[1] - 0.076, rack[2]], [0.738, 0.152, 0.719], 0.039);
  for (const z of [2.632, 3.147]) bar(aboard, m.brass, [0.961, 1.031, z], [1.485, 1.43, z], 0.037);
  const skipper = person(boat, {
    name: 'Deck hand',
    hat: 'rain',
    coat: 0xffba24,
    trim: 0x0b6770,
    scale: 0.958,
    skin: 0xbe784f
  });
  skipper.root.position.set(-0.521, 0.981, 2.89);
  const tray = group(plane);
  for (const z of [1.739, 2.217]) {
    bar(tray, m.iron, [-0.467, 1.692, z], [-1.305, 1.333, z], 0.031);
    bar(tray, m.iron, [-1.164, 0.402, z], [-1.286, 1.403, z], 0.031);
  }
  block(tray, m.oak, [apron[0], apron[1] - 0.052, apron[2]], [0.684, 0.104, 0.78], 0.017);
  block(tray, m.brass, [-1.681, apron[1] - 0.047, apron[2]], [0.026, 0.082, 0.788]);
  pier(root, m, maps);
  const courier = person(root, {
    name: 'Island post',
    hat: 'wool',
    coat: 0x20556b,
    trim: 0xffaf32,
    braid: true
  });
  const { box, lid, scarlet } = ribbonedBox(root, m);
  const stripe = paint(0xdb3432, 0.77, 0, { side: T.DoubleSide });
  const chute = silk(root, m, stripe);
  const launch = map.actor('plane', 139.62, 'world');
  const tumble = new T.Quaternion().setFromEuler(flightAngle(launch)).multiply(heading(-H));
  const drop = V(...apron)
    .applyEuler(flightAngle(launch))
    .add(launch.point);
  const station = depot(root, map, m);
  const rail = map.paths.train;
  function trainPost(t, time) {
    const s = train.userData.meters - POST_CAR;
    const f = rail
      .at(s + 1.83)
      .sub(rail.at(s - 1.83))
      .normalize();
    wagon.position.copy(rail.at(s));
    wagon.rotation.set(0, Math.atan2(-f.z, f.x), Math.asin(f.y), 'YXZ');
    const lift = smooth(14, 15.93, t);
    const load = t > 376;
    const reach = load
      ? smooth(398.88, 400.72, t) - smooth(403.02, 405.198, t)
      : smooth(15.3, 18.9, t) - smooth(31.87, 34.8, t);
    const down = smooth(18.9, 26.31, t),
      slack = smooth(27.27, 32.17, t);
    const cargo = load ? station.parcel : rigPoint(boat, ...rack);
    const shelf = rigPoint(wagon, 0.05, 1.255, -0.809);
    const top = rigPoint(wagon, 0.05, 3.49, 0.117);
    const tip = shelf.clone().lerp(cargo, reach);
    tip.y = top.y;
    pulley.position.copy(tip).sub(wagon.position).applyQuaternion(wagon.quaternion.clone().invert());
    beam.scale.z = top.distanceTo(tip);
    beam.rotation.y = Math.atan2(0.05 - pulley.position.x, 0.117 - pulley.position.z);
    const hoist =
      smooth(398.5, 399.5, t) - smooth(400.3, 401.42, t) + smooth(401.81, 403, t) - smooth(405.04, 406.47, t);
    const y = load
      ? T.MathUtils.lerp(shelf.y, cargo.y, reach) + 0.62 * hoist
      : T.MathUtils.lerp(shelf.y + lift * 0.913, cargo.y, down);
    hook.position.copy(tip);
    hook.position.y = 0.681 + (load ? y : T.MathUtils.lerp(y, shelf.y, slack));
    rope.position.copy(tip).lerp(hook.position, 0.5);
    rope.scale.y = tip.y - hook.position.y;
    const crank = TAU * (lift * 0.81 + down * 5.19 - slack * 6 + hoist * 0.777);
    handle.rotation.x = crank;
    // The guard greets the western cottages whenever this carriage passes them.
    const village = 1 - smooth(8.7, 23.8, Math.abs(rail.offset(s - WESTERN_BEND)));
    const salute =
      village +
      smooth(28, 29.3, t) -
      smooth(32, 34, t) +
      smooth(405.39, 406.65, t) -
      smooth(412.84, 414.11, t);
    const hello = smooth(384, 387, t) - smooth(395.68, 398.72, t);
    guard.root.rotation.y = PI * (1 - hello);
    const grip = V(-0.361, 0.182 + 0.141 * cos(crank), 0.392 - 0.141 * sin(crank));
    grip.lerp(V(-0.471 + 0.128 * sin(t * 5.87), 0.916, 0.22), hello);
    guard.pose(time, {
      left: grip.toArray(),
      nod: 0.126 + 0.388 * reach - 0.583 * hello,
      turn: -0.361 + 1.174 * village - 0.143 * sin(time * 0.8),
      wave: salute
    });
    skipper.root.position.z = 2.89;
    skipper.root.rotation.y = 1.012 + 0.572 * sin(0.414 * time + 0.617);
    skipper.pose(time, {
      wave: smooth(26.5, 27.8, t) - smooth(30.65, 32.4, t) + smooth(94, 96, t) - smooth(99, 101, t),
      turn: 0.184,
      nod: -0.615 * (smooth(9, 14, t) - smooth(22.84, 27, t))
    });
    if (load) {
      if (t < 401.5) {
        box.position.copy(cargo);
        box.quaternion.copy(station.stage.quaternion).multiply(station.clerk.root.quaternion);
      } else {
        box.position.copy(tip).y = y;
        box.quaternion.copy(station.stage.quaternion).slerp(wagon.quaternion, smooth(401.79, 403, t));
      }
    } else if (t < 31) {
      box.position.copy(tip).y = y;
      box.quaternion.copy(wagon.quaternion).slerp(boat.quaternion.clone().multiply(heading(H)), down);
    }
  }
  function carry(t, time) {
    const lift = smooth(100.54, 102.38, t),
      turn = smooth(102.26, 104.51, t);
    const stride = 1.2 * (ramp((t - 104) / 1.2) - ramp((t - 110.03) / 1.2));
    const progress = stride / 6.03;
    const walk = smooth(104, 105.2, t) - smooth(110.03, 111.23, t);
    const unload = smooth(111.74, 113.94, t),
      receive = smooth(99.13, 100.5, t) - smooth(113.9, 115.29, t);
    const takeOff = smooth(115.53, 117.21, t) - smooth(121.71, 124, t);
    const back = smooth(248, 261, t);
    const along = progress - back;
    const visit = smooth(148.5, 155.21, t),
      home = smooth(238.84, 245.5, t);
    const west = visit - home;
    courier.root.position.set(
      -60.98 + 0.37 * sin(PI * along) - 3.409 * west,
      0.778,
      79.419 + 7.533 * along - 3.746 * west
    );
    courier.root.rotation.y =
      -PI +
      PI * turn +
      smooth(115, 120, t) * 0.745 -
      (PI + 0.745) * smooth(245.56, 248.46, t) -
      PI * (smooth(145, 148, t) - smooth(235, 238, t));
    const reach = receive - lift + unload;
    const push = smooth(184.067, 187.461, t) - smooth(189.59, 192.65, t);
    const grip = (s) => [
      (0.29 + 0.031 * receive - 0.124 * push) * s,
      -0.135 + 0.334 * receive - 0.045 * reach + 0.422 * push,
      0.137 + 0.343 * receive + 0.157 * reach + 0.275 * push
    ];
    if (t >= 31 && t < 139.62) {
      const carry = rigPoint(courier.root, 0, 0.828 + 0.028 * walk * cos(12 * TAU * along), 0.49);
      box.position
        .copy(rigPoint(boat, ...rack))
        .lerp(carry, lift)
        .lerp(rigPoint(plane, ...apron), unload);
      box.quaternion
        .copy(boat.quaternion)
        .multiply(heading(H))
        .slerp(heading(PI * turn), lift)
        .slerp(plane.quaternion.clone().multiply(heading(-H)), unload);
    }
    courier.pose(time, {
      ...(receive ? grips(box.position, box.quaternion, receive, -1) : {}),
      walk:
        walk +
        smooth(0, 0.066, back) * (1 - smooth(0.934, 1, back)) +
        smooth(0, 0.079, west) * (1 - smooth(0.921, 1, west)),
      period: 1.26,
      stride: ((progress + back) * 6 + (visit + home) * 4) * TAU,
      reach: receive + push,
      lean: 0.221 * reach + 0.28 * push,
      nod: 0.231 * receive + 0.11 * sin(time * 0.96) + 0.337 * push,
      turn: 0.24 * sin(time * 0.791),
      crouch: push,
      left: grip(-1),
      right: grip(1),
      wave: takeOff
    });
  }
  function delivery(t) {
    const age = t - 139.62;
    const fly = smooth(0, 15.24, age);
    const open = smooth(0.82, 2.85, age),
      fold = smooth(15.21, 18.71, age);
    chute.visible = age > 0.664 && age < 19.34;
    if (age >= 0 && t <= 376) {
      const air = 1 - fly;
      box.position.copy(drop).lerp(stop, fly);
      box.position.x += air * (11.734 * (1 - Math.exp(-age * 1.04)) + 1.46 * sin(0.757 * age));
      box.position.y += 9.9 * age * Math.exp(-age * 1.37);
      box.position.z += air * (7.33 * age * Math.exp(-age * 1.19) - 2.63 * (1 - Math.exp(-age * 1.47)));
      box.rotation.set(
        0.067 * air * sin(1.33 * age),
        -0.74 * air + 0.124 * air * sin(age),
        0.08 * air * sin(age * 1.366)
      );
      box.quaternion.slerp(tumble, 1 - open);
      chute.position.copy(box.position).add(V(1.831 * fold, 0.63 - 0.617 * fold, -1.059 * fold));
      chute.scale.set(open * (1 - 0.614 * fold), open * (1 - 0.997 * fold), open * (1 - 0.31 * fold));
      chute.rotation.z = air * 0.153 * sin(0.662 * age) - 0.208 * fold;
    }
    lid.rotation.x = t > 376 ? 0 : -3.668 * smooth(160.17, 163.34, t);
    box.visible = t < 373 || t > 376;
    box.scale.setScalar(t > 376 ? 1 : 1 - smooth(361, 373, t));
  }
  return {
    box,
    wagon,
    skipper,
    courier,
    stop,
    station,
    update(t, time, color) {
      scarlet.color.set(color);
      stripe.color.copy(scarlet.color).multiplyScalar(0.69);
      station.update(t, time);
      trainPost(t, time);
      carry(t, time);
      delivery(t);
    }
  };
}
