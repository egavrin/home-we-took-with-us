import { group, oval, tube, star, disk, bar, paint, panel, TAU } from './workshop.js';
import { Shape } from '../../vendor/three.module.min.js';

const sides = [-1, 1];

export function plushPalette(m) {
  return {
    snow: m.cloth(0xffedd5),
    dark: m.cloth(0x302a2d),
    milk: m.cloth(0xfcf1dc),
    peach: m.cloth(0xffbbb3),
    rose: m.cloth(0xe08786),
    pink: m.cloth(0xf6a8bb),
    fog: m.cloth(0xa397a4),
    tan: m.cloth(0x945030),
    sand: m.cloth(0xe7bd87),
    cherry: m.cloth(0x9f3243),
    yolk: m.cloth(0xe9a940),
    aqua: m.cloth(0x69c6d6),
    mint: m.cloth(0xafdbb4),
    lilac: m.cloth(0xb8abdc),
    eye: paint(0x171421, 0.16, 0.19),
    thread: paint(0x482b2c, 0.84),
    pearl: paint(0xf0dfc8, 0.35, 0.29, { normalMap: m.cream.normalMap }),
    glint: paint(0xfffcf4, 0.21, 0.03, { emissive: 0xffffff, emissiveIntensity: 0.23 }),
    gold: paint(0xeab861, 0.35, 0.48),
    glow: paint(0xffb43d, 0.38, 0.07, { emissive: 0xff9a26, emissiveIntensity: 2.1 })
  };
}

function eye(g, p, x, y, z, r) {
  oval(g, p.eye, [x, y, z], [r, r * 1.1, r * 0.72], null, 16);
  oval(g, p.glint, [x - r * 0.3, y + r * 0.43, z + r * 0.56], [r * 0.24, r * 0.23, r * 0.14], null, 8);
}

export function heartOutline(r) {
  const shape = new Shape();
  shape.moveTo(0, -r);
  for (const s of [-1, 1]) {
    if (s === -1) shape.bezierCurveTo(-1.6 * r, 0.07 * r, -0.85 * r, 1.45 * r, 0, r * 0.486);
    else shape.bezierCurveTo(0.85 * r, 1.45 * r, 1.6 * r, 0.07 * r, 0, -r);
  }
  return shape;
}

function heart(g, material, at, r, rotation) {
  panel(g, material, heartOutline(r), at, r * 0.13, r * 0.045, rotation);
}

function doll(parent, at, scale, yaw) {
  const g = group(parent, at, [0, yaw, 0]);
  g.scale.setScalar(scale);
  return g;
}

// All toys use physical dimensions in metres. +Z is the front of each toy.
export function cow(parent, p, at, scale = 1, yaw = 0, cream = false) {
  const g = doll(parent, at, scale, yaw);
  const wool = cream ? p.snow : p.milk;
  const dress = cream ? p.snow : p.fog;
  oval(g, wool, [0, 0.081, 0], [0.062, 0.085, 0.051]);
  const head = group(g, [0, 0.19, 0.008], [0.08, 0.04, -0.071]);
  oval(head, wool, [0, 0, 0], [0.083, 0.075, 0.069], null, 32);
  if (!cream) {
    oval(head, p.dark, [0.046, 0.028, -0.012], [0.042, 0.044, 0.058], [0.1, 0.28, 0.3], 24);
    oval(head, p.dark, [-0.068, 0.011, -0.014], [0.017, 0.036, 0.038]);
  }
  for (const side of sides) {
    const ear = group(head, [side * 0.084, 0.019, 0], [0, side * 0.18, -side * 0.41]);
    oval(ear, cream ? p.snow : p.fog, [0, 0, 0], [0.025, 0.035, 0.012]);
    oval(ear, p.peach, [0, 0.002, 0.006], [0.019, 0.029, 0.009]);
    oval(
      head,
      cream ? p.gold : p.peach,
      [side * 0.055, 0.062, 0],
      [0.011, 0.029, 0.013],
      [0.07, 0.2, side * -0.3]
    );
    eye(head, p, side * 0.037, 0.011, 0.061, cream ? 0.009 : 0.0074);
    if (cream)
      tube(
        head,
        p.thread,
        [
          [side * 0.031, 0.028, 0.058],
          [side * 0.039, 0.032, 0.055],
          [side * 0.046, 0.031, 0.05]
        ],
        0.0012
      );
    oval(g, wool, [side * 0.063, 0.082, 0.016], [0.019, 0.052, 0.021], [0.19, 0, side * 0.32]);
    oval(g, wool, [side * 0.038, 0.026, 0.057], [0.021, 0.021, 0.048], [0.37, side * 0.18, 0]);
    oval(g, p.pearl, [side * 0.044, 0.003, 0.1], [0.022, 0.025, 0.026], [0.28, 0, 0]);
  }
  oval(head, p.peach, [0, -0.023, 0.059], [0.056, 0.035, 0.029], null, 26);
  for (const s of sides)
    oval(head, p.rose, [s * 0.02, -0.018, 0.086], [0.0033, 0.006, 0.0035], [0, 0.1, 0.135 * s], 12);
  for (let i = 0; i < 15; i++) {
    const a = (TAU * i) / 15;
    oval(
      g,
      dress,
      [Math.cos(a) * 0.049, 0.042, Math.sin(a) * 0.044],
      [0.025, 0.036, 0.039],
      [0.33 * Math.cos(a), -a, 0.39 * Math.cos(a)],
      10
    );
  }
  if (cream) heart(g, p.cherry, [0, 0.111, 0.052], 0.018);
  else {
    star(g, p.fog, [0, 0.1, 0.053], 0.026, 0.004, 5, [0, 0, 0.219]);
    star(g, p.pearl, [0, 0.1, 0.057], 0.022, 0.004, 5, [0, 0, 0.219]);
  }
  return g;
}

