import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import { lakeVertex, lakeShader } from './waves.js';
import { groundVertex, groundShader, waterVertex, waterShader } from './light.js';

export function grid(rows, cols, point) {
  const pos = new Float32Array(rows * cols * 3),
    uv = new Float32Array(rows * cols * 2);
  const index = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const [x, y, z, u, v] = point(i, j);
      pos.set([x, y, z], k * 3);
      uv.set([u, v], k * 2);
      if (i && j) index.push(k - cols - 1, k - cols, k, k - cols - 1, k, k - 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

function terrain(route) {
  const samples = [
    -435, -329, -254, -198, -122, -92, -73, -59, -49, -40, -34, -29, -25, -22, -19, -16, -14, -12, -11
  ];
  for (let d = -10; d <= 10; d += 0.5) samples.push(d);
  samples.push(
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    22,
    24,
    26,
    29,
    32,
    36,
    41,
    48,
    57,
    70,
    89,
    112,
    150,
    194,
    243,
    313,
    442
  );
  if (route.berth) {
    // Sample the changing shore closely enough to seat rocks and timber piles on both banks.
    for (let d = -158; d <= 158; d += 3.18)
      if (Math.abs(d) > 21 && samples.every((x) => Math.abs(x - d) > 0.83)) samples.push(d);
    samples.sort((a, b) => a - b);
  }
  const section = [];
  for (let s = -600; s < -60; s += 18) section.push(s);
  for (let s = -60; s < route.length + 84; s += 0.91) section.push(s);
  for (let s = route.length + 84; s < route.length + 630; s += 18) section.push(s);
  return grid(section.length, samples.length, (i, j) => {
    const d = samples[i],
      s = section[j];
    return [route.path(s) + d, route.ground(d, s), -s, d, s];
  });
}

function distantBank(route) {
  return grid(508, 57, (i, j) => {
    const s = -683 + (j * (route.length + 1350)) / 507;
    const x = route.opposite(s) - 14 + Math.pow(i / 56, 1.42) * 500;
    return [x, route.farGround(x, s), -s, 420, s];
  });
}

const fract = (x) => x - Math.floor(x);
const hash = (x, y) => fract(Math.sin(x * 413.3 + y * 81.6) * 5487.8427);
const lerp = (a, b, t) => a + (b - a) * t;
function valueNoise(x, z) {
  const i = Math.floor(x),
    k = Math.floor(z);
  const a = smooth(0, 1, x - i),
    b = smooth(0, 1, z - k);
  return lerp(lerp(hash(i, k), hash(i + 1, k), a), lerp(hash(i, k + 1), hash(i + 1, k + 1), a), b);
}

export function relief(x, z) {
  return (
    valueNoise(x, z) * 0.556 +
    valueNoise(2 * x + 8.8, z * 2.013) * 0.276 +
    valueNoise(x * 4.18, z * 4.07 + 8.32) * 0.122 +
    valueNoise(x * 8.01, z * 8.31) * 0.046
  );
}

const ridges = /* glsl */ `
uniform vec3 mist,sunDir;
uniform sampler2D noise, moss, gneiss;
uniform float mountains,warmth;
varying vec3 world,norm;
varying vec2 ds;
void main(){
  vec3 ray=world-cameraPosition;
  float dist=length(ray);
  float glare=pow(max(0.,dot(normalize(ray),sunDir)),13.);
  vec3 n=normalize(norm);
  float light=dot(n,sunDir);
  vec2 uv=world.xz/148.;
  float pattern=.74*texture2D(noise,uv).g+.26*texture2D(noise,uv*4.3).r;
  vec2 bedrock=vec2(dot(world.xz,vec2(.0046,.0072)),world.y*.014)+world.zz*vec2(.0023,.0013);
  vec3 grain=texture2D(gneiss,bedrock+vec2(.1*pattern)).rgb;
  float high=mountains*smoothstep(83.,142.,world.y+32.*(pattern-.5));
  vec3 wood=mix(vec3(.101,.221,.199),vec3(.439,.453,.234),smoothstep(.0,.6,light+.16*(pattern-.5)));
  float exposure=smoothstep(-.354,.526,light+.14*(pattern-.5));
  vec3 rock=grain*vec3(.739,.817,.942)+vec3(.029,.073,.12);
  vec3 c=mix(wood,rock*mix(vec3(.419,.552,.702),vec3(1.46,1.358,1.16),exposure),high);
  float snowHeight=world.y+18.*n.y+33.*(pattern-.5)+33.*(grain.r-.535);
  float snow=smoothstep(159.,189.,snowHeight)*high*smoothstep(.04,.565,n.y);
  c=mix(c,mix(vec3(.551,.656,.783),vec3(1.183,.958,.816),exposure),snow);
  c*=.81+.38*pattern;
  vec3 sky=mix(vec3(.622,.685,.743),mist,.465+glare*.31);
  vec3 air=sky+glare*vec3(.199,.083,.013);
  float sunset=smoothstep(.15,.994,warmth);
  vec3 shade=mix(vec3(.408,.406,.479),vec3(.394,.351,.564),mountains);
  vec3 lightSide=mix(vec3(1.,.638,.328),vec3(.954,.544,.532),mountains);
  air=mix(air,mix(shade,lightSide,.74*glare),sunset);
  // The valley loses the direct sun before the snowfields do.
  float line=mix(39.,184.,sunset);
  float rose=smoothstep(line-32.,line+26.,snowHeight)*mountains*(.32+.68*exposure);
  vec3 twilight=c*vec3(.522,.463,.637)+vec3(.094,.071,.168);
  twilight=mix(twilight,c*vec3(1.31,.642,.499)+vec3(.153,.087,.042),rose);
  c=mix(c,twilight,sunset);
  float fog=.129+(.748-.294*mountains)*(1.-exp(-dist*.00153));
  fog-=mountains*sunset*high*.107;
  gl_FragColor=vec4(mix(c,air,fog),1.);
}`;

// Concentric ranges surround the route. Every ridge has slopes on both sides.
export function mountains(route, alps) {
  if (alps) {
    const [columns, rows] = alps;
    if (columns * rows !== alps.length - 2) throw new Error('Incomplete alpine height field');
    return grid(rows, columns + 1, (i, j) => {
      const a = (i / columns) * 2 * Math.PI;
      const r = 730 + (j / (rows - 1)) * 1780;
      const y = alps[2 + j * columns + (i % columns)] / 80;
      return [
        r * Math.sin(a),
        y * (route.id === 'train' ? 1.924 : 1.155),
        -r * Math.cos(a) - route.length * 0.5,
        i / columns,
        j / (rows - 1)
      ];
    });
  }
  const rings = [880, 1160, 1450, 1900];
  const n = 574;
  const rows = 26;
  return grid(rows * rings.length, n + 1, (i, j) => {
    const k = Math.floor(j / rows);
    const v = (j % rows) / (rows - 1),
      a = (i / n) * 2 * Math.PI;
    const radius = rings[k] * (0.609 + v * 0.736);
    const x = Math.cos(a) * radius,
      z = Math.sin(a) * radius;
    const high = relief(x / (338 + k * 102) + k, z / (313 + k * 88));
    const corrugation = relief(x * 0.031, z * 0.031);
    const peak = (44 + k * 22) * (0.46 + 1.39 * high);
    const profile = Math.sin(v * Math.PI) ** 0.86;
    const height = peak * profile * (0.865 + 0.217 * corrugation) - 18;
    return [x, height, z - route.length * 0.5, i / n, v];
  });
}

export function ground(scene, route, uniforms, alps, compact) {
  function add(geo, material) {
    const mesh = new T.Mesh(geo, material);
    mesh.layers.enable(1);
    scene.add(mesh);
    return mesh;
  }
  const soil = new T.ShaderMaterial({ uniforms, vertexShader: groundVertex, fragmentShader: groundShader });
  const road = add(terrain(route), soil);
  // Puddles read the forest mirror. Its source layer must exclude its receiver.
  if (route.timber) road.layers.disable(1);
  if (route.opposite) add(distantBank(route), soil);
  if (!route.coast)
    add(
      mountains(route, alps),
      new T.ShaderMaterial({
        uniforms,
        vertexShader: groundVertex,
        fragmentShader: ridges,
        side: T.DoubleSide
      })
    );
  if (route.berth) {
    const divisions = compact ? 106 : 184;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(2, 2, divisions, divisions),
      new T.ShaderMaterial({ uniforms, vertexShader: lakeVertex, fragmentShader: lakeShader })
    );
    mesh.frustumCulled = false;
    scene.add(mesh);
  } else if (Number.isFinite(route.water)) {
    const plane = route.creek
      ? new T.PlaneGeometry(92, 30)
      : route.coast
        ? new T.PlaneGeometry(4096, route.length + 4096)
        : new T.PlaneGeometry(2048, route.length + 1900);
    plane.rotateX(-Math.PI / 2);
    plane.translate(0, route.water, -(route.creek || route.length / 2));
    const river = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        uniforms,
        vertexShader: waterVertex,
        fragmentShader: waterShader
      })
    );
    scene.add(river);
  }
}
