import { smooth } from '../routes.js';
import { group, oval, bar, tube, disk, surface, ring, V, HALF_PI as H, TAU } from '../camper/workshop.js';
import { joint, bind } from './figures.js';

const { sin, cos, max, pow } = Math;
const white = 0xffedcd,
  ink = 0x251f23,
  sable = 0x49312b,
  black = 0x29272b,
  rust = 0xc77434,
  wool = 0xf0dfbb;
const sides = [-1, 1];

function bib(chest, color) {
  oval(chest, color, [0, -0.008, 0.011], [0.173, 0.212, 0.158], null, 14);
  for (let i = 0; i < 11; i++) {
    const a = (TAU * i) / 11;
    bar(
      chest,
      color,
      [0.134 * sin(a), -0.065, 0.113 * cos(a)],
      [0.188 * sin(a), -0.23 - 0.012 * cos(4 * a), 0.149 * cos(a) - 0.026],
      0.051,
      0.004,
      7
    );
  }
}

function ears(head, dog, ewe) {
  const ears = [];
  for (const s of sides) {
    const ear = joint(head, s * 0.089, 0.073, -0.026);
    ears.push(ear);
    if (ewe) {
      ear.rotation.z = -s * 1.83;
      oval(ear, white, [0, 0.081, 0], [0.041, 0.103, 0.024], null, 10);
      oval(ear, 0xcc8564, [0, 0.09, 0.014], [0.031, 0.076, 0.013], null, 10);
      continue;
    }
    const color = dog ? black : rust;
    for (const [w, z, d, c] of [
      [0.064, 0, 0.033, color],
      [0.044, 0.021, 0.015, 0xc17b60]
    ]) {
      surface(ear, c, 10, 5, (u, v) => {
        const k = 0.937 * (1 - pow(v, 1.4)) + 0.005;
        return [
          s * 0.051 * v + w * k * sin(u * TAU),
          v * (z ? 0.112 : 0.142),
          z + d * k * cos(u * TAU) + 0.051 * v * v * v
        ];
      });
    }
  }
  return ears;
}
function face(head, dog, ewe) {
  const dark = dog ? black : ewe ? 0x634c44 : rust;
  const fur = ewe ? 0x998173 : dark;
  oval(head, fur, [0, 0.006, 0], [0.147, 0.13, 0.142], null, 16);
  if (ewe) {
    oval(head, white, [0, 0.098, -0.019], [0.151, 0.066, 0.136], null, 13);
    oval(head, 0xbfa590, [0, -0.071, 0.102], [0.099, 0.144, 0.103], [-0.65, 0, 0], 14);
    oval(head, 0x6f5247, [0, -0.161, 0.178], [0.072, 0.048, 0.048], [-0.66, 0, 0], 10);
    for (const s of sides) oval(head, ink, [s * 0.034, -0.157, 0.217], [0.011, 0.008, 0.006], null, 7);
  } else if (dog) {
    oval(head, ink, [0, -0.075, 0.134], [0.066, 0.042, 0.127], [-0.119, 0, 0], 12);
    oval(head, white, [0, -0.1, 0.139], [0.062, 0.028, 0.108], [0.09, 0, 0], 10);
    oval(head, 0xdf7770, [0, -0.096, 0.228], [0.036, 0.016, 0.079], [0.284, 0, 0], 11);
    oval(head, white, [0, -0.03, 0.158], [0.077, 0.051, 0.126], [0.15, 0, 0], 13);
    oval(head, ink, [0, -0.026, 0.272], [0.044, 0.034, 0.027], null, 11);
    oval(head, white, [0, 0.053, 0.107], [0.033, 0.088, 0.035], [-0.37, 0, 0], 12);
  } else {
    for (const s of sides) {
      oval(head, white, [0.041 * s, -0.043, 0.114], [0.067, 0.049, 0.048], null, 11);
      for (let j = 0; j < 3; j++)
        tube(
          head,
          white,
          [
            [0.061 * s, -0.046, 0.151],
            [0.122 * s, -0.038 - 0.009 * j, 0.162],
            [0.21 * s, -0.018 - 0.023 * j, 0.152]
          ],
          0.002,
          false,
          4,
          4
        );
      tube(
        head,
        0x8c4128,
        [
          [s * 0.063, 0.094, -0.046],
          [s * 0.049, 0.114, 0.071],
          [s * 0.031, 0.067, 0.123]
        ],
        0.011,
        false,
        7,
        5
      );
    }
    oval(head, 0x774043, [0, -0.023, 0.166], [0.023, 0.017, 0.013], null, 9);
  }
  const eyes = joint(head, 0, 0.013, 0);
  for (const s of sides) {
    const x = ewe ? 0.113 : 0.078,
      z = ewe ? 0.087 : 0.119;
    if (dog) {
      oval(head, sable, [s * 0.099, -0.034, 0.055], [0.052, 0.065, 0.063], null, 10);
      oval(head, 0xae7248, [s * 0.077, 0.051, 0.103], [0.032, 0.014, 0.024], [0, s * 0.341, s * -0.17], 9);
    }
    if (ewe) oval(head, white, [s * 0.116, 0.027, 0.063], [0.032, 0.046, 0.054], null, 9);
    oval(eyes, ink, [s * x, 0, z], [0.022, 0.023, 0.019], null, 11);
    oval(eyes, 0xfffcdb, [s * x + 0.002, 0.008, z + 0.017], [0.005, 0.005, 0.004], null, 6);
  }
  return { pinnae: ears(head, dog, ewe), eyes };
}

