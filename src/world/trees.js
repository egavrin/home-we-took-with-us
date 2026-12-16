import { Growth, point, radial, tint } from './growth.js';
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

// Curled, narrow willow blades. Signed texture coordinates keep the central vein
// and the drops of water attached to the blade as its branch moves.
function blade(b, base, yaw, scale, c) {
  const at = (d, h, w) =>
    base
      .clone()
      .add(radial(d * scale, -h * scale, yaw))
      .add(radial(w * scale, 0, yaw + 1.57));
  const k = b.vertex(base, tint(c, 0.647), 7, 0, 0);
  b.vertex(at(0.131, 0.087, -0.044), c, 7, -0.86, 0.243);
  b.vertex(at(0.124, 0.077, 0.044), tint(c, 0.917), 7, 0.86, 0.243);
  b.vertex(at(0.226, 0.288, -0.039), tint(c, 1.123), 7, -0.71, 0.644);
  b.vertex(at(0.197, 0.293, 0.051), c, 7, 0.71, 0.644);
  b.vertex(at(0.211, 0.484, 0.046), tint(c, 1.13), 7, 0, 1);
  b.triangles.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4, k + 4, k + 3, k + 5);
}

export function willow(r) {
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
      leaves(b, branch, size, color, 22, 0.247);
      const strings = 5;
      for (let k = 0; k < strings; k++) {
        const angle = a + (k / strings - 0.5) * 4.48;
        const span = 1.077 + 0.777 * r();
        const length = 2.16 + 3.592 * r();
        const bottom = Math.max(2.42 + r() * 0.89, branch.y - length);
        if (k % 3 === 0)
          shade.leaf(branch, radial(span, bottom - branch.y, angle), radial(0.35, 0, angle + 1.57), color);
        const hue = tint(color, 0.725 + r() * 0.437);
        const count = 9;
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
          blade(b, q, z, scale, tint(hue, 1.26 - v * 0.29));
          blade(b, q, z + 2.03, scale * 0.737, tint(hue, 0.968 + v * 0.214));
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
