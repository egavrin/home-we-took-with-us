import { Growth, point, radial, tint, tau } from './growth.js';
import { smooth, randomStream } from '../routes.js';

export function sward(r, c, count) {
  const b = new Growth(r);
  for (let i = 0; i < count; i++) {
    const a = 2.4 * i + r();
    const foot = radial(0.216 * r(), -0.036, a);
    const reach = 0.19 + r() * 0.265;
    const hue = tint(c, 0.72 + r() * 0.645);
    const bend = 0.058 + r() * 0.132,
      width = 0.006 + r() * 0.013;
    const side = radial(width, 0, a + 1.57);
    const mid = foot.clone().add(radial(bend * 0.286, reach * 0.677, a));
    const top = foot.clone().add(radial(bend, reach, a));
    const j = b.vertex(foot.clone().add(side), tint(hue, 0.448), 4);
    b.vertex(foot.clone().sub(side), tint(hue, 0.467), 4);
    b.vertex(mid.clone().addScaledVector(side, 0.587), hue, 4);
    b.vertex(mid.clone().addScaledVector(side, -0.587), tint(hue, 0.91), 4);
    b.vertex(top, tint(hue, 1.176), 4);
    b.strip(j, j + 1, j + 2, j + 3);
    b.triangles.push(j + 2, j + 3, j + 4);
  }
  return b.finish();
}

function fern(r, close) {
  const b = new Growth(r);
  const c = [0.371, 0.536, 0.169];
  for (let i = 0; i < (close ? 10 : 7); i++) {
    const a = i * 2.39 + r() * 0.29,
      h = 0.25 + 0.298 * r(),
      w = 0.39 + 0.538 * r();
    const n = close ? 12 : 7;
    const stem = [];
    for (let j = 0; j <= n; j++) {
      const v = j / n,
        t = a + 0.164 * Math.sin(3.92 * v);
      const mid = radial(v * w, Math.sin(v * 2.36) * h - 0.04, t);
      stem.push(mid);
      if (!j) continue;
      for (const s of [-1, 1]) {
        const d = (0.178 + 0.035 * r()) * (1 - v * 0.799);
        b.leaf(
          mid,
          radial(d, 0.021, t + s * 1.122),
          radial(0.029, 0.008, t + s * 2.68),
          tint(c, 0.626 + v * 0.54 + r() * 0.141),
          4
        );
      }
    }
    b.stem(
      stem.filter((_, idx) => !(idx % 2)),
      stem.filter((_, idx) => !(idx % 2)).map((_, k) => 0.006 - k * 0.0006),
      tint(c, 0.7),
      4,
      3
    );
  }
  return b.finish();
}

export function wildflowers(r, kind, n) {
  const b = new Growth(r);
  const green = [0.394, 0.46, 0.137];
  for (let i = 0; i < n; i++) {
    const a = i * 2.399;
    const root = radial(0.044 + r() * 0.366, -0.024, a);
    const middle = root.clone().add(radial(0.058, 0.142 + r() * 0.11, a));
    const tip = middle.clone().add(radial(0.106, 0.132 + r() * 0.288, a));
    b.stem([root, middle, tip], [0.007, 0.005, 0.0028], green, 4, 3);
    b.leaf(middle, radial(0.115, 0.093, a + 0.98), radial(0.023, 0.002, a - 0.59), green, 4);
    if (kind === 0) {
      const tilt = r() - 0.5;
      for (let j = 0; j < 8; j++) {
        const angle = (j * tau) / 8;
        b.leaf(
          tip,
          radial(0.048, 0.014 + Math.cos(angle) * tilt * 0.086, angle),
          radial(0.014, 0, angle + 1.57),
          [1.13, 1.104, 0.957],
          5
        );
      }
      b.blob(tip, point(0.015, 0.014, 0.015), [1.21, 0.841, 0.168], 5, 5, 2, 0.073);
    } else {
      const c = kind === 1 ? [0.845, 0.472, 0.756] : [1.08, 0.785, 0.282];
      const peak = tip.clone().add(radial(0.043, 0.165, a));
      b.stem([tip, peak], [0.0036, 0.0015], green, 4, 3);
      // A tapering spire of cupped flowers around a leaning stem.
      for (let k = 0; k < 8; k++) {
        const axis = a + k * 2.4;
        const flower = tip.clone().lerp(peak, k / 7);
        const size = 0.033 * (1 - (0.411 * k) / 7);
        const rim = flower.clone().add(radial(size, size * (0.46 + (0.47 * k) / 7), axis));
        const shade = tint(c, 1 - r() * 0.244);
        const start = b.vertex(flower, tint(shade, 0.572), 5);
        for (let j = 0; j < 5; j++) {
          const theta = (j * tau) / 5;
          const p = rim
            .clone()
            .add(radial(size * 0.82 * Math.cos(theta), size * 0.657 * Math.sin(theta), axis + 1.57));
          if (j === 1) p.y += size * 0.45;
          b.vertex(p, tint(shade, j < 3 ? 1.13 : 0.765), 5);
          b.triangles.push(start, start + 1 + j, start + 1 + ((j + 1) % 5));
        }
      }
    }
  }
  return b.finish();
}

