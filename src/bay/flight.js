import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import {
  assemble,
  group,
  block,
  bar,
  oval,
  disk,
  ring,
  tube,
  panel,
  surface,
  frame,
  paint,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { lacquer, weathering } from '../vehicles/finishes.js';
import { balloon } from '../world/alpine.js';
import { dial, print } from '../camper/cabin.js';

const sides = [-1, 1],
  axle = [H, 0, 0];
const lerp = T.MathUtils.lerp;
function wing(g, mat, x0, x1, y, z, chord, thickness, tip = false) {
  // A rounded leading edge and a thin trailing edge, with a slight dihedral.
  surface(g, mat, 28, tip ? 11 : 5, (u, v) => {
    const a = TAU * u,
      t = (1 - Math.cos(a)) * 0.5;
    const c = tip ? Math.sqrt(Math.max(0.003, 1 - v * v)) : 1;
    const r = thickness * 0.5 * Math.sin(a) * (0.65 + 0.78 * (1 - t)) + 0.027 * Math.sin(t * Math.PI);
    return [
      lerp(x0, x1, v),
      y + (Math.abs(x1) - Math.abs(x0)) * 0.033 * v + r * c,
      z + (t - 0.5) * chord * c
    ];
  });
}
function pontoons(g, m) {
  const sections = [
    [-3.97, 0.018, 0.655, 0.527],
    [-3.78, 0.106, 0.61, 0.215],
    [-3.26, 0.209, 0.536, -0.094],
    [-2.41, 0.295, 0.461, -0.226],
    [-1.28, 0.327, 0.459, -0.282],
    [-0.26, 0.335, 0.436, -0.343],
    [-0.245, 0.335, 0.436, -0.196],
    [1.51, 0.255, 0.423, -0.034],
    [2.43, 0.167, 0.379, 0.114],
    [2.68, 0.125, 0.364, 0.152]
  ];
  for (const s of sides) {
    const mount = group(g, [s * 1.164, 0, 0]);
    const pts = sections.map(([z, w, top, b]) => [
      [0, top + 0.011, z],
      [w * 0.73, top, z],
      [w, top - 0.041, z],
      [w, b + (top - b) * 0.296, z],
      [0.7 * w, b + 0.096, z],
      [0, b, z],
      [-0.7 * w, b + 0.096, z],
      [-w, b + (top - b) * 0.296, z],
      [-w, top - 0.041, z],
      [-w * 0.73, top, z],
      [0, top + 0.011, z]
    ]);
    surface(
      mount,
      m.zinc,
      10,
      pts.length - 1,
      (u, v) => pts[Math.round(v * (pts.length - 1))][Math.round(10 * u)]
    );
    for (const j of [1, 3, 7, 9])
      tube(
        mount,
        m.steel,
        pts.map((row) => row[j]),
        0.013,
        false,
        28,
        5
      );
    for (let i = 1; i < 9; i++) {
      const row = pts[i];
      bar(mount, m.steel, row[2], row[3], 0.007);
      bar(mount, m.steel, row[8], row[7], 0.007);
      bar(mount, m.chrome, row[1], row[9], 0.009);
    }
    block(mount, m.steel, [0, 0.233, 2.77], [0.035, 0.651, 0.356], 0.016, [-0.3, 0, 0]);
    for (const z of [-2.13, 0.718]) {
      bar(g, m.zinc, [s * 1.164, 0.4, z], [s * 0.616, 1.495, z + 0.36], 0.068, 0.057);
      bar(g, m.iron, [s * 1.164, 0.4, z], [-s * 0.619, 1.495, z + 0.36], 0.011, 0.011, 5);
      block(mount, m.iron, [0, 0.452, z], [0.26, 0.077, 0.152], 0.014);
    }
    bar(g, m.zinc, [s * 1.164, 0.424, 0.69], [s * 0.57, 1.559, -1.685], 0.043);
    bar(g, m.iron, [s * 1.164, 0.446, -2.16], [s * 0.63, 1.519, 1.074], 0.012);
    block(mount, m.mat, [0, 0.455, -0.722], [0.429, 0.043, 2.03], 0.015);
    bar(g, m.zinc, [s * 0.714, 1.451, -1.39], [s * 4.653, 3.257, -1.365], 0.059, 0.044);
    bar(g, m.zinc, [s * 2.88, 2.441, -1.371], [s * 2.88, 3.196, -0.66], 0.023);
    for (let j = 0; j < 2; j++)
      block(mount, m.steel, [s * -0.169, 0.767 + 0.33 * j, -0.89], [0.312, 0.041, 0.874], 0.01);
  }
  for (const z of [-2.114, 0.69]) bar(g, m.zinc, [-1.164, 0.349, z], [1.164, 0.349, z], 0.05);
}
function fuselage(g, m) {
  // A series of bulkheads along the taper. The cabin has open window apertures.
  const stations = [
    [-3.2, 0.642, 1.475, 2.351],
    [-2.796, 0.745, 1.356, 2.306],
    [-2.35, 0.792, 1.214, 2.358],
    [-1.94, 0.821, 1.202, 2.372],
    [-1.34, 0.829, 1.197, 2.391],
    [0.318, 0.811, 1.263, 2.366],
    [1.244, 0.693, 1.457, 2.382],
    [2.4, 0.51, 1.639, 2.496],
    [4.677, 0.158, 2.014, 2.481],
    [5.071, 0.041, 2.224, 2.435]
  ];
  function band(mat, from, to, side) {
    surface(g, mat, 7, stations.length - 1, (u, v) => {
      const [z, w, b, t] = stations[Math.round(v * (stations.length - 1))];
      const q = lerp(from, to, u);
      const x = w * Math.pow(Math.sin(H * q), 0.544);
      return [side * x, b + (t - b) * (1 - Math.pow(Math.cos(H * q), 1.045)), z];
    });
  }
  // A shallow rolled skin closes the gap between the round cowling and the windscreen.
  const bonnet = (u, i) => {
    const [z, w, , top] = stations[i],
      q = 2 * u - 1;
    return [w * q, top + [0.364, 0.422, 0.298, 0.14][i] * Math.max(0, 1 - q * q) ** 0.77, z];
  };
  surface(g, m.gold, 20, 3, (u, v) => bonnet(u, Math.round(v * 3)));
  for (const s of sides) {
    const seam = [0, 1, 2, 3].map((i) => bonnet(0.5 + s * 0.246, i));
    tube(g, m.ochre, seam, 0.006, false, 10, 5);
    for (let i = 0; i < 8; i++) {
      const a = i / 8;
      const p = bonnet(0.5 + 0.269 * s, 1),
        q = bonnet(0.5 + 0.269 * s, 2);
      oval(
        g,
        m.zinc,
        [lerp(p[0], q[0], a), lerp(p[1], q[1], a) + 0.004, lerp(p[2], q[2], a)],
        [0.008, 0.006, 0.008],
        null,
        6
      );
    }
    band(m.wine, 0, 0.717, s);
    band(m.gold, 0.717, 0.75, s);
    band(m.ivory, 0.75, 0.781, s);
    band(m.gold, 0.781, 1, s);
    surface(g, m.gold, 7, 4, (u, v) => {
      const [z, w, y, roof] = [
        [0.862, 0.749, 2.301, 3.328],
        [1.244, 0.697, 2.36, 3.214],
        [2.407, 0.513, 2.421, 2.894],
        [4.675, 0.152, 2.384, 2.578],
        [5.071, 0.042, 2.355, 2.446]
      ][Math.round(v * 4)];
      return [s * w * Math.cos(u * H), lerp(y, roof, Math.sin(u * H)), z];
    });
    const pane = group(g, [s * 0.813, 2.777, -0.305], [0, s * H, 0]);
    for (const [z, w] of [
      [-0.578, 0.914],
      [0.46, 1.016]
    ]) {
      const local = z * s;
      frame(pane, m.gold, [local, 0, 0], w, 0.934, 0.131, 0.086, 0.084);
      frame(pane, m.iron, [local, 0, 0.027], w - 0.147, 0.79, 0.069, 0.032, 0.024);
      block(pane, m.window, [local, 0, 0], [w - 0.195, 0.735, 0.02], 0.009);
    }
    bar(g, m.gold, [s * 0.786, 2.363, -2.313], [s * 0.764, 3.243, -1.378], 0.053);
    bar(g, m.iron, [s * 0.718, 2.423, -2.255], [s * 0.718, 3.244, -1.386], 0.014);
    bar(g, m.gold, [s * 0.81, 2.357, -2.078], [s * 0.817, 2.373, 1.041], 0.056);
    block(g, m.chrome, [s * 0.822, 2.2, -0.224], [0.046, 0.044, 0.257], 0.015);
    const tail = group(g, [0, 2.354, 3.864]);
    wing(tail, m.gold, 0, s * 1.853, 0, 0, 1.182, 0.135);
    wing(tail, m.wine, s * 1.853, s * 2.212, 0.062, 0, 1.182, 0.135, true);
    const tip = new T.Shape()
      .moveTo(-0.51, 0.062)
      .quadraticCurveTo(0.36, -0.871, 0.57, 0.386)
      .lineTo(-0.05, 0.292)
      .closePath();
    panel(tail, m.gold, tip, [s * 1.835, 0, 0], 0.066, 0.018, [0, -H, 0]);
    wing(g, m.gold, s * 0.777, s * 6.418, 3.241, -0.655, 2.042, 0.282);
    wing(g, m.wine, s * 6.418, s * 7.274, 3.428, -0.655, 2.042, 0.282, true);
    for (const j of [1.32, 2.415, 3.38, 4.428, 5.342, 6.203]) {
      bar(g, m.ochre, [s * j, 3.32 + j * 0.033, -1.196], [s * j, 3.306 + j * 0.033, -0.215], 0.009, 0.009, 5);
      bar(g, m.steel, [s * j, 3.215 + j * 0.033, 0.194], [s * j, 3.184 + j * 0.033, 0.437], 0.017, 0.017, 6);
    }
    for (const x of [3.95, 6.122])
      bar(g, m.iron, [s * x, 3.172 + x * 0.033, -0.428], [s * x, 3.203 + x * 0.033, 0.414], 0.018, 0.018, 6);
    oval(g, s === -1 ? m.red : m.green, [s * 7.266, 3.444, -0.677], [0.076, 0.054, 0.091]);
  }
  const fin = new T.Shape()
    .moveTo(2.07, 2.478)
    .bezierCurveTo(3.233, 2.62, 3.47, 4.426, 4.121, 4.502)
    .quadraticCurveTo(4.693, 4.397, 4.915, 2.342)
    .lineTo(3.1, 2.353)
    .closePath();
  panel(g, m.gold, fin, [0, 0, 0], 0.131, 0.046, [0, -H, 0]);
  const trim = new T.Shape()
    .moveTo(3.247, 3.265)
    .lineTo(4.833, 2.966)
    .lineTo(4.802, 3.249)
    .lineTo(3.427, 3.538)
    .closePath();
  panel(g, m.wine, trim, [0, 0, 0], 0.224, 0, [0, -H, 0]);
  block(g, m.gold, [0, 3.278, -0.145], [1.726, 0.146, 2.726], 0.063);
  block(g, m.leather, [0, 3.191, -0.21], [1.626, 0.047, 2.688], 0.022);
  block(g, m.window, [0, 2.789, -1.926], [1.53, 1.184, 0.028], 0.01, [0.727, 0, 0]);
  bar(g, m.iron, [0, 2.45, -2.286], [0, 3.261, -1.389], 0.012);
  bar(g, m.iron, [-0.813, 3.161, -1.472], [0.813, 3.161, -1.472], 0.018);
  for (const s of sides) {
    bar(g, m.zinc, [s * 0.68, 2.388, -2.292], [s * 0.68, 3.21, -1.45], 0.018);
    bar(g, m.rubber, [s * 0.718, 3.177, -1.434], [s * 0.817, 3.132, -1.129], 0.042);
    for (let i = 0; i < 5; i++) {
      const t = i * 0.18 + 0.13;
      oval(g, m.chrome, [s * 0.676, 2.414 + t * 0.793, -2.274 + 0.853 * t], [0.013, 0.011, 0.013], null, 6);
    }
    const shade = group(g, [s * 0.409, 3.169, -1.409], [-0.073, 0.012 * s, 0]);
    block(shade, m.mat, [0, 0, 0], [0.677, 0.042, 0.159], 0.027);
    block(shade, m.zinc, [0.049 * s, -0.022, 0.066], [0.068, 0.022, 0.021], 0.007);
  }
  const panelFace = group(g, [0, 2.458, -1.482], [-0.137, 0, 0]);
  block(panelFace, m.iron, [0, -0.078, -0.27], [1.539, 0.518, 0.531], 0.064);
  block(panelFace, m.leather, [0, 0.181, -0.173], [1.548, 0.066, 0.429], 0.029);
  for (const [j, x] of [-0.617, -0.438, -0.247, -0.068, 0.137, 0.357, 0.573].entries()) {
    const radius = j === 3 ? 0.071 : 0.083;
    dial(panelFace, m, x, 0.057, radius, [0.081, -1.37, 2.418, -0.475, -1.967, -0.818, 1.773][j]);
    if (j === 4 || j === 2)
      bar(panelFace, m.ivory, [x - 0.042, 0.052, 0.034], [x + 0.038, 0.061, 0.034], 0.002);
    if (j !== 3) dial(panelFace, m, x, -0.116, 0.061, 2.37 * j);
    for (const s of sides)
      disk(panelFace, m.chrome, [x + s * radius, 0.135, 0.002], 0.006, 0.015, axle, 0.006, 6);
  }
  for (const s of sides) {
    bar(g, m.steel, [0.061 * s, 2.496, -1.36], [0.061 * s, 2.663, -1.42], 0.012);
    oval(g, s === -1 ? m.red : m.dark, [0.061 * s, 2.671, -1.427], [0.034, 0.031, 0.042], null, 12);
  }
  block(g, m.mat, [0, 2.683, -1.975], [0.231, 0.082, 0.313], 0.027);
  const compass = group(g, [0, 2.742, -1.841], [0.017, -0.12, 0]);
  dial(compass, m, 0, 0, 0.048, -1.81);
  for (const s of sides) {
    block(g, m.tan, [s * 0.426, 1.941, -0.388], [0.652, 0.222, 0.777], 0.086);
    block(g, m.leather, [s * 0.426, 2.173, -0.04], [0.65, 0.892, 0.176], 0.078, [-0.14, 0, 0]);
    ring(g, m.dark, [s * 0.419, 2.256, -1.217], 0.146, 0.017, axle);
    bar(g, m.iron, [s * 0.419, 2.266, -1.281], [s * 0.419, 1.877, -1.654], 0.045);
  }
}
export function aircraft(root, m, maps, photo) {
  Object.assign(m, {
    gold: lacquer(0xffbc28, 0.337, 0.261),
    wine: lacquer(0xad3021, 0.327, 0.192),
    green: paint(0x71ed9a, 0.31, 0, { emissive: 0x146e47 }),
    ochre: paint(0xbc8838, 0.423, 0.271),
    iron: paint(0x31373b, 0.366, 0.66)
  });
  m.zinc.color.setHex(0xbcc0be);
  m.zinc.roughness = 0.351;
  for (const mat of [m.gold, m.wine, m.zinc]) mat.side = T.DoubleSide;
  const g = group(root);
  pontoons(g, m);
  fuselage(g, m);
  const c = [0, 2.002, -3.129];
  disk(g, m.wine, c, 0.748, 0.998, axle, 0.704, 48);
  for (const [z, r] of [
    [-3.609, 0.667],
    [-2.636, 0.736],
    [-2.829, 0.747]
  ])
    ring(g, m.chrome, [0, 2.002, z], r, 0.021, axle, 52);
  disk(g, m.mat, [0, 2.002, -3.638], 0.598, 0.033, axle);
  for (let i = 0; i < 9; i++) {
    const cylinder = group(g, [0, 2.002, -3.645], [0, 0, (i * TAU) / 9]);
    disk(cylinder, m.steel, [0, 0.363, 0], 0.107, 0.388);
    for (let k = 0; k < 4; k++)
      disk(cylinder, m.zinc, [0, 0.279 + 0.045 * k, 0], 0.126, 0.019, null, 0.126, 10);
  }
  disk(g, m.chrome, [0, 2.002, -3.819], 0.223, 0.48, axle, 0.06);
  print(g, m, photo, [0.62, 2.712, -1.798], 0.187, 0.14, [-0.108, -0.113, 0.046]);
  weathering(m, maps);
  assemble(g, 'Riveted high-wing floatplane');
  const rotor = group(root, [0, 2.002, -3.821]);
  const blade = paint(0x373534, 0.521, 0.38, {
    transparent: true,
    opacity: 0.167,
    depthWrite: false,
    side: T.DoubleSide
  });
  for (let i = 0; i < 3; i++) {
    const hub = group(rotor, null, [0, 0, (i * TAU) / 3]);
    oval(hub, blade, [0, 0.678, 0], [0.083, 0.637, 0.032], [0, 0.44, 0.048]);
    oval(hub, blade, [0.018, 1.18, 0], [0.062, 0.129, 0.033]);
  }
  assemble(rotor, 'Propeller', false);
  return (meters, speed) => {
    rotor.rotation.z = 0.315 + 0.261 * meters;
    blade.opacity = 0.964 - 0.797 * smooth(0.18, 5.3, speed);
  };
}

export function aerostat(root, m, photo) {
  const canopy = group(root, [0, 11.925, 0]);
  const cloth = (color) => {
    const finish = paint(color, 0.866, 0, {
      side: T.DoubleSide,
      map: m.linen.map,
      emissive: 0x5b2007,
      emissiveIntensity: 0.08
    });
    finish.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 panelUV; varying vec3 seamPos;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n panelUV=uv; seamPos=position;'
        );
      shader.fragmentShader =
        'varying vec2 panelUV; varying vec3 seamPos;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          float x=panelUV.x;
          float y=17.*panelUV.y+.049*sin(3.14159*x);
          float chord=1.-smoothstep(.0,.027+fwidth(x),min(x,1.-x));
          float band=max(.0,1.-smoothstep(.0,.043+.37*fwidth(y),abs(fract(y)-.5)));
          float shade=1.-.41*chord-.198*band;
          float age=sin(floor(y+.5)*34.138+floor(3.1831*atan(seamPos.z,seamPos.x))*1.961);
          float crinkle=.023*sin(23.*seamPos.y+sin(seamPos.x*4.211)+.342*seamPos.z);
          diffuseColor.rgb*=shade*(.916+.12*sin(3.14159*x)+.053*age+crinkle);
          diffuseColor.rgb+=vec3(.078,.045,.019)*smoothstep(.74,.931,panelUV.y);
        `
        );
    };
    return finish;
  };
  const colors = {
    poppy: cloth(0xe46227),
    canvas: cloth(0xffdf8b),
    rust: cloth(0xb63323),
    gold: cloth(0xe28c26),
    dark: m.tan,
    paint: m.leather
  };
  for (const c of [colors.poppy, colors.canvas, colors.rust, colors.gold]) c.color.multiplyScalar(2.41);
  balloon(canopy, colors, true);
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20;
    const corner = (Math.floor(i / 5) + 0.5) * H;
    bar(
      canopy,
      m.steel,
      [1.055 * Math.sin(corner), -9.706, 0.843 * Math.cos(corner)],
      [1.33 * Math.sin(a), -8.77, 1.33 * Math.cos(a)],
      0.0095
    );
  }
  assemble(canopy, 'Twenty sewn gores and suspension lines');
  const g = group(root);
  block(g, m.oak, [0, 0.074, 0], [1.89, 0.148, 1.558], 0.047);
  for (const s of sides) {
    for (const t of sides) {
      const x = s * 0.86,
        z = t * 0.702;
      bar(g, m.leather, [x, 0.04, z], [x * 0.87, 2.245, z * 0.83], 0.063, 0.041);
      bar(g, m.brass, [x * 0.87, 2.245, z * 0.83], [s * 1.17, 3.146, t * 0.678], 0.019);
      bar(g, m.leather, [x, 1.092, z], [-x, 1.092, z], 0.071);
      bar(g, m.leather, [x, 1.092, z], [x, 1.092, -z], 0.071);
    }
    for (let i = 0; i < 28; i++) {
      const y = i * 0.0335 + 0.131;
      for (const front of [true, false]) {
        const a = front ? 0.858 : 0.704,
          b = front ? 0.697 : 0.863;
        const material = i % 4 ? m.oak : m.walnut;
        surface(g, material, 39, 3, (u, v) => {
          const length = (2 * u - 1) * a,
            round = Math.sin(Math.PI * v);
          const weave = 0.0141 * Math.cos(Math.PI * (length / (front ? 0.138 : 0.123) + i));
          const depth = s * (b + weave + 0.013 * round);
          const h = y + (v - 0.5) * 0.043 + 0.0017 * Math.sin(13 * u + i);
          return front ? [length, h, depth, u, v * 0.061] : [depth, h, length, u, v * 0.051];
        });
      }
    }
    for (let i = -5; i <= 5; i++) {
      bar(g, m.tan, [0.138 * i, 0.118, s * 0.715], [0.138 * i, 1.086, s * 0.715], 0.017, 0.017, 5);
      bar(g, m.tan, [s * 0.88, 0.118, 0.123 * i], [s * 0.88, 1.086, 0.123 * i], 0.017, 0.017, 5);
    }
    for (const z of [-0.54, 0.54]) {
      const x = 0.861 * s;
      bar(g, m.leather, [x, 0.063, z], [x * 1.024, 1.08, z], 0.042, 0.035, 7);
      block(g, m.brass, [x * 1.065, 0.822, z], [0.021, 0.067, 0.111], 0.01);
    }
    const burner = group(g, [0.239 * s, 2.389, 0]);
    disk(burner, m.steel, [0, 0, 0], 0.162, 0.343, null, 0.123);
    for (let i = 0; i < 7; i++) ring(burner, m.chrome, [0, i * 0.029, 0], 0.164, 0.014, [H, 0, 0], 24);
    disk(burner, m.light, [0, 0.211, 0], 0.131, 0.024);
    bar(g, m.steel, [0.747 * s, 2.213, -0.6], [0.747 * s, 2.213, 0.6], 0.042);
    bar(g, m.steel, [0.747, 2.213, 0.549 * s], [-0.747, 2.213, 0.549 * s], 0.044);
    bar(g, m.steel, [0.241 * s, 2.213, -0.6], [0.241 * s, 2.213, 0.6], 0.026);
    tube(
      g,
      m.rubber,
      [
        [0.246 * s, 2.22, 0],
        [0.68 * s, 2.14, 0.296],
        [0.722 * s, 1.41, 0.427],
        [0.583 * s, 0.558, 0.353]
      ],
      0.022
    );
    const bag = group(g, [s * 0.998, 0.513, 0.264]);
    oval(bag, m.linen, [0, 0.041, 0], [0.185, 0.318, 0.211]);
    tube(
      bag,
      m.oak,
      [
        [0, 0.326, 0],
        [-0.053 * s, 0.615, -0.026],
        [-0.152 * s, 0.549, -0.011]
      ],
      0.02
    );
  }
  print(g, m, photo, [0.524, 0.869, -0.664], 0.2, 0.144, [0.08, 0, -0.044]);
  assemble(g, 'Wicker basket, burner, leather rim and ballast');
  return (t) => {
    const power = 0.5 + 0.5 * Math.sin(0.421 * t + 2.6);
    for (const c of [colors.poppy, colors.canvas, colors.rust, colors.gold])
      c.emissiveIntensity = 0.105 + 0.94 * power ** 5;
  };
}
