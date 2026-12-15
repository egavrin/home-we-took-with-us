export const DURATION = 180;
export const PARKED = 150;
export const STILL = 171.2;
export const CABIN_FADE = PARKED + 4.2;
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

export function distance(time, route) {
  const t = Math.min(route.pace?.(time) ?? time, PARKED);
  const moving = 13 * ramp((t - 2) / 13) - 45 * ramp((t - 105) / 45);
  return (moving * route.length) / 119;
}

export function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const river = {
  id: 'river',
  seed: 3517,
  bridge: 276,
  length: 542,
  width: 2.55,
  water: -0.52,
  gallery: ['birds', 'sunset'],
  sun: [0.485, 0.213], // azimuth, elevation
  dusk: [0.071, 0.118, 0.68], // change in bearing, fall in elevation, loss of direct light
  haze: [0.709, 0.706, 0.657],
  sky: [0.33, 0.525, 0.694],
  fog: 0.0032,
  grass: [0.48, 0.507, 0.212],
  timber: 0,
  mountains: 0,
  sunlight: 3.64,
  path(s) {
    return (
      7.7 * Math.sin(s / 44 + 0.84) -
      3.7 * Math.sin(s / 25 - 0.16) +
      4.2 * Math.sin(s / 62 + 0.4) +
      19 * (ramp((s - this.length + 50) / 46) - ramp((s - this.length - 5) / 46))
    );
  },
  road(s) {
    return 0.158 + 0.155 * Math.sin(s / 51 + 0.6) + 0.072 * Math.cos(s / 27);
  },
  bank(s) {
    const apron = smooth(this.length - 55, this.length - 8, s);
    return (
      7.64 +
      1.53 * Math.sin(s / 20) +
      1.08 * Math.sin(s / 9 + 0.6) +
      0.37 * Math.sin(s / 3.27) +
      0.19 * Math.cos(s / 1.67) +
      1.55 * apron -
      27 * (ramp((s - this.length + 8) / 23) - ramp((s - this.length - 16) / 23))
    );
  },
  ground(d, s) {
    const level = this.road(s);
    const shoulder = smooth(this.width - 0.14, this.width + 2.9, Math.abs(d));
    const inland = smooth(4.2, 38, -d);
    const lumps =
      0.158 * Math.sin(s / 7 + 0.48 * d) +
      0.146 * Math.cos(s * 0.206 - d * 0.6) +
      0.058 * Math.sin(s * 0.43 + 0.86 * d);
    const hill = inland * (5.42 + 2.78 * Math.cos(s * 0.026 + d / 22) + 1.43 * Math.sin(d / 5 + s * 0.044));
    const soil = level + hill + shoulder * (0.1 + lumps) - 0.026 * Math.min(1, d * d * 0.15);
    const shore = smooth(-3.29, 1.63, d - this.bank(s));
    return soil * (1 - shore) + (this.water - 0.78) * shore;
  },
  opposite(s) {
    return (
      148 +
      42 * Math.sin(s / 142) +
      19 * Math.sin(s / 63 + 0.9) -
      205 * smooth(this.length + 57, this.length + 268, s)
    );
  },
  farGround(x, s) {
    const d = x - this.opposite(s);
    const top = 5 + 2.52 * Math.sin(s * 0.018 + x * 0.045) + 2.96 * Math.cos(s * 0.047 - x * 0.026);
    return (
      this.water -
      1.6 +
      smooth(-4, 7, d) * 2.12 +
      smooth(0, 79, d) * (top + 3) +
      smooth(18, 158, d) * (9 + 5 * Math.sin(x * 0.038 + s * 0.026))
    );
  }
};

