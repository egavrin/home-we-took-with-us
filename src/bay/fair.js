import {
  group,
  block,
  bar,
  disk,
  ring,
  oval,
  paint,
  tube,
  star,
  assemble,
  surface,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { PointLight } from '../../vendor/three.module.min.js';
import { lampGlow } from '../world/coast.js';
import { DAY, POST_CAR } from './map.js';
import { flatbed } from './post.js';
import { person } from './figures.js';
import { smooth, ramp } from '../routes.js';
const { sin, cos, PI } = Math;
const both = [-1, 1];

// The little roan with the brass star rides on the railway before anyone rides on him.
function pony(root, m, coat, mane) {
  const g = group(root);
  oval(g, coat, [-0.021, 0.705, 0], [0.537, 0.231, 0.197], null, 18);
  oval(g, coat, [-0.331, 0.714, 0], [0.249, 0.217, 0.183], null, 15);
  oval(g, coat, [0.268, 0.938, 0], [0.183, 0.383, 0.161], [0, 0, -0.377], 15);
  oval(g, coat, [0.481, 1.176, 0], [0.241, 0.178, 0.133], [0, 0, -0.355], 16);
  oval(g, coat, [0.638, 1.094, 0], [0.126, 0.114, 0.122], [0, 0, -0.334], 13);
  for (const s of both) {
    oval(g, mane, [0.368, 1.361, 0.065 * s], [0.049, 0.101, 0.027], [0.218 * s, 0, 0.187], 9);
    oval(g, m.dark, [0.501, 1.204, 0.129 * s], [0.026, 0.03, 0.013], null, 9);
    oval(g, m.cream, [0.508, 1.216, 0.143 * s], [0.007, 0.008, 0.004], null, 6);
    oval(g, m.leather, [0.711, 1.117, 0.087 * s], [0.019, 0.011, 0.014], null, 7);
    tube(
      g,
      m.teal,
      [
        [0.384, 1.297, 0.03 * s],
        [0.415, 1.149, 0.148 * s],
        [0.566, 1.027, 0.109 * s],
        [0.609, 0.973, 0.024 * s]
      ],
      0.016
    );
    ring(g, m.brass, [0.588, 1.03, 0.133 * s], 0.042, 0.009, null, 13);
    tube(
      g,
      m.leather,
      [
        [0.588, 1.034, 0.137 * s],
        [0.366, 0.969, 0.176 * s],
        [0.134, 0.932, 0.177 * s],
        [0.019, 0.909, 0.087 * s]
      ],
      0.009
    );
    for (const f of both) {
      const hip = [f * 0.311, 0.723, 0.105 * s];
      const knee = [f * 0.369 + 0.113 * s, 0.354 + 0.086 * s, 0.119 * s];
      const toe = [f * 0.467 + 0.199 * s, 0.098 + 0.104 * (s + 1), 0.115 * s];
      oval(g, coat, [f * 0.327, 0.615, 0.101 * s], [0.119, 0.174, 0.095], [0, 0, 0.215 * s], 12);
      bar(g, coat, hip, knee, 0.088, 0.054);
      oval(g, coat, knee, [0.064, 0.068, 0.061], null, 9);
      bar(g, coat, knee, toe, 0.055, 0.036);
      bar(g, m.cream, toe, [toe[0] - 0.023 * s, toe[1] + 0.093, toe[2]], 0.045, 0.043);
      disk(g, m.dark, toe, 0.047, 0.085, [0, 0, 0.196 * s], 0.067, 10);
    }
    oval(g, m.teal, [-0.069, 0.779, 0.169 * s], [0.231, 0.168, 0.034], null, 13);
    star(g, m.brass, [-0.067, 0.784, 0.204 * s], 0.081, 0.018);
  }
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    tube(
      g,
      mane,
      [
        [-0.468, 0.828, 0.029 * sin(a)],
        [-0.62, 0.765 + 0.046 * cos(a), 0.067 * sin(a)],
        [-0.703, 0.568 + 0.069 * cos(a), 0.079 * sin(a)],
        [-0.831, 0.46 + 0.072 * cos(a), 0.031 + 0.057 * sin(a)]
      ],
      0.039,
      false,
      10,
      6
    );
    oval(g, mane, [0.146 + 0.027 * i, 0.918 + 0.058 * i, 0], [0.103, 0.082, 0.107], [0, 0, -0.46], 10);
  }
  oval(g, m.leather, [-0.086, 0.932, 0], [0.202, 0.051, 0.172], null, 12);
  return assemble(g, 'Carved pony', false);
}

