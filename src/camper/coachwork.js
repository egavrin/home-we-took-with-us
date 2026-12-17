import * as T from '../../vendor/three.module.min.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  frame,
  group,
  mesh,
  oval,
  panel,
  ring,
  roundedPath,
  surface,
  tube
} from './workshop.js';

const AXLES = [-1.353, 1.353];
const WHEEL = 0.439;
const SIDES = [-1, 1];

// The local face of a wheel is +Z. One shared set of rim, sidewall and lug geometry.
function wheel(m) {
  const part = new T.Group();
  const section = [
    [0.207, -0.125],
    [0.298, -0.143],
    [0.36, -0.134],
    [0.386, -0.115],
    [0.397, -0.078],
    [0.397, 0.077],
    [0.388, 0.114],
    [0.354, 0.136],
    [0.27, 0.146],
    [0.207, 0.132],
    [0.199, -0.118],
    [0.207, -0.125]
  ].map((p) => new T.Vector2(...p));
  mesh(part, m.rubber, new T.LatheGeometry(section, 44), null, [H, 0, 0]);
  for (let i = 0; i < 42; i++) {
    const a = (TAU * i) / 42;
    const g = group(part, null, [0, 0, a]);
    for (const sign of SIDES) {
      block(g, m.tread, [0, 0.397, sign * 0.066], [0.045, 0.033, 0.122], 0, [0, sign * 0.23, 0]);
      block(g, m.tread, [0.004, 0.377, sign * 0.122], [0.043, 0.056, 0.019], 0, [sign * -0.53, 0, 0]);
    }
  }
  for (const r of [0.225, 0.24, 0.307, 0.33]) ring(part, m.tread, [0, 0, 0.138], r, 0.003);
  disk(part, m.under, [0, 0, 0], 0.218, 0.218, [H, 0, 0]);
  disk(part, m.steel, [0, 0, 0.109], 0.207, 0.065, [H, 0, 0], 0.195);
  ring(part, m.zinc, [0, 0, 0.141], 0.2, 0.012);
  ring(part, m.steel, [0, 0, 0.146], 0.105, 0.016);
  disk(part, m.under, [0, 0, 0.145], 0.079, 0.07, [H, 0, 0]);
  disk(part, m.zinc, [0, 0, 0.174], 0.054, 0.031, [H, 0, 0], 0.044, 10);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      x = Math.cos(a),
      y = Math.sin(a);
    disk(part, m.rubber, [x * 0.154, y * 0.154, 0.143], 0.024, 0.005, [H, 0, 0], 0.024, 10);
    disk(part, m.chrome, [x * 0.201, y * 0.201, 0.153], 0.005, 0.006, [H, 0, 0], 0.005, 6);
    if (i % 2 === 0) disk(part, m.zinc, [x * 0.088, y * 0.088, 0.16], 0.013, 0.018, [H, 0, 0], 0.013, 6);
  }
  part.scale.setScalar(WHEEL / 0.414);
  return assemble(part, 'All-terrain wheel', false);
}

function pane(g, m, x, y, w, h, r, front) {
  frame(g, m.rubber, [x, y, 0], w + 0.034, h + 0.034, r + 0.017, 0.032, 0.065);
  frame(g, m.zinc, [x, y, front * 0.032], w + 0.005, h + 0.005, r + 0.003, 0.007, 0.012);
  panel(g, m.window, roundedPath(w - 0.014, h - 0.014, r - 0.007), [x, y, 0], 0.004, 0);
}