const forest = {
  id: 'forest',
  seed: 92064,
  length: 486,
  width: 3.17,
  water: -1.32,
  creek: 292,
  pace(t) {
    // Ease through the meltwater. Rejoin the normal pace before the creek.
    return t + 3.54 * (smooth(2, 22, t) - 2 * smooth(18, 42, t) + smooth(38, 63, t));
  },
  stream(d) {
    return this.creek + 1.57 * Math.sin(d * 0.236) - 0.73 * Math.sin(d * 0.612) - 0.065 * d;
  },
  gallery: ['flower', 'birds'],
  sun: [0.545, 0.309],
  dusk: [-0.133, 0.147, 0.73],
  haze: [0.733, 0.757, 0.663],
  sky: [0.36, 0.584, 0.739],
  fog: 0.00648,
  grass: [0.365, 0.52, 0.196],
  timber: 0.56,
  mountains: 0,
  sunlight: 3.13,
  path(s) {
    return (
      8.6 * Math.sin(s / 41 + 0.47) +
      4 * Math.cos(s / 27) +
      4.8 * Math.sin(s / 63 + 0.93) -
      3.1 * Math.cos(s / 32 - 0.58)
    );
  },
  road(s) {
    return 0.69 + 0.38 * Math.cos(s / 48) + 0.266 * Math.sin(s / 31 - 0.37) + 0.217 * Math.cos(s / 98);
  },
  clearing(d, s) {
    const ahead = s - this.length;
    return 1 - smooth(26, 53, Math.hypot((d - 3 - ahead * 0.193) * 0.972, ahead * 0.87));
  },
  ground(d, s) {
    const radius = Math.abs(d);
    const edge = smooth(this.width - 0.14, this.width + 4.4, radius);
    const tuft =
      0.164 * Math.cos(s / 4 + d * 0.63) +
      0.093 * Math.sin(s * 0.591 - d * 0.17) +
      0.25 * Math.sin(d * 0.612 + s * 0.17);
    const rise = (1 - 0.92 * this.clearing(d, s)) * smooth(4, 36, radius);
    const ground =
      this.road(s) +
      edge * (0.132 + tuft * (1 - 0.64 * this.clearing(d, s))) +
      rise * (3.74 + 1.93 * Math.sin(s / 24 + d / 13) + 1.28 * Math.cos(s / 14 - d / 6)) +
      smooth(24, 132, radius) * (9 + 4 * Math.sin(s / 52 + d * 0.024));
    const wet = 1 - smooth(2.12, 6.65, Math.abs(s - this.stream(d)));
    const gorge = wet * smooth(-44, -36, d) * (1 - smooth(13, 20, d));
    return ground + (this.water - 0.86 - ground) * gorge;
  }
};

const lake = {
  id: 'lake',
  seed: 15068,
  length: 595,
  width: 2.69,
  water: 0,
  gallery: ['bouquet', 'sunset'],
  sun: [0.532, 0.226],
  dusk: [0.082, 0.094, 0.74],
  haze: [0.712, 0.75, 0.797],
  sky: [0.281, 0.522, 0.749],
  fog: 0.00152,
  grass: [0.612, 0.581, 0.292],
  timber: 0,
  mountains: 1,
  sunlight: 3.96,
  path(s) {
    return (
      11.42 * Math.cos(s / 58 + 0.15) -
      5.6 * Math.sin(s / 39 + 1.464) +
      6.32 * Math.sin(s / 71) +
      21 * (ramp((s - this.length + 75) / 64) - ramp((s - this.length - 5) / 64))
    );
  },
  road(s) {
    return 8.39 + 1.82 * Math.cos(s / 87 - 0.26) + 1.28 * Math.sin(s / 57 - 0.66);
  },
  bank(s) {
    return 78 + 15.2 * Math.sin(s / 63) + 10.6 * Math.cos(s / 29);
  },
  ground(d, s) {
    const radius = Math.abs(d),
      level = this.road(s);
    const shoulder = smooth(this.width - 0.15, this.width + 4.35, radius);
    const tuft =
      0.141 * Math.cos(d * 0.448 + s * 0.218) +
      0.157 * Math.sin(d * 0.282 - s * 0.142) +
      0.058 * Math.cos(d * 0.83 + s * 0.513);
    const inland =
      smooth(3, 79, -d) * (13.3 + 6.78 * Math.cos(s / 62 + d / 24) + 4.19 * Math.sin(s / 28 - d / 35));
    const swale = 0.5 + 0.5 * Math.sin(s / 39 + 0.6);
    const hill =
      smooth(3, 24, d) *
      (1 - smooth(22, 67, d)) *
      (1 - smooth(this.length - 94, this.length - 23, s)) *
      (0.49 + 5.33 * swale * swale + 1.41 * Math.cos(d / 13 + s / 33));
    const meadow = level + inland + hill + shoulder * tuft;
    const side = smooth(-4, this.bank(s) - 5, this.bank(s) - d);
    const rise = Math.min(1, Math.max(0, 1 - (s - this.length + d * 0.37 - 5.67) / 56));
    const apron = rise ** 1.254;
    return (meadow + 1.6) * Math.min(apron, side) - 1.6;
  },
  opposite(s) {
    return (
      389 +
      49 * Math.sin(s * 0.013) +
      27 * Math.cos(s / 46) -
      489 * smooth(this.length + 251, this.length + 513, s)
    );
  },
  farGround(x, s) {
    const d = x - this.opposite(s);
    return (
      -2 +
      smooth(-3, 9, d) * 3 +
      smooth(0, 122, d) * (13 + 6 * Math.sin(s / 71 - x / 46) + 3.5 * Math.sin(s / 28 + x / 79)) +
      smooth(78, 267, d) * (13 + 4 * Math.cos(s / 31))
    );
  }
};