export function shrub(r, k, leaves = 92) {
  const b = new Growth(r);
  const c = k ? [0.386, 0.481, 0.174] : [0.313, 0.426, 0.184];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.398;
    const p = radial(0.37 + r() * 0.471, 0.312 + r() * 0.482, a);
    b.stem([point(0, -0.076, 0), p], [0.038, 0.011], [0.76, 0.7, 0.68], 1, 4);
    b.blob(p, point(0.358, 0.376, 0.399), tint(c, 0.888 + r() * 0.216), 2, 7, 5, 0.37);
    for (let j = 0; j < leaves; j++) {
      const theta = r() * tau;
      const base = p.clone().add(radial(0.253 + r() * 0.163, 0.584 * r() - 0.221, theta));
      b.leaf(
        base,
        radial(0.134, r() * 0.188, theta),
        radial(0.041, 0.032, theta + 1.57),
        tint(c, 0.84 + r() * 0.45)
      );
    }
  }
  return b.finish();
}

function outcrop(r) {
  const b = new Growth(r);
  for (let j = 0; j < 4; j++) {
    const s = j === 0 ? 0.73 : 0.18 + 0.438 * r();
    const pos = j === 0 ? point(0, -0.125, 0) : radial(0.648, -0.131, j * 2.39);
    b.blob(pos, point(s * 0.91, s * 0.717, s), [1.26, 1.208, 1.14], 3, 7, 5, 0.327);
  }
  return b.finish();
}

// Granite blocks split across the slope. A steep brow and a buried foot keep the strata distinct.
export function granite(r) {
  const b = new Growth(r);
  for (let block = 0; block < 3; block++) {
    const scale = block ? 0.58 + 0.33 * r() : 1;
    const rise = block ? 0.17 : 0.31,
      angle = block * 2.9 + r() * 0.72;
    const center = radial(block ? 0.64 : 0, rise, angle);
    const n = 10,
      m = 6,
      shape = 0.33 + r() * 0.37;
    const power = (a) => Math.sign(a) * Math.abs(a) ** shape;
    for (let i = 0; i <= m; i++) {
      const v = (i / m) * Math.PI,
        y = -power(Math.cos(v));
      const radius = power(Math.sin(v)) * (1.0 - 0.17 * y);
      for (let j = 0; j <= n; j++) {
        const a = ((j % n) * tau) / n + angle;
        const w = radius * (0.94 + 0.078 * Math.sin(a * 3 + v) + 0.114 * Math.cos(a * 4 - v * 0.6));
        const p = point(
          power(Math.cos(a)) * w + 0.147 * y,
          y * 0.818 + 0.13 * w * Math.sin(a - 0.69),
          power(Math.sin(a)) * w * 0.74 + 0.049 * y
        );
        p.multiplyScalar(scale).add(center);
        const hue = 0.884 + 0.263 * y + 0.051 * Math.sin(a * 4.12 + i * 2.99);
        const k = b.vertex(p, tint([1.13, 1.164, 1.18], hue), 3);
        if (i && j) b.strip(k - n - 2, k - 1, k - n - 1, k);
      }
    }
  }
  return b.finish();
}