function sidePanel(root, m, sign) {
  // For both flanks, local X follows the length of the cabin.
  const g = group(root, [0.966 * sign, 0, 0], [0, -H, 0]);
  const out = -sign;
  const wall = new T.Shape();
  wall.moveTo(-2.121, 0.567);
  for (const z of AXLES) {
    wall.lineTo(z - 0.511, 0.567);
    wall.absarc(z, 0.565, 0.511, Math.PI, 0, true);
  }
  wall.lineTo(2.104, 0.567);
  wall.lineTo(2.104, 2.127);
  wall.lineTo(-1.989, 2.127);
  wall.lineTo(-2.121, 1.347);
  wall.closePath();
  const openings = [
    [-1.445, 1.746, 0.98, 0.656, 0.077],
    [0.679, 1.754, 1.925, 0.573, 0.101]
  ];
  for (const p of openings) wall.holes.push(roundedPath(p[2], p[3], p[4], p[0], p[1]));
  panel(g, m.body, wall, [0, 0, 0], 0.049, 0.011);
  for (const p of openings) pane(g, m, ...p, out);
  block(g, m.dark, [0.588, 1.752, 0.033 * out], [0.033, 0.55, 0.027], 0.006);
  block(g, m.zinc, [0.593, 1.752, 0.051 * out], [0.007, 0.52, 0.008]);
  block(g, m.olive, [-1.759, 1.76, 0.033 * out], [0.023, 0.609, 0.026], 0.005);
  for (const x of [-0.828, 1.896]) {
    block(g, m.dark, [x, 1.358, 0.034 * out], [0.012, 1.52, 0.009]);
    for (const y of [0.901, 1.323])
      block(g, m.steel, [x - 0.02, y, 0.049 * out], [0.103, 0.049, 0.043], 0.011);
  }
  for (const z of AXLES) {
    const points = Array.from({ length: 29 }, (_, i) => {
      const angle = (Math.PI * i) / 28;
      return [z + Math.cos(angle) * 0.51, 0.549 + Math.sin(angle) * 0.51, 0.055 * out];
    });
    tube(g, m.dark, points, 0.048, false, 32);
    tube(
      g,
      m.steel,
      points.map(([x, y, a]) => [x, y, a + out * 0.042]),
      0.012,
      false,
      32
    );
    for (let i = 2; i < 28; i += 4) {
      const [x, y, a] = points[i];
      disk(g, m.zinc, [x, y, a + 0.053 * out], 0.011, 0.012, [H, 0, 0], 0.011, 7);
    }
    surface(g, m.under, 24, 1, (u, v) => [
      z + 0.514 * Math.cos(Math.PI * u),
      0.557 + 0.514 * Math.sin(Math.PI * u),
      out * (v * 0.226 - 0.204)
    ]);
    const arch = new T.Shape();
    arch.moveTo(z - 0.49, 0.512);
    arch.absarc(z, 0.512, 0.49, Math.PI, 0, true);
    arch.lineTo(z - 0.49, 0.512);
    panel(g, m.under, arch, [0, 0, -0.213 * out], 0.033, 0);
  }
  for (const z of [-1.063, 0.078]) {
    block(g, m.under, [z, 1.245, 0.039 * out], [0.183, 0.061, 0.02], 0.01);
    block(g, m.steel, [z, 1.259, 0.068 * out], [0.166, 0.032, 0.035], 0.015);
    disk(g, m.chrome, [z, 1.188, 0.044 * out], 0.016, 0.014, [H, 0, 0], 0.016, 10);
  }
  for (let i = 0; i < 6; i++)
    block(g, m.dark, [-0.638, 1.099 + i * 0.037, 0.039 * out], [0.195, 0.017, 0.011], 0.004);
  for (const [x, w] of [
    [-0.142, 1.07],
    [1.047, 1.184]
  ]) {
    for (const y of [0.878, 0.984]) block(g, m.olive, [x, y, out * 0.034], [w, 0.028, 0.021], 0.01);
  }
  bar(g, m.steel, [-0.812, 0.477, 0.076 * out], [0.794, 0.477, 0.076 * out], 0.038);
  for (const z of [-0.628, 0.552]) bar(g, m.steel, [z, 0.477, 0.076 * out], [z, 0.58, -0.079 * out], 0.029);
  block(g, m.dark, [-0.657, 2.004, 0.041 * out], [0.091, 0.056, 0.034], 0.014);
  oval(g, m.amber, [-0.657, 2.004, 0.057 * out], [0.042, 0.022, 0.021]);
  // Mirrors and articulated metal supports.
  bar(g, m.steel, [-1.988, 1.418, 0.06 * out], [-2.08, 1.588, 0.212 * out], 0.017);
  bar(g, m.dark, [-2.08, 1.588, 0.212 * out], [-2.04, 1.73, 0.212 * out], 0.014);
  block(g, m.dark, [-2.017, 1.75, 0.217 * out], [0.066, 0.27, 0.15], 0.032, [0, 0.23 * out, -0.042]);
  block(g, m.mirror, [-1.981, 1.752, 0.209 * out], [0.011, 0.233, 0.123], 0.005, [0, 0.23 * out, -0.042]);
}

