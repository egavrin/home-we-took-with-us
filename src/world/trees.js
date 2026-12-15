import { Growth, point, radial, tint, tau } from './growth.js';
import { randomStream } from '../routes.js';

function leaves(b, center, size, color, n, scale = 0.24) {
  const r = b.random;
  for (let i = 0; i < n; i++) {
    const a = 2.4 * i + r() * 0.75;
    const elevation = (r() - 0.5) * Math.PI;
    const rim = Math.cos(elevation) * (0.74 + r() * 0.39);
    const pos = radial(rim, Math.sin(elevation) * 0.9, a)
      .multiply(size)
      .add(center);
    const angle = a + r() - 0.5;
    const leaf = scale * (0.48 + r() * 0.77);
    const tip = radial(leaf * 1.52, (r() - 0.48) * leaf * 2.88, angle);
    const side = radial(leaf * 0.62, leaf * (r() - 0.52), angle + 1.57);
    const k = (0.61 + 0.56 * r()) * (0.82 + 0.24 * Math.sin(elevation));
    b.leaf(pos, tip, side, tint(color, k));
  }
}

function crown(b, p, size, color, close, compact) {
  // Separate boughs break up the crown outline against the sky, including at mid distance.
  const r = b.random;
  b.blob(p, size.clone().multiplyScalar(0.79), tint(color, 0.823), 2, 8, 6, 0.48);
  const lobes = close ? 7 : 5;
  for (let i = 0; i < lobes; i++) {
    const a = 2.4 * i + r() * 0.71;
    const reach = radial(0.58 + 0.23 * r(), (i / (lobes - 1) - 0.322) * 1.21, a).multiply(size);
    const scatter = size.clone().multiplyScalar(0.366 + 0.226 * r());
    const hue = tint(color, 0.815 + 0.36 * r() + (0.074 * i) / lobes);
    const at = p.clone().add(reach);
    b.blob(at, scatter, hue, 2, 6, 4, 0.449);
    if (close) leaves(b, at, scatter, hue, compact ? 5 : 12, 0.168);
  }
}

function broadleaf(r, variant, close, compact) {
  const b = new Growth(r);
  const shade = new Growth(randomStream(31 + variant));
  const birch = variant === 1;
  const h = 10 + r() * 3.4;
  const trunk = birch ? [1.735, 1.665, 1.612] : [0.86, 0.79, 0.729];
  const c = [
    [0.373, 0.492, 0.178],
    [0.659, 0.66, 0.244],
    [0.264, 0.383, 0.166],
    [0.497, 0.477, 0.174]
  ][variant];
  const w = birch ? 1.98 : variant === 2 ? 3.18 : 3.72;
  const lean = (r() - 0.42) * 1.8;
  const centers = [
    point(0, -0.58, 0),
    point(0.03, 0.61, -0.04),
    point(lean * 0.22, 2.24, 0.15),
    point(lean * 0.47, h * 0.409, 0.12),
    point(lean * 0.67, h * 0.62, 0.016),
    point(lean, h * 0.904, -0.122)
  ];
  const thick = birch ? 0.73 : 1;
  const radii = [0.61, 0.368, 0.329, 0.205, 0.135, 0.049].map((v) => v * thick);
  b.stem(centers, radii, trunk, 1, close ? 10 : 5);
  shade.stem(centers, radii, trunk, 1, 4);
  const count = close ? 11 : 7;
  for (let i = 0; i < count; i++) {
    const a = i * 2.399 + r() * 0.38;
    const t = i / count;
    const height = h * (0.515 + 0.372 * t + 0.123 * r());
    const reach = (0.73 + r() * 0.39) * w * (1 - 0.41 * t);
    const start = centers[i < 4 ? 2 : 3];
    const p0 = radial(reach * 0.49, height * 0.76, a).add(point(lean * 0.43, 0, 0));
    const top = radial(reach, height, a).add(point(lean * 0.68, 0, 0));
    b.stem(
      [start, p0, top],
      [0.148, 0.091, 0.022].map((v) => v * thick),
      trunk,
      1,
      5
    );
    for (let k = 0; k < (close ? 3 : 1); k++) {
      const radius = w * (0.396 + r() * 0.192) * (close ? 1 : 1.55);
      const center = top
        .clone()
        .add(radial(k === 0 ? 0 : radius * 0.89, (r() - 0.45) * radius * 1.24, a + (k === 1 ? -1.54 : 1.53)));
      const size = point(
        radius * (0.78 + 0.3 * r()),
        radius * (birch ? 1.26 : 0.636 + 0.279 * r()),
        radius * 0.84
      );
      const color = tint(c, 0.87 + 0.27 * r());
      if (k) b.stem([p0, center], [0.063, 0.01], trunk, 1, 4);
      crown(b, center, size, color, close, compact);
      shade.blob(center, size, color, 2, 5, 3);
    }
  }
  if (close) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * tau;
      b.stem([centers[1], radial(0.36, 0.17, a), radial(0.79, -0.08, a)], [0.18, 0.117, 0.037], trunk, 1, 5);
    }
  }
  return b.finish(shade);
}

