import { shoals } from './tide.js';
import { seaLight } from './reef.js';
import * as T from '../../vendor/three.module.min.js';
import {
  paint,
  tube,
  assemble,
  group,
  bar,
  block,
  oval,
  disk,
  ring,
  surface,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { lacquer, weathering } from '../vehicles/finishes.js';
import { print, dial } from '../camper/cabin.js';
import { randomStream } from '../routes.js';

const axis = [H, 0, 0],
  sides = [-1, 1];
export function submersible(parent, m, maps, photo) {
  const g = group(parent),
    rotors = [];
  const shell = (m.redPaint = lacquer(0xff8234, 0.31, 0.294));
  const frost = (m.enamel = lacquer(0xecead8, 0.244, 0.134));
  const keel = (m.graphite = lacquer(0x27343b, 0.367, 0.284));
  const port = m.window;
  port.color.setHex(0x92c9ce);
  port.envMapIntensity = 0.74;
  // Acrylic dome, pressure flange, aft bulkhead and curved battery fairings.
  oval(g, port, [0, 0.02, -0.532], [1.113, 1.108, 1.124], null, 50);
  oval(g, keel, [0, 0.065, 1.01], [1.015, 1.013, 0.862], null, 32);
  disk(g, keel, [0, 0, 0.406], 1.107, 0.534, axis, 1.104, 40);
  ring(g, keel, [0, 0, 0.091], 0.98, 0.12);
  ring(g, m.zinc, [0, 0, 0.021], 1.038, 0.047);
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32;
    disk(g, m.chrome, [1.038 * Math.cos(a), 1.038 * Math.sin(a), -0.021], 0.019, 0.021, axis, 0.019, 6);
  }
  for (const s of sides) {
    shell.side = frost.side = T.DoubleSide;
    const cheek = (t, v) => {
      const x = 0.81 + 0.378 * Math.sin(Math.PI * (0.054 + 0.822 * t)) + 0.047 * Math.sin(Math.PI * v);
      const z = 1.478 - 2.667 * t + 0.366 * v;
      const bottom = 0.442 - 1.383 * t - 0.34 * t * t;
      const top = 0.964 - 0.223 * t - 1.672 * t * t;
      return [s * x, bottom + (top - bottom) * v, z];
    };
    surface(g, shell, 29, 6, cheek);
    surface(g, frost, 29, 7, (t, v) => {
      const [x, y, z] = cheek(t, 1);
      return [x * (1 - 0.317 * v), y + 0.173 * Math.sin(v * 1.72), z - 0.043 * v];
    });
    surface(g, keel, 29, 5, (t, v) => {
      const [x, y, z] = cheek(t, 0);
      return [x * (1 - 0.201 * v), y - 0.113 * Math.sin(v * 1.75), z + 0.097 * v];
    });
    tube(
      g,
      m.zinc,
      Array.from({ length: 15 }, (_, i) => cheek(i / 14, 0.965)),
      0.015
    );
    for (let i = 0; i <= 11; i++) {
      const p = cheek((i + 0.272) / 12, 0.106);
      p[0] += 0.009 * s;
      disk(g, m.zinc, p, 0.018, 0.021, [0, 0, H], 0.018, 6);
    }
    const pod = [s * 1.179, -0.244, 0.794];
    const thruster = group(g, pod);
    disk(thruster, keel, [0, 0, -0.153], 0.268, 0.566, axis, 0.211);
    oval(thruster, keel, [0, 0, -0.408], [0.214, 0.214, 0.28]);
    for (const z of [0.02, 0.347]) ring(thruster, shell, [0, 0, z], 0.257, 0.045);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU,
        x = 0.256 * Math.cos(a),
        y = 0.256 * Math.sin(a);
      bar(thruster, m.steel, [x, y, 0.04], [x, y, 0.36], 0.021);
    }
    const screw = group(parent, [pod[0], pod[1], pod[2] + 0.212]);
    oval(screw, m.brass, [0, 0, 0], [0.083, 0.083, 0.176]);
    for (let i = 0; i < 4; i++) {
      const blade = group(screw, null, [0, 0, H * i]);
      oval(blade, m.zinc, [0.143, 0, 0], [0.097, 0.054, 0.021], [0.63, 0, 0.32], 9);
    }
    rotors.push(assemble(screw, 'Ducted screw', false));
    bar(g, m.steel, [s * 0.649, -0.55, -0.482], [s * 0.843, -1.23, -0.597], 0.064);
    bar(g, m.steel, [s * 0.652, -0.55, 0.741], [s * 0.844, -1.23, 0.77], 0.064);
    block(g, keel, [s * 0.836, -1.224, 0.052], [0.277, 0.174, 2.677], 0.075);
    tube(
      g,
      m.zinc,
      [
        [s * 0.861, -1.266, 0.911],
        [s * 0.861, -1.267, -1.17],
        [s * 0.811, -1.208, -1.399],
        [s * 0.76, -1.05, -1.446]
      ],
      0.034
    );
    const lamp = group(g, [s * 0.797, -0.683, -0.991], [0, -s * 0.174, 0]);
    disk(lamp, keel, [0, 0, 0], 0.131, 0.284, axis, 0.148);
    ring(lamp, m.zinc, [0, 0, -0.145], 0.137, 0.023);
    for (let i = 0; i < 7; i++) {
      const a = (TAU * i) / 6;
      disk(
        lamp,
        m.headlamp,
        [i ? 0.074 * Math.sin(a) : 0, i ? 0.074 * Math.cos(a) : 0, -0.15],
        0.034,
        0.024,
        axis
      );
    }
    block(g, m.leather, [s * 0.365, 0.012, -0.135], [0.59, 0.897, 0.108], 0.05);
    block(g, m.tan, [s * 0.365, 0.406, -0.211], [0.416, 0.196, 0.137], 0.053);
    block(g, keel, [s * 0.365, -0.451, -0.356], [0.608, 0.143, 0.668], 0.058);
    bar(g, m.steel, [s * 0.494, -0.76, -0.578], [s * 0.437, -0.382, -1.221], 0.038);
    bar(g, m.steel, [s * 0.586, -0.465, -1.135], [s * 0.79, -0.116, -1.237], 0.017);
    tube(
      g,
      keel,
      [
        [s * 0.466, -0.484, -1.134],
        [s * 0.406, -0.534, -1.067],
        [s * 0.428, -0.68, -0.819],
        [s * 0.497, -0.831, -0.5]
      ],
      0.059
    );
    tube(
      g,
      m.zinc,
      [
        [s * 0.779, -0.11, -1.228],
        [s * 0.949, -0.25, -0.974],
        [s * 0.966, -0.237, -0.47]
      ],
      0.033
    );
  }
  disk(g, frost, [0, 1.098, 0.361], 0.601, 0.248, null, 0.836, 40);
  disk(g, keel, [0, 1.24, 0.361], 0.517, 0.072);
  ring(g, m.chrome, [0, 1.289, 0.361], 0.346, 0.029, [H, 0, 0]);
  disk(g, frost, [0, 0, 1.711], 0.49, 0.129, axis, 0.53);
  disk(g, m.steel, [0, 0, 1.804], 0.413, 0.083, axis, 0.446);
  ring(g, m.zinc, [0, 0, 1.864], 0.336, 0.026);
  for (let i = 0; i < 9; i++) {
    const y = (i - 4) * 0.068;
    block(g, m.zinc, [0, y, 1.865], [Math.sqrt(0.11 - y * y) * 1.85, 0.02, 0.034], 0.008);
  }
  bar(g, m.steel, [-0.314, 1.196, 0.654], [-0.314, 1.728, 0.654], 0.019);
  oval(g, m.amber, [-0.314, 1.731, 0.654], [0.044, 0.081, 0.044]);
  block(g, keel, [0, -0.93, -0.292], [1.423, 0.156, 1.714], 0.061);
  block(g, keel, [-0.296, -0.531, -0.424], [0.512, 0.132, 0.511], 0.049);
  block(g, frost, [-0.296, -0.325, -0.217], [0.519, 0.432, 0.117], 0.047);
  for (const dx of [-0.153, 0.153]) {
    bar(g, m.steel, [dx - 0.296, -0.757, -0.814], [dx - 0.296, -0.404, -0.772], 0.024);
    oval(g, keel, [dx - 0.296, -0.36, -0.772], [0.038, 0.072, 0.038]);
  }
  const panel = group(g, [0, -0.349, -1.214], [-0.515, 0, 0]);
  block(panel, keel, [0, 0, 0], [1.216, 0.277, 0.166], 0.051);
  const gauges = group(panel, [0, 0, 0.079]);
  for (let i = -1; i <= 1; i++) dial(gauges, m, i * 0.189, 0, i ? 0.071 : 0.094);
  for (let i = 0; i < 5; i++)
    disk(gauges, i === 1 ? m.amber : m.zinc, [-0.384, 0.078 - 0.038 * i, 0.02], 0.011, 0.016, axis);
  print(g, m, photo, [0.411, -0.267, -1.104], 0.213, 0.152, [-0.236, -0.23, 0]);
  tube(
    g,
    m.chrome,
    [
      [-0.791, -0.118, -1.237],
      [-0.542, -0.206, -1.398],
      [0, -0.24, -1.486],
      [0.542, -0.206, -1.398],
      [0.791, -0.118, -1.237]
    ],
    0.018
  );
  weathering(m, maps);
  assemble(g, 'Observation capsule');
  return (t) => {
    for (const [i, screw] of rotors.entries()) screw.rotation.z = sides[i] * t * 3.86;
  };
}

