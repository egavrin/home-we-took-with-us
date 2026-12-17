import { watchLight, wayUp } from './beacon.js';
import { afterShower, waterMill } from './brook.js';
import { breakfast } from './breakfast.js';
import { crossing } from './crossing.js';
import { fair } from './fair.js';
import { skywatch } from './skywatch.js';
import { shelters } from './shelters.js';
import { homeward } from './homeward.js';
import { neighbours } from './neighbours.js';
import { livingDrawings } from './paint.js';
import { seaWings } from './wings.js';
import { afterRain } from './rain.js';
import { roundhouse } from './roundhouse.js';
import { lastTrain } from './depot.js';
import { appleTrain } from './apples.js';
import { westPier } from './jetty.js';
import { sailCinema } from './cinema.js';

const films = {
  beacon: {
    build: watchLight,
    cuts: [
      [0, 'front', 'camper'],
      [8.71, 'tender', null, 'boat'],
      [17.71, 'cargo', null, 'boat'],
      [26.92, 'headland', null, 'boat'],
      [35.34, 'berth', null, 'boat'],
      [42.25, 'takeLight', null, 'boat'],
      [49.62, 'gangway'],
      [58.44, 'switchback'],
      [68.88, 'steep'],
      [79.7, 'helix'],
      [90.86, 'lastSteps'],
      [100.41, 'socket'],
      [109.27, 'lanternOn'],
      [119.61, 'goldTrain', null, 'train'],
      [129.09, 'warmVillage'],
      [138.7, 'glimmer'],
      [147.91, 'littleLight'],
      [155.3, 'room', 'camper']
    ]
  },
  brook: {
    build: afterShower,
    cuts: [
      [0, 'mill'],
      [8.44, 'spout'],
      [17.02, 'front', 'camper'],
      [26.56, 'paddle'],
      [34.39, 'maker'],
      [43.12, 'sliding'],
      [51.23, 'alongside'],
      [61.33, 'ripples'],
      [71.46, 'belowMill'],
      [80.17, 'meetShip', null, 'boat'],
      [88.68, 'hoop', null, 'boat'],
      [99.2, 'scoop', null, 'boat'],
      [109.16, 'porthole', null, 'boat'],
      [117.64, 'drying', null, 'boat'],
      [127.18, 'shore', 'boat'],
      [137.04, 'returnWave'],
      [145.76, 'pillow', null, 'boat'],
      [155.3, 'room', 'boat']
    ]
  },
  bread: {
    build: breakfast,
    cuts: [
      [0, 'shuttersUp'],
      [8.7, 'baker'],
      [16.4, 'crumble'],
      [24.9, 'greeting'],
      [32.43, 'load'],
      [41.38, 'pedal'],
      [50.94, 'courtyard'],
      [60.2, 'front', 'train'],
      [68.33, 'arrivalBread', null, 'train'],
      [77.1, 'openSash', null, 'train'],
      [85.35, 'hamper', null, 'train'],
      [94.1, 'share', null, 'train'],
      [103.77, 'breakfast', null, 'train'],
      [114.7, 'returnBread', null, 'train'],
      [123.68, 'basketHome'],
      [132.68, 'follow', 'train'],
      [142.12, 'picnic'],
      [155.3, 'room', 'camper']
    ]
  },
  paint: {
    build: livingDrawings,
    cuts: [
      [0, 'paperbox'],
      [9, 'jetty'],
      [18, 'launch'],
      [25.67, 'petals'],
      [32, 'follow', 'camper'],
      [39, 'print'],
      [45, 'bloom'],
      [56.49, 'carpet'],
      [65.5, 'seat', 'camper'],
      [73.62, 'gable'],
      [81.02, 'passing'],
      [87.13, 'painted'],
      [96.73, 'skyline'],
      [107.6, 'pair'],
      [114.69, 'flutter'],
      [124.06, 'passenger'],
      [131.59, 'nestle'],
      [144.96, 'flight'],
      [153.18, 'nightlight'],
      [162.89, 'morning']
    ]
  },
  cinema: {
    build: sailCinema,
    cuts: [
      [0, 'patch'],
      [8.3, 'front', 'camper'],
      [16.7, 'causeway'],
      [25.18, 'case'],
      [32.411, 'raising'],
      [41.38, 'knot'],
      [48.89, 'waiting'],
      [53.7, 'tieUp', null, 'boat'],
      [60.87, 'passage'],
      [67.113, 'circles'],
      [76, 'reels'],
      [84.9, 'show'],
      [94, 'turnHeads'],
      [102.68, 'answer'],
      [111.6, 'flippers'],
      [122.73, 'basket'],
      [131, 'memory'],
      [138.8, 'moth'],
      [146.64, 'ears'],
      [158.413, 'curtain']
    ]
  },
  apples: {
    build: appleTrain,
    cuts: [
      [0, 'orchard'],
      [9.79, 'stem'],
      [19.3, 'harvest'],
      [29, 'follow', 'train'],
      [38, 'whistle', null, 'train'],
      [49, 'buffet'],
      [59.6, 'brass'],
      [66, 'tumble'],
      [76.76, 'rescue'],
      [84.77, 'steps'],
      [92.948, 'give'],
      [101.79, 'crust'],
      [108.5, 'serve'],
      [118, 'salute'],
      [130, 'leaving', null, 'train'],
      [140.08, 'tray'],
      [156, 'room', 'camper']
    ]
  },
  depot: {
    build: lastTrain,
    cuts: [
      [0, 'window'],
      [8, 'follow', 'train'],
      [17, 'approach', null, 'train'],
      [27, 'platform', null, 'train'],
      [36, 'passengers', null, 'train'],
      [43.5, 'detach', null, 'train'],
      [53, 'bridge', null, 'train'],
      [64, 'turn', null, 'train'],
      [76, 'reverse', null, 'train'],
      [88, 'bedside'],
      [102, 'wheels', null, 'train'],
      [114, 'tools', null, 'train'],
      [123, 'peg', null, 'train'],
      [132, 'lamp', null, 'train'],
      [140, 'kitten', null, 'train'],
      [151, 'window'],
      [161, 'blanket']
    ]
  },
  wings: {
    build: seaWings,
    cuts: [
      [0, 'model'],
      [9.25, 'runway', null, 'plane'],
      [19, 'seat', 'plane'],
      [29.5, 'aloft', null, 'plane'],
      [41.3, 'wing', 'plane'],
      [48.2, 'glance', null, 'plane'],
      [55, 'ivory', null, 'boat'],
      [62.14, 'below', null, 'dive'],
      [67.8, 'parallel', null, 'plane'],
      [74.2, 'watched', null, 'boat'],
      [81.34, 'breaching', null, 'boat'],
      [90, 'copy', null, 'dive'],
      [99.3, 'trailing', null, 'dive'],
      [108.34, 'homebank'],
      [116, 'landing', 'plane'],
      [127.8, 'return', null, 'plane'],
      [142, 'sketch'],
      [156, 'room', 'camper']
    ]
  },
  rain: {
    build: afterRain,
    cuts: [
      [0, 'seat', 'camper'],
      [7.43, 'bead'],
      [15.63, 'follow', 'camper'],
      [23, 'rolling'],
      [33, 'willows'],
      [43, 'bank'],
      [55, 'drop'],
      [64, 'pool'],
      [112, 'carriage'],
      [122, 'farewell'],
      [135, 'shore', 'camper'],
      [147, 'sketch'],
      [161, 'room', 'camper']
    ]
  }
};

