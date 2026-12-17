import * as T from '../../vendor/three.module.min.js';
import {
  block,
  bar,
  group,
  ring,
  disk,
  oval,
  panel,
  assemble,
  paint,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { randomStream, smooth } from '../routes.js';
import { lampGlow } from '../world/coast.js';

const sides = [-1, 1];
const { sin, cos, abs } = Math;

// The same steel deck bridges the gap in the main line on every journey.
function turntable(root, m) {
  const pit = group(root);
  const frost = paint(0x443d33, 0.744, 0.25);
  const oak = paint(0x745642, 0.828, 0, { map: m.deck.uniforms.oak.value });
  disk(pit, m.stone, [0, -0.52, 0], 5.49, 0.62, null, 5.63, 88);
  disk(pit, frost, [0, -0.241, 0], 5.17, 0.102, null, 5.18, 88);
  for (const r of [4.51, 5.18, 5.45]) ring(pit, m.iron, [0, -0.181, 0], r, 0.056, [H, 0, 0], 94);
  for (let i = 0; i < 60; i++) {
    const a = (TAU * i) / 60;
    block(pit, m.trimStone, [5.33 * sin(a), -0.19, 5.33 * cos(a)], [0.526, 0.054, 0.19], 0, [0, a, 0]);
  }
  assemble(pit, 'Turntable pit');
  const deck = group(root);
  block(deck, m.iron, [0, -0.164, 0], [3.14, 0.176, 10.05]);
  for (let i = -16; i <= 16; i++) block(deck, oak, [0, -0.114, i * 0.306], [3.23, 0.085, 0.293]);
  for (const s of sides) {
    for (const z of [-4.16, 4.16]) {
      block(deck, m.iron, [s * 1.67, -0.115, z], [0.34, 0.138, 1.55]);
      disk(deck, m.iron, [s * 1.63, 0.023, z], 0.086, 0.377);
    }
    block(deck, frost, [s * 0.744, -0.056, 0], [0.158, 0.09, 10.617]);
    block(deck, frost, [s * 0.744, -0.021, 0], [0.089, 0.041, 10.617]);
    bar(deck, m.iron, [s * 1.688, 0.833, -4.485], [s * 1.688, 0.833, 4.485], 0.036);
    bar(deck, m.brass, [s * 1.688, 0.448, -4.485], [s * 1.688, 0.448, 4.485], 0.016);
    for (let i = -4; i <= 4; i++)
      bar(deck, m.iron, [s * 1.688, -0.207, i * 1.12], [s * 1.688, 0.837, i * 1.12], 0.032);
  }
  return assemble(deck, 'Revolving rail bridge', false);
}

function lightCone(parent, x, y, z, r, h, color) {
  const skin = new T.ShaderMaterial({
    uniforms: { power: { value: 1 }, tint: { value: new T.Color(color) } },
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float power;uniform vec3 tint; varying vec2 p;
      void main(){gl_FragColor=vec4(tint,power*pow(p.y,2.)*.064*(1.-smoothstep(.96,1.,p.y)));}`
  });
  const cone = disk(parent, skin, [x, y - h * 0.5, z], 0.11, h, null, r, 22);
  cone.renderOrder = 2;
  return skin.uniforms.power;
}

function workshop(root, m, u, maps) {
  const g = group(root),
    timber = group(g),
    doors = [];
  const wood = paint(0xbd8152, 0.747, 0, { map: maps.oak, bumpMap: maps.oak, bumpScale: 0.0018 });
  const pine = paint(0x875132, 0.855, 0, { map: maps.siding, roughnessMap: maps.moss });
  const oak = paint(0x633f2c, 0.89, 0, { map: maps.oak });
  const bronze = paint(0x725037, 0.415, 0.42);
  const shine = paint(0xffc777, 0.43, 0.12, { emissive: 0xff9d36, emissiveIntensity: 1.04 });
  const iron = paint(0x302d28, 0.424, 0.56),
    lamp = paint(0xffdea6, 0.37, 0.09, { emissive: 0xffae50, emissiveIntensity: 2 });
  const pane = paint(0xf8b361, 0.564, 0.02, { emissive: 0xff7c1f, emissiveIntensity: 1.05, map: maps.noise });
  const r = randomStream(748954);
  // Raised apron and threshold, interrupted by real wheel flangeways.
  block(timber, m.stone, [0, -0.74, -14.53], [10.78, 1.011, 12.41]);
  block(timber, oak, [0, -0.287, -14.53], [10.7, 0.295, 12.19]);
  block(timber, iron, [0, -0.149, -14.33], [1.726, 0.142, 11.38]);
  for (let z = -5.58; z > -19.9; z -= 0.562) block(timber, m.dark, [0, -0.2, z], [2.5, 0.161, 0.219]);
  for (const s of sides) {
    block(timber, m.iron, [s * 0.744, -0.128, -12.591], [0.174, 0.097, 14.61]);
    block(timber, m.silvery, [s * 0.744, -0.051, -12.591], [0.085, 0.102, 14.61]);
    block(timber, pine, [s * 5.079, 2.14, -14.55], [0.247, 4.67, 11.44]);
    block(timber, oak, [s * 5.139, 4.56, -14.68], [0.442, 0.38, 12.117]);
    for (let i = 0; i < 6; i++) {
      const z = -9.222 - i * 2.08;
      block(timber, wood, [s * 4.86, 2.21, z], [0.285, 4.73, 0.27]);
      bar(timber, wood, [s * 4.85, 3.54, z], [s * 3.47, 4.72, z], 0.121);
      block(timber, wood, [s * 2.6, 5.38, z], [5.77, 0.265, 0.262], 0, [0, 0, -s * 0.304]);
      if (i === 5) continue;
      for (const face of [-1, 1]) {
        const sheet = group(timber, [s * (5.08 + 0.132 * face), 2.68, z - 1.024], [0, s * H, 0]);
        block(sheet, oak, [0, 0, 0], [1.82, 1.984, 0.143]);
        block(sheet, pane, [0, 0, face * 0.08], [1.601, 1.738, 0.029]);
        for (let j = -1; j < 2; j++) block(sheet, wood, [j * 0.408, 0, face * 0.113], [0.048, 1.786, 0.046]);
        for (let j = -1; j <= 1; j++) block(sheet, wood, [0, j * 0.449, face * 0.114], [1.641, 0.043, 0.045]);
      }
    }
    const roof = group(timber, [s * 2.796, 5.59, -14.45], [0, 0, -s * 0.304]);
    block(roof, m.slate, [0, 0, 0], [6.033, 0.317, 12.89]);
    block(roof, oak, [0, 0.016, 6.45], [6.073, 0.414, 0.243]);
    block(roof, wood, [0, 0.146, 6.579], [6.15, 0.149, 0.054]);
    for (let i = 0; i < 12; i++) block(roof, iron, [0, 0.166, -6.27 + i * 1.114], [5.955, 0.059, 0.044]);
    bar(timber, oak, [s * 5.604, 4.51, -7.98], [s * 5.604, 4.51, -20.71], 0.094);
    const jamb = group(timber, [s * 4.021, 0, -8.843]);
    block(jamb, pine, [s * 0.57, 2.213, 0], [1.82, 4.769, 0.327]);
    block(jamb, wood, [-s * 0.201, 2.237, 0.157], [0.339, 4.939, 0.434]);
    block(jamb, oak, [s * 0.929, 2.229, 0.136], [0.27, 4.956, 0.478]);
    // Doors swing clear of a train, with strap hinges, tenons and paired bolts.
    const door = group(g, [s * 3.798, 0, -8.472]);
    for (let i = 0; i < 17; i++)
      block(door, i % 4 === 0 ? wood : pine, [s * (i + 0.54) * 0.222, 2.134, 0], [0.217, 4.428, 0.122]);
    for (const x of [0.139, 3.633]) block(door, oak, [s * x, 2.13, 0.061], [0.175, 4.413, 0.114]);
    for (const y of [0.172, 2.064, 4.11]) {
      block(door, wood, [s * 1.88, y, 0.089], [3.76, 0.201, 0.18]);
      block(door, iron, [s * 0.805, y, 0.203], [1.68, 0.112, 0.045], 0.012);
      disk(door, iron, [0, y, 0.166], 0.061, 0.482);
      for (const x of [0.18, 0.43, 0.93, 1.478])
        disk(door, bronze, [s * x, y, 0.232], 0.032, 0.04, [H, 0, 0], 0.024, 9);
    }
    for (const side of [-1, 1]) {
      block(door, wood, [s * 1.845, side * 1 + 2.151, 0.06], [3.821, 0.132, 0.093], 0, [
        0,
        0,
        s * side * 0.496
      ]);
    }
    ring(door, iron, [s * 3.546, 1.256, 0.169], 0.121, 0.021);
    assemble(door, 'Shed door', false);
    doors.push({ door, side: s });
    for (const height of [0.33, 1.238, 2.072, 2.94]) {
      block(timber, wood, [s * 4.391, height, -16.19], [0.802, 0.097, 6.231]);
      for (let j = 0; j < 7; j++) {
        const size = 0.109 + r() * 0.227;
        block(
          timber,
          j % 2 ? pine : oak,
          [s * 4.37, height + 0.053 + size, -13.492 - j * 0.851],
          [0.377 + size, 0.035 + 2 * size, 0.652]
        );
        block(timber, wood, [s * 4.091, height + 0.052 + size, -13.492 - j * 0.851], [0.137, 0.121, 0.506]);
      }
    }
  }
  block(timber, pine, [0, 2.197, -20.184], [10.28, 4.647, 0.206]);
  for (let i = 0; i < 38; i++) {
    const x = (i - 18.5) * 0.274,
      h = 1.728 - 0.302 * abs(x);
    block(timber, i % 2 ? pine : oak, [x, 4.475 + h / 2, -20.219], [0.28, h, 0.236]);
  }
  const floor = paint(0x825c40, 0.884, 0, { map: maps.oak });
  for (const s of sides)
    for (let i = 0; i < 40; i++) {
      const plank = block(timber, floor, [s * 2.995, -0.098, -8.84 - 0.278 * i], [4.114, 0.118, 0.269]);
      const uv = plank.geometry.attributes.uv;
      for (let n = 0; n < uv.count; n++)
        uv.setXY(n, uv.getX(n) * 2.381 + r() * 0.053, uv.getY(n) * 0.21 + i * 0.161);
    }
  block(timber, oak, [0, 4.573, -8.682], [10.763, 0.393, 0.301]);
  for (let j = -9; j <= 9; j++) {
    const x = j * 0.486,
      h = 1.437 - 0.306 * abs(x);
    block(timber, pane, [x, 4.718 + h * 0.5, -8.681], [0.477, h, 0.152]);
    block(timber, wood, [x - 0.214, 4.724 + h * 0.5, -8.568], [0.062, h + 0.146, 0.096]);
  }
  block(timber, oak, [0, 5.182, -8.557], [6.82, 0.066, 0.094]);
  for (const z of [-9.202, -13.18, -17.5]) {
    block(timber, wood, [0, 4.876, z], [9.886, 0.151, 0.117]);
    for (const s of sides) bar(timber, bronze, [0, 4.965, z], [s * 3.434, 5.248, z], 0.038);
  }
  // Firewood, station oil cans, and a dog-eared tool chest beneath the eaves.
  const tools = group(timber, [-3.967, -0.145, -9.6]);
  for (let i = 0; i < 20; i++) {
    const y = Math.floor(i / 5) * 0.216 + 0.121;
    const x = (i % 5) * 0.227 + 0.098 * (Math.floor(i / 5) % 2);
    disk(tools, i % 2 ? wood : oak, [x, y, r() * 0.137], 0.112, 0.955, [H + 0.047 * r(), 0, 0], 0.125, 9);
  }
  for (const x of [-4.544, 4.775]) {
    const barrel = group(timber, [x, -0.178, -7.847]);
    disk(barrel, pine, [0, 0.473, 0], 0.406, 0.914, null, 0.425, 22);
    for (const y of [0.094, 0.247, 0.731, 0.889]) ring(barrel, iron, [0, y, 0], 0.423, 0.023, [H, 0, 0], 22);
    disk(barrel, oak, [0, 0.943, 0], 0.411, 0.038);
  }
  // Pools of amber light are baked into the wood. Their intensity follows the lamps.
  const dimmer = { value: 1 };
  for (const mat of [wood, pine, oak, bronze, iron]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.dimmer = dimmer;
      shader.vertexShader =
        'varying vec3 timber;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n timber=position;');
      shader.fragmentShader =
        'varying vec3 timber;uniform float dimmer;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
        #include <emissivemap_fragment>
        vec3 p=timber-vec3(0.,4.22,-8.11);
        vec3 b=timber-vec3(3.43,1.93,-10.11);
        float fill=.083+1.24/(1.+.248*dot(p,p))+.56/(1.+.093*dot(timber-vec3(0.,4.,-15.),timber-vec3(0.,4.,-15.)));
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.442,.119)*(dimmer*fill+1.47/(1.+2.*dot(b,b)));`
        );
    };
  }
  const lampShade = group(g);
  const dustyGlass = paint(0xb8752c, 0.79, 0.016, { emissive: 0xff9d22, emissiveIntensity: 0.593 });
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.673;
    block(lampShade, dustyGlass, [x, 4.997, -20.004], [0.581, 0.816, 0.025]);
  }
  assemble(lampShade, 'Late shift clerestory');
  const lamps = [],
    shade = group(g);
  for (const [x, y, z, off] of [
    [0, 5.341, -7.72, 136.56],
    [-4.5, 3.682, -8.253, 134.89],
    [4.5, 3.682, -8.253, 135.73],
    [0.0, 4.31, -13.2, 133.02],
    [3.13, 1.911, -10.218, 0]
  ]) {
    const glow = { value: 0.48 },
      bulb = off ? shine.clone() : lamp;
    const support = off ? timber : shade;
    bar(timber, iron, [x, y + 0.05, z], [x, y + 0.55, z], 0.029);
    bar(timber, iron, [x, y + 0.55, z], [x, y + 0.55, z - 0.89], 0.027);
    if (!off) bar(shade, bronze, [x, y + 0.214, z], [x, y + 0.473, z], 0.034);
    disk(support, bronze, [x, y + 0.131, z], 0.074, 0.146, null, 0.263, 25);
    disk(support, iron, [x, y + 0.229, z], 0.086, 0.108);
    disk(support, bulb, [x, y + 0.049, z], 0.223, 0.022);
    oval(support, bulb, [x, y + 0.038, z], [0.086, 0.097, 0.086]);
    const radius = off ? 0.682 : 0.343;
    oval(support, lampGlow(glow), [x, y - 0.021, z], [radius, radius, radius], null, 18);
    const power = lightCone(off ? g : shade, x, y, z, off ? 2.16 : 0.73, off ? 3.98 : 1.08, 0xff9638);
    lamps.push({ power, glow, bulb, off });
  }
  shade.name = 'Reading shade';
  assemble(timber, 'Engine shed • oak, copper and glass');
  const drifts = group(g);
  for (const s of sides) {
    const roof = group(drifts, [s * 2.796, 5.59, -14.45], [0, 0, -s * 0.304]);
    const snow = paint(0xdce9fe, 0.961, 0, { bumpMap: maps.gravel, bumpScale: 0.0054 });
    block(roof, snow, [0, 0.293, 0], [6.16, 0.33, 13.15], 0.155);
    for (let i = 0; i < 33; i++) {
      const x = -2.934 + i * 0.177;
      const d = 0.057 + r() ** 3 * 0.288;
      oval(roof, snow, [x, 0.279, 6.504], [0.26, 0.158 + 0.057 * r(), 0.094 + r() * 0.136], null, 8);
      disk(roof, snow, [x, 0.168 - 0.46 * d, 6.556], 0.032, d, [0, 0, s * 0.304], 0.006, 6);
    }
    for (let j = 0; j < 16; j++) {
      const x = s * (4.82 - 0.8 * r());
      oval(drifts, snow, [x, -0.226, -8.15 + 1.123 * r()], [0.79, 0.187 + 0.24 * r(), 0.597], null, 9);
    }
  }
  assemble(drifts, 'Eaves and icicles');
  // Give the little platform its own light, so the cat can stay awake after hours.
  const warm = new T.PointLight(0xff9d43, 4.93, 3.69, 1.713);
  warm.position.set(3.13, 1.844, -10.218);
  shade.add(warm);
  const porch = new T.PointLight(0xffa644, 21.3, 8.236, 1.91);
  porch.position.set(0.085, 3.957, -7.696);
  g.add(porch);
  return (h) => {
    dimmer.value = (0.26 + 0.793 * u.warmth.value) * (1 - 0.819 * smooth(129, 137, h));
    for (const { door, side } of doors) {
      const swing = smooth(63.62 + side * 0.56, 74.9 + side * 0.66, h);
      door.rotation.y = -side * (Math.PI + ((side > 0 ? 1.13 : 1.365) - Math.PI) * swing);
    }
    const lower = smooth(136.21, 139.76, h);
    shade.position.y = -0.146 * lower;
    warm.intensity = 4.93 - 1.144 * lower;
    porch.intensity = dimmer.value * 33.9;
    pane.emissiveIntensity = dimmer.value * 0.88;
    for (const { power, glow, bulb, off } of lamps) {
      const level = off
        ? (0.26 + 0.793 * u.warmth.value) * (1 - smooth(off, off + 0.873, h))
        : 1 - 0.214 * lower;
      power.value = level * (off ? 1 : 0.83);
      glow.value = 0.482 * level;
      bulb.emissiveIntensity = level * 2;
    }
    drifts.visible = u.snow.value > 0.32;
  };
}

