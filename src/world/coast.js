import * as T from '../../vendor/three.module.min.js';
import { assemble, bar, block, disk, group, oval, ring, surface, TAU } from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { sailing } from './alpine.js';

export function lampGlow(light) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { light },
    vertexShader: `varying vec3 n;
      void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n; uniform float light;
      void main(){float v=clamp(normalize(n).z,0.,1.);gl_FragColor=vec4(1.,.51,.121,light*pow(v,5.));}`
  });
}

function keeper(parent, m, pane) {
  const house = group(parent, [8.44, 2.71, 0.62], [0, -0.219, 0]);
  block(house, m.ivory, [0, 1.17, 0], [8.3, 3.78, 4.8]);
  for (const sign of [-1, 1]) {
    block(house, m.brick, [0, 3.83, sign * 1.37], [9.07, 0.24, 3.34], 0, [0.576 * sign, 0, 0]);
    surface(house, m.ivory, 1, 1, (u, v) => [sign * 4.15, 3.05 + 1.62 * v, (u - 0.5) * 4.8 * (1 - v)]);
  }
  block(house, m.slate, [-2.64, 4.35, 0.63], [0.79, 2.21, 0.76]);
  block(house, m.dark, [0, 1.21, 2.43], [1.01, 2.32, 0.13]);
  for (const x of [-2.69, 2.69]) {
    block(house, m.slate, [x, 1.64, 2.42], [1.48, 1.49, 0.15]);
    block(house, pane, [x, 1.64, 2.51], [1.21, 1.22, 0.055]);
    block(house, m.oak, [x, 1.64, 2.55], [0.071, 1.22, 0.041]);
  }
}

function lighthouse(g, m, r, route) {
  const x = route.path(route.length) + route.coast.islandX;
  const z = -route.length - route.coast.islandAhead;
  const island = group(g, [x, 0, z], [0, -0.804, 0]);
  const pane = new T.MeshBasicMaterial({ color: 0x755544, toneMapped: false });
  surface(island, m.stone, 88, 10, (u, v) => {
    const a = u * TAU;
    const edge = 1 + 0.122 * Math.sin(3 * a) + 0.093 * Math.sin(7 * a + v * 3);
    const y = 2.98 - 3.63 * v ** 4 + 0.67 * Math.sin(6 * a + 0.6) * v;
    return [v * 23.73 * edge * Math.cos(a) + 1.84, y, v * 13.42 * edge * Math.sin(a)];
  });
  for (let j = 0; j < 81; j++) {
    const a = j * 2.39996,
      d = 0.78 + 0.47 * r();
    const scale = 0.46 + 2.93 * r();
    const rock = group(
      island,
      [Math.cos(a) * d * 21 + 1.86, 0.376 + 0.26 * r(), Math.sin(a) * d * 12.21],
      [0.29 * r(), a, (r() - 0.5) * 0.94]
    );
    rock.scale.setScalar(scale);
    block(rock, j % 4 === 1 ? m.slate : m.stone, [0, 0, 0], [2.4, 1.1, 1.78], 0.378, null, 1);
  }
  keeper(island, m, pane);
  const tower = group(island, [0, 2.82, 0]);
  disk(tower, m.slate, [0, 0.28, 0], 3.27, 0.97, null, 3.58);
  disk(tower, m.ivory, [0, 3.41, 0], 2.63, 5.37, null, 3.064);
  disk(tower, m.scarlet, [0, 8.19, 0], 2.28, 4.2, null, 2.63);
  disk(tower, m.ivory, [0, 12.65, 0], 1.891, 4.73, null, 2.28);
  disk(tower, m.scarlet, [0, 15.26, 0], 2.74, 0.64, null, 1.88);
  disk(tower, m.charcoal, [0, 15.67, 0], 2.81, 0.214);
  for (const h of [16.12, 16.71]) ring(tower, m.charcoal, [0, h, 0], 2.603, 0.058, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const post = group(tower, [0, 0, 0], [0, a, 0]);
    bar(post, m.charcoal, [2.6, 15.69, 0], [2.6, 16.78, 0], 0.051);
    if (i % 2 === 0) bar(post, m.charcoal, [1.62, 16.29, 0], [1.62, 18.91, 0], 0.089);
  }
  disk(tower, m.brick, [0, 16.12, 0], 1.65, 0.87);
  disk(tower, pane, [0, 17.59, 0], 1.574, 2.16);
  disk(tower, m.scarlet, [0, 19.27, 0], 0.28, 1.38, null, 2.21);
  bar(tower, m.charcoal, [0, 19.62, 0], [0, 21.64, 0], 0.113, 0.052);
  for (const y of [2.44, 7.95, 12.62])
    block(tower, m.charcoal, [0, y, 3.136 - 0.082 * y], [0.67, 1.48, 0.16], 0, [-0.082, 0, 0]);
  // The lens brightens once at dusk. Its halo fades with distance and never flashes.
  const glow = lampGlow({ value: 0 });
  oval(tower, glow, [0, 17.6, 0], [4.65, 4.65, 4.65]);
  const day = pane.color.clone(),
    night = new T.Color(0xffedaa);
  return (time) => {
    const power = smooth(124, 146, time);
    pane.color.lerpColors(day, night, power);
    glow.uniforms.light.value = 0.49 * power;
  };
}

