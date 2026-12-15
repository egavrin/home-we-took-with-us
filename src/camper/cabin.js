import * as T from '../../vendor/three.module.min.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  frame,
  group,
  mesh,
  oval,
  paint,
  ring,
  surface,
  tube
} from './workshop.js';
import { plushPalette, cow, companions } from './plush.js';

const sides = [-1, 1];

export function print(parent, m, photo, at, width, height, rotation) {
  if (!photo) return;
  const g = group(parent, at, rotation);
  const k = Math.min(width / photo.image.width, height / photo.image.height);
  const w = k * photo.image.width,
    h = k * photo.image.height;
  block(g, m.ivory, [0, 0, -0.004], [w + 0.014, h + 0.014, 0.008], 0.0025);
  mesh(g, paint(0xfffaf4, 0.85, 0, { map: photo }), new T.PlaneGeometry(w, h), [0, 0, 0.001]);
  frame(g, m.maple, [0, 0, -0.001], w + 0.027, h + 0.026, 0.009, 0.009, 0.013);
}

// The folds gather at a cloth tie and fan out below it. The backs are visible through glass.
export function curtain(parent, m, x, y, z, height, width, sign) {
  function folds(u, v) {
    const tie = Math.exp(-((v - 0.41) ** 2) * 44);
    const wave = TAU * (u * 5.2 + 0.07 * Math.sin(v * 4 + u));
    const fullness = 1 - 0.7 * tie;
    return [
      x + sign * (width * ((u - 0.46) * fullness - 0.14 * tie) + 0.009 * Math.cos(v * 4.82)),
      y + v * height + 0.011 * Math.cos(wave) * (1 - v),
      z + fullness * (0.018 * Math.cos(wave) + 0.012 * Math.sin(u * 19 - v * 5)),
      u,
      v * 2
    ];
  }
  surface(parent, m.linen, 42, 18, folds);
  tube(
    parent,
    m.cream,
    Array.from({ length: 17 }, (_, i) => folds(0.997, i / 16)),
    0.003
  );
  const tie = folds(0.46, 0.408);
  oval(parent, m.tan, tie, [0.063, 0.028, 0.043]);
  oval(parent, m.brass, [tie[0], tie[1], tie[2] - 0.041], [0.012, 0.011, 0.005], null, 12);
}

export function dial(g, m, x, y, r, angle = 0) {
  disk(g, m.dark, [x, y, 0.011], r, 0.028, [H, 0, 0]);
  ring(g, m.zinc, [x, y, 0.029], r, 0.004);
  for (let i = 0; i < 19; i++) {
    const a = 2.2 + i * 0.268;
    const px = x + Math.cos(a) * r * 0.8,
      py = y - Math.sin(a) * r * 0.8;
    block(g, m.ivory, [px, py, 0.026], [0.0018, i % 3 ? 0.004 : 0.01, 0.002], 0, [0, 0, H - a]);
  }
  const dx = r * (-0.57 * Math.cos(angle) - 0.26 * Math.sin(angle));
  const dy = r * (0.26 * Math.cos(angle) - 0.57 * Math.sin(angle));
  bar(g, m.amber, [x, y, 0.026], [x + dx, y + dy, 0.028], 0.0015);
  disk(g, m.zinc, [x, y, 0.032], 0.006, 0.005, [H, 0, 0]);
}