// A named close view can share a dissolve with any of the travelling cameras.
// All views, including the previous one, sample the same world clock.
export function episodeSequence(id) {
  return films[id]?.cuts.map(([at, shot, subject, aboard = 'camper'], i) => ({
    at,
    shot,
    id: subject || aboard,
    side: i % 2 ? 1 : -1,
    episode: subject ? null : id,
    story: !subject
  }));
}

export function episodes(scene, route, map, u, crew, events, port, maps, compact, wildlife, height) {
  const built = {};
  const context = { scene, route, map, u, crew, events, port, maps, compact, wildlife, height, sets: built };
  built.apples = appleTrain(context);
  built.station = roundhouse(context);
  built.crossing = crossing(context);
  built.pier = westPier(context);
  built.mill = waterMill(context);
  context.stair = wayUp(scene, port.materials, events.tales.lights.gallery.keeper.root.position.y, map);
  built.shelters = shelters(context);
  for (const [id, film] of Object.entries(films)) {
    if (id !== 'apples' && (route.id === id || route.endless)) built[id] = film.build(context, built.apples);
  }
  if (route.endless) {
    built.neighbours = neighbours(context, built);
    built.homeward = homeward(context);
    built.skywatch = skywatch(context);
    built.fair = fair(context, built.apples);
  }
  return built;
}
