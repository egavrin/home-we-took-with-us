import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  oval,
  tube,
  ring,
  disk,
  paint,
  assemble,
  surface,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { randomStream } from '../routes.js';
const { sin, cos, PI } = Math;
const both = [-1, 1];

// The counter, orchard and tea tray all use the same local materials.
export function pantry(maps, shade) {
  function enamel(color, metal = 0.08) {
    return paint(color, 0.322, metal, { roughnessMap: maps.enamel, bumpMap: maps.powder, bumpScale: 0.001 });
  }
  const leather = paint(0x986039, 0.911, 0, { map: maps.oak });
  const green = paint(0x427931, 0.777, 0, { side: T.DoubleSide });
  const yellow = paint(0xdaba54, 0.82, 0, { side: T.DoubleSide });
  const red = paint(0xcb3417, 0.29, 0.087, {
    map: maps.enamel,
    roughnessMap: maps.powder,
    bumpMap: maps.gravel,
    bumpScale: 0.0011
  });
  const blush = paint(0xf6a628, 0.273, 0, { bumpMap: maps.gravel, bumpScale: 0.0007 });
  return {
    leather,
    green,
    yellow,
    red,
    blush,
    shadeUnder: shade,
    teal: enamel(0x256662),
    saffron: enamel(0xec853e),
    cream: enamel(0xffedc4),
    dark: enamel(0x333739, 0.482),
    brass: enamel(0xf5b95a, 0.61),
    brown: paint(0xd0803c, 0.72, 0, { map: maps.oak }),
    crust: paint(0xd3762c, 0.542, 0, {
      map: maps.gravel,
      bumpMap: maps.gravel,
      bumpScale: 0.0026,
      side: T.DoubleSide
    }),
    dough: paint(0xffbd66, 0.629, 0, {
      map: maps.gravel,
      bumpMap: maps.gravel,
      bumpScale: 0.0026,
      side: T.DoubleSide
    }),
    jam: paint(0xa7350a, 0.293, 0, { bumpMap: maps.gravel, bumpScale: 0.0037 }),
    tea: paint(0xae4917, 0.137, 0.16),
    apron: paint(0xffedc8, 0.839, 0, { map: maps.knit }),
    shade: paint(0xd6592a, 0.926, 0, { map: maps.knit, side: T.DoubleSide }),
    fabric: paint(0xffedba, 0.892, 0, { map: maps.knit, side: T.DoubleSide }),
    glass: paint(0x91805d, 0.261, 0.227, {
      map: maps.siding,
      emissive: 0xff9f33,
      emissiveIntensity: 0.293,
      emissiveMap: maps.varnish
    }),
    bulb: paint(0xffe7a4, 0.379, 0, { emissive: 0xffae3e, emissiveIntensity: 1.39 })
  };
}

export function shade(root, m, x, y, z, w, d) {
  const spot = new T.Mesh(new T.PlaneGeometry(w, d), m.shadeUnder);
  spot.rotation.x = -H;
  spot.position.set(x, y + 0.001, z);
  root.add(spot);
  return spot;
}

export function fruit(root, m, at, scale = 1, gold = false) {
  const g = group(root, at);
  g.scale.setScalar(scale);
  const c = gold ? m.blush : m.red;
  surface(g, c, 24, 16, (u, v) => {
    const a = TAU * u,
      t = (v - 0.5) * Math.PI;
    const r = 0.052 * cos(t) * (1 + 0.172 * sin(t) + 0.031 * sin(5 * a));
    const h = 0.053 * sin(t) - 0.014 * Math.pow(v, 12) + 0.007 * Math.pow(1 - v, 13);
    return [r * cos(a), h, -r * sin(a), u, v];
  });
  bar(g, m.leather, [0, 0.034, 0], [0.011, 0.078, -0.004], 0.0032, 0.0023, 6);
  oval(g, m.green, [0.028, 0.066, 0.002], [0.028, 0.003, 0.012], [-0.273, 0, -0.196], 10);
  return g;
}

