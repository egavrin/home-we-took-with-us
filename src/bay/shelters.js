import { DoubleSide } from '../../vendor/three.module.min.js';
import { group, block, bar, disk, ring, oval, paint, assemble, V, HALF_PI as H } from '../camper/workshop.js';
import { curtain } from '../camper/cabin.js';
import { rigPoint } from './fleet.js';
import { DAY } from './map.js';
import { lantern } from './lantern.js';
import { person } from './figures.js';
import { smooth } from '../routes.js';

const both = [-1, 1];
const { sin, cos, PI } = Math;

function rafters(frame, m, width, depth, wall) {
  const pitch = 0.369;
  for (const s of both) {
    const roof = group(frame, [0, wall + width * Math.tan(pitch), 0], [0, 0, -s * pitch]);
    const length = width / Math.cos(pitch) + 0.431;
    block(roof, m.slate, [s * length * 0.5, 0.066, 0], [length, 0.131, 2 * depth + 0.87]);
    for (let i = 0; i < 10; i++)
      block(roof, m.iron, [s * length * 0.5, 0.131, i * depth * 0.2222 - depth], [length, 0.034, 0.064]);
    for (const z of both)
      block(roof, m.trim, [s * length * 0.5, 0, z * (depth + 0.449)], [length, 0.23, 0.05]);
    block(roof, m.bronze, [s * length, -0.08, 0], [0.113, 0.176, 2 * depth + 0.917]);
  }
  for (const z of [-depth, 0, depth]) {
    block(frame, m.oak, [0, wall, z], [2 * width, 0.234, 0.21]);
    for (const s of both) {
      block(frame, m.oak, [s * width, wall / 2, z], [0.237, wall + 0.076, 0.227]);
      bar(frame, m.pine, [s * width, wall - 0.835, z], [s * (width - 0.806), wall, z], 0.086, 0.092, 6);
      bar(frame, m.oak, [s * width, wall, z], [0, wall + width * Math.tan(pitch), z], 0.101, 0.108, 6);
      block(frame, m.iron, [s * width, 0.074, z], [0.29, 0.34, 0.264]);
    }
    block(frame, m.oak, [0, wall + width * 0.176, z], [0.129, width * 0.362, 0.192]);
  }
}

function lookout(g, m, at) {
  const window = group(g, at);
  block(window, m.trim, [0, 0, 0], [1.895, 1.312, 0.09]);
  block(window, m.lamp, [0, 0, 0.063], [1.734, 1.145, 0.021]);
  block(window, m.oak, [0, 0, 0.081], [1.753, 0.051, 0.035]);
  for (const s of both) block(window, m.oak, [s * 0.293, 0, 0.079], [0.055, 1.145, 0.041]);
  block(window, m.silvery, [0, -0.669, 0.065], [2.014, 0.102, 0.219]);
}