function bear(parent, p, at, yaw, panda) {
  const g = doll(parent, at, 1, yaw);
  const main = panda ? p.snow : p.tan;
  const accent = panda ? p.dark : p.tan;
  oval(g, main, [0, 0.092, 0], [0.085, 0.102, 0.069]);
  oval(g, main, [0, 0.223, 0], [0.094, 0.083, 0.077]);
  for (const s of sides) {
    oval(g, accent, [s * 0.068, 0.279, 0], [0.034, 0.036, 0.021]);
    oval(g, accent, [s * 0.085, 0.119, 0.021], [0.032, 0.076, 0.034], [0.24, 0, s * 0.276]);
    oval(g, accent, [s * 0.049, 0.035, 0.061], [0.04, 0.037, 0.057]);
    if (panda) oval(g, accent, [s * 0.044, 0.226, 0.063], [0.025, 0.034, 0.014], [0.09, s * 0.28, s * 0.47]);
    eye(g, p, s * 0.043, 0.229, 0.075, 0.009);
  }
  oval(g, panda ? p.milk : p.sand, [0, 0.2, 0.069], [0.044, 0.028, 0.024]);
  oval(g, p.eye, [0, 0.209, 0.091], [0.015, 0.009, 0.006]);
  tube(
    g,
    p.thread,
    [
      [-0.012, 0.194, 0.091],
      [0, 0.19, 0.094],
      [0.012, 0.194, 0.091]
    ],
    0.0016
  );
  return g;
}

function bunny(parent, p, at, yaw) {
  const g = doll(parent, at, 1, yaw);
  oval(g, p.dark, [0, 0.08, 0], [0.064, 0.079, 0.059]);
  oval(g, p.dark, [0, 0.178, 0.017], [0.069, 0.058, 0.059]);
  for (const s of sides) {
    oval(g, p.dark, [s * 0.039, 0.272, 0.007], [0.023, 0.085, 0.023], [0.1, 0, -s * 0.246]);
    oval(g, p.cherry, [s * 0.039, 0.274, 0.021], [0.016, 0.073, 0.018], [0.1, 0, -s * 0.246]);
    eye(g, p, s * 0.025, 0.181, 0.074, 0.005);
    oval(g, p.dark, [s * 0.051, 0.084, 0.043], [0.019, 0.037, 0.025]);
  }
  tube(
    g,
    p.cherry,
    [
      [-0.06, 0.146, 0],
      [-0.024, 0.131, 0.054],
      [0.023, 0.127, 0.057],
      [0.058, 0.114, 0]
    ],
    0.006
  );
}