export const deepSky =
  seaLight +
  /* glsl */ `
varying vec3 direction;
uniform bool underWings;
uniform vec3 plane;
uniform sampler2D submerged;
void main(){
  vec3 ray=normalize(direction);
  vec3 water=waterColumn(ray);
  if(underWings&&ray.y>.545){
    vec2 p=cameraPosition.xz-ray.xz*cameraPosition.y/ray.y;
    vec2 ripple=texture2D(swell,p*.0416667).gb-.5;
    vec3 surface=normalize(vec3(.091*ripple.x,-1.,.091*ripple.y));
    vec3 air=refract(ray,surface,1.333);
    if(air.y>.01){
      vec2 uv=.5+(p+air.xz*(plane.y+1.85)/air.y-plane.xz)/vec2(32.,18.);
      vec4 aircraft=texture2D(submerged,clamp(uv,.001,.999));
      water=mix(water,.288*water+vec3(.026,.126,.136)+.139*aircraft.rgb,aircraft.a*smoothstep(.04,.42,air.y));
    }
  }
  gl_FragColor=vec4(water,1.);
}`;

function animal(material, u, kind) {
  material.side = T.DoubleSide;
  material.customProgramCacheKey = () => kind;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = u.seconds;
    shader.uniforms.submergedView = u.submergedView;
    shader.uniforms.currentMap = u.noise;
    shader.vertexShader =
      `uniform float seconds;
    varying vec3 localSkin, waterPoint;
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      localSkin=position;
      ` +
          (kind === 'whale'
            ? `
        float sway=smoothstep(-1.,6.36,position.z);
        float delay=1.-step(.76,length(modelMatrix[0].xyz));
        float stroke=seconds-1.446*delay;
        transformed.y+=sway*1.141*sin(stroke*1.09-position.z*.61);
        transformed.x+=.174*sway*cos(stroke*.753-position.z*.55);
        float fin=smoothstep(1.4,4.6,abs(position.x));
        transformed.y+=fin*(.568+.784*sin(stroke*.722+1.5));
        transformed.x*=1.-.079*fin*cos(stroke*.722+1.5);
      `
            : `
        float beat=seconds*1.379+.529*modelMatrix[3].x;
        transformed.y+=.531*pow(min(1.,abs(position.x)*.581),1.54)*sin(beat-abs(position.x)*1.773-position.z);
        transformed.y+=.117*position.z*position.z*sin(.81*seconds-position.z*2.);
      `) +
          `
      waterPoint=(modelMatrix*vec4(transformed,1.)).xyz;
    `
      );
    shader.fragmentShader =
      `uniform float seconds;
    varying vec3 localSkin, waterPoint;
    uniform sampler2D currentMap;
    uniform bool submergedView;
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 n=texture2D(currentMap,localSkin.zy*.723+localSkin.xz*.136).rgb;
      float sun=texture2D(currentMap,waterPoint.xz*.13+vec2(0.,seconds*.034)).r;
      float spots=texture2D(currentMap,localSkin.xz*1.997).b;
      float caustic=pow(1.-abs(sun-.5)*1.82,5.);
      diffuseColor.rgb*=vec3(.626,.925,.982)*(.48+n.r*.754+.58*caustic+spots*.26);
      if(submergedView){
        float depth=-waterPoint.y;
        if(depth<-.03)discard;
        float silver=smoothstep(1.49,2.1,abs(localSkin.x))*(1.-smoothstep(.65,1.71,localSkin.z));
        float edge=smoothstep(.87,1.,abs(dot(normalize(vNormal),normalize(vViewPosition))));
        vec3 skin=mix(vec3(.045,.222,.29),vec3(.203,.435,.521),.21+.53*edge+.24*spots);
        skin=mix(skin,vec3(.734,.988,.906),silver);
        skin*=.738+.267*n.g+.297*caustic+.218*pow(spots,5.);
        float haze=smoothstep(1.,8.66,depth);
        gl_FragColor=vec4(mix(skin,vec3(.026,.315,.393),.61*haze),(.974-.57*haze)*(1.-smoothstep(6.6,9.3,depth)));
        return;
      }
    `
      );
  };
  return material;
}

