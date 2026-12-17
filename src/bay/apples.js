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
import { pantry, orchard, fruit, pie, crate, cup, buffet, shade } from './cafe.js';
import { walk } from './farm.js';
import { person } from './figures.js';
import { smooth, randomStream } from '../routes.js';
import { DAY } from './map.js';
import { rigPoint } from './fleet.js';
import { study } from './album.js';

const { sin, cos, PI } = Math;

function orchardFloor(stage, m, maps, port) {
  const g = group(stage),
    p = port.materials;
  block(g, p.stone, [0, -1.198, 0.011], [23.97, 1.976, 15.731]);
  block(g, p.trimStone, [0, -0.116, 0], [24.13, 0.221, 15.781]);
  const grass = paint(0x939357, 0.838, 0, {
    map: maps.pasture,
    bumpMap: maps.ground,
    bumpScale: 0.013,
    side: T.DoubleSide
  });
  const gravel = paint(0xcbb492, 0.878, 0, { map: maps.earth, bumpMap: maps.gravel, bumpScale: 0.0046 });
  const paths = block(g, gravel, [0, -0.051, 2.38], [23.51, 0.111, 10.06]);
  const uv = paths.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8.176, uv.getY(i) * 3.507);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 23; i++) {
      const x = 10.74 - i * 0.982;
      block(g, m.brown, [x, -0.32, s * 7.921], [0.942, 0.405, 0.136]);
      if (i % 3 || (s > 0 && ((x < -2.115 && x > -4.793) || (x > 0.312 && x < 2.948)))) continue;
      block(g, m.leather, [x, 0.553, s * 7.903], [0.127, 1.26, 0.115]);
    }
    for (const y of [0.363, 0.977]) {
      bar(g, m.teal, [-10.89, y, s * 7.909], [s > 0 ? -4.793 : 10.78, y, s * 7.909], 0.04);
      if (s > 0) {
        bar(g, m.teal, [-2.115, y, s * 7.909], [0.312, y, s * 7.909], 0.04);
        bar(g, m.teal, [2.948, y, s * 7.909], [10.78, y, s * 7.909], 0.04);
      }
    }
    surface(g, grass, 17, 28, (u, v) => {
      const x = 5.163 + u * 5.985 + 0.165 * sin(37 * v) + 0.219 * sin(7 * v);
      const z = 10.63 * v - 4.477 + 0.23 * cos(12 * u + 2 * s);
      const vignetting = u * (1 - u) * v * (1 - v);
      return [s * x, -0.006 + Math.min(0.049, vignetting * 18), z, u * 1.418, v * 2.514];
    });
  }
  const scatter = randomStream(621503);
  const gold = group(stage);
  for (let i = 0; i < 475; i++) {
    const x = (i % 2 ? -1 : 1) * (0.327 + 10.388 * scatter()),
      z = 1.531 + scatter() * 5.31;
    if (Math.abs(x) < 4 && z < 3.2) continue;
    const h = Math.abs(x) > 4.95 && z < 6 ? 0.051 : 0.008;
    const a = TAU * scatter(),
      b = 0.029 + scatter() * 0.061;
    oval(
      gold,
      i % 3 === 0 ? m.yellow : i % 3 === 1 ? m.brown : m.saffron,
      [x, h, z],
      [b, 0.005, 0.451 * b],
      [0.053, a, 0.04],
      6
    );
  }
  for (const [x, z] of [
    [-4.556, 1.785],
    [3.58, 2.369],
    [4.19, 2.844],
    [-3.8, 1.819]
  ])
    crate(g, m, x, 0, z, 12);
  for (const x of [3.19, -3.308]) {
    shade(g, m, x, 0.006, 3.588, 2.218, 1.732);
    const seat = group(g, [x, 0, 3.588], [0, x * 0.187, 0]);
    bar(seat, m.teal, [0, 0.029, 0], [0, 0.68, 0], 0.053);
    disk(seat, m.dark, [0, 0.033, 0], 0.297, 0.064, null, 0.391);
    disk(seat, m.brown, [0, 0.683, 0], 0.499, 0.066);
    for (const s of [-1, 1]) {
      const ch = group(seat, [s * 0.881, 0, 0], [0, s * H, 0]);
      for (const l of [-1, 1])
        for (const x of [-0.217, 0.217])
          bar(ch, m.teal, [x, 0.011, l * 0.211], [0.82 * x, 0.377, l * 0.183], 0.019);
      for (const h of [0.72, 0.85]) block(ch, m.brown, [0, h, 0.23], [0.478, 0.107, 0.041], 0.012);
      for (const k of [-1, 1]) bar(ch, m.teal, [k * 0.189, 0.359, 0.176], [k * 0.186, 0.947, 0.241], 0.019);
      for (let j = 0; j < 4; j++)
        block(ch, m.leather, [0, 0.415, (j - 1.5) * 0.11], [0.473, 0.067, 0.105], 0.008);
    }
    pie(seat, m, 0.073, 0.723, -0.069);
    cup(seat, m, [-0.251, 0.725, 0.101]);
  }
  for (let i = 0; i < 2; i++) crate(g, m, -1.942, i * 0.244, 1.916, 0);
  assemble(g, 'Orchard platform • stones and folding chairs');
  assemble(gold, 'The first fallen leaves');
  const bed = grass.color.clone(),
    path = gravel.color.clone();
  const frost = new T.Color(0xe4eeff);
  return (snow, fall) => {
    grass.color.copy(bed).lerp(frost, Math.min(1, snow * 1.25));
    gravel.color.copy(path).lerp(frost, Math.min(1, snow * 1.25));
    gold.visible = fall;
  };
}

