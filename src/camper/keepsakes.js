import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import { balloon } from '../world/alpine.js';
import { assemble, bar, disk, group, mesh, oval, paint, ring, star, V } from './workshop.js';
import { fireflies } from '../world/fireflies.js';
import { heartOutline } from './plush.js';

// The folded edges meet at the two ends of the keel. The paper has a blue reverse.
export function paperHull(vehicle) {
  const paper = group(vehicle, [0.212, 1.115, 0.851], [0, -0.22, 0.057]);
  const stock = paint(0xffefd2, 0.93, 0, { vertexColors: true, side: T.DoubleSide, emissive: 0xffc971 });
  stock.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 paperPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n paperPoint=position;'
      );
    shader.fragmentShader =
      'varying vec3 paperPoint;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      // The uncoated stock catches a fibrous highlight at the edge of a fold.
      float fibre=fract(52.982*fract(dot(paperPoint,vec3(153.21,397.41,254.18))));
      diffuseColor.rgb*=.921+.144*fibre;
      totalEmissiveRadiance*=diffuseColor.rgb;
    `
      );
  };
  const facets = [],
    colours = [];
  function fold(hex, a, b, c) {
    facets.push(...a, ...b, ...c);
    const tint = new T.Color(hex);
    for (let i = 0; i < 3; i++) colours.push(tint.r, tint.g, tint.b);
  }
  const peak = [0, 0.151, 0];
  for (const x of [-1, 1]) {
    const keel = [0.092 * x, 0, 0],
      tip = [0.175 * x, 0.085, 0];
    for (const z of [-1, 1]) {
      const rim = [0, 0.052, z * 0.062],
        base = [0, 0.002, z * 0.027];
      const stripe = [0, 0.044, z * 0.058];
      const seam = [0.166 * x, 0.076, 0];
      fold(0x1e628f, tip, rim, stripe);
      fold(0x1e628f, tip, stripe, seam);
      fold(x * z > 0 ? 0xfffaeb : 0xc3b794, seam, stripe, keel);
      fold(0xe0d5c6, keel, stripe, base);
      fold(x * z > 0 ? 0xd3f6fe : 0x579bca, keel, base, peak);
    }
    fold(0xd8d4c6, tip, keel, [0.166 * x, 0.076, 0]);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(facets, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colours, 3));
  geo.computeVertexNormals();
  mesh(paper, stock, geo);
  const seal = paint(0xf33124, 0.83, 0, { side: T.DoubleSide, emissive: 0xf32a0f });
  mesh(paper, seal, new T.ShapeGeometry(heartOutline(0.013)), [0.006, 0.082, -0.015], [0.18, Math.PI, 0]);
  assemble(paper, 'Folded river boat', false);
  return { paper, stock, seal };
}

// These small objects share the long shelf with the family print. They are
// separate from the baked cab so the original light atlas still fits.
export function shelf(vehicle, m, saved) {
  if (!saved?.length) return;
  const stand = group(vehicle, [0.038, 1.41, -1.698], [0, -0.076, 0]);
  const gold = paint(0xf4ad3b, 0.39, 0.147, { emissive: 0xd77922, emissiveIntensity: 0.267 });
  for (const [i, id] of ['bread', 'brook', 'beacon'].entries()) {
    if (!saved.includes(id)) continue;
    const x = (i - 1) * 0.101;
    disk(stand, m.walnut, [x, 0.005, 0], 0.044, 0.01, null, 0.047, 21);
    disk(stand, m.brass, [x, 0.011, 0], 0.044, 0.003, null, 0.044, 21);
    if (id === 'bread') {
      oval(stand, m.orange, [x, 0.034, 0], [0.043, 0.023, 0.032], null, 21);
      for (const j of [-1, 0, 1])
        oval(
          stand,
          m.cream,
          [x + 0.018 * j, 0.047 - 0.002 * j * j, 0.019],
          [0.0039, 0.004, 0.015],
          [0.412, 0.348, 0],
          10
        );
    } else if (id === 'beacon') {
      star(stand, m.brass, [x, 0.055, 0], 0.046, 0.012);
      star(stand, gold, [x, 0.055, 0.006], 0.039, 0.009);
      ring(stand, m.brass, [x, 0.108, 0], 0.009, 0.002, null, 12);
    }
  }
  assemble(stand, 'From the bakery, mill and lighthouse', false);
  if (saved.includes('brook')) {
    const { paper } = paperHull(vehicle);
    paper.position.set(0.038, 1.423, -1.698);
    paper.rotation.set(0, Math.PI - 0.086, 0);
    paper.scale.setScalar(0.274);
  }
}

function boat(vehicle) {
  const { stock, seal } = paperHull(vehicle);
  const tide = { value: new T.Vector2() };
  return {
    uniforms: { tide },
    fragment: /* glsl */ `
      uniform vec2 tide;
      vec3 keepsakeLight(vec3 p){
        // The reflected rays run up the wall and turn over the blanket in cabin space.
        vec2 uv=vec2(p.x-.41*p.y, p.z+.73*p.y)*vec2(10.7,18.3);
        float t=tide.x;
        vec2 swing=vec2(sin(uv.y*.63+t)+.7*cos(uv.x*1.1-.79*t),sin(uv.x*.88+.61*t)-.54*sin(uv.y-.36*t));
        vec2 q=uv+1.31*swing;
        float crest=sin(q.y+.71*t)+.64*sin(1.42*q.x-.46*t)+.31*cos(1.5*q.y+q.x*.44);
        float lace=exp(-19.*crest*crest);
        float ripple=exp(-8.*pow(abs(cos(q.y*1.23-q.x*.45-t)+.51*sin(1.66*q.x+t)),2.));
        float pool=1.-smoothstep(.06,.57,abs(p.z-1.+.27*p.x+.142*swing.x));
        float window=1.-smoothstep(.06,.6,abs(p.x-.113+.38*(p.y-1.6)+.081*swing.y));
        float shelf=1.-smoothstep(.11,.47,abs(p.z+1.64));
        float surface=.72*pool*(.2+.8*window)+.21*window*smoothstep(1.67,2.1,p.y)+.66*shelf;
        vec3 glow=vec3(.039,.162,.209)*(.55+.45*sin(q.y*.69))+
                  vec3(.91,.699,.297)*lace+vec3(.226,.459,.661)*ripple;
        vec2 b=mat2(.976,-.218,.218,.976)*(p.xz-vec2(.212,.851))*vec2(7.7,17.);
        float shade=exp(-1.27*dot(b,b))*smoothstep(1.,1.09,p.y)*(1.-smoothstep(1.14,1.22,p.y));
        return tide.y*glow*surface*(1.-shade)-vec3(.272,.217,.138)*shade;
      }`,
    update(time) {
      const light = smooth(124, 152, time);
      const pool = smooth(162.6, 168.3, time);
      tide.value.set(time * 0.379, light * (0.34 + 0.66 * pool));
      stock.emissiveIntensity = 0.018 + 0.254 * pool;
      seal.emissiveIntensity = 0.084 + 0.39 * pool;
    }
  };
}

// A scaled copy of the balloon outside, tied to the roof by its crown.
function lantern(vehicle) {
  const hanger = group(vehicle, [-0.704, 1.918, 0.947]);
  const center = group(hanger, [0, -0.222, 0]);
  center.scale.setScalar(0.0126);
  const thread = paint(0x9a582b, 0.48, 0.4);
  const lit = (color) => {
    const cloth = paint(color, 0.88, 0, { emissive: color, emissiveIntensity: 0.01, side: T.DoubleSide });
    cloth.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 silk;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n silk=uv;');
      shader.fragmentShader =
        'varying vec2 silk;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
        float hem=.52+.48*smoothstep(.0,.118,min(silk.x,1.-silk.x));
        float lit=.064+1.51*exp(-19.*(silk.y-.42)*(silk.y-.42));
        float weave=.969+.031*cos(279.*silk.y);
        float roundness=.45+.55*abs(dot(normal,normalize(vViewPosition)));
        diffuseColor.rgb*=hem*weave*roundness;
        totalEmissiveRadiance*=lit*hem*weave*roundness;
      `
        );
    };
    return cloth;
  };
  const poppy = lit(0xe63c26),
    canvas = lit(0xffdaa4),
    rust = lit(0x9e241c),
    gold = lit(0xf29319);
  const dark = paint(0x5c3420);
  balloon(center, { poppy, canvas, rust, gold, dark, paint: thread, oak: paint(0xb77236) });
  bar(hanger, thread, [0, 0, 0], [0, -0.089, 0], 0.0016);
  ring(hanger, thread, [0, -0.082, 0], 0.009, 0.0016);
  oval(hanger, thread, [0, -0.041, 0], [0.005, 0.007, 0.005], null, 10);
  assemble(hanger, 'Alpine balloon lantern', false);
  const source = { value: new T.Vector4() };
  const position = V(0, 0, 0);
  return {
    uniforms: { lantern: source },
    fragment: /* glsl */ `
      uniform vec4 lantern;
      float twinkle(vec2 p,float r){
        vec2 q=sqrt(abs(p)/r);
        return 1.-smoothstep(.77,1.21,q.x+q.y);
      }
      vec3 keepsakeLight(vec3 p){
        if(lantern.w<.001 || p.z<0.)return vec3(0.);
        vec3 delta=p-lantern.xyz;
        float dist2=dot(delta,delta);
        float shade=.56+.44*smoothstep(-.11,.12,-delta.y);
        vec3 lamp=vec3(1.,.317,.107)*.115/(.04+dist2);
        // A crescent of light from the lamp falls onto the curved blanket.
        vec2 sky=(p.xz-vec2(-.407,.956)+vec2(.036,-.1)*(p.y-1.1))*vec2(1.,.61);
        sky+=vec2(.686+lantern.x,lantern.z-.947)*1.57;
        float moon=1.-smoothstep(.082,.092,length(sky));
        moon*=smoothstep(.069,.081,length(sky+vec2(.037,-.014)));
        float haze=exp(-31.*dot(sky,sky));
        float glitter=twinkle(sky+vec2(.082,-.04),.024)+twinkle(sky+vec2(.13,.032),.016)
                     +twinkle(sky-vec2(.118,-.048),.018);
        float gleam=(moon*1.77+glitter*2.15+haze*.226)*(1.-smoothstep(1.159,1.24,p.y));
        return (lamp*shade+vec3(1.,1.4,1.23)*gleam)*lantern.w;
      }`,
    update(time) {
      const on = smooth(162.55, 167.9, time);
      const phase = (time - 162) * 0.581;
      hanger.rotation.z = 0.071 * Math.sin(phase) + 0.069 * on;
      hanger.rotation.y = -0.23 + 0.085 * Math.cos(phase * 0.66) + 0.361 * on;
      position.set(0, -0.222, 0).applyQuaternion(hanger.quaternion).add(hanger.position);
      source.value.set(position.x, position.y, position.z, on);
      poppy.emissiveIntensity = rust.emissiveIntensity = 0.04 + on * 0.811;
      canvas.emissiveIntensity = gold.emissiveIntensity = 0.041 + on * 0.908;
    }
  };
}

export function keepsake(vehicle, cabin, route) {
  if (route.timber) return fireflies(vehicle, cabin, route);
  if (route.mountains) return lantern(vehicle);
  return boat(vehicle);
}
