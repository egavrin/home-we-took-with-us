import * as T from '../../vendor/three.module.min.js';
import {
  group,
  mesh,
  block,
  tube,
  oval,
  bar,
  disk,
  ring,
  HALF_PI as H,
  TAU,
  assemble,
  paint
} from '../camper/workshop.js';
import { smooth, randomStream } from '../routes.js';
import { gardenPlot, gardenTime } from './map.js';
import { person } from './figures.js';
import { rabbit } from './animals.js';

const { sin, cos, PI } = Math;
const sides = [-1, 1];

function beds(parent, m) {
  const bedsAndBasket = group(parent),
    r = randomStream(53467);
  const orange = paint(0xef7325),
    sage = paint(0x5f803f);
  for (const s of sides) {
    const row = group(bedsAndBasket, [s * 1.611, 0, -1.365], [0, s * 0.153, 0]);
    block(row, m.dark, [0, 0.109, 0], [2.375, 0.235, 0.857]);
    for (const z of [-0.429, 0.429]) {
      block(row, m.oak, [0, 0.142, z], [2.49, 0.303, 0.056]);
      block(row, m.pine, [0, 0.299, z], [2.5, 0.049, 0.083]);
      for (const x of [-1.188, 0, 1.188]) block(row, m.dark, [x, 0.14, z * 1.112], [0.098, 0.361, 0.081]);
    }
    for (const x of [-1.196, 1.196]) block(row, m.oak, [x, 0.141, 0], [0.072, 0.313, 0.908]);
    for (let i = 0; i < 16; i++) {
      const x = -1.071 + 0.142 * i,
        z = 0.56 * r() - 0.28;
      for (let j = 0; j < 4; j++) {
        const a = j * H + 0.41 * r();
        oval(
          row,
          j % 2 ? sage : m.verdigris,
          [x + 0.101 * sin(a), 0.33, 0.115 * cos(a) + z],
          [0.058, 0.173 + r() * 0.092, 0.038],
          [0.718 * cos(a), 0, -0.96 * sin(a)],
          8
        );
      }
      const top = 0.54 + r() * 0.403;
      bar(row, sage, [x, 0.331, z], [x, top, z], 0.007, 0.006, 5);
      const flower = group(row, [x, top, z], [-0.314 - r() * 0.662, 0.87 * (r() - 0.5), r()]);
      const color = [m.gold, m.ivory, m.poppy, m.ochre][i % 4];
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6;
        oval(flower, color, [0.053 * sin(a), 0.053 * cos(a), 0], [0.031, 0.055, 0.022], [0, 0, -a], 7);
      }
      oval(flower, m.brass, [0, 0, 0.019], [0.037, 0.037, 0.023], null, 8);
    }
  }
  const tub = group(bedsAndBasket, [1.043, 0, 0.046]);
  disk(tub, m.straw, [0, 0.163, 0], 0.287, 0.297, null, 0.222, 20);
  for (let i = 0; i < 8; i++)
    ring(tub, i % 2 ? m.ochre : m.pine, [0, 0.051 + i * 0.035, 0], 0.238 + i * 0.008, 0.018, [H, 0, 0], 20);
  tube(
    tub,
    m.oak,
    [
      [-0.27, 0.291, 0],
      [-0.22, 0.563, 0],
      [0, 0.68, 0],
      [0.216, 0.561, 0],
      [0.27, 0.28, 0]
    ],
    0.021,
    false,
    14,
    7
  );
  for (let i = 0; i < 5; i++) {
    const a = (TAU * i) / 5;
    const top = [0.112 * sin(a), 0.411 + 0.031 * sin(2 * a), 0.114 * cos(a)];
    bar(tub, orange, [0, 0.185, 0], top, 0.013, 0.047, 8);
    for (const s of sides)
      oval(
        tub,
        sage,
        [top[0] + s * 0.035, top[1] + 0.049, top[2]],
        [0.028, 0.108, 0.023],
        [a * 0.14, 0, -s * 0.56],
        7
      );
  }
  assemble(bedsAndBasket, 'Marigolds and a market basket');
  const carrot = group(parent);
  bar(carrot, orange, [0, 0, 0], [0, -0.214, 0], 0.049, 0.011, 11);
  for (const s of [-1, 0, 1])
    oval(carrot, sage, [s * 0.047, 0.077, 0], [0.031, 0.122, 0.021], [0.075, 0, -s * 0.51], 9);
  return assemble(carrot, 'Fresh carrot', false);
}

