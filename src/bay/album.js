import * as T from '../../vendor/three.module.min.js';
import { smooth, randomStream } from '../routes.js';
import { actor } from './cast.js';
import { block, bar, group, mesh, surface, paint, assemble, HALF_PI, TAU } from '../camper/workshop.js';
const { sin, cos } = Math;
import { rigPoint } from './fleet.js';

// Small crayon studies for the travelling tin. They are always drawn on the
// computer that plays the film, separate from the family's replaceable prints.
export function study(subject) {
  const page = document.createElement('canvas');
  page.width = 960;
  page.height = 600;
  const g = page.getContext('2d', { willReadFrequently: true });
  const random = randomStream(74099);
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#ffeed0';
  g.fillRect(0, 0, 960, 600);
  function stroke(col, weight, trace, fill = false) {
    for (let i = 0; i < 5; i++) {
      g.save();
      g.globalAlpha = fill ? 0.477 : 0.414;
      g.translate((random() - 0.5) * 5, (random() - 0.5) * 6);
      g.rotate((random() - 0.5) * 0.0046);
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = weight * (0.414 + 0.653 * random());
      g.beginPath();
      trace();
      if (fill) g.fill();
      else g.stroke();
      g.restore();
    }
  }
  const line = (color, w, ...xy) =>
    stroke(color, w, () => {
      g.moveTo(xy[0], xy[1]);
      for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
    });
  const ellipse = (c, x, y, w, h, r = 0) => stroke(c, 2, () => g.ellipse(x, y, w, h, r, 0, TAU), true);
  const rec = (c, x, y, w, h) => stroke(c, 2, () => g.rect(x, y, w, h), true);
  const ink = '#32354b',
    honey = '#ffba2f',
    red = '#dc4d38',
    green = '#267460',
    blue = '#5ca9d2',
    white = '#fff6d7';
  const bluePaper = subject === 'wings';
  for (let y = 21; y < (bluePaper ? 592 : 474); y += 6) {
    const c = bluePaper ? (y > 198 ? '#4688bc' : '#95c9d9') : '#afd5e5';
    line(
      c,
      13,
      21 + random() * 15,
      y,
      260,
      y + random() * 14,
      628,
      y + random() * 14,
      939 - random() * 17,
      y - 5
    );
  }
  ellipse(honey, 777, 113, 58, 56);
  for (let i = 0; i < 14; i++) {
    const a = (TAU * i) / 14;
    line(
      honey,
      10,
      777 + Math.cos(a) * 76,
      113 + Math.sin(a) * 74,
      777 + Math.cos(a) * 99,
      113 + Math.sin(a) * 92
    );
  }
  for (const [x, y] of [
    [115, 119],
    [513, 76]
  ]) {
    ellipse(white, x, y, 72, 24);
    ellipse(white, x + 25, y - 22, 46, 22);
    ellipse(white, x - 22, y - 15, 37, 23);
  }
  if (subject === 'wings') {
    function whale(x, y, s) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      ellipse('#345979', 0, 0, 169, 57, -0.1);
      stroke(
        '#345979',
        2,
        () => {
          g.moveTo(-145, 24);
          g.quadraticCurveTo(-207, -4, -235, -59);
          g.quadraticCurveTo(-209, 29, -123, 35);
        },
        true
      );
      ellipse('#436e93', -243, -43, 43, 12, 0.31);
      ellipse('#436e93', -204, -58, 42, 12, -0.57);
      ellipse(white, 39, 61, 87, 20, 0.62);
      ellipse(white, 24, -58, 79, 17, -0.86);
      ellipse(ink, 127, -22, 5, 5);
      line(ink, 5, 129, 10, 141, 14, 156, 9);
      g.restore();
    }
    whale(491, 336, 1.19);
    whale(768, 463, 0.597);
    for (let i = 0; i < 7; i++)
      line(white, 6, 56 + 94 * i, 531 + (i % 3) * 13, 138 + 94 * i, 523 + (i % 3) * 13);
    ellipse(honey, 452, 140, 132, 27, 0.03);
    ellipse(honey, 471, 145, 27, 83, -0.25);
    line(red, 12, 341, 132, 310, 96, 308, 148, 355, 152);
    ellipse(ink, 538, 135, 13, 13);
    line(ink, 6, 465, 170, 462, 193, 428, 194, 541, 194, 554, 183);
  } else if (subject === 'depot') {
    rec('#b65734', 102, 218, 456, 265);
    line(ink, 40, 59, 227, 307, 98, 594, 226);
    rec('#534246', 156, 233, 355, 249);
    rec(honey, 199, 254, 265, 215);
    ellipse('#cf672e', 580, 431, 151, 73);
    ellipse('#ef8a38', 700, 342, 80, 74);
    for (const s of [-1, 1]) {
      line('#eb8939', 28, 700 + s * 27, 301, 700 + s * 56, 242, 700 + s * 61, 320);
      line(ink, 7, 700 + s * 17, 344, 700 + s * 34, 350, 700 + s * 45, 342);
      line(white, 6, 700 + s * 33, 367, 700 + s * 109, 354);
    }
    ellipse(white, 705, 375, 49, 22);
    ellipse(ink, 703, 364, 11, 8);
    stroke('#ee923d', 42, () => g.arc(587, 375, 116, 0.428, Math.PI * 1.25));
    for (let i = 0; i < 35; i++) ellipse('white', 45 + 861 * random(), 17 + 520 * random(), 6, 6);
  } else if (subject === 'apples') {
    for (let i = 0; i < 5; i++) {
      const x = 82 + i * 147;
      rec('#885434', x - 11, 345, 27, 105);
      ellipse(i % 2 ? '#f59737' : '#e0b240', x, 281, 93, 119);
      for (let j = 0; j < 7; j++) ellipse(red, x - 66 + random() * 132, 210 + random() * 144, 14, 16);
    }
    rec('#107670', 244, 341, 642, 164);
    rec('#643b36', 203, 306, 701, 56);
    for (let i = 0; i < 4; i++) {
      rec(honey, 281 + i * 147, 371, 106, 82);
      ellipse(ink, 321 + i * 148, 511, 36, 36);
      ellipse(white, 321 + i * 148, 511, 14, 14);
    }
    ellipse(red, 159, 436, 93, 91);
    line('#754231', 16, 156, 361, 133, 302);
    ellipse(green, 171, 316, 41, 20, -0.61);
  } else if (subject === 'flower') {
    for (const c of [red, '#e68233', honey, '#7eb149', '#3a97db', '#8157b0'].entries())
      stroke(c[1], 32, () => g.arc(491, 463, 353 - c[0] * 29, Math.PI, TAU));
    for (let y = 468; y < 586; y += 9) line('#93b856', 15, 24, y, 475, y - 11, 934, y + 4);
    rec('#4879ae', 293, 369, 161, 136);
    line(red, 21, 278, 373, 371, 295, 466, 366);
    rec(honey, 339, 421, 39, 41);
    line(green, 18, 664, 521, 663, 355);
    for (let i = 0; i < 6; i++)
      ellipse('#eb5462', 664 + 54 * Math.cos((i * TAU) / 6), 335 + 56 * Math.sin((i * TAU) / 6), 33, 39, i);
    ellipse(honey, 664, 335, 28, 30);
  } else {
    for (let i = 0; i < 4; i++) stroke('#a86a46', 32, () => g.arc(111 + i * 244, 531, 117, Math.PI, TAU));
    line('#92533c', 37, 12, 406, 944, 406);
    line(ink, 10, 38, 372, 902, 372);
    for (let i = 0; i < 2; i++) {
      const left = 64 + 245 * i;
      rec(i ? '#207b83' : red, left, 231, 214, 99);
      line(ink, 14, left - 4, 229, left + 211, 225);
      for (let j = 0; j < 4; j++) rec(honey, left + 14 + j * 51, 245, 30, 48);
      for (const x of [left + 36, left + 176]) ellipse(ink, x, 345, 23, 22);
    }
    rec(green, 566, 174, 124, 159);
    rec(honey, 594, 203, 62, 69);
    rec(green, 663, 246, 177, 76);
    rec(ink, 763, 159, 44, 107);
    line(ink, 22, 753, 152, 817, 151);
    line(red, 21, 540, 184, 706, 181);
    for (let i = 0; i < 7; i++) ellipse('#fdf4d7', 767 - 44 * i, 117 - 9 * i, 32 + i * 4, 24 + i * 2);
    ellipse(honey, 846, 272, 18, 22);
    for (const x of [608, 716, 801]) {
      ellipse(ink, x, 334, 39, 39);
      ellipse(red, x, 334, 27, 27);
      ellipse(honey, x, 334, 8, 7);
    }
    line(red, 9, 608, 334, 800, 329);
    for (let y = 516; y < 582; y += 17) line(blue, 14, 34, y, 212, y + 4, 493, y - 5, 693, y + 7, 916, y);
  }
  const img = g.getImageData(0, 0, 960, 600);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (random() - 0.5) * 29 + (random() > 0.943 ? 51 : 0);
    for (let k = 0; k < 3; k++) img.data[i + k] += v;
  }
  g.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(page);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// A small contact patch follows the fingers. The sun's 28 m map cannot resolve a fingertip.
