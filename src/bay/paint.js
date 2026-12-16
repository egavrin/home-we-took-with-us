import * as T from '../../vendor/three.module.min.js';
import {
  group,
  mesh,
  block,
  bar,
  disk,
  oval,
  paint,
  surface,
  assemble,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { randomStream, smooth } from '../routes.js';
import { DAY } from './map.js';
import { rigPoint } from './fleet.js';
import { study } from './album.js';
import { paintBox, paintedBird, gardenFlower } from './pigments.js';

const { sin, cos, PI } = Math;

function pencilTin(camper, maps) {
  const box = group(camper, [0.037, 1.138, 0.53], [0, -0.074, 0]);
  const gold = paint(0xdbaf6b, 0.318, 0.568);
  const enamel = paint(0x20696d, 0.293, 0.311, { bumpMap: maps.enamel, bumpScale: 0.0013 });
  const card = paint(0xfff0cc, 0.94);
  const body = group(box);
  block(body, enamel, [0, 0, 0], [0.44, 0.053, 0.294], 0.012);
  block(body, gold, [0, 0.022, 0], [0.436, 0.008, 0.297], 0.005);
  for (let i = 0; i < 4; i++)
    block(
      body,
      card,
      [0.001, 0.028 + 0.001 * i, 0],
      [0.397, 0.002, 0.259],
      0.001,
      [0, -0.061 + 0.024 * i, 0],
      1
    );
  const drawing = paint(0xfffcef, 0.94, 0, { map: study('flower') });
  mesh(body, drawing, new T.PlaneGeometry(0.387, 0.239), [0, 0.0325, 0], [-H, 0, PI]);
  assemble(body, 'Pictures in the biscuit tin', false);
  const hinge = group(box, [0, 0.032, 0.148]);
  block(hinge, enamel, [0, 0.01, -0.147], [0.444, 0.021, 0.298], 0.009);
  block(hinge, gold, [0, 0.014, -0.147], [0.419, 0.015, 0.278], 0.006);
  block(hinge, enamel, [0, 0.017, -0.147], [0.413, 0.011, 0.272], 0.004);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12;
    oval(
      hinge,
      i % 2 ? gold : card,
      [0.058 * sin(a), 0.023, -0.147 + 0.058 * cos(a)],
      [0.01, 0.00196, 0.034],
      [0, a, 0],
      13
    );
  }
  disk(hinge, gold, [0, 0.024, -0.147], 0.03, 0.004);
  for (const s of [-1, 1]) bar(hinge, gold, [0.12 * s, 0.004, 0], [0.151 * s, 0.004, 0], 0.006);
  assemble(hinge, 'Tin lid', false);
  return (t) => {
    hinge.rotation.x = 1.938 * smooth(0.963, 5.975, t);
    box.visible = t < 14;
  };
}

function lilyPond(scene, height) {
  const pads = [],
    random = randomStream(4189);
  const moss = paint(0x47754a, 0.417, 0, { side: T.DoubleSide });
  const olive = paint(0x8caa4a, 0.274, 0, { side: T.DoubleSide });
  const ivory = paint(0xffe6d3, 0.579);
  const yellow = paint(0xffad33, 0.271);
  const dew = paint(0xbff5ff, 0.118, 0.313);
  const root = group(scene);
  for (let i = 0; i < 24; i++) {
    const s = i % 2 ? 1 : -1;
    const leaf = group(root, [
      -67.87 - 3.119 * random(),
      0.027,
      83.142 + s * (0.686 + 0.3 * random() + 0.66 * random())
    ]);
    const r = 0.086 + 0.107 * random();
    surface(leaf, i % 4 ? moss : olive, 22, 5, (u, v) => {
      const a = 0.06 + (TAU - 0.291) * u,
        size = v * r * (1 + 0.041 * cos(7 * a));
      return [cos(a) * size, 0.014 * v * v + 0.003 * sin(4 * a), sin(a) * size];
    });
    for (let j = 0; j < 3; j++) {
      const d = 0.002 + 0.0067 * random();
      oval(leaf, dew, [0.039 * sin(2 * j), 0.008, 0.049 * cos(2 * j)], [d, d * 0.787, d], null, 7);
    }
    if (i === 2 || i === 7 || i === 13 || i === 16) {
      for (let j = 0; j < 19; j++) {
        const a = j * 2.39996,
          depth = 1 - j * 0.032;
        oval(
          leaf,
          ivory,
          [0.073 * depth * sin(a), 0.029 + j * 0.0024, 0.073 * depth * cos(a)],
          [0.031, 0.016, 0.076 - j * 0.0016],
          [-0.256 - j * 0.044, a, 0, 'YXZ'],
          11
        );
      }
      oval(leaf, yellow, [0, 0.102, 0], [0.036, 0.022, 0.036], null, 10);
    }
    leaf.rotation.y = random() * TAU;
    assemble(leaf, 'Pad and raindrops', false);
    pads.push({ leaf, x: leaf.position.x, z: leaf.position.z });
  }
  root.traverse((o) => o.layers.enable(1));
  return (time, active) => {
    root.visible = active;
    if (!active) return;
    for (const { leaf, x, z } of pads) {
      leaf.position.set(
        x + 0.053 * cos(0.357 * time + z),
        0.012 + height(x, z),
        z + 0.041 * sin(0.442 * time + x)
      );
      leaf.rotation.x = 0.049 * sin(1.71 * time + 1.79 * z);
      leaf.rotation.z = 0.063 * cos(1.157 * time + x);
    }
  };
}