export function garden(root, map, m, camper) {
  const plot = group(root, gardenPlot, [0, -0.681, 0]),
    treat = beds(plot, m);
  const shade = mesh(
    plot,
    new T.ShadowMaterial({ opacity: 0.418, color: 0x2a1812 }),
    new T.CircleGeometry(2.77, 32),
    [0, 0.012, 0],
    [-H, 0, 0]
  );
  shade.receiveShadow = true;
  const gran = person(plot, {
    name: 'Kitchen gardener',
    coat: 0x8b3f53,
    legs: 0x283e45,
    hat: 'straw',
    hair: 0xbba890,
    apron: true,
    trim: 0xefad4b,
    scale: 0.947
  });
  const visitors = [rabbit(plot, false), rabbit(plot, true)];
  const driver = person(camper, {
    name: 'Camper driver',
    coat: 0x32616c,
    hat: 'bow',
    hair: 0x643a2b,
    legs: 0x38435c,
    trim: 0xffb335,
    scale: 0.886,
    seated: true
  });
  driver.root.position.set(-0.443, 0.358, -1.151);
  driver.root.rotation.y = PI;
  function update(time) {
    const t = gardenTime(map, time);
    const low = smooth(-15.43, -12.63, t) - smooth(-7.71, -4.43, t);
    const turn = smooth(-5.3, -1.49, t) - smooth(1, 6, t);
    const hello = smooth(-3.17, -1.06, t) - smooth(2.36, 4.52, t);
    const grab = smooth(-22, -17.84, t) - smooth(-9.341, -7.65, t);
    driver.pose(time, {
      turn: 0.32 * turn,
      lean: 0.104,
      nod: -0.05,
      left: [-0.246, 0.377, 0.398],
      right: [0.205, 0.377, 0.398]
    });
    gran.root.position.set(0.451, 0, -0.108);
    gran.root.rotation.y =
      -0.99 + 1.178 * smooth(-4.33, 1.56, t) + 0.53 * smooth(1.05, 4.7, t) - 1.708 * smooth(7.46, 12.71, t);
    gran.pose(time, {
      lean: 0.416 * low,
      crouch: low,
      wave: hello,
      nod: 0.236 - 0.386 * turn + 0.066 * low,
      turn: 0.171 * sin(0.721 * time) + 0.112 * low,
      left: [-0.281, 0.097, 0.256],
      right: [0.204 - 0.13 * low, 0.041 + 0.118 * low, 0.237 + 0.286 * low]
    });
    gran.hands[1].getWorldPosition(treat.position);
    plot.worldToLocal(treat.position);
    treat.rotation.y = -0.681;
    treat.rotation.z = -0.912 + 0.177 * sin(time * 1.647);
    treat.scale.setScalar(grab);
    treat.visible = grab > 0.001;
    visitors.forEach(({ root, pose }, i) => {
      const enter = smooth(-17 + i * 1.22, -11.43 + i * 1.773, t);
      const exit = smooth(5.912 + i * 1.423, 12.841 + i * 1.417, t);
      const walk = enter - exit;
      const beat = TAU * ((enter + exit) * (i ? 5 : 4)),
        bounce = 0.5 - 0.5 * cos(beat);
      const listen = smooth(-5.591 + i, -3.062 + i, t) - smooth(1.38 + i, 3.78 + i, t);
      const nibble =
        (smooth(-11.64 + i, -10.711 + i, t) - smooth(-6.48, -5.51, t)) * (0.791 + 0.179 * sin(time * 8));
      root.position.set(
        -2.141 + 1.708 * walk - i * 0.466,
        root.scale.x * (0.019 + 0.026 * nibble - 0.018 * listen),
        -0.563 + 0.75 * walk + 0.312 * i + 0.154 * sin(2.1 * PI * walk)
      );
      root.rotation.y =
        1.162 +
        0.343 * walk -
        1.837 * listen -
        PI * (smooth(2.651 + i, 5.832 + i, t) - smooth(14.03 + i, 17.316 + i, t));
      pose(time + 0.438 * i, bounce, sin(beat), listen, nibble);
    });
  }
  return { plot, gran, treat, update };
}
