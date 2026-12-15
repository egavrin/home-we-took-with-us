import * as T from '../../vendor/three.module.min.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  group,
  oval,
  panel,
  ring,
  surface,
  tube
} from '../camper/workshop.js';
import { sailing } from './alpine.js';
import { gulls } from './coast.js';
import { pod } from './pod.js';

const sides = [-1, 1];
const face = [H, 0, 0];

export function villageHouse(parent, m, paint, snow, station = false) {
  const front = group(parent);
  block(front, m.stone, [0, -0.96, 0], [7.77, 2.73, 5.87]);
  block(front, m.dark, [0, 0.391, 0], [7.83, 0.217, 5.92]);
  block(front, m.slate, [0, 6.114, 0], [0.193, 0.173, 6.91], 0.042);
  block(front, paint, [0, 2.085, 0], [7.56, 3.54, 5.7]);
  const roof = snow ? m.ivory : m.slate;
  for (const s of sides) {
    const gable = new T.Shape().moveTo(-3.78, 3.68).lineTo(0, 6.11).lineTo(3.78, 3.68);
    panel(front, paint, gable, [0, 0, 2.82 * s], 0.08, 0);
    block(front, roof, [2.07 * s, 4.76, 0], [5.16, 0.241, 6.79], 0, [0, 0, -0.582 * s]);
    block(front, m.oak, [2.07 * s, 4.64, 0], [5.17, 0.179, 6.69], 0, [0, 0, -0.582 * s]);
    for (const z of [-2.859, 2.859]) block(front, m.trim, [3.75 * s, 2.073, z], [0.157, 3.6, 0.176]);
    block(front, m.dark, [4.129 * s, 3.319, 0], [0.197, 0.312, 6.834]);
    block(front, m.trim, [4.196 * s, 3.4, 0], [0.089, 0.168, 6.873]);
    block(front, m.trim, [2.065 * s, 4.676, 3.419], [5.16, 0.205, 0.117], 0, [0, 0, -0.582 * s]);
    for (let i = 0; i < 8; i++) {
      const z = -2.998 + 0.86 * i;
      block(front, m.oak, [3.967 * s, 3.354, z], [0.751, 0.137, 0.129], 0, [0, 0, -0.582 * s]);
    }
    const pipe = 3.958 * s;
    disk(front, m.iron, [pipe, 1.771, 2.572], 0.064, 3.012, null, 0.067, 8);
    bar(front, m.iron, [pipe, 3.217, 2.572], [4.121 * s, 3.368, 2.572], 0.063);
    for (const z of [-1.43, 1.43]) {
      block(front, m.dark, [3.804 * s, 2.272, z], [0.122, 1.658, 1.082]);
      block(front, m.lamp, [3.875 * s, 2.283, z], [0.041, 1.43, 0.884]);
      block(front, m.trim, [3.917 * s, 2.236, z], [0.054, 0.073, 0.884]);
      block(front, m.trim, [3.918 * s, 2.264, z], [0.041, 1.491, 0.058]);
      block(front, m.dark, [3.897 * s, 1.425, z], [0.321, 0.113, 1.32]);
      block(front, m.trim, [3.89 * s, 3.132, z], [0.286, 0.119, 1.337]);
      oval(front, m.glow, [3.891 * s, 2.283, z], [1.09, 1.763, 1.362], null, 10);
    }
    const x = 2.245 * s;
    block(front, m.trim, [x, 2.314, 2.916], [1.358, 1.671, 0.151]);
    block(front, m.lamp, [x, 2.331, 3.002], [1.129, 1.372, 0.036]);
    oval(front, m.glow, [x, 2.331, 3.015], [1.532, 1.789, 1.197], null, 10);
    block(front, m.oak, [x, 2.306, 3.036], [0.082, 1.478, 0.055]);
    block(front, m.oak, [x, 2.361, 3.036], [1.238, 0.073, 0.055]);
    for (const a of sides) {
      const offset = x + 0.877 * a;
      block(front, m.dark, [offset, 2.334, 2.961], [0.339, 1.631, 0.114]);
      for (let j = 0; j < 8; j++)
        block(front, m.oak, [offset, 1.643 + j * 0.194, 3.026], [0.296, 0.141, 0.04], 0, [-0.193, 0, 0]);
      for (const h of [1.73, 2.88]) block(front, m.iron, [offset, h, 3.065], [0.32, 0.052, 0.03]);
    }
    block(front, m.oak, [x, 1.481, 3.079], [1.632, 0.126, 0.436]);
    if (snow) block(front, m.ivory, [x, 1.563, 3.139], [1.566, 0.08, 0.381]);
  }
  block(front, m.brick, [-2.08, 4.94, 0.09], [0.616, 2.277, 0.639]);
  block(front, m.stone, [-2.08, 6.067, 0.09], [0.76, 0.18, 0.77]);
  block(front, m.dark, [-2.08, 6.156, 0.09], [0.894, 0.071, 0.901]);
  for (const z of [-0.062, 0.242]) {
    disk(front, m.brick, [-2.08, 6.328, z], 0.129, 0.301, null, 0.139, 9);
    disk(front, m.iron, [-2.08, 6.469, z], 0.145, 0.052, null, 0.146, 9);
  }
  block(front, m.trim, [0, 1.644, 2.906], [1.44, 2.741, 0.156]);
  block(front, m.dark, [0, 1.599, 2.991], [1.226, 2.685, 0.106]);
  block(front, m.lamp, [0, 2.155, 3.063], [0.808, 1.153, 0.038]);
  block(front, m.oak, [0, 2.148, 3.092], [0.047, 1.174, 0.036]);
  block(front, m.oak, [0, 2.138, 3.092], [0.827, 0.054, 0.036]);
  oval(front, m.gold, [0.458, 1.372, 3.096], [0.061, 0.061, 0.061], null, 6);
  for (let i = 0; i < 3; i++)
    block(front, m.stone, [0, 0.246 - i * 0.178, 3.249 + i * 0.308], [1.947, 0.19, 0.429]);
  disk(front, m.dark, [0, 4.386, 2.888], 0.611, 0.149, face);
  disk(front, station ? m.lamp : m.window, [0, 4.386, 2.995], 0.499, 0.074, face);
  if (!station) {
    for (const angle of [0, H])
      block(front, m.oak, [0, 4.386, 3.047], [0.077, 1.017, 0.055], 0, [0, 0, angle]);
  }
  if (station) {
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      block(
        front,
        m.charcoal,
        [0.419 * Math.sin(a), 4.386 + 0.419 * Math.cos(a), 3.051],
        [0.038, 0.106, 0.019],
        0,
        [0, 0, -a]
      );
    }
    bar(front, m.iron, [0, 4.386, 3.067], [-0.095, 4.759, 3.067], 0.028);
    bar(front, m.iron, [0, 4.386, 3.067], [-0.217, 4.317, 3.067], 0.039);
    block(front, m.dark, [0, 3.589, 3.84], [9.1, 0.211, 2.41]);
    block(front, m.ivory, [0, 3.706, 3.84], [9.22, 0.077, 2.44]);
    for (const x of [-4.26, -1.47, 1.47, 4.26]) {
      block(front, m.oak, [x, 1.748, 4.53], [0.166, 3.54, 0.18]);
      bar(front, m.pine, [x, 2.371, 4.537], [x, 3.499, 3.684], 0.071);
    }
    for (let i = 0; i < 35; i++) {
      const y = 3.463 - 0.359 * Math.abs(Math.sin((i / 34) * Math.PI * 3));
      disk(front, m.lamp, [-4.3 + i * 0.255, y, 4.94], 0.043, 0.114, null, 0.067, 7);
    }
  }
}

