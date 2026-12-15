import { Growth, point, radial, tint, tau } from './growth.js';
import { randomStream } from '../routes.js';

// Each bough has a woody core, a ragged crown and individual sprays at its rim.
function bough(b, base, a, len, curve, color, detail) {
  const r = b.random;
  const axis = radial(1, 0, a),
    side = radial(1, 0, a + Math.PI / 2);
  function node(t, w, y) {
    return base
      .clone()
      .addScaledVector(axis, len * t)
      .addScaledVector(side, len * w)
      .add(point(0, len * (curve * t + 0.27 * t * t + y), 0));
  }
  const span = 0.18 + r() * 0.092;
  if (detail)
    b.stem(
      [base, node(0.6, 0.015, -0.026), node(0.91, 0, 0.0)],
      [0.056, 0.032, 0.011],
      [1.05, 0.828, 0.689],
      1,
      4
    );
  const rows = detail ? 8 : 5,
    n = detail ? 6 : 4,
    twist = r() * tau;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1),
      w = span * (0.534 + 0.697 * Math.sin(t * 2.7 + 0.3)) * (1 - 0.67 * t);
    for (let j = 0; j <= n; j++) {
      const angle = ((j % n) / n) * tau + twist + 0.891 * i;
      const span = w * (0.55 + r() * 0.945);
      const x = Math.cos(angle) * span;
      const h = Math.sin(angle) * span * (0.447 + 0.823 * r());
      const c = tint(color, (0.747 + 0.237 * Math.sin(angle) + 0.369 * r()) * (0.857 + 0.233 * t));
      const k = b.vertex(node(t + 0.137 * r(), x, h - 0.092 * r()), c, 6, t, j / n);
      if (i && j) b.strip(k - n - 2, k - 1, k - n - 1, k);
    }
    if (i === 0) continue;
    for (const sign of [-1, 1]) {
      const root = node(t - 0.183, sign * w * 0.426, -0.037);
      for (let j = 0; j < (detail ? 6 : 2); j++) {
        const a2 = a + sign * (0.295 + 1.12 * r());
        const l = len * (0.114 + 0.295 * r()) * (1 - 0.473 * t);
        b.leaf(
          root,
          radial(l, l * (r() - 0.53) * 1.473, a2),
          radial(l * (0.137 + 0.186 * r()), l * (r() - 0.5) * 0.49, a2 + Math.PI / 2),
          tint(color, 0.655 + 0.622 * r()),
          6
        );
      }
    }
  }
}

function conifer(r, k, detail, compact) {
  const b = new Growth(r);
  const shade = new Growth(r);
  const young = k === 3,
    open = k === 0 || k === 1;
  const color = [
    [0.264, 0.384, 0.179],
    [0.316, 0.408, 0.157],
    [0.159, 0.304, 0.191],
    [0.252, 0.391, 0.185]
  ][k];
  const bark = open ? [1.278, 1.056, 0.902] : [1.014, 0.971, 0.947];
  const height = young ? 9.47 : 16.68 + r() * 5.878;
  const canopy = 0.102 + (open ? 0.356 : 0.048) + r() * 0.147;
  const width = young ? 2.45 : 3.71 + r() * 0.718;
  const lean = (r() - 0.5) * 1.76;
  const trunk = (t) => point(lean * t * (1.38 - 0.38 * t), height * t, 0.144 * Math.sin(t * 6.37));
  const levels = [-0.028, 0.019, 0.081, 0.237, 0.443, 0.625, 0.821, 1];
  const scale = young ? 0.537 : 0.86 + 0.304 * r();
  const radii = [0.684, 0.456, 0.397, 0.355, 0.281, 0.187, 0.113, 0.016].map((v) => v * scale);
  const spine = levels.map(trunk);
  b.stem(spine, radii, bark, 1, detail ? 10 : 5);
  shade.stem(spine, radii, bark, 1, 4);
  if (detail) {
    for (let i = 0; i < 5; i++) {
      const a = i * 2.399;
      b.stem(
        [trunk(0.032), radial(0.415 * scale, 0.151, a), radial(0.896 * scale, -0.108, a)],
        [0.211 * scale, 0.127 * scale, 0.041 * scale],
        bark,
        1,
        5
      );
    }
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39 + r() * 0.62,
        len = 0.161 + 1.285 * r();
      const p = trunk(0.148 + canopy * 0.74 * r());
      const tip = p.clone().add(radial(len, len * (r() - 0.56) * 0.975, a));
      b.stem([p, tip], [0.047, 0.015], tint(bark, 0.85), 1, 4);
      if (i % 3 === 0)
        b.stem([tip, tip.clone().add(radial(len * 0.474, 0.25 * len, a + 0.57))], [0.021, 0.009], bark, 1, 4);
    }
  }
  const branches = detail ? (compact ? 36 : 55) : 39;
  for (let j = 0; j < branches; j++) {
    const t = (j + r() * 0.853) / branches;
    const a = 2.39996 * j + r() * 0.83;
    const span = 0.812 + 0.198 * Math.sin(t * 4.28) + 0.157 * r();
    const length = width * span * (0.673 + 0.573 * r()) * (1 - Math.pow(t, open ? 2.56 : 1.13)) + 0.08;
    const c = tint(color, (0.816 + 0.326 * t) * (0.81 + 0.415 * r()));
    const root = trunk(canopy + t * (1 - canopy));
    const slope = -0.409 + 0.178 * r() + 0.193 * t;
    bough(b, root, a, length, slope, c, detail && !compact);
    const branch = radial(length, length * (slope + 0.22), a);
    shade.leaf(root, branch, radial(length * 0.28, 0, a + 1.57), c);
    shade.leaf(root, branch, point(0, length * 0.21, 0), c);
  }
  return b.finish(shade);
}