function consolePanel(root, m, art, p) {
  block(root, m.olive, [0, 1.255, -1.996], [1.899, 0.364, 0.416], 0.049);
  block(root, m.dark, [0, 1.406, -1.991], [1.842, 0.046, 0.33], 0.016);
  block(root, m.leather, [0, 1.409, -1.864], [1.831, 0.052, 0.11], 0.024);
  for (const s of sides) {
    block(root, m.dark, [s * 0.881, 1.735, -2.066], [0.078, 0.8, 0.087], 0.023, [0.175, 0, 0]);
    block(root, m.olive, [s * 0.898, 1.169, -1.431], [0.088, 0.434, 1.231], 0.03);
    block(root, m.walnut, [s * 0.859, 1.222, -1.443], [0.055, 0.067, 0.516], 0.019);
    bar(root, m.zinc, [s * 0.83, 1.31, -1.625], [s * 0.825, 1.311, -1.487], 0.011);
    block(root, m.dark, [s * 0.9, 1.4, -1.456], [0.033, 0.043, 1.161], 0.009);
  }
  block(root, m.oak, [0, 2.088, -1.984], [1.784, 0.085, 0.149], 0.025);
  block(root, m.oak, [0.367, 1.385, -1.755], [1.024, 0.048, 0.347], 0.015, null, 3);
  block(root, m.walnut, [0.366, 1.355, -1.594], [1.047, 0.031, 0.033], 0.009);
  for (const x of [-0.097, 0.79]) block(root, m.brass, [x, 1.331, -1.727], [0.021, 0.067, 0.231], 0.005);
  block(root, m.sage, [0.391, 1.227, -1.774], [0.743, 0.187, 0.041], 0.02);
  block(root, m.zinc, [0.403, 1.29, -1.746], [0.132, 0.018, 0.02], 0.006);
  const dash = group(root, [-0.438, 1.269, -1.757], [-0.13, 0, 0]);
  block(dash, m.olive, [0, 0, -0.015], [0.717, 0.205, 0.048], 0.022);
  dial(dash, m, -0.131, 0.024, 0.069);
  dial(dash, m, -0.007, 0.03, 0.039);
  dial(dash, m, 0.097, 0.03, 0.039);
  for (let i = 0; i < 4; i++) {
    const x = 0.14 + i * 0.055;
    disk(dash, m.zinc, [x, -0.045, 0.019], 0.015, 0.022, [H, 0, 0]);
    disk(dash, m.dark, [x, -0.045, 0.042], 0.012, 0.041, [H, 0, 0]);
  }
  for (const x of [-0.674, -0.048]) {
    block(root, m.dark, [x, 1.29, -1.747], [0.125, 0.077, 0.029], 0.006);
    for (let i = 0; i < 5; i++) block(root, m.zinc, [x, 1.263 + i * 0.013, -1.727], [0.114, 0.0022, 0.012]);
  }
  bar(root, m.dark, [-0.425, 1.068, -1.774], [-0.47, 1.335, -1.435], 0.032);
  const steering = group(root, [-0.425, 1.341, -1.478], [-0.726, 0, 0]);
  ring(steering, m.rubber, [0, 0, 0], 0.218, 0.014, null, 60);
  ring(steering, m.zinc, [0, 0, 0], 0.206, 0.003, null, 60);
  for (const a of [-0.17, Math.PI + 0.17, Math.PI * 1.5]) {
    const spoke = group(steering, null, [0, 0, a]);
    block(spoke, m.zinc, [0.119, 0, -0.001], [0.17, 0.029, 0.009], 0.004);
    for (let i = 0; i < 3; i++)
      disk(spoke, m.dark, [0.074 + 0.028 * i, 0, 0.005], 0.008 - i * 0.0015, 0.002, [H, 0, 0]);
  }
  disk(steering, m.steel, [0, 0, 0.001], 0.057, 0.042, [H, 0, 0]);
  disk(steering, m.olive, [0, 0, 0.022], 0.048, 0.019, [H, 0, 0]);
  ring(steering, m.chrome, [0, 0, 0.032], 0.04, 0.002);
  print(root, m, art, [0.287, 1.492, -1.734], 0.187, 0.143, [-0.17, -0.135, -0.056]);
  const passenger = cow(root, p, [0.557, 1.43, -1.649], 0.83, -0.33);
  curtain(root, m, 0.858, 1.386, -1.797, 0.68, 0.151, -1);
  bar(root, m.brass, [0.728, 2.06, -1.794], [0.927, 2.06, -1.794], 0.008);
  // A corner of the same woven blanket rests on the passenger's knees.
  surface(root, m.quilt, 48, 32, (u, v) => {
    const x = 0.122 + 0.769 * u,
      z = -1.53 + v * 0.49;
    const fold =
      0.021 * Math.cos(u * 27 - v * 5.5) +
      0.013 * Math.sin(u * 45 + v * 8) +
      0.004 * Math.sin(u * 75 - v * 25);
    return [
      x,
      1.351 + 0.212 * u + fold - 0.49 * (v - 0.644) ** 2 + 0.028 * Math.sin(v * 8.6),
      z,
      u * 0.98,
      v * 1.09
    ];
  });
  return passenger.localToWorld(new T.Vector3(0, 0.1, 0.067));
}