function fleece(chest) {
  // A continuous crimped coat follows the spine and the haunches.
  surface(chest, wool, 36, 36, (u, v) => {
    const a = u * TAU,
      b = (v - 0.5) * Math.PI;
    const k =
      cos(b) *
      (0.996 +
        0.037 * sin(a * 8 + 2 * sin(10 * b)) * cos(17 * b + a) +
        0.027 * sin(13 * a - 4 * b) * cos(16 * b + 1));
    return [0.284 * sin(a) * k, 0.035 + 0.292 * cos(a) * k, 0.516 * sin(b)];
  });
  for (let i = 0; i < 51; i++) {
    const a = i * 2.39996,
      z = 0.861 * sin(11.98 * i + 0.851),
      r = Math.sqrt(1 - z * z);
    oval(
      chest,
      wool,
      [0.237 * sin(a) * r, 0.039 + 0.237 * r * cos(a), 0.455 * z],
      [0.081, 0.088, 0.087],
      null,
      7
    );
  }
}
function coat(chest, dog) {
  oval(chest, dog ? black : rust, [0, 0, -0.05], [0.158, 0.183, 0.394], null, 15);
  oval(chest, dog ? white : 0xffcb85, [0, -0.086, 0.034], [0.132, 0.12, 0.281], null, 12);
  oval(chest, dog ? black : rust, [0, 0.011, -0.251], [0.149, 0.171, 0.194], null, 12);
  const breast = group(chest, [0, 0.038, 0.208], [-0.31, 0, 0]);
  if (dog) bib(breast, white);
  else {
    oval(breast, white, [0, -0.013, 0.019], [0.154, 0.18, 0.144], null, 18);
    for (const s of sides)
      for (let i = 0; i < 4; i++) {
        const a = i * 0.43;
        oval(
          breast,
          i === 3 ? 0xffdda8 : white,
          [s * 0.093 * sin(a), -0.061, 0.084 * cos(a)],
          [0.061, 0.134, 0.057],
          [0.27, -a * s, 0.18 * s],
          9
        );
      }
  }
  if (dog) {
    for (const s of sides) {
      for (let i = 0; i < 5; i++) {
        const z = -0.324 + i * 0.102;
        bar(chest, black, [0.118 * s, 0.042, z], [0.162 * s, -0.135, z - 0.086], 0.043, 0.004, 6);
      }
    }
    const scarf = group(chest, [0, 0.137, 0.24], [H - 0.417, 0, 0]);
    ring(scarf, 0xbb271c, [0, 0, 0], 0.168, 0.036, null, 17);
    oval(scarf, 0xcd2c20, [0.111, 0.108, 0.122], [0.062, 0.047, 0.142], [0, 0.462, -0.16], 9);
  } else
    for (let i = 0; i < 4; i++) {
      const z = -0.293 + i * 0.103;
      tube(
        chest,
        0x98482c,
        [
          [-0.154, 0, z],
          [0, 0.178, z - 0.032],
          [0.154, 0, z]
        ],
        0.02,
        false,
        10,
        6
      );
    }
}