function willow(r, compact) {
  const b = new Growth(r);
  const shade = new Growth(randomStream(51));
  const h = 9.85 + r() * 1.34;
  const c = [0.477, 0.571, 0.233];
  const bark = [0.774, 0.735, 0.68];
  const trunk = [
    point(0, -0.62, 0),
    point(0.039, 0.574, 0.022),
    point(0.265, 1.881, 0.05),
    point(0.814, 3.376, -0.078),
    point(0.96, 4.78, 0.036),
    point(0.69, h * 0.737, 0.312)
  ];
  const radii = [0.704, 0.514, 0.433, 0.353, 0.236, 0.093];
  b.stem(trunk, radii, bark, 1, 14);
  shade.stem(trunk, radii, bark, 1, 5);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    b.stem([trunk[1], radial(0.62, 0.152, a), radial(0.855, -0.073, a)], [0.21, 0.136, 0.037], bark, 1, 6);
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399 + r() * 0.51;
    const t = i / 13;
    const reach = 2.91 + 2.03 * r() - 1.32 * t * t;
    const crown = h * (0.716 + 0.218 * t + 0.166 * r());
    const p1 = radial(reach * 0.41, crown * 0.65, a + 0.148).add(point(0.631, 0, 0));
    const p2 = radial(reach * 0.745, crown * 0.918, a - 0.081).add(point(0.731, 0, 0));
    const p3 = radial(reach, crown, a).add(point(0.771, 0, 0));
    b.stem([trunk[2 + (i % 3)], p1, p2, p3], [0.21, 0.164, 0.097, 0.022], bark, 1, 7);
    for (let j = 0; j < 3; j++) {
      const branch = p3.clone().add(radial(j ? 1.26 : 0, (r() - 0.44) * 1.4, a + (j === 1 ? -1.64 : 1.75)));
      const color = tint(c, 0.86 + 0.22 * r());
      const size = point(1.11 + r() * 0.66, 1.274 + 0.53 * r(), 1.183 + r() * 0.713);
      if (j) b.stem([p1, p2, branch], [0.096, 0.061, 0.021], bark, 1, 6);
      b.blob(branch, size, tint(color, 0.873), 2, 7, 5, 0.297);
      shade.blob(branch, size, color, 2, 5, 3);
      leaves(b, branch, size, color, compact ? 22 : 47, 0.247);
      const strings = compact ? 5 : 11;
      for (let k = 0; k < strings; k++) {
        const angle = a + (k / strings - 0.5) * 4.48;
        const span = 1.077 + 0.777 * r();
        const length = 2.16 + 3.592 * r();
        const bottom = Math.max(2.42 + r() * 0.89, branch.y - length);
        if (k % 3 === 0)
          shade.leaf(branch, radial(span, bottom - branch.y, angle), radial(0.35, 0, angle + 1.57), color);
        const hue = tint(color, 0.725 + r() * 0.437);
        const count = compact ? 9 : 16;
        const stem = [];
        for (let l = 0; l <= count; l++) {
          const v = l / count;
          const radius = span * (1 - Math.exp(-v * 5.961));
          const q = radial(
            radius,
            Math.sin(v * Math.PI) * 0.682 - v * (branch.y - bottom),
            angle + 0.108 * Math.sin(v * 4.78)
          ).add(branch);
          stem.push(q);
          if (!l) continue;
          const scale = (0.719 + r() * 0.482) * (1 - v * 0.43);
          const z = angle + Math.PI * (l % 2);
          const vec = radial(0.264 * scale, -0.628 * scale, z);
          const wide = radial((compact ? 0.111 : 0.073) * scale, 0.014, z + 1.57);
          b.leaf(q, vec, wide, tint(hue, 1.22 - v * 0.378));
          if (!compact && l % 2)
            b.leaf(
              q,
              radial(0.298 * scale, -0.379 * scale, z + 1.09),
              radial(0.044 * scale, 0.018, z + 2.66),
              tint(hue, 1.17 - v * 0.26)
            );
        }
        // Curved twig through the leaf chain. Rings share vertices along its length.
        const twigs = stem.filter((_, idx) => !(idx % 3));
        b.stem(
          twigs,
          twigs.map((_, j) => 0.018 * (1 - j / twigs.length)),
          tint(hue, 0.71),
          0,
          3
        );
      }
    }
  }
  return b.finish(shade);
}

