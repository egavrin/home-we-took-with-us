import * as T from '../../vendor/three.module.min.js';
import {
  group,
  oval,
  paint,
  tube,
  bar,
  disk,
  ring,
  surface,
  assemble,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { smooth, randomStream } from '../routes.js';
const { sin, cos, PI } = Math;

// Sample the ink, not the paper. Neither the pixels nor the resulting colours
// are written to the album. A replacement drawing only has to fit the frame.
function paints(picture) {
  const page = document.createElement('canvas');
  page.width = 92;
  page.height = 64;
  const g = page.getContext('2d', { willReadFrequently: true });
  g.drawImage(picture.image, 0, 0, 92, 64);
  return (x, y, w, h, base) => {
    const ink = g.getImageData(x, y, w, h).data;
    const sum = new T.Color(0);
    let all = 0;
    for (let i = 0; i < ink.length; i += 4) {
      const r = ink[i] / 255,
        b = ink[i + 2] / 255,
        a = ink[i + 1] / 255;
      const weight = (Math.max(r, a, b) - Math.min(r, a, b)) ** 2;
      sum.r += r * weight;
      sum.g += a * weight;
      sum.b += b * weight;
      all += weight;
    }
    const tone = new T.Color(base);
    if (all < 0.001) return tone;
    return tone.lerp(
      sum.multiplyScalar(1 / all).convertSRGBToLinear(),
      0.816 * smooth(0, 0.115, all / (w * h))
    );
  };
}

function plumage() {
  const page = document.createElement('canvas');
  page.width = 512;
  page.height = 256;
  const g = page.getContext('2d');
  const random = randomStream(175981);
  const wash = g.createLinearGradient(0, 0, 0, 256);
  wash.addColorStop(0, '#fffefa');
  wash.addColorStop(0.38, '#f3f1e8');
  wash.addColorStop(0.86, '#958b87');
  wash.addColorStop(1, '#65575c');
  g.fillStyle = wash;
  g.fillRect(0, 0, 512, 256);
  g.lineCap = 'round';
  for (let i = 0; i < 19; i++)
    for (let j = -1; j < 34; j++) {
      const x = (j + (i % 2) * 0.5) * 16 + 3 * random(),
        y = i * 13 + 3 * random();
      for (let k = 0; k < 16; k++) {
        const d = (random() - 0.5) * 16;
        g.strokeStyle = random() > 0.66 ? '#64445626' : '#fffbea46';
        g.lineWidth = 0.59 + 0.84 * random();
        g.beginPath();
        g.moveTo(x + d, y - 11);
        g.quadraticCurveTo(x + d * 1.155, y + 1, x + d * 0.56, y + 10 + random() * 5 - Math.abs(d) * 0.7);
        g.stroke();
      }
    }
  const map = new T.CanvasTexture(page);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function paintBox(maps) {
  const birds = paints(maps.birds);
  const flower = paints(maps.flower);
  return {
    plume: plumage(),
    chest: [birds(15, 26, 24, 16, 0xe97897), birds(56, 31, 23, 15, 0x966bc2)],
    wing: birds(67, 11, 21, 11, 0x4c9fcb),
    crown: birds(40, 5, 16, 11, 0xe76b54),
    bloom: flower(37, 3, 17, 14, 0xfb6234),
    bell: flower(9, 24, 19, 32, 0xfa9a33)
  };
}

function pigment(c, amount) {
  return c.clone().lerp(new T.Color(amount > 0 ? 0xfff9d1 : 0x140b2e), Math.abs(amount));
}

// +Z is the bill. Feet stay fixed on the metal cap when the head turns.
export function paintedBird(parent, ink, maps, index) {
  const anchor = group(parent);
  anchor.name = 'Painted companion ' + (index + 1);
  const colour = ink.chest[index];
  const down = (c) =>
    paint(c, 0.828, 0, { map: ink.plume, normalMap: maps.fleece, normalScale: new T.Vector2(0.506, 0.506) });
  const breast = down(colour),
    chin = down(pigment(colour, 0.33)),
    head = down(index ? ink.crown : colour);
  const shade = down(pigment(colour, -0.288)),
    sky = down(ink.wing),
    blue = down(pigment(ink.wing, -0.494));
  const cream = paint(0xffe6b5, 0.76),
    feet = paint(0x92602f, 0.593),
    gold = paint(0xeb9623, 0.561);
  const pupil = paint(0x180e1c, 0.195),
    dot = paint(0xffffec, 0.262, 0, { emissive: 0x7d6142 });
  const legs = group(anchor);
  for (const s of [-1, 1]) {
    bar(legs, feet, [s * 0.015, 0.004, 0], [s * 0.017, 0.04, -0.006], 0.0023);
    for (let j = -1; j < 2; j++)
      tube(
        legs,
        feet,
        [
          [s * 0.015, 0.004, -0.002],
          [s * 0.015 + j * 0.003, 0.004, 0.008],
          [s * 0.015 + j * 0.006, 0.002, 0.023],
          [s * 0.015 + j * 0.006, -0.003, 0.026]
        ],
        0.00139,
        false,
        7,
        5
      );
    tube(
      legs,
      feet,
      [
        [s * 0.015, 0.004, 0],
        [s * 0.016, 0.003, -0.012],
        [s * 0.016, -0.001, -0.017]
      ],
      0.00164
    );
  }
  assemble(legs, 'Claws', false);
  const back = group(anchor, [0, 0.068, -0.002]);
  const body = group(back);
  oval(body, breast, [0, 0, 0], [0.043, 0.045, 0.066], [-0.385, 0, 0], 33);
  for (let i = 0; i < 17; i++) {
    const a = PI * (i / 16 - 0.5);
    oval(
      body,
      i % 4 ? breast : chin,
      [0.0411 * sin(a), -0.008 + 0.0042 * cos(3 * a), 0.046 * cos(a)],
      [0.0041, 0.0093, 0.0021],
      [-0.384, a, 0.043 * sin(i), 'YXZ'],
      9
    );
  }
  for (let i = -2; i <= 2; i++) {
    const tilt = i * 0.138;
    oval(
      body,
      i % 2 ? sky : blue,
      [i * 0.011, 0.002, -0.081],
      [0.012, 0.0033, 0.059 - Math.abs(i) * 0.0053],
      [0.124 - i * 0.036, tilt, 0],
      15
    );
  }
  for (const s of [-1, 1])
    for (let i = 1; i < 6; i++) {
      const z = 0.026 - i * 0.011;
      oval(
        body,
        i % 2 ? chin : shade,
        [s * (0.0417 - Math.abs(z) * 0.154), -0.006, z],
        [0.0019, 0.004, 0.007],
        [-0.475, 0, 0],
        9
      );
    }
  assemble(body, 'Feather coat', false);
  body.children.find((m) => m.material === breast).name = 'Velvet breast';
  const face = group(back, [0, 0.038, 0.039]);
  const cap = group(face),
    eyes = [];
  oval(cap, head, [0, 0, 0], [0.0377, 0.035, 0.0389], null, 33);
  oval(cap, chin, [0, -0.016, 0.014], [0.03246, 0.021, 0.027], [0.04, 0, 0], 24);
  for (const s of [-1, 1]) {
    oval(cap, cream, [s * 0.0268, 0.004, 0.025], [0.0042, 0.0089, 0.0091], [0, -s * 0.758, 0], 17);
    const eye = group(face, [s * 0.0274, 0.005, 0.0261], [0, -s * 0.78, 0]);
    oval(eye, pupil, [0, 0, 0], [0.0052, 0.00741, 0.00708], null, 20);
    oval(eye, dot, [s * 0.00438, 0.00314, 0.00179], [0.0013, 0.00153, 0.00126], null, 9);
    eyes.push(assemble(eye, 'Blink', false));
    for (let i = 0; i < 4; i++)
      oval(
        cap,
        shade,
        [s * (0.032 - 0.00067 * i), 0.015 + 0.0021 * i, -0.0025 * i],
        [0.0024, 0.00149, 0.0064],
        [0.515, s * 0.23, 0],
        9
      );
  }
  bar(cap, gold, [0, -0.0052, 0.033], [0, -0.009, 0.055], 0.0086, 0.00044, 14);
  bar(cap, feet, [0, -0.0103, 0.033], [0, -0.01, 0.053], 0.0057, 0.00045, 11);
  for (let i = -3; i <= 3; i++)
    oval(
      cap,
      index ? breast : chin,
      [i * 0.0031, 0.033 - Math.abs(i) * 0.0003, -0.0113],
      [0.00251, 0.00349, 0.0159],
      [0.263, i * 0.12, 0.147],
      12
    );
  if (index) {
    const flower = group(cap, [-0.017, 0.031, 0.013], [0.584, 0.38, 0.38]);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      oval(flower, breast, [0.007 * cos(a), 0, 0.007 * sin(a)], [0.0069, 0.003, 0.0041], [0, -a, 0], 10);
    }
    oval(flower, gold, [0, 0.002, 0], [0.0047, 0.0038, 0.0047], null, 10);
  }
  assemble(cap, 'Head and cap', false);
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = group(back, [s * 0.033, 0.013, 0.012]);
    oval(wing, blue, [s * 0.056, -0.004, -0.016], [0.062, 0.0076, 0.029], [0.04, s * 0.25, 0], 19);
    for (let i = 0; i < 10; i++) {
      const theta = 0.133 + i * 0.064;
      const dx = 0.073 - i * 0.0036,
        dz = 0.006 - i * 0.0068;
      oval(
        wing,
        i % 2 ? sky : blue,
        [s * dx, 0.0019 - i * 0.00066, dz],
        [0.078 - 0.00418 * i, 0.0041, 0.0097],
        [0.044, theta * s, 0],
        13
      );
    }
    for (let i = 0; i < 6; i++) {
      oval(
        wing,
        i % 2 ? breast : sky,
        [s * (0.038 - 0.003 * i), 0.0085 - i * 0.00038, 0.005 - i * 0.00875],
        [0.043, 0.00417, 0.0079],
        [0.017, s * (0.064 + i * 0.077), 0],
        14
      );
    }
    wings.push(assemble(wing, 'Flight feathers', false));
  }
  function pose(t) {
    const a = t - 1.153 * index;
    const perch = smooth(123, 133.7, a) - smooth(147.23, 153, a);
    const rest = smooth(132.9, 134.61, a) - smooth(146.95, 147.676, a);
    const lift = smooth(147.1, 153, a),
      land = 1 - smooth(123, 133.7, a);
    const nudge = smooth(138.965, 141, a) - smooth(143.76, 145.753, a);
    const sway = 0.045 * cos(3.64 * t + index);
    const near = 1.183 + (index ? 0.044 : -0.044);
    const glide = 1.18 + 1.414 * index + 0.411 * sin(a * 0.63);
    anchor.position.set(
      near + glide * land + 6.37 * lift,
      1.885 + (0.415 + 0.283 * index + 0.29 * cos(0.75 * a) + sway) * land + 3.516 * lift,
      -2.015 + (0.953 * sin(0.522 * a) - 0.06) * land - 6.49 * lift
    );
    anchor.rotation.y = (PI - 0.259 + 0.283 * cos(0.67 * a)) * (1 - perch) + (index ? -0.015 : 0.046) * perch;
    face.position.y = 0.038 + 0.009 * index * rest;
    back.position.y = 0.068 - 0.004 * rest;
    legs.scale.setScalar(0.258 + 0.742 * rest);
    back.rotation.x = 0.233 * (1 - rest) + 0.079 * sin(0.962 * a) * rest - 0.047 * nudge;
    back.rotation.z = (index ? 1 : -1) * 0.063 * cos(0.937 * a) * (1 - rest);
    face.rotation.set(
      0.103 * sin(2.15 * a),
      0.238 * sin(1.37 * a) + (index ? -0.492 : 0.485) * nudge,
      -0.104 * cos(a * 1.85)
    );
    const blink = 1 - 0.96 * Math.pow(Math.max(0, cos(1.837 * a)), 243);
    eyes.forEach((eye) => (eye.scale.y = blink));
    for (const [i, wing] of wings.entries()) {
      const beat = sin(a * 15.438 + 0.513 * sin(a * 2.365)) * (0.48 + 0.45 * sin(a * 1.613));
      wing.rotation.set(
        0.136 - 0.972 * rest,
        -(i ? 1 : -1) * (-1.305 * rest + 0.03),
        (i ? 1 : -1) * ((0.096 + beat) * (1 - rest) - 0.299 * rest),
        'YZX'
      );
      wing.scale.set(1 - rest * 0.481, 1, 1 - 0.197 * rest);
    }
  }
  return { anchor, pose };
}