export function animal(parent, type) {
  const dog = type === 'dog',
    cat = type === 'cat',
    lamb = type === 'lamb',
    sheep = !dog && !cat;
  const root = group(parent),
    chest = joint(root),
    neck = joint(chest, 0, 0.113, sheep ? 0.383 : 0.261);
  const head = joint(neck, 0, 0.092, 0.127);
  if (cat) head.scale.setScalar(1.37);
  if (lamb) head.scale.setScalar(1.18);
  if (sheep) {
    fleece(chest);
    oval(neck, wool, [0, 0.039, 0.037], [0.156, 0.168, 0.126], [-0.39, 0, 0], 10);
    const bell = group(neck, [0, -0.008, 0.017], [H - 0.617, 0, 0]);
    ring(bell, lamb ? 0xc9281a : 0x366978, [0, 0, 0], 0.17, 0.022, null, 16);
    disk(neck, 0xcc8e2d, [0, -0.144, 0.171], 0.039, 0.074, null, 0.065, 11);
    oval(neck, 0x76511d, [0, -0.193, 0.171], [0.017, 0.023, 0.017], null, 7);
  } else coat(chest, dog);
  const { pinnae, eyes } = face(head, dog, sheep);
  const tail = joint(chest, 0, 0.068, sheep ? -0.477 : -0.375);
  if (sheep) oval(tail, wool, [0, -0.073, -0.034], [0.062, 0.122, 0.069], [0.44, 0, 0], 10);
  else if (dog) {
    for (const s of [-1, 0, 1]) {
      tube(
        tail,
        black,
        [
          [s * 0.014, 0, 0],
          [s * 0.027, -0.121, -0.181],
          [s * 0.02, -0.16, -0.343]
        ],
        0.049,
        false,
        9,
        7
      );
      bar(tail, white, [s * 0.022, -0.159, -0.328], [0.016 * s, -0.134, -0.524 + s * 0.021], 0.05, 0.011, 7);
    }
  } else {
    const path = (r) => [0.06 * sin(3 * r), 0.654 * r, -0.216 * sin(r * 2.46)];
    for (let i = 0; i < 10; i++)
      bar(tail, i === 9 ? white : i % 2 ? rust : 0x964523, path(i / 10), path((i + 1) / 10), 0.044, 0.044, 8);
  }
  const legs = [];
  for (const s of sides)
    for (const front of sides) {
      const thigh = joint(chest, s * (sheep ? 0.155 : 0.103), 0, front * (sheep ? 0.307 : 0.248)),
        foot = joint(thigh, 0, -0.22, 0);
      legs.push({ thigh, foot, s, front, hip: thigh.position.z });
      const color = sheep ? 0xcebc9c : dog ? (front > 0 ? white : black) : rust;
      const ankle = sheep ? 0x6d554b : dog && front < 0 ? 0xc78651 : white;
      const paw = sheep ? 0x392d2b : white;
      oval(thigh, color, [0, -0.085, 0], [0.075, 0.174, 0.089], [front < 0 ? -0.255 : 0.134, 0, 0], 10);
      bar(thigh, color, [0, -0.066, 0], [0, -0.23, 0], 0.065, 0.044, 9);
      oval(foot, color, [0, 0, 0], [0.047, 0.048, 0.047], null, 9);
      bar(foot, ankle, [0, 0, 0], [0, -0.19, 0], 0.039, 0.029, 9);
      if (!sheep) bar(foot, white, [0, -0.109, 0], [0, -0.183, 0], 0.036, 0.037, 8);
      oval(foot, paw, [0, -0.198, 0.011], [0.046, 0.042, 0.065], null, 10);
    }
  bind(root, type);
  root.scale.setScalar(cat ? 0.536 : lamb ? 0.644 : dog ? 0.933 : 1.04);
  function pose(
    t,
    {
      stride = 0,
      period = 0,
      walk = 0,
      nod = 0,
      turn = 0,
      crouch = 0,
      wag = 0,
      hop = 0,
      lap = 0,
      tilt = 0,
      rest = 0,
      sit = 0
    } = {}
  ) {
    eyes.scale.y = 1 - 0.94 * max(rest, pow(max(0, cos(1.352 * t + root.scale.y * 13)), 328));
    const bounce = 0.021 * walk * cos(2 * stride);
    const asleep = cat ? smooth(0.14, 0.94, rest) * crouch : 0;
    chest.position.y =
      0.458 + bounce - 0.133 * asleep - 0.126 * crouch - 0.096 * sit + hop + 0.004 * sin(3 * t);
    chest.rotation.x = 0.021 * walk * sin(stride * 2) + crouch * 0.156 - 0.694 * sit;
    const graze = sheep ? smooth(0.517, 1.205, nod) : 0;
    if (cat) neck.position.set(0, 0.113 - 0.018 * asleep, 0.261 - 0.051 * asleep);
    if (dog) neck.position.set(0, 0.113 - 0.205 * lap, 0.261 + 0.102 * lap);
    if (sheep) neck.position.set(0, 0.113 - 0.245 * graze, 0.383 + 0.187 * graze);
    neck.rotation.x = nod * 0.721 - 0.18 + 0.049 * cos(1.9 * t) + crouch * 0.34 + 0.201 * graze + 0.416 * sit;
    neck.rotation.y = turn * 0.544;
    head.rotation.set(0.412 * nod + 0.111 + 0.02 * sin(2 * t), turn * 0.47, tilt + 0.065 * sin(1.861 * t));
    tail.rotation.set(
      (sheep ? 0.02 : -0.128) + 0.359 * wag + 0.047 * cos(t * 3),
      (0.19 + 0.593 * wag) * sin(t * (sheep ? 2.16 : 6.472)),
      cat ? 0.376 * sin(2.15 * t) + 0.687 * crouch : 0.013
    );
    if (asleep) {
      tail.rotation.x += (0.168 - tail.rotation.x) * asleep;
      tail.rotation.y += (1.248 - tail.rotation.y) * asleep;
      tail.rotation.z += (1.86 - tail.rotation.z) * asleep;
    }
    pinnae.forEach((ear, i) => {
      ear.rotation.x = (i ? 0.069 : -0.04) + 0.125 * sin(3.04 * t + i) + 0.276 * walk * sin(2 * stride);
      if (!sheep) ear.rotation.z = (i ? -1 : 1) * (0.148 + 0.142 * cos(2.03 * t));
    });
    for (const { thigh, foot, front, s, hip } of legs) {
      // The paw travels back one metre per metre of body travel during stance.
      // Return it forward only while lifted. Diagonal pairs lead each other slightly.
      const phase = (stride / TAU + (s === front ? 0 : 0.5) + (front > 0 ? (cat ? 0.19 : 0.038) : 0)) % 1;
      const flight = smooth(0.437, 1, phase);
      const lift = 0.103 * walk * 4 * flight * (1 - flight);
      const step = ((0.2185 - phase + flight) * walk * period) / root.scale.y;
      // Let the shoulders follow the stride and solve the elbow and hock to the paw.
      const z = 0.011 + 0.732 * step + 0.077 * asleep + sit * (front > 0 ? 0.152 : 0.147);
      const height = chest.position.y - sin(chest.rotation.x) * hip - 0.042 - lift - hop;
      const drop = Math.min(height, Math.sqrt(max(0.04, 0.416 ** 2 - z * z)));
      thigh.position.set(thigh.position.x, drop - height, hip + 0.268 * step);
      const radius = Math.hypot(z, drop);
      const upper = 0.22,
        lower = Math.hypot(0.198, 0.011);
      const bend = Math.acos((radius * radius - upper * upper - lower * lower) / (2 * upper * lower));
      thigh.rotation.x =
        -chest.rotation.x -
        Math.atan2(z, drop) +
        front * Math.atan2(lower * sin(bend), upper + lower * cos(bend));
      foot.rotation.x = Math.atan2(0.011, 0.198) - front * bend;
    }
  }
  return { root, head, pose };
}
// Separate the haunches, forefeet and ears so a resting animal can still listen.
export function rabbit(parent, kit) {
  const fur = kit ? 0xcc986c : 0x9a7454,
    tip = kit ? 0x794736 : 0x543b32;
  const root = group(parent),
    body = joint(root, 0, 0.135, -0.131),
    head = joint(body, 0, 0.111, 0.276);
  oval(body, fur, [0, 0.034, 0.146], [0.118, 0.126, 0.196], [-0.177, 0, 0], 14);
  oval(body, white, [0, -0.021, 0.151], [0.109, 0.089, 0.172], [-0.177, 0, 0], 12);
  oval(body, fur, [0, 0.094, 0.222], [0.093, 0.138, 0.093], [0.346, 0, 0], 12);
  oval(body, white, [0, 0.004, -0.096], [0.049, 0.058, 0.056], [-0.484, 0, 0], 12);
  oval(head, fur, [0, 0.039, 0.019], [0.083, 0.095, 0.086], null, 14);
  oval(head, fur, [0, 0.016, 0.081], [0.06, 0.062, 0.088], [-0.491, 0, 0], 12);
  const nose = joint(head, 0, -0.01, 0.147);
  oval(nose, tip, [0, 0.002, 0.013], [0.016, 0.009, 0.01], null, 9);
  const limbs = sides.map((s) => {
    oval(head, white, [0.023 * s, -0.023, 0.124], [0.029, 0.026, 0.031], null, 11);
    for (let i = 0; i < 3; i++)
      bar(
        head,
        white,
        [0.035 * s, -0.011 - i * 0.009, 0.128],
        [0.139 * s, 0.014 - i * 0.026, 0.167 + i * 0.017],
        0.0013,
        0.00046,
        4
      );
    oval(head, 0xd1ae8d, [0.067 * s, 0.058, 0.061], [0.016, 0.03, 0.032], [0, 0.42 * s, 0], 11);
    oval(head, ink, [0.071 * s, 0.059, 0.067], [0.016, 0.022, 0.021], [0, 0.42 * s, 0], 12);
    oval(head, white, [0.083 * s, 0.067, 0.078], [0.005, 0.006, 0.004], null, 7);
    const ear = joint(head, 0.033 * s, 0.098, -0.011);
    oval(ear, tip, [0, 0.172, 0], [0.036, 0.068, 0.018], null, 11);
    oval(ear, fur, [0, 0.116, 0], [0.043, 0.119, 0.024], null, 12);
    oval(ear, 0xc17f74, [0, 0.123, 0.012], [0.031, 0.096, 0.014], null, 11);
    const hind = joint(body, 0.068 * s, 0.013, 0.046),
      fore = joint(body, 0.049 * s, 0.013, 0.224);
    oval(hind, fur, [0, 0.016, 0], [0.071, 0.124, 0.129], [0.146, 0, 0], 13);
    oval(hind, white, [0.018 * s, -0.123, 0.067], [0.039, 0.028, 0.107], null, 10);
    oval(fore, fur, [0, -0.033, 0.017], [0.038, 0.086, 0.041], [-0.168, 0, 0], 10);
    oval(fore, white, [0, -0.11, 0.043], [0.031, 0.028, 0.062], [-0.116, 0, 0], 11);
    return { ear, hind, fore, s };
  });
  bind(root, 'rabbit');
  root.scale.setScalar(kit ? 0.806 : 1.101);
  function pose(t, lift, spring, listen, nibble) {
    body.position.y = 0.135 + 0.164 * lift - 0.024 * listen;
    body.rotation.x = -0.609 * listen - 0.113 * spring;
    head.rotation.set(
      0.174 + 0.791 * nibble + 0.04 * sin(t * 9.39) - 0.11 * listen,
      0.364 * sin(1.302 * t) + listen * 0.482,
      0.032 * sin(1.4 * t)
    );
    nose.position.y = -0.011 + 0.004 * sin(26 * t);
    for (const { ear, hind, fore, s } of limbs) {
      ear.rotation.set(
        -0.496 + 0.344 * listen - 0.456 * lift + 0.133 * cos(3.783 * t + s),
        0.62 * s,
        -0.199 * s + 0.2 * sin(t * 3.13 + s)
      );
      hind.rotation.x = 0.609 * listen + 0.77 * spring;
      fore.rotation.x = -0.611 * spring + 0.185 * listen;
    }
  }
  return { root, pose };
}