function distantCopse(r, k) {
  const b = new Growth(r);
  const c = [
    [0.281, 0.384, 0.199],
    [0.378, 0.465, 0.225],
    [0.235, 0.337, 0.219],
    [0.477, 0.49, 0.203]
  ][k];
  for (let i = 0; i < 4; i++) {
    const h = 4.37 + r() * 6.96;
    const x = (i - 1.5) * 3.76,
      z = 2.7 * r();
    const crown = point(x, h * 0.57, z);
    b.stem([point(x, -0.52, z), crown], [0.371, 0.082], [0.735, 0.728, 0.727], 1, 4);
    b.blob(crown, point(3.55, h * 0.448, 3.31), tint(c, 0.721 + r() * 0.371), 2, 7, 5, 0.393);
    b.blob(crown.clone().add(point(1.81, -0.37, 0.145)), point(2.66, h * 0.362, 2.631), c, 2, 5, 4, 0.34);
    b.blob(
      crown.clone().add(point(-2.01, -1.34, 0.957)),
      point(2.69, h * 0.329, 2.771),
      tint(c, 0.831),
      2,
      5,
      4,
      0.45
    );
    b.blob(point(x - 1.6, 0.737, z - 1.125), point(3.82, 1.495, 3.89), tint(c, 1.08), 2, 6, 4, 0.49);
  }
  return b.finish();
}