function airship(root, m) {
  const g = group(root);
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10;
    surface(g, j % 2 ? m.shade : m.fabric, 5, 12, (u, v) => {
      const theta = a + (TAU * u) / 10,
        p = (v - 0.5) * PI;
      const r = 0.289 * cos(p) * (1 + 0.047 * sin(PI * u));
      return [0.694 * sin(p), 0.899 + r * cos(theta), r * sin(theta)];
    });
  }
  for (const s of both) {
    oval(g, m.teal, [-0.512, 1.032, 0.174 * s], [0.201, 0.036, 0.16], [s * 0.531, -s * 0.275, 0], 12);
    for (const x of [-0.171, 0.171]) bar(g, m.brass, [x, 0.42, 0.133 * s], [x, 0.699, 0.201 * s], 0.012);
  }
  oval(g, m.teal, [-0.541, 1.121, 0], [0.179, 0.197, 0.028], null, 12);
  block(g, m.brown, [0, 0.352, 0], [0.491, 0.197, 0.339], 0.059);
  for (const x of [-0.126, 0, 0.126])
    for (const s of both) disk(g, m.bulb, [x, 0.361, 0.17 * s], 0.033, 0.013, [H, 0, 0], 0.033, 10);
  return assemble(g, 'Airship gondola', false);
}

function tent(parent, m, bulbs, glow) {
  const g = group(parent);
  const count = 18;
  for (let j = 0; j < count; j++) {
    const a = (TAU * j) / count;
    const c = j % 2 ? m.shade : m.fabric;
    surface(g, c, 6, 9, (u, v) => {
      const theta = a + (TAU * u) / count,
        r = 0.072 + v * 2.636;
      return [
        r * sin(theta),
        1.091 * (1 - v) - 0.193 * sin(PI * v) - 0.054 * sin(PI * u) * v,
        r * cos(theta),
        u,
        3 * v
      ];
    });
    surface(g, c, 9, 2, (u, v) => {
      const t = a + (TAU * u) / count,
        r = 2.69 + 0.018 * sin(u * PI);
      return [r * sin(t), -0.032 - v * (0.241 + 0.187 * sin(PI * u)), r * cos(t)];
    });
    const panel = group(g, [0, 0, 0], [0, a, 0]);
    bar(panel, m.brass, [0, 1.084, 0], [0, -0.01, 2.695], 0.027);
    disk(panel, m.brass, [0, -0.105, 2.683], 0.028, 0.268, null, 0.024, 8);
    oval(panel, bulbs, [0, -0.248, 2.683], [0.061, 0.072, 0.062], null, 9);
    oval(panel, glow, [0, -0.249, 2.685], [0.212, 0.213, 0.212], null, 10);
    const crest = group(g, null, [0, a + PI / count, 0]);
    star(crest, m.brass, [0, -0.204, 2.724], 0.106, 0.013);
    for (const x of [-0.214, 0.214]) oval(crest, bulbs, [x, -0.185, 2.717], [0.042, 0.045, 0.045], null, 8);
  }
  ring(g, m.brass, [0, -0.031, 0], 2.698, 0.031, [H, 0, 0], 72);
  for (const [h, r] of [
    [1.093, 0.218],
    [1.198, 0.148],
    [1.276, 0.082]
  ])
    disk(g, m.brass, [0, h, 0], r, 0.084);
  oval(g, bulbs, [0, 1.389, 0], [0.118, 0.136, 0.118], null, 12);
  bar(g, m.teal, [0, 1.454, 0], [0, 2.038, 0], 0.024);
  surface(g, m.shade, 12, 4, (u, v) => [
    u * 0.891,
    1.694 + 0.303 * v + 0.033 * sin(6.281 * u) - 0.206 * (1 - v) * u,
    0.075 * sin(8 * u)
  ]);
  assemble(g, 'Festival stripes', false);
  g.children.find((o) => o.material === bulbs).name = 'Carousel lamps';
  return g;
}