function lining(g, m) {
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.144;
    const plank = block(
      g,
      m.walnut,
      [x, 2.094 - 0.048 * x * x, 0.031],
      [0.143, 0.035, 4.157],
      0.005,
      [0, 0, -0.077 * x],
      1
    );
    const { uv } = plank.geometry.attributes;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 0.123 + x, uv.getY(j) * 2.22 + i * 0.078);
  }
  for (const sign of sides) {
    const side = group(g, [sign * 0.921, 0, 0], [0, -H, 0]);
    const inside = sign;
    block(side, m.oak, [0.631, 1.048, inside * 0.015], [2.99, 0.758, 0.051], 0.011);
    block(side, m.oak, [-0.552, 1.733, inside * 0.015], [0.535, 0.694, 0.039], 0.011);
    block(side, m.oak, [1.887, 1.722, inside * 0.015], [0.425, 0.751, 0.045], 0.011);
    frame(side, m.walnut, [0.678, 1.751, 0.029 * inside], 1.996, 0.636, 0.12, 0.038, 0.058);
    block(side, m.maple, [0.676, 1.44, 0.069 * inside], [2.081, 0.031, 0.18], 0.008);
    bar(side, m.brass, [-0.375, 2.023, 0.128 * inside], [1.733, 2.023, 0.128 * inside], 0.008);
    for (const z of [-0.154, 1.555]) {
      curtain(side, m, z, 1.46, inside * 0.127, 0.572, 0.224, z > 0 ? -1 : 1);
    }
    const upper = group(side, [0.617, 2.013, inside * 0.121]);
    block(upper, m.walnut, [0, 0, 0], [2.906, 0.196, 0.24], 0.018);
    for (let j = -1; j < 3; j++) {
      const x = (j - 0.5) * 0.705;
      block(upper, m.oak, [x, 0, 0.127 * inside], [0.692, 0.167, 0.031], 0.012);
      block(upper, m.brass, [x, -0.043, 0.152 * inside], [0.119, 0.013, 0.024], 0.005);
    }
    block(upper, m.light, [0, -0.099, 0.088 * inside], [2.73, 0.006, 0.013]);
    block(g, m.tan, [sign * 0.47, 0.917, -1.165], [0.683, 0.229, 0.69], 0.083);
    block(g, m.leather, [sign * 0.47, 1.207, -0.776], [0.665, 0.74, 0.168], 0.075, [-0.132, 0, 0]);
    for (const x of [-0.105, 0.105])
      bar(g, m.zinc, [sign * 0.47 + x, 1.467, -0.736], [sign * 0.47 + x, 1.701, -0.693], 0.009);
    block(g, m.tan, [sign * 0.47, 1.706, -0.697], [0.407, 0.188, 0.169], 0.053, [-0.13, 0, 0]);
  }
  for (const sign of sides) {
    block(g, m.oak, [sign * 0.859, 1.141, 1.275], [0.127, 0.329, 1.469], 0.039);
  }
  block(g, m.oak, [0, 1.073, 2.052], [1.828, 0.71, 0.069], 0.021);
  block(g, m.walnut, [0, 2.024, 2.073], [1.788, 0.097, 0.127], 0.019);
  bar(g, m.brass, [-0.834, 1.98, 1.983], [0.834, 1.98, 1.983], 0.01);
  for (const s of sides) {
    frame(g, m.walnut, [s * 0.423, 1.729, 2.106], 0.831, 0.645, 0.104, 0.049, 0.073);
    curtain(g, m, 0.721 * s, 1.424, 1.956, 0.547, 0.273, -s);
  }
  block(g, m.oak, [0, 1.722, 2.052], [0.066, 0.688, 0.122], 0.011);
}