export function roundhouse({ scene, port, maps, map, u, events }) {
  const { yard } = map,
    m = port.materials;
  const root = group(scene, yard.center.toArray(), [0, yard.angle, 0]);
  const deck = turntable(root, m);
  const setLamps = workshop(root, m, u, maps);
  const apron = group(root);
  const parking = group(apron, [1.43, 0, 7.828], [0, 0.1248, 0]);
  block(parking, m.stone, [0, -0.013, 0], [7.34, 1.671, 3.713]);
  block(parking, m.trimStone, [0, 0.82, 0], [7.42, 0.155, 3.79]);
  for (const z of [-1.767, 1.767]) {
    block(parking, m.oak, [0, 1.044, z], [7.322, 0.153, 0.127]);
    for (let i = -3; i < 4; i++) block(parking, m.dark, [i, 0.993, z], [0.132, 0.192, 0.198], 0.021);
  }
  const paving = new T.Shape().moveTo(2.42, -13).lineTo(11.45, -13).lineTo(11.45, 2.1);
  for (let i = 0; i <= 31; i++) {
    const z = 2.1 - i * 0.227;
    paving.lineTo(Math.sqrt(Math.max(2.42 ** 2, 5.51 ** 2 - z * z)), z);
  }
  paving.lineTo(2.42, -13);
  panel(apron, m.stone, paving, [0, -0.725, 0], 0.894, 0, [H, 0, 0]);
  panel(apron, m.trimStone, paving, [0, -0.205, 0], 0.159, 0, [H, 0, 0]);
  assemble(apron, 'Railway forecourt');
  events.tales.register(root);
  return {
    root,
    deck,
    update(t) {
      const { rotate, h } = yard.move(t);
      deck.rotation.y = yard.yaw - yard.angle + rotate;
      setLamps(h);
    }
  };
}