const sunset = {
  id: 'sunset',
  seed: 64729,
  length: 590,
  width: 2.64,
  water: 0,
  gallery: ['birds', 'bouquet'],
  arrival: 'sunset-end',
  coast: { islandX: 89, islandAhead: 71 },
  sun: [0.423, 0.151],
  dusk: [0.101, 0.141, 0.716],
  haze: [0.827, 0.609, 0.532],
  sky: [0.294, 0.376, 0.568],
  skyMap: 'sea-clouds',
  fog: 0.00244,
  grass: [0.615, 0.523, 0.233],
  timber: 0,
  mountains: 0,
  sunlight: 3.31,
  path(s) {
    // Two shallow bays. At the point the lane turns out to face the water.
    const bend = 7.13 * Math.sin(s / 50 + 0.42) - 4.38 * Math.cos(s / 28 + 0.65) + 6.05 * Math.sin(s / 87);
    return bend + 18.34 * (ramp((s - 528) / 58) - ramp((s - 592) / 58));
  },
  road(s) {
    return 3.62 + 1.31 * Math.cos(s / 72 + 0.53) + 0.71 * Math.cos(s / 31 - 0.33) - 1.04 * Math.sin(s / 45);
  },
  bank(s) {
    return (
      15.5 +
      5.31 * Math.cos(s / 43 - 0.34) +
      2.88 * Math.sin(s / 16) +
      1.12 * Math.sin(s / 6.42 + 0.71) +
      0.58 * Math.cos(s / 2.37)
    );
  },
  ground(d, s) {
    const radius = Math.abs(d);
    const shoulder = smooth(this.width - 0.1, 5.46, radius);
    const grass =
      0.128 * Math.sin(d * 0.732 + s * 0.398) +
      0.117 * Math.sin(s / 6 - d * 0.58) +
      0.074 * Math.sin(d * 0.981 + s / 5);
    const dunes =
      smooth(4.5, 37, -d) * (4.72 + 1.87 * Math.sin(s / 27 + d / 16) + 1.46 * Math.cos(s / 13 - d / 7));
    const hills =
      smooth(32, 129, -d) * (8.59 + 5.9 * Math.sin(s / 67 + d / 34) + 4.76 * Math.sin(s / 30 - d / 14));
    const y = this.road(s) + shoulder * (grass + 0.022) + dunes + hills;
    const sand = smooth(Math.max(3.82, this.bank(s) * 0.29), this.bank(s) + 3.1, d);
    const cape = smooth(this.length + 4, this.length + 26, s + d * 0.36);
    return (y + 0.925) * (1 - sand) * (1 - cape) - 0.925;
  }
};

const train = {
  id: 'train',
  seed: 79635,
  length: 773,
  width: 1.64,
  water: 0,
  gallery: ['birds', 'flower'],
  arrival: 'train-end',
  views: { 1: 'У окна', 4: 'В купе' },
  berth: [0, 0.82, 2.16],
  viaduct: [222, 482],
  sun: [-0.69, 0.294],
  dusk: [0.19, 0.169, 0.69],
  haze: [0.729, 0.79, 0.863],
  sky: [0.267, 0.518, 0.82],
  fog: 0.00189,
  grass: [0.62, 0.51, 0.247],
  timber: 0,
  mountains: 1,
  sunlight: 3.91,
  path(s) {
    const bend = 17.8 * Math.sin(s / 87 - 0.26) - 7.92 * Math.cos(s / 44 + 0.32);
    return bend + (24.96 - bend) * smooth(665, 723, s);
  },
  road(s) {
    return 12.98 + 4.42 * smooth(22, 218, s) + 3.53 * smooth(493, 734, s);
  },
  ground(d, s) {
    const lane = Math.abs(d);
    const hills = 3.2 + 2.6 * Math.cos(s / 37 - d / 28) + 1.18 * Math.sin(s / 18 + d / 7);
    const crest =
      smooth(4.5, 26, lane) * hills + smooth(32, 155, lane) * (12 + 6 * Math.sin(s / 51 + d / 22));
    const stations =
      (1 - smooth(24, 56, Math.min(Math.abs(s), Math.abs(s - this.length)))) * (1 - smooth(12, 21, lane));
    const shelf = this.road(s) - 0.276 - 0.29 * smooth(1.48, 2.4, lane);
    const y =
      shelf +
      (1 - stations) *
        (crest +
          smooth(2.4, 6, lane) *
            (0.24 * Math.cos(s * 0.26 + d * 0.53) + 0.183 * Math.sin(s * 0.64 - d * 0.32)));
    const along = s + 0.18 * d + Math.min(1, lane / 21) * 8.4 * Math.sin(d * 0.144 + s * 0.029);
    const [a, b] = this.viaduct;
    const bend =
      21 * Math.sin(s * 0.052 + d * 0.008) +
      10 * Math.sin(s * 0.106 - d * 0.004) +
      3.62 * Math.cos(s * 0.206);
    const inlet =
      smooth(a + 2, a + 38, along) * (1 - smooth(b - 38, b - 2, along)) * (1 - smooth(72, 153, lane + bend));
    return y * (1 - inlet) - 3.5 * inlet;
  }
};

