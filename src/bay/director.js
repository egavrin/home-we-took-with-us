import { DAY, breathing, gardenTime, letterTime, pierFlyby } from './map.js';
import { Vector3 } from '../../vendor/three.module.min.js';
import { smooth, randomStream, CABIN_FADE } from '../routes.js';
const v = (x, y, z) => new Vector3(x, y, z);

const seat = {
  camper: [[0.053, 1.726, -0.875], [0.159, 1.61, -2.16], 52.5],
  train: [[0.21, 2.266, -1.47], [1.43, 2.269, -2.035], 55.4],
  boat: [[0.108, 1.763, -0.232], [0.183, 1.656, -2.097], 58.61],
  plane: [[0.292, 2.949, -0.739], [0.336, 2.813, -3.661], 61.71],
  balloon: [[0.112, 1.674, 0.071], [0.516, 0.817, -3.112], 60.4],
  dive: [[0, 0.097, -0.421], [0.027, -0.224, -3.271], 70.6]
};
const views = ['auto', 'seat', 'follow', 'front', 'room', 'wide'];
const stage = {
  // Typical length in the frame, eye level and the amount of lead.
  camper: [9, 1.21, 0],
  train: [21, 1.98, -3.86],
  boat: [12, 1.41, 0],
  plane: [17, 2.035, 0],
  balloon: [36, 11.86, 0],
  dive: [6, 0, 0]
};
const scores = {
  emerald: [
    'front',
    'seat',
    'mill',
    'follow',
    'village',
    'seat',
    'riverbank',
    'high',
    'front',
    'seat',
    'tower',
    'arrival',
    'room'
  ],
  aurora: [
    'front',
    'seat',
    'follow',
    'ridge',
    'arches',
    'side',
    'seat',
    'high',
    'front',
    'polar',
    'seat',
    'arrival',
    'room'
  ],
  plane: [
    'front',
    'seat',
    'low',
    'follow',
    'side',
    'falls',
    'wing',
    'cascade',
    'bank',
    'wing',
    'side',
    'landing',
    'room'
  ],
  balloon: [
    'basket',
    'seat',
    'village',
    'millCrossing',
    'side',
    'balloonBridge',
    'seat',
    'high',
    'beacon',
    'seat',
    'front',
    'basket',
    'room'
  ],
  dive: [
    'front',
    'seat',
    'reef',
    'rays',
    'follow',
    'shoal',
    'seat',
    'whale',
    'flukes',
    'side',
    'jellies',
    'front',
    'room'
  ]
};
const edits = [0, 10.5, 23, 35.5, 47, 59, 71, 82, 96, 109, 122, 137, CABIN_FADE];
const flightEdits = [0, 8.1, 16, 30, 44, 58.4, 71, 82, 96, 109, 122, 137, CABIN_FADE];

// The delivery always happens. Later days leave whole chapters to the other cameras.
const programme = [
  ['bridge', 'flock', 'mail', 'lights', 'kite', 'station'],
  ['flock', 'station'],
  ['bridge', 'lights'],
  ['bridge', 'mail', 'kite', 'station']
];
/** @type {Array<[number, string?, string?, string?]>} Start, nearest seat, shot, chapter. */
const timetable = [
  [0, 'boat', 'meeting'],
  [10.26, 'train', 'winch', 'bridge'],
  [18.47, 'train', 'descent', 'bridge'],
  [24.77, 'boat', 'catch', 'bridge'],
  [35],
  [44.62, 'camper', 'gate', 'flock'],
  [53.74, 'camper', 'find', 'flock'],
  [64.36, 'camper', 'flock', 'flock'],
  [75.4],
  [84.16, 'plane', 'arrival', 'mail'],
  [95.61, 'boat', 'pickup', 'mail'],
  [102.75, 'plane', 'courier', 'mail'],
  [115.21, 'boat', 'farewell', 'mail'],
  [122.62, 'plane', 'takeoff', 'mail'],
  [135.73, 'plane', 'drop', 'mail'],
  [142.26, 'plane', 'silk', 'mail'],
  [151.62, 'camper', 'landingPost', 'mail'],
  [159.39, 'camper', 'gift', 'mail'],
  [171.5, 'boat', 'keeper', 'lights'],
  [182.1, 'boat', 'kitten', 'lights'],
  [191.64, 'boat', 'paper', 'lights'],
  [204.267],
  [218],
  [231],
  [243.8, 'camper', 'porch', 'flock'],
  [255.3],
  [266.5, 'boat', 'shore', 'lights'],
  [278.86, 'boat', 'line', 'lights'],
  [291.4, 'boat', 'star', 'lights'],
  [304.63],
  [315.33],
  [327.7],
  [339.8, 'camper', 'ribbon', 'kite'],
  [350.4, 'camper', 'run', 'kite'],
  [361.5, 'balloon', 'kite', 'kite'],
  [374, 'plane', 'soar', 'kite'],
  [387.21, 'train', 'salute', 'kite'],
  [395.47, 'train', 'station', 'station'],
  [403.14, 'train', 'outbound', 'station'],
  [410.3],
  [423],
  [434.8],
  [446.2],
  [458.6],
  [472.3]
];

