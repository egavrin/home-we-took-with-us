import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  mesh,
  oval,
  disk,
  ring,
  surface,
  tube,
  paint,
  assemble,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { person } from './figures.js';
import { animal } from './animals.js';
import { walk } from './farm.js';
import { DAY } from './map.js';
import { rigPoint } from './fleet.js';
import { study } from './album.js';

const { sin, cos, PI } = Math;
const both = [-1, 1];
const during = (a, b, t) => smooth(a, a + 1.93, t) - smooth(b - 1.89, b, t);

function pillow(g, maps) {
  const desk = group(g);
  const wood = paint(0xdf9a5d, 0.67, 0, { map: maps.oak });
  const dark = paint(0x86563d, 0.736, 0, { map: maps.oak });
  const straw = paint(0xf4af56, 0.847, 0, { map: maps.knit });
  const cover = paint(0xb94222, 0.896, 0, { map: maps.knit });
  const bronze = paint(0xf3b754, 0.471, 0.56);
  block(desk, wood, [3.32, 0.527, -10.485], [1.88, 0.117, 1.02], 0.035);
  for (const s of both)
    for (const side of both)
      block(desk, dark, [3.32 + s * 0.789, 0.158, -10.485 + side * 0.396], [0.104, 0.704, 0.113]);
  block(desk, dark, [3.32, 0.137, -10.549], [1.712, 0.067, 0.789]);
  for (let i = 0; i < 6; i++)
    block(desk, wood, [2.865, 0.258 + 0.033 * i, -10.486], [0.579, 0.032, 0.32], 0, [0, 0.05 * i, 0]);
  for (let i = 0; i < 3; i++)
    disk(desk, bronze, [3.451 + 0.174 * i, 0.343, -10.36], 0.067, 0.32, null, 0.065, 17);
  block(desk, dark, [2.528, 1.073, -10.882], [0.094, 2.52, 0.113]);
  bar(desk, bronze, [2.526, 1.443, -10.87], [2.52, 1.468, -10.688], 0.018);
  oval(desk, bronze, [2.52, 1.478, -10.686], [0.034, 0.037, 0.041]);
  const basket = group(desk, [3.237, 0.612, -10.39], [0, -0.377, 0]);
  disk(basket, dark, [0, 0.057, 0], 0.387, 0.103, null, 0.348, 32).scale.set(0.852, 1, 1.05);
  for (let i = 0; i < 5; i++) {
    const hoop = ring(
      basket,
      i % 2 ? straw : wood,
      [0, 0.032 + i * 0.037, 0],
      0.349 + 0.012 * i,
      0.025,
      [H, 0, 0],
      39
    );
    hoop.scale.set(0.852, 1.061, 1);
  }
  for (let j = 0; j < 28; j++) {
    const t = (j * TAU) / 28;
    bar(
      basket,
      straw,
      [0.279 * sin(t), 0, 0.351 * cos(t)],
      [0.347 * sin(t), 0.19, 0.43 * cos(t)],
      0.011,
      0.012,
      6
    );
  }
  // A soft contact patch follows the curved cushion under the kitten.
  const pad = oval(basket, cover, [0, 0.134, 0], [0.311, 0.089, 0.388], null, 64);
  const points = pad.geometry.attributes.position;
  const shade = new T.BufferAttribute(new Float32Array(points.count * 3), 3);
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i);
    const body = Math.hypot((x + 0.052) / 0.223, (z + 0.022) / 0.254);
    const paws = Math.hypot((x + 0.069) / 0.113, (z - 0.15) / 0.076);
    const value = 0.07 + 0.93 * smooth(0.38, 1.155, Math.min(body, paws));
    shade.setXYZ(i, value, value, value);
  }
  cover.vertexColors = true;
  pad.geometry.setAttribute('color', shade);
  assemble(desk, 'Wicker basket and warm tools');
  const scarf = group(g);
  const red = paint(0xffffff, 0.88, 0, { map: maps.knit, side: T.DoubleSide, vertexColors: true });
  tube(
    scarf,
    red,
    [
      [-0.058, -0.05, 0],
      [0, 0.041, 0],
      [0.058, -0.049, 0]
    ],
    0.025
  );
  for (const s of both) {
    const hem = -0.375 - s * 0.047;
    const fold = (u, v) => [
      s * (0.036 + 0.031 * smooth(0, 0.71, v)) + (u - 0.5) * (0.064 + 0.049 * v),
      -0.025 + v * (hem + 0.025),
      0.019 + 0.053 * v * v + 0.012 * sin(10 * u + v * 3) + s * (u - 0.5) * 0.032
    ];
    surface(scarf, red, 10, 26, (u, v) => [...fold(u, v), 0.34 * u, v]);
    for (let i = 0; i < 10; i++) {
      const start = fold((i + 0.5) / 10, 1);
      bar(
        scarf,
        red,
        start,
        [start[0] + 0.006 * sin(i), hem - 0.058 + 0.006 * cos(4 * i), start[2] + 0.008],
        0.004
      );
    }
  }
  assemble(scarf, 'Red knitted scarf', false);
  const geo = scarf.children[0].geometry,
    attr = geo.attributes.position;
  const rest = attr.clone(),
    dye = new T.BufferAttribute(new Float32Array(attr.count * 3), 3);
  const yarn = new T.Color(0xcd2c23),
    oatmeal = new T.Color(0xf3cb85);
  for (let i = 0; i < rest.count; i++) {
    const edge = rest.getY(i) + 0.375 + Math.sign(rest.getX(i)) * 0.047;
    const stripe = edge > 0.021 && edge < 0.047;
    const color = stripe ? oatmeal : yarn;
    dye.setXYZ(i, color.r, color.g, color.b);
  }
  geo.setAttribute('color', dye);
  function drape(t, trail) {
    const loose = 1 - smooth(124, 127.9, t);
    const age = Math.max(0, t - 128.06);
    const settle = Math.exp(-1.87 * age) * (1 - smooth(2.34, 3.08, age));
    for (let i = 0; i < attr.count; i++) {
      const length = Math.max(0, -rest.getY(i)) / 0.49;
      const weight = length * length;
      const step = sin(5.83 * t - 2.45 * length);
      const swing = settle * sin(7.84 * age - length * 1.366) * smooth(0, 0.22, age);
      attr.setX(i, rest.getX(i) + weight * (loose * (trail.x + 0.032 * step) + 0.043 * swing));
      attr.setZ(i, rest.getZ(i) + weight * (loose * (trail.z + 0.017 * step) + 0.021 * swing));
    }
    attr.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { scarf, drape };
}

