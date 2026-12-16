import { group, bar, disk, ring, oval, paint, tube, assemble, V, HALF_PI as H } from '../camper/workshop.js';
import { DAY } from './map.js';
import { person } from './figures.js';
import { rigPoint } from './fleet.js';
import { smooth } from '../routes.js';

const { sin, cos, PI } = Math;
const both = [-1, 1];

function gull(parent, m) {
  const g = group(parent),
    body = group(g);
  const slate = paint(0x697786, 0.85),
    grey = paint(0xa6b8bf, 0.89);
  const head = group(g, [0, 0.341, -0.163]);
  oval(head, m.ivory, [0, 0.01, 0], [0.087, 0.092, 0.124]);
  oval(head, m.ochre, [0, -0.013, -0.156], [0.026, 0.018, 0.099], [-0.098, 0, 0]);
  oval(head, m.poppy, [0, -0.023, -0.235], [0.018, 0.016, 0.018]);
  oval(body, m.ivory, [0, 0.211, 0.008], [0.126, 0.129, 0.251], [-0.024, 0, 0]);
  oval(body, m.ivory, [0, 0.272, -0.121], [0.091, 0.119, 0.099], [0.49, 0, 0]);
  for (let j = -3; j <= 3; j++)
    oval(body, grey, [0.023 * j, 0.213, 0.294], [0.026, 0.012, 0.124], [-0.106, 0.084 * j, 0], 8);
  const wings = [];
  for (const s of both) {
    oval(head, m.iron, [s * 0.068, 0.017, -0.059], [0.014, 0.016, 0.012]);
    oval(head, m.ivory, [s * 0.075, 0.022, -0.067], [0.004, 0.005, 0.004], null, 6);
    bar(body, m.ochre, [s * 0.057, 0.113, 0], [s * 0.057, 0.017, 0.024], 0.0096);
    for (let i = -1; i <= 1; i++)
      bar(body, m.ochre, [s * 0.057, 0.011, 0.024], [s * 0.057 + 0.029 * i, 0.004, -0.043], 0.009);
    const wing = group(g, [s * 0.078, 0.289, -0.071]);
    oval(wing, grey, [0.18 * s, 0, 0.066], [0.245, 0.041, 0.092], [0, -s * 0.162, 0]);
    for (let j = 0; j < 8; j++) {
      const d = j / 7;
      oval(
        wing,
        j < 5 ? slate : m.ivory,
        [s * (0.355 + d * 0.13), -0.004, 0.121 + 0.127 * d],
        [0.207, 0.011, 0.026],
        [0, s * (-0.411 + 0.279 * d), 0],
        9
      );
    }
    assemble(wing, 'Gull wing', false);
    wings.push(wing);
  }
  assemble(body, 'Sea gull');
  assemble(head, 'Golden bill', false);
  return (t, takeOff) => {
    head.rotation.set(0.218 + 0.197 * sin(3.43 * t), 0.236 + 0.563 * sin(1.19 * t), 0.12 * sin(2.404 * t));
    for (const [j, w] of wings.entries()) {
      const side = both[j];
      w.scale.x = 0.6 + 0.4 * takeOff;
      w.rotation.set(
        0.11,
        side * (-1.217 * (1 - takeOff)),
        side * (-0.272 + takeOff * (0.441 + 0.62 * sin(t * 8.716)))
      );
    }
    const soar = smooth(111.74, 118.19, t);
    g.position.set(
      1.164 + soar * 6.38,
      0.486 + soar * 2.174 + 0.03 * takeOff * sin(t * 8.71),
      -2.732 - 6.85 * soar
    );
    g.rotation.y = -0.693 + 0.151 * sin(0.829 * t);
  };
}