function moorings({ scene, map, crew, events, u, route }, m) {
  const path = map.paths.boat;
  const s = path.slip,
    pier = path.at(s),
    axis = path.at(s + 11.3).sub(path.at(s - 11.3));
  const root = group(scene, pier.toArray(), [0, Math.atan2(-axis.x, -axis.z), 0]);
  const boat = crew.subject.boat;
  const hull = group(root);
  rafters(hull, m, 4.173, 6.531, 5.706);
  for (const side of both) {
    for (let j = 0; j < 7; j++) {
      const z = 2.177 * (j - 3);
      for (const x of [2.841, 4.145]) {
        disk(hull, m.dark, [side * x, -1.519, z], 0.111, 5.338, null, 0.156, 9);
        disk(hull, m.iron, [side * x, 1.053, z], 0.129, 0.118);
      }
      if (j % 2) {
        ring(hull, m.charcoal, [side * 2.704, 0.462, z], 0.337, 0.098, [0, H, 0]);
        for (let l = 0; l < 5; l++)
          ring(hull, m.twine, [side * 2.841, 0.861 + l * 0.026, z], 0.123, 0.015, [H, 0, 0.087]);
      }
    }
    block(hull, m.dark, [side * 3.47, 0.653, 0], [1.701, 0.187, 13.448]);
    for (let j = 0; j < 49; j++)
      block(
        hull,
        j % 5 ? m.pine : m.deck,
        [side * 3.47, 0.772, (j - 24) * 0.274],
        [1.672, 0.092, 0.259],
        0.008
      );
    const wall = group(hull, [side * 4.143, 0, 0], [0, -side * H, 0]);
    for (const h of [1.124, 1.51, 4.997, 5.38]) block(wall, m.brick, [0, h, 0], [13.112, 0.374, 0.114]);
    for (const x of [-5.073, 0, 5.073]) {
      block(wall, m.brick, [x, 3.239, 0], [2.68, 3.111, 0.118]);
      lookout(wall, m, [x, 3.346, 0.094]);
      for (const s of both) block(wall, m.trim, [x + 1.329 * s, 3.241, 0], [0.121, 3.15, 0.161]);
    }
  }
  for (let i = 0; i < 3; i++) {
    const coil = group(hull, [3.49, 0.829, -1.128 - i * 1.233]);
    for (let j = 0; j < 12; j++)
      ring(
        coil,
        m.twine,
        [0.017 * sin(j), j * 0.032, 0.017 * cos(j)],
        0.301 + 0.039 * sin(3 * j),
        0.027,
        [H, 0.071 * cos(i), 0],
        28
      );
  }
  const drum = group(hull, [3.392, 1.226, 4.674]);
  disk(drum, m.paint, [0, 0, 0], 0.366, 0.826, null, 0.353, 21);
  for (const y of [-0.36, 0, 0.36]) ring(drum, m.iron, [0, y, 0], 0.372, 0.021, [H, 0, 0]);
  const lifebelt = group(hull, [3.919, 2.139, 0.249], [0, -H, 0]);
  ring(lifebelt, m.poppy, [0, 0, 0], 0.314, 0.097);
  for (let j = 0; j < 4; j++) {
    const a = H * j + 0.439;
    disk(lifebelt, m.ivory, [0.311 * sin(a), 0.311 * cos(a), 0], 0.103, 0.137, [0, 0, H - a]);
  }
  for (const z of both) bar(hull, m.iron, [3.894, 3.107, 3.462 + z * 0.297], [3.49, 2.719, 3.462], 0.025);
  assemble(hull, 'Covered boat slip');
  const lamp = lantern(root, m);
  lamp.root.position.set(3.49, 2.348, 3.462);
  lamp.root.scale.setScalar(1.34);
  lamp.root.rotation.y = -0.981;
  const rope = disk(root, m.twine, [0, 0, 0], 0.022, 1, null, 0.022, 10);
  rope.name = 'The mooring line';
  const loop = ring(root, m.twine, [2.833, 1.018, 2.164], 0.146, 0.025, [H, 0, 0.05], 25);
  const shore = person(root, {
    name: 'Boatkeeper',
    coat: 0x295664,
    trim: 0xfcc879,
    hat: 'wool',
    beard: true,
    scale: 0.951
  });
  const p = (...point) => rigPoint(root, ...point);
  const up = V(0, 1, 0);
  events.tales.register(root);
  function update(time) {
    const visiting = route.endless && map.day(time) % 4 === 3;
    const t = visiting ? time % DAY : -1;
    const glowing = smooth(242, 246.11, t) - smooth(276, 281, t);
    lamp.turn(0.211 * u.night.value + 0.855 * glowing);
    lamp.root.rotation.z = 0.074 * sin(time * 1.342);
    shore.root.userData.offDuty = t < 216 || t > 286;
    loop.visible = t > 238.43 && t < 270.54;
    rope.visible = t > 235.12 && t < 272.483;
    if (shore.root.userData.offDuty) return;
    const low =
      smooth(232.37, 235.33, t) -
      smooth(239.72, 242.651, t) +
      smooth(266, 269, t) -
      smooth(272.14, 275.29, t);
    const lampReach = smooth(242, 245.53, t) - smooth(246.322, 249, t);
    shore.root.position.set(3.31, 0.815, 2.71);
    shore.root.rotation.y = -2.393 + 1.75 * (smooth(240.68, 243.81, t) - smooth(248.84, 252, t));
    shore.pose(time, {
      turn: 0.143 * sin(0.98 * time),
      lean: 0.178 + 0.27 * low,
      nod: 0.091 + 0.344 * low - 0.698 * lampReach,
      crouch: low,
      left: [-0.266, 0.149, 0.27],
      right: [0.096, 0.088 + 0.834 * lampReach, 0.461 + 0.125 * low]
    });
    const bow = rigPoint(boat, 1.071, 1.03, 2.62);
    const hand = root.worldToLocal(shore.hands[1].getWorldPosition(V()));
    hand.lerp(loop.position, smooth(236.66, 238.78, t) - smooth(269.518, 271.43, t));
    root.worldToLocal(bow);
    rope.position.copy(hand).lerp(bow, 0.5);
    rope.scale.y = hand.distanceTo(bow);
    rope.quaternion.setFromUnitVectors(up, hand.sub(bow).normalize());
  }
  function frame(shot, k, view) {
    if (shot === 'slip')
      return view(
        p(-6.481 + 2.626 * k, 4.719 - 0.717 * k, 15.861),
        p(-1.026, 1.956, 1.974 + 1.482 * k),
        42.14
      );
    if (shot === 'line')
      return view(
        p(0.871 + 0.47 * k, 1.276 + 0.809 * k, 5.967 - 0.671 * k),
        p(2.567, 1.268 + 0.148 * k, 2.456),
        38.89
      );
    return view(
      p(1.406 - 0.596 * k, 1.346 + 0.426 * k, 4.933 + 0.571 * k),
      p(3.311 - 0.33 * k, 2.027 - 0.525 * k, 2.893),
      39.7 + 6.886 * k
    );
  }
  return { update, frame };
}