function prints(g) {
  const marks = group(g);
  const hollow = paint(0x79849b, 0.927);
  const rim = paint(0xc3cfe0, 0.834);
  for (let j = 0; j < 30; j++) {
    const s = j % 2 ? 1 : -1;
    const paw = j > 12;
    const t = paw ? (j - 13) / 16 : j / 12;
    const x = 3.022 + 4.123 * t + 0.474 * sin(t * 4.53) + s * (paw ? 0.061 : 0.127) + (paw ? -0.433 : 0);
    const z = -9.32 + 6.164 * t;
    const step = group(marks, [x, -0.122, z], [0, 0.656 + 0.195 * sin(t * 7) + s * 0.085, 0]);
    if (paw) {
      oval(step, hollow, [0, 0.003, 0], [0.044, 0.006, 0.034], null, 8);
      for (let i = 0; i < 4; i++)
        oval(
          step,
          hollow,
          [(i - 1.5) * 0.021, 0.001, -0.054 + 0.013 * Math.abs(i - 1.5)],
          [0.009, 0.008, 0.015],
          null,
          6
        );
    } else {
      oval(step, rim, [0, 0.002, 0], [0.093, 0.01, 0.163], null, 13);
      oval(step, hollow, [0, 0.008, -0.046], [0.07, 0.008, 0.085], null, 12);
      oval(step, hollow, [0, 0.006, 0.079], [0.06, 0.008, 0.054], null, 10);
    }
  }
  return assemble(marks, 'Boots and little footprints');
}

