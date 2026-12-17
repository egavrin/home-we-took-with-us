import * as T from '../../vendor/three.module.min.js';
import { towers } from './towers.js';
import { lampGlow } from '../world/coast.js';
import { palettes } from '../world/places.js';
import { villageHouse } from '../world/ports.js';
import {
  group,
  block,
  bar,
  disk,
  ring,
  panel,
  surface,
  assemble,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { randomStream } from '../routes.js';
import { deerGlades, pasture, roadRadius, railRadius as railAt, polar } from './map.js';

const side = [-1, 1];
function along(course, s) {
  const p = course.at(s),
    f = course
      .at(s + 0.4)
      .sub(course.at(s - 0.4))
      .normalize();
  return { p, f, rotation: [Math.asin(f.y), Math.atan2(-f.x, -f.z), 0, 'YXZ'] };
}
function railway(root, m, map) {
  const rail = map.paths.train;
  const n = Math.round(rail.length / 0.68);
  const tie = new T.InstancedMesh(new T.BoxGeometry(2.55, 0.137, 0.231), m.dark, n);
  const marker = new T.Object3D();
  const gap = 5.32;
  tie.count = 0;
  for (let i = 0; i < n; i++) {
    const s = (rail.length * i) / n;
    if (Math.abs(s - map.yard.pivot) < gap) continue;
    const { p, rotation } = along(rail, s);
    marker.position.copy(p);
    marker.position.y -= 0.224;
    marker.rotation.set(...rotation);
    marker.updateMatrix();
    tie.setMatrixAt(tie.count++, marker.matrix);
  }
  root.add(tie);
  const route = group(root);
  for (const [x, w, y, h, finish] of [
    [0, 3.8, -0.52, 0.397, m.stone],
    ...side.flatMap((s) => [
      [0.744 * s, 0.14, -0.132, 0.074, m.iron],
      [0.744 * s, 0.072, -0.0515, 0.103, m.silvery]
    ])
  ]) {
    const shape = [
      [-w / 2, -h / 2],
      [-w / 2, h / 2],
      [w / 2, h / 2],
      [w / 2, -h / 2]
    ];
    surface(route, finish, 3, 1180, (u, v) => {
      const [a, b] = shape[Math.round(u * 3)];
      const { p, f } = along(rail, map.yard.pivot + gap + v * (rail.length - 2 * gap));
      return [p.x - f.z * (a + x), p.y + y + b, p.z + f.x * (a + x), u, v * rail.length * 0.37];
    });
  }
  assemble(route, 'Steel rail and ballast');
  return tie;
}
function viaduct(root, m, map) {
  const rail = map.paths.train;
  // The two long end spans clear the road. The launch uses the gaps at 0 and −54 m.
  const ends = [-230, -219, -202, -178, -153];
  for (let s = -135; s <= 171; s += 18) ends.push(s);
  ends.push(194, 216, 232);
  const stone = group(root);
  for (let i = 1; i < ends.length; i++) {
    const from = ends[i - 1],
      to = ends[i],
      w = to - from,
      center = (from + to) / 2,
      half = w / 2 - 1.42;
    const { p, f } = along(rail, center);
    const y = p.y;
    const g = group(stone, p.toArray(), [0, Math.atan2(-f.z, f.x), Math.asin(f.y), 'YXZ']);
    const rise = Math.min(8.35, half);
    const arch = new T.Shape().moveTo(-w / 2 - 0.16, -22.3).lineTo(-half, -22.3);
    const arc = (t) => [-half * Math.cos(Math.PI * t), -2.175 - rise * (1 - Math.sin(Math.PI * t))];
    for (let k = 0; k <= 24; k++) arch.lineTo(...arc(k / 24));
    arch
      .lineTo(half, -22.3)
      .lineTo(w / 2 + 0.16, -22.3)
      .lineTo(w / 2 + 0.16, -0.475)
      .lineTo(-w / 2 - 0.16, -0.475)
      .closePath();
    panel(g, m.stone, arch, [0, 0, 0], 4.56, 0);
    for (const dir of side) {
      const z = dir * 2.293;
      for (let j = 0; j < 21; j++) {
        const [x0, h0] = arc(j / 21),
          [x1, h1] = arc((j + 1) / 21);
        const a = Math.atan2(h1 - h0, x1 - x0);
        const dx = 0.297 * Math.sin(a),
          dy = 0.297 * Math.cos(a);
        block(
          g,
          m.trimStone,
          [(x0 + x1) / 2 - dx, (h0 + h1) / 2 + dy, z],
          [Math.hypot(x1 - x0, h1 - h0) * 1.037, 0.586, 0.172],
          0,
          [0, 0, a]
        );
      }
      block(g, m.trimStone, [0, -0.8, z], [w + 0.076, 0.253, 0.319]);
      block(g, m.iron, [0, 0.494, z * 0.93], [w + 0.073, 0.071, 0.069]);
      block(g, m.iron, [0, 0.141, z * 0.93], [w + 0.073, 0.052, 0.054]);
      for (let j = 0; j < 10; j++)
        block(g, m.iron, [(j / 10 - 0.45) * w, 0.058, z * 0.93], [0.082, 0.948, 0.082]);
      const x = (dir * w) / 2;
      for (const h of [-2.32 - rise, -2.085 - rise, -y + 1.23]) {
        block(g, m.trimStone, [x, h, 0], [3.395, 0.28, 5.135]);
      }
      block(g, m.stone, [x, -y - 0.29, 0], [3.554, 2.77, 5.48]);
    }
  }
  assemble(stone, 'The high crossing');
}

function mill(g, m, spinners, scale) {
  const tower = group(g);
  disk(tower, m.stone, [0, 5, 0], 2.96, 10.4, null, 4.27, 16);
  disk(tower, m.slate, [0, 10.49, 0], 3.19, 0.95, null, 3.53, 16);
  disk(tower, m.slate, [0, 11.71, 0], 1.99, 1.5, null, 3.19, 16);
  disk(tower, m.slate, [0, 12.94, 0], 0.44, 0.97, null, 2.01, 16);
  disk(tower, m.trim, [0, 13.42, 0], 0.14, 0.51, null, 0.48, 12);
  for (const h of [0.42, 2.99, 9.84])
    disk(tower, m.trim, [0, h, 0], 4.41 - h * 0.133, 0.18, null, 4.41 - h * 0.133, 16);
  // A timber gallery leaves just enough room to walk behind the sails.
  disk(tower, m.oak, [0, 6.08, 0], 4.78, 0.225, null, 4.78, 16);
  for (let i = 0; i < 16; i++) {
    const k = group(tower, null, [0, (i * TAU) / 16, 0]);
    block(k, m.oak, [0, 6.61, 4.68], [0.125, 1.18, 0.126]);
    bar(k, m.oak, [0, 4.62, 3.57], [0, 6.02, 4.7], 0.103, 0.092, 6);
    const rail = group(k, null, [0, TAU / 32, 0]);
    for (const h of [6.69, 7.18]) block(rail, m.trim, [0, h, 4.59], [1.907, 0.076, 0.1]);
    if (i % 2) continue;
    const window = group(k, [0, 4.35, 3.744], [-0.125, 0, 0]);
    block(window, m.oak, [0, 0, 0], [1.008, 1.76, 0.245]);
    block(window, m.lamp, [0, 0, 0.132], [0.713, 1.431, 0.026]);
    block(window, m.oak, [0, 0, 0.16], [0.748, 0.067, 0.06]);
    block(window, m.oak, [0, 0, 0.16], [0.059, 1.47, 0.061]);
    block(window, m.trim, [0, -0.84, 0.089], [1.194, 0.123, 0.416]);
    if (i % 4) continue;
    for (const [h, r] of [
      [1.41, 4.075],
      [7.28, 3.315]
    ]) {
      const door = group(k, [0, h, r], [-0.125, 0, 0]);
      block(door, m.trim, [0, 0, 0], [1.61, 2.407, 0.218]);
      block(door, m.oak, [0, -0.071, 0.121], [1.376, 2.29, 0.065]);
      for (const y of [-0.796, 0.694]) block(door, m.iron, [0, y, 0.18], [1.257, 0.095, 0.059]);
      block(door, m.iron, [0, -0.085, 0.172], [0.045, 2.27, 0.052]);
    }
  }
  const rotor = group(g, [0, 9.014, 5.47]);
  disk(rotor, m.iron, [0, 0, -1.032], 0.39, 3.04, [H, 0, 0], 0.51, 12);
  disk(rotor, m.oak, [0, 0, 0.099], 0.585, 0.51, [H, 0, 0], 0.614, 12);
  disk(rotor, m.trim, [0, 0, 0.373], 0.317, 0.068, [H, 0, 0], 0.365, 12);
  for (let i = 0; i < 4; i++) {
    const sail = group(rotor, null, [0, 0, i * H]);
    block(sail, m.oak, [0, 4.12, 0], [0.244, 8.52, 0.275]);
    block(sail, m.oak, [-1.42, 5.21, 0], [0.12, 6.35, 0.116]);
    for (let j = 0; j < 12; j++) block(sail, m.oak, [-0.799, 2.11 + j * 0.563, 0], [1.94, 0.087, 0.134]);
    for (const h of [0.72, 1.06, 2.06, 8.19]) block(sail, m.iron, [0, h, 0], [0.303, 0.134, 0.337]);
    bar(sail, m.iron, [-1.43, 2.138, 0], [0, 1.028, 0], 0.042, 0.042, 5);
    surface(sail, m.canvas, 6, 12, (u, v) => [
      -0.136 - 1.204 * u,
      2.63 + 5.503 * v,
      0.116 + Math.sin(u * Math.PI) * (0.227 - 0.036 * Math.cos(v * TAU * 5))
    ]);
  }
  assemble(tower, 'Flour mill');
  spinners.push(assemble(rotor, 'Four cloth sails', false));
  g.scale.setScalar(scale);
}
// Some slopes expose a full stone storey beneath the timber house.
function chalet(g, m, paint, snow, variant) {
  const upper = variant === 1;
  const level = upper ? 2.54 : 0;
  villageHouse(group(g, [0, level, 0]), m, paint, snow);
  // The garden lens looks uphill at the downhill side of the foundations.
  const footing = 5.54;
  block(g, m.stone, [0, 0.288 + (level - footing) * 0.5, 0], [7.887, footing + level, 5.97]);
  if (variant === 0) return;
  if (upper) {
    block(g, m.oak, [0, 1.437, 3.047], [1.274, 2.447, 0.263]);
    block(g, m.lamp, [0, 1.977, 3.188], [0.797, 0.727, 0.058]);
    for (const s of side) {
      block(g, m.iron, [2.56 * s, 1.785, 3.007], [1.26, 1.39, 0.172]);
      block(g, m.lamp, [2.56 * s, 1.793, 3.105], [1.101, 1.242, 0.046]);
      block(g, m.trim, [2.56 * s, 1.761, 3.148], [1.168, 0.069, 0.061]);
      block(g, m.trim, [2.56 * s, 1.761, 3.148], [0.072, 1.245, 0.062]);
    }
  }
  const span = variant === 3 ? 1.575 : 3.85;
  const roof = level + 3.379,
    deck = level + 0.386;
  block(g, snow ? m.ivory : m.slate, [0, roof, 3.825], [span * 2 + 0.475, 0.138, 2.16], 0, [0.147, 0, 0]);
  block(g, m.dark, [0, roof - 0.253, 4.877], [span * 2 + 0.422, 0.24, 0.14]);
  block(g, m.oak, [0, deck - 0.091, 3.799], [2 * span + 0.328, 0.179, 1.899]);
  for (const s of side) {
    for (const d of [span * 0.947, span * 0.379]) {
      block(g, m.dark, [d * s, 1.333 + level * 0.5, 4.493], [0.156, 3.756 + level, 0.156]);
      bar(g, m.oak, [d * s, roof - 0.86, 4.487], [d * s - 0.548 * s, roof - 0.301, 4.488], 0.076, 0.071, 4);
    }
    const a = upper ? 0.041 : 1.021;
    const center = (span + a) * 0.5 * s;
    block(g, m.oak, [center, deck + 0.935, 4.534], [span - a, 0.121, 0.181]);
    block(g, m.dark, [center, deck + 0.129, 4.535], [span - a, 0.144, 0.165]);
    for (let i = 0; i < 8; i++) {
      const x = (a + ((span - a) * (i + 0.5)) / 8) * s;
      block(g, m.oak, [x, deck + 0.48, 4.539], [0.097, 0.863, 0.083]);
    }
    if (!snow && span > 3) {
      block(g, m.oak, [2.34 * s, deck + 0.858, 4.742], [1.617, 0.28, 0.282]);
      for (let j = 0; j < 7; j++) {
        const x = 2.34 * s + (j - 3) * 0.214;
        block(
          g,
          j % 3 ? m.verdigris : m.rust,
          [x, deck + 1.062 + 0.051 * Math.sin(j), 4.846],
          [0.225, 0.183, 0.217],
          0,
          [0.311, j * 0.82, j * 0.462]
        );
      }
    }
  }
  if (!upper)
    for (let i = 0; i < 4; i++)
      block(g, m.stone, [0, deck - 0.135 - i * 0.162, 4.816 + i * 0.282], [1.916, 0.194, 0.343]);
}

function terrace(g, m) {
  const dock = group(g, [-224, 10.12, 46]);
  for (let j = 0; j < 37; j++)
    block(dock, j % 7 === 0 ? m.oak : m.deck, [(j - 18) * 0.235, -0.084, 0], [0.225, 0.154, 7.27]);
  for (const s of side) {
    block(dock, m.oak, [s * 3.921, -0.243, 0], [0.183, 0.287, 7.52]);
    for (const z of [-3.483, 0, 3.483]) {
      disk(dock, m.dark, [s * 3.921, -1.647, z], 0.171, 3.62, null, 0.228, 8);
      bar(dock, m.oak, [s * 3.921, -1.442, z], [s * 2.7, -0.196, z], 0.108);
    }
    for (const z of [-3.44, 3.44]) {
      const x = s * 4.06;
      disk(dock, m.oak, [x, 0.547, z], 0.096, 1.277);
      block(dock, m.iron, [x, 1.186, z], [0.32, 0.11, 0.32]);
      block(dock, m.lamp, [x, 1.421, z], [0.207, 0.367, 0.207]);
      disk(dock, m.iron, [x, 1.652, z], 0.061, 0.124, null, 0.212, 4);
    }
  }
  for (let i = 0; i < 13; i++)
    block(dock, m.oak, [4.376 + i * 0.29, -0.193 - i * 0.17, 0], [0.327, 0.174, 2.117]);
}

export function lightHouse(g, m) {
  disk(g, m.stone, [0, 0.02, 0], 3.72, 2.77, null, 4.16, 28);
  disk(g, m.trimStone, [0, 1.31, 0], 3.83, 0.24, null, 3.88, 28);
  // Painted brick, a cast gallery, the narrower copper lantern and its ventilator.
  const radius = (y) => 3.118 - 0.0732 * y;
  for (let i = 0; i < 9; i++) {
    const y = 1.386 + 1.358 * i;
    disk(g, i % 2 ? m.chalk : m.oxide, [0, y + 0.679, 0], radius(y + 1.358), 1.358, null, radius(y), 32);
  }
  for (const [y, r, h, base] of [
    [13.57, 2.24, 0.21, 2.27],
    [13.88, 2.61, 0.425, 2.15],
    [14.163, 2.994, 0.173, 2.876],
    [14.89, 1.837, 1.36, 1.851],
    [15.577, 2.167, 0.171, 2.16],
    [18.293, 2.089, 0.185, 2.089],
    [18.457, 2.179, 0.191, 2.114]
  ])
    disk(g, m.charcoal, [0, y, 0], r, h, null, base, 24);
  for (let i = 0; i < 12; i++) {
    const bay = group(g, null, [0, (i * TAU) / 12, 0]);
    bar(bay, m.iron, [0, 13.278, 2.034], [0, 14.052, 2.723], 0.107, 0.109, 6);
    block(bay, m.charcoal, [0, 16.963, 1.802], [0.097, 2.684, 0.106]);
    for (const [r, y] of [
      [2.892, 14.692],
      [2.107, 16.094]
    ])
      bar(bay, m.iron, [0, y - 0.48, r], [0, y + 0.509, r], 0.047, 0.047, 6);
    bar(bay, m.iron, [0, 15.711, 1.798], [0.905, 18.164, 1.571], 0.027, 0.027, 6);
  }
  for (const [r, y] of [
    [2.896, 14.667],
    [2.896, 15.162],
    [2.108, 16.063],
    [2.108, 16.555],
    [1.794, 16.986]
  ])
    ring(g, m.charcoal, [0, y, 0], r, 0.047, [H, 0, 0], 24);
  disk(g, m.iron, [0, 15.815, 0], 0.957, 0.39, null, 1.227, 20);
  disk(g, m.lamp, [0, 16.99, 0], 1.055, 2.131, null, 1.046, 20);
  for (let i = -4; i <= 4; i++)
    if (i !== 0) ring(g, m.brass, [0, 16.98 + i * 0.227, 0], 1.051, 0.039, [H, 0, 0], 20);
  surface(g, m.oxide, 24, 8, (u, v) => {
    const a = TAU * u,
      t = v * 1.484,
      r = 2.026 * Math.cos(t);
    return [r * Math.sin(a), 18.501 + 1.443 * Math.sin(t), r * Math.cos(a)];
  });
  disk(g, m.oxide, [0, 19.987, 0], 0.274, 0.503, null, 0.351, 16);
  disk(g, m.charcoal, [0, 20.281, 0], 0.08, 0.16, null, 0.427, 16);
  disk(g, m.brass, [0, 20.814, 0], 0.029, 1.04, null, 0.075, 8);
  const door = group(g, null, [0, 0.75, 0]);
  block(door, m.trimStone, [0, 2.731, 2.899], [1.712, 2.87, 0.484]);
  block(door, m.oak, [0, 2.642, 3.165], [1.38, 2.427, 0.093]);
  block(door, m.lamp, [0, 3.41, 3.228], [0.961, 0.53, 0.066]);
  for (let i = 0; i < 8; i++)
    block(door, m.stone, [0, 1.324 - i * 0.188, 3.502 + i * 0.318], [1.926, 0.203, 0.36]);
  for (const [h, a] of [
    [5.47, 1.4],
    [8.6, 0.393],
    [11.523, 1.31]
  ]) {
    const sill = group(g, [0, h, 0], [0, a, 0]);
    const r = radius(h);
    block(sill, m.trimStone, [0, 0, r - 0.049], [1.094, 1.54, 0.34]);
    block(sill, m.charcoal, [0, 0, r + 0.12], [0.908, 1.356, 0.125]);
    block(sill, m.lamp, [0, 0.043, r + 0.207], [0.726, 1.145, 0.052]);
    block(sill, m.iron, [0, 0, r + 0.248], [0.734, 0.064, 0.043]);
    block(sill, m.trimStone, [0, -0.741, r + 0.184], [1.314, 0.165, 0.265]);
  }
}

// The same rest areas are visible from the train, the lake and the road.
// Local x follows the road. Positive z points towards the water.
function restAreas(homes, map, m, sites) {
  function spot(id, along, across) {
    const { point: p, forward: f } = map.actor('camper', 150, id);
    const x = p.x + along * f.x - across * f.z,
      z = p.z + along * f.z + across * f.x;
    const at = new T.Vector3(x, map.height(x, z), z);
    const yaw = Math.atan2(-f.z, f.x);
    return { at, yaw, base: group(homes, at.toArray(), [0, yaw, 0]) };
  }
  const places = {};
  for (const id of ['river', 'lake', 'sunset']) {
    const site = spot(id, id === 'sunset' ? 8.19 : 4.83, 3.575);
    const g = site.base;
    if (id === 'river') {
      sites.push([3.43, -205.6, 3.54]);
    }
    sites.push([site.at.x, site.at.z, 1.64]);
    places[id] = { at: site.at, yaw: site.yaw };
    // Slatted wooden seats with cast-iron straps and recessed bolt heads.
    for (const s of side) {
      const x = 0.775 * s;
      for (const z of [-0.196, 0.196]) bar(g, m.iron, [x, -0.243, z], [x, 0.442, z * 0.71], 0.04, 0.031, 7);
      block(g, m.iron, [x, 0.407, 0], [0.087, 0.077, 0.527], 0.012);
      bar(g, m.iron, [x, 0.312, -0.172], [x, 0.953, -0.315], 0.037, 0.04, 7);
      for (const h of [0.638, 0.816])
        disk(g, m.brass, [x, h, -0.285 - (h - 0.639) * 0.2], 0.019, 0.063, [H, 0, 0], 0.021, 8);
    }
    for (let i = 0; i < 4; i++)
      block(g, i % 2 ? m.pine : m.silvery, [0, 0.451, i * 0.132 - 0.192], [2.143, 0.047, 0.118], 0.011);
    for (const h of [0.638, 0.816])
      block(g, m.pine, [0, h, -0.186 - (h - 0.639) * 0.2], [2.143, 0.144, 0.049], 0.013, [-0.195, 0, 0]);
  }
  const pine = spot('forest', 4.682, 3.273);
  sites.push([pine.at.x, pine.at.z, 1.47]);
  // The cut surface of the scanned stump in grove carries the squirrel.
  places.forest = { at: pine.at.clone().add(new T.Vector3(0, 0.667, 0)), yaw: pine.yaw };
  // A brass telescope looks across the bay from the foot of the towers.
  const scope = spot('emerald', 5.462, 3.572);
  const workshop = spot('emerald', -2.37, 6.011);
  workshop.at.y = map.actor('camper', 150, 'emerald').point.y + 0.071;
  places.workshop = { at: workshop.at, yaw: workshop.yaw };
  sites.push([workshop.at.x, workshop.at.z, 5.91]);
  const lens = group(scope.base, [0, 1.344, 0], [0.17, -0.87, 0]);
  for (let i = 0; i < 3; i++)
    bar(
      scope.base,
      m.oak,
      [0.437 * Math.sin((TAU * i) / 3), -0.241, 0.437 * Math.cos((TAU * i) / 3)],
      [0, 1.31, 0],
      0.036,
      0.043
    );
  disk(scope.base, m.brass, [0, 1.265, 0], 0.104, 0.167, null, 0.073, 14);
  for (const [d, z, r, shade] of [
    [0.833, 0.124, 0.084, m.paint],
    [0.268, -0.358, 0.058, m.brass],
    [0.119, 0.52, 0.112, m.brass],
    [0.035, 0.584, 0.095, m.railGlass]
  ])
    disk(lens, shade, [0, 0, z], r, d, [H, 0, 0], r, 16);
  return places;
}

export function harbour(scene, map, u, story) {
  const root = group(scene),
    m = palettes(u);
  m.glow = lampGlow({
    get value() {
      return 0.334 * u.warmth.value + 0.21 * u.night.value;
    }
  });
  const r = randomStream(171342),
    wheels = [];
  const sleepers = railway(root, m, map);
  viaduct(root, m, map);
  const point = group(root, [-99, map.height(-99, 26) - 0.55, 26]);
  lightHouse(point, m);
  assemble(point, 'Headland light');
  const homes = group(root),
    hulls = group(root);
  /** @type {Array<[number,number,number,T.Vector3?,T.Vector3?,boolean?]>} Plot, clearance, path and field. */
  const sites = [[-224, 46, 5.347]];
  sites.push([pasture[0], pasture[2], 14.5, null, null, true]);
  for (const [x, z] of deerGlades) sites.push([x, z, 13.2]);
  terrace(homes, m);
  towers(root, m, sites);
  function plot(x, z, size) {
    sites.push([x, z, size]);
  }
  for (const [a, b, size] of [
    [0, -11, 14.4],
    [8, -3.3, 9.3],
    [13, -13, 7.4],
    [-1.28, -17, 9.4],
    [1.43, 7.828, 7.74]
  ]) {
    const p = map.yard.point(a, 0, b);
    plot(p.x, p.z, size);
  }
  plot(map.yard.terrace.x, map.yard.terrace.z, 14.21);
  plot(map.yard.commons.x, map.yard.commons.z, 9.493);
  let painted;
  const colors = [m.brick, m.ochre, m.paint, m.oak, m.dark];
  for (const [a, d, n] of [
    [-1.76, 27, 17],
    [-1.592, 29, 10],
    [-2.15, 17, 12],
    [2.43, 15, 12],
    [0.36, 13, 9]
  ]) {
    for (let j = 0; j < n; j++) {
      const b = a + (j - n * 0.5) * 0.064;
      const p = polar(b, roadRadius(b) + d + r() * 8, 0);
      if (Math.abs(p.x + 222) < 17 && Math.abs(p.z - 46) < 26) continue;
      if (sites.some(([x, z, w]) => Math.hypot(x - p.x, z - p.z) < w + 4.5)) continue;
      if (Math.hypot(p.x + 139, p.z - 177) < 39) continue;
      const y = map.height(p.x, p.z);
      const railDistance = Math.abs(Math.hypot(p.x, p.z / 0.9) - railAt(b));
      if (railDistance < 9) continue;
      const g = group(homes, [p.x, y - 0.373, p.z], [0, -b + (r() - 0.5) * 0.68, 0]);
      const scale = 0.846 + r() * 0.292;
      g.scale.set(scale * (1 + 0.141 * Math.sin(b * 76)), scale, scale);
      const variant = Math.abs(Math.floor(b * 134.17)) % 4;
      const boards = colors[Math.floor(r() * colors.length)];
      if (a === -2.15 && j === 7 && (story === 'paint' || story === 'world')) {
        // Independent tints, with the same maps and moving light as the village.
        const finish = (base) =>
          new T.ShaderMaterial({
            vertexShader: base.vertexShader,
            fragmentShader: base.fragmentShader,
            side: base.side,
            uniforms: { ...base.uniforms, tint: { value: base.uniforms.tint.value.clone() } }
          });
        const wall = finish(boards),
          roof = finish(m.slate),
          trim = finish(m.trim);
        painted = { wall, roof, trim, point: g.position.clone() };
        chalet(g, { ...m, slate: roof, trim }, wall, false, variant);
      } else chalet(g, m, boards, story === 'aurora', variant);
      const h = variant === 1 ? 7.04 : 4.683;
      const house = block(
        hulls,
        m.stone,
        [p.x, y + (h * 0.5 - 0.48) * scale, p.z],
        [7.877 * g.scale.x, h * scale, 5.889 * scale]
      );
      house.rotation.copy(g.rotation);
      const threshold = g.localToWorld(new T.Vector3(0, 0, 3.96));
      const lane = polar(b, roadRadius(b) + 2, 0);
      sites.push([p.x, p.z, 6.73, threshold, lane]);
    }
  }
  const stop = map.actor('train', 150, 'aurora');
  const station = group(homes, stop.point.toArray(), [0, Math.atan2(-stop.forward.x, -stop.forward.z), 0]);
  block(station, m.stone, [-6.4, -0.54, 0], [8.503, 2.565, 31.42]);
  block(station, m.trimStone, [-6.4, 0.781, 0], [8.69, 0.211, 31.53]);
  const hall = group(station, [-7.46, 0.879, 0], [0, H, 0]);
  villageHouse(hall, m, m.brick, story === 'aurora', true);
  const hp = hall.getWorldPosition(new T.Vector3());
  plot(hp.x, hp.z, 18);
  const places = restAreas(homes, map, m, sites);
  assemble(homes, 'Houses and station');
  for (const [a, d, s] of [
    [-1.888, -7.42, 0.911],
    [-1.337, 14.4, 1.042],
    [-2.43, 23.36, 0.826]
  ]) {
    const p = polar(a, roadRadius(a) + d, 0);
    mill(group(root, [p.x, map.height(p.x, p.z) - 0.112, p.z], [0, -a, 0]), m, wheels, s);
    plot(p.x, p.z, 7.56);
  }
  // The canopy pass needs the building mass and the arch openings, not each window latch.
  assemble(hulls, 'Cottage shadows');
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    if (o.parent === hulls) {
      o.layers.set(2);
      return;
    }
    o.layers.enable(1);
    if (
      o !== sleepers &&
      (o.material === m.stone || o.material === m.verdigris || o.material === m.canvas) &&
      o.parent !== homes
    )
      o.layers.enable(2);
  });
  return {
    root,
    materials: m,
    painted,
    places,
    sites,
    update(t) {
      wheels.forEach((g, i) => (g.rotation.z = t * (0.145 + 0.028 * i) + i * 0.73));
    }
  };
}