function runningOrder(map, n) {
  const chapters = programme[n % programme.length],
    start = n * DAY;
  /** @type {Array<[number, string?, string?]>} */
  const slots = timetable.map(([at, id, shot, scene]) =>
    scene && !chapters.includes(scene) ? [at] : [at, id, shot]
  );
  // The aerostat and camper keep their own timetables. Wait for a real encounter.
  if (chapters.includes('lights') && pierFlyby(map, start)) {
    const i = slots.findIndex(([at]) => at === 304.63);
    slots[i] = [304.63, 'balloon', 'signal'];
    slots[i + 1] = [315.33, 'balloon', 'answer'];
  }
  let garden = false,
    letter = false;
  for (let i = slots.length - 2; i > 0; i--) {
    if (slots[i][1]) continue;
    const at = slots[i][0];
    const dt = gardenTime(map.paths, start + at + 6.8);
    if (
      !garden &&
      i > 1 &&
      !slots[i - 1][1] &&
      Math.abs(dt) < 4.5 &&
      at - dt - slots[i - 2][0] > 20 &&
      slots[i + 1][0] - at + dt > 9.6
    ) {
      slots[i - 1] = [at - 11.4 - dt, 'camper', 'garden'];
      slots[i] = [at - dt, 'camper', 'passage'];
      garden = true;
    } else if (map.actor('balloon', start + at + 6, 'world').point.y < 13.46)
      slots[i] = [at, 'balloon', 'windsock'];
    else if (!letter) {
      const offset = at - letterTime(map.paths, start + at + 6.634);
      if (
        Math.abs(at - offset) < 4.03 &&
        offset - slots[i - 1][0] > 8.74 &&
        slots[i + 1][0] - offset > 8.74
      ) {
        slots[i] = [offset, 'camper', 'letters'];
        letter = true;
      }
    }
  }
  if (n % programme.length === 0) slots[slots.length - 1] = [472.3, 'train', 'homeward'];
  return slots;
}