function imprint(hand) {
  const size = 48,
    pixels = new Uint8Array(size * size * 4);
  const position = hand.geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const h = position.getY(i);
    if (h > 0.024) continue;
    const u = (position.getX(i) / 0.188 + 0.5) * size,
      v = (0.5 - (position.getZ(i) - 0.012) / 0.226) * size;
    const radius = 1.81 + h * 174;
    for (let x = Math.max(0, Math.floor(u - radius)); x < Math.min(size, u + radius); x++) {
      for (let y = Math.max(0, Math.floor(v - radius)); y < Math.min(size, v + radius); y++) {
        const a = 3 + 4 * (y * size + x);
        pixels[a] = Math.max(
          pixels[a],
          (1 - Math.hypot(u - x - 0.5, v - y - 0.5) / radius) * (205 - h * 6470)
        );
      }
    }
  }
  const stamp = new T.DataTexture(pixels, size, size);
  stamp.magFilter = stamp.minFilter = T.LinearFilter;
  stamp.needsUpdate = true;
  return stamp;
}

function sleeve(parent, child, maps) {
  const hand = actor(parent, 'turnPage', child ? 'Small red cuff' : 'Blue cuff');
  const g = hand.root,
    cloth = group(g);
  const scale = child ? 0.729 : 1;
  g.scale.setScalar(scale);
  if (!child) g.scale.x = -scale;
  const wool = { map: maps.knit, bumpMap: maps.knit, bumpScale: 0.00162, side: T.DoubleSide };
  const knit = paint(child ? 0xb33e36 : 0x295771, 0.913, 0, wool),
    cuff = paint(0xffda9b, 0.943, 0, wool);
  const band = (m, from, to, turns, start, end) => {
    surface(cloth, m, 72, turns, (u, v) => {
      const a = TAU * u,
        t = from + (to - from) * v;
      const rib = 0.00128 * cos(24 * a + 3.1 * t);
      const wrinkle =
        0.0037 * sin(t * 91 + 2 * sin(3 * a + 5 * t)) + 0.00197 * cos(t * 202 + 2.6 * cos(a * 3));
      const r = start + (end - start) * v + rib + (wrinkle - rib) * smooth(0.131, 0.153, t);
      return [
        r * cos(a),
        0.034 + 0.382 * (t - 0.073) + r * 0.853 * sin(a),
        t - 0.0077 * sin(a),
        u * 2,
        t * 9
      ];
    });
  };
  band(knit, 0.062, 0.064, 2, 0.014, 0.031);
  band(knit, 0.064, 0.082, 3, 0.031, 0.039);
  band(knit, 0.082, 0.093, 2, 0.039, 0.0373);
  band(cuff, 0.093, 0.099, 2, 0.0373, 0.0374);
  band(knit, 0.099, 0.131, 3, 0.0374, 0.038);
  band(knit, 0.131, 0.432, 51, 0.038, 0.071);
  assemble(cloth, 'Knitted sleeve', false);
  const shade = new T.MeshBasicMaterial({ map: imprint(hand.mesh), transparent: true, depthWrite: false });
  const print = mesh(g, shade, new T.PlaneGeometry(0.188, 0.226), [0, 0.00027, 0.012], [-HALF_PI, 0, 0]);
  return { g, print, scale, joints: hand.joints };
}