function nose(root, m) {
  const g = group(root, [0, 0, -2.131], [0, Math.PI, 0]);
  block(g, m.body, [0, 0.975, 0.004], [1.96, 0.901, 0.377], 0.18, null, 5);
  block(g, m.body, [0, 0.946, 0.119], [1.773, 0.736, 0.176], 0.089, null, 4);
  block(g, m.body, [0, 1.348, 0.046], [1.959, 0.152, 0.314], 0.072);
  const win = group(g, [0, 1.753, 0.059], [-0.194, 0, 0]);
  const rim = roundedPath(1.954, 0.916, 0.151);
  rim.holes.push(roundedPath(1.717, 0.721, 0.107));
  panel(win, m.body, rim, [0, 0, 0], 0.113, 0.018);
  pane(win, m, 0, 0, 1.72, 0.725, 0.111, 1);
  frame(win, m.dark, [0, 0, -0.071], 1.805, 0.793, 0.128, 0.045, 0.022);
  frame(win, m.rubber, [0, 0, 0.066], 1.785, 0.784, 0.135, 0.034, 0.02);
  for (const x of [-0.415, 0.376]) {
    disk(win, m.dark, [x - 0.11, -0.414, 0.101], 0.018, 0.04, [H, 0, 0]);
  }
  for (const s of SIDES) {
    const x = 0.656 * s;
    disk(g, m.under, [x, 1.078, 0.202], 0.16, 0.057, [H, 0, 0], 0.15);
    ring(g, m.zinc, [x, 1.078, 0.238], 0.129, 0.018);
    oval(g, m.chrome, [x, 1.078, 0.241], [0.124, 0.124, 0.036]);
    oval(g, m.headlamp, [x, 1.078, 0.261], [0.111, 0.111, 0.023]);
    for (let j = -5; j <= 5; j++) {
      const radius = 0.106 * Math.sqrt(1 - (j / 6) ** 2);
      bar(g, m.zinc, [x + j * 0.0175, 1.078 - radius, 0.28], [x + j * 0.0175, 1.078 + radius, 0.28], 0.0018);
    }
    disk(g, m.steel, [x, 0.827, 0.214], 0.077, 0.046, [H, 0, 0]);
    oval(g, m.amber, [x, 0.839, 0.249], [0.068, 0.057, 0.032]);
    oval(g, m.ivory, [x, 0.809, 0.241], [0.061, 0.026, 0.031]);
    block(g, m.dark, [0.743 * s, 0.55, 0.266], [0.426, 0.179, 0.222], 0.032);
    block(g, m.steel, [0.743 * s, 0.554, 0.386], [0.276, 0.091, 0.022], 0.015);
    block(g, m.amber, [0.743 * s, 0.554, 0.402], [0.213, 0.062, 0.015], 0.007);
    for (let i = -2; i <= 2; i++)
      bar(g, m.dark, [0.743 * s + 0.044 * i, 0.513, 0.417], [0.743 * s + 0.044 * i, 0.596, 0.417], 0.006);
    bar(g, m.chrome, [s * 0.007, 1.249, 0.217], [s * 0.089, 1.274, 0.222], 0.007);
  }
  block(g, m.under, [0, 0.756, 0.219], [0.896, 0.36, 0.065], 0.032);
  frame(g, m.steel, [0, 0.756, 0.26], 0.897, 0.373, 0.108, 0.021, 0.014);
  for (let x = -0.38; x < 0.4; x += 0.04)
    bar(g, m.steel, [x - 0.025, 0.612, 0.258], [x + 0.025, 0.9, 0.258], 0.005);
  for (let y = 0.63; y < 0.93; y += 0.041) bar(g, m.steel, [-0.389, y, 0.257], [0.389, y, 0.257], 0.005);
  block(g, m.dark, [0, 0.529, 0.274], [1.965, 0.167, 0.246], 0.046);
  tube(
    g,
    m.steel,
    [
      [-0.563, 0.558, 0.398],
      [-0.451, 0.837, 0.368],
      [-0.315, 0.916, 0.356],
      [0.315, 0.916, 0.356],
      [0.451, 0.837, 0.368],
      [0.563, 0.558, 0.398]
    ],
    0.034
  );
  block(g, m.steel, [0, 0.563, 0.412], [0.588, 0.096, 0.066], 0.018);
  disk(g, m.zinc, [0, 1.245, 0.22], 0.032, 0.021, [H, 0, 0]);
}