// The footprints use the same path and stride as the animals. Uncover the
// prebuilt pads in sequence, including when a shot is replayed out of order.
function snowTrail(root, cat, hill) {
  const { dog, yard } = hill;
  const shade = paint(0x687497, 0.99),
    edge = paint(0xcee0f4, 0.998);
  shade.userData.noShadow = edge.userData.noShadow = true;
  function trail(small, start, end, period) {
    const path = [
      [4.612, -8.126],
      [5.387, -7.135],
      [6.891, -6.431],
      [7.523, -4.834],
      [8.627, -3.798],
      [9.939, -3.657]
    ];
    if (small) path[5] = [9.107, -3.153];
    const walkBy = walk(
      path.map(([x, z]) => [x, z + (small ? 0.313 : 0)]),
      start,
      end,
      period
    );
    const marks = group(root),
      stamp = new T.Object3D(),
      steps = [];
    for (let t = start; t < end; t += 0.025) {
      const { stride } = walkBy(stamp, t);
      if (stride < (steps.length + 0.39) * PI) continue;
      const side = steps.length % 2 ? 1 : -1;
      const a = stamp.rotation.y,
        size = small ? 0.657 : 1;
      const step = group(marks, stamp.position.toArray(), [0, a, 0]);
      step.translateX(side * 0.121 * size);
      step.position.y = -0.1217;
      step.scale.setScalar(size);
      oval(step, edge, [0, -0.004, 0], [0.063, 0.008, 0.075], null, 12);
      oval(step, shade, [0, 0.002, -0.018], [0.042, 0.006, 0.036], null, 10);
      for (let j = 0; j < 4; j++)
        oval(
          step,
          shade,
          [(j - 1.5) * 0.026, 0.003, 0.055 - 0.012 * Math.abs(j - 1.5)],
          [0.011, 0.005, 0.017],
          [0, 0.09 * (j - 1.5), 0],
          8
        );
      steps.push(t + 0.18);
    }
    assemble(marks, small ? 'Tabby trail' : 'Collie trail', false);
    return (hour) => {
      const count = steps.filter((t) => hour >= t).length;
      marks.visible = count > 0;
      for (const { geometry } of marks.children)
        geometry.setDrawRange(0, (geometry.index.count / steps.length) * count);
      if (hour < 48.63 || hour > 83.3) return;
      const { root: g, pose } = small ? cat : dog;
      const gait = walkBy(g, hour);
      g.position.y = -0.123;
      if (!small) {
        yard.worldToLocal(root.localToWorld(g.position));
        g.rotation.y += root.rotation.y;
      }
      const waiting = smooth(end - 0.31, end + 1.76, hour);
      const turn = small ? 0.138 * sin(1.476 * hour) : 1.164 * waiting;
      pose(hour, {
        ...gait,
        turn,
        nod: small ? 0.352 + 0.247 * sin(1.238 * hour) : 0.183 + 0.159 * waiting,
        wag: 0.467,
        tilt: 0.164 * sin(hour),
        sit: waiting * (small ? 0.11 : 0.73)
      });
    };
  }
  const big = trail(false, 52.61, 64.834, 0.723);
  const tiny = trail(true, 61.83, 75.2, 0.397);
  return (t) => {
    big(t);
    tiny(t);
  };
}