export function bed(g, m) {
  block(g, m.walnut, [0, 0.819, 1.187], [1.747, 0.246, 1.645], 0.034);
  block(g, m.cream, [0, 0.928, 1.19], [1.739, 0.151, 1.65], 0.071);
  const folds = (u, v) =>
    0.014 * Math.sin(26 * u + v * 4) + 0.011 * Math.sin(41 * u - v * 8) + 0.008 * Math.cos(12 * u + v * 13);
  function drape(material, x, width, front, offset, us, vs) {
    surface(g, material, 67, 48, (u, v) => {
      const drop = Math.max(0, 0.154 - v);
      const side = Math.max(0, Math.abs(u - 0.5) - 0.38);
      // The two blankets follow the same folds where they hang over the mattress.
      const along = x + (u - 0.5) * width;
      return [
        along + 0.024 * Math.sin(v * 9),
        1.058 +
          offset +
          folds(along * 0.75 + 0.48, v) -
          drop ** 2 * 8.4 -
          side ** 2 * 1.16 +
          0.014 * Math.sin(v * 16 + along * 3.1),
        front + 1.754 * (v + drop * 0.86) + 0.028 * Math.sin(along * 7.94 + 0.34),
        u * us,
        v * vs
      ];
    });
  }
  drape(m.quilt, 0, 1.741, 0.085, 0, 2.32, 2.42);
  drape(m.orange, -0.131, 1.159, 0.048, 0.038, 3.98, 4.73);
  for (const s of sides) {
    const pillow = block(
      g,
      m.cream,
      [s * 0.387, 1.266, 1.91],
      [0.786, 0.478, 0.188],
      0.119,
      [0.253, s * 0.132, -s * 0.083],
      5
    );
    const pos = pillow.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      pos.setZ(
        i,
        z * (0.95 + 0.49 * Math.cos(x * 3.96) * Math.cos(y * 6.428)) +
          0.006 * Math.cos(x * 96 - y * 2.4) * Math.abs(y) * 3
      );
    }
    pillow.geometry.computeVertexNormals();
    block(
      g,
      m.cushion,
      [s * 0.631, 1.169, 1.621],
      [0.396, 0.303, 0.201],
      0.091,
      [0.374, s * -0.185, s * -0.151],
      4
    );
  }
  block(g, m.orange, [-0.156, 1.183, 1.685], [0.947, 0.253, 0.313], 0.132, [0.11, -0.028, 0.005], 5);
}

function galley(g, m, p) {
  const x = 0.695,
    z = 0.145;
  block(g, m.sage, [x, 0.966, z], [0.467, 0.501, 1.134], 0.037);
  block(g, m.maple, [x, 1.232, z], [0.51, 0.055, 1.139], 0.015);
  for (const a of [-0.204, 0.187, 0.551]) {
    block(g, m.olive, [0.421, 0.98, a], [0.026, 0.413, 0.347], 0.009);
    bar(g, m.brass, [0.39, 1.103, a - 0.065], [0.39, 1.103, a + 0.065], 0.008);
  }
  const mug = group(g, [0.542, 1.262, 0.326]);
  disk(mug, m.enamel, [0, 0.062, 0], 0.052, 0.119, null, 0.046);
  disk(mug, m.walnut, [0, 0.124, 0], 0.049, 0.002);
  ring(mug, m.dark, [0, 0.124, 0], 0.051, 0.004, [H, 0, 0], 36);
  ring(mug, m.enamel, [-0.058, 0.064, 0], 0.029, 0.006);
  for (let i = 0; i < 3; i++) {
    const book = group(g, [0.698, 1.279 + 0.039 * i, 0.542], [0, -0.12 + i * 0.175, 0]);
    block(book, [m.tan, m.olive, m.leather][i], [0, 0, 0], [0.263, 0.037, 0.164], 0.007);
    block(book, m.ivory, [-0.005, 0, -0.005], [0.259, 0.026, 0.153], 0.005);
  }
  const vase = group(g, [0.752, 1.261, 0.153]);
  oval(vase, m.olive, [0, 0.069, 0], [0.071, 0.079, 0.065]);
  disk(vase, m.olive, [0, 0.138, 0], 0.033, 0.067, null, 0.042);
  ring(vase, m.brass, [0, 0.171, 0], 0.032, 0.003, [H, 0, 0]);
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4;
    const tip = [0.083 * Math.cos(a), 0.276 + 0.049 * Math.sin(a * 1.68), 0.086 * Math.sin(a)];
    bar(vase, m.olive, [0, 0.119, 0], tip, 0.0017);
    const flower = group(vase, tip, [0.48, -1.98 + Math.sin(a) * 0.59, 0.21]);
    oval(flower, p.yolk, [0, 0, 0], [0.011, 0.011, 0.008], null, 8);
    for (let i = 0; i < 9; i++) {
      const b = (TAU * i) / 9;
      oval(
        flower,
        p.milk,
        [0.017 * Math.cos(b), 0.017 * Math.sin(b), 0],
        [0.014, 0.005, 0.0033],
        [0, 0, b],
        7
      );
    }
  }
}