function leaf(parent, base, colour, length, width, bend) {
  const leaf = group(parent, base);
  surface(leaf, colour, 9, 13, (u, v) => {
    const x = (u - 0.5) * 2;
    const half = width * Math.pow(Math.max(0, sin(v * PI)), 0.67);
    return [x * half, v * length, half * (x * x * 0.6 - 0.19) + bend * v * v + 0.003 * sin(5 * v + x)];
  });
  return leaf;
}

export function gardenFlower(parent, ink, maps) {
  const root = group(parent);
  const colour = (tone) =>
    paint(tone, 0.719, 0, { side: T.DoubleSide, bumpMap: maps.powder, bumpScale: 0.0018 });
  const berry = colour(ink.bloom),
    sun = colour(pigment(ink.bloom, 0.164)),
    bell = colour(ink.bell);
  const lime = colour(0x78972c),
    mint = colour(0x437234);
  const dark = paint(0x47263b),
    gold = paint(0xf6b338),
    dew = paint(0xbdeff2, 0.072, 0.46, { transparent: true, opacity: 0.73 });
  const pot = group(root);
  const glaze = paint(0x9a4e52, 0.41, 0, { map: maps.powder, bumpMap: maps.powder, bumpScale: 0.003 });
  disk(pot, glaze, [0, 0.127, 0], 0.186, 0.248, null, 0.139, 39);
  disk(pot, glaze, [0, 0.24, 0], 0.2, 0.048, null, 0.198, 39);
  ring(pot, gold, [0, 0.228, 0], 0.199, 0.0033, [-H, 0, 0]);
  ring(pot, glaze, [0, 0.011, 0], 0.132, 0.0142, [-H, 0, 0]);
  disk(pot, dark, [0, 0.262, 0], 0.177, 0.009);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    oval(pot, gold, [0.177 * sin(a), 0.16, 0.177 * cos(a)], [0.013, 0.018, 0.006], [0, a, 0.265], 9);
  }
  assemble(pot, 'Berry-glazed stoneware', false);
  const plant = group(root, [0, 0.263, 0]);
  plant.name = 'Little garden';
  const stalk = group(plant);
  tube(
    stalk,
    mint,
    [
      [0, 0, 0],
      [-0.02, 0.224, -0.016],
      [0.026, 0.336, 0.021],
      [0.005, 0.517, 0]
    ],
    0.013
  );
  tube(
    stalk,
    mint,
    [
      [0.034, 0, 0],
      [0.082, 0.109, 0.001],
      [0.221, 0.133, 0.003],
      [0.286, 0.206, 0.01]
    ],
    0.0095
  );
  tube(
    stalk,
    mint,
    [
      [-0.03, 0, 0],
      [-0.114, 0.122, 0],
      [-0.254, 0.111, 0.003],
      [-0.357, 0.211, 0],
      [-0.458, 0.222, 0.004],
      [-0.516, 0.093, 0.003],
      [-0.489, 0.024, -0.006]
    ],
    0.0118
  );
  for (const [x, y, a, l] of [
    [-0.063, 0.047, 1.43, 0.245],
    [0.017, 0.254, -1.16, 0.242],
    [0.042, 0.059, -1.33, 0.174],
    [-0.019, 0.328, 1.168, 0.171],
    [0.21, 0.13, -0.992, 0.123]
  ]) {
    leaf(stalk, [x, y, 0], a > 0 ? lime : mint, l, 0.053, 0.094).rotation.z = a;
    tube(
      stalk,
      lime,
      [
        [x, y, 0.004],
        [x - 0.4 * l * sin(a), y + 0.45 * l * cos(a), 0.013],
        [x - 0.85 * l * sin(a), y + 0.83 * l * cos(a), 0.079]
      ],
      0.0022
    );
  }
  for (let i = 0; i < 3; i++) {
    const bellRoot = group(stalk, [-0.491 + i * 0.068, 0.043 - i * 0.093, 0.002], [0, 0.077, i * 0.273]);
    if (i)
      bar(
        stalk,
        mint,
        [-0.49 + (i - 1) * 0.068, 0.048 - (i - 1) * 0.093, 0],
        [-0.487 + i * 0.068, 0.048 - i * 0.093, 0],
        0.0056
      );
    surface(bellRoot, bell, 23, 10, (u, v) => {
      const r = 0.009 + 0.053 * v + 0.012 * sin(3 * v);
      return [cos(u * TAU) * r, -v * 0.084 + 0.013 * v ** 4 * cos(5 * TAU * u), sin(u * TAU) * r];
    });
    oval(bellRoot, gold, [0, -0.068, 0.011], [0.032, 0.04, 0.027], null, 13);
  }
  const scatter = randomStream(1038);
  for (let i = 0; i < 33; i++) {
    const a = (i * TAU) / 33,
      r = 0.197 + 0.058 * scatter();
    oval(
      stalk,
      i % 5 ? lime : mint,
      [r * sin(a), -0.25, r * cos(a)],
      [0.005, 0.036 * scatter(), 0.008],
      [0.2, a, -0.31],
      7
    );
  }
  assemble(stalk, 'Curling stems', false);
  const blossoms = [
    [0.005, 0.518, 0.011],
    [0.286, 0.206, 0.01]
  ].map(([x, y, z], i) => {
    const cup = group(plant, [x, y, z], [-0.285 + i * 0.2, 0.125 - i * 0.52, 0]);
    if (i) cup.scale.setScalar(0.544);
    const seeds = group(cup);
    oval(seeds, dark, [0, 0, 0.03], [0.058, 0.058, 0.043], null, 22);
    for (let j = 0; j < 52; j++) {
      const a = j * 2.39996,
        r = 0.00741 * Math.sqrt(j);
      oval(
        seeds,
        j % 4 ? gold : bell,
        [r * cos(a), r * sin(a), 0.077 - 0.024 * (r / 0.052) ** 2],
        [0.005, 0.005, 0.0064],
        null,
        7
      );
    }
    assemble(seeds, 'Pollen', false);
    const petals = group(cup);
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8;
      const tip = leaf(
        petals,
        [0, 0, 0.012],
        j % 2 ? berry : sun,
        0.199 - 0.024 * (j % 2),
        0.0793,
        0.033 + 0.038 * (j % 2)
      );
      tip.rotation.z = a;
      for (let k = 0; k < 2; k++) {
        const d = 0.002 + 0.005 * scatter();
        oval(
          tip,
          dew,
          [0.02 * sin(k + a), 0.152 + 0.01 * k, 0.025 + 0.016 * (j % 2)],
          [d, d, 0.78 * d],
          null,
          8
        );
      }
    }
    return { cup, petals: assemble(petals, 'Silk petals', false) };
  });
  function grow(t) {
    const b = smooth(45.75, 54.333, t);
    plant.scale.set(0.23 + 0.77 * b, 0.052 + 0.948 * b, 0.33 + 0.67 * b);
    plant.rotation.z = 0.057 * sin(0.915 * t);
    for (const [i, { cup, petals }] of blossoms.entries()) {
      const k = smooth(50 + i * 1.77, 55 + i * 1.367, t);
      cup.scale.setScalar((i ? 0.544 : 1) * (0.039 + 0.961 * k));
      petals.scale.set(0.19 + 0.81 * k, 0.19 + 0.81 * k, 1.63 - 0.63 * k);
      petals.rotation.z = 0.515 * (1 - k);
    }
  }
  return { root, grow };
}
