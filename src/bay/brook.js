import * as T from '../../vendor/three.module.min.js';
import {
  group,
  disk,
  bar,
  ring,
  tube,
  block,
  oval,
  assemble,
  surface,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { paperHull } from '../camper/keepsakes.js';
import { DAY } from './map.js';
import { person } from './figures.js';
import { animal } from './animals.js';
import { walk } from './farm.js';
import { stretch } from './replies.js';
import { smooth, clamp } from '../routes.js';

const { sin, cos, PI } = Math;
const channel = -1.108;
const sides = [-1, 1];

// The gutter empties into a little millrace alongside the steps. Both use the
// survey of the west pier, including its exact run and rise.
export function waterMill({ scene, port, u, sets }) {
  const { a, end } = sets.pier.stairs;
  const d = end.clone().sub(a);
  const length = Math.hypot(d.x, d.z),
    drop = a.y + 0.569;
  const parent = group(scene, a.toArray(), [0, Math.atan2(-d.z, d.x), 0]),
    m = port.materials;
  const wood = group(parent),
    outlet = length + 3.46;
  const level = (x) => 0.617 - drop * clamp(x / outlet);
  const stream = new T.ShaderMaterial({
    uniforms: { night: u.night, clock: u.seconds, wet: u.wet, noise: u.noise },
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 st;
      uniform float clock;
      void main(){
        st=uv;
        vec3 p=position;
        p.y+=.004*sin(22.*p.x-9.*clock)*sin(11.*p.z+clock);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      uniform float clock,night,wet;
      uniform sampler2D noise;
      void main(){
        vec2 p=vec2(st.x-.603*clock,st.y*.412);
        vec3 n=texture2D(noise,p*vec2(.227,.674)).gbr-.5;
        vec2 f=texture2D(noise,p*vec2(.571,1.163)+.016*n.rr+.073*clock).rg-.5;
        float slope=.042*sin(st.x*14.-clock*4.3)+n.y+.84*f.x;
        float glint=smoothstep(.193,.361,slope);
        float bank=smoothstep(.205,.489,abs(st.y-.5)+.047*n.r);
        vec3 c=mix(vec3(.197,.266,.221),vec3(.436,.558,.571),.6+.743*n.b+.27*f.r);
        c+=vec3(.29,.276,.245)*glint+.116*wet*f.x;
        c*=1.-.411*bank;
        gl_FragColor=vec4(c*(1.-.517*night),1.);
      }`
  });
  const race = surface(parent, stream, 113, 7, (s, v) => {
    const x = -3.71 + (outlet + 3.71) * s;
    return [x, level(x), channel + (v - 0.5) * 0.428, x, v];
  });
  race.name = 'Water in the millrace';
  for (const s of sides) {
    const z = channel + 0.223 * s;
    for (const [x0, x1] of [
      [-3.77, 0],
      [0, outlet]
    ]) {
      const h = level(x1) - level(x0);
      block(
        wood,
        m.pine,
        [(x0 + x1) * 0.5, level(x0) + h * 0.5 - 0.036, z],
        [Math.hypot(x1 - x0, h) + 0.013, 0.217, 0.037],
        0.006,
        [0, 0, Math.atan2(h, x1 - x0)]
      );
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = -3.593 + (i * (outlet + 3.392)) / 15;
    block(wood, m.oak, [x, level(x) - 0.161, channel], [0.083, 0.076, 0.57]);
    bar(wood, m.dark, [x, level(x) - 0.151, channel], [x, -8.56, channel], 0.049, 0.069);
    for (const s of sides)
      block(wood, m.iron, [x, level(x) - 0.041, channel + s * 0.25], [0.038, 0.226, 0.018]);
  }
  const hut = group(wood, [-3.208, 0, channel]);
  for (const s of sides)
    for (const h of sides)
      bar(hut, m.oak, [s * 0.796, -1.27, h * 0.673], [s * 0.796, 2.489, h * 0.673], 0.059);
  for (const s of sides) {
    for (let i = 0; i < 15; i++) {
      const face = group(hut, [0, 2.601, (i - 7) * 0.133], [0, 0, -0.415 * s]);
      block(face, i % 6 === 0 ? m.silvery : m.slate, [s * 0.614, 0, 0], [1.286, 0.076, 0.127], 0.016);
      if (i % 7 === 0) block(face, m.oak, [s * 0.568, -0.106, 0], [1.209, 0.137, 0.102]);
    }
    bar(hut, m.verdigris, [1.11 * s, 2.073, -1.039], [1.11 * s, 2.073, 1.039], 0.068);
  }
  const trough = group(hut, [0.372, 1.163, 0]);
  disk(trough, m.iron, [0, 0, 0], 0.066, 0.821, [H, 0, 0]);
  for (const s of sides) bar(trough, m.pine, [0, 0, 0.373 * s], [0, -1.474, 0.373 * s], 0.074);
  const wheel = group(parent, [-2.836, 1.163, channel]);
  for (const s of sides) {
    const z = 0.134 * s;
    ring(wheel, m.verdigris, [0, 0, z], 0.483, 0.035);
    ring(wheel, m.brass, [0, 0, z], 0.35, 0.018);
    disk(wheel, m.brass, [0, 0, 0.166 * s], 0.131, 0.064, [H, 0, 0]);
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10;
      bar(wheel, m.oak, [0, 0, z], [0.47 * cos(a), 0.47 * sin(a), z], 0.024);
    }
  }
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    block(wheel, m.deck, [0.482 * cos(a), 0.482 * sin(a), 0], [0.116, 0.031, 0.313], 0.008, [
      0,
      0,
      a - 0.343
    ]);
  }
  assemble(wheel, 'Copper-rimmed rain wheel', false);
  tube(
    hut,
    m.verdigris,
    [
      [-1.11, 2.077, 0.906],
      [-1.083, 1.82, 0.634],
      [-0.836, 1.794, 0.104],
      [-0.352, 1.784, 0]
    ],
    0.064,
    false,
    19
  );
  surface(parent, stream, 10, 7, (v, w) => [
    -3.56 + 0.843 * v,
    1.788 - 0.216 * v * v,
    channel + 0.097 * (w - 0.5),
    0.7 * v,
    w
  ]);
  const beads = [];
  for (let i = 0; i < 15; i++) {
    const drop = oval(parent, m.ivory, null, [0.011, 0.023, 0.009], null, 5);
    drop.castShadow = false;
    beads.push(drop);
  }
  assemble(wood, 'Rain house, gutter and millrace');
  function turn(time) {
    wheel.rotation.z = -1.115 * time - 0.114 * cos(time * 0.61);
    for (const [i, p] of beads.entries()) {
      const f = (i * 0.279 + time * 1.871) % 1;
      p.position.set(
        -2.586 + (0.217 + 0.085 * cos(i)) * f,
        0.821 + 0.108 * sin(i) + 0.225 * f - 0.546 * f * f,
        channel + 0.227 * sin(i * 1.132) * f
      );
      p.scale.setScalar(0.85 * sin(f * PI));
    }
  }
  return { outlet, level, update: turn, stage: parent, span: length, fall: d.y };
}

function dipNet(parent, m) {
  const grip = disk(parent, m.pine, null, 0.019, 1, null, 0.023, 9);
  const scoop = group(parent);
  ring(scoop, m.brass, [0, 0, 0], 0.273, 0.012, [H, 0, 0], 30);
  for (let i = 0; i < 18; i++) {
    const a = (TAU * i) / 18;
    const thread = [];
    for (let j = 0; j <= 4; j++) {
      const r = 0.27 - j * j * 0.012;
      thread.push([r * cos(a), -0.02 * j, r * sin(a)]);
    }
    tube(scoop, m.twine, thread, 0.003, false, 6, 4);
  }
  for (let j = 1; j <= 4; j++)
    ring(scoop, m.twine, [0, -0.02 * j, 0], 0.27 - j * j * 0.012, 0.003, [H, 0, 0], 18);
  assemble(scoop, 'The landing net', false);
  function catchAt(palm, centre) {
    scoop.position.copy(centre);
    const lip = centre.clone().add(V(0, 0, -0.259));
    stretch(grip, palm.clone().lerp(lip, -0.149), lip);
  }
  return { catchAt, scoop };
}

export function afterShower({ scene, route, map, crew, events, port, height, sets }) {
  const m = port.materials,
    { a, count } = sets.pier.stairs;
  const mill = sets.mill,
    { stage, span } = mill,
    yard = group(stage);
  const { boat } = crew.subject;
  const shelf = group(boat);
  block(shelf, m.oak, [-0.581, 1.714, 2.216], [0.514, 0.039, 0.398], 0.017);
  for (const x of [-0.792, -0.37]) bar(shelf, m.brass, [x, 1.692, 2.074], [x, 1.513, 2.363], 0.012);
  for (let i = 0; i < 7; i++)
    block(shelf, i % 2 ? m.ivory : m.poppy, [-0.717 + 0.046 * i, 1.736, 2.199], [0.045, 0.004, 0.191]);
  assemble(shelf, 'Dry shelf under the open porthole', false);
  const { paper, stock, seal } = paperHull(scene);
  paper.name = 'Paper boat with a sun';
  paper.rotation.set(0, 0, 0);
  paper.scale.setScalar(1.11);
  const kid = person(yard, {
    name: 'Paper boat maker',
    hat: 'rain',
    child: true,
    coat: 0xffb629,
    trim: 0x1b6290,
    braid: true,
    scale: 0.767
  });
  kid.root.position.set(-1.449, 0, -0.589);
  kid.root.rotation.y = PI;
  const dog = animal(yard, 'dog');
  dog.root.scale.setScalar(0.732);
  const trot = walk(
    [
      [-0.695, 0.084],
      [1.086, 0.092],
      [span * 0.752, 0],
      [span - 0.12, 0]
    ],
    46.28,
    62.07,
    0.717
  );
  const catchGear = group(boat);
  const { skipper } = events.tales.mail;
  const net = dipNet(catchGear, m);
  const p = (...v) => stage.localToWorld(V(...v));
  const aft = (...v) => boat.localToWorld(V(...v));
  const way = (x) => p(x, mill.level(x) + 0.003, channel);
  const start = way(mill.outlet);
  const drift = new T.CatmullRomCurve3([
    start,
    V(-194.451, 0, -54.472),
    V(-191.132, 0, -54.311),
    V(-188.311, 0, -53.164),
    V(-186.653, 0, -51.859)
  ]);
  const ringlets = group(scene);
  const foam = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.261,
    color: 0xffedcd,
    depthWrite: false,
    side: T.DoubleSide
  });
  for (let j = 0; j < 3; j++)
    ring(ringlets, foam, [0, 0.005 * j, 0], 0.184 + 0.138 * j, 0.0047, [H, 0, 0], 41);
  events.tales.register(yard);
  events.tales.register(shelf, false);
  const unit = V(0, 1, 0);
  let t, progress;
  function update(time) {
    const summer = map.day(time) % 4 === 0;
    t = route.endless ? (time % DAY) - 146 : time;
    const active = !route.endless || (summer && t >= -10 && t < 172);
    yard.visible = active;
    catchGear.visible = active && t > 76 && t < 128;
    paper.visible = active;
    ringlets.visible = false;
    if (!active) {
      // The folded sheet stays in the cabin until the next rain on this shore.
      paper.visible = route.keepsakes?.includes('brook') || time >= ((4 - (map.day(0) % 4)) % 4) * DAY + 264;
      if (paper.visible) {
        paper.position.copy(aft(-0.581, 1.739, 2.171));
        paper.quaternion.copy(boat.quaternion);
        paper.rotateY(-0.1);
        stock.emissiveIntensity = 0.138;
        seal.emissiveIntensity = 0.291;
      }
      return;
    }
    const ease = smooth(39.1, 44.71, t);
    const run = clamp((t - 44.714) / 22.22);
    progress = -1.449 + (mill.outlet + 1.449) * run;
    const tray = way(progress);
    const inHand = V(-1.449, 0.852 + 0.022 * cos(t * 1.51), -0.879).lerp(V(-1.449, 0.625, channel), ease);
    const place = (s) => ({
      point: inHand.clone().add(V(-s * 0.098, 0.021, 0.022)),
      weight: 1 - smooth(44.98, 47.23, t),
      cup: true
    });
    kid.pose(time, {
      turn: -0.88 * smooth(45, 52, t),
      nod: 0.36 - 0.213 * smooth(46, 56, t),
      lean: 0.08 + 0.317 * ease,
      crouch: 0.161 * ease,
      left: [-0.18, 0.13, 0.257],
      right: [0.18, 0.13, 0.274],
      leftContact: place(-1),
      rightContact: place(1),
      wave: smooth(49.68, 51.17, t) - smooth(56, 58, t)
    });
    const motion = trot(dog.root, t);
    const x = dog.root.position.x;
    dog.root.position.y = mill.fall * clamp(x / span) + 0.032;
    dog.root.rotation.x = 0.314 * motion.walk;
    dog.root.rotation.order = 'YXZ';
    dog.pose(time, {
      ...motion,
      wag: 0.719,
      turn: 0.436 + 0.188 * cos(0.978 * time),
      nod: 0.086 + 0.174 * sin(t * 0.71),
      pawHeight: (pt) =>
        a.y + (mill.fall * Math.round(clamp(stage.worldToLocal(pt.clone()).x / span) * count)) / count
    });
    const travel = smooth(66.934, 88.62, t);
    const onSea = drift.getPointAt(travel);
    const edge = V(-0.61, 0, 4.594);
    const meet = smooth(85.26, 95.68, t);
    onSea.lerp(aft(...edge.toArray()), meet);
    onSea.y = height(onSea.x, onSea.z) - 0.006;
    paper.position.copy(t < 44.714 ? stage.localToWorld(inHand) : tray);
    if (t > 66.934) paper.position.lerp(onSea, smooth(66.934, 68.41, t));
    const angle = stage.rotation.y + 0.04 * sin(t * 1.373) + 0.391 * smooth(69, 83, t);
    paper.quaternion.setFromAxisAngle(unit, angle);
    const incline = -Math.atan((a.y + 0.569) / mill.outlet);
    paper.rotateZ(
      incline * (smooth(-0.2, 0.23, progress) - smooth(mill.outlet - 0.18, mill.outlet + 0.27, progress))
    );
    if (t > 67) {
      ringlets.visible = t < 99.19;
      ringlets.position.copy(paper.position).y += 0.021;
      ringlets.scale.setScalar(0.93 + 0.237 * sin(t * 2.15));
      foam.opacity = 0.23 * (smooth(67.04, 69.2, t) - smooth(96.8, 99.19, t));
    }
    // From here the launch is almost stationary. The net and the windows rock with it.
    if (t <= 76.18) {
      stock.emissiveIntensity = 0.041;
      seal.emissiveIntensity = 0;
      return;
    }
    const lower = smooth(85.08, 92.64, t),
      lift = smooth(96.28, 103.41, t);
    const reach = lower - lift;
    const surface = boat.worldToLocal(onSea.clone()).y;
    const centre = V(-0.606, 1.752, 3.456).lerp(edge, reach);
    centre.y += reach * (surface + 0.066) - 0.158 * (smooth(89.87, 93.49, t) - smooth(94.46, 96.11, t));
    const take = smooth(101.13, 103.68, t),
      pass = smooth(105.16, 114.64, t),
      release = smooth(115.1, 117.38, t);
    const held = centre.clone().add(V(0, -0.066, 0));
    held.y += 0.232 * smooth(102.26, 104.37, t);
    const swivel = smooth(0, 0.69, pass);
    if (pass) {
      // Turn first, then slide the keel through the open brass ring on to its shelf.
      held.x = -0.606 + 0.025 * swivel - 0.383 * sin(PI * swivel);
      held.z = 3.456 - 0.741 * swivel - 0.561 * smooth(0.69, 1, pass);
      held.y = 1.918 - 0.141 * swivel - 0.033 * smooth(0.91, 1, pass) + 0.054 * sin(PI * swivel);
    }
    held.lerp(V(-0.581, 1.739, 2.171), release);
    const right = held.clone().add(V(0.113 * cos(PI * swivel), 0.025, 0.113 * sin(PI * swivel)));
    const stow = smooth(103.71, 109.11, t);
    const c = centre.clone().lerp(V(0.262, 1.258, 3.146), stow);
    const palm = V(-0.685, 1.941 - 0.151 * reach, 3.19 + 0.129 * reach).lerp(V(-0.129, 1.612, 3.166), stow);
    const back = smooth(117.37, 122.91, t);
    skipper.root.rotation.y = -PI * (swivel - back);
    skipper.root.position.z = 2.89 - 0.159 * (swivel - back);
    skipper.pose(time, {
      turn: -0.108,
      nod: 0.226 + 0.295 * reach,
      lean: 0.08 + 0.247 * reach + 0.198 * (swivel - release),
      crouch: 0.464 * reach + 0.323 * (swivel - release),
      left: [-0.265, 0.091, 0.293],
      right: [0.239, 0.148, 0.294],
      leftContact: { point: palm, weight: 1 - smooth(104.16, 106.27, t) },
      rightContact: { point: right, weight: take * (1 - release), cup: true }
    });
    net.catchAt(palm, c);
    paper.position.lerp(boat.localToWorld(held), smooth(96.13, 96.42, t));
    paper.quaternion.slerp(boat.quaternion, smooth(95.61, 103.17, t));
    if (lift > 0.001) paper.rotateY(-0.1 * lift);
    stock.emissiveIntensity = 0.041 + 0.097 * release;
    seal.emissiveIntensity = 0.291 * release;
  }
  function frame({ at, shot }, time, view) {
    const k = smooth(-1, 11, time - at),
      float = (...v) => paper.position.clone().add(V(...v));
    switch (shot) {
      case 'mill':
        return view(p(3.627 - k, 3.951 - 1.468 * k, 3.537), p(-2.682, 1.481, -1.174), 41.53);
      case 'spout':
        return view(p(-3.588 + 0.639 * k, 1.681 + 0.11 * k, -2.188), p(-3.167, 1.664, -1.129), 35.43);
      case 'paddle':
        return view(
          p(-3.597 + 1.388 * k, 1.347 + 0.484 * k, -4.031),
          p(-2.129 + 0.405 * k, 1.055, -0.857),
          38.76
        );
      case 'maker':
        return view(p(-0.127 - 0.38 * k, 1.181 + 0.09 * k, -2.61), p(-1.437, 0.951, -0.819), 39.221);
      case 'sliding':
        return view(p(progress + 0.832, 1.166 + mill.level(progress), -2.37), float(0, 0.099, 0), 37.661);
      case 'alongside':
        return view(
          p(progress + 2.115, mill.level(progress) + 1.125, -3.268),
          p(progress - 0.358, mill.level(progress) + 0.142, -0.621),
          38.378
        );
      case 'ripples':
        return view(float(1.279, 1.133 + 0.411 * k, -1.594), float(0, 0.213, 0), 40.14);
      case 'belowMill':
        return view(float(3.74, 2.327 - 0.725 * k, -4.107), float(-1.267, 0.522, 0.037), 38.72);
      case 'meetShip':
        return view(float(2.242, 0.587 + 0.579 * k, -2.118), float(0.174, 0.413, 1.077), 44.2);
      case 'hoop':
        return view(
          aft(-3.45 + 0.53 * k, 1.875 - 0.357 * k, 5.624 + 0.031 * k),
          aft(-0.47, 1.247 - 0.482 * k, 3.916),
          43.87
        );
      case 'scoop':
        return view(aft(1.46, 2.064 + 0.214 * k, 5.132), aft(-0.498, 1.867, 3.139), 36.52);
      case 'porthole':
        return view(aft(0.288, 1.931 + 0.054 * k, 1.144), aft(-0.498, 1.924, 2.368), 35.727);
      case 'drying':
        return view(aft(-0.77 + 0.258 * k, 1.619 + 0.13 * k, 1.612), aft(-0.571, 1.802, 2.128), 33.19);
      case 'returnWave':
        return view(p(3.338 - k, 2.388 - 0.86 * k, -4.28), p(-1.766, 1.012, -0.724), 41.915);
      case 'pillow':
        return view(aft(-0.181 + 0.144 * k, 1.517 + 0.38 * k, 0.273), aft(-0.353, 1.514, 1.832), 43.82);
    }
  }
  return { frame, update };
}