// A red deer has a deep brisket, a narrow waist and an angular hock.
// Keep the head, neck and ears articulated inside one skinned draw.
export function deer(parent, kind) {
  const stag = kind === 'stag',
    calf = kind === 'calf';
  const brown = stag ? 0x965132 : calf ? 0xb66837 : 0xb97844;
  const mane = stag ? 0x6a4432 : 0xa06039,
    cream = 0xffdfaf,
    hoof = 0x312423;
  const root = group(parent);
  const torso = [
    [-0.713, 0.956, 0.041, 0.092],
    [-0.65, 0.956, 0.146, 0.176],
    [-0.572, 0.96, 0.187, 0.234],
    [-0.46, 0.948, 0.207, 0.261],
    [-0.196, 0.956, 0.193, 0.21],
    [0.144, 0.915, 0.231, 0.274],
    [0.359, 0.931, 0.219, 0.303],
    [0.486, 0.913, 0.193, 0.256],
    [0.583, 0.96, 0.115, 0.136],
    [0.63, 0.991, 0.022, 0.059]
  ];
  surface(root, brown, 16, torso.length - 1, (u, v) => {
    const [z, y, w, h] = torso[Math.round(v * (torso.length - 1))];
    return [w * cos(u * TAU), y + h * sin(u * TAU), z];
  });
  oval(root, cream, [0, 0.947, -0.633], [0.148, 0.167, 0.102], [-0.26, 0, 0], 12);
  oval(root, mane, [0, 1.05, -0.704], [0.043, 0.111, 0.047], [0.322, 0, 0], 10);
  oval(root, 0xd3a16a, [0, 0.751, 0.029], [0.167, 0.064, 0.291], [0.146, 0, 0], 12);
  const neck = joint(root, 0, 0.943, 0.391);
  const head = joint(neck, 0, 0.568, 0.387);
  bar(neck, mane, [0, -0.036, -0.03], [0, 0.578, 0.391], stag ? 0.229 : 0.181, 0.081, 14);
  oval(neck, mane, [0, 0.077, 0.112], [0.158, 0.269, 0.164], [0.529, 0, 0], 14);
  oval(head, mane, [0, 0, 0], [0.111, 0.143, 0.15], null, 14);
  bar(head, brown, [0, 0.024, 0.052], [0, -0.094, 0.289], 0.113, 0.063, 13);
  oval(head, 0xe2bb85, [0, -0.116, 0.177], [0.058, 0.044, 0.122], [0.27, 0, 0], 12);
  oval(head, 0x56372b, [0, -0.081, 0.272], [0.065, 0.052, 0.06], null, 12);
  oval(head, hoof, [0, -0.095, 0.307], [0.065, 0.048, 0.044], null, 11);
  const ears = [];
  for (const s of sides) {
    oval(head, 0x211c1b, [s * 0.099, 0.019, 0.089], [0.024, 0.023, 0.031], null, 10);
    oval(head, cream, [s * 0.114, 0.029, 0.106], [0.006, 0.006, 0.008], null, 6);
    const ear = joint(head, 0.062 * s, 0.085, -0.037);
    ears.push(ear);
    oval(ear, mane, [0, 0.094, 0], [0.054, 0.136, 0.039], null, 10);
    oval(ear, cream, [0, 0.109, 0.018], [0.038, 0.101, 0.029], null, 10);
    if (stag) {
      const beam = [
        [0.054, 0.089, -0.007],
        [0.135, 0.236, -0.05],
        [0.294, 0.368, -0.104],
        [0.363, 0.517, -0.21],
        [0.372, 0.666, -0.269],
        [0.317, 0.838, -0.227]
      ];
      const fork = (a, b, w, tip = 0.005) =>
        bar(
          head,
          tip > 0.01 ? 0x815b3e : 0xd9b98b,
          [s * a[0], a[1], a[2]],
          [s * b[0], b[1], b[2]],
          w,
          tip,
          8
        );
      for (let i = 1; i < beam.length; i++) fork(beam[i - 1], beam[i], 0.042 - 0.005 * i, 0.037 - 0.0055 * i);
      fork(beam[1], [0.204, 0.347, 0.123], 0.019);
      fork(beam[2], [0.307, 0.573, 0.018], 0.021);
      fork(beam[3], [0.505, 0.676, -0.121], 0.018);
      fork(beam[4], [0.456, 0.813, -0.424], 0.019);
      fork(beam[4], [0.411, 0.897, -0.244], 0.014);
    }
    const x = s * 0.132;
    for (const f of sides) {
      const offset = s * f * 0.057,
        z = f * 0.397 + offset;
      oval(
        root,
        brown,
        [x, 0.858, z - f * 0.035],
        [0.095, 0.268, f > 0 ? 0.128 : 0.161],
        [f * 0.133, 0, 0],
        12
      );
      const knee = [x, 0.534, z + (f > 0 ? -0.036 : 0.067)];
      const hock = [x, 0.273, z + (f > 0 ? -0.071 : -0.165)];
      const ankle = [x, 0.082, hock[2] + 0.021];
      bar(root, brown, [x, 0.827, z], knee, 0.095, 0.043, 9);
      bar(root, mane, knee, hock, 0.043, 0.03, 9);
      oval(root, mane, hock, [0.037, 0.042, 0.036], null, 9);
      bar(root, mane, hock, ankle, 0.031, 0.023, 8);
      oval(root, mane, ankle, [0.036, 0.038, 0.036], null, 9);
      oval(root, hoof, [x, 0.046, ankle[2] + 0.013], [0.043, 0.054, 0.059], [-0.321, 0, 0], 9);
    }
    if (calf)
      for (let i = 0; i < 17; i++) {
        const z = -0.533 + 0.112 * (i % 9);
        const y = 1.024 + 0.064 * (i % 2) + 0.029 * sin(i * 7.13);
        oval(root, cream, [s * (z < 0 ? 0.158 : 0.19), y, z], [0.028, 0.021, 0.034], null, 6);
      }
  }
  bind(root, kind);
  root.scale.setScalar(stag ? 1.064 : calf ? 0.618 : 0.934);
  function graze(time, attention) {
    const bite = (1 - attention) * smooth(-0.49, 0.61, sin(time * 0.439));
    neck.rotation.set(
      2.121 * bite + 0.132 - 0.216 * attention,
      0.183 * sin(time * 0.571) + 0.259 * attention,
      0,
      'YXZ'
    );
    head.rotation.set(
      0.097 - 1.162 * bite + 0.046 * cos(time * 3.1),
      0.158 * sin(time) + 0.204 * attention,
      0.058 * cos(time * 0.914)
    );
    for (const [i, ear] of ears.entries())
      ear.rotation.set(
        0.041 + 0.146 * sin(time * 1.72 + i),
        0.315 * cos(time * 2.67 + i),
        (i ? -1 : 1) * (1.015 - 0.515 * attention + 0.069 * sin(time * 2.03))
      );
  }
  return { root, graze };
}