// A glazed, scored top with a paler seam just above the baking sheet.
export function bun(root, m, x, y, z) {
  const g = group(root, [x, y, z]);
  surface(g, m.crust, 21, 10, (u, v) => {
    const a = TAU * u,
      r = sin(PI * v) * (1 + 0.045 * sin(a * 5 + 2 * v));
    return [0.087 * r * sin(a), 0.041 - 0.042 * cos(PI * v), 0.064 * r * cos(a)];
  });
  for (const i of [-1, 0, 1]) {
    const x = i * 0.037;
    tube(
      g,
      m.dough,
      [
        [-0.012 + x, 0.069 - i * i * 0.003, -0.032],
        [x, 0.083 - i * i * 0.004, -0.003],
        [0.012 + x, 0.07 - i * i * 0.005, 0.03]
      ],
      0.0048,
      false,
      8,
      5
    );
  }
  for (let i = 0; i < 17; i++) {
    const a = i * 2.39,
      r = Math.sqrt(i + 1) * 0.172;
    oval(
      g,
      i % 3 ? m.cream : m.leather,
      [0.081 * r * sin(a), 0.041 + 0.042 * Math.sqrt(1 - r * r), 0.058 * r * cos(a)],
      [0.0014, 0.0011, 0.0034],
      [0.4 * r * cos(a), a, -0.55 * r * sin(a)],
      5
    );
  }
  return g;
}

export function pie(root, m, x, y, z, size = 1, rolls = false) {
  const g = group(root, [x, y, z]);
  g.scale.setScalar(size);
  shade(g, m, 0, 0, 0, 0.473, 0.469);
  disk(g, m.cream, [0, 0.009, 0], 0.176, 0.016, null, 0.136, 48);
  ring(g, m.teal, [0, 0.017, 0], 0.159, 0.003, [H, 0, 0], 48);
  ring(g, m.brass, [0, 0.017, 0], 0.148, 0.0019, [H, 0, 0], 48);
  if (rolls) {
    for (const [x, z, r] of [
      [-0.066, 0.041, -0.06],
      [0.071, 0.035, 0.16],
      [-0.003, -0.069, -0.46]
    ]) {
      const loaf = bun(g, m, x, 0.019, z);
      loaf.rotation.y = r;
      loaf.scale.setScalar(0.813);
      shade(g, m, x, 0.018, z, 0.147, 0.117);
    }
    return g;
  }
  disk(g, m.dough, [0, 0.034, 0], 0.135, 0.038, null, 0.127, 40);
  oval(g, m.jam, [0, 0.047, 0], [0.131, 0.024, 0.131], null, 24);
  for (let i = 0; i < 41; i++) {
    const a = (TAU * i) / 41;
    oval(
      g,
      m.dough,
      [0.126 * sin(a), 0.058, 0.126 * cos(a)],
      [0.017, 0.012, 0.014],
      [0.371, a + 0.495, 0.033],
      7
    );
  }
  for (const s of both)
    for (let k = -3; k <= 3; k++) {
      const d = 0.0327 * k,
        h = Math.sqrt(0.124 ** 2 - d * d);
      const lattice = group(g, [0, 0, 0], [0, s * 0.784, 0]);
      surface(lattice, m.dough, 3, 14, (u, v) => {
        const x = d + 0.0152 * (u - 0.5),
          z = (v - 0.5) * h * 2;
        return [
          x,
          0.077 -
            (0.021 * (x * x + z * z)) / 0.0154 +
            0.0029 * s * cos((z / 0.0327 + k) * Math.PI) +
            0.0027 * sin(Math.PI * u),
          z
        ];
      });
    }
  return g;
}