export function lamplight(g, m) {
  for (const s of sides) {
    const lamp = group(g, [s * 0.837, 1.766, 1.815], [0, 0, s * 0.14]);
    disk(lamp, m.brass, [s * 0.028, 0.005, 0], 0.056, 0.03, [0, 0, H]);
    tube(
      lamp,
      m.brass,
      [
        [0, 0, 0],
        [-s * 0.088, 0.018, 0],
        [-s * 0.164, 0.002, -0.033],
        [-s * 0.176, -0.04, -0.048]
      ],
      0.01
    );
    disk(lamp, m.brass, [-s * 0.176, -0.091, -0.045], 0.035, 0.112, null, 0.09);
    disk(lamp, m.light, [-s * 0.176, -0.148, -0.045], 0.083, 0.005);
    oval(lamp, m.light, [-s * 0.176, -0.149, -0.045], [0.031, 0.019, 0.031]);
  }
}

// A fixed solid interior shared by all cameras. The only image prints are on the little frames.
export function buildCabin(vehicle, m, maps, route) {
  const p = plushPalette(m);
  const cab = group(vehicle);
  const badge = consolePanel(cab, m, maps[route.id], p);
  assemble(cab, 'Cab • instruments, shelf and little passenger');
  const room = group(vehicle);
  lining(room, m);
  bed(room, m);
  galley(room, m, p);
  lamplight(room, m);
  // The travelling gallery hangs from the rail above the galley window.
  bar(room, m.tan, [0.788, 1.883, 0.302], [0.788, 1.858, 1.184], 0.0035);
  for (const [i, name] of route.gallery.entries()) {
    const z = 0.596 + i * 0.326,
      y = 1.744 + i * 0.009;
    print(room, m, maps[name], [0.774, y, z], 0.251, 0.202, [0, -H - 0.106, (i - 0.5) * 0.169]);
    block(room, m.maple, [0.77, 1.86, z], [0.022, 0.058, 0.019], 0.003, [0.04, 0, -0.21]);
    disk(room, m.brass, [0.756, 1.872, z], 0.006, 0.009, [0, 0, H]);
  }
  assemble(room, 'Lounge • oak joinery, reading lights and bedding');
  const friends = group(vehicle);
  const stitches = companions(friends, p);
  assemble(friends, 'Plush passengers');
  const lamp = new T.PointLight(0xffb358, 0.41, 2.29, 1.72);
  lamp.position.set(-0.34, 1.731, 1.497);
  vehicle.add(lamp);
  const bounce = new T.PointLight(0xffd19b, 0.5, 2.41, 1.61);
  bounce.position.set(0.418, 1.89, -0.591);
  vehicle.add(bounce);
  return { lamp, bounce, badge, stitches, parts: [cab, room, friends] };
}