function tuckIn(camper, maps) {
  const groupBed = group(camper);
  const cloth = paint(0xf69557, 0.964, 0, { side: T.DoubleSide, map: maps.check, normalMap: maps.fleece });
  const geo = new T.PlaneGeometry(1, 1, 47, 37);
  const { position, uv } = geo.attributes;
  const quilt = mesh(groupBed, cloth, geo);
  quilt.frustumCulled = false;
  quilt.receiveShadow = true;
  const sheet = paint(0xffffff, 0.91, 0, { map: study('depot'), side: T.DoubleSide });
  const card = mesh(
    groupBed,
    sheet,
    new T.PlaneGeometry(0.356, 0.222),
    [-0.391, 1.651, 0.518],
    [0, H + 0.072, -0.046]
  );
  const wedge = new T.Group();
  card.add(wedge);
  const glove = paint(0xca4938, 0.923, 0, { map: maps.knit });
  for (const s of both) {
    oval(wedge, glove, [s * 0.173, -0.084, 0.019], [0.028, 0.051, 0.038]);
    oval(wedge, glove, [s * 0.15, -0.065, 0.017], [0.017, 0.026, 0.015], [0, 0, s * 0.591]);
  }
  const flakes = group(card);
  const snow = paint(0xffedcd, 0.811, 0, { side: T.DoubleSide });
  for (let i = 0; i < 12; i++) {
    const star = group(flakes);
    for (let j = 0; j < 3; j++) block(star, snow, [0, 0, 0], [0.013, 0.002, 0.001], 0, [0, 0, (PI * j) / 3]);
    assemble(star, 'Paper flake', false);
  }
  return (t) => {
    card.visible = t < 11;
    if (card.visible) {
      card.position.y = 1.65 - 0.556 * smooth(4.5, 8.2, t);
      card.rotation.z = -0.064 + 0.062 * sin(t * 7) * during(0.55, 4.87, t);
      flakes.children.forEach((star, i) => {
        const a = smooth(1.11 + 0.171 * i, 5.83 + 0.172 * i, t);
        star.position.set(0.126 * sin(i * 7) + 0.035 * sin(i + t), -0.093 - 0.54 * a, 0.022 + 0.194 * a);
        star.rotation.set(i + 0.93 * t, t * 1.6, i * 0.69 + t * 1.4);
      });
    }
    quilt.visible = t >= 151;
    if (!quilt.visible) return;
    const k = smooth(160.63, 167.63, t);
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      const x = -0.079 + 1.072 * (u - 0.5);
      const z =
        0.448 + v * (0.402 + 0.295 * k + 0.031 * sin(8 * u)) - 0.173 * k * smooth(0.382, 0.771, 1 - u);
      const fold = 0.021 * sin(14 * u + 1.92 * v) + 0.014 * sin(u * 39 - v * 8) + 0.004 * cos(v * 74);
      const y =
        1.154 + fold + smooth(0.847, 1.106, z) * (0.201 + 0.028 * cos(4 * x)) + 0.046 * sin(k * PI) * v;
      position.setXYZ(i, x, y, z);
    }
    position.needsUpdate = true;
    geo.computeVertexNormals();
  };
}