function steam(parent, u, positions) {
  const vapour = new T.ShaderMaterial({
    uniforms: { t: u.seconds },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `
      uniform float t;
      varying vec2 st;
      void main(){
        st=uv;
        vec3 p=position;
        p.x+=.028*sin(8.*uv.y-1.42*t)*uv.y;
        p.z+=.017*sin(11.*uv.y-2.27*t+1.)*uv.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader: `
      uniform float t;
      varying vec2 st;
      void main(){
        float phase=st.y*14.-t*1.741;
        float a=sin(st.y*3.14159)*(.098+.063*sin(phase));
        float w=abs(st.x-.5-.15*sin(phase*.761));
        gl_FragColor=vec4(1.,.945,.84,a*exp(-43.*w*w));
      }
    `
  });
  const curls = group(parent);
  for (const [x, y, z, h] of positions)
    for (let k = 0; k < 2; k++) {
      const f = group(curls, [x, y, z], [0, k * 1.565, 0]);
      surface(f, vapour, 2, 17, (u, v) => [h * (u - 0.5) * (0.27 + 0.5 * v), h * v, 0]);
    }
  return assemble(curls, 'Steam in evening light');
}

function takeaway(camper, m, maps, u, rolls) {
  const g = group(camper, [0.006, 1.154, 0.44], [0, 0.075, 0]);
  block(g, m.leather, [0, 0, 0], [0.736, 0.052, 0.429], 0.024);
  const cloth = paint(0xdd7a52, 0.89, 0, { map: maps.check });
  block(g, cloth, [0, 0.035, 0.01], [0.684, 0.013, 0.393], 0.006);
  const ink = paint(0xfff6d2, 0.913, 0, { map: study('apples'), side: T.DoubleSide });
  block(g, m.cream, [0.161, 0.049, -0.009], [0.287, 0.008, 0.204], 0.004, [0, 0.016, 0]);
  mesh(g, ink, new T.PlaneGeometry(0.276, 0.189), [0.16, 0.0538, -0.012], [-H, 0, PI]);
  pie(g, m, -0.14, 0.047, 0.021, 0.94, rolls);
  fruit(g, m, [0.291, 0.098, 0.119], 0.987);
  shade(g, m, 0.291, 0.045, 0.119, 0.162, 0.148);
  cup(g, m, [0.054, 0.047, 0.104], m.teal);
  assemble(g, rolls ? 'Fresh rolls for the road' : 'A pie for the road', false);
  steam(g, u, [
    [0.054, 0.151, 0.104, 0.146],
    [-0.194, 0.126, 0.024, 0.131]
  ]);
  return g;
}

function fallingLeaves(stage, m) {
  const r = randomStream(37992),
    items = [];
  const fluid = group(stage);
  for (let i = 0; i < 35; i++) {
    const leaf = oval(fluid, i % 2 ? m.yellow : m.saffron, null, [0.061, 0.007, 0.033], null, 6);
    items.push({
      leaf,
      x: (i % 2 ? -1 : 1) * (4.872 + 5.8 * r()),
      z: 6.11 * r(),
      a: r() * TAU,
      life: 5 + 4 * r()
    });
  }
  return (time, amount) => {
    fluid.visible = amount > 0.047;
    if (!fluid.visible) return;
    for (const { leaf, x, z, a, life } of items) {
      const k = (time / life + a) % 1,
        turn = a + time * 1.231;
      leaf.position.set(
        x + 1.317 * sin(turn) - 1.12 * k,
        3.31 * (1 - k),
        z + 0.954 * cos(0.779 * turn) + 2.5 * k
      );
      leaf.rotation.set(turn * 0.529, turn * 0.837, cos(1.33 * turn));
      leaf.scale.setScalar(amount * (1 - smooth(0.893, 0.997, k)) * smooth(0, 0.13, k));
    }
  };
}

export function appleTrain({ scene, map, port, route, maps, u, events, crew }) {
  const { yard } = map,
    stage = group(scene, yard.terrace.toArray(), [0, yard.platformYaw - H, 0]);
  const m = pantry(maps, events.tales.shade),
    weatherFloor = orchardFloor(stage, m, maps, port),
    branches = orchard(stage, m, maps);
  const coach = group(stage);
  coach.name = 'Buffet car';
  const blind = buffet(coach, m),
    leaves = fallingLeaves(stage, m);
  const curls = steam(stage, u, [
    [1.491, 1.724, 1.249, 0.357],
    [1.436, 1.144, 1.477, 0.161],
    [-0.944, 1.123, 1.387, 0.185]
  ]);
  const pastryLight = new T.PointLight(0xffcb8b, 0, 3.63, 1.77);
  pastryLight.position.set(-0.37, 2.411, 1.544);
  stage.add(pastryLight);
  const shadow = shade(stage, m, -2, 0.006, 2, 0.361, 0.283);
  const baker = person(stage, {
    name: 'Baker',
    scale: 0.965,
    coat: 0x805953,
    hat: 'bow',
    hair: 0x593226,
    trim: 0xfdd782,
    apron: true
  });
  baker.root.position.set(0.387, 0.127, 0.894);
  const harvest = person(stage, {
    name: 'Picking apples',
    scale: 0.927,
    hat: 'straw',
    coat: 0x436a68,
    trim: 0xe9a550,
    braid: true
  });
  const lad = person(stage, {
    name: 'Little neighbour',
    coat: 0xb94636,
    hat: 'wool',
    trim: 0x366978,
    child: true,
    scale: 0.76
  });
  const basket = group(stage);
  crate(basket, m, 0, -0.121, 0, 9);
  assemble(basket, 'Box from the orchard', false);
  const apple = assemble(fruit(stage, m, [0, 0, 0], 1.277), 'Last apple on the branch', false);
  const service = group(stage);
  pie(service, m, 0, 0, 0, 0.931);
  assemble(service, 'Apple pie on enamel', false);
  const twig = group(stage);
  bar(twig, m.leather, [-7.151, 1.177, 1.204], [-6.406, 2.201, 1.842], 0.072, 0.043);
  bar(twig, m.leather, [-6.406, 2.201, 1.842], [-5.758, 2.297, 2.858], 0.039, 0.021);
  for (let i = 0; i < 13; i++) {
    const x = -5.775 + sin(i * 1.813) * 0.119 - 0.032 * i,
      y = 2.328 - 0.005 * i,
      z = 2.799 - i * 0.063;
    oval(
      twig,
      i % 3 === 0 ? m.green : m.yellow,
      [x, y, z],
      [0.192, 0.012, 0.073],
      [0.36 * sin(i), i * 2.319, -0.233],
      9
    );
  }
  assemble(twig, 'Apple twig');
  const basketPath = walk(
    [
      [-6.161, 2.636],
      [-5.47, 3.306],
      [-4.742, 3.648],
      [-3.331, 4.732],
      [-2.138, 3.181],
      [-2.497, 2.121]
    ],
    21.53,
    39.3,
    1.08,
    [37.3, 39.33, 1.984]
  );
  const get = walk(
    [
      [-3.87, 6.412],
      [-2.999, 5.673],
      [-1.95, 4.528],
      [-0.654, 4.427]
    ],
    69,
    78.23,
    0.827,
    [77.37, 78.83, 1.244]
  );
  const give = walk(
    [
      [-0.654, 4.427],
      [0.239, 3.619],
      [0.391, 2.877],
      [0.373, 1.985]
    ],
    85.1,
    92.9,
    0.876,
    [91.46, 92.82, PI]
  );
  const carry = walk(
    [
      [0.373, 1.985],
      [1.261, 2.416],
      [1.313, 4.508],
      [0.246, 5.321],
      [-0.861, 6.162]
    ],
    115.8,
    127.6,
    0.797,
    [126.5, 127.61, 0.011]
  );
  const cookie =
    route.id === 'apples' || route.id === 'bread'
      ? takeaway(crew.subject.camper, m, maps, u, route.id === 'bread')
      : null;
  const left = V(0, 0, 0),
    right = V(0, 0, 0);
  const palm = (who, s) => stage.worldToLocal(who.hands[s].getWorldPosition(s ? right : left));
  events.tales.register(stage);
  function timeFor(t) {
    if (route.id === 'apples') return t;
    if (route.endless && map.day(t) % 4 === 1) return (t % DAY) - 133;
    return -1;
  }
  function update(time) {
    const t = timeFor(time),
      fall = u.season.value.y,
      open = route.id === 'apples' || (route.endless && map.day(time) % 4 === 1 && t > 0 && t < 161);
    weatherFloor(u.snow.value, fall > 0.182);
    branches(u.season.value);
    leaves(time, fall * u.breeze.value);
    if (cookie) cookie.visible = route.id === 'bread' ? time > 138 : t > 139;
    for (const actor of [harvest, lad, baker]) actor.root.userData.offDuty = !open;
    basket.visible = apple.visible = service.visible = open;
    const ready = smooth(52, 59.86, t);
    blind.rotation.x =
      1.26 * (1 - (open ? ready : 0)) + 0.027 * u.breeze.value * sin(u.windTime.value * 0.716);
    curls.visible = open && ready > 0.67;
    pastryLight.intensity = open ? 1.98 * ready : 0;
    shadow.visible = open && t >= 67 && t < 82;
    if (!open) return;
    const set = smooth(39.8, 43.5, t),
      release = smooth(43.5, 46, t);
    const grip = (s) => [
      0.257 * s,
      0.184 - 0.184 * set - 0.167 * release,
      0.441 + 0.069 * set - 0.351 * release
    ];
    harvest.pose(time, {
      ...basketPath(harvest.root, t),
      crouch: 0.464 * (set - release),
      left: grip(-1),
      right: grip(1),
      nod: 0.383 - 0.895 * (1 - smooth(15, 18, t)),
      turn: 0.19 * sin(t * 0.812),
      wave: smooth(122, 126, t) - smooth(134, 139, t)
    });
    basket.position.copy(palm(harvest, 0)).lerp(palm(harvest, 1), 0.5);
    basket.quaternion.copy(harvest.root.quaternion);
    basket.position.lerp(V(-1.942, 0.61, 1.916), set);
    basket.rotation.y += (PI * 0.5 - basket.rotation.y) * set;
    const reach = smooth(77.29, 80.14, t) - smooth(82.167, 84.6, t);
    const offer = smooth(91.4, 95.27, t) - smooth(102, 104, t);
    const hold = smooth(107.831, 110.53, t);
    const walkBoy = t < 85 ? get : t < 115.65 ? give : carry;
    const reachUp = offer + 0.866 * hold - 0.476 * smooth(114.34, 116.87, t);
    const grasp = (s) => [
      (0.161 - 0.017 * hold) * s,
      0.013 + 0.736 * reachUp - 0.109 * reach,
      0.227 + 0.273 * reach + 0.205 * reachUp + 0.057 * hold
    ];
    const pace = walkBoy(lad.root, t);
    const roll = smooth(67.04, 77.96, t);
    const onStone = V(-1.85 + 1.421 * roll, 0.067, 2.326 + 2.393 * roll);
    const lifted = smooth(81.67, 84.61, t);
    const meet = smooth(95.34, 97.4, t);
    const pass = smooth(97.52, 99.61, t);
    const setDown = smooth(99.92, 102.24, t);
    // One trajectory from the paving to the counter. Both hands follow it during the exchange.
    const carried = V(0.113, 0.714 + 0.014 * sin(pace.stride * 2) * pace.walk, 0.234)
      .applyQuaternion(lad.root.quaternion)
      .add(lad.root.position);
    const shared = onStone
      .clone()
      .lerp(carried, lifted)
      .lerp(V(0.488, 1.239, 1.656), smooth(91.4, 95.27, t))
      .lerp(V(0.511, 1.267, 1.582), meet)
      .lerp(V(0.545, 1.252, 1.486), pass)
      .lerp(V(0.766, 1.111, 1.302), setDown);
    shared.y += 0.034 * sin(PI * setDown);
    const together = meet - pass;
    const resting = 1 - lifted + setDown;
    const support = (side, weight) => ({
      point: shared
        .clone()
        .add(
          V(
            (0.014 + 0.024 * resting) * side,
            -0.07 + 0.015 * together + 0.042 * resting,
            side * (0.023 + 0.036 * together + 0.03 * resting)
          )
        ),
      weight,
      cup: true
    });
    lad.pose(time, {
      ...pace,
      leftContact: support(1, smooth(78.1, 80.33, t) - smooth(97.47, 98.87, t)),
      rightContact: {
        point: shared.clone().add(V(-0.066, -0.035, 0.019)),
        weight: smooth(83.8, 86.26, t) - smooth(95.47, 97.52, t),
        cup: true
      },
      reach: Math.max(reach, smooth(78.28, 79.85, t) - smooth(99.06, 101.11, t), hold),
      tray: hold,
      crouch: reach,
      lean: 0.413 * reach + 0.103 * offer,
      nod: 0.787 * reach - 0.246 * offer + 0.124 * hold,
      left: grasp(-1),
      right: grasp(1),
      turn: 0.154 * cos(t * 0.576)
    });
    const accept = smooth(92, 97, t) - smooth(102.29, 105.3, t),
      tray = smooth(103.58, 105.55, t) - smooth(113.452, 115.61, t),
      serve = smooth(105.64, 110.29, t) - smooth(112.39, 114.17, t);
    baker.pose(time, {
      rightContact: support(-1, smooth(93.7, 97.1, t) - smooth(102.26, 103.71, t)),
      nod: 0.322 + 0.117 * sin(PI * pass),
      tray,
      turn: -0.359 + 0.216 * sin(t * 0.561) + 0.602 * accept,
      lean: 0.26 * (accept + serve),
      right: [
        0.207 - 0.283 * accept - 0.094 * tray,
        0.223 - 0.136 * tray + 0.274 * serve + 0.196 * accept,
        0.297 + 0.223 * accept + 0.103 * tray + 0.197 * serve
      ],
      left: [
        -0.236 + 0.123 * tray,
        0.227 - 0.14 * tray + 0.274 * serve,
        0.271 + 0.129 * tray + 0.197 * serve
      ],
      wave: smooth(125, 129, t) - smooth(133, 138, t)
    });
    const fallTime = Math.min(1, Math.max(0, (t - 15.73) / 0.533));
    const drop = fallTime ** 2 - 0.065 * Math.sin(Math.PI * smooth(16.263, 16.56, t));
    const inBox = basket.localToWorld(V(-0.188, 0.148, 0.083));
    apple.position.set(-5.788, 2.207, 2.84).lerp(stage.worldToLocal(inBox), drop);
    if (t > 67) {
      const edge = smooth(66.946, 67.551, t);
      apple.position.lerp(V(-1.85, 0.827, 2.229), edge);
      const fall = smooth(67.404, 67.935, t);
      apple.position.lerp(onStone, fall * fall);
      apple.position.y += 0.074 * sin(Math.PI * smooth(67.935, 68.348, t));
    }
    apple.rotation.z = -0.194 - 36.786 * roll;
    const hand = palm(lad, 0).clone();
    if (t >= 80.33) apple.position.copy(shared);
    shadow.position.set(apple.position.x, 0.006, apple.position.z);
    shadow.scale.setScalar(1 - smooth(0.118, 0.48, apple.position.y));
    // The baker lifts the plate, holds it level until both pairs of hands meet,
    // then lets go before the child turns away from the counter.
    service.position.set(0.387, 1.045, 1.326);
    service.position.lerp(
      palm(baker, 0)
        .clone()
        .lerp(palm(baker, 1), 0.5)
        .add(V(0, 0.019, 0.046)),
      smooth(105.6, 105.98, t)
    );
    service.position.lerp(
      palm(lad, 1)
        .clone()
        .lerp(hand, 0.5)
        .add(V(0, 0.012, 0.042).applyQuaternion(lad.root.quaternion)),
      smooth(110.67, 112.24, t)
    );
  }
  function frame(take, time, view) {
    const k = smooth(-1, 11, time - take.at);
    const p = (x, y, z) => rigPoint(stage, x, y, z),
      local = (x, y, z) => rigPoint(crew.subject.camper, x, y, z);
    const point = (thing) => thing.getWorldPosition(V(0, 0, 0));
    const tilt = smooth(13.91, 18.39, timeFor(time));
    switch (take.shot) {
      case 'orchard':
        return view(p(-5.4 + 1.783 * k, 1.296 + 0.454 * k, 7.143 - 0.597 * k), p(-5.998, 1.681, 2.141), 42.6);
      case 'stem':
        return view(
          p(-4.772 - 0.196 * k, 1.944 - 0.563 * tilt, 4.352 + 0.368 * k),
          p(-5.932, 1.973 - 0.929 * tilt, 2.827),
          43.87
        );
      case 'harvest':
        return view(
          p(-5.17 + 1.353 * k, 1.263 + 0.591 * k, 5.646 + 0.683 * k),
          point(harvest.root).add(V(0, 1.085, 0)),
          44.5
        );
      case 'whistle':
        return view(p(-7.64 + 2.82 * k, 3.176 + 0.841 * k, 6.593), p(1.174, 1.641, 10.59), 39.45);
      case 'buffet':
        return view(
          p(-3.611 + 2.217 * k, 1.443 + 0.505 * k, 5.651 - 0.315 * k),
          p(-0.437, 1.47, 1.37),
          39.64
        );
      case 'brass':
        return view(p(2.079 - 0.613 * k, 1.547 - 0.103 * k, 2.703), p(1.049, 1.336, 1.296), 34.27);
      case 'tumble':
        return view(
          p(-0.336 + 1.096 * k, 0.652 - 0.328 * k, 3.379 + 2.221 * k),
          p(-1.931 + 1.596 * k, 0.42 - 0.357 * k, 2.162 + 2.514 * k),
          37.66
        );
      case 'rescue':
        return view(p(1.304 - 0.365 * k, 0.409 + 0.46 * k, 5.347), p(-0.448, 0.471, 4.533), 37.9);
      case 'steps':
        return view(
          p(2.423 - 0.761 * k, 1.276, 5.613 - 0.216 * k),
          point(lad.root).add(V(0, 0.683, 0)),
          37.58
        );
      case 'give':
        return view(p(-0.936 - 0.657 * k, 1.253 + 0.196 * k, 2.463), p(0.336, 1.304, 1.494), 37.34);
      case 'crust':
        return view(
          p(-0.293 + 0.211 * k, 1.435 + 0.051 * k, 1.781 + 0.339 * k),
          p(0.384, 1.106 + 0.089 * k, 1.331 + 0.231 * k),
          34.43
        );
      case 'serve':
        return view(p(1.728 + 0.93 * k, 1.252 + 0.463 * k, 2.934), p(0.387, 1.137, 1.825), 35.57);
      case 'salute':
        return view(p(-3.83 - 0.449 * k, 1.173 + 0.385 * k, 6.683), p(0.34, 1.199, 5.152 + 4.734 * k), 47.37);
      case 'leaving':
        return view(p(1.876 + 1.9 * k, 2.264 + 0.632 * k, 7.166), p(-6.43, 0.88, 10.319), 40.28);
      case 'tray':
        return view(
          local(0.057 + 0.031 * k, 1.796 - 0.063 * k, -0.093 + 0.084 * k),
          local(0.019, 1.238, 0.438),
          41.88 - 3.847 * k
        );
    }
  }
  return { stage, update, frame, lad, harvest, blind, coach, baker, curls, m, pastryLight };
}