export function drawingTable(camper, maps, subject) {
  const desk = group(camper, [0.029, 1.148, 0.483], [0, -0.074, 0]);
  const paper = paint(0xffe6bc, 0.924),
    board = paint(0x714124, 0.78, 0, { map: maps.oak });
  const tray = group(desk);
  block(tray, board, [0, 0, 0.012], [0.59, 0.026, 0.478], 0.013);
  const gold = paint(0xc1934b, 0.347, 0.51);
  const tin = paint(0x2d7278, 0.417, 0.218);
  block(tray, tin, [0.229, 0.028, 0.02], [0.092, 0.036, 0.348], 0.012);
  for (const [i, c] of [0xe25839, 0x3072ab, 0xe9b52e, 0x799254].entries()) {
    const color = paint(c, 0.828);
    const pen = group(tray, [0.2 + i * 0.018, 0.053, i % 2 ? 0.054 : 0.029], [0, 0.018 * Math.cos(i), 0]);
    bar(pen, color, [0, 0, -0.134], [0, 0, 0.09], 0.0078, 0.0078, 9);
    bar(pen, paper, [0, 0, 0.09], [0, 0, 0.108], 0.0078, 0.0028);
    bar(pen, color, [0, 0, 0.108], [0, 0, 0.115], 0.0028, 0.0006);
    bar(pen, gold, [0, 0, -0.126], [0, 0, -0.115], 0.0083);
  }
  for (let i = 0; i < 3; i++)
    block(
      tray,
      paper,
      [-0.032, 0.016 + i * 0.0018, 0.012],
      [0.387, 0.0019, 0.262],
      0.00057,
      [0, -0.05 + i * 0.039, 0],
      1
    );
  assemble(tray, 'Travel pencil box and sketch board', false);
  const sheet = group(desk, [-0.032, 0.02162, 0.013]);
  block(sheet, paper, [0, 0, 0], [0.386, 0.002, 0.259], 0.0006);
  const card = paint(0xfff8ea, 0.953, 0, { map: study(subject), side: T.DoubleSide });
  const picture = mesh(
    sheet,
    card,
    new T.PlaneGeometry(0.373, 0.234),
    [0, 0.00115, 0],
    [-HALF_PI, 0, Math.PI]
  );
  picture.receiveShadow = true;
  const flip = subject === 'rain';
  const mother = flip && sleeve(desk, false, maps);
  const child = flip && sleeve(desk, true, maps);
  const local = (x, y, z) => rigPoint(camper, x, y, z);
  return {
    desk,
    update(t) {
      desk.visible = t >= 140;
      if (!flip || !desk.visible) return;
      const first = smooth(150.23, 153.4, t),
        last = smooth(155.99, 159.28, t);
      const angle = Math.PI * (1 - first + last);
      sheet.rotation.y = angle;
      // Slide the corner around the pencil box without raising the paper.
      sheet.position.x = -0.032 - 0.036 * (sin(Math.PI * first) + sin(Math.PI * last));
      function touch(arm, s, a, b) {
        const hold = smooth(a - 1.383, a, t) - smooth(b, b + 1.414, t);
        const { g, scale, joints, print } = arm;
        g.visible = hold > 0.001;
        if (!g.visible) return;
        const x = s * 0.112,
          z = -0.016;
        const yaw = (s > 0 ? Math.PI : 0) + 0.352 * cos(angle);
        const lift = 0.119 * (1 - hold);
        // Keep the centre of the pressed pads on one spot through the turn.
        const reach = s > 0 ? 0.043 : 0.0483,
          across = 0.0235 * s;
        g.rotation.y = yaw;
        g.position.set(
          sheet.position.x +
            x * cos(angle) +
            z * sin(angle) -
            across * scale * cos(yaw) +
            reach * scale * sin(yaw),
          sheet.position.y + 0.00122 + lift,
          sheet.position.z +
            z * cos(angle) -
            x * sin(angle) +
            across * scale * sin(yaw) +
            reach * scale * cos(yaw) -
            0.383 * s * (1 - hold)
        );
        for (let i = 0; i < 5; i++) {
          joints['Digit' + i].rotation.x = (0.204 + 0.046 * sin(i + 1.34 * t)) * (1 - hold);
          joints['Digit' + i + 'Tip'].rotation.x = -(0.432 + 0.042 * i) * (1 - hold);
        }
        print.position.y = 0.00027 - lift / scale;
        print.material.opacity = 0.67 * hold ** 16;
      }
      touch(mother, -1, 150.23, 153.4);
      touch(child, 1, 155.99, 159.28);
    },
    frame(t, view) {
      const k = smooth(146.1, 161, t);
      view(
        local(0.043 + 0.054 * k, 1.791 - 0.12 * k, 0.068 + 0.057 * k),
        local(-0.008, 1.172, 0.489),
        32.3 - 2.667 * k
      );
    }
  };
}