// Irregular rings keep the silhouette of the distant forest broken even when seen in reflection.
function farPine(r, k) {
  const b = new Growth(r),
    h = 14 + 6.84 * r(),
    radius = 1.89 + 1.49 * r(),
    n = 9;
  const crown = [0.18 + 0.094 * k, 0.319 + 0.041 * k, 0.177 + 0.031 * k];
  const base = 0.11 + r() * 0.275;
  b.stem([point(0, -0.8, 0), point(0.09, h * 0.73, 0)], [0.41, 0.091], [1.2, 1.1, 0.926], 1, 4);
  for (let i = 0; i <= 14; i++)
    for (let j = 0; j <= n; j++) {
      const t = i / 14,
        a = (tau * (j % n)) / n + i * 0.801;
      const shape = radius * (1 - t ** 1.21) * ((i % 2 ? 0.921 : 1.237) + 1.08 * (r() - 0.5));
      const height = h * (base + (1 - base) * t) + (r() - 0.57) * 2.281;
      const p = radial(shape, height, a);
      const v = b.vertex(
        p,
        tint(crown, (i % 2 ? 0.79 : 1.03) * (0.726 + 0.452 * r() + t * 0.278)),
        6,
        t,
        j / n
      );
      if (i && j) b.strip(v - n - 2, v - 1, v - n - 1, v);
    }
  return b.finish();
}

function stand({ route, distribute, compact }) {
  const tail = route.length;
  const model = randomStream(route.seed + 146);
  const species = [0, 1, 2, 3];
  const tall = species.map((i) => conifer(model, i, true, compact));
  const mid = species.map((i) => conifer(model, i, false, compact));
  const far = [0, 1, 2].map((i) => farPine(model, i));
  const r = randomStream(route.seed + 45);
  function plant(kind, k, d, s, scale) {
    if (route.creek) {
      const offset = s - route.creek;
      if (Math.abs(offset) < 11 && d > -32 && d < 24) return;
      if (d < 0 && d > -21 && offset > -32 && offset < 39) d -= 14;
    }
    if (route.timber && s > route.length + 15) {
      const offset = s - route.length;
      const window = 10 + Math.sin(d * 0.25 + offset * 0.149) * 4.27;
      if (Math.abs(d - offset * 0.405) < window && offset < 86) return;
    }
    const y = route.ground(d, s);
    if (y < route.water + 0.067) return;
    if (kind === 2 && Math.abs(d) < 58 && s < tail + 86) kind = 1;
    const group = [tall, mid, far][kind];
    distribute(
      group[k % group.length],
      route.path(s) + d,
      y,
      -s,
      scale,
      r() * tau,
      [206, 298, 568][kind],
      kind < 2
    );
  }
  return { r, plant, far };
}