function siding(root, m, metal) {
  const oak = group(root);
  block(oak, m.leather, [18, -0.266, 2.141], [12.109, 0.452, 10.03]);
  for (let j = 0; j < 36; j++)
    block(oak, m.brown, [12.169 + j * 0.333, -0.026, 2.139], [0.323, 0.051, 10.04]);
  for (const s of both) {
    bar(oak, metal, [-4.718, 0.041, s * 1.169], [23.782, 0.041, s * 1.169], 0.027);
    for (let i = 0; i < 33; i++)
      block(oak, m.dark, [-4.327 + i * 0.864, 0.037, s * 1.169], [0.083, 0.037, 0.239]);
  }
  for (const x of [12.13, 23.845]) {
    for (const z of [-2.749, 7.043]) {
      disk(oak, m.brown, [x, 0.511, z], 0.086, 1.069);
      disk(oak, m.brass, [x, 1.053, z], 0.133, 0.096, null, 0.07);
    }
  }
  assemble(oak, 'Orchard siding');
}

// The four days share one shipment, carried out on the same flatbed next spring.
export function fair({ events, crew, map, port }, apples) {
  const { stage, coach, baker, blind, m } = apples;
  const site = group(stage);
  siding(site, m, port.materials.iron);
  const square = group(site, [18.56, 0.017, 4.264]);
  const stand = group(square),
    hub = group(square);
  hub.name = 'Roundabout';
  const bulb = paint(0xffedb5, 0.381, 0, { emissive: 0xffae46 });
  const brightness = { value: 0 };
  const cloth = tent(hub, m, bulb, lampGlow(brightness));
  const lamp = new PointLight(0xffab50, 0, 6.3, 1.63);
  square.add(lamp);
  const winch = group(square, [-2.372, 0, -1.061]);
  for (const z of both) {
    bar(winch, m.teal, [0, 0, 0.133 * z], [0, 1.174, 0.133 * z], 0.034);
    disk(winch, m.brass, [0, 1.119, 0.135 * z], 0.169, 0.024, [H, 0, 0]);
  }
  disk(winch, m.leather, [0, 1.119, 0], 0.118, 0.244, [H, 0, 0]);
  assemble(winch, 'Canvas winch', false);
  const crank = group(winch, [0, 1.119, 0.178]);
  bar(crank, m.brass, [0, 0, 0], [0, 0.143, 0], 0.019);
  bar(crank, m.brown, [0, 0.143, 0], [0, 0.143, 0.121], 0.029);
  const hoist = bar(winch, port.materials.twine, [0, 0, 0], [0, 1, 0], 0.014);
  const upAxis = V(0, 1, 0),
    basePoint = V(0, 1.204, 0);
  const string = V();
  const chassis = group(stand);
  disk(chassis, m.teal, [0, 0.138, 0], 2.487, 0.283, null, 2.477, 54);
  disk(chassis, m.brown, [0, 0.297, 0], 2.451, 0.045, null, 2.456, 54);
  for (const h of [0.052, 0.23, 0.337]) ring(chassis, m.brass, [0, h, 0], 2.472, 0.024, [H, 0, 0], 58);
  for (let i = 0; i < 36; i++) {
    const a = (TAU * i) / 36;
    oval(chassis, bulb, [2.493 * sin(a), 0.166, 2.493 * cos(a)], [0.034, 0.041, 0.034], null, 7);
  }
  assemble(chassis, 'Painted dais', false);
  const mast = group(hub);
  disk(mast, m.teal, [0, 1.387, 0], 0.483, 2.804, null, 0.534, 25);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    const piece = group(mast, null, [0, a, 0]);
    bar(piece, m.brass, [0, 0.281, 0.511], [0, 2.967, 0.499], 0.019);
    for (let j = 0; j < 4; j++)
      oval(piece, bulb, [0, 0.679 + j * 0.571, 0.529], [0.036, 0.041, 0.041], null, 7);
  }
  for (let i = 0; i < 6; i++)
    bar(
      mast,
      m.brass,
      [1.678 * sin((i * TAU) / 6), 0.313, 1.678 * cos((i * TAU) / 6)],
      [1.678 * sin((i * TAU) / 6), 3.217, 1.678 * cos((i * TAU) / 6)],
      0.024
    );
  assemble(mast, 'Carousel poles', false);
  const deck = group(site);
  flatbed(deck, port.materials);
  assemble(deck, 'Fair wagon', false);
  const roller = group(site);
  block(roller, m.teal, [0, 0.178, 0], [1.897, 0.112, 0.716], 0.032);
  for (const s of both)
    for (const x of [-0.72, 0.72]) {
      disk(roller, m.dark, [x, 0.093, 0.341 * s], 0.099, 0.051, [H, 0, 0], 0.1, 13);
      disk(roller, m.brass, [x, 0.093, 0.376 * s], 0.044, 0.027, [H, 0, 0], 0.043, 9);
    }
  assemble(roller, 'Pony trolley', false);
  const pack = group(deck, [0.326, 1.274, 0.621]);
  for (let j = 0; j < 6; j++) {
    disk(pack, j % 2 ? m.shade : m.fabric, [-1.314 + 0.513 * j, 0, 0], 0.349, 0.519, [0, 0, H]);
    if (j % 2) disk(pack, m.leather, [-1.563 + 0.511 * j, 0, 0], 0.358, 0.06, [0, 0, H]);
  }
  assemble(pack, 'Striped tent roll', false);
  const horses = [];
  for (let j = 0; j < 6; j++) {
    const post = group(hub, null, [0, (j * TAU) / 6, 0]);
    const perch = group(post, [0, 0, 1.678]);
    const animal =
      j % 2
        ? airship(perch, m)
        : pony(j ? perch : site, m, j === 4 ? m.saffron : m.cream, j === 2 ? m.leather : m.saffron);
    if (!j) animal.name = 'The carved pony';
    horses.push({ perch, animal });
  }
  const attendant = person(site, {
    name: 'Fairground carpenter',
    hat: 'guard',
    coat: 0x9a3e23,
    trim: 0xf9cb72,
    hair: 0x553320,
    beard: true
  });
  const kid = person(horses[0].perch, {
    name: 'First rider',
    child: true,
    hat: 'wool',
    coat: 0x237981,
    trim: 0xffc364,
    seated: true,
    scale: 0.694
  });
  kid.root.position.set(-0.158, 0.419, 0);
  kid.root.rotation.y = H;
  const adult = person(square, {
    name: 'Watching the horses',
    hat: 'wool',
    coat: 0x35587d,
    hair: 0x512d25,
    trim: 0xed843c,
    braid: true
  });
  adult.root.position.set(-2.893, 0, 1.738);
  adult.root.rotation.y = 2.076;
  events.tales.register(site);
  const lead = horses[0],
    rail = map.paths.train;
  const { train } = crew.subject;
  const aim = (...xyz) => square.localToWorld(V(...xyz));
  function update(time) {
    const t = time % DAY;
    const day = map.day(time),
      season = day % 4;
    const visiting = map.sightings(time).fair;
    // The tea coach serves the fair for one winter, then rolls back to its orchard.
    const rolls = visiting && (season === 2 || season === 3);
    const offset = rolls ? (season === 2 ? smooth(15, 41, t) : 1 - smooth(15, 41, t)) : 0;
    coach.position.x = 18.56 * offset;
    if (rolls && offset > 0.0001) {
      baker.root.userData.offDuty = false;
      baker.root.position.x = coach.position.x + 0.387;
      baker.pose(time, {
        turn: -0.536,
        lean: 0.058,
        nod: 0.074,
        left: [-0.329, 0.099, 0.32],
        right: [0.197, 0.168, 0.31],
        wave: 0.41 + 0.39 * cos(0.73 * time)
      });
      blind.rotation.x = 1.27 - 0.432 * smooth(0.86, 1, offset);
    } else baker.root.position.x = 0.387;
    const active = visiting && (season === 0 ? t > 269 : season === 3 ? t < 443 : true);
    deck.visible = active;
    lead.animal.visible = active;
    hub.visible = stand.visible = active && (season === 0 ? t > 453 : season === 3 ? t < 353 : true);
    adult.root.userData.offDuty = attendant.root.userData.offDuty = kid.root.userData.offDuty = true;
    roller.visible = winch.visible = false;
    const open = active && season === 2 ? smooth(158, 174, t) - smooth(325, 338, t) : 0;
    lamp.intensity = 10.643 * open;
    if (!active) return;
    const station = train.userData.meters - POST_CAR - 4.873;
    const world = rail.at(station);
    const ahead = rail
      .at(station + 1.93)
      .sub(rail.at(station - 1.93))
      .normalize();
    deck.position.copy(stage.worldToLocal(world));
    deck.rotation.set(0, Math.atan2(-ahead.z, ahead.x) - stage.rotation.y, Math.asin(ahead.y), 'YXZ');
    const off = season === 0 ? smooth(399.36, 406.41, t) : season === 3 ? 1 - smooth(399.36, 406.41, t) : 1;
    const cart = season === 0 ? smooth(407, 444, t) : season === 3 ? 1 - smooth(356, 397, t) : 1;
    const up =
      season === 1 ? smooth(10.731, 23.41, t) : season === 2 ? 1 : season === 3 ? 1 - smooth(325, 340, t) : 0;
    const loaded =
      season === 1
        ? smooth(41.614, 59.238, t)
        : season === 2
          ? 1
          : season === 3
            ? 1 - smooth(302.16, 320.11, t)
            : 0;
    const turn = season === 2 ? ((TAU * 4) / 159) * 16 * (ramp((t - 160) / 16) - ramp((t - 319) / 16)) : 0;
    const ride = season === 2 && t > 147 && t < 352;
    const setting = season === 1 && t < 82;
    const mending = season === 3 && t > 292 && t < 357;
    const base = V(-0.162, 0.934, -0.454).applyQuaternion(deck.quaternion).add(deck.position);
    pack.visible = off < 0.98;
    roller.position.copy(base).lerp(V(-3.523, 0.023, 5.752), off);
    roller.position.x += 18.446 * cart;
    roller.position.y += 1.476 * sin(PI * off);
    roller.rotation.y = deck.rotation.y * (1 - off);
    roller.visible = loaded < 0.997;
    stand.scale.setScalar(season === 0 ? smooth(453, 481, t) : season === 3 ? 1 - smooth(344, 353, t) : 1);
    mast.scale.y = 0.141 + 0.914 * up;
    cloth.position.y = 0.479 + 2.848 * up;
    cloth.scale.set(0.241 + 0.759 * up, 0.362 + 0.638 * up, 0.241 + 0.759 * up);
    bulb.emissiveIntensity = 0.08 + 2.372 * open;
    brightness.value = 0.263 * open;
    winch.visible = setting || mending;
    if (winch.visible) {
      crank.rotation.z = -TAU * 4 * up;
      string.set(2.372 - 1.189 * up, cloth.position.y + 0.306, 1.061 - 0.511 * up);
      hoist.position.copy(basePoint).lerp(string, 0.5);
      hoist.scale.y = string.distanceTo(basePoint);
      hoist.quaternion.setFromUnitVectors(upAxis, string.sub(basePoint).normalize());
    }
    hub.rotation.y = turn;
    lamp.position.set(0, 2.736, 0.171).applyQuaternion(hub.quaternion);
    for (const [i, { perch, animal }] of horses.entries()) {
      const lift = 0.472 + 0.146 * open * (0.81 + sin(turn * 3 + i * PI));
      perch.position.y = lift;
      if (i) animal.scale.setScalar(smooth(0.031 * i, 0.662 + i * 0.051, loaded));
    }
    const p = lead.animal.position.copy(roller.position);
    p.y += 0.212;
    p.lerp(stage.worldToLocal(lead.perch.getWorldPosition(V())), loaded);
    p.y += 0.572 * sin(PI * loaded);
    lead.animal.rotation.set(0, roller.rotation.y * (1 - loaded) + turn, 0, 'YXZ');
    const driver = attendant.root;
    driver.userData.offDuty = !(setting || ride || mending || (off > 0.001 && cart < 1));
    if (ride) {
      driver.position.set(21.83, 0.012, 6.237);
      driver.rotation.y = -2.064;
      attendant.pose(time, { wave: 0.29 + 0.29 * sin(time * 0.818), turn: 0.361 * sin(turn) });
      adult.root.userData.offDuty = kid.root.userData.offDuty = false;
      adult.pose(time, {
        wave: 0.437 + 0.393 * sin(time * 0.592),
        turn: 0.482 * sin(turn + 0.679),
        nod: -0.094 - 0.064 * cos(turn)
      });
      kid.pose(time, {
        wave: smooth(0.11, 0.84, sin(2.121 + turn)),
        lean: 0.078,
        left: [-0.079, 0.277, 0.228],
        right: [0.079, 0.277, 0.228],
        turn: 0.572 * cos(turn),
        nod: 0.031
      });
    } else if (!driver.userData.offDuty) {
      const push = cart < 1;
      driver.position.set(push ? roller.position.x - 1.257 : 15.774, 0.015, push ? 5.735 : 3.697);
      driver.rotation.y = push ? H : 2.349;
      const step = ((cart * 18.446) / 0.983) * TAU;
      attendant.pose(time, {
        walk: push ? smooth(0, 0.041, cart) * (1 - smooth(0.958, 1, cart)) : 0,
        period: 0.983,
        stride: step,
        nod: push ? 0.176 : -0.343 * up,
        lean: 0.084,
        left: [-0.173, 0.198, 0.463],
        right: push
          ? [0.181, 0.121, 0.378]
          : [0.104 + 0.128 * sin(crank.rotation.z), 0.246 + 0.132 * cos(crank.rotation.z), 0.421]
      });
    }
  }
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 13, time - at);
    switch (shot) {
      case 'freight':
        return view(
          deck.localToWorld(V(-3.68 + 1.024 * k, 2.161 + 0.384 * k, -2.786)),
          deck.localToWorld(V(0.494, 1.571, -0.338)),
          40.7
        );
      case 'bigTop':
        return view(
          aim(-7.594 + 1.013 * k, 2.516 + 1.222 * k, 3.862),
          aim(-0.411, 1.292 + 1.143 * k, 0.012),
          44.12
        );
      case 'buffetCar':
        return view(
          coach.localToWorld(V(-6.46 - 0.693 * k, 1.284 + 0.641 * k, 2.292)),
          coach.localToWorld(V(0.498, 1.336, 1.259)),
          39.246
        );
      case 'litUp':
        return view(aim(6.176 - 0.268 * k, 2.113 + 0.611 * k, 3.477 - 0.82 * k), aim(0, 2.319, 0), 46.7);
      case 'ponies': {
        const p = lead.perch;
        return view(
          p.localToWorld(V(0.832 - 0.674 * k, 0.864, 1.674)),
          p.localToWorld(V(0.036, 1.119, 0)),
          49.94
        );
      }
    }
  }
  return { stage: square, update, frame };
}