export function livingDrawings({ crew, port, route, maps, events, scene, map, u, height }) {
  const { camper } = crew.subject;
  const live = route.endless;
  const ink = paintBox(maps);
  const birds = [0, 1].map((i) => paintedBird(camper, ink, maps, i));
  const open = live ? null : pencilTin(camper, maps);
  const local = (...a) => rigPoint(camper, ...a);
  const { lead } = events.tales.lights;
  const pond = lilyPond(scene, height);
  const flower = gardenFlower(scene, ink, maps);
  const point = V(-137.436, 0, 172.547);
  point.y = map.height(point.x, point.z);
  const tiny = flower.root.clone();
  tiny.getObjectByName('Little garden').name = 'Keepsake';
  tiny.name = 'Morning bloom';
  tiny.position.set(0.352, 1.116, 1.053);
  tiny.rotation.y = PI + 0.328;
  tiny.scale.setScalar(0.272);
  camper.add(tiny);
  flower.root.position.copy(point);
  flower.root.rotation.y = -0.585;
  const house = port.painted;
  const hues = [house.wall, house.roof, house.trim].map((m, i) => {
    const tint = m.uniforms.tint.value;
    return {
      tint,
      base: tint.clone(),
      newPaint: new T.Color([0x3679bc, 0xc63824, 0xfad99a][i]).convertLinearToSRGB()
    };
  });
  const calendar = (time) => (live ? (map.day(time) % 4 === 3 ? (time % DAY) - 310 : -60) : time);
  let pencil = 0;
  return {
    get pencil() {
      return pencil;
    },
    update(time) {
      const t = calendar(time);
      open?.(t);
      const colour = smooth(87.44, 93.8, t) - smooth(150, 160, t);
      for (const { tint, base, newPaint } of hues) tint.copy(base).lerp(newPaint, colour);
      pond(time, !live || u.season.value.w + u.season.value.x > 0.643);
      flower.root.visible = !live || t > -16;
      flower.grow(t);
      tiny.visible = t > 152 || (live && map.day(time) > 0 && map.day(time) % 4 === 0);
      u.rainbow.value = smooth(88, 100, t) - smooth(114, 136, t);
      pencil = smooth(96.8, 102, t) - smooth(104.22, 108.286, t);
      for (const bird of birds) {
        bird.anchor.visible = t > 110 && t < 157;
        if (bird.anchor.visible) bird.pose(t);
      }
    },
    frame({ shot, at }, time, view) {
      const t = calendar(time),
        k = smooth(-1.07, 10.64, time - at);
      const where = local(1.18, 1.982, -1.993);
      const inside = (eye, goal, fov) => view(local(...eye), local(...goal), fov);
      const boat = lead.position.clone().add(V(0, 0.176, 0));
      switch (shot) {
        case 'paperbox':
          return inside([-0.116 + 0.151 * k, 1.67, 0.113 + 0.125 * k], [0.043, 1.155, 0.548], 39 - 6 * k);
        case 'jetty': {
          const mid = V(-64.861, 1.543, 82.943).lerp(
            boat,
            0.783 * smooth(11, 17.92, (time % DAY) - (live ? 174 : 0))
          );
          return view(
            mid.clone().add(V(-2.087 - 0.342 * k, 0.216 + 1.189 * k, -3.596 - 0.881 * k)),
            mid,
            34.861
          );
        }
        case 'launch':
          return view(
            boat.clone().add(V(-2.218 - 0.178 * k, 0.431 + 0.248 * k, -1.406 + 0.327 * k)),
            boat,
            39.17
          );
        case 'petals':
          return view(
            V(-71.662, 0.517 + 0.668 * k, 85.497 - 0.461 * k),
            boat.clone().add(V(0, 0.086, 0)),
            40.3
          );
        case 'print':
          return inside(
            [0.007 + 0.182 * k, 1.63 + 0.046 * k, 0.65 + 0.12 * k],
            [0.765, 1.751, 0.828 + 0.076 * k],
            32.5 - 2 * k
          );
        case 'bloom':
          return view(
            point.clone().add(V(-0.888 + 0.367 * k, 0.479 + 0.328 * k, 1.648 - 0.416 * k)),
            point.clone().add(V(-0.098, 0.298 + 0.201 * k, 0)),
            39.27 + 6.78 * k
          );
        case 'carpet':
          return view(
            point.clone().add(V(-1.228 + 0.088 * k, 0.585 + 0.451 * k, -2.196 + 0.106 * k)),
            point.clone().add(V(-0.057, 0.866, 1.028)),
            43.216
          );
        case 'gable':
          return inside([0.146 + 0.084 * k, 1.669, 0.935 * k * 0.16 - 1.11], [0.314, 1.527, -1.74], 33.93);
        case 'passing':
          return view(V(-199.615 - 0.716 * k, 9.483, 118.13 - 0.94 * k), local(0, 1.21, 0.17), 28.41);
        case 'painted':
          return view(
            V(-197.53 - 2.37 * k, 9.23 + 0.855 * k, 98.31 + 1.631 * k),
            house.point.clone().add(V(0.014, 3.257, 0)),
            32.61 - 4 * k
          );
        case 'skyline':
          return view(
            V(-243.44 + 19.82 * k, 53.35 - 8.16 * k, 128.538 - 9.752 * k),
            V(-184 + 19.82 * k, 57.41 - 6.72 * k, 96.32 - 9.752 * k),
            58.65
          );
        case 'pair':
          return inside(
            [0.036 + 0.105 * k, 1.659 + 0.042 * k, 0.363 + 0.113 * k],
            [0.766, 1.746, 0.633 - 0.024 * k],
            28.7
          );
        case 'flutter':
          return inside(
            [6.944 - 1.45 * k, 3.27 + 0.411 * k, -4.413 + 1.649 * k],
            [2.358, 2.067, -2.3],
            36.56
          );
        case 'passenger':
          return view(
            local(0.642, 1.745, -1.101),
            where.clone().lerp(birds[0].anchor.getWorldPosition(V()), 0.71),
            50.17 - 9.18 * k
          );
        case 'nestle':
          return view(
            local(1.313 - 0.186 * k, 2.042 - 0.029 * k, -1.358 - 0.071 * k),
            local(1.183, 1.965, -2.014),
            27.422 - 3.87 * k
          );
        case 'flight': {
          const a = smooth(145.46, 153.75, t);
          return view(
            local(3.21 + 1.627 * k, 2.363 + 0.511 * k, 1.161 - 1.073 * k),
            local(1.48 + a * 5.19, 1.947 + 2.92 * a, -2.242 - a * 5.06),
            41.342
          );
        }
        case 'nightlight':
          return inside(
            [-0.144 + 0.058 * k, 1.624 - 0.078 * k, -0.404 + 0.297 * k],
            [-0.13, 1.281, 1.311],
            41.47
          );
        case 'morning':
          return inside(
            [0.167 + 0.121 * k, 1.463 - 0.073 * k, 0.171 + 0.114 * k],
            [0.077 + 0.039 * k, 1.257, 1.147],
            34.27
          );
      }
    }
  };
}