const boat = {
  id: 'boat',
  seed: 53793,
  length: 450,
  width: 0,
  water: 0,
  gallery: ['bouquet', 'sunset'],
  islands: [
    [36, 106, 14, 4.7],
    [-29, 168, 12, 4.3],
    [56, 216, 24, 7.2],
    [-51, 241, 16, 4.7]
  ],
  arrival: 'boat-end',
  views: { 1: 'У штурвала', 4: 'В каюте' },
  berth: [0, -0.085, 0.21],
  sun: [-0.48, 0.135],
  dusk: [0.11, 0.22, 0.91],
  skyMap: 'sea-clouds',
  haze: [0.714, 0.636, 0.733],
  sky: [0.247, 0.429, 0.743],
  fog: 0.00247,
  grass: [0.41, 0.487, 0.217],
  timber: 0,
  mountains: 0,
  sunlight: 3.18,
  path(s) {
    const bend = 10.245 * Math.sin(s / 46 + 0.26) - 6.511 * Math.cos(s / 31 - 0.26) + 7.26 * Math.sin(s / 83);
    return bend + (-12.3 - bend) * smooth(392, 444, s);
  },
  road() {
    return this.water;
  },
  shore(sign, s) {
    const sea = smooth(27, 128, s) * (1 - smooth(218, 321, s));
    const channel = 18.9 + (9.1 + 4.8 * sign) * Math.sin(s / 47) + 5.2 * Math.sin(s / 18 + sign * 0.92);
    const land = Math.max(12.4, channel + sea * (82.4 + 33.8 * sign + 25 * Math.cos(s * 0.077)));
    const cover = smooth(358, 424, s);
    return land * (1 - cover) + (sign > 0 ? 14.4 : 47 + 11 * Math.cos(0.091 * s)) * cover;
  },
  ground(d, s) {
    const sign = d < 0 ? -1 : 1;
    const beyond = Math.max(Math.abs(d) - this.shore(sign, s), s - this.length - 33, -s - 68);
    const ripple = Math.sin(0.421 * s + 0.65 * d) * 0.44 + Math.sin(0.21 * d - 0.203 * s) * 0.87;
    const cove = beyond + 1.86 * ripple;
    const rock =
      smooth(1.5, 26, beyond) * (4.1 + 2.3 * Math.sin(s / 16 + d / 13) + 1.4 * Math.cos(s / 5 + d / 6));
    const hill =
      smooth(12, 106, beyond) * (16 + 7 * Math.cos(s / 45 - d / 21) + 4 * Math.cos(s / 22 + d / 39));
    let y = -2.35 + 3.46 * smooth(-4.3, 4.1, cove) + (rock + 0.46 * ripple) * smooth(0, 7, beyond) + hill;
    if (s > 87 && s < 267 && y < 1) {
      for (const [x, z, r, h] of this.islands) {
        const dist = Math.hypot(d - x, (s - z) * 0.81) + ripple * 1.927;
        y = Math.max(y, -2.36 + (h + 2.36) * (1 - smooth(0.047, 1.17, dist / r)));
      }
    }
    return y;
  }
};

function voyage(id, subject, arrived, gallery, print) {
  const cabin = id === 'aurora' ? 'train' : subject === 'camper' || subject === 'balloon' ? 'camper' : 'boat';
  return {
    id,
    subject,
    arrived,
    gallery,
    print,
    cabin,
    arrival: id + '-end',
    endless: id === 'world',
    views: ['Кино', 'От первого лица', 'Следом', 'Спереди', 'В домике', 'Общий план']
  };
}
export const routes = {
  river,
  forest,
  lake,
  sunset,
  train,
  boat,
  world: voyage('world', 'auto', '', ['birds', 'flower'], 'river'),
  balloon: voyage('balloon', 'balloon', 'Мы прилетели', ['flower', 'birds'], 'train'),
  dive: voyage('dive', 'dive', 'Мы приплыли', ['sunset', 'bouquet'], 'boat'),
  plane: voyage('plane', 'plane', 'Мы прилетели', ['birds', 'sunset'], 'lake'),
  aurora: voyage('aurora', 'train', 'Мы приехали', ['birds', 'flower'], 'train'),
  emerald: voyage('emerald', 'camper', 'Мы приехали', ['bouquet', 'sunset'], 'boat')
};