export function cup(root, m, at, glaze = m.cream) {
  const g = group(root, at);
  shade(g, m, 0, 0, 0, 0.164, 0.162);
  disk(g, glaze, [0, 0.05, 0], 0.047, 0.098, null, 0.043, 28);
  ring(g, m.teal, [0, 0.101, 0], 0.046, 0.003, [H, 0, 0], 26);
  disk(g, m.tea, [0, 0.0997, 0], 0.042, 0.002, null, 0.042, 27);
  tube(
    g,
    glaze,
    [
      [0.035, 0.082, 0],
      [0.068, 0.084, 0],
      [0.079, 0.054, 0],
      [0.067, 0.023, 0],
      [0.039, 0.026, 0]
    ],
    0.006,
    false,
    15,
    7
  );
  ring(g, m.brass, [0, 0.014, 0], 0.043, 0.0021, [H, 0, 0], 25);
}

export function crate(g, m, x, y, z, amount) {
  const box = group(g, [x, y, z]);
  if (!y) shade(box, m, 0, 0.008, 0, 1.087, 0.731);
  block(box, m.brown, [0, 0.012, 0], [0.559, 0.023, 0.386]);
  for (const s of both) {
    for (const k of both) block(box, m.leather, [s * 0.257, 0.121, k * 0.162], [0.026, 0.256, 0.028]);
    for (let i = 0; i < 3; i++) {
      block(box, m.brown, [0, 0.043 + 0.078 * i, s * 0.187], [0.567, 0.061, 0.019]);
      block(box, m.leather, [s * 0.276, 0.043 + 0.078 * i, 0], [0.017, 0.06, 0.379]);
      for (const sign of both)
        disk(box, m.brass, [sign * 0.257, 0.049 + 0.078 * i, s * 0.196], 0.0042, 0.002, [H, 0, 0], 0.0042, 7);
    }
  }
  for (let i = 0; i < amount; i++) {
    const a = i % 4,
      b = Math.floor(i / 4);
    const plump = (i % 3) * 0.039 + 1.068;
    const apple = fruit(
      box,
      m,
      [(a - 1.5) * 0.123, 0.192 + 0.017 * sin(i * 7.22), 0.115 * (b - 1)],
      plump,
      i % 5 === 1
    );
    apple.rotation.set(0.37 * sin(i), i * 2.39, 0.31 * cos(i));
  }
  return box;
}