function liveSequence(map, seed) {
  const span = DAY;
  let page = -1,
    takes = [];
  function generate(n, prior) {
    const r = randomStream(seed + Math.imul(n, 0x9e3779b1));
    const list = [];
    const order = runningOrder(map, n);
    for (const [i, [offset, actor, shot]] of order.entries()) {
      let at = n * span + offset;
      if (!actor) {
        // Leave the full shot between two dissolves, even when both free views drift inward.
        const next = n * span + (order[i + 1]?.[0] ?? span);
        at = Math.max(list[i - 1].at + 6.3, Math.min(next - 6.3, at + r() * 2.9 - 1.45));
      }
      if (actor) {
        const meeting = shot === 'meeting';
        list.push({
          at,
          id: actor,
          shot,
          story: !meeting,
          partner: meeting ? 'train' : null,
          side: r() > 0.5 ? 1 : -1,
          angle: Math.floor(r() * 3)
        });
        continue;
      }
      const positions = {};
      for (const name in stage) positions[name] = map.actor(name, at + 6, 'world').point;
      const { train, camper, boat, balloon, plane } = positions;
      const candidates = [];
      const offer = (id, shot, score, partner) =>
        candidates.push({ id, shot, score: score + r() * 0.42, partner });
      const near = (p, x, z, range) => Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / range);
      const hour = Math.cos((at + 6) * 0.01291 + 0.41),
        sunset = hour < 0.03;
      const spanOfBridge = near(train, 0, -124, 205);
      if (i === 4) offer('camper', r() < 0.65 ? 'follow' : 'front', 3.51);
      if (breathing(at + 6.85) > 0.68) offer('boat', 'breath', 4.271);
      else if (breathing(at + 18.92) > 0.805) offer('dive', 'whale', 3.852);
      if (hour < -0.54 && Math.abs(Math.sin(((at + 5.73 - 212) * Math.PI) / 38)) < 0.362)
        offer('train', 'starlight', 2.93);
      if (i % 3 === 1 || r() < 0.21) {
        const events = sunset
          ? ['lanterns', 'lanterns', 'beaconSweep', 'gulls', 'beaconSweep']
          : ['regatta', 'gulls', 'cascade', 'gulls', 'regatta'];
        const theme = events[Math.floor(r() * events.length)];
        offer(
          {
            regatta: 'boat',
            gulls: 'balloon',
            lanterns: 'camper',
            beaconSweep: 'boat',
            starlight: 'train',
            cascade: 'plane'
          }[theme],
          theme,
          1.896
        );
      }
      if (i % 5 === 4) {
        const seats = ['boat', 'camper', 'balloon', 'train', 'plane'];
        offer(seats[Math.floor(r() * seats.length)], 'seat', 2.043);
      }
      if (spanOfBridge > 0.09) offer('train', 'arches', 0.88 + 0.67 * spanOfBridge);
      if (Math.abs(boat.z + 124) < 32 && Math.abs(boat.x) < 66) offer('boat', 'underpass', 1.45);
      if (plane.y < 33) offer('plane', r() > 0.5 ? 'landing' : 'low', 1.68 - 0.012 * plane.y);
      if (camper.x > 176 && camper.z > -49 && camper.z < -16) offer('camper', 'tower', 1.52);
      if (near(camper, -221, 26, 103)) offer('camper', 'village', 1.44);
      if (near(balloon, -174, -87, 33)) offer('balloon', 'millCrossing', 1.85);
      else if (near(balloon, -199, 28, 112)) offer('balloon', 'mill', 1.38);
      if (near(boat, -99, 26, 59)) offer('boat', 'beacon', 1.6);
      if (near(plane, 72, -183, 141)) offer('plane', 'falls', 1.33);
      for (const [a, b] of [
        ['camper', 'train'],
        ['boat', 'train'],
        ['plane', 'balloon'],
        ['boat', 'balloon'],
        ['plane', 'boat']
      ]) {
        const d = positions[a].distanceTo(positions[b]);
        if (d < 86 && a === 'boat' && b === 'train' && Math.abs(boat.z + 124) < 23)
          offer('boat', 'crossing', 2.73, 'train');
        else if (d < 93 && d > 8) offer(a, 'together', 2.41 - d * 0.009, b);
      }
      if (i % 4 === 2 || r() < 0.21)
        offer(
          'dive',
          ['shoal', 'whale', 'reef', 'rays', 'jellies', 'flukes'][Math.floor(r() * 6)],
          i % 4 === 2 ? 2.16 : 1.04
        );
      if (Math.cos((at + 6) * 0.01291 + 0.41) < -0.4 && Math.abs(train.z) < 58) offer('train', 'polar', 1.83);
      if (i % 5 === 3) offer('balloon', 'high', 1.297);
      for (const id of ['camper', 'train', 'boat', 'balloon', 'plane']) {
        let shot = ['seat', 'follow', 'front', 'side', 'wide', 'high'][Math.floor(r() * 6)];
        // Pick the track before the dissolve. Never jump to a new camera at the end of the bridge.
        if (id === 'train' && shot === 'side' && (Math.abs(train.x) > 85 || train.z > -115)) shot = 'quarter';
        offer(id, shot, 0.65 + r() * 0.52);
      }
      const recent = list.slice(-5).reverse();
      for (const c of candidates)
        for (const [age, past] of recent.entries()) {
          if (past.id === c.id) c.score -= [4.2, 0.824, 0.34, 0.186, 0.08][age];
          if (past.shot === c.shot) c.score -= 1.212;
          if (past.partner === c.id) c.score -= 0.183;
        }
      candidates.sort((a, b) => b.score - a.score);
      const last = list.at(-1) ?? prior;
      const next = order[(i + 1) % order.length];
      const winner =
        candidates.find((c) => c.id !== last?.id && c.id !== next[1] && c.shot !== last?.shot) ??
        candidates[0];
      if (winner.shot === 'together' || winner.shot === 'beacon') {
        const other = winner.partner ? positions[winner.partner] : v(-99, 15, 26);
        const right = other.clone().sub(positions[winner.id]);
        right.y = 0;
        winner.across = right.normalize();
      }
      let side = r() > 0.5 ? 1 : -1;
      if (winner.shot === 'together') {
        // Look out from the water so the wooded outer ridge stays behind the vehicles.
        const { x, z } = winner.across;
        const p = positions[winner.id];
        side = p.x * z - p.z * x >= 0 ? 1 : -1;
      }
      list.push({ ...winner, at, side });
    }
    return list;
  }
  return (time) => {
    const n = Math.floor(time / span);
    if (n !== page) {
      const prior = n ? (n === page + 1 ? takes.at(-1) : generate(n - 1).at(-1)) : null;
      takes = generate(n, prior);
      page = n;
      if (prior) takes.unshift(prior);
    }
    return takes;
  };
}