// The toes stay on the cut surface while the hips, head and brush pivot.
export function squirrel(parent) {
  const root = group(parent),
    hip = joint(root, 0, 0.071, -0.034);
  const coat = 0x994727,
    chest = 0xf1dfbc,
    ear = 0x582919,
    toe = 0x713522;
  oval(hip, coat, [0, 0.037, 0.016], [0.055, 0.084, 0.063], [0.156, 0, 0], 16);
  oval(hip, chest, [0, 0.043, 0.039], [0.047, 0.078, 0.056], [0.24, 0, 0], 14);
  const skull = joint(hip, 0, 0.123, 0.039);
  oval(skull, coat, [0, 0.006, 0.003], [0.046, 0.048, 0.052], null, 18);
  oval(skull, coat, [0, -0.005, 0.036], [0.036, 0.028, 0.043], [0.346, 0, 0], 14);
  oval(skull, chest, [0, -0.021, 0.044], [0.033, 0.016, 0.027], null, 14);
  oval(skull, ear, [0, -0.007, 0.077], [0.011, 0.006, 0.007], null, 9);
  const paws = joint(hip, 0, 0.062, 0.1);
  oval(paws, 0x985e32, [0, 0, 0], [0.019, 0.022, 0.021], null, 12);
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8;
    oval(paws, 0xdf9a4f, [0.016 * sin(a), 0.002, 0.017 * cos(a)], [0.005, 0.019, 0.005], null, 8);
  }
  for (const s of sides) {
    oval(skull, 0xe29b62, [s * 0.035, 0.015, 0.029], [0.014, 0.016, 0.017], null, 12);
    oval(skull, ink, [s * 0.041, 0.016, 0.034], [0.013, 0.014, 0.014], null, 14);
    oval(skull, 0xfffdea, [s * 0.049, 0.022, 0.044], [0.0035, 0.0035, 0.0035], null, 8);
    oval(skull, coat, [s * 0.024, 0.051, -0.017], [0.014, 0.031, 0.011], [0, 0.31 * s, -s * 0.105], 13);
    oval(skull, 0xdd9664, [s * 0.025, 0.055, -0.008], [0.009, 0.022, 0.005], [0, 0.31 * s, -s * 0.105], 11);
    for (let i = 0; i < 7; i++) {
      const t = (i - 3) / 3;
      bar(
        skull,
        ear,
        [s * (0.026 + t * 0.008), 0.062, -0.017],
        [s * (0.029 + t * 0.011), 0.095 - 0.009 * t * t, -0.026 - 0.004 * cos(i)],
        0.0037,
        0.00022,
        4
      );
    }
    for (let i = 0; i < 4; i++)
      bar(
        skull,
        0xe3c4a4,
        [s * 0.018, -0.015, 0.058],
        [s * 0.066, -0.019 + 0.006 * i, 0.086 - 0.006 * i],
        0.00064,
        0.00019,
        3
      );
    oval(root, coat, [s * 0.044, 0.058, -0.017], [0.026, 0.048, 0.054], [-0.292, 0, 0], 14);
    oval(root, toe, [s * 0.045, 0.011, 0.021], [0.015, 0.012, 0.046], [-0.064, 0.165 * s, 0], 11);
    oval(hip, coat, [s * 0.039, 0.071, 0.061], [0.019, 0.021, 0.044], [0.458, -0.101 * s, 0], 13);
    oval(paws, toe, [s * 0.021, 0.001, -0.004], [0.012, 0.013, 0.024], [0.228, -0.21 * s, 0], 12);
    for (let i = 0; i < 3; i++)
      bar(
        paws,
        coat,
        [s * 0.023, 0.001, 0.006],
        [s * 0.013, 0.002 + 0.005 * i, 0.018 - 0.001 * i],
        0.0026,
        0.0015,
        5
      );
  }
  const brush = joint(hip, 0, -0.019, -0.034);
  // Section centres follow the spine of the tail from the rump back over the shoulders.
  const rings = [
    [0, 0.019],
    [0.026, 0.027],
    [0.058, 0.039],
    [0.099, 0.054],
    [0.148, 0.06],
    [0.196, 0.056],
    [0.239, 0.046],
    [0.26, 0.032],
    [0.275, 0.012],
    [0.279, 0.001]
  ];
  surface(brush, 0x833d21, 18, rings.length - 1, (u, v) => {
    const [y, r] = rings[Math.round(v * (rings.length - 1))];
    return [sin(TAU * u) * r * 0.77, y, -0.106 * sin(2.84 * v) + r * cos(TAU * u) - 0.015];
  });
  for (let i = 0; i < 422; i++) {
    const a = i * 2.39996,
      t = 0.44 + 7.82 * ((i * 0.41421356) % 1),
      k = Math.floor(t);
    const y = rings[k][0] + (t - k) * (rings[k + 1][0] - rings[k][0]);
    const r = rings[k][1] + (t - k) * (rings[k + 1][1] - rings[k][1]);
    const x = sin(a) * r * 0.751,
      z = -0.106 * sin((2.84 * t) / 9) + r * cos(a) * 0.972 - 0.015;
    bar(
      brush,
      t > 6.04 + 0.83 * cos(i * 7) ? 0xdcaf8c : i % 4 === 0 ? 0xc28358 : 0x9d542d,
      [x, y, z],
      [x * 1.21, y + 0.033 + 0.011 * cos(i * 3), z - 0.037 * cos(t * 0.349) + 0.014 * cos(a)],
      0.0038,
      0.00034,
      4
    );
  }
  bind(root, 'squirrel');
  return {
    root,
    update(t, attention) {
      const pause = smooth(0.15, 0.83, Math.sin(0.743 * t + 0.8));
      const listen = Math.max(0.76 * pause, attention * (0.62 + 0.38 * Math.sin(t * 1.19)));
      const nibble = (1 - listen) * (0.5 + 0.5 * Math.cos(t * 14.79));
      hip.rotation.x = 0.137 - 0.164 * listen + 0.035 * nibble;
      skull.rotation.set(
        0.449 - 0.53 * listen + 0.115 * nibble,
        0.113 * Math.sin(t * 1.63) - 0.734 * listen,
        -0.126 * pause
      );
      paws.position.y = 0.064 + 0.013 * nibble - 0.017 * listen;
      paws.rotation.x = 0.192 * sin(t * 4.6);
      brush.rotation.set(
        -0.053 + 0.066 * sin(t * 1.631),
        0.187 * sin(t * 1.328),
        0.204 + 0.135 * sin(t * 1.738) + 0.148 * listen
      );
    }
  };
}