export function verge({ route, distribute, compact }) {
  const r = randomStream(route.seed + 251);
  const blades = [
    sward(r, route.grass, compact ? 9 : 15),
    sward(r, [0.635, 0.622, 0.263], compact ? 9 : 16),
    sward(r, [0.328, 0.446, 0.174], compact ? 8 : 16)
  ];
  const flowers = [0, 1, 2].map((n) => wildflowers(r, n, compact ? 3 : 6));
  const greens = [fern(r, false), fern(r, true)];
  const bushes = [shrub(r, 0), shrub(r, 1)];
  const stones = [outcrop(r), outcrop(r)];
  const tail = route.length;
  const forest = route.timber > 0,
    meadow = route.mountains > 0;
  function place(model, d, s, size, range, reflect = false, shadow = false) {
    if (route.creek && Math.abs(s - route.creek) < 10.3 && Math.abs(d) < 4.03) return;
    const y = route.ground(d, s);
    if (y < route.water + 0.016 || !model) return;
    distribute(model, route.path(s) + d, y, -s, size, r() * tau, range, shadow, reflect);
  }
  if (route.viaduct) {
    const banks = [granite(r), granite(r)];
    for (const sign of [-1, 1]) {
      for (let s = 193; s < 514; s += 0.91 + r() * 1.12) {
        const d = sign * (59 + r() * 73);
        const y = route.ground(d, s);
        if (y < -1.5 || y > 17) continue;
        const k = 1.37 + r() * 4.55;
        distribute(
          banks[Number(r() > 0.5)],
          route.path(s) + d,
          y - k * 0.27,
          -s,
          point(k * 1.41, k, k * 1.93),
          r() * tau,
          269,
          false,
          true
        );
        if (y > 3) place(bushes[1], d + sign * 2.14, s, 2.447 + r() * 1.621, 237, true);
        for (let j = 0; j < (compact ? 3 : 6); j++) {
          const a = d + (r() - 0.5) * 8,
            u = s + (r() - 0.5) * 6.32;
          const h = route.ground(a, u);
          if (h < -0.319 || h > 16.4) continue;
          const size = 0.31 + r() ** 2 * 1.77;
          distribute(
            stones[j % 2],
            route.path(u) + a,
            h - 0.069,
            -u,
            point(1.124 * size, size, 1.43 * size),
            tau * r(),
            214,
            false,
            true
          );
        }
      }
    }
  }
  const pitch = compact ? 0.244 : 0.159;
  for (let s = -48; s < tail + 71; s += pitch) {
    for (const side of [-1, 1]) {
      const group = Math.sin(s * 0.315 + side) + Math.cos(s * 0.113 - side);
      for (let i = 0; i < (compact ? 8 : 13); i++) {
        const pos = s + r() * pitch * 1.6;
        const w = r() ** 1.58 * 5.25 - 0.246;
        const d = side * (route.width + w);
        const clear = 1 - 0.6 * smooth(tail - 20, tail - 1, s);
        const size = (0.26 + 0.78 * smooth(-0.32, 1.34, w)) * (0.741 + r() * 0.861) * (0.935 + 0.129 * group);
        const type = r() + (meadow ? 0.428 : forest ? -0.239 : side > 0 ? 0.37 : 0);
        place(
          blades[type < 0.31 ? 2 : type < 0.762 ? 0 : 1],
          d,
          pos,
          point(
            size * 1.12 + 0.175,
            size * clear * (forest ? 0.727 : meadow ? 1.26 : 1),
            size * 1.27 + 0.193
          ),
          compact ? 42 : 66
        );
      }
      if (r() < (meadow ? 0.298 : forest ? 0.104 : 0.171) && group > -0.558) {
        const d = side * (route.width + 0.39 + r() * 2.69);
        const type = r() < 0.533 ? 0 : group > 0.73 ? 1 : 2;
        place(flowers[type], d, s, 0.618 + r() * 0.714, compact ? 42 : 76);
      }
      if ((forest || side < 0) && r() < (forest ? 0.725 : 0.358)) {
        place(
          greens[Number(group > 0.61)],
          side * (route.width + 0.474 + r() * (forest ? 8 : 5)),
          s,
          0.713 + r() * 0.823,
          compact ? 47 : 72
        );
      }
    }
  }
  for (let s = -50; s < tail + 42; s += 1.17 + r() * 0.898) {
    const d = -route.width - 1.11 - r() * 5.28;
    const clear =
      (s > tail * 0.532 && s < tail * 0.724) || s > tail - 24 || (s > tail * 0.12 && s < tail * 0.518);
    const k = clear ? 0.45 : 0.96;
    place(bushes[Number(r() > 0.6)], d, s, k * (0.61 + 1.23 * r()), 106, true, true);
    if (r() < 0.331) place(stones[0], d - 0.73, s, k * (0.57 + r() * 0.919), 97, true, true);
    if (forest && s < tail - 33) {
      place(bushes[1], route.width + 2.18 + r() * 6.176, s, 0.718 + 1.328 * r(), 106, false, true);
      if (r() < 0.686)
        place(stones[1], route.width + 1.231 + r() * 8.26, s, 0.673 + r() * 1.14, 97, false, true);
    }
    if (route.bank && s < tail - 37) {
      const bank = route.bank(s);
      if (r() < 0.6) place(stones[1], bank - 1 - r() * 1.08, s, 0.447 + r() * 0.86, 88, true);
      if (r() < 0.174 && bank > 6.25) place(bushes[0], bank - 1.98, s, 0.67 + 0.59 * r(), 106, true, true);
    }
  }
  if (route.coast) {
    // Break the waterline into alternating sandy coves and low granite shelves.
    const reefs = [granite(r), granite(r)];
    for (let s = -28; s < tail + 10; s += 0.96 + 1.31 * r()) {
      const ledge = 0.61 * Math.sin(s / 14) + 0.31 * Math.sin(s / 5.26) + 0.276;
      if (ledge < 0.17) continue;
      const bank = route.bank(s);
      for (let j = 0; j < 3; j++) {
        const d = bank - 3.74 + (j + r()) * 4.3 * ledge;
        const size = (0.36 + 1.32 * r()) * ledge;
        const y = Math.max(-size * 0.73, route.ground(d, s) - 0.24 * size);
        distribute(
          reefs[j % 2],
          route.path(s) + d,
          y,
          -s,
          point(size, size * (0.58 + r() * 0.67), size * 1.54),
          r() * tau,
          235,
          true,
          true
        );
      }
    }
    for (let i = 0; i < (compact ? 4380 : 12100); i++) {
      const s = -24 + (tail + 39) * r();
      const d = r() < 0.49 ? -6.31 - 17.46 * r() : 5.85 + r() * (route.bank(s) - 6.85);
      if (route.ground(d, s) < 0.722) continue;
      const patch = Math.sin(s * 0.469 + d * 1.74) + Math.cos(s * 0.116 - d * 0.86);
      const size = 0.91 + 0.279 * patch;
      if (patch > 0.83 && i % 3 === 1)
        place(flowers[i % 4 === 1 ? 0 : 2], d, s, size * 0.864, compact ? 42 : 76);
      else place(blades[patch < -1 ? 2 : 0], d, s, point(2.34, size, 1.98), compact ? 42 : 66);
    }
    for (let i = 0; i < 114; i++) {
      const s = tail - 6 + r() * 11.6,
        d = 2.44 + r() * 3.94;
      place(flowers[i % 3 === 1 ? 2 : 0], d, s, 0.376 + 0.57 * r(), compact ? 42 : 76);
    }
  }
  if (route.id === 'river') {
    // Tall patches blend into the woodland floor, then break into small islands of reeds.
    for (let i = 0; i < (compact ? 6050 : 13900); i++) {
      const s = -41 + r() * (tail + 94),
        d = -5.4 - r() ** 1.25 * 23.6;
      const patch = 0.62 + 0.29 * Math.sin(s * 0.43 + d * 0.64) + 0.22 * Math.cos(d * 0.59 - s * 0.27);
      if (i % 13 === 1) place(greens[0], d, s, 0.49 + patch * 0.85, compact ? 47 : 72);
      else
        place(
          blades[i % 3 === 0 ? 0 : 2],
          d,
          s,
          point(2.3 + r(), patch * (0.44 + r() * 0.61), 2.64),
          compact ? 42 : 66
        );
    }
    for (let s = -22; s < tail + 12; s += 1.2 + r() * 2.9) {
      const d = -9.93 - r() * 13;
      const scale = 0.6 + r() * 1.14;
      place(bushes[Number(r() > 0.44)], d, s, scale, 106, true, true);
      if (r() < 0.59) place(stones[0], d + 1.15, s + r() * 3, scale * 1.2, 97, true, true);
    }
    for (let s = -33; s < tail + 5; s += 0.47 + r() * 0.39) {
      if (Math.abs(s - 229) < 2.1) continue;
      const d = route.bank(s) - 1.21;
      const patch = Math.sin(s * 0.348) + 0.6 * Math.cos(s * 0.196);
      if (d < 3.86) continue;
      if (patch < 0.11) {
        const x = d + r() * 0.81 - 0.26;
        const radius = 0.27 + 0.59 * r();
        distribute(
          stones[1],
          route.path(s) + x,
          route.water - 0.05,
          -s,
          point(radius, radius * (0.43 + 0.75 * r()), radius),
          r() * tau,
          97,
          true,
          true
        );
      } else {
        for (let i = 0; i < 5; i++) {
          const x = d + r() * 1.08 - 0.55,
            k = i % 2;
          const root = Math.max(route.water - 0.13, route.ground(x, s) - 0.036);
          distribute(
            blades[k],
            route.path(s) + x,
            root,
            -s - 0.61 * r(),
            point(1.66, 1.29 + patch * 0.61 + 0.48 * r(), 1.77),
            r() * tau,
            compact ? 42 : 66,
            false,
            false
          );
        }
      }
    }
  }
  if (meadow) {
    // At a bend, wheat-coloured blades give way to a lower blue-green pasture.
    for (let i = 0; i < (compact ? 4220 : 10680); i++) {
      const s = -35 + r() * (tail + 98),
        d = (r() - 0.47) * 87;
      if (Math.abs(d) < 6) continue;
      const tuft = (0.53 + 0.47 * Math.sin(0.253 * s + 0.327 * d)) * (0.86 + 0.317 * r());
      place(blades[tuft > 0.54 ? 0 : 1], d, s, point(2.84, 0.566 + 0.43 * tuft, 2.52), compact ? 45 : 81);
    }
    for (let s = 14; s < tail - 29; s += 4 + r() * 6) {
      const d = (r() > 0.5 ? -1 : 1) * (11.6 + r() * 19);
      const h = 0.63 + 0.51 * r();
      place(stones[0], d, s, point(h * 2.7, h * 1.526, h * 2.43), 97, false, true);
      if (r() < 0.7) place(bushes[1], d + 0.51, s + 1.23, h, 106, false, true);
    }
  }
  if (forest || meadow) {
    const count = compact ? 7371 : 16640;
    for (let i = 0; i < count; i++) {
      const side = r() > 0.5 ? 1 : -1;
      const s = -39 + r() * (tail + 98),
        d = side * (7 + r() ** 1.25 * (forest ? 15 : 24));
      const size = (0.6 + r() * 0.828) * (1.12 + 0.32 * Math.sin(s * 0.267 + d * 0.618));
      if (forest && i % 7 === 1) place(greens[0], d, s, size, compact ? 38 : 63);
      else
        place(
          blades[forest ? 2 : i % 2],
          d,
          s,
          point(2.84, size * (forest ? 0.622 : 1.074), 2.71),
          compact ? 45 : 81
        );
    }
    for (let i = 0; i < 1824; i++) {
      const d = (r() - 0.5) * 53,
        s = tail - 4 + 29 * r();
      if (Math.abs(d) < 4 && s < tail + 4) continue;
      if (i % 5 === 3) place(flowers[meadow ? 1 : 0], d, s, 0.693 + r() * 0.69, 64);
      else place(blades[i % 3], d, s, point(1.81, 0.59 + r() * 0.61, 1.63), 64);
    }
  }
  if (forest) {
    const lumps = [granite(r), granite(r), granite(r)];
    for (const [a, b, side] of [
      [-19, 13, -1],
      [9, 39, 1],
      [48, 79, -1],
      [76, 124, 1],
      [129, 163, 1],
      [157, 185, -1],
      [316, 347, 1]
    ]) {
      for (let s = a; s < b; s += 1.78 + 1.88 * r()) {
        const profile = Math.sin((Math.PI * (s - a)) / (b - a));
        const radius = 1.36 + r() * 1.95,
          height = 1.63 + (1.75 + r() * 2.46) * profile;
        const d = side * (7.2 + r() * 2.49 + radius + (side < 0 && s > 53 ? 5 : 0));
        place(lumps[Math.floor(r() * 3)], d, s, point(radius, height, radius * 1.52), 246, false, true);
        const toe = side * (4.42 + r() * 1.79);
        place(stones[0], toe, s + r() * 1.27, 0.53 + r() * 1.03, 97, false, true);
      }
    }
    // A fan of eroded granite frames the two drops. Leave the watercourse open.
    for (let j = 0; j < 24; j++) {
      const q = (j - 11.5) * 0.81,
        higher = Math.abs(q) < 4;
      const x = route.path(route.creek) + 17.97 + 1.91 * r();
      const tall = higher ? 6.26 + r() * 0.69 : 1.75 + r() * 2.9;
      distribute(
        lumps[j % 3],
        x,
        1.087,
        -route.creek + q,
        point(1.639 + r() * 0.681, tall, 1.64),
        r() * tau,
        246,
        true,
        true
      );
    }
    for (let i = 0; i < 19; i++) {
      const q = (i - 9) * 0.6;
      const x = route.path(route.creek) + 14.41 + r() * 0.88;
      const tall = Math.abs(q) > 2.8 ? 3.5 + r() * 2.1 : 2.825 + r() * 0.386;
      distribute(
        lumps[i % 3],
        x,
        route.water,
        -route.creek + q,
        point(1.15, tall, 1.38),
        r() * tau,
        246,
        true,
        true
      );
    }
    for (let j = 0; j < 43; j++) {
      const along = r() > 0.5 ? 1 : -1;
      const d = 10.4 + r() * 7.8,
        q = along * (2.94 + r() * 3.04);
      distribute(
        bushes[j % 2],
        route.path(route.creek) + d,
        route.ground(d, route.creek + q) - 0.18,
        -route.creek - q,
        0.7 + 0.82 * r(),
        r() * tau,
        106,
        true,
        true
      );
    }
    for (let j = 0; j < 152; j++) {
      const d = -33 + 47 * r(),
        s = route.stream(d) + (r() > 0.5 ? -1 : 1) * (1.68 + 2.86 * r());
      if (Math.abs(d) < 4.03) continue;
      const radius = 0.171 + r() * 0.857,
        y = Math.max(route.water - 0.15, route.ground(d, s));
      distribute(
        stones[j % 2],
        route.path(s) + d,
        y,
        -s,
        point(radius, radius * (0.73 + r() * 0.874), radius),
        r() * tau,
        97,
        true,
        true
      );
    }
    for (let j = 0; j < (compact ? 890 : 2254); j++) {
      const a = r() * tau,
        w = 3.5 + 35 * r();
      const d = 9 + Math.cos(a) * w,
        s = tail + 15 + Math.sin(a) * w;
      if (s < tail + 4 && Math.abs(d) < 3) continue;
      const patch = Math.sin(s * 0.64 - d * 0.63) + Math.cos(s * 0.46 + d * 0.26);
      const h = 0.49 + 0.46 * r();
      if (patch > 0.53 && j % 3 === 0) place(flowers[j % 5 === 1 ? 2 : 0], d, s, h + 0.41, 65);
      else place(blades[patch > 0.14 ? 1 : 0], d, s, point(2.06, h * 1.07, 2.4), 65);
    }
  }
  for (let i = 0; i < 1127; i++) {
    const d = (r() - 0.5) * 23,
      s = tail - 8 + 26 * r(),
      h = 0.31 + r() * 0.81;
    if (s < tail + 2.55 && Math.abs(d) < 2.091) continue;
    const short = 1 - 0.67 * (1 - smooth(1.7, 5, Math.abs(d))) * (1 - smooth(tail, tail + 6, s));
    if (r() < 0.128) place(flowers[0], d, s, short * h, compact ? 42 : 76);
    else place(blades[Number(r() > 0.5)], d, s, point(1.43, h * short, 1.337), compact ? 42 : 66);
  }
}