function lamppost(parent, m, x, y, z, height) {
  const post = group(parent, [x, y, z]);
  const material = m.iron;
  disk(post, material, [0, height * 0.44, 0], 0.052, height * 0.895, null, 0.083, 10);
  disk(post, material, [0, 0.193, 0], 0.126, 0.396, null, 0.166, 10);
  const lantern = group(post, [0, height * 0.902, 0]);
  disk(lantern, m.lamp, [0, 0, 0], 0.183, 0.416, null, 0.138, 6);
  oval(lantern, m.glow, [0, 0, 0], [0.738, 0.79, 0.738], null, 10);
  disk(lantern, material, [0, -0.226, 0], 0.172, 0.092, null, 0.115, 6);
  disk(lantern, material, [0, 0.298, 0], 0.043, 0.162, null, 0.239, 6);
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    bar(
      lantern,
      material,
      [0.188 * Math.sin(a), 0.218, 0.188 * Math.cos(a)],
      [0.14 * Math.sin(a), -0.212, 0.14 * Math.cos(a)],
      0.012,
      0.012,
      5
    );
  }
  oval(lantern, m.gold, [0, 0.391, 0], [0.052, 0.085, 0.052], null, 7);
}

function railBed(g, m, route) {
  const [a, b] = route.viaduct;
  function railPoint(s, d, h) {
    const dx = (route.path(s + 0.3) - route.path(s - 0.3)) / 0.6;
    const k = d / Math.hypot(1, dx);
    return [route.path(s) + k, route.road(s) + h, -s + k * dx];
  }
  const ends = route.length + 203;
  for (let s = -105; s < ends; s += 0.651) {
    const angle = Math.atan(route.path(s + 0.5) - route.path(s - 0.5));
    block(g, m.dark, [route.path(s), route.road(s) - 0.202, -s], [2.43, 0.151, 0.222], 0, [0, -angle, 0]);
  }
  for (const sign of sides) {
    for (const [w, h, bottom, top, finish] of [
      [0.147, 0.093, -0.126, -0.094, m.iron],
      [0.061, 0.061, -0.099, -0.044, m.iron],
      [0.099, 0.089, -0.047, -0.009, m.silvery]
    ]) {
      const cross = [
        [-w / 2, bottom],
        [-h / 2, top],
        [h / 2, top],
        [w / 2, bottom]
      ];
      surface(g, finish, 3, 1118, (u, v) => {
        const [x, y] = cross[Math.round(3 * u)];
        return railPoint(-105 + (ends + 105) * v, x + sign * 0.744, y);
      });
    }
  }
  // Each pier spans the true curved track. The intrados stays clear of the water.
  const length = 20;
  for (let start = a; start < b; start += length) {
    const center = start + length / 2;
    const arch = new T.Shape();
    arch.moveTo(-10.04, -3.18);
    arch.lineTo(-8.37, -3.18);
    arch.lineTo(-8.37, 5.9);
    const spans = 31;
    const arc = [];
    for (let i = 0; i <= spans; i++) {
      const f = i / spans;
      const offset = 8.37 * (2 * f * f * (3 - 2 * f) - 1);
      const h = 5.9 + 34.37 * f * (1 - f);
      if (i) arch.lineTo(offset, h);
      arc.push([center + offset, h]);
    }
    arch.lineTo(8.37, -3.18);
    arch.lineTo(10.04, -3.18);
    for (let i = 0; i <= 10; i++) arch.lineTo(10.04 - 2.008 * i, 17.05);
    arch.closePath();
    const stone = panel(g, m.stone, arch, [0, 0, 0], 4.49, 0);
    const pos = stone.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const s = center + pos.getX(i);
      pos.setXYZ(i, route.path(s) + pos.getZ(i), pos.getY(i), -s);
    }
    stone.geometry.computeVertexNormals();
    for (const sign of sides) {
      for (let j = 0; j < spans; j++) {
        const [z, y] = arc[j],
          [zz, yy] = arc[j + 1];
        const dy = yy - y,
          dz = zz - z;
        const mid = (z + zz) * 0.5;
        const dx = route.path(zz) - route.path(z);
        const tilt = Math.atan2(dy, Math.hypot(dz, dx));
        const keystone = j === (spans - 1) / 2;
        const at = mid - 0.344 * Math.sin(tilt);
        const trim = block(
          g,
          m.trimStone,
          [route.path(at) + 2.33 * sign, (y + yy) / 2 + 0.344 * Math.cos(tilt), -at],
          [0.282, keystone ? 1.181 : 0.756, Math.hypot(dy, dz, dx) * 1.039]
        );
        trim.rotation.set(tilt, -Math.atan(dx / dz), 0, 'YXZ');
      }
      const foot = start;
      for (const [h, w] of [
        [0.694, 1.27],
        [5.87, 0.437]
      ]) {
        block(g, m.trimStone, [route.path(foot) + 2.265 * sign, h, -foot], [0.37, w, 3.695], 0, [
          0,
          -Math.atan((route.path(foot + 1) - route.path(foot - 1)) * 0.5),
          0
        ]);
      }
    }
  }
  for (let s = a - 2; s < b + 2; s += 2) {
    const z = s + 1;
    const delta = route.path(z + 1) - route.path(z - 1);
    const yaw = -Math.atan(delta / 2);
    block(g, m.trimStone, [route.path(z), 17.107, -z], [4.97, 0.336, Math.hypot(2, delta) + 0.058], 0, [
      0,
      yaw,
      0
    ]);
    for (const side of sides) {
      const x = route.path(s) + side * 2.08;
      block(g, m.stone, [x, 17.46, -s], [0.22, 0.516, 0.231]);
      const next = route.path(s + 2) + side * 2.08;
      bar(g, m.iron, [x, 17.739, -s], [next, 17.739, -s - 2], 0.062);
    }
  }
}