function rear(root, m) {
  const g = group(root, [0, 0, 2.137]);
  for (const s of SIDES) {
    const x = 0.436 * s;
    const door = roundedPath(0.865, 1.58, 0.075);
    door.holes.push(roundedPath(0.698, 0.563, 0.075, 0, 0.387));
    panel(g, m.body, door, [x, 1.341, 0.069], 0.082, 0.008);
    pane(g, m, x, 1.728, 0.699, 0.563, 0.076, 1);
    frame(g, m.dark, [x, 1.728, 0.109], 0.735, 0.598, 0.096, 0.024, 0.021);
    block(g, m.body, [0.901 * s, 1.334, -0.005], [0.176, 1.593, 0.218], 0.075);
    for (const y of [0.778, 1.387, 1.933]) {
      block(g, m.dark, [0.862 * s, y, 0.13], [0.083, 0.076, 0.041], 0.013);
      bar(g, m.zinc, [0.876 * s, y - 0.035, 0.154], [0.876 * s, y + 0.035, 0.154], 0.009);
    }
    block(g, m.under, [0.773 * s, 0.893, 0.129], [0.129, 0.352, 0.058], 0.027);
    for (const [y, lens] of [
      [0.791, m.red],
      [0.885, m.ivory],
      [0.98, m.amber]
    ]) {
      block(g, lens, [0.773 * s, y, 0.162], [0.095, 0.079, 0.031], 0.014);
    }
    block(g, m.red, [0.773 * s, 2.07, 0.124], [0.136, 0.045, 0.029], 0.012);
  }
  block(g, m.rubber, [0, 1.388, 0.008], [0.024, 1.54, 0.086]);
  block(g, m.dark, [0, 0.51, 0.133], [1.981, 0.163, 0.236], 0.032);
  block(g, m.steel, [0, 0.446, 0.213], [0.715, 0.057, 0.192], 0.01);
  for (let i = -6; i <= 6; i++) block(g, m.dark, [i * 0.051, 0.477, 0.24], [0.018, 0.012, 0.115]);
  block(g, m.steel, [0.479, 1.228, 0.147], [0.171, 0.044, 0.049], 0.016);
  // Side ladder to the rack.
  for (const x of [-0.775, -0.483]) {
    tube(
      g,
      m.steel,
      [
        [x, 0.633, 0.13],
        [x, 0.677, 0.284],
        [x, 2.271, 0.284],
        [x, 2.443, 0.106],
        [x, 2.444, -0.191]
      ],
      0.016
    );
  }
  for (let j = 0; j < 7; j++)
    bar(g, m.steel, [-0.775, 0.727 + j * 0.244, 0.283], [-0.483, 0.727 + j * 0.244, 0.283], 0.012);
}