export function riverside({ route, distribute, compact }) {
  const modelSeed = randomStream(route.seed + 58);
  const r = randomStream(route.seed + 815);
  const woods = [0, 1, 2, 3].map((k) => broadleaf(modelSeed, k, true, compact));
  const mid = [0, 1, 2, 3].map((k) => broadleaf(modelSeed, k, false, compact));
  const opposite = [0, 1, 2, 3].map((k) => distantCopse(modelSeed, k));
  const willows = Array.from({ length: 3 }, () => willow(modelSeed, compact));
  function plant(model, d, s, scale, angle, range = 278, shadow = true) {
    // Give the crane a clear sweep from the trees out over the water.
    if (d < 0 && ((s > -35 && s < 3) || (s > 112 && s < 193) || (s > 451 && s < 535))) {
      d = -13.6 + d * 0.63;
    }
    if (Math.abs(s - route.bridge - (route.path(s) + d - route.path(route.bridge)) * 0.092) < 8.6) s -= 12;
    const level = route.ground(d, s);
    if (level < route.water + 0.06) return;
    distribute(model, route.path(s) + d, level, -s, scale, angle, range, shadow);
  }
  // Leave a clear camera path on the bank for the travelling shot.
  const length = route.length;
  for (let s = -53; s < length + 69; s += 4.5 + r() * 5.6) {
    const corridor =
      (s > -34 && s < 3) ||
      (s > length * 0.125 && s < length * 0.52) ||
      (s > length * 0.53 && s < length * 0.735) ||
      Math.abs(s - length - 6.5) < 8;
    const d = -(corridor ? 11 : 6.4) - r() * 7.65;
    plant(woods[Math.floor(r() * 4)], d, s, 0.756 + r() * 0.55, r() * tau, 247);
  }
  for (let s = -86; s < length + 104; s += 1.38 + r() * 1.22) {
    const d = -(12 + r() * 56.5);
    plant(mid[Math.floor(r() * 4)], d, s, 0.63 + r() * 0.756, r() * tau, 422, d > -29);
  }
  for (const s of [-27, 13, 51, 84, 140, 186, 225, 257, 310, 451, 479, 516, length + 15.2]) {
    const d = (s < 0 || (s >= 76 && s <= 317) ? -11.782 : -4.95) - r() * 1.4;
    plant(willows[Math.floor(r() * 3)], d, s, 0.886 + 0.226 * r(), r() * 0.62 - 0.31, 228);
  }
  for (const s of [29, 78, 129, 301, 352, 448, 488]) {
    const d = Math.max(4.79, route.bank(s) - 1.5);
    plant(willows[Math.floor(r() * 3)], d, s, 0.861 + 0.247 * r(), r() - 0.52, 228);
  }
  // Birch groups make separate gaps for the road, the viaduct and the final meadow.
  for (const [where, side] of [
    [43, -6.2],
    [151, -9.6],
    [202, -6.6],
    [319, -12],
    [409, -5.7],
    [504, -11.3]
  ]) {
    for (let i = 0; i < 5; i++) {
      const d = side - 2.7 * r(),
        at = where + i * 1.98 + r() * 2;
      if ((at > 115 && at < 202) || (at > 451 && at < 535)) {
        const shift = -(11.3 + r() * 3);
        distribute(
          woods[1],
          route.path(at) + shift,
          route.ground(shift, at),
          -at,
          point(0.42 + r() * 0.13, 0.47 + 0.41 * r(), 0.377 + r() * 0.17),
          r() * tau,
          247,
          true
        );
      } else plant(woods[1], d, at, point(0.43, 0.58 + 0.31 * r(), 0.42), r() * tau, 247);
    }
  }
  for (let s = -273; s < length + 417; s += 4.24 + r() * 4.73) {
    for (let j = 0; j < 2; j++) {
      let pos = s + r() * 7;
      if (Math.abs(pos - route.bridge - 16) < 8) pos += 14;
      const x = route.opposite(pos) + 5 + j * 18 + r() * 15;
      distribute(
        opposite[Math.floor(r() * 4)],
        x,
        route.farGround(x, pos) - 0.42,
        -pos,
        point(0.85 + r() * 0.8, 0.629 + r() * 0.777, 0.94 + r() * 0.745),
        r() * tau,
        917
      );
    }
    const delta = route.opposite(s) + 4 + r() * 2.9;
    if (Math.abs(s - route.bridge - 16) < 9) continue;
    distribute(
      opposite[Math.floor(r() * 4)],
      delta,
      route.farGround(delta, s) - 0.6,
      -s,
      point(0.68 + r() * 0.37, 0.295 + r() * 0.371, 0.96 + r() * 0.81),
      1.2 + r() * 0.591,
      917
    );
    const d = -92 - r() * 93;
    plant(opposite[Math.floor(r() * 4)], d, s, 1.11 + r() * 0.755, r() * tau, 917, false);
  }
}
