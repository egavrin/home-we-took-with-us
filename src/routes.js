export const DURATION = 180;
export const PARKED = 150;
export const STILL = 171.2;
export const CABIN_FADE = PARKED + 4.2;
export const VIEW_BLEND = 1.23;
export const clamp = (x) => Math.max(0, Math.min(1, x));

export function smooth(a, b, x) {
  const p = clamp((x - a) / (b - a));
  return p * p * (3 - 2 * p);
}

// The integral of smoothstep keeps velocity and acceleration continuous at every join.
export function ramp(x) {
  if (x <= 0) return 0;
  if (x >= 1) return x - 0.5;
  return x ** 3 * (1 - 0.5 * x);
}

export function distance(time, length) {
  const t = Math.min(time, PARKED);
  const moving = 13 * ramp((t - 2) / 13) - 45 * ramp((t - 105) / 45);
  return (moving * length) / 119;
}

export function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function voyage(id, subject, arrived, gallery, print) {
  const cabin =
    subject === 'train' ? 'train' : ['camper', 'balloon', 'auto'].includes(subject) ? 'camper' : 'boat';
  return {
    id,
    subject,
    arrived,
    gallery,
    print,
    cabin,
    arrival: id + '-end',
    endless: id === 'world'
  };
}
export const routes = {
  beacon: {
    ...voyage('beacon', 'camper', 'Огонёк у окна', ['birds', 'flower'], 'river'),
    departure: 'sunset',
    arrival: 'sunset-end',
    skyMap: 'afterlight'
  },
  brook: {
    ...voyage('brook', 'boat', 'Наш бумажный кораблик', ['bouquet', 'sunset'], 'river'),
    departure: 'rain',
    arrival: 'boat-end',
    skyMap: 'sea-clouds'
  },
  bread: {
    ...voyage('bread', 'camper', 'Завтрак в пути', ['bouquet', 'flower'], 'forest'),
    departure: 'apples',
    arrival: 'apples-end'
  },
  depot: { ...voyage('depot', 'camper', 'Паровоз дома', ['birds', 'flower'], 'train') },
  apples: { ...voyage('apples', 'camper', 'Пирог к чаю', ['bouquet', 'sunset'], 'forest') },
  cinema: {
    ...voyage('cinema', 'camper', 'Зажигаем ночник', ['birds', 'flower'], 'forest'),
    skyMap: 'afterlight'
  },
  paint: { ...voyage('paint', 'camper', 'Цветочек с нами', ['birds', 'flower'], 'lake') },
  wings: { ...voyage('wings', 'camper', 'Мы дома', ['birds', 'bouquet'], 'lake'), skyMap: 'sea-clouds' },
  rain: {
    ...voyage('rain', 'camper', 'Мы у реки', ['birds', 'sunset'], 'river'),
    skyMap: 'afterlight',
    railAt: 70.05
  },
  river: {
    ...voyage('river', 'camper', 'Мы приехали', ['birds', 'sunset']),
    arrival: 'end',
    skyMap: 'afterlight'
  },
  forest: {
    ...voyage('forest', 'camper', 'Мы приехали', ['flower', 'birds']),
    arrival: 'end',
    timber: 0.56,
    seed: 92064
  },
  lake: { ...voyage('lake', 'camper', 'Мы приехали', ['bouquet', 'sunset']), arrival: 'end', mountains: 1 },
  sunset: {
    ...voyage('sunset', 'camper', 'Мы приехали', ['birds', 'bouquet']),
    coast: true,
    skyMap: 'sea-clouds'
  },
  train: {
    ...voyage('train', 'train', 'Мы приехали', ['birds', 'flower']),
    seed: 79635,
    railAt: 93.88,
    berth: [0, 0.82, 2.16]
  },
  boat: {
    ...voyage('boat', 'boat', 'Мы приплыли', ['bouquet', 'sunset']),
    berth: [0, -0.085, 0.21],
    skyMap: 'sea-clouds'
  },
  world: voyage('world', 'auto', '', ['birds', 'flower'], 'river'),
  balloon: voyage('balloon', 'balloon', 'Мы прилетели', ['flower', 'birds'], 'train'),
  dive: voyage('dive', 'dive', 'Мы приплыли', ['sunset', 'bouquet'], 'boat'),
  plane: voyage('plane', 'plane', 'Мы прилетели', ['birds', 'sunset'], 'lake'),
  aurora: voyage('aurora', 'train', 'Мы приехали', ['birds', 'flower'], 'train'),
  emerald: voyage('emerald', 'camper', 'Мы приехали', ['bouquet', 'sunset'], 'boat')
};