export function lastTrain({ scene, map, crew, events, route, maps, u, port }) {
  const { yard } = map,
    { camper, train } = crew.subject;
  const root = group(scene, yard.center.toArray(), [0, yard.angle, 0]);
  const { scarf, drape } = pillow(root, maps),
    previous = new T.Object3D(),
    tracks = prints(root);
  const driver = train.getObjectByName('Engine driver');
  const cat = animal(root, 'cat');
  const paired = route.endless ? snowTrail(root, cat, events.tales.hill) : null;
  const engineer = person(root, {
    name: 'Night shift',
    scale: 0.913,
    coat: 0x256282,
    hat: 'guard',
    beard: true,
    noScarf: true
  });
  const deck = -0.039;
  const stairs = group(root);
  const rise = (0.863 - deck) / 5;
  for (let i = 0; i < 5; i++) {
    const z = -16.1 + 0.302 * i;
    const h = 0.863 - i * rise;
    block(stairs, port.materials.oak, [-1.825, h - 0.028, z], [0.864, 0.056, 0.312], 0.012);
    block(stairs, port.materials.iron, [-1.825, h - 0.103, z + 0.13], [0.832, 0.147, 0.039]);
    for (const x of [-2.156, -1.492])
      block(stairs, port.materials.dark, [x, 0.5 * (h + deck), z], [0.084, h - deck, 0.221]);
  }
  assemble(stairs, 'Engine steps');
  const onStairs = ({ x, z }) => {
    if (x > -1.3 || x < -2.32 || z > -14.67) return deck;
    const step = (z + 16.1) / 0.302;
    const tread = Math.floor(step);
    return 0.863 - rise * Math.max(0, Math.min(5, tread + smooth(0.39, 0.61, step - tread)));
  };
  const stepDown = walk(
    [
      [-1.772, -16.12],
      [-1.818, -15.67],
      [-1.836, -14.939],
      [-1.63, -12.669]
    ],
    105.98,
    112.3,
    1.114,
    [111.53, 113.32, H]
  );
  const around = walk(
    [
      [-1.63, -12.669],
      [-1.743, -10.172],
      [-1.211, -9.207],
      [0.83, -8.92],
      [2.155, -9.282],
      [2.37, -10.184]
    ],
    116.7,
    125.04,
    1.274,
    [124.3, 125.21, 2.813]
  );
  const alight = group(scene, yard.platform.toArray(), [0, yard.platformYaw, 0]);
  const steps = group(alight, [-1.23, 0, 0]);
  const onPlatform = ({ x }) => 1.136 - 0.123 * (smooth(1.569, 1.629, -x) + smooth(1.985, 2.045, -x));
  const passengers = [
    ['Window traveller', 0.835, 0xe9a33e, 'bow', 3.69, { braid: true, skin: 0xb47850 }],
    ['Young passenger', 0.715, 0x1e8076, 'wool', 6.024, { child: true }],
    ['Reader', 0.844, 0x913935, 'guard', 12.867, {}]
  ].map(([name, scale, coat, hat, z, options], i) => {
    const seated = train.getObjectByName(name);
    block(steps, port.materials.oak, [-0.185, 1.102, z - 0.114], [0.37, 0.068, 1.048], 0.014);
    block(steps, port.materials.iron, [-0.598, 0.979, z - 0.114], [0.456, 0.068, 1.048], 0.016);
    for (const side of [-1, 1])
      block(steps, port.materials.dark, [-0.41, 0.954, z - 0.114 + 0.38 * side], [0.788, 0.061, 0.066]);
    const actor = person(alight, { name: 'Alighting ' + name, coat, scale, hat, ...options });
    const step = 33 + 0.873 * i;
    const walkOut = walk(
      [
        [-1.282, z],
        [-2.418, z - 0.164],
        [-3.161, z - 0.394],
        [-3.58, z - 2.167],
        [-3.762, -0.91 - i * 0.826],
        [-4.784, -2.16],
        [-6.327, -2.348]
      ],
      step,
      48 + 3.1 * i,
      1.05 * scale
    );
    return { actor, seated, walkOut, step };
  });
  assemble(steps, 'Retractable platform steps', false);
  const putToBed = route.endless ? null : tuckIn(camper, maps);
  events.tales.register(root);
  events.tales.register(alight);
  function update(time) {
    const t = yard.time(time);
    tracks.visible = u.snow.value > 0.496 && !paired;
    const arriving = t >= 106.2;
    driver.userData.offDuty = arriving;
    engineer.root.userData.offDuty = !arriving;
    const extended = smooth(30.73, 32.89, t) - smooth(39.2, 41.15, t);
    steps.visible = extended > 0;
    steps.scale.x = Math.max(0.001, extended);
    for (const { actor, seated, walkOut, step } of passengers) {
      seated.userData.offDuty = t > step;
      actor.root.userData.offDuty = t <= step || t > 57;
      if (actor.root.userData.offDuty) continue;
      const gait = walkOut(actor.root, t);
      actor.root.position.y = 1.136 - 0.246 * smooth(step, step + 1.96, t);
      actor.pose(t, {
        ...gait,
        floorAt: t < step + 3 ? onPlatform : null,
        wave: during(39, 44, t),
        turn: 0.227
      });
    }
    putToBed?.(t);
    scarf.visible = arriving;
    const waking = smooth(121, 132, t) - smooth(145.5, 151, t);
    cat.root.position.set(3.208, 0.838 - 0.02 * waking, -10.386);
    cat.root.rotation.y = -0.681;
    cat.pose(time, {
      rest: 1 - waking * (1 - smooth(143.37, 146.48, t)),
      turn: 0.124 - 0.356 * waking + 0.066 * sin(1.47 * t),
      crouch: 0.966 - 0.317 * waking,
      nod: 0.17 - 0.36 * waking,
      tilt: 0.077 * sin(t * 0.71) - 0.108 * waking
    });
    paired?.(map.day(time) % 4 === 2 ? time % DAY : -1);
    if (!arriving) return;
    const gait = t < 116 ? stepDown(engineer.root, t) : around(engineer.root, t);
    engineer.root.position.y = deck + 5 * rise * (1 - smooth(106.05, 109.1, t));
    const kneel = during(111.35, 117.36, t),
      hang = during(123.81, 130.3, t),
      pet = smooth(136.21, 139.76, t) - smooth(146.49, 149.04, t);
    engineer.root.rotation.y -= 0.858 * smooth(130.24, 135.52, t);
    engineer.root.position.x += 0.244 * smooth(131, 137, t);
    engineer.root.position.z += -0.121 * smooth(131, 137, t);
    const stroke = V(
      0.163 - 0.083 * hang,
      0.129 + 0.686 * hang - 0.105 * kneel,
      0.241 + 0.243 * kneel + 0.14 * hang
    );
    const peg = V(2.521, 1.474, -10.673);
    const hook = smooth(124.54, 126.33, t) - smooth(128.15, 129.96, t);
    const crown =
      pet && root.worldToLocal(cat.head.localToWorld(V(0.004, 0.129, 0.064 + 0.032 * sin(t * 2.64))));
    engineer.pose(time, {
      ...gait,
      floorAt: t < 110 ? onStairs : null,
      rightContact: pet ? { point: crown, weight: pet } : { point: peg, weight: hook },
      crouch: 0.839 * kneel + 0.271 * pet,
      turn: 0.13 * sin(t * 0.71) + 0.133 * pet,
      nod: 0.61 * kneel + 0.32 * pet - 0.149 * hang,
      stroke: pet,
      right: stroke.toArray()
    });
    const hand = root.worldToLocal(engineer.hands[1].getWorldPosition(V(0, 0, 0)));
    scarf.position.copy(hand).lerp(peg, smooth(126.33, 128.133, t));
    // Sample the preceding step, so the loose ends lag a turn even after a seek.
    (t < 116 ? stepDown : around)(previous, t - 0.33);
    drape(t, previous.position.sub(engineer.root.position).multiplyScalar(0.23));
  }
  const home = (x, y, z) => rigPoint(camper, x, y, z);
  const station = (x, y, z) => rigPoint(alight, x, y, z),
    p = yard.point;
  const engine = train.getObjectByName('Locomotive');
  function frame(take, time, view) {
    const t = yard.time(time),
      k = smooth(-0.9, 11.4, time - take.at);
    const near = engine.getWorldPosition(V(0, 0, 0));

    const bed = () =>
      view(
        home(0.484 - 0.138 * k, 1.678 - 0.041 * k, 1.089 + 0.017 * k),
        p(0.293, 1.816 + 0.488 * k, -11.347),
        27.8 - 3.23 * k
      );
    switch (take.shot) {
      case 'paws':
        return view(
          p(7.632 + 0.867 * k, 0.884 + 0.266 * k, -8.931 + 1.01 * k),
          p(5.19 + 4.374 * k, 0.298, -7.221 + 3.479 * k),
          35.97
        );
      case 'smaller': {
        const { x, z } = cat.root.position;
        return view(p(x - 0.241 + 0.651 * k, 0.581 + 0.136 * k, z + 1.496), p(x, 0.134, z - 0.063), 33.2);
      }
      case 'prints':
        return view(
          p(8.129 + 1.501 * k, 2.97 + 1.73 * k, -5.571 + 0.612 * k),
          p(8.317 + 0.378 * k, 0.062, -4.454 + 0.272 * k),
          52.43
        );
      case 'window':
        if (t > 120) return bed();
        return view(home(0.084, 1.604, 0.533), home(-0.396, 1.651 - 0.07 * k, 0.521), 27.8 + 9 * k);
      case 'approach':
        return view(
          station(2.574 + 2.122 * k, 3.351 + 0.555 * k, -12.855 - 4.825 * k),
          near.lerp(station(-0.22, 0.84, -8.57), 0.435 - 0.161 * k).add(V(0, 1.647, 0)),
          24.62 + 16.29 * k
        );
      case 'platform':
        return view(station(-3.676, 2.34, 10.821 - 4.732 * k), station(-1.036, 2.16, -0.602 - 4 * k), 45.76);
      case 'passengers':
        return view(
          station(-3.448, 3.234 - 0.345 * k, 15.086 - 0.549 * k),
          station(-3.35, 1.832, 4.131 - 1.663 * k),
          33.8
        );
      case 'detach':
        return view(
          station(2.292 + 0.813 * k, 1.114 + 0.69 * k, -2.925 - 2 * k),
          station(0.287, 1.012 + 1.019 * k, -4.73 - 7.99 * k),
          43.84
        );
      case 'bridge':
        return view(p(10.24 - 3.553 * k, 14.01 - 3.64 * k, 8.425), p(1, 1.26, 0.32 - 1.43 * k), 38.2);
      case 'turn':
        return view(p(12.286 - 3.192 * k, 5.293 + 0.721 * k, 6.771 + 2.629 * k), p(0, 1.407, -2.516), 38.4);
      case 'reverse':
        return view(
          p(-3.413 - 0.877 * k, 2.526 - 0.379 * k, 6.154 + 0.278 * k),
          p(0.021, 1.721, -1.265 - 0.819 * k),
          42.943
        );
      case 'bedside':
        return bed();
      case 'wheels':
        return view(
          p(-2.687, 0.749 + 0.329 * k, -8.76 - 1.457 * k),
          p(-0.981, 0.711, -12.867 - 0.696 * k),
          44.72
        );
      case 'tools':
        return view(
          p(-2.863 + 0.38 * k, 1.123, -10.03 + 3.517 * k),
          p(-1.19 + 1.568 * k, 0.853, -12.477 + 3.351 * k),
          41.24
        );
      case 'peg':
        return view(
          p(4.028 - 0.53 * k, 1.373 + 0.128 * k, -9.53 - 0.32 * k),
          p(2.353 + 0.16 * k, 1.256 - 0.044 * k, -10.27 - 0.27 * k),
          43.76 - 4.256 * k
        );
      case 'lamp':
        return view(p(4.115 - 1.794 * k, 1.367 + 0.433 * k, -6.021), p(1.896, 1.823, -10.594), 39.88);
      case 'kitten':
        return view(
          p(3.102 - 0.229 * k, 1.344 - 0.06 * k, -9.168 - 0.057 * k),
          p(3.078, 1.08 - 0.063 * k, -10.294),
          31.249
        );
      case 'blanket':
        return view(
          home(0.202 - 0.225 * k, 1.487 - 0.066 * k, 0.351 + 0.149 * k),
          home(-0.147, 1.34 + 0.007 * k, 1.17),
          31.295 - 2.67 * k
        );
    }
  }
  return { update, frame };
}