export function orchard(stage, m, maps) {
  const garden = group(stage);
  const bark = paint(0x796049, 0.936, 0, { map: maps.bark, bumpMap: maps.bark, bumpScale: 0.025 });
  const leaves = group(stage),
    fresh = group(stage);
  const colors = [0xfac033, 0xdd6530, 0x939136, 0xe68822].map((color) =>
    paint(color, 0.837, 0, { side: T.DoubleSide, map: maps.noise })
  );
  const r = randomStream(496317);
  const blades = [0x747a2f, 0x64592b, 0x858439, 0xb5ab59].map((c) =>
    paint(c, 0.89, 0, { side: T.DoubleSide })
  );
  // Tapered boughs, leaf curls and fruit clusters are built once, then batched.
  for (const [x, z, height] of [
    [-7.149, 1.203, 1],
    [-9.435, -2.36, 1.194],
    [-8.37, 5.783, 0.929],
    [7.87, -4.59, 1.23],
    [9.037, 4.728, 1.14]
  ]) {
    shade(garden, m, x, 0.047, z, 2.573, 2.525);
    const foot = group(garden, [x, -0.16, z]);
    foot.scale.setScalar(height);
    bar(foot, bark, [0, -0.12, 0], [0.122, 1.21, 0.002], 0.221, 0.133, 10);
    for (let k = 0; k < 8; k++) {
      const a = k * 2.399 + r() * 0.365;
      const p = [0.061, 0.937 + 0.078 * k, 0],
        q = [0.746 * cos(a), 1.68 + 0.107 * k, 0.746 * sin(a)];
      bar(foot, bark, p, q, 0.108, 0.069);
      const short = [0.061 + (k - 4) * 0.03, 1.312, 0];
      if (k < 4) bar(foot, bark, [0, 0.887, 0], short, 0.088, 0.036, 7);
      for (let j = 0; j < 4; j++) {
        const angle = a + 0.427 * (j - 1.62);
        const length = 1.19 + r() * 0.834;
        const tip = [length * cos(angle), 1.883 + 0.147 * k + 0.52 * r(), length * sin(angle)];
        bar(foot, bark, q, tip, 0.05, 0.011, 7);
        if (k % 2 === 0 && j % 2)
          oval(
            fresh,
            j === 3 ? m.blush : m.red,
            [x + tip[0] * height, tip[1] * height - 0.295, z + tip[2] * height],
            [0.08, 0.087, 0.082],
            null,
            9
          );
        for (let l = 0; l < 38; l++) {
          const a = r() * TAU,
            d = 0.698 * Math.sqrt(r());
          const xx = x + height * (tip[0] + d * sin(a)),
            yy = height * (tip[1] - 0.46 + r() * 0.868),
            zz = z + height * (tip[2] + d * cos(a));
          const size = (0.081 + r() * 0.081) * height;
          const material = colors[(l + j + Math.floor(r() * 5)) % 4];
          const tilt = r() - 0.71;
          surface(leaves, material, 2, 2, (u, v) => {
            const w = (2 * u - 1) * size * 0.536 * (0.019 + sin(v * Math.PI));
            return [
              xx + size * (2 * v - 1) * sin(a) + w * cos(a),
              yy + size * (tilt * (2 * v - 1) - 0.37 * (u - 0.5) ** 2 + 0.21 * sin(v * Math.PI)),
              zz + size * (2 * v - 1) * cos(a) - w * sin(a)
            ];
          });
        }
      }
    }
  }
  for (let i = 0; i < 317; i++) {
    const x = (i % 2 ? 1 : -1) * (5.227 + 5.734 * r()),
      z = -3.6 + r() * 9.657;
    const h = 0.065 + 0.19 * r() ** 2;
    for (let k = 0; k < 8; k++) {
      const a = 2.399 * k + i,
        radius = 0.13 * r(),
        dx = sin(a),
        dz = cos(a);
      const blade = h * (0.39 + r() * 0.71);
      surface(garden, blades[(k + i) % 4], 1, 2, (u, v) => {
        const offset = radius + v * v * blade * 0.586,
          edge = 0.028 * (u - 0.5) * (1 - v * v);
        return [x + offset * dx + edge * dz, 0.022 + blade * v, z + offset * dz - edge * dx];
      });
    }
  }
  for (let i = 0; i < 13; i++) {
    const x = -9.526 + 4.71 * r(),
      z = 3.67 + r() * 3.92;
    const h = 0.075 + 0.083 * r();
    disk(garden, m.cream, [x, h * 0.5, z], 0.022, h, [0, 0, 0.127], 0.029, 8);
    oval(garden, m.red, [x, h, z], [0.078, 0.053, 0.077], null, 10);
    for (let j = 0; j < 6; j++)
      oval(
        garden,
        m.cream,
        [x + 0.041 * cos(j * 2.399), h + 0.043, z + 0.04 * sin(j * 2.399)],
        [0.008, 0.006, 0.008],
        null,
        5
      );
  }
  assemble(garden, 'Old orchard and mushrooms');
  assemble(leaves, 'Orchard foliage');
  assemble(fresh, 'Russets in the branches');
  return (season) => {
    fresh.visible = season.y > 0.35;
    leaves.visible = season.z < 0.687;
    colors.forEach((c, i) => {
      c.color
        .setHex([0x86a433, 0x689542, 0xaab945, 0x708639][i])
        .lerp(new T.Color([0xffc549, 0xd95623, 0xa3a433, 0xe77414][i]), season.y);
      c.emissive.copy(c.color).multiplyScalar(0.164);
    });
  };
}