export function director(map, route, seed) {
  const film = route.endless ? liveSequence(map, seed) : null;
  const sequence = film
    ? null
    : scores[route.id].map((shot, i) => ({
        at: shot === 'tower' ? 128 : shot === 'ridge' ? 31 : route.id === 'plane' ? flightEdits[i] : edits[i],
        id: route.subject,
        shot,
        side: i % 2 ? 1 : -1
      }));
  function shotAt(t, manual, who) {
    const list = film ? film(t) : sequence;
    const i = list.findLastIndex((e) => e.at <= t),
      main = list[i];
    const direct = manual && (route.endless || t < CABIN_FADE);
    if (direct) return [{ id: who && who !== 'auto' ? who : main.id, shot: views[manual], at: 0, side: 1 }];
    const fade = main.shot === 'room' ? 2.58 : 1.68;
    if (i > 0 && t < main.at + fade) {
      const prior =
        manual && main.shot === 'room'
          ? { id: who && who !== 'auto' ? who : main.id, shot: views[manual], at: 0, side: 1 }
          : list[i - 1];
      return [prior, main, smooth(main.at, main.at + fade, t)];
    }
    return [main];
  }
  return {
    subjectAt(t) {
      const [a, b, w] = shotAt(t, 0);
      return (w > 0.5 ? b : a).id;
    },
    take(t, manual, who, change) {
      const [a, b, w] = shotAt(t, manual, who);
      if (change && t < change.time + 1.23) {
        const prior = shotAt(t, change.from, change.subject);
        return [
          prior[2] > 0.5 ? prior[1] : prior[0],
          w > 0.5 ? b : a,
          smooth(change.time, change.time + 1.23, t)
        ];
      }
      return [a, b, w];
    }
  };
}