// The exposed pines bend inland. Their low, uneven crowns leave a gap below the branches.
function shorePine(r, compact) {
  const b = new Growth(r);
  const shade = new Growth(() => 0.5);
  const h = 5.3 + 2.4 * r();
  const bark = [1.32, 1.03, 0.846];
  const needle = [0.216, 0.331, 0.216];
  const spine = (t) => point(-2.31 * t * t, h * t, 0.271 * Math.sin(t * 5));
  const trunk = [-0.07, 0.06, 0.29, 0.46, 0.69, 0.84, 1].map(spine);
  const radii = [0.46, 0.322, 0.241, 0.208, 0.152, 0.078, 0.012];
  b.stem(trunk, radii, bark);
  shade.stem(trunk, radii, bark, 1, 4);
  for (let j = 0; j < 11; j++) {
    const a = j * 2.397 + 0.53 * r();
    const t = 0.316 + 0.052 * j;
    const root = spine(t);
    const width = (2.76 + 0.77 * r()) * (1.24 - 0.77 * t);
    const side = radial(width, 0, a);
    const elbow = root
      .clone()
      .addScaledVector(side, 0.53)
      .add(point(-0.2, 0.683, 0));
    const tip = root
      .clone()
      .add(side)
      .add(point(-1.36, (1.11 - t) * 2.94 + 0.881 * r(), 0));
    b.stem([root, elbow, tip], [0.142, 0.101, 0.028], bark, 1, 5);
    const c = tint(needle, 0.694 + 0.398 * t + 0.201 * r());
    b.blob(tip, point(1.71, 0.672, 1.28), c, 6, 8, 5, 0.31);
    // The soft shadow needs the branch positions and the crown envelope only.
    shade.blob(tip, point(1.78, 0.836, 1.44), c, 6, 5, 3);
    for (let k = 0; k < (compact ? 5 : 10); k++) {
      const tuft = tip.clone().add(radial(0.52 + r() * 0.976, 0.714 * (r() - 0.33), k * 2.39));
      b.blob(
        tuft,
        point(0.727 + r() * 0.58, 0.27 + r() * 0.336, 0.517 + 0.419 * r()),
        tint(c, 0.826 + 0.483 * r()),
        6,
        6,
        4,
        0.37
      );
    }
  }
  return b.finish(shade);
}

export function coastline({ route, distribute, compact }) {
  const model = randomStream(route.seed + 146);
  const pine = [0, 1, 2].map(() => shorePine(model, compact));
  const ridge = [0, 1, 2].map((k) => farPine(model, k));
  const r = randomStream(route.seed + 45);
  function tree(d, s, k) {
    const high = d < -50;
    const trees = high ? ridge : pine;
    distribute(
      trees[Math.floor(r() * 3)],
      route.path(s) + d,
      route.ground(d, s),
      -s,
      k,
      (r() - 0.5) * 1.53,
      high ? 430 : 246,
      !high,
      !high
    );
  }
  for (let j = 0; j < 599; j++) {
    const s = -86 + (route.length + 96) * r();
    tree(-51 - r() * 77, s, 0.244 + 0.49 * r());
  }
  for (let s = -33; s < route.length; s += 1.8 + 4.93 * r()) {
    const gap = (s > 68 && s < 213) || (s > 307 && s < 414) || s > 481;
    tree(-(gap ? 30.3 : 7.7) - 17.6 * r(), s, 0.67 + 0.76 * r());
  }
  for (const [d, s, k] of [
    [-6, 9, 1.26],
    [9, 26, 0.93],
    [11, 29, 0.48],
    [-5, 60, 0.89],
    [-5.7, 218, 1.11],
    [6.8, 235, 0.86],
    [8.9, 239, 0.64],
    [-6.3, 273, 1.23],
    [-5.2, 296, 0.75],
    [-6.2, 435, 1.23],
    [-7.3, 442, 1.1],
    [-5.4, 472, 0.8],
    [-10, 576, 1.38],
    [-12.6, 581, 0.92],
    [-8, 598, 1.03]
  ])
    tree(d, s, k);
}