function humpback(root, u, r) {
  const g = group(root);
  const skin = animal(paint(0x465864, 0.489, 0.087), u, 'whale'),
    pale = animal(paint(0xc3cbc7, 0.62), u, 'whale'),
    pleat = animal(paint(0x829394, 0.534), u, 'whale'),
    eye = animal(paint(0x17242b, 0.161), u, 'whale');
  // z, half breadth, half depth and vertical centre, from rostrum to tail stock.
  const stations = [
    [-6.23, 0.025, 0.052, 0.091],
    [-6.07, 0.614, 0.368, 0.057],
    [-5.48, 1.038, 0.69, 0.006],
    [-4.61, 1.283, 0.989, -0.056],
    [-3.4, 1.39, 1.148, -0.031],
    [-2.2, 1.443, 1.313, 0],
    [-0.54, 1.363, 1.29, 0.018],
    [1.17, 1.125, 1.108, 0.06],
    [2.43, 0.862, 0.934, 0.103],
    [3.72, 0.491, 0.553, 0.156],
    [4.92, 0.291, 0.302, 0.173],
    [5.75, 0.338, 0.159, 0.178],
    [6.104, 0.198, 0.084, 0.162]
  ];
  const profiles = [0, 1].map((k) => new T.SplineCurve(stations.map((v) => new T.Vector2(v[0], v[1 + k]))));
  const mid = new T.SplineCurve(stations.map((v) => new T.Vector2(v[0], v[3])));
  function rib(t, a) {
    const p = profiles[0].getPoint(t),
      h = profiles[1].getPoint(t).y;
    return [p.y * Math.sin(a), mid.getPoint(t).y + h * Math.cos(a), p.x];
  }
  for (const s of sides) {
    surface(g, skin, 18, 55, (v, t) => rib(t, s * 2.047 * v));
    surface(g, pale, 14, 55, (v, t) => rib(t, s * (2.047 + v * (Math.PI - 2.047))));
    for (let i = 1; i <= 10; i++)
      surface(g, pleat, 1, 18, (v, t) => {
        const p = rib(0.028 + t * 0.537, s * (2.034 + 0.092 * i + 0.021 * v + 0.05 * Math.sin(t * 2.21)));
        return [p[0] * 1.009, p[1] * 1.013 - 0.012, p[2]];
      });
    const pectoral = (u, v) => {
      const q = 2 * v - 1,
        edge = Math.sin(Math.PI * Math.pow(u, 0.74)) ** 0.61;
      const tip = 0.082 * Math.sin(u * 48) * Math.pow(1 - v, 3) * edge;
      return [
        s * (1.152 + 3.516 * u),
        -0.49 - 1.383 * u + 0.469 * u * u + 0.148 * (1 - q * q) * edge,
        -2.631 + 2.039 * u + 1.037 * u * u + 0.481 * q * edge + tip
      ];
    };
    surface(g, pale, 48, 8, pectoral);
    surface(g, skin, 37, 5, (u, v) => pectoral(u, 0.064 + 0.234 * v));
    for (let i = 0; i < 8; i++) {
      const pos = pectoral(0.12 + i * 0.092, 0);
      oval(g, pale, pos, [0.113, 0.081, 0.097], null, 6);
    }
    for (let i = 0; i < 15; i++) {
      const p = rib(0.118 + 0.159 * r(), s * (0.143 + r() * 1.459));
      const size = 0.026 + 0.054 * r();
      oval(g, r() < 0.54 ? pleat : skin, p, [size, size * 0.932, size * 1.31], null, 6);
    }
    const eyeAt = rib(0.337, s * 1.713);
    oval(g, skin, eyeAt, [0.129, 0.134, 0.238], null, 12);
    eyeAt[0] += 0.09 * s;
    oval(g, eye, eyeAt, [0.064, 0.087, 0.126], null, 10);
    surface(g, skin, 25, 9, (u, v) => {
      const t = 2 * v - 1,
        w = (0.498 + 0.281 * Math.sin(u * 3.1)) * (1 - u ** 1.931);
      return [
        s * 2.473 * u,
        0.117 + 0.119 * (1 - t * t) + 0.252 * u * u,
        5.699 + 0.562 * u + 0.79 * u * u + w * t - 0.196 * Math.exp(-32 * u) * v
      ];
    });
    surface(g, eye, 1, 23, (v, t) => {
      const p = rib(0.019 + 0.323 * t, s * (1.516 + 0.362 * t + 0.035 * v + 0.042 * Math.sin(6 * t)));
      return [p[0] * 1.009, p[1] * 1.008, p[2]];
    });
  }
  surface(g, skin, 16, 6, (u, v) => [
    (v - 0.5) * 0.24 * (1 - u),
    0.964 + 0.682 * u,
    1.72 + 1.89 * u + 0.725 * v * (1 - u)
  ]);
  assemble(g, 'Humpback • flippers, rostrum tubercles and throat pleats', false);
  return g;
}