export function compose(camera, take, t, fleet, shoal, map, look, events) {
  const { id, shot, at, side: s } = take;
  const obj = fleet.subject[id];
  const k = smooth(-1.75, 15, t - at);
  const local = (x, y, z) => v(x, y, z).applyQuaternion(obj.quaternion).add(obj.position);
  const [length, h, z] = stage[id];
  const target = local(0, h, z),
    p = obj.position;
  function track(ahead, side, height) {
    const path = map.paths[id],
      d = obj.userData.meters + ahead;
    const eye = path.at(d),
      f = path
        .at(d + 1)
        .sub(path.at(d - 1))
        .normalize();
    return eye.add(v(-f.z * side, height, f.x * side));
  }
  function skyline(eye) {
    const van = target.clone().sub(eye).normalize();
    const crown = v(234, 48.67, -37.4).sub(eye).normalize();
    return van.lerp(crown, 0.422).add(eye);
  }
  function place(eye, goal, fov, protect = true) {
    if (protect && id === 'dive') eye.y = Math.min(eye.y, -1.47);
    if (protect && id !== 'dive') {
      eye.y = Math.max(eye.y, map.height(eye.x, eye.z) + 1.62, 1.14);
    }
    camera.position.copy(eye);
    const fit = Math.min(2.15, Math.max(1, 1.74 / camera.aspect));
    camera.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) * fit) * 360) / Math.PI;
    camera.lookAt(goal);
    camera.rotation.y += look?.x || 0;
    camera.rotation.x += look?.y || 0;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  if (take.story) return events.tales.frame(take, t, place);
  if (shot === 'room') {
    const cabin = fleet.subject[fleet.cabinId],
      rail = fleet.cabinId === 'train',
      progress = smooth(154, 171, t);
    const home = (x, y, z) => v(x, y, z).applyQuaternion(cabin.quaternion).add(cabin.position);
    if (fleet.cabinId === 'camper') {
      const mobile = fleet.subject.camper.userData.mobile;
      return place(
        home(
          -0.026 + 0.121 * progress,
          1.676 - (mobile ? 0.055 : 0.193) * progress,
          -0.656 + 0.46 * progress
        ),
        home(
          0.158 - (mobile ? 0.276 : 0.357) * progress,
          1.473 + (mobile ? 0.119 : -0.225) * progress,
          1.535 - 0.429 * progress
        ),
        53 - 8.98 * progress,
        false
      );
    }
    if (rail)
      return place(
        home(0.04 + 0.145 * progress, 2.51 - 0.18 * progress, 1.39 + 0.526 * progress),
        home(0.042 - 0.23 * progress, 2.213 - 0.085 * progress, 3.54 - 0.358 * progress),
        48.72 - 7.42 * progress,
        false
      );
    return place(
      home(-0.045 + 0.179 * progress, 1.68 - 0.267 * progress, -0.541 + 0.438 * progress),
      home(-0.024 + 0.169 * progress, 1.314 - 0.121 * progress, 1.527 - 0.382 * progress),
      49.8 - 6.78 * progress,
      false
    );
  }
  if (shot === 'seat') {
    const [eye, aim, fov] = seat[id];
    return place(local(...eye), local(...aim), fov, false);
  }
  if (id === 'train') {
    if (shot === 'front')
      return place(
        track(25.28 + 3.26 * k, s * (2.637 + 0.534 * k), 3.7 + 0.942 * k),
        track(7.7, 0, 1.82),
        32.7
      );
    if (shot === 'follow')
      return place(track(-24.4 - 15.8 * k, -1.77, 4.56 + 0.71 * k), track(-8.3, 0, 2.13), 35.6 - 13.4 * k);
    if (shot === 'arrival')
      return place(track(27 - 2.2 * k, 3.83 + k, 5.75 - 1.42 * k), track(4.21, -0.819, 1.97), 37.55);
    if (shot === 'quarter') return place(track(22.54, -2.4, 4.91), track(6.7, 0, 2.27), 35.2);
    if (shot === 'polar') return place(track(-32.8, 2.67, 3.64), track(1.31, 0.24, 10.36), 55.8);
    if (shot === 'ridge')
      return place(track(-54.6, 8.86 - 5.31 * k, 72.8 - 8.6 * k), track(7.7, 0, 1.634), 44.32);
    if (shot === 'high' || shot === 'wide')
      return place(track(-48.52, -2.37 + 1.83 * k, 51.3 + 4.57 * k), track(1.42, 0, 1.743), 43.11);
  }
  if (id === 'camper') {
    if (shot === 'front')
      return place(track(9.81 + 1.8 * k, s * (3.174 - 1.21 * k), 2.52 + 0.8 * k), target, 34.3);
    if (shot === 'follow') return place(track(-10 - 0.816 * k, -1.873, 3.221), track(1.63, 0, 1.37), 35.17);
    if (shot === 'wide' || shot === 'side' || shot === 'high')
      return place(track(-14.21, -2.86, 13.43 + 4.89 * k), track(3.21, 0, 0.967), 42.3);
    if (shot === 'arrival') {
      const eye = track(-17.4 - 3.4 * k, 5.9 + 1.1 * k, 4.13 + 2.6 * k);
      return place(eye, skyline(eye), 62.47);
    }
  }
  switch (shot) {
    case 'regatta': {
      const hull = events.sloop.position,
        second = events.cutter.position;
      const m = hull.clone().lerp(second, 0.276);
      return place(
        m.clone().add(v(14 - 15 * k, 7.52 - 3.1 * k, 29.3 + 6.38 * k)),
        m.add(v(0, 4.04, 0)),
        36.73
      );
    }
    case 'gulls': {
      const birds = events.flock;
      const behind = v(2.411, 1.326, 4.07).applyQuaternion(birds.quaternion);
      const center = birds.position.clone().add(behind);
      return place(center.clone().add(v(16 + 4 * k, 3 + 6.68 * k, 12.95 - 6.46 * k)), center, 39.82);
    }
    case 'beaconSweep':
      return place(v(-62 - 12 * k, 24 + 6.8 * k, 54), v(-99, 20.23, 26), 41.6);
    case 'lanterns':
      return place(v(-191 - 10.63 * k, 14.4 + 11.71 * k, 56.8 - 16 * k), v(-224, 20.32, 25.49), 46.7);
    case 'starlight':
      return place(v(-48 + 8.23 * k, 3.47, -13 + 1.6 * k), v(-19.1, 44.3, -122), 63.9);
    case 'breath': {
      const col = shoal.whale.position.clone().setY(0.697);
      return place(col.clone().add(v(-11.27 - 6 * k, 5.62 - 1.6 * k, 7.227 + 3.1 * k)), col, 35.81);
    }
    case 'cascade':
      return place(
        v(38 + 10.67 * k, 9.12 + 9.68 * k, -130.379 - 1.174 * k),
        v(59, 15.4 + 10.28 * k, -153.64),
        61.3
      );
    case 'meeting':
      return place(
        v(-1.5 - 22.5 * k, 16.3 - 11.2 * k, -15 - 65 * k),
        v(-13.44 + 23.641 * k, 8.34 + 1.347 * k, -113 - 10.8 * k),
        39.4 - 4.3 * k
      );
    case 'crossing': {
      const train = fleet.subject.train.position;
      const mid = target.clone().lerp(train, 0.5);
      const distance = 79 + 0.454 * Math.hypot(23, target.distanceTo(train));
      return place(mid.clone().add(v(-24 + 29 * k, distance * 0.53, distance * 0.79)), mid, 45.17);
    }
    case 'together': {
      const other = fleet.subject[take.partner].position;
      const center = target.clone().lerp(other, 0.495);
      const right = take.across;
      // Hold the viewing axis through the pass, even if the two tracks cross.
      const d = Math.hypot(39, target.distanceTo(other) * (id === 'plane' ? 1.27 : 1.04));
      return place(
        center.clone().add(v(-right.z * s * d, (id === 'camper' ? 1.31 : 0.776) * d + 7.13, right.x * s * d)),
        center,
        46.8
      );
    }
    case 'arches': {
      return place(v(p.x * 0.84 - 58 + 32 * k, 26 + 7 * k, -55), v(p.x, 15.34, -121), 38.5);
    }
    case 'underpass':
      return place(track(-14.37, 2.82, 3.413), track(1.1, 0, 2.76), 43);
    case 'riverbank':
      return place(track(-10.47, 3.16, 6.1 + 2.4 * k), track(0.972, 0, 1.36), 39.4);
    case 'balloonBridge':
      return place(
        v(p.x - 49, 95 - 7 * k, p.z + 34 + 9 * k),
        target.clone().lerp(v(-33, 12, -124), 0.237),
        47
      );
    case 'village':
      if (id === 'balloon')
        return place(
          v(-153 + 9 * k, 92 - 21 * k, p.z + 37),
          target.clone().lerp(v(-231, 15, -52), 0.33),
          46.5
        );
      return place(v(-166 - 12 * k, 24 + 13 * k, p.z + 23), target, 36.1);
    case 'mill': {
      if (id === 'camper')
        return place(track(-14.63 - 5.73 * k, 3.31 * k, 12.617), track(6.51, -1, 1.74), 43.1);
      return place(v(p.x + 62 + 7 * k, p.y + 46, p.z + 53 - 18 * k), target, 39.2);
    }
    case 'millCrossing': {
      // Split the viewing angle between the sails and the envelope, whatever their distance.
      const eye = v(-214 - 4.5 * k, 38.6 + 5.2 * k, 16.3 - 4 * k);
      const sail = v(-234, 18, -50).sub(eye).normalize();
      const lift = target.clone().sub(eye).normalize();
      return place(eye, eye.clone().add(sail.lerp(lift, 0.506)), 57.6);
    }
    case 'beacon': {
      const tower = v(-99, 19, 26);
      if (id === 'balloon')
        return place(v(-54 + 18 * k, 19.5 + 17 * k, 102 - 32 * k), tower.lerp(target, 0.463), 38.21);
      const center = tower.clone().lerp(target, 0.527);
      const d = Math.hypot(38, target.distanceTo(tower));
      const r = take.across;
      return place(center.clone().add(v(-r.z * d * s, d * 0.75 + 12 * k, r.x * d * s)), center, 44.1);
    }

    case 'wing': {
      const path = at < 88 ? -1 : 1;
      return place(
        local(0.612 * path, 2.853, -0.672),
        local(3.21 * path, 1.662, -0.06 + 0.713 * k),
        64.47,
        false
      );
    }
    case 'landing':
      return place(local(14.46 + 6.6 * k, 6.6 - 3.1 * k, -20 + 12 * k), target, 36.4);
    case 'falls': {
      const falls = v(63, 23.7, -152),
        dist = p.distanceTo(falls);
      const eye = p.clone().add(v(29 + 12 * k, 24 + 8 * k, -34 + 3.1 * k));
      return place(eye, target.clone().lerp(falls, Math.min(0.306, 39 / dist)), 51.7);
    }
    case 'low':
      return place(local(s * 9.41, 3.111, 16 + 6 * k), target, 41.71);
    case 'bank':
      return place(local(-19 - 16 * k, 3.93 + 10 * k, 23), target, 30);
    case 'tower': {
      const eye = track(-18.27 - 6 * k, 13.3 + 12.6 * k, 10.37 + 7.6 * k);

      return place(eye, skyline(eye), 56.41);
    }
    case 'basket':
      return place(local(15.3 + 6 * k, 9.56, 31.62 + 6 * k), local(0, 10.442, 0), 43.37);
    case 'arrival':
      return place(local(-length * 0.61, 3.71, length * 0.984), target, 35.16);
    case 'reef':
      return place(v(p.x - 8.3 + 2 * k, -10.42, p.z - 8 + 2.6 * k), target, 48.9);
    case 'rays': {
      const center = shoal.rays[2].position;
      return place(center.clone().add(v(4 + 3 * k, 2.564, -8.5)), center, 40);
    }
    case 'whale':
    case 'flukes': {
      const whale = shoal.whale;
      const eye = (shot === 'whale' ? v(-12.2, 1.59, -4 + 7 * k) : v(7.5 + 4 * k, -2.4, 11))
        .applyQuaternion(whale.quaternion)
        .add(whale.position);
      return place(eye, whale.position, 43.32);
    }
    case 'shoal': {
      const center = shoal.school.position;
      return place(center.clone().add(v(1.3 + 4.1 * k, 0.57 - 1.414 * k, -7.579 - 1.44 * k)), center, 46.6);
    }
    case 'jellies': {
      const center = shoal.medusae.position;
      return place(
        center.clone().add(v(-0.684 + 1.24 * k, -0.717 + 0.492 * k, -3.3 + 1.07 * k)),
        center,
        44.7
      );
    }
    case 'front':
      return place(
        local(
          s * length * (0.55 - 0.28 * k),
          h + length * (0.195 + 0.113 * k),
          -length * (1.062 + 0.28 * k) + z
        ),
        target,
        34.7
      );
    case 'follow':
      return place(
        local(-length * 0.29, h + 0.28 * length, length * 1.17),
        local(0, h, z - 0.17 * length),
        37
      );
    case 'high':
      return place(local(-0.613 * length, 1.407 * length + h, 1.42 * length + 12 * k), target, 42.6);
    case 'side':
      return place(
        local(length * s * (1.178 + 0.27 * k), h + 0.192 * length, length * (k - 0.5)),
        target,
        33.8
      );
    default:
      return place(
        local(-length * 0.953, h + 0.974 * length, 1.62 * length),
        local(0, h, z - 0.298 * length),
        40.5
      );
  }
}