export function buffet(stage, m) {
  const g = group(stage);
  // The retired coach keeps its roof, springs, lamp brackets and brass handrails.
  block(g, m.dark, [0, -0.026, 0], [8.46, 0.363, 2.139]);
  for (const s of both) {
    const z = s * 1.168;
    for (const x of [-3.34, -2.561, 2.561, 3.34]) {
      disk(g, m.dark, [x, 0.162, z], 0.369, 0.137, [H, 0, 0], 0.369, 24);
      ring(g, m.brass, [x, 0.162, z + s * 0.082], 0.323, 0.021, null, 21);
      disk(g, m.teal, [x, 0.162, z + s * 0.084], 0.212, 0.052, [H, 0, 0], 0.212, 19);
    }
    block(g, m.teal, [0, 0.477, z], [8.627, 0.912, 0.108], 0.046);
    for (const y of [0.137, 0.814, 0.904]) block(g, m.brass, [0, y, z * 1.056], [8.614, 0.027, 0.039]);
    for (let j = -4; j <= 4; j++) {
      block(g, m.leather, [j * 1.043, 0.477, z * 1.054], [0.053, 0.701, 0.072]);
      if (j >= -1 && j <= 1 && s === 1) continue;
      block(g, m.cream, [j * 1.043, 1.774, z], [0.121, 1.717, 0.187]);
    }
    for (const x of [-3.65, -2.607, 2.607, 3.65]) {
      block(g, m.brown, [x, 1.675, z], [0.991, 1.442, 0.101]);
      block(g, m.glass, [x, 1.677, z * 1.053], [0.816, 1.21, 0.022]);
      for (const y of [1.73, 2.101]) block(g, m.leather, [x, y, z * 1.079], [0.889, 0.039, 0.037]);
      block(g, m.leather, [x, 1.688, z * 1.079], [0.042, 1.209, 0.033]);
    }
    block(g, m.teal, [0, 2.471, z], [8.62, 0.243, 0.201]);
    block(g, m.brass, [0, 2.37, z * 1.074], [8.55, 0.026, 0.057]);
    block(g, m.teal, [s * 4.29, 1.31, 0], [0.128, 2.72, 2.512]);
    block(g, m.saffron, [s * 4.365, 1.198, 0.224], [0.046, 2.297, 1.02], 0.021);
    block(g, m.brown, [s * 4.43, 1.53, 0.223], [0.037, 0.932, 0.87]);
    block(g, m.apron, [s * 4.46, 1.53, 0.224], [0.033, 0.82, 0.776]);
    for (const x of [-0.61, 1.03]) bar(g, m.brass, [s * 4.51, 0.747, x], [s * 4.51, 1.731, x], 0.024);
    for (let i = 0; i < 5; i++)
      oval(g, m.bulb, [s * (0.372 + i * 0.434), 2.412, 1.381], [0.041, 0.048, 0.045], null, 8);
  }
  const canopy = surface(g, m.dark, 32, 1, (u, v) => [
    8.963 * (v - 0.5),
    2.49 + 0.473 * sin(u * Math.PI),
    -1.448 * cos(u * Math.PI),
    4 * v,
    u
  ]);
  canopy.material.side = T.DoubleSide;
  for (let k = -3; k <= 3; k++) {
    const x = 1.17 * k;
    disk(g, m.dark, [x, 3.059, 0], 0.116, 0.267, null, 0.127, 12);
    disk(g, m.brass, [x, 3.183, 0], 0.157, 0.056, null, 0.148, 12);
  }
  block(g, m.leather, [0, 0.949, 1.243], [4.408, 0.126, 0.79], 0.024);
  block(g, m.brown, [0, 1.019, 1.242], [4.468, 0.048, 0.829], 0.017);
  block(g, m.leather, [0, 1.231, -1.14], [4.476, 2.417, 0.157]);
  for (let i = 0; i < 3; i++) {
    const y = 1.246 + i * 0.389;
    block(g, m.brown, [0, y, -0.893], [4.128, 0.054, 0.369]);
    for (let j = 0; j < 13; j++) {
      const x = (j - 6) * 0.284;
      const h = 0.169 + 0.036 * sin(j * 23 + i);
      disk(g, j % 2 ? m.jam : m.saffron, [x, y + h * 0.5 + 0.021, -0.907], 0.069, h, null, 0.076, 11);
      disk(g, j % 3 ? m.cream : m.teal, [x, y + h + 0.031, -0.907], 0.074, 0.039, null, 0.076, 12);
      block(g, m.apron, [x, y + 0.116, -0.83], [0.088, 0.054, 0.009]);
    }
  }
  for (let j = 0; j < 7; j++) shade(g, m, (j - 3) * 1.21, 0.008, 0.427, 3.8, 3.349);
  const urn = group(g, [1.404, 1.049, 1.221]);
  shade(urn, m, 0, -0.004, 0, 0.739, 0.724);
  disk(urn, m.dark, [0, 0.053, 0], 0.166, 0.084, null, 0.195, 32);
  disk(urn, m.brass, [0, 0.103, 0], 0.211, 0.057, null, 0.167, 32);
  disk(urn, m.brass, [0, 0.338, 0], 0.209, 0.408, null, 0.199, 30);
  for (const y of [0.054, 0.124, 0.505, 0.598]) ring(urn, m.brown, [0, y, 0], 0.197, 0.016, [H, 0, 0], 25);
  disk(urn, m.brass, [0, 0.559, 0], 0.113, 0.088, null, 0.211, 24);
  for (const height of [0.175, 0.211, 0.469]) ring(urn, m.brass, [0, height, 0], 0.206, 0.006, [H, 0, 0], 35);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32;
    oval(urn, m.brass, [0.203 * sin(a), 0.348, 0.203 * cos(a)], [0.016, 0.134, 0.009], [0, a, 0], 8);
  }
  disk(urn, m.dark, [0, 0.657, 0], 0.093, 0.165);
  oval(urn, m.brown, [0, 0.769, 0], [0.063, 0.045, 0.063]);
  for (const s of both) ring(urn, m.brass, [s * 0.213, 0.361, 0.012], 0.068, 0.018);
  tube(
    urn,
    m.brass,
    [
      [0, 0.219, 0.138],
      [0, 0.205, 0.28],
      [0, 0.17, 0.312]
    ],
    0.018
  );
  bar(urn, m.brass, [0, 0.186, 0.265], [0, 0.302, 0.265], 0.012);
  bar(urn, m.brown, [-0.061, 0.308, 0.265], [0.061, 0.308, 0.265], 0.019);
  ring(urn, m.brass, [0, 0.651, 0], 0.096, 0.008, [H, 0, 0], 28);
  cup(g, m, [1.446, 1.046, 1.493]);
  for (let i = 0; i < 3; i++) cup(g, m, [-1.661 + i * 0.167, 1.046, 1.328], i === 1 ? m.teal : m.cream);
  pie(g, m, -0.974, 1.046, 1.397);
  const tray = group(g, [-1.686, 1.041, 1.097]);
  crate(tray, m, 0, 0, 0, 10).scale.setScalar(0.739);
  assemble(g, 'Travelling buffet • brass urn and tea cupboard');
  const awning = group(stage, [0, 2.419, 1.273]);
  for (let i = -6; i <= 6; i++) {
    const stripe = i % 2 ? m.shade : m.fabric;
    surface(awning, stripe, 8, 7, (u, v) => [
      (i + u - 0.5) * 0.355,
      -0.361 * v - 0.059 * sin(Math.PI * v),
      v * 1.217
    ]);
    surface(awning, stripe, 9, 1, (u, v) => [
      (i + u - 0.5) * 0.355,
      -0.357 - v * (0.077 + 0.137 * sin(u * Math.PI)),
      1.214
    ]);
  }
  for (const s of both) {
    bar(awning, m.brass, [s * 2.238, 0, 0], [s * 2.238, -0.369, 1.214], 0.026);
    bar(awning, m.brass, [s * 2.206, 0, 0], [s * 2.206, -0.367, 1.214], 0.022);
  }
  bar(awning, m.brass, [-2.33, -0.364, 1.221], [2.33, -0.364, 1.221], 0.023);
  assemble(awning, 'Striped canvas blind', false);
  return awning;
}