function station(g, m, route, s) {
  const yaw = -Math.atan((route.path(s + 1) - route.path(s - 1)) / 2);
  const platform = group(g, [route.path(s), route.road(s), -s], [0, yaw, 0]);
  block(platform, m.stone, [5.95, -0.262, 0], [8.46, 1.934, 35.9]);
  block(platform, m.trimStone, [5.95, 0.772, 0], [8.48, 0.154, 36.16]);
  block(platform, m.trim, [1.886, 0.853, 0], [0.143, 0.022, 36.09]);
  const house = group(platform, [10.7, 0.616, -1.46], [0, -H, 0]);
  house.scale.setScalar(1.34);
  villageHouse(house, m, s > 0 ? m.brick : m.paint, true, true);
  for (const z of [-16.91, -8.12, 6.72, 15.83]) lamppost(platform, m, 2.391, 0.86, z, 3.28);
  for (const z of [-11.23, 9.82]) {
    block(platform, m.pine, [3.35, 1.321, z], [0.517, 0.121, 2.552], 0.039);
    block(platform, m.pine, [3.553, 1.695, z], [0.121, 0.47, 2.554], 0.023);
    for (const i of [-0.903, 0.903]) block(platform, m.charcoal, [3.41, 1.119, z + i], [0.314, 0.619, 0.127]);
  }
}