function morningWash({ crew, port, maps, events }) {
  const plane = crew.subject.plane;
  const seat = plane.getObjectByName('Floatplane pilot');
  const g = group(plane);
  const cleaner = person(g, {
    name: 'At the floats',
    scale: 0.862,
    hat: 'guard',
    coat: 0x306277,
    trim: 0xffc556
  });
  const m = port.materials,
    blue = paint(0x4c5c61, 0.272, 0.017),
    cream = paint(0xc9f0ee, 0.221);
  const rag = group(g);
  const sponge = paint(0xffc154, 0.866, 0, { map: maps.fleece });
  oval(rag, sponge, [0, -0.024, 0], [0.115, 0.067, 0.119], [0.007, 0.337, 0]);
  for (let i = 0; i < 11; i++)
    oval(rag, cream, [0.099 * sin(i * 2.37), -0.052, 0.111 * cos(i * 2.37)], [0.024, 0.019, 0.022], null, 8);
  assemble(rag, 'Washing sponge', false);
  const pail = group(g, [1.149, 0.446, 0.483]);
  disk(pail, m.verdigris, [0, 0.104, 0], 0.124, 0.209, null, 0.106, 18);
  ring(pail, m.brass, [0, 0.207, 0], 0.122, 0.012, [H, 0, 0]);
  disk(pail, cream, [0, 0.211, 0], 0.11, 0.009);
  tube(
    pail,
    m.iron,
    [
      [-0.128, 0.162, 0],
      [-0.091, 0.281, 0.026],
      [0, 0.322, 0.036],
      [0.091, 0.281, 0.026],
      [0.128, 0.162, 0]
    ],
    0.008
  );
  assemble(pail, 'Enamel bucket');
  const trail = group(g);
  for (let i = 0; i < 8; i++) {
    const z = -0.589 - i * 0.187,
      x = 1.164 + (i % 2 ? 0.054 : -0.054);
    const y = z >= -1.727 ? 0.4775 : 0.461 + 0.008 * (Math.abs(z) - 1.28);
    for (let j = -1; j <= 1; j++) {
      bar(
        trail,
        blue,
        [x, y, z + 0.046],
        [x + 0.043 * j, y + 0.001, z - 0.051 + 0.014 * Math.abs(j)],
        0.009,
        0.013,
        6
      );
      if (j !== 0)
        oval(trail, blue, [x + 0.018 * j, y, z - 0.007], [0.018, 0.004, 0.035], [0, -0.341 * j, 0], 7);
    }
    for (let j = 0; j < 3; j++)
      oval(
        trail,
        cream,
        [x + 0.101 * sin(i + j * 3), y + 0.001, z + 0.067 * cos(j)],
        [0.006, 0.004, 0.009],
        null,
        6
      );
  }
  assemble(trail, 'Tracks of the gull');
  const turn = gull(g, m);
  const p = (...point) => rigPoint(plane, ...point);
  events.tales.register(g, false);
  function update(active, t, time) {
    g.visible = active && t > 99.482 && t < 117.45;
    seat.userData.offDuty = g.visible;
    cleaner.root.userData.offDuty = !g.visible;
    if (!g.visible) return;
    const kneel = smooth(99.49, 101.72, t) - smooth(109.44, 112.93, t);
    const puzzled = smooth(104.374, 106.691, t);
    const brush = sin(t * 3.1) * (1 - puzzled);
    const lean = 0.67 * kneel,
      tilt = lean + 0.247 * kneel;
    // Rotate the hand target back through the bent torso. The sponge
    // stays in contact with the tread until the pilot notices the bird.
    const above = -0.179 - 0.227 * kneel + 0.223 * puzzled,
      reach = 0.233 + 0.42 * kneel + 0.151 * brush;
    cleaner.root.position.set(1.182, 0.476, -0.039);
    cleaner.root.rotation.y = PI + 0.077;
    cleaner.pose(time, {
      crouch: kneel,
      nod: 0.672 - 0.492 * puzzled,
      lean,
      turn: -0.068 - 0.321 * puzzled,
      left: [
        -0.123 + 0.049 * cos(3.1 * t),
        cos(tilt) * above + sin(tilt) * reach,
        cos(tilt) * reach - sin(tilt) * above
      ],
      right: [0.163, 0.126, 0.284],
      wave: 0.82 * smooth(112, 114, t)
    });
    rag.position.copy(g.worldToLocal(cleaner.hands[0].getWorldPosition(V())));
    rag.rotation.set(0.253 - 0.213 * kneel, 0.931 * brush, 0.084 * brush);
    turn(t, smooth(110.46, 111.97, t));
  }
  function frame(shot, k, t, view) {
    if (shot === 'wash')
      return view(
        p(4.418 - 0.918 * k, 1.654 - 0.883 * k, -1.497 + 0.367 * k),
        p(1.081, 1.009 - 0.256 * k, -0.319 - 0.556 * k),
        35.66
      );
    const out = smooth(108.584, 112.24, t),
      away = smooth(111.13, 118.92, t);
    return view(
      p(2.004 + 0.166 * out + 2 * away, 0.847 + 0.236 * out + 0.407 * away, -0.738 - 0.481 * out),
      p(1.164 + 5.73 * away, 0.466 + 0.219 * out + 1.904 * away, -1.23 - 1.395 * out - 6.992 * away),
      28.83 + 9 * away
    );
  }
  return { update, frame };
}