export function skerries({ route, distribute, compact }) {
  const r = randomStream(route.seed + 354);
  const ledges = [granite(r), granite(r), granite(r)],
    stone = outcrop(r),
    scrub = shrub(r, 1, compact ? 5 : 15);
  const scatter = (model, d, s, size, yoff, range, shadow) => {
    const y = route.ground(d, s);
    if (y < -1.87) return;
    distribute(model, route.path(s) + d, y - yoff, -s, size, r() * tau, range, shadow, true);
  };
  for (const [x, z, radius] of route.islands) {
    for (let j = 0; j < 51; j++) {
      const a = tau * r(),
        d = x + Math.sin(a) * radius * 0.76,
        s = z + Math.cos(a) * radius * 0.929;
      const k = 0.777 + r() * 2.298;
      scatter(ledges[j % 3], d, s, point(k * 1.621, k, k * 1.73), k * 0.341, 236, true);
    }
  }
  for (const side of [-1, 1]) {
    for (let s = -26; s < route.length + 52; s += 0.53 + r() * 2.13) {
      if (side > 0 && ((s < 16 && s > -10) || (s > 438 && s < 461))) continue;
      const edge = route.shore(side, s);
      const n = 0.37 + 2.01 * r();
      scatter(
        ledges[Math.floor(3 * r())],
        side * (edge + r() * 3.21),
        s,
        point(n * 1.41, n * 0.93, n * 1.63),
        n * 0.298,
        186,
        true
      );
      for (let j = 0; j < (compact ? 2 : 5); j++) {
        const d = side * (edge + 5.38 * r() - 1.6);
        scatter(stone, d, s - 0.91 + 2 * r(), 0.2 + 0.674 * r(), 0.064, 126, false);
      }
      for (let j = 0; j < 2; j++)
        scatter(scrub, side * (edge + 2.83 + r() * 5), s + r() * 4, 0.719 + r() * 1.14, 0.051, 176, false);
    }
  }
  // Shallow banks carry rushes. Larger shrubs stay behind the moorings and the cottages.
  const dune = sward(r, [0.522, 0.535, 0.248], compact ? 9 : 17);
  const reed = sward(r, [0.471, 0.495, 0.212], compact ? 7 : 13);
  const frond = fern(r, false);
  const flowers = wildflowers(r, 0, compact ? 3 : 6);
  for (const sign of [-1, 1]) {
    for (let s = -35; s < route.length + 68; s += 0.53 + r() * 0.68) {
      const edge = route.shore(sign, s);
      if (edge > 97) continue;
      const quay = sign > 0 && (Math.abs(s) < 2.1 || Math.abs(s - route.length) < 2.1);
      const town = sign > 0 && (s < 59 || s > 402);
      if (quay) continue;
      const density = 0.78 + 0.22 * Math.sin(s * 0.37) + 0.19 * Math.sin(s * 1.07);
      for (let j = 0; j < (compact ? 7 : 14) * density; j++) {
        const d = sign * (edge + 0.32 + r() ** 1.89 * 7.75),
          u = s + r() * 0.951;
        const y = route.ground(d, u);
        if (y < 0.016 || y > 9) continue;
        const k = 0.74 + 0.87 * r();
        const c = y < 0.437 ? reed : dune;
        scatter(
          c,
          d,
          u,
          point(1.63 * k, k * (y < 0.437 ? 1.77 : 1.04), 1.53 * k),
          0.038,
          compact ? 58 : 86,
          false
        );
      }
      if (s < -4 || s > 5) {
        const inset = town ? 9.97 : 3.3;
        const d = sign * (edge + inset + 6.734 * r());
        if (route.ground(d, s) > 0.276) {
          const k = (0.424 + r() * 1.25) * density;
          scatter(scrub, d, s, point(1.683 * k, 1.421 * k, 1.567 * k), 0.11, 179, true);
          if (r() > 0.634) scatter(frond, d - sign, s + 1.348, 1.26 * r() + 1.423, 0.05, 79, false);
        }
      }
      if (town && r() < 0.827) {
        const d = sign * (edge + 1.304 + 1.587 * r());
        if (route.ground(d, s) > 0.209) scatter(flowers, d, s, 0.713 + 1.292 * r(), 0.02, 83, false);
      }
    }
  }
}