export function pinewood(layout) {
  const { route } = layout;
  const { r, plant } = stand(layout);
  const tail = route.length;
  for (const side of [-1, 1]) {
    for (let s = -53; s < tail + 124; s += 3.81 + 4.1 * r()) {
      const corridor =
        side < 0 && ((s > tail * 0.119 && s < tail * 0.524) || (s > tail * 0.537 && s < tail * 0.72));
      const d = (corridor ? 11.8 : 5.27) + r() * 4.86;
      if (route.clearing(side * d, s) > 0.276) continue;
      plant(0, Math.floor(r() * 2), side * d, s, 0.845 + r() * 0.363);
      if (r() < 0.297) plant(0, 3, side * (d + 0.82 + r() * 3.2), s + 1.76, 0.322 + r() * 0.6);
    }
    for (let s = -85; s < tail + 128; s += 1.17 + 1.54 * r()) {
      const d = side * (11.7 + r() * 24);
      if (route.clearing(d, s) > 0.43) continue;
      plant(1, Math.floor(r() * 3.488), d, s, 0.683 + r() * 0.621);
      if (r() < 0.291) plant(1, 3, d + side * (1.217 + r() * 3.6), s + 1.7, 0.295 + r() * 0.671);
    }
    for (let i = 0; i < 946; i++) {
      const d = side * (31 + r() * 127),
        s = -174 + r() * (tail + 387);
      if (route.clearing(d, s) > 0.24) continue;
      plant(2, Math.floor(r() * 3), d, s, 0.699 + r() * 0.897);
    }
  }
  for (let s = -29; s < 135; s += 2.33 + r() * 4.86) {
    const side = s < 46 && r() < 0.44 ? -1 : 1;
    plant(0, 3, side * (4.73 + r() * 1.38), s, 0.4 + r() * 0.59);
  }
  // The approach looks through a natural gap and across the full width of the meadow.
  for (let i = 0; i < 296; i++) {
    const s = tail + 41 + r() * 109,
      d = (r() - 0.5) * 106;
    plant(2, i % 3, d, s, 0.713 + r() * 0.612);
  }
  for (const [d, s, k, z] of [
    [-21, 2, 0, 1.25],
    [25, 8, 2, 1.22],
    [29, 7, 3, 0.87],
    [-22, 8, 3, 0.581],
    [-17, 16, 2, 1],
    [9, 27, 0, 1.109],
    [14, 26, 2, 1.137],
    [14, 23, 3, 0.752],
    [-7, 31, 0, 1.031]
  ]) {
    plant(0, k, d, tail + s, z);
  }
}

export function foothills(layout) {
  const { route, distribute } = layout;
  const { r, plant, far } = stand(layout);
  const tail = route.length;
  for (const [s, d] of [
    [27, 14],
    [63, -17],
    [87, -9],
    [126, 22],
    [140, 26],
    [199, -39],
    [228, 19],
    [269, -26],
    [302, 40],
    [331, 25],
    [409, -20],
    [463, 29],
    [484, -25],
    [517, 17],
    [558, -24],
    [611, -16]
  ]) {
    for (let i = 0; i < 4; i++) {
      const k = i === 0 ? 2 : i === 1 ? 1 : 3;
      plant(0, k, d + Math.sign(d) * r() * 6.41, s + 10 * r() - 5, 0.674 + r() * 0.41);
    }
  }
  for (let i = 0; i < 110; i++) {
    const s = -83 + r() * (tail + 152);
    const side = r() > 0.5 ? 1 : -1;
    const d = side * (31 + r() * 69);
    if (side > 0 && s > tail - 29) continue;
    for (let j = 0; j < 5; j++) {
      const y = s + 4 * j + 3 * r();
      plant(1, Math.floor(r() * 4), d + side * r() * 9.4, y, 0.54 + r() * 0.747);
    }
  }
  for (let i = 0; i < 1027; i++) {
    const s = -293 + r() * (tail + 846);
    const x = route.opposite(s) + 5 + r() * 83;
    const size = 0.57 + r() * 0.736;
    for (let j = 0; j < (i % 3 === 0 ? 5 : 1); j++) {
      const drift = j * 3.79,
        pos = s + drift;
      const dx = x + (r() - 0.5) * 8.36 + Math.sin(s / 78) * 7;
      if (route.farGround(dx, pos) < 0.5) continue;
      distribute(
        far[(i + j) % 3],
        dx,
        route.farGround(dx, pos) - 0.35,
        -pos,
        size * (0.653 + 0.476 * r()),
        r() * tau,
        1136
      );
    }
    plant(2, i % 3, -110 - 163 * r(), s, 0.793 + r() * 0.998);
  }
}