// The swan carries its primaries high. The smaller grey birds have a short,
// downy neck and paddle in its wake.
export function swan(parent, chick) {
  const root = group(parent),
    neck = joint(root, 0, 0.112, 0.336);
  const down = chick ? 0xa9a399 : 0xfff9f0,
    shade = chick ? 0x857669 : 0xd9d3c9;
  oval(root, down, [0, -0.013, 0], [0.263, 0.239, 0.543], null, 18);
  oval(root, shade, [0, 0.037, -0.374], [0.151, 0.092, 0.331], [0.264, 0, 0], 12);
  for (const s of sides) {
    oval(root, shade, [s * 0.157, 0.079, -0.106], [0.149, 0.159, 0.39], [0.178, 0.063 * s, 0], 14);
    oval(root, down, [s * 0.168, 0.092, -0.069], [0.14, 0.16, 0.364], [0.235, 0.018 * s, 0], 14);
    if (!chick)
      for (let j = 0; j < 7; j++) {
        const a = j / 6;
        oval(
          root,
          j % 2 ? 0xeee9e1 : down,
          [s * (0.166 + 0.119 * a), 0.252 - 0.092 * a, -0.255 + 0.17 * a],
          [0.053, 0.076, 0.354 - 0.089 * a],
          [0.44 - 0.206 * a, 0.12 * s, 0.059 * s],
          10
        );
      }
  }
  const h = chick ? 0.312 : 0.641;
  tube(
    neck,
    down,
    [
      [0, -0.046, -0.036],
      [0, 0.13 * h, 0.049],
      [0, 0.48 * h, 0.012],
      [0, h * 0.864, 0.026],
      [0, h, 0.083]
    ],
    chick ? 0.094 : 0.067,
    false,
    16,
    10
  );
  oval(neck, down, [0, 0.015, 0], [0.133, 0.118, 0.123], null, 12);
  const head = joint(neck, 0, h, 0.083);
  const face = group(head);
  if (chick) face.scale.setScalar(1.47);
  oval(face, down, [0, 0.009, 0.022], [0.084, 0.089, 0.129], [0.277, 0, 0], 16);
  oval(face, ink, [0, -0.016, 0.134], [0.052, 0.049, 0.063], [0.61, 0, 0], 12);
  oval(face, chick ? 0x514b49 : 0xed7128, [0, -0.072, 0.19], [0.04, 0.029, 0.087], [0.638, 0, 0], 12);
  oval(face, ink, [0, -0.119, 0.247], [0.031, 0.017, 0.024], [0.587, 0, 0], 9);
  for (const s of sides) {
    if (!chick) oval(face, ink, [s * 0.045, 0.003, 0.097], [0.023, 0.022, 0.054], [0.38, s * -0.17, 0], 10);
    oval(face, black, [s * 0.068, 0.017, 0.072], [0.014, 0.016, 0.017], null, 9);
    oval(face, white, [s * 0.078, 0.023, 0.078], [0.004, 0.004, 0.004], null, 8);
  }
  bind(root, chick ? 'cygnet' : 'swan');
  if (chick) root.scale.setScalar(0.412);
  return {
    root,
    bill: () => head.localToWorld(V(0, -0.119, 0.247)),
    update(t, dip = 0) {
      const preen = smooth(0.324, 0.873, sin(0.334 * t));
      neck.rotation.x = 1.503 * dip + 0.116 + 0.19 * preen + 0.048 * sin(1.41 * t);
      head.rotation.set(0.053 + 0.125 * sin(2.42 * t), 0.191 * sin(t) - 1.12 * preen, 0.101 * sin(1.018 * t));
    }
  };
}