function ray(root, u) {
  const g = group(root);
  const body = animal(paint(0x61717a, 0.447), u, 'ray'),
    light = animal(paint(0xb9c7bc, 0.646), u, 'ray');
  for (const s of sides) {
    for (const dir of sides)
      surface(g, dir > 0 ? body : light, 17, 13, (v, t) => {
        const a = 2 * v - 1;
        const w = (0.797 + 0.219 * Math.cos(t * 4.73)) * (1 - t ** 1.34);
        return [s * 1.771 * t, dir * 0.149 * (1 - a * a) * (1 - t) ** 3, 0.21 * t + 0.16 * t * t + w * a];
      });
    oval(g, body, [s * 0.183, 0.087, -0.685], [0.083, 0.076, 0.152], null, 9);
  }
  oval(g, body, [0, 0, -0.572], [0.287, 0.157, 0.428]);
  bar(g, body, [0, 0, 0.638], [0, 0.08, 2.913], 0.052, 0.008);
  assemble(g, 'Ray', false);
  return g;
}

export function shoal(scene, u, compact) {
  const root = group(scene),
    r = randomStream(6241);
  const whale = humpback(root, u, r);
  const calf = whale.clone();
  calf.name = 'Humpback calf';
  calf.scale.setScalar(0.519);
  root.add(calf);
  const tide = shoals(root, u, compact);
  const rays = Array.from({ length: 5 }, () => ray(root, u));
  root.traverse((o) => {
    o.layers.set(3);
    o.castShadow = false;
  });
  return {
    whale,
    calf,
    rays,
    ...tide,
    update(time, t) {
      tide.update(time);
      const a = (t - 83) * 0.0371;
      whale.position.set(31 + 17 * Math.sin(a), -6.57 + 0.853 * Math.sin(0.126 * t), -6 + 14 * Math.cos(a));
      whale.rotation.set(
        0.064 * Math.cos(0.126 * t),
        Math.atan2(-17 * Math.cos(a), 14 * Math.sin(a)),
        0.085 * Math.sin(0.163 * t),
        'YXZ'
      );
      rays.forEach((g, i) => {
        const b = t * 0.083 + i * 0.25;
        g.position.set(
          -38 + 10 * Math.cos(b) + i * 2.116,
          -10.318 + i * 0.783 + Math.sin(b),
          -27 + 9 * Math.sin(b) + i * 2.65
        );
        g.rotation.y = Math.PI - b;
      });
    }
  };
}
