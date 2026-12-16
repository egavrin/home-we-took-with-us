import { Growth, point, radial, tint, tau } from './growth.js';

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