function roof(root, m) {
  block(root, m.body, [0, 2.194, 0], [1.989, 0.182, 4.415], 0.091, null, 5);
  block(root, m.olive, [0, 2.137, 0], [2.012, 0.045, 4.45], 0.022);
  for (const s of SIDES) {
    block(root, m.body, [s * 0.907, 1.735, -2.042], [0.164, 0.841, 0.206], 0.074, [0.158, 0, 0], 3);
    block(root, m.body, [s * 0.913, 0.932, -2.115], [0.151, 0.786, 0.239], 0.074);
    for (const z of [-1.785, -0.79, 0.245, 1.367, 1.843]) {
      bar(root, m.steel, [s * 0.877, 2.159, z], [s * 0.848, 2.352, z], 0.021);
      block(root, m.under, [s * 0.883, 2.166, z], [0.096, 0.074, 0.134], 0.016);
    }
  }
  for (const y of [2.351, 2.491]) {
    const path = roundedPath(1.699, 4.064, 0.132);
    const points = path
      .getPoints(8)
      .slice(0, -1)
      .map((p) => [p.x, y, p.y]);
    tube(root, m.steel, points, 0.021, true, 88);
  }
  for (let k = 0; k < 14; k++) {
    const z = -1.873 + k * 0.29;
    bar(root, m.steel, [-0.85, 2.356, z], [0.85, 2.356, z], 0.014);
    if (k % 2 === 0 || k === 13)
      for (const s of SIDES) bar(root, m.steel, [s * 0.85, 2.351, z], [s * 0.85, 2.49, z], 0.012);
  }
  for (const x of [-0.52, 0, 0.52]) bar(root, m.dark, [x, 2.355, -2.027], [x, 2.355, 2.027], 0.014);
  block(root, m.dark, [0, 2.435, -2.051], [1.43, 0.094, 0.084], 0.017);
  for (let i = -14; i <= 14; i++)
    disk(root, m.zinc, [i * 0.046, 2.435, -2.095], 0.017, 0.017, [H, 0, 0], 0.017, 10);
}

function windscreen(vehicle, m, u) {
  const glass = group(group(vehicle, [0, 0, -2.131], [0, Math.PI, 0]), [0, 1.753, 0.059], [-0.194, 0, 0]);
  const wipers = [-0.415, 0.376].map((x) => {
    const arm = group(glass, [x - 0.11, -0.414, 0]);
    bar(arm, m.steel, [0, 0, 0.115], [0.195, 0.109, 0.111], 0.008);
    bar(arm, m.under, [-0.012, 0.074, 0.106], [0.442, 0.15, 0.102], 0.012);
    return assemble(arm, 'Windshield wiper', false);
  });
  const drops = mesh(
    glass,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { rain: u.rain, seconds: u.seconds, wet: u.wet },
      vertexShader: `
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform float rain,seconds,wet;
      vec3 bead(vec2 pt,float size){
        vec2 st=pt*size;
        vec2 i=floor(st);
        vec3 q=fract(vec3(i.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        vec3 h=fract((q.xxy+q.yzz)*q.zyx);
        float age=fract(seconds*(.081+.094*h.z)+h.y);
        vec2 d=fract(st)-.5-(h.xy-.5)*.546;
        d.y+=age*age*age*.147;
        float w=length(d*vec2(1.,.823));
        float r=.185*sqrt(h.z)*(.53+.47*age);
        float edge=smoothstep(.0,.046,r-w);
        return vec3(edge*(.136+.716*smoothstep(-.017,.143,d.y-d.x)),edge*r,edge);
      }
      void main(){
        vec2 d=p-vec2(p.x<-.099?-.525:.266,-.414);
        float clear=smoothstep(-.04,.018,d.x)*(1.-smoothstep(.444,.49,length(d)));
        vec3 a=bead(p,33.)+.58*bead(p+1.714,75.);
        float mist=(.51+.49*rain)*(.38+.62*rain)*(1.-.85*clear);
        gl_FragColor=vec4(mix(vec3(.112,.155,.184),vec3(.94,.972,1.),a.x),min(1.,a.z)*.564*mist*wet);
      }`
    }),
    new T.PlaneGeometry(1.69, 0.693),
    [0, 0, 0.009]
  );
  return (t) => {
    const sweep = Math.min(1, u.rain.value * 4);
    for (const arm of wipers) arm.rotation.z = sweep * 0.588 * (1 - Math.cos(t * 2.514));
    drops.visible = u.wet.value > 0.02;
  };
}

