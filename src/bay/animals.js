import { smooth } from '../routes.js';
import { group, oval, bar, tube, disk, surface, ring, HALF_PI as H, TAU } from '../camper/workshop.js';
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
  for (const s of sides) {
    const x = ewe ? 0.113 : 0.078,
      z = ewe ? 0.087 : 0.119;
    if (dog) {
      oval(head, sable, [s * 0.099, -0.034, 0.055], [0.052, 0.065, 0.063], null, 10);
      oval(head, 0xae7248, [s * 0.077, 0.051, 0.103], [0.032, 0.014, 0.024], [0, s * 0.341, s * -0.17], 9);
    }
    if (ewe) oval(head, white, [s * 0.116, 0.027, 0.063], [0.032, 0.046, 0.054], null, 9);
    oval(head, ink, [s * x, 0.013, z], [0.022, 0.023, 0.019], null, 11);
    oval(head, 0xfffcdb, [s * x + 0.002, 0.021, z + 0.017], [0.005, 0.005, 0.004], null, 6);
  }
  return ears(head, dog, ewe);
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
  bib(breast, white);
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
  const pinnae = face(head, dog, sheep);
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
      legs.push({ thigh, foot, s, front });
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
  function pose(t, { stride = 0, walk = 0, nod = 0, turn = 0, crouch = 0, wag = 0, hop = 0 } = {}) {
    const bounce = 0.021 * walk * cos(2 * stride);
    chest.position.y = 0.458 + bounce - 0.126 * crouch + hop + 0.004 * sin(3 * t);
    chest.rotation.x = 0.021 * walk * sin(stride * 2) + crouch * 0.156;
    const graze = sheep ? smooth(0.517, 1.205, nod) : 0;
    if (sheep) neck.position.set(0, 0.113 - 0.245 * graze, 0.383 + 0.187 * graze);
    neck.rotation.x = nod * 0.721 - 0.18 + 0.049 * cos(1.9 * t) + crouch * 0.34 + 0.201 * graze;
    neck.rotation.y = turn * 0.544;
    head.rotation.set(0.412 * nod + 0.111 + 0.02 * sin(2 * t), turn * 0.47, 0.065 * sin(1.861 * t));
    tail.rotation.set(
      (sheep ? 0.02 : -0.128) + 0.359 * wag + 0.047 * cos(t * 3),
      (0.19 + 0.593 * wag) * sin(t * (sheep ? 2.16 : 6.472)),
      cat ? 0.376 * sin(2.15 * t) : 0.013
    );
    pinnae.forEach((ear, i) => {
      ear.rotation.x = (i ? 0.069 : -0.04) + 0.125 * sin(3.04 * t + i) + 0.276 * walk * sin(2 * stride);
      if (!sheep) ear.rotation.z = (i ? -1 : 1) * (0.148 + 0.142 * cos(2.03 * t));
    });
    for (const { thigh, foot, front, s } of legs) {
      const swing = s * front * walk;
      const tread = 0.615 * sin(stride) * swing;
      const lift = 0.894 * max(0, swing * cos(stride));
      const fold = lift + 0.763 * crouch;
      thigh.rotation.x = tread + fold * (front > 0 ? 0.48 : -0.54) - hop;
      foot.rotation.x = (front > 0 ? -1 : 1) * fold;
      const reach = 0.22 * (cos(thigh.rotation.x) + cos(thigh.rotation.x + foot.rotation.x));
      const height = chest.position.y - chest.rotation.x * thigh.position.z - 0.022;
      thigh.scale.y = max(0.6, (height - 0.11 * lift - hop) / max(0.21, reach));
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