export function gulls(scene, m) {
  const flock = group(scene);
  for (const [x, h, z, tilt] of [
    [0, 0, 0, 0.26],
    [3.97, 1.7, 2.86, 0.04],
    [2.4, -0.07, 6.43, -0.18]
  ]) {
    const bird = group(flock, [x, h, z], [0, -0.79, tilt]);
    oval(bird, m.ivory, [0, 0, 0], [0.104, 0.094, 0.331], null, 9);
    for (const sign of [-1, 1]) {
      surface(bird, m.trim, 9, 2, (u, v) => [
        sign * u * 1.014,
        0.186 * Math.sin(u * 3.74) + u * (h * 0.117 - 0.064) - 0.049 * (2 * v - 1) ** 2,
        0.18 * Math.sin(4.1 * u) + (v - 0.5) * 0.328 * (1 - u ** 3)
      ]);
    }
  }
  assemble(flock, 'Gulls over the bay', false);
  for (const bird of flock.children) {
    bird.castShadow = false;
    bird.layers.enable(1);
  }
  return flock;
}

export function cape(scene, g, m, r, route) {
  const light = lighthouse(g, m, r, route);
  // The headlands overlap in the haze. Keep a gap on the sun's bearing.
  for (const [x, z, breadth, height] of [
    [341, -82, 112, 14],
    [428, -181, 133, 16],
    [313, -498, 93, 10],
    [46, -1258, 212, 20],
    [207, -1457, 218, 13],
    [768, -1080, 225, 17]
  ]) {
    const west = z < -900;
    surface(g, m.roof, 92, 12, (u, v) => {
      const a = u * TAU;
      const radius = v * (1 + 0.05 * Math.sin(13 * a) + 0.043 * Math.sin(7 * a + v * 3.3));
      const d = radius * Math.sin(a);
      const profile = west ? radius * Math.cos(a) : d;
      const ridge =
        1 +
        0.23 * Math.sin(11 * profile) +
        0.086 * Math.cos(27 * profile + x) +
        0.054 * Math.cos(83 * profile);
      return [
        x + (west ? breadth * 0.71 : 53) * radius * Math.cos(a),
        height * ridge * (1 - v ** 1.42) - 0.63,
        z + d * breadth
      ];
    });
  }
  const flock = gulls(scene, m);
  const boat = group(scene);
  sailing(boat, m);
  assemble(boat, 'Coastal sloop', false);
  for (const piece of boat.children) {
    piece.castShadow = false;
    piece.layers.enable(1);
  }
  boat.scale.setScalar(0.892);
  return (time) => {
    light(time);
    flock.position.set(
      45 + 2.42 * Math.sin(0.103 * time),
      10.71 + 1.537 * Math.cos(0.283 * time),
      -124 - 3.34 * time
    );
    flock.rotation.z = 0.154 * Math.sin(0.58 * time);
    boat.position.set(52 + 0.41 * time, 0.041 * Math.sin(0.733 * time), -306 - 0.17 * time);
    boat.rotation.y = 0.561;
    boat.rotation.z = 0.024 * Math.sin(0.59 * time);
  };
}
