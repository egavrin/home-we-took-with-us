import { DURATION, smooth } from '../routes.js';
import { DAY, bearing, coast, radius } from './map.js';

// Nine mono loops share one local file. Each has a quarter second of guard audio
// at either end for the MP3 decoder. Lengths vary so their details drift apart.
const tracks = {
  wind: 25,
  water: 23,
  rain: 19,
  road: 13,
  rail: 17,
  timber: 15,
  room: 21,
  cafe: 19,
  deep: 23
};
const cafeShots = new Set([
  'shuttersUp',
  'crumble',
  'load',
  'baker',
  'basketHome',
  'buffet',
  'brass',
  'tumble',
  'rescue',
  'give',
  'crust',
  'serve',
  'tray'
]);
const indoor = new Set([
  'room',
  'drying',
  'porthole',
  'bedside',
  'blanket',
  'peg',
  'lamp',
  'kitten',
  'tools',
  'curtain'
]);

// No canvas is needed when listening with the screen off. Follow the main
// traveller and the natural departure, rain clearing and arrival of that story.
export function listening(route, time) {
  const { id, subject, endless } = route;
  const t = endless ? time % DAY : time;
  const atSea = subject === 'boat' || id === 'wings' || id === 'plane' || id === 'dive';
  const moving = endless ? 0.62 : smooth(0, 15, t) * (1 - smooth(112, 150, t));
  const rain = id === 'rain' || id === 'paint' || id === 'brook' ? 1 - smooth(18, 53, t) : 0;
  const dip = id === 'dive' ? smooth(2, 14, t) - smooth(140, 153, t) : 0;
  const inside = endless ? 0.11 : smooth(143, 162, t);
  const bay = endless ? 0.43 + 0.32 * Math.sin(t * 0.09) : atSea || id === 'river' ? 0.72 : 0.145;
  const rail =
    id === 'bread'
      ? smooth(24, 44, t) - smooth(62, 74, t) + smooth(131, 146, t) - smooth(148, 162, t)
      : subject === 'train'
        ? moving
        : endless
          ? 0.37 * (1 + Math.cos(t * 0.055))
          : 0;
  return {
    wind: 0.32 * (1 - dip),
    water: bay * (1 - dip),
    rain,
    road: subject === 'camper' && id !== 'bread' ? moving * 0.68 : 0,
    rail,
    timber: 0.42 * bay,
    room: 0.065 + 0.46 * inside,
    deep: dip,
    cafe:
      id === 'bread'
        ? 0.68 * (1 - smooth(34, 49, t))
        : id === 'apples'
          ? smooth(45, 59, t) - smooth(112, 126, t)
          : 0,
    cutoff: 5600 - 4800 * Math.max(dip, inside),
    roadPan: 0,
    railPan: 0,
    waterPan: 0,
    roadRate: 0.74 + 0.32 * moving,
    railRate: 0.82 + 0.23 * moving
  };
}

// Read the actual eye and right vector of each composed shot, including a manual
// camera. Mix its acoustic perspective with the preceding one during a dissolve.
export function microphone(time, camera, take, crew, map, u, previous, blend) {
  const eye = camera.position,
    right = camera.matrixWorld.elements;
  const { camper, boat, train } = crew.subject;
  const distance = (obj) => eye.distanceTo(obj.position);
  const near = (obj, extent) => 1 - smooth(3, extent, distance(obj));
  const pan = (obj) => {
    const { x, z } = obj.position;
    return (0.78 * (right[0] * (x - eye.x) + right[2] * (z - eye.z))) / Math.max(4, distance(obj));
  };
  const pace = (id, max) => smooth(0.06, max, map.meters(id, time + 0.5) - map.meters(id, time - 0.5));
  const deep = take.id === 'dive' && take.shot !== 'room';
  const cafe = cafeShots.has(take.shot);
  const room = indoor.has(take.shot);
  const inside = room || take.shot === 'seat' || take.shot === 'wing';
  const outside = deep ? 0.019 : room ? 0.285 : inside ? 0.52 : 1;
  const rolling = pace('camper', 7);
  const wheels = pace('train', 9);
  const beach = Math.max(0, radius(eye.x, eye.z) - coast(bearing(eye.x, eye.z)));
  const shore = Math.max(near(boat, 47), 1 - smooth(2, 31, Math.hypot(beach, eye.y)));
  const tone = {
    wind: outside * (0.158 + 0.245 * u.breeze.value) * (1 - 0.52 * u.night.value),
    water: outside * (0.043 + 0.68 * shore),
    rain: (inside ? 0.55 : outside) * u.rain.value,
    road: outside * near(camper, 36) * 0.94 * rolling,
    rail: outside * near(train, 83) * 0.95 * wheels,
    timber: outside * near(boat, 21) * (0.32 + 0.35 * u.speed.value),
    room: deep ? 0 : room ? 0.68 : inside || cafe ? 0.41 : 0.025,
    cafe: cafe ? 0.65 : 0,
    deep: deep ? 0.85 : 0,
    cutoff: deep ? 523 : room ? 1265 : inside ? 2360 : 7210,
    roadPan: pan(camper),
    railPan: pan(train),
    waterPan: pan(boat),
    roadRate: 0.71 + 0.41 * rolling,
    railRate: 0.61 + 0.54 * wheels
  };
  if (previous) for (const key in tone) tone[key] = previous[key] + blend * (tone[key] - previous[key]);
  return tone;
}

export function harbourSound(ctx, bank, destination, epoch, endless) {
  const filter = ctx.createBiquadFilter(),
    tail = ctx.createGain();
  filter.type = 'lowpass';
  filter.Q.value = -1;
  filter.connect(tail).connect(destination);
  const start = Math.max(epoch, ctx.currentTime);
  const age = start - epoch;
  if (!endless && age >= DURATION - 0.7) return () => {};
  tail.gain.setValueAtTime(0, start);
  const reach = endless ? 1 : 1 - smooth(DURATION - 14, DURATION - 0.7, age);
  tail.gain.linearRampToValueAtTime(reach, start + 1.65 * reach);
  if (!endless) {
    if (age < DURATION - 14.65) tail.gain.setValueAtTime(1, epoch + DURATION - 13);
    tail.gain.linearRampToValueAtTime(0, epoch + DURATION - 0.7);
  }
  let at = 0.25;
  const channels = [];
  for (const [name, length] of Object.entries(tracks)) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    gain.gain.value = 0;
    source.buffer = bank;
    source.loopStart = at;
    source.loopEnd = at + length;
    source.loop = true;
    source.connect(gain).connect(pan).connect(filter);
    source.start(start, at + (age % length));
    if (!endless) source.stop(epoch + DURATION);
    channels.push({ name, source, gain, pan });
    at += length + 0.5;
  }
  let last = -Infinity;
  return (tone, seconds) => {
    if (seconds - last < 0.106) return;
    last = seconds;
    const when = epoch + seconds;
    filter.frequency.setTargetAtTime(tone.cutoff, when, 0.224);
    for (const { name, source, gain, pan } of channels) {
      gain.gain.setTargetAtTime(tone[name], when, 0.24);
      if (name + 'Pan' in tone) pan.pan.setTargetAtTime(tone[name + 'Pan'], when, 0.183);
      if (name + 'Rate' in tone) source.playbackRate.setTargetAtTime(tone[name + 'Rate'], when, 0.37);
    }
  };
}