function workshop({ scene, port, maps, events, crew, u }, m) {
  const { at, yaw } = port.places.workshop;
  const shop = group(scene, at.toArray(), [0, yaw + PI, 0]);
  const shell = group(shop);
  rafters(shell, m, 3.637, 2.183, 3.446);
  for (let i = -1; i <= 1; i++)
    for (const side of both) disk(shell, m.dark, [i * 3.541, -2.669, side * 2.121], 0.164, 5.391);
  for (let i = 0; i < 18; i++) block(shell, m.deck, [0, -0.059, (i - 8.5) * 0.277], [7.32, 0.121, 0.266]);
  block(shell, m.paint, [0, 1.763, -2.17], [7.414, 3.638, 0.175]);
  for (const side of both) {
    block(shell, m.paint, [side * 3.621, 1.723, 0], [0.186, 3.55, 4.526]);
    block(shell, m.verdigris, [side * 2.913, 1.774, 2.173], [1.396, 3.547, 0.143]);
    block(shell, m.trim, [side * 2.21, 1.752, 2.219], [0.128, 3.421, 0.201]);
    for (let i = 0; i < 7; i++)
      block(shell, m.oak, [side * 2.942, 1.786, 0.017 + i * 0.291], [1.022, 0.052, 0.11]);
    lookout(shell, m, [side * 1.677, 1.723, -2.056]);
  }
  const wood = paint(0xefaa64, 0.62, 0, { map: maps.oak, bumpMap: maps.oak, bumpScale: 0.0018 });
  const ebony = paint(0x302728, 0.331, 0.714);
  const linen = paint(0xf9ead9, 0.932, 0, {
    map: maps.linen || maps.knit,
    normalMap: maps.fleece,
    side: DoubleSide
  });
  const counter = group(shell, [0.198, 0, 0.842]);
  block(counter, wood, [0, 0.818, 0], [3.08, 0.109, 0.793], 0.015);
  for (const x of [-1.23, 1.23])
    for (const z of [-0.288, 0.288]) block(counter, m.oak, [x, 0.42, z], [0.127, 0.82, 0.127]);
  for (const [x, y, z] of [
    [-0.942, 0.917, 0.061],
    [1.022, 0.934, 0.162],
    [1.231, 0.998, 0.172],
    [-0.87, 0.944, 0.15]
  ]) {
    block(counter, wood, [x, y, z], [0.442, 0.04, 0.196], 0.013, [0, 0.377 * x, 0]);
    disk(counter, m.brass, [x, y + 0.055, z], 0.036, 0.058);
  }
  block(shell, m.oak, [0, 2.339, -1.937], [1.618, 0.121, 0.282]);
  for (let j = -2; j <= 2; j++) {
    const h = 0.173 + 0.12 * cos(3 * j);
    const g = group(shell, [0.235 * j, 2.422, -1.852]);
    disk(g, j % 2 ? m.ochre : m.verdigris, [0, h * 0.5, 0], 0.084, h);
    disk(g, m.trim, [0, h, 0], 0.087, 0.026);
  }
  for (let k = 0; k < 8; k++)
    block(shell, wood, [2.512, 0.031 + k * 0.068, -0.6], [0.567, 0.061, 2.719], 0.007, [0, 0.09 * sin(k), 0]);
  // A second rack is still on the trestle. It uses the spacing and tubular
  // rails of the one fitted to the van.
  const rack = group(shell, [-2.625, 0, -0.264]);
  for (const s of both) {
    for (const z of [-1.261, 1.259])
      block(rack, m.silvery, [s * 0.499, 0.387, z], [0.08, 0.816, 0.084], 0.011, [0, 0, -0.289 * s]);
    for (const y of [0.838, 1.165]) bar(rack, ebony, [s * 0.713, y, -1.48], [s * 0.713, y, 1.48], 0.025);
    for (const z of [-1.444, -0.652, 0.464, 1.342])
      bar(rack, ebony, [s * 0.713, 0.838, z], [s * 0.713, 1.165, z], 0.019);
  }
  for (let j = -5; j <= 5; j++)
    bar(rack, ebony, [-0.718, 0.843, j * 0.287], [0.718, 0.843, j * 0.287], 0.022);
  for (const side of both) {
    const rail = group(shell, [side * 1.782, 0, -1.775]);
    bar(rail, m.brass, [-1.034, 2.47, 0], [1.034, 2.47, 0], 0.02);
    for (const s of both)
      curtain(
        rail,
        { linen, tan: wood, brass: m.brass, cream: m.ivory },
        s * 0.713,
        1.025,
        0,
        1.431,
        0.523,
        s
      );
  }
  for (const s of both) {
    bar(shell, ebony, [s * 1.373, 3.73, 0.666], [s * 1.373, 2.662, 0.666], 0.009);
    disk(shell, m.ochre, [s * 1.373, 2.671, 0.666], 0.08, 0.22, null, 0.235);
    oval(shell, m.lamp, [s * 1.373, 2.593, 0.666], [0.096, 0.146, 0.096]);
    oval(shell, m.glow, [s * 1.373, 2.554, 0.666], [0.532, 0.462, 0.532]);
  }
  assemble(shell, 'Roadside cabinetmaker');
  const shelf = group(shop, [0.085, 0.942, 0.866]);
  block(shelf, wood, [0, 0, 0], [1.593, 0.066, 0.358], 0.025);
  bar(shelf, m.brass, [-0.736, 0.144, 0.139], [0.736, 0.144, 0.139], 0.012);
  for (const x of [-0.736, 0.736]) bar(shelf, m.brass, [x, 0.02, 0.139], [x, 0.147, 0.139], 0.012);
  assemble(shelf, 'New oak shelf', false);
  const chamois = oval(shop, linen, [0, 0, 0], [0.12, 0.071, 0.112]);
  const owner = person(shop, {
    name: 'Cabinetmaker',
    coat: 0x20515a,
    hat: 'bow',
    apron: true,
    trim: 0xe6972f,
    braid: true,
    hair: 0xaa662a
  });
  owner.root.position.set(0.103, 0, 0.354);
  const p = (...q) => rigPoint(shop, ...q);
  events.tales.register(shop);
  const car = crew.subject.camper,
    here = p(-2.37, 0, 6.011);
  function update(time) {
    const wave = 1 - smooth(5.42, 12.79, car.position.distanceTo(here));
    const off = u.night.value > 0.78 && wave < 0.038;
    owner.root.userData.offDuty = off;
    chamois.visible = !off;
    if (off) return;
    const buff = sin(3.18 * time),
      glance = 0.486 + 0.467 * sin(time * 0.847);
    owner.root.position.x = 0.074 + 0.15 * sin(0.611 * time);
    owner.pose(time, {
      lean: 0.32 - 0.241 * wave,
      turn: -0.212 - wave * 0.359,
      nod: 0.621 - 0.543 * wave,
      wave: wave * glance,
      left: [-0.259 + 0.218 * buff, 0.252, 0.433 + 0.062 * buff],
      right: [0.319, 0.246, 0.388]
    });
    chamois.position.copy(shop.worldToLocal(owner.hands[0].getWorldPosition(V())));
    chamois.position.y -= 0.036;
  }
  function frame(shot, k, view) {
    if (shot === 'workbench')
      return view(p(2.348 - 2.767 * k, 1.425 + 0.281 * k, 2.131), p(-0.229, 1.216, 0.513), 43.52);
    return view(p(1.317 - 0.534 * k, 1.7 + 0.224 * k, -1.19), p(-1.297 - 0.321 * k, 1.376, 3.178), 53.631);
  }
  return { update, frame };
}

export function shelters(context) {
  const m = context.port.materials;
  const boats = moorings(context, m),
    shop = workshop(context, m);
  function update(time) {
    boats.update(time);
    shop.update(time);
  }
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 10.631, time - at);
    const scene = shot === 'workbench' || shot === 'shutters' ? shop : boats;
    scene.frame(shot, k, view);
  }
  return { update, frame };
}