function unicorn(parent, p, at) {
  const g = group(parent, at, [0, Math.PI + 0.04, 0.025]);
  oval(g, p.milk, [-0.03, 0.095, 0], [0.204, 0.092, 0.09], null, 26);
  oval(g, p.milk, [0.122, 0.16, -0.002], [0.088, 0.111, 0.079], [0, 0, -0.54]);
  oval(g, p.snow, [0.185, 0.222, 0.006], [0.128, 0.087, 0.084], [0, 0, -0.214], 26);
  oval(g, p.peach, [0.275, 0.194, 0.006], [0.048, 0.052, 0.063]);
  for (const s of sides) {
    oval(g, p.milk, [0.145, 0.302, s * 0.036], [0.021, 0.057, 0.024], [-s * 0.29, 0, 0.4]);
    oval(g, p.peach, [0.153, 0.304, s * 0.042], [0.016, 0.043, 0.017], [-s * 0.29, 0, 0.4]);
    for (const a of [-1, 1]) {
      oval(g, p.snow, [a * 0.175, 0.069, s * 0.047], [0.088, 0.039, 0.037], [0, 0, -a * 0.13]);
      oval(g, p.pink, [a * 0.252, 0.052, s * 0.047], [0.036, 0.039, 0.039]);
    }
  }
  disk(g, p.gold, [0.202, 0.337, 0.014], 0.005, 0.117, [0, 0, -0.483], 0.024, 14);
  const colors = [p.pink, p.lilac, p.aqua, p.mint, p.yolk, p.peach];
  for (let i = 0; i < 6; i++) {
    oval(
      g,
      colors[i],
      [0.132 - 0.016 * i, 0.306 - i * 0.022, 0.041],
      [0.068, 0.026, 0.034],
      [0, 0, 0.39],
      15
    );
    tube(
      g,
      colors[i],
      [
        [-0.182, 0.12, 0.005],
        [-0.239, 0.122 + 0.008 * i, 0.018],
        [-0.282, 0.139 + 0.012 * i, 0.015],
        [-0.343, 0.157 + 0.009 * i, 0]
      ],
      0.0085
    );
  }
  tube(
    g,
    p.thread,
    [
      [0.17, 0.239, 0.088],
      [0.188, 0.226, 0.09],
      [0.206, 0.224, 0.089],
      [0.222, 0.235, 0.085]
    ],
    0.0017
  );
  for (let i = 0; i < 3; i++)
    bar(g, p.thread, [0.181 + i * 0.012, 0.226, 0.09], [0.18 + i * 0.014, 0.216, 0.091], 0.0012);
  heart(g, p.pink, [0.177, 0.204, 0.088], 0.011);
  const stitches = [];
  for (const [x, y, r, mat] of [
    [-0.105, 0.128, 0.022, p.aqua],
    [-0.054, 0.102, 0.028, p.pink],
    [-0.11, 0.075, 0.019, p.yolk]
  ]) {
    const stitch = star(g, mat, [x, y, 0.089], r, 0.003);
    stitches.push({
      point: stitch.getWorldPosition(stitch.position.clone()),
      angle: stitch.getWorldQuaternion(stitch.quaternion.clone()),
      radius: r
    });
  }
  return stitches;
}

export function companions(parent, p) {
  const g = group(parent, [-0.121, 1.095, 1.236]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    oval(
      g,
      p.pink,
      [0.147 * Math.cos(a), 0.04, -0.061 + 0.12 * Math.sin(a)],
      [0.135, 0.045, 0.082],
      [0, -a, 0]
    );
  }
  oval(g, p.yolk, [0, 0.069, -0.061], [0.095, 0.035, 0.095]);
  const stitches = unicorn(g, p, [0, 0.087, -0.076]);
  bear(g, p, [0.401, 0.048, 0.282], Math.PI + 0.51, true);
  bear(g, p, [-0.393, 0.046, 0.265], Math.PI - 0.4, false);
  cow(g, p, [0.213, 0.212, 0.382], 1.06, Math.PI + 0.15);
  cow(g, p, [-0.238, 0.21, 0.388], 1.22, Math.PI - 0.17, true);
  const bee = doll(g, [0.049, 0.229, 0.393], 1, Math.PI + 0.12);
  oval(bee, p.yolk, [0, 0.11, 0], [0.109, 0.091, 0.088]);
  for (const s of sides) {
    eye(bee, p, s * 0.037, 0.115, 0.083, 0.017);
    oval(bee, p.snow, [s * 0.072, 0.173, -0.02], [0.052, 0.049, 0.024]);
    oval(bee, p.dark, [s * 0.082, 0.118, -0.012], [0.027, 0.073, 0.067]);
  }
  star(bee, p.glow, [0.085, 0.083, 0.095], 0.054, 0.032, 5, [-0.06, 0, 0.05]);
  bunny(g, p, [0.031, 0.057, 0.142], Math.PI + 0.046);
  return stitches;
}