function flurries(scene, uniforms, r) {
  const coords = [];
  for (let i = 0; i < 5670; i++) coords.push(84 * r() - 42, 29 * r(), -469 - 375 * r());
  const snow = new T.BufferGeometry();
  snow.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  const points = new T.Points(
    snow,
    new T.ShaderMaterial({
      uniforms: { ...uniforms, pixelHeight: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
    uniform float seconds,pixelHeight;
    varying float opacity;
    void main(){
      vec3 p=position;
      float k=fract(p.x*112.59+p.z*31.12);
      p.y=mod(p.y-seconds*(.425+.31*k),29.)+15.2;
      p.x+=.415*sin(seconds*.68+position.y);
      p.z+=.35*cos(seconds*.42+position.x);
      float d=distance(cameraPosition,p);
      opacity=(1.-smoothstep(27.,61.,d))*smoothstep(2.4,6.,d)*smoothstep(79.,113.,seconds);
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*(.018+.031*k)/max(.4,-v.z),1.,6.);
    }`,
      fragmentShader: `
      varying float opacity;
      void main(){gl_FragColor=vec4(1.,.959,.936,opacity*.87*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5))));}
    `
    })
  );
  points.onBeforeRender = (renderer) => {
    points.material.uniforms.pixelHeight.value = renderer.domElement.height;
  };
  scene.add(points);
}

export function mountainLine(scene, g, m, r, route, uniforms) {
  railBed(g, m, route);
  station(g, m, route, 0);
  station(g, m, route, route.length + 2);
  for (const [s, d, angle, k] of [
    [38, 18, -1.15, 0.84],
    [68, 24, -1.46, 1.18],
    [79, 31, -1.73, 1.15],
    [120, 17, -1.24, 0.961],
    [156, 31, -1.34, 0.9],
    [197, -21, 0.581, 1.13],
    [505, -39, 0.42, 1.34],
    [654, 33, -0.686, 1.017],
    [791, 24, -0.56, 0.84],
    [788, -27, 0.87, 1.21],
    [799, -39, 0.516, 0.86]
  ]) {
    const h = group(g, [route.path(s) + d, route.ground(d, s) - 0.861, -s], [0, angle, 0]);
    h.scale.setScalar(k);
    villageHouse(h, m, r() < 0.5 ? m.oak : m.brick, true);
    block(h, m.oak, [0, 0.303, 3.601], [7.87, 0.239, 1.528]);
    for (const x of [-3.724, -2.171, -0.953, 0.953, 2.171, 3.724]) {
      block(h, m.pine, [x, -0.465, 4.18], [0.133, 3.45, 0.14]);
    }
    for (const side of sides) {
      block(h, m.oak, [side * 2.371, 1.271, 4.18], [3.036, 0.133, 0.163]);
      block(h, m.ivory, [side * 2.371, 1.383, 4.18], [3.038, 0.106, 0.183]);
    }
  }
  flurries(scene, uniforms, r);
}

function jetty(g, m, route, s) {
  const turn = -Math.atan(route.path(s + 0.5) - route.path(s - 0.5));
  const pier = group(g, [route.path(s), 0, -s], [0, turn, 0]);
  const reach = s === 0 ? 19.81 : 18.37;
  for (let i = 0; i < 41; i++) {
    block(pier, m.deck, [2.866, 0.713, (i - 20) * 0.231], [2.011, 0.133, 0.224]);
  }
  for (const z of [-0.867, 0.867])
    block(pier, m.oak, [3.75 + reach / 2, 0.544, z + 0.11], [reach, 0.247, 0.192]);
  const count = Math.ceil(reach / 0.246);
  for (let i = 0; i < count; i++)
    block(pier, m.deck, [3.886 + (i * reach) / count, 0.713, 0.11], [reach / count - 0.008, 0.129, 2.104]);
  for (const s of sides) {
    const x = 2.866 + 0.875 * s;
    block(pier, m.dark, [x, 0.487, 0], [0.181, 0.312, 9.21]);
    for (const z of [-4.513, -1.481, 1.481, 4.513]) {
      const pole = group(pier, [x, 0, z]);
      disk(pole, m.oak, [0, 0.352, 0], 0.139, 1.934, null, 0.159, 10);
      disk(pole, m.trim, [0, 1.298, 0], 0.149, 0.066, null, 0.149, 10);
      for (const y of [0.873, 0.945, 1.068]) disk(pole, m.bronze, [0, y, 0], 0.163, 0.044, null, 0.163, 10);
      if (s < 0) {
        ring(pole, m.charcoal, [-0.199, 0.422, 0], 0.237, 0.072, [0, H, 0], 21);
        bar(pole, m.twine, [-0.141, 0.968, 0], [-0.201, 0.647, 0], 0.025);
      }
    }
    for (let i = 0; i < 3; i++) {
      const z = -4.513 + 3.01 * i;
      for (const tilt of sides)
        bar(pier, m.oak, [x, 0.267 + tilt * 0.293, z], [x, 0.267 - tilt * 0.293, z + 3.017], 0.072, 0.072, 6);
    }
    lamppost(pier, m, 3.456, 0.771, s * 3.667, 2.268);
    for (let i = 0; i < 5; i++) {
      const dx = 4.023 + ((reach - 1.6) * i) / 4;
      const z = 1.008 * s + 0.113;
      disk(pier, m.pine, [dx, 0.528, z], 0.081, 2.194, null, 0.136, 9);
      if (i) {
        const span = (reach - 1.6) * 0.25;
        tube(
          pier,
          m.twine,
          [
            [dx - span, 1.428, z],
            [dx - span * 0.5, 1.221, z],
            [dx, 1.428, z]
          ],
          0.026,
          false,
          10,
          5
        );
      }
      if (i === 2 || i === 4) lamppost(pier, m, dx - 0.35, 0.749, z, 2.673);
    }
  }
  for (const [x, z, r] of [
    [3.46, 2.182, 0.123],
    [3.214, 2.76, -0.182],
    [3.39, -2.576, 0.118]
  ]) {
    const box = group(pier, [x, 0.997, z], [0, r, 0]);
    block(box, m.oak, [0, 0, 0], [0.433, 0.434, 0.481]);
    for (const y of [-0.179, 0.179]) block(box, m.pine, [0, y, 0], [0.463, 0.063, 0.527]);
    block(box, m.pine, [-0.225, 0, 0], [0.035, 0.059, 0.572], 0, [0.622, 0, 0]);
  }
}

function beacon(g, m, route) {
  const [offset, z] = route.islands[0];
  const base = group(g, [route.path(z) + offset, route.ground(offset, z) - 0.57, -z]);
  disk(base, m.stone, [0, 0.055, 0], 2.103, 1.71, null, 2.36, 12);
  for (let i = 0; i < 5; i++) {
    disk(
      base,
      i % 2 ? m.brick : m.trim,
      [0, 1.839 + 2.139 * i, 0],
      1.742 - (i + 1) * 0.178,
      2.14,
      null,
      1.742 - i * 0.178,
      19
    );
  }
  disk(base, m.iron, [0, 11.469, 0], 1.634, 0.28, null, 1.267, 24);
  ring(base, m.charcoal, [0, 12.385, 0], 1.467, 0.033, face);
  for (let i = 0; i < 14; i++) {
    const a = (TAU * i) / 14;
    disk(base, m.iron, [Math.cos(a) * 1.467, 11.974, Math.sin(a) * 1.467], 0.027, 0.861, null, 0.028, 5);
  }
  disk(base, m.lamp, [0, 12.381, 0], 0.816, 1.623, null, 0.816, 10);
  oval(base, m.glow, [0, 12.381, 0], [2.671, 2.671, 2.671], null, 14);
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10;
    disk(base, m.dark, [Math.cos(a) * 0.839, 12.37, Math.sin(a) * 0.839], 0.046, 1.727, null, 0.043, 6);
  }
  disk(base, m.brick, [0, 13.701, 0], 0.069, 1.122, null, 1.144, 14);
  oval(base, m.gold, [0, 14.265, 0], [0.159, 0.199, 0.159], null, 10);
  for (const side of sides) {
    block(base, m.dark, [1.706 * side, 2.12, 0], [0.069, 2.169, 1.166]);
    for (let i = 0; i < 3; i++)
      block(base, m.lamp, [side * (1.428 - 0.278 * i), 4.691 + i * 2.452, 0], [0.317, 0.733, 0.437]);
  }
}

function village(g, m, r, route) {
  for (const [s, d, heading, scale, c] of [
    [-19, 6, -1.39, 1.12, m.paint],
    [-8, 4.75, -1.64, 0.94, m.brick],
    [1, 8.1, -1.57, 1.07, m.ochre],
    [12, 6.2, -1.96, 1.12, m.paint],
    [24, 4.59, -1.718, 0.91, m.brick],
    [39, 5.6, -1.316, 0.848, m.oak],
    [411, 5.39, -0.786, 0.874, m.paint],
    [426, 6.38, -1.116, 1.055, m.ochre],
    [439, 5.69, -1.121, 0.9, m.oak],
    [450, 9.95, -1.213, 1.141, m.brick],
    [462, 5.49, -1.282, 0.933, m.paint],
    [473, 8.79, -0.696, 1.027, m.brick],
    [468, 21.4, -1.156, 1.298, m.oak],
    [437, 23.1, -1.971, 1.139, m.brick]
  ]) {
    const offset = route.shore(1, s) + d;
    const h = group(g, [route.path(s) + offset, route.ground(offset, s) - 0.35, -s], [0, heading, 0]);
    h.scale.setScalar(scale);
    villageHouse(h, m, c, false);
    block(h, m.oak, [0, 0.246, 3.631], [7.895, 0.252, 1.329]);
    for (const x of [-3.682, -1.327, 1.327, 3.682]) {
      block(h, m.dark, [x, -0.934, 4.092], [0.233, 2.621, 0.221]);
      block(h, m.trim, [x, 0.824, 4.094], [0.129, 0.973, 0.128]);
      block(h, m.oak, [x, 1.339, 4.094], [0.181, 0.097, 0.171]);
    }
    for (const side of sides) {
      for (const y of [0.614, 1.228]) block(h, m.trim, [2.493 * side, y, 4.093], [2.448, 0.073, 0.087]);
      bar(h, m.oak, [3.682 * side, 0.019, 4.092], [1.327 * side, -1.097, 4.092], 0.087);
      bar(h, m.oak, [3.682 * side, -1.097, 4.092], [1.327 * side, 0.019, 4.092], 0.087);
    }
    for (let i = 0; i < 4; i++) {
      const y = 0.244 - i * 0.153;
      block(h, m.oak, [0, y, 4.217 + i * 0.435], [1.967, 0.176, 0.46]);
    }
    if (r() < 0.6) lamppost(h, m, -1.737, -0.594, 4.121, 3.667);
    for (const side of sides) {
      for (const z of [1.32, -1.271]) {
        block(h, m.oak, [side * 3.936, 0.571, z], [0.266, 2.04, 0.271]);
      }
    }
  }
  jetty(g, m, route, 0);
  jetty(g, m, route, route.length);
  for (const [s, d, yaw, k] of [
    [18, 14.71, -1.346, 0.689],
    [30, -15.218, 0.837, 0.954],
    [76, 37.7, -0.078, 1.19],
    [219, -39.87, 1.1, 0.94],
    [341, 21.64, -0.212, 0.711],
    [465, -16.3, -1.083, 0.877]
  ]) {
    const mooring = group(g, [route.path(s) + d, 0, -s], [0, yaw, 0]);
    sailing(mooring, m);
    mooring.scale.setScalar(k);
  }
  for (const [s, d] of [
    [27, 7.287],
    [39, -8.311],
    [107, 11.92],
    [172, -12.7],
    [292, 11.85],
    [354, -10.65],
    [399, 7.61],
    [425, -6.32]
  ]) {
    const buoy = group(g, [route.path(s) + d, 0, -s], [r() * 0.073, 0, 0.088]);
    disk(buoy, m.rust, [0, 0.14, 0], 0.301, 0.667, null, 0.525, 12);
    disk(buoy, m.trim, [0, 0.306, 0], 0.34, 0.096, null, 0.4, 12);
    disk(buoy, m.scarlet, [0, 0.688, 0], 0.064, 0.741, null, 0.091, 10);
    oval(buoy, m.lamp, [0, 1.072, 0], [0.108, 0.147, 0.108], null, 8);
  }
}

export function harbour(scene, g, m, r, route, uniforms) {
  village(g, m, r, route);
  beacon(g, m, route);
  const swim = pod(scene, m, route, uniforms);
  const flock = gulls(scene, m);
  const sloop = group(scene);
  sailing(sloop, m);
  assemble(sloop, 'Sea crossing', false);
  for (const o of sloop.children) {
    o.castShadow = false;
    o.layers.enable(1);
  }
  sloop.scale.setScalar(1.034);
  return (t) => {
    swim(t);
    const d = 23.54 * Math.tanh((t - 53) / 23.54);
    sloop.rotation.set(0.013 * Math.cos(t * 0.56), 0.768, 0.027 * Math.sin(t * 0.416));
    sloop.position.set(17.149 + 0.617 * d, 0.043 * Math.sin(t * 0.79), -184 - 0.78 * d);
    flock.position.set(
      9.52 + 1.32 * Math.sin(0.28 * t) - 1.113 * d,
      10.22 + 1.371 * Math.cos(0.216 * t),
      -172 + 1.746 * d
    );
    flock.rotation.y = 2.477;
    flock.rotation.z = 0.173 * Math.sin(0.427 * t);
  };
}
