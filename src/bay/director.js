import {
  DAY,
  POST_CAR,
  WESTERN_BEND,
  MORNING,
  hourAngle,
  breathing,
  deerGlades,
  stops,
  gardenTime,
  letterTime,
  pierFlyby
} from './map.js';
import { episodeSequence } from './episodes.js';
import { CatmullRomCurve3, Vector3 } from '../../vendor/three.module.min.js';
import { smooth, randomStream, CABIN_FADE, VIEW_BLEND } from '../routes.js';
const v = (x, y, z) => new Vector3(x, y, z);

const seat = {
  camper: [[0.053, 1.726, -0.875], [0.159, 1.61, -2.16], 52.5],
  train: [[0.21, 2.266, -1.47], [1.43, 2.269, -2.035], 55.4],
  boat: [[0.108, 1.763, -0.232], [0.183, 1.656, -2.097], 58.61],
  plane: [[0.277, 2.926, -1.114], [0.572, 2.825, -3.661], 61.12],
  balloon: [[0.112, 1.674, 0.071], [0.516, 0.817, -3.112], 60.4],
  dive: [[0, 0.097, -0.421], [0.027, -0.224, -3.271], 70.6]
};
const slipCamera = { front: 13.55, captain: 7.42, wide: -17.97, follow: -13.6, side: -10.73 };
const views = ['auto', 'seat', 'follow', 'front', 'room', 'wide'];
// Only pairs with a clear path between the two lenses can share a moving camera.
const glides = {
  'tumble/rescue': 3.47,
  'give/crust': 3.87,
  'bridge/turn': 4.74,
  'wheels/tools': 3.34,
  'lamp/kitten': 4.2,
  'moth/ears': 3.48
};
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
  river: [
    'follow',
    'seat',
    'letters',
    'front',
    'mill',
    'shore',
    'seat',
    'riverbank',
    'front',
    'seat',
    'follow',
    'shore',
    'room'
  ],
  forest: [
    'front',
    'seat',
    'driver',
    'follow',
    'shore',
    'high',
    'seat',
    'front',
    'high',
    'seat',
    'follow',
    'stump',
    'room'
  ],
  lake: [
    'riverbank',
    'seat',
    'garden',
    'passage',
    'seat',
    'archway',
    'arrival',
    'front',
    'follow',
    'seat',
    'meadow',
    'shore',
    'room'
  ],
  sunset: [
    'high',
    'seat',
    'front',
    'follow',
    'seat',
    'forestRoad',
    'front',
    'shore',
    'seat',
    'village',
    'follow',
    'shore',
    'room'
  ],
  train: [
    'front',
    'glade',
    'follow',
    'ridge',
    'arches',
    'engine',
    'seat',
    'passengers',
    'listen',
    'burrow',
    'glade',
    'arrival',
    'room'
  ],
  boat: [
    'front',
    'seat',
    'side',
    'underpass',
    'high',
    'follow',
    'captain',
    'dolphins',
    'seat',
    'lighthouse',
    'side',
    'swans',
    'arrival',
    'room'
  ],
  emerald: [
    'front',
    'seat',
    'archway',
    'driver',
    'front',
    'seat',
    'bench',
    'high',
    'front',
    'seat',
    'archway',
    'arrival',
    'room'
  ],
  aurora: [
    'front',
    'seat',
    'guard',
    'ridge',
    'arches',
    'side',
    'seat',
    'high',
    'front',
    'polar',
    'glade',
    'arrival',
    'room'
  ],
  plane: [
    'front',
    'seat',
    'low',
    'flight',
    'cockpit',
    'falls',
    'seat',
    'cascade',
    'wing',
    'flight',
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
// Return to the wheel before the covered slip. An outside chase camera would cross the roof.
const boatEdits = [0, 10.5, 23, 35.5, 49.5, 59, 71, 81, 89.14, 100.72, 109, 122, 137, CABIN_FADE];
const flightEdits = [0, 8.1, 16, 30, 44, 58.4, 71, 82, 96, 109, 117.51, 135, CABIN_FADE];

// These shots meet scenery at a particular place on the track.
function cutTime(route, shot, i) {
  if (route.id === 'plane') return flightEdits[i];
  if (shot === 'letters') return 21;
  if (route.id === 'lake' && shot === 'shore') return 139.8;
  if (route.id === 'boat') return boatEdits[i];
  if (route.subject === 'train') {
    if (route.id === 'aurora' && i === 1) return 7.92;
    if (shot === 'ridge') return 31;
    if (shot === 'burrow') return 104.2;
    if (shot === 'glade' && i > 1) return route.id === 'aurora' ? 118 : 114;
    if (shot === 'arrival') return 130;
  }
  if (route.id === 'emerald' && shot === 'archway' && i > 2) return 127;
  return edits[i];
}

// The delivery is physical. A camera can leave a chapter out, but it never
// changes the transport timetable or the order of the hand-offs.
const chapters = {
  bridge: [
    [10.26, 'train', 'winch'],
    [18.47, 'train', 'descent'],
    [24.77, 'boat', 'catch']
  ],
  flock: [
    [44.62, 'camper', 'gate'],
    [53.74, 'camper', 'find'],
    [64.36, 'camper', 'flock']
  ],
  port: [
    [84.16, 'plane', 'arrival'],
    [95.61, 'boat', 'pickup'],
    [102.75, 'plane', 'courier']
  ],
  flight: [
    [122.62, 'plane', 'takeoff'],
    [135.73, 'plane', 'drop'],
    [142.26, 'plane', 'silk'],
    [151.62, 'camper', 'landingPost'],
    [159.39, 'camper', 'gift']
  ],
  lanterns: [
    [171.5, 'boat', 'keeper'],
    [182.1, 'boat', 'kitten'],
    [191.64, 'boat', 'paper']
  ],
  cove: [
    [266.5, 'boat', 'shore'],
    [278.86, 'boat', 'line'],
    [291.4, 'boat', 'star']
  ],
  kite: [
    [339.8, 'camper', 'ribbon'],
    [350.4, 'camper', 'run'],
    [361.5, 'balloon', 'kite']
  ],
  salute: [
    [387.21, 'train', 'salute'],
    [395.47, 'train', 'station'],
    [403.14, 'train', 'outbound']
  ]
};

function runningOrder(map, n, seed, r) {
  const start = n * DAY;
  const blocks = [];
  function reserve(takes, end) {
    const begin = takes[0][0];
    if (begin < 7.3 || end > DAY - 7.3) return false;
    if (blocks.some((b) => begin < b.end + 7.25 && end > b.begin - 7.25)) return false;
    blocks.push({ begin, takes, end });
    return true;
  }
  // An arc gets the spotlight on a local peak. No array of days to wrap.
  const visit = map.day(start + 1);
  function featured(key, day = visit) {
    // Keep the first parcel and its reply intact. Let the other threads
    // enter independently, with a day off between full retellings.
    if ((key === 5 || key === 7) && day < 2) return day === 0;
    const draw = (i) => {
      const hash = seed ^ Math.imul(key, 0x9e3779b1) ^ Math.imul(i, 0x85ebca6b);
      return randomStream(Math.imul(hash ^ (hash >>> 16), 0x7feb352d))();
    };
    return draw(day) > Math.max(draw(day - 1), draw(day + 1));
  }
  const delivery = featured(5);
  // Keep stretches of travel between the linked episodes, especially when
  // several things happen together on the first evening.
  const lanterns = featured(11);
  // In winter the collie is across the hill, making tracks beside the engine shed.
  const sheep = visit % 4 !== 2 && featured(3);
  const parcelYesterday = visit && featured(5, visit - 1);
  // A chapter can appear in the running film without changing the route of
  // any vehicle. Split long sequences into glimpses separated by travel.
  const part = (name, takes, end) =>
    reserve(
      takes.map(([at, shot, id = 'camper', episode = name]) => [at, id, shot, null, episode]),
      end
    );
  const season = visit % 4;
  const yearOne = visit < 4,
    sights = map.sightings(start + 1);
  // A full first visit to each season. Later returns can catch a different
  // chapter, the consequences of the story, or an unusual change of weather.
  const feature = yearOne || r() < 0.361;
  if (season === 0) {
    // When the western pier is busy with the film show, see a glimpse across the water.
    if (visit === 4 || (visit > 4 && featured(53))) {
      part(
        'brook',
        [
          [150.38, 'mill', 'boat'],
          [159.2, 'spout', 'boat']
        ],
        168.17
      );
      part(
        'brook',
        [
          [184.14, 'maker', 'boat'],
          [192.83, 'sliding', 'boat'],
          [202.17, 'alongside', 'boat']
        ],
        211.72
      );
      part(
        'brook',
        [
          [235.69, 'hoop', 'boat'],
          [244.83, 'scoop', 'boat'],
          [254.14, 'porthole', 'boat']
        ],
        265.91
      );
    }
    if (visit === 0) {
      part('pier', [[46.27, 'craft']], 60.63);
      part('neighbours', [[68.214, 'sow']], 76.71);
      reserve(
        [
          [282.68, 'camper', 'whitewash', null, 'neighbours'],
          [295.731, 'train', 'freight', null, 'fair']
        ],
        307.174
      );
    } else {
      if (sights.fair) part('fair', [[296.11, 'freight', 'train']], 306.32);
      if (visit === 4 || r() < 0.489) part('neighbours', [[104.16, 'sew']], 119.65);
      if (r() < 0.524) part('neighbours', [[149.43, 'sunflowers']], 162.92);
    }
    if (sights.fireflies && visit > 0) part('skywatch', [[178.58, 'sparkle']], 192.104);
    if (feature) {
      part(
        'cinema',
        visit === 0 || r() < 0.471
          ? [
              ...(visit === 0 ? [[179.12, 'paddle', 'boat', 'brook']] : []),
              [187.73, 'raising'],
              [195.52, 'knot'],
              [201.81, 'case']
            ]
          : [
              [191.27, 'case'],
              [202.07, 'passage']
            ],
        211.18
      );
      part(
        'cinema',
        r() > 0.41
          ? [
              [222.2, 'show'],
              [231.02, 'answer']
            ]
          : [
              [221.67, 'reels'],
              [231.21, 'tieUp', 'boat']
            ],
        239.94
      );
      part(
        'cinema',
        [
          [249.68, 'memory'],
          [256.96, 'moth'],
          [263.44, 'ears']
        ],
        272.35
      );
    } else if (r() < 0.51) {
      if (r() < 0.67) part('cinema', [[222.57, 'show']], 234.657);
      else part('cinema', [[261.82, 'ears']], 273.16);
    }
  } else if (season === 1) {
    if (sights.fair) part('fair', [[9.18, 'bigTop']], 24.31);
    if (visit === 1)
      part(
        'neighbours',
        [
          [34.84, 'driftwood', 'boat'],
          [52.64, 'benchMade', 'boat']
        ],
        69.24
      );
    if (yearOne || r() < 0.408)
      part(
        'neighbours',
        [
          [90.18, 'mended', 'boat'],
          [102.27, 'sunflowers']
        ],
        112.21
      );
    if (feature) {
      part(
        'apples',
        [
          [135.75, 'orchard'],
          [144.23, 'stem'],
          [154.88, 'harvest']
        ],
        164.24
      );
      part(
        'apples',
        [
          [176.14, 'whistle', 'train'],
          [184.26, 'buffet'],
          [196.339, 'tumble'],
          [208.355, 'rescue']
        ],
        215.6
      );
      part(
        'apples',
        [
          [224.048, 'give'],
          [234.081, 'crust'],
          [241.86, 'serve']
        ],
        251.737
      );
    } else if (r() < 0.64) {
      if (r() < 0.45)
        part(
          'apples',
          [
            [145.39, 'stem'],
            [157.44, 'harvest']
          ],
          165.481
        );
      else
        part(
          'apples',
          [
            [194.38, 'brass'],
            [201.24, 'tumble']
          ],
          212.66
        );
    }
    const landing = map.airStop(n);
    if (visit === 1 || r() < 0.418)
      part(
        'homeward',
        [
          [landing - 26.528, 'basket', 'balloon'],
          [landing - 16.04, 'fold', 'balloon'],
          [landing - 4.631, 'straps', 'balloon']
        ],
        landing + 4.994
      );
    if (visit === 1 || r() < 0.48) part('skywatch', [[350.63, 'flakes', 'balloon']], 366.254);
  } else if (season === 2) {
    // The operator brings the brass star before the evening lantern exchange.
    if (yearOne || featured(17)) {
      part('beacon', [[85.79, 'takeLight', 'boat']], 92.4);
      if (sights.starlings)
        reserve(
          [
            [123.97, 'boat', 'helix', null, 'beacon'],
            [133.72, 'plane', 'starlings', null, 'skywatch']
          ],
          149.482
        );
      else part('beacon', [[123.97, 'helix', 'boat']], 133.6);
      part('beacon', [[156.84, 'lanternOn', 'boat']], 163.792);
    }
    if (sights.fair) part('fair', [[18.141, 'buffetCar']], 34.491);
    if (yearOne || r() < 0.373)
      part(
        'homeward',
        [
          [99.721, 'wash', 'plane'],
          [107.294, 'toes', 'plane']
        ],
        116.582
      );
    if (yearOne || r() < 0.491)
      part(
        'depot',
        [
          [53.871, 'paws', 'train'],
          [62.9, 'smaller', 'train'],
          [70.311, 'prints', 'train']
        ],
        78.39
      );
    if (yearOne || r() < 0.335) {
      part('neighbours', [[303.711, 'lost']], 317.98);
      part(
        'neighbours',
        [
          [352.581, 'found'],
          [363.56, 'fence']
        ],
        374.12
      );
    }
    if (feature) {
      part(
        'depot',
        [
          [171.13, 'approach', 'train'],
          [182.31, 'passengers', 'train'],
          [189.11, 'detach', 'train'],
          [196.27, 'turn', 'train']
        ],
        208.72
      );
      part(
        'depot',
        [
          [216.31, 'reverse', 'train'],
          [223.36, 'wheels', 'train']
        ],
        230.01
      );
      part(
        'depot',
        [
          [238.16, 'lamp', 'train'],
          [244.84, 'kitten', 'train']
        ],
        257.441
      );
    } else if (r() < 0.74)
      part(
        'depot',
        [
          [231.66, 'tools', 'train'],
          [239.241, 'peg', 'train']
        ],
        249.413
      );
  } else {
    if (yearOne || featured(47)) {
      reserve(
        [
          [MORNING + 2, 'camper', 'shuttersUp', null, 'bread'],
          [62.61, 'camper', 'sow', null, 'neighbours'],
          [76.32, 'camper', 'greeting', null, 'bread'],
          [83.48, 'camper', 'load', null, 'bread']
        ],
        94.12
      );
      part(
        'bread',
        [
          [MORNING + 77.55, 'openSash', 'train'],
          [MORNING + 85.88, 'hamper', 'train'],
          [MORNING + 95, 'share', 'train']
        ],
        MORNING + 103.68
      );
      part('bread', [[MORNING + 114.71, 'returnBread', 'train']], MORNING + 125.496);
    }
    if (yearOne || r() < 0.374) part('neighbours', [[62.6, 'sow']], 78.5);
    if (yearOne || r() < 0.586) {
      part('neighbours', [[103.23, 'reed', 'boat']], 117.5);
      part('neighbours', [[358.19, 'cygnets', 'boat']], 369.48);
    }
    if (feature || r() < 0.416)
      part(
        'paint',
        [
          [181.7, 'jetty', 'boat'],
          [192.1, 'launch', 'boat'],
          [201.04, 'petals', 'boat']
        ],
        210.44
      );
    if (yearOne || r() < 0.431)
      part(
        'shelters',
        [
          [225.143, 'slip', 'boat'],
          [234.377, 'line', 'boat'],
          [244.1, 'glow', 'boat']
        ],
        254.388
      );
    if (yearOne || r() < 0.289) part('rain', [[332.715, 'pool', 'train']], 350.6);
    if (feature) {
      part('paint', [[406.28, 'skyline']], 420.52);
      part(
        'paint',
        [
          [434.31, 'passenger'],
          [442.371, 'nestle'],
          [455.31, 'flight']
        ],
        463.35
      );
    } else if (r() < 0.48)
      part(
        'paint',
        [
          [395.66, 'painted'],
          [406.42, 'skyline']
        ],
        420.48
      );
  }
  if (sights.bow) part('skywatch', [[448.32, 'prism', 'plane']], 464.414);
  if (sights.herd) part('skywatch', [[420.41, 'morning', 'train']], 434.2);
  if (sights.starlings) part('skywatch', [[133.72, 'starlings', 'plane']], 149.482);
  if (sights.still) part('skywatch', [[260.41, 'glass', 'boat']], 274.21);
  if (sights.fair && season === 2) {
    const show = [
      [278.45, 'camper', 'litUp', null, 'fair'],
      [286.831, 'camper', 'ponies', null, 'fair']
    ];
    if (sights.fog) show.unshift([265.18, 'boat', 'mist', null, 'skywatch']);
    reserve(show, 295.937);
  } else if (sights.fog) part('skywatch', [[265.18, 'mist', 'boat']], 282.91);
  if (visit === 0 || featured(39)) {
    const cycle = (2 * Math.PI) / 0.0371;
    const surface = 159.7 + Math.ceil((start + 284 - 159.7) / cycle) * cycle - start;
    const encounter = [
      [surface - 13.25, 'boat', 'ivory', null, 'wings'],
      [surface - 4.8, 'boat', 'breaching', null, 'wings'],
      [surface + 2.28, 'dive', 'giants', null, 'wings']
    ];
    if (visit === 0) reserve([...encounter, ...chapters.kite], 374);
    else reserve(encounter, surface + 10.27);
  }
  if (delivery || (!parcelYesterday && featured(19))) reserve(chapters.bridge, 35);
  if (delivery) {
    reserve(chapters.port, 115.21);
    reserve(chapters.flight, 171.5);
  } else if (!parcelYesterday && featured(17)) reserve([...chapters.port, [115.21, 'boat', 'farewell']], 123);
  if (sheep) {
    const shift = map.farmDelay(n);
    if (
      reserve(
        chapters.flock.map(([at, ...take]) => [at + shift, ...take]),
        75.4 + shift
      )
    )
      reserve([[243.8, 'camper', 'porch']], 255.3);
  }
  if (lanterns) {
    reserve(delivery ? chapters.lanterns.slice(1) : chapters.lanterns, 204.267);
    reserve(chapters.cove, 304.63);
    if (pierFlyby(map, start)) reserve([[315.33, 'balloon', 'answer']], 327.7);
  }
  if (featured(7)) {
    if (visit !== 0) reserve(chapters.kite, 374);
    reserve(chapters.salute, 410.3);
  } else if (!featured(7, visit - 1) && featured(13)) reserve(chapters.salute.slice(1), 410.3);
  else if (!featured(7, visit - 1) && r() < 0.57)
    reserve(
      [
        [374, 'plane', 'soar'],
        [387.21, 'train', 'salute']
      ],
      395.47
    );

  if (visit < 6 || featured(21)) {
    for (const later of [true, false]) {
      const stop = map.workshop(n, later);
      if (
        stop != null &&
        part(
          'shelters',
          [
            [stop - 9.17, 'workbench'],
            [stop - 0.501, 'shutters']
          ],
          stop + 8.724
        )
      )
        break;
    }
  }

  // Independent events are scheduled by the actual crossing, never by a film offset.
  function crossing(offset, attempt) {
    let a = offset(0);
    for (let i = 2; i < DAY; i += 2) {
      const b = offset(i);
      if (a < 0 && b >= 0 && attempt(i - (2 * b) / (b - a))) return;
      a = b;
    }
  }
  if (!sheep && (!n || r() < 0.7) && !(delivery && lanterns))
    crossing(
      (t) => gardenTime(map, start + t),
      (t) =>
        reserve(
          [
            [t - 17.91, 'camper', 'garden'],
            [t - 6.49, 'camper', 'passage']
          ],
          t + 5.73
        )
    );
  if (!(delivery && lanterns) && (!n || r() < 0.48))
    crossing(
      (t) => letterTime(map, start + t),
      (t) => reserve([[t - 6.63, 'camper', 'letters']], t + 5.3)
    );
  const trainPass = (mark) => (t) => map.paths.train.offset(map.meters('train', start + t) - mark);
  if (visit > 0 && featured(105))
    crossing(trainPass(362), (t) =>
      part(
        'crossing',
        [
          [t - 5.614, 'listen', 'train'],
          [t + 1.436, 'burrow', 'train']
        ],
        t + 8.778
      )
    );
  for (const i of r() < 0.5 ? [0, 1] : [1, 0]) {
    if (n && r() < 0.34) continue;
    crossing(trainPass(deerGlades[i][3]), (t) => reserve([[t - 6.23, 'train', 'glade', i]], t + 5.81));
  }
  if (!n || r() < 0.58)
    crossing(
      (t) => map.pass(start + t, stops.forest) + 0.29,
      (t) => reserve([[t - 4.61, 'camper', 'stump']], t + 8.54)
    );
  if (n && featured(41))
    crossing(trainPass(WESTERN_BEND + POST_CAR), (t) => reserve([[t - 5.2, 'train', 'guard']], t + 5.4));
  blocks.sort((a, b) => a.begin - b.begin);
  const slots = [];
  let cursor = 0;
  function fill(to) {
    const span = to - cursor;
    const count = Math.max(1, Math.round(span / (10.381 + r() * 3.716)));
    for (let i = 0; i < count; i++) {
      const drift = i ? (r() - 0.5) * Math.min(3.21, span / count - 7) : 0;
      slots.push([cursor + (span * i) / count + drift]);
    }
  }
  for (const block of blocks) {
    fill(block.begin);
    slots.push(...block.takes);
    cursor = block.end;
  }
  fill(DAY);
  return slots;
}

function liveSequence(map, seed) {
  const span = DAY;
  let page = -1,
    takes = [];
  function generate(n) {
    const r = randomStream(seed + Math.imul(n, 0x9e3779b1));
    const list = [];
    const order = runningOrder(map, n, seed, r);
    const lastSeen = new Map();
    const arrivals = ['descent', 'catch', 'pickup', 'takeoff', 'salute', 'outbound'];
    const scheduled = new Set(order.filter((row) => arrivals.includes(row[2])).map((row) => row[1]));
    const landscape = new Set([
      'lanterns',
      'beaconSweep',
      'starlight',
      'gulls',
      'regatta',
      'cascade',
      'windsock',
      'shoal',
      'whale',
      'rays',
      'jellies',
      'flukes',
      'breath',
      'stump',
      'swans'
    ]);
    let lastRoad = n * span - (n ? 28 : 60);
    let remaining = order.filter((row) => !row[1]).length;
    for (const [i, [offset, actor, shot, herd, episode]] of order.entries()) {
      const at = n * span + offset;
      if (actor) {
        if (arrivals.includes(shot)) lastSeen.set(actor, at);
        list.push({
          at,
          id: actor,
          shot,
          herd,
          episode,
          story: shot !== 'glade' && shot !== 'guard',
          side: r() > 0.5 ? 1 : -1,
          angle: Math.floor(r() * 3)
        });
        continue;
      }
      remaining--;
      const until = n * span + (order[i + 1]?.[0] ?? span);
      const nextFree = n * span + (order.slice(i + 1).find((row) => !row[1])?.[0] ?? span);
      const positions = {};
      for (const name in stage) positions[name] = map.actor(name, at + 6, 'world').point;
      const { train, camper, boat, balloon, plane } = positions;
      const candidates = [];
      const offer = (id, shot, score, partner) =>
        candidates.push({ id, shot, score: score + r() * 0.42, partner });
      const near = (p, x, z, range) => Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / range);
      const hour = Math.cos(hourAngle(at + 6)),
        sunset = hour < 0.03;
      const spanOfBridge = near(train, 0, -124, 205);
      const speed = (map.meters('camper', at + 9) - map.meters('camper', at + 3)) / 6;
      const roadDue = nextFree - lastRoad > 51 || (remaining === 0 && n * span + span - lastRoad > 21);
      if (speed < 2.1) {
        const arrival = map.meters('camper', until + 0.9) - map.meters('camper', at);
        offer('camper', arrival < 17 ? 'shore' : 'front', 2.45);
        offer('camper', 'driver', 1.97);
      } else {
        offer('camper', r() < 0.5 ? 'follow' : 'front', 1.431);
        offer('camper', r() < 0.44 ? 'seat' : 'riverbank', 1.228);
        if (camper.x < -140 && camper.z < -75 && camper.z > -170 && r() < 0.62)
          offer('camper', 'archway', 2.42);
      }
      if (plane.y > 48) {
        if (Math.abs(map.flight(at + 6) - map.meters('plane', at + 6)) < 46) offer('plane', 'flight', 2.361);
        offer('plane', r() < 0.62 ? 'cockpit' : 'wing', 1.762);
      }
      if (balloon.y < 13.51) offer('balloon', 'windsock', 2.513);
      if (Math.abs(train.z + 124) < 23 && Math.abs(train.x) < 133) {
        offer('train', r() > 0.52 ? 'engine' : 'passengers', 2.36);
        if (Math.abs(train.x) < 70 && !n) offer('boat', 'meeting', 1.31);
      }
      const channel = map.meters('boat', at + 6) % map.paths.boat.length;
      // In spring the swans stay at the nest. It has its own view from the water.
      if (map.day(at) % 4 !== 3 && Math.hypot(boat.x + 60, boat.z - 77) < 34) offer('boat', 'swans', 3.09);
      if (channel > 181 && channel < 248) offer('boat', 'dolphins', 3.24);
      else if (Math.abs(boat.z + 124) > 27) offer('boat', 'captain', 1.227);
      if (breathing(at + 5.6) > 0.977 && breathing(until - 1.8) > 0.12) offer('boat', 'breath', 4.271);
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
      if (
        spanOfBridge > 0.09 &&
        map.actor('train', until + 1.6).point.x < 179 &&
        map.actor('train', at).point.x > -175
      )
        offer('train', 'arches', 0.88 + 0.67 * spanOfBridge);
      if (Math.abs(boat.z + 124) < 32 && Math.abs(boat.x) < 66) offer('boat', 'underpass', 1.45);
      if (plane.y < 33) offer('plane', r() > 0.5 ? 'landing' : 'low', 1.68 - 0.012 * plane.y);
      if (
        camper.x > 176 &&
        camper.z > -81 &&
        camper.z < -56 &&
        map.actor('camper', at).point.z > -94 &&
        map.actor('camper', until + 1.65).point.z < -39
      )
        offer('camper', 'tower', 2.352);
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
      if (hour < -0.4 && Math.abs(train.z) < 58) offer('train', 'polar', 1.83);
      if (i % 5 === 3) offer('balloon', 'high', 1.297);
      if (balloon.y > 18) offer('balloon', r() > 0.49 ? 'basket' : 'balloonBridge', 1.294);
      offer('dive', r() < 0.5 ? 'follow' : 'front', 1.046);
      for (const id of ['camper', 'train', 'boat', 'balloon', 'plane']) {
        let shot = ['seat', 'follow', 'front', 'side', 'wide', 'high'][Math.floor(r() * 6)];
        // Pick the track before the dissolve. Never jump to a new camera at the end of the bridge.
        if (id === 'train' && shot === 'side' && (Math.abs(train.x) > 85 || train.z > -115)) shot = 'quarter';
        if (id === 'boat' && shot === 'side' && Math.abs(boat.z + 124) < 40) shot = 'underpass';
        offer(id, shot, 0.65 + r() * 0.52);
      }
      const recent = list.slice(-7).reverse();
      const last = list.at(-1);
      const next = order[i + 1];
      const cutaway =
        !roadDue &&
        remaining > 6 - lastSeen.size &&
        !recent.slice(0, 3).some((c) => landscape.has(c.shot)) &&
        r() < 0.24;
      for (const c of candidates) {
        for (const [age, past] of recent.entries()) {
          if (!past.story && past.id === c.id) c.score -= [3.2, 0.89, 0.39, 0.236, 0.11, 0.08, 0.044][age];
          if (past.shot === c.shot) c.score -= 2.71 - age * 0.244;
          if (past.partner === c.id) c.score -= 0.183;
        }
        if (c.shot === last?.shot || c.shot === next?.[2]) c.score -= 6;
        if (landscape.has(c.shot)) {
          if (cutaway) c.score += 2.76;
        } else {
          const seen = lastSeen.get(c.id);
          // A lighthouse cutaway is not a boat ride. Give the least seen
          // travellers time on screen, even during a very busy delivery.
          c.score +=
            seen == null
              ? scheduled.has(c.id)
                ? 2.64
                : 5.026
              : Math.min(3.68, (at - seen) / 58) + 2.12 * smooth(102, 164, at - seen);
        }
      }
      const roadside = (take) => take.id === 'camper' && !landscape.has(take.shot);
      const unseen = (c) => !lastSeen.has(c.id) && !landscape.has(c.shot);
      const introduce = lastSeen.size < 6 && (offset > 61 || remaining < 2 * (6 - lastSeen.size));
      const choices = roadDue
        ? candidates.filter(roadside)
        : introduce
          ? candidates.filter(unseen)
          : candidates;
      choices.sort((a, b) => b.score - a.score);
      const winner = choices[0];
      if (!landscape.has(winner.shot)) lastSeen.set(winner.id, at);
      // Count at most 18 seconds of a long camper shot toward the next 51-second interval.
      if (roadside(winner)) lastRoad = Math.min(until, at + 18);
      if (['windsock', 'swans'].includes(winner.shot)) winner.story = true;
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
    // The first delivery begins with one unbroken travelling shot. Keep the
    // change of subject for the parent camera selector and for the lighting.
    if (!n && !map.day(0)) {
      list[0].relay = list[1].relay = flightToLaunch(map);
      list[0].shot = 'archway';
    }
    return list;
  }
  return (time) => {
    const n = Math.floor(time / span);
    if (n !== page) {
      const prior = n ? (n === page + 1 ? takes.at(-1) : generate(n - 1).at(-1)) : null;
      takes = generate(n);
      page = n;
      if (prior) {
        const first = takes[0];
        if (first.id === prior.id && first.shot === prior.shot) {
          first.shot = ['follow', 'seat', 'front'].find((key) => key !== prior.shot && key !== takes[1].shot);
          first.story = false;
        }
        takes.unshift(prior);
      }
    }
    return takes;
  };
}

export function director(map, route, seed) {
  const film = route.endless ? liveSequence(map, seed) : null;
  const sequence = film
    ? null
    : (episodeSequence(route.id) ??
      scores[route.id].map((shot, i) => ({
        at: cutTime(route, shot, i),
        episode: shot === 'listen' || shot === 'burrow' ? 'crossing' : null,
        story: ['stump', 'swans', 'letters', 'garden', 'passage', 'bench', 'listen', 'burrow'].includes(shot),
        id: route.subject,
        herd: shot === 'glade' && i === 1 ? 1 : 0,
        shot,
        side: i % 2 ? 1 : -1
      })));
  // An ending has one entry point. If a cabin shot is imminent, wait for that shot.
  const ending = sequence?.findLast((shot) => shot.at <= CABIN_FADE + 2);
  function shotAt(t, manual, who, finishSwitch = 0) {
    const list = film ? film(t) : sequence;
    const i = list.findLastIndex((e) => e.at <= t),
      main = list[i];
    if (manual) {
      const first = Math.max(CABIN_FADE, ending?.at ?? 0, finishSwitch);
      const seat = { id: who && who !== 'auto' ? who : main.id, shot: views[manual], at: 0, side: 1 };
      if (route.endless || t <= first) return [seat];
      if (t < first + 2.58) return [seat, ending, smooth(first, first + 2.58, t)];
    }
    const prior = list[i - 1];
    if (main.episode && prior?.episode === main.episode) {
      const travel = glides[prior.shot + '/' + main.shot];
      if (travel) {
        const blend = smooth(main.at, main.at + travel, t);
        return [blend < 1 ? { ...main, glide: prior, blend } : main];
      }
    }
    const fade = main.shot === 'room' ? 2.58 : 1.68;
    if (!main.relay && prior && t < main.at + fade) return [prior, main, smooth(main.at, main.at + fade, t)];
    return [main];
  }
  return {
    subjectAt(t) {
      const [a, b, w] = shotAt(t, 0);
      return (w > 0.5 ? b : a).id;
    },
    take(t, manual, who, change) {
      const finish = change ? change.time + VIEW_BLEND : 0;
      const result = shotAt(t, manual, who, finish);
      if (!change || t >= finish) return result;
      const prior = shotAt(t, change.from, change.subject, finish);
      if (t <= change.time) return prior;
      const destination = shotAt(finish, manual, who, finish);
      return [
        prior[2] > 0.5 ? prior[1] : prior[0],
        destination[2] > 0.5 ? destination[1] : destination[0],
        smooth(change.time, finish, t)
      ];
    }
  };
}

// Timed control points at two-second intervals. The first stretch is relative
// to the actual van so that every road timetable clears the same stone arch.
function flightToLaunch(map) {
  const road = map.paths.camper;
  function behind(t) {
    const p = road.at(map.meters('camper', t, 'world') - 10.17);
    p.y += 3.38;
    return p;
  }
  const last = behind(4),
    lift = behind(6);
  last.y += 4.13 * smooth(124, 143, -last.z);
  lift.lerp(v(-153, 24, -157), 0.694).setY(22.46);
  const points = [
    behind(0),
    behind(2),
    last,
    lift,
    v(-126.6, 31, -161),
    v(-83, 33, -165),
    v(-42, 26.8, -161),
    v(-12.93, 18.3, -153),
    v(-4.5, 9, -146),
    v(-3.4, 4.2, -143.6),
    v(-3.3, 3.8, -142.87)
  ];
  return new CatmullRomCurve3(points, false, 'catmullrom');
}

function deliveryShot(t, flight, fleet, map, focus, place) {
  const { camper, train, boat } = fleet.subject;
  const eye = flight.getPoint(Math.min(1, t / 20));
  const road = camper.position.clone().add(v(0, 1.52, 0));
  const tangent = map.paths.camper
    .at(camper.userData.meters + 6)
    .sub(camper.position)
    .normalize();
  tangent.y = -0.236 - 0.291 * smooth(3.37, 5.84, t);
  const mail = train.position.clone().add(v(2.62 - 19.51 * smooth(8.67, 14.45, t), 1.81, 0));
  const water = boat.position.clone().add(v(0, 1.84, 0));
  const pan = smooth(3.54, 8.717, t),
    dip = smooth(12.88, 17.716, t);
  focus.copy(road).lerp(mail, pan).lerp(water, dip);
  const point = road
    .sub(eye)
    .normalize()
    .lerp(tangent, smooth(1.37, 4.016, t));
  point.normalize().lerp(mail.sub(eye).normalize(), pan);
  point.normalize().lerp(water.sub(eye).normalize(), dip);
  const fov =
    42 +
    6 * smooth(1.43, 5.55, t) -
    21 * smooth(6.11, 10.718, t) +
    19 * smooth(12.2, 15.791, t) -
    5 * smooth(16.27, 19.5, t);
  return place(eye, point.add(eye), fov);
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
    // Bring the lens down the open slipway before either the boat or camera reaches the roof.
    if (protect && id === 'boat') {
      const ahead = slipCamera[shot];
      if (ahead) {
        const channel = map.paths.boat;
        const distance = channel.offset(obj.userData.meters - channel.slip);
        const align = 1 - smooth(8 + Math.abs(ahead) * 0.5, 47, Math.abs(distance + ahead * 0.5));
        if (align) {
          eye.lerp(track(ahead, 0, shot === 'wide' ? 3.76 : 2.71), align);
          goal.lerp(target, align);
        }
      }
    }
    if (protect && id === 'dive') eye.y = Math.min(eye.y, -1.47);
    if (protect && id !== 'dive') {
      const headroom = id === 'camper' ? 0.62 : 1.62;
      eye.y = Math.max(eye.y, map.height(eye.x, eye.z) + headroom, 1.14);
    }
    camera.position.copy(eye);
    const fit = Math.min(shot === 'seat' && id === 'plane' ? 1.545 : 2.15, Math.max(1, 1.74 / camera.aspect));
    camera.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) * fit) * 360) / Math.PI;
    camera.lookAt(goal);
    camera.rotation.y += look?.x || 0;
    camera.rotation.x += look?.y || 0;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  if (take.relay) return deliveryShot(t, take.relay, fleet, map, events.tales.focus, place);
  if (take.episode) {
    const view = (eye, goal, fov) => {
      events.tales.focus.copy(goal);
      place(eye, goal, fov, false);
    };
    const film = events.films[take.episode];
    if (!take.glide) return film.frame(take, t, view);
    return film.frame(take.glide, t, (from, focus, angle) =>
      film.frame(take, t, (to, goal, fov) => {
        const w = take.blend;
        view(from.lerp(to, w), focus.lerp(goal, w), angle + (fov - angle) * w);
      })
    );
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
    const goal =
      id === 'camper'
        ? v(...aim)
            .applyQuaternion(obj.userData.level)
            .add(obj.position)
        : local(...aim);
    return place(local(...eye), goal, fov, false);
  }
  if (shot === 'glade') {
    const { center, right, forward } = events.tales.herds[take.herd];
    const eye = center
      .clone()
      .addScaledVector(right, 6.53 - 0.633 * k)
      .addScaledVector(forward, -2.54 + 3.46 * k);
    eye.y += 1.116 + 0.631 * k;
    return place(eye, center.clone().add(v(0, 1.336, 0)), 31.71 + 3.4 * k, false);
  }
  if (shot === 'flight') {
    const gulls = events.formation.position;
    // Keep a lateral baseline as the flock passes above the plane.
    // Looking straight down here would roll the horizon through the crossing.
    const delta = gulls.clone().sub(target);
    const shoulder = v(1, 0, 0)
      .applyQuaternion(obj.quaternion)
      .multiplyScalar(15.7 * (1 - smooth(17, 58, delta.length())));
    const across = delta.add(shoulder).normalize();
    const eye = gulls
      .clone()
      .add(shoulder)
      .addScaledVector(across, 9.131 + 3.46 * k);
    eye.add(v(0, 3.376 + 1.631 * k, 0));
    const offset = v(-across.z, 0, across.x);
    eye.addScaledVector(offset, 6.651 - 2.118 * k);
    const mid = target.clone().lerp(gulls, 0.657);
    return place(eye, mid, 49.12);
  }
  if (shot === 'cockpit')
    return place(local(-4.536 - 2.61 * k, 2.95 - 0.34 * k, -3.64 + 2.17 * k), local(0, 2.392, -0.75), 32.54);
  if (shot === 'captain')
    return place(
      local(-4.93 - 0.515 * k, 2.15 + 0.83 * k, -3.18 - 2.9 * k),
      local(-0.22, 1.451, -0.61),
      34.72
    );
  if (shot === 'driver')
    return place(
      local(-3.12 - 0.316 * k, 1.694 + 0.202 * k, -0.976 - 1.006 * k),
      local(-0.24, 1.296, -0.935),
      39.46
    );
  if (id === 'train') {
    if (shot === 'guard')
      return place(
        track(-POST_CAR - 3.475 - 0.549 * k, -1.231 - 1.449 * k, 2.649 - 0.46 * k),
        track(-POST_CAR - 0.411, -0.321, 2.19),
        29.87
      );
    if (shot === 'engine')
      return place(
        track(7.942 + 1.498 * k, 4.264 + 0.51 * k, 2.649 + 0.297 * k),
        track(6.492, 0.63, 2.438),
        35.4
      );
    if (shot === 'passengers')
      return place(
        track(-6.72 - 2.51 * k, 3.496 + 0.279 * k, 2.386 + 0.29 * k),
        track(-8.071, 0.69, 2.216),
        42.64
      );
    if (shot === 'front')
      return place(
        track(25.28 + 3.26 * k, s * (1.477 + 0.594 * k), 3.923 + 0.942 * k),
        track(7.7, 0, 1.82),
        32.7
      );
    if (shot === 'follow')
      return place(track(-24.4 - 15.8 * k, -0.086, 4.891 + 0.71 * k), track(-8.3, 0, 2.13), 35.6 - 13.4 * k);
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
    if (shot === 'wide' || shot === 'side' || shot === 'high') {
      // Rise over the deck before the road passes under the viaduct.
      const rise = 1 - smooth(18, 76, Math.abs(p.z + 124));
      return place(
        track(-14.21 + 6.6 * rise, -2.86, 13.43 + 4.89 * k + 14.2 * rise),
        track(3.21, 0, 0.967),
        42.3
      );
    }
    if (shot === 'archway') return place(track(-12.842, 1.25, 3.764), track(1.63, 0, 1.847), 44.16);
    if (shot === 'shore') {
      // A low camera on the road leaves the opposite shore above the roof.
      // Keep the selected shot through the whole dissolve, even on departure.
      const stop = map.pullIn(map.meters('camper', at + 7));
      if (stop === 'river')
        return place(local(-7.3 - k, 2.526, -6.61 + 2.7 * k), local(1.7, 2.05, 3.8), 39.75);
      if (stop === 'sunset')
        return place(local(-11.32 - 0.62 * k, 3.21, 4.72 - 3.27 * k), local(1.7, 2.97, 2.97), 38.47);
      if (stop === 'lake')
        return place(
          local(-6.928 - 0.41 * k, 3.42 + 0.18 * k, 4.83 - 1.452 * k),
          local(2.05, 2.235, -3.29),
          46.12
        );
      if (stop === 'forest') return place(local(-5.84, 2.46, 7.42), local(0.32, 2.422, -2.61), 42.65);
      const eye = track(-9.53 + 3.43 * k, -4.96 - 1.77 * k, 2.64 - 0.352 * k);
      return place(eye, track(1.13, 2.875, 2.057), 43.8);
    }
    if (shot === 'meadow' || shot === 'forestRoad')
      return place(track(-21.42, 0.87, 22.97 + 9.51 * k), track(6.51, 0, 1.07), 44.69);
    if (shot === 'arrival') {
      const eye = track(-17.4 - 3.4 * k, 5.9 + 1.1 * k, 4.13 + 2.6 * k);
      return place(eye, skyline(eye), 62.47);
    }
  }
  if (id === 'boat' && shot === 'wide') {
    // Follow the channel rather than cutting across the bridge piers.
    const open = smooth(23, 87, Math.abs(p.z + 124));
    return place(track(-19.14, -2.36 - 8.67 * open, 6.17 + 6.46 * open), track(1.47, 0, 1.326), 41.72);
  }
  if (id === 'boat' && shot === 'follow')
    return place(local(2.29 + 2.48 * k, 1.34 + 1.21 * k, 14.32 + 3.17 * k), local(1.746, 3.17, -0.74), 44.65);
  if (id === 'boat' && shot === 'side') {
    // Drift in as we round the fishing pier so the rod stays behind the camera.
    const distance = 15.95 + (5.41 - 7.42 * smooth(6, 45, p.z)) * k;
    return place(local(s * distance, 2.03 + 1.273 * k, 6.37 * (k - 0.58)), local(0, 2.74, -0.241), 39.75);
  }
  if (id === 'boat' && shot === 'high')
    return place(p.clone().add(v(14.1 + 3.46 * k, 24.46 + 4.16 * k, 16.3 - 7.76 * k)), target, 41.68);
  switch (shot) {
    case 'dolphins':
      return place(
        track(8.42 - 11.54 * k, 13.43 + 1.24 * k, 3.187 + 4.74 * k),
        track(0, 4.117, 0.661),
        41.72
      );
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
    case 'lighthouse': {
      // Watch the launch pass between the two headlands from the west beach.
      const drift = smooth(0, 9.2, t - at);
      const eye = v(-203.56 + 0.916 * drift, 1.343 + 0.297 * drift, 21.34 + 1.77 * drift);
      const mid = target.clone().lerp(v(-162, 7.68, 13.8), 0.416);
      return place(eye, mid, 34.68, false);
    }
    case 'underpass':
      return place(track(-15.27, 2.28, 1.26 + 1.73 * k), track(1.1, 0, 3.38), 46.5);
    case 'riverbank': {
      // The road cuts diagonally under two arches. Ease down into the lane
      // while the camera is passing beneath the railway.
      const distance = Math.abs(map.paths.camper.at(obj.userData.meters - 10.47).z + 119);
      const open = smooth(9, 43, distance);
      return place(
        track(-10.47, 0.83 + 2.33 * open, 3.23 + (2.87 + 2.4 * k) * open),
        track(0.972, 0, 1.36),
        39.4
      );
    }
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
      return place(v(-166 - 12 * k, 33 + 12 * k, p.z + 23), target, 36.1);
    case 'mill': {
      if (id === 'camper') {
        const eye = track(-23.49 - 6.14 * k, 3.39 + 5.75 * k, 11.15 + 3.1 * k);
        const sail = v(-234, 18.1, -50).sub(eye).normalize();
        const van = target.clone().sub(eye).normalize();
        return place(eye, eye.clone().add(van.lerp(sail, 0.558)), 47.8);
      }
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