function suspension(m) {
  const part = new T.Group();
  disk(part, m.under, [0, -0.116, 0], 0.024, 0.237, null, 0.024, 10);
  disk(part, m.zinc, [0, -0.177, 0], 0.014, 0.125, null, 0.014, 10);
  for (const y of [-0.22, -0.01]) disk(part, m.steel, [0, y, 0], 0.072, 0.022, null, 0.076, 12);
  const coil = Array.from({ length: 53 }, (_, i) => {
    const a = (TAU * i) / 9;
    return [0.056 * Math.cos(a), -0.014 - i * 0.00391, 0.056 * Math.sin(a)];
  });
  tube(part, m.steel, coil, 0.009, false, 66, 6);
  return assemble(part, 'Coil and damper', false);
}

export function buildBody(vehicle, m, u, surfaceHeight) {
  const wipe = windscreen(vehicle, m, u);
  const body = group(vehicle);
  block(body, m.under, [0, 0.583, 0], [1.51, 0.21, 4.344], 0.034);
  block(body, m.walnut, [0, 0.711, 0], [1.802, 0.079, 4.383], 0.023);
  const axles = AXLES.map((z) => {
    const beam = disk(vehicle, m.under, [0, WHEEL, z], 0.089, 1.93);
    beam.name = 'Live axle';
    beam.castShadow = true;
    return beam;
  });
  const up = new T.Vector3(0, 1, 0);
  vehicle.userData.level = new T.Quaternion();
  for (const s of SIDES) sidePanel(body, m, s);
  nose(body, m);
  rear(body, m);
  roof(body, m);
  assemble(body, 'Steel camper body • open window frames');
  const prototype = wheel(m);
  const spring = suspension(m),
    contact = new T.Vector3(),
    rolling = [];
  for (const sign of SIDES)
    for (const z of AXLES) {
      const axis = group(vehicle, [sign * 0.879, WHEEL, z], [0, sign * H, 0]);
      const tire = prototype.clone();
      axis.add(tire);
      const damper = spring.clone();
      damper.position.set(sign * 0.678, WHEEL + 0.23, z - 0.1);
      vehicle.add(damper);
      rolling.push({ tire, axis, sign, damper, front: z < 0 });
    }
  prototype.position.set(0.018, 1.046, 2.437);
  vehicle.add(prototype);
  return (meters, steer, t, speed, acceleration) => {
    wipe(t);
    // Keep the seat camera on the road tangent while the sprung body loads up on turns.
    vehicle.userData.level.copy(vehicle.quaternion);
    vehicle.rotation.x += T.MathUtils.clamp(0.0048 * acceleration, -0.009, 0.009);
    vehicle.rotation.z = T.MathUtils.clamp(0.0021 * steer * speed * speed, -0.017, 0.017);
    for (const { tire, axis, sign, damper, front } of rolling) {
      contact
        .set(axis.position.x, 0, axis.position.z)
        .applyQuaternion(vehicle.quaternion)
        .add(vehicle.position);
      const travel = T.MathUtils.clamp(surfaceHeight(contact.x, contact.z) - contact.y, -0.054, 0.054);
      axis.position.y = WHEEL + travel;
      damper.scale.y = 1 - travel / 0.23;
      tire.rotation.z = (-sign * meters) / WHEEL;
      if (front)
        axis.rotation.y =
          sign * H - Math.atan2(Math.sin(steer), Math.cos(steer) - sign * 0.325 * Math.sin(steer));
    }
    for (const [i, beam] of axles.entries()) {
      const left = rolling[i].axis.position,
        right = rolling[i + 2].axis.position;
      beam.position.copy(left).lerp(right, 0.5);
      beam.quaternion.setFromUnitVectors(up, contact.subVectors(right, left).normalize());
    }
  };
}