// Fold the same sewn panels that are visible in flight. The crown falls to
// port as the air escapes. Pleats gather on the deck before straps go around it.
function packCloth(balloon) {
  const canopy = balloon.getObjectByName('Twenty sewn gores and suspension lines');
  const panels = canopy.children.map((mesh) => {
    const geometry = mesh.geometry,
      position = geometry.attributes.position;
    const src = position.array.slice(),
      loose = src.slice(),
      tight = src.slice();
    for (let i = 0; i < src.length; i += 3) {
      const x = src[i],
        y = src[i + 1] + canopy.position.y,
        z = src[i + 2];
      const h = Math.min(1, Math.max(0, (y - 2.23) / 20.398));
      const fold = sin(23 * h + 0.443 * z);
      loose[i] = -1.216 - 2.293 * h + 0.058 * x + 0.132 * fold;
      loose[i + 1] = 0.258 + 0.258 * h + 0.032 * x + 0.06 * fold + 0.062 * cos(2 * z) - canopy.position.y;
      loose[i + 2] = 0.313 * z + 0.182 * sin(21 * h);
      const a = Math.atan2(x, z) + 0.13 * sin(8 * h);
      const r = Math.min(1, Math.hypot(x, z) * 0.262) * (0.949 + 0.035 * fold + 0.046 * sin(29 * h + 2 * a));
      tight[i] = -2.512 + 0.443 * r * sin(a);
      tight[i + 1] = 0.363 + 0.345 * r * cos(a) - canopy.position.y;
      tight[i + 2] = -0.962 + 1.924 * h + 0.029 * sin(a * 8);
    }
    return { geometry, position, src, loose, tight };
  });
  let prior;
  return (drop, roll) => {
    if (prior === drop + roll) return;
    prior = drop + roll;
    for (const { geometry, position, src, loose, tight } of panels) {
      for (let j = 0; j < src.length; j++) {
        const flat = src[j] + drop * (loose[j] - src[j]);
        position.array[j] = flat + roll * (tight[j] - flat);
      }
      position.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
    }
  };
}

function balloonLanding({ crew, port, events }) {
  const balloon = crew.subject.balloon;
  const { attendant } = events.tales.lights.air;
  const m = port.materials;
  const bundle = group(balloon, [-2.512, 0.363, 0]);
  const stripes = paint(0x7d3524, 0.867);
  for (const s of both) {
    disk(bundle, stripes, [0, 0, s * 0.422], 0.445, 0.114, [H, 0, 0], 0.445, 36);
    const loop = ring(bundle, m.brass, [0, 0.465, s * 0.42], 0.071, 0.011, [H, 0, 0]);
    loop.scale.x = 1.63;
  }
  tube(
    bundle,
    stripes,
    [
      [0.012, 0.413, -0.501],
      [0.011, 0.559, -0.314],
      [0.033, 0.614, 0],
      [0.011, 0.56, 0.314],
      [0.012, 0.411, 0.501]
    ],
    0.029
  );
  assemble(bundle, 'Canvas straps', false);
  events.tales.register(bundle);
  const fold = packCloth(balloon);
  const p = (...a) => rigPoint(balloon, ...a);
  function update(h, time) {
    const lower = smooth(-16.972, -7.41, h) - smooth(10.55, 18.79, h);
    const roll = smooth(-8.119, -1.06, h) - smooth(6.141, 10.81, h);
    const belt = smooth(-2.127, -0.63, h) - smooth(6.381, 7.77, h);
    fold(lower, roll);
    bundle.visible = belt > 0.005;
    bundle.scale.set(1.08 - 0.069 * belt, 0.792, belt);
    attendant.root.position.set(2.899, 0, -1.444);
    if (Math.abs(h) > 23.13) return;
    const arc = smooth(-21.7, -9.084, h) - smooth(9, 20.78, h);
    const kneel = smooth(-7.321, -3, h) - smooth(4.732, 8.514, h);
    attendant.root.position.set(2.899 - 4.383 * arc, 0, -1.444 - 1.46 * sin(PI * arc) + 0.84 * arc);
    attendant.root.rotation.y = -1.52 - 1.43 * sin(PI * arc);
    attendant.pose(time, {
      walk: sin(arc * PI),
      stride: arc * 34,
      lean: 0.476 * kneel,
      turn: 0.116,
      nod: 0.371 * kneel - 0.366 * (1 - arc),
      crouch: kneel,
      right: [0.078, 0.046, 0.591],
      left: [-0.147, 0.019, 0.551]
    });
  }
  function frame(shot, k, t, view) {
    if (shot === 'basket')
      return view(p(9.486 + 3.163 * k, 5.363 - 2.51 * k, 11.798), p(-0.621, 4.323 - 0.587 * k, 0), 42.877);
    if (shot === 'fold')
      return view(
        p(-10.34 + 2.291 * k, 4.827 - 0.451 * k, 8.864),
        p(-1.587, 6.42 - 5.597 * k, 0.015),
        53.233 - 12.31 * k
      );
    return view(p(-3.31 - 0.842 * k, 1.406 - 0.389 * k, 2.411), p(-2.283, 0.682 - 0.189 * k, -0.229), 37.32);
  }
  return { update, frame };
}

export function homeward(ctx) {
  const wash = morningWash(ctx),
    pack = balloonLanding(ctx);
  function update(time) {
    const n = Math.floor(time / DAY),
      t = time % DAY;
    const season = ctx.map.day(time) % 4;
    wash.update(season === 2, t, time);
    pack.update(season === 1 ? t - ctx.map.airStop(n) : -1000, time);
  }
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 11.5, time - at),
      t = time % DAY;
    const scene = shot === 'wash' || shot === 'toes' ? wash : pack;
    scene.frame(shot, k, t, view);
  }
  return { update, frame };
}
