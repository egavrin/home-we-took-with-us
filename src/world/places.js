import * as T from '../../vendor/three.module.min.js';
import { assemble, bar, block, disk, group, oval, surface, tube } from '../camper/workshop.js';
import { randomStream } from '../routes.js';
import { alpine } from './alpine.js';
import { cape, lampGlow } from './coast.js';
import { railway } from './viaduct.js';
import { atmosphere, camperShadow } from './light.js';
import { crossing, cascade, thaw } from './stream.js';
import { mountainLine, harbour } from './ports.js';

const vertexShader = /* glsl */ `
varying vec3 world,norm;
varying vec2 st;
void main(){
  mat4 transform=modelMatrix;
  #ifdef USE_INSTANCING
    transform*=instanceMatrix;
  #endif
  world=(transform*vec4(position,1.)).xyz;
  norm=mat3(transform)*normal;
  st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const fragmentShader =
  atmosphere +
  camperShadow +
  /* glsl */ `
uniform vec3 tint;
#ifdef BAY
  uniform float night;
#endif
uniform sampler2D oak,bark,gneiss,hay;
uniform float barkAmount;
#if defined(BY_RAIL) || defined(AT_SEA)
uniform sampler2D masonry,siding,slates;
#endif
varying vec3 world,norm;
varying vec2 st;
void main(){
  if(coast>.5 && world.y<0.) discard;
  #if defined(BY_RAIL) || defined(AT_SEA)
  if(world.y<0.)discard;
  #endif
  vec3 n=normalize(norm);
  float cover=mix(canopy(world,1.34),.84,smoothstep(3.,8.,world.y));
  float lit=dot(n,sunDir)*.5+.5;
  float grain=texture2D(oak,st*vec2(.39,.718)).r;
  vec3 col=tint*(.85+.376*grain);
  col=mix(col,texture2D(bark,st*vec2(1.34,2.1)).rgb*tint,min(barkAmount,1.));
  if(barkAmount>1.5&&barkAmount<2.5){
    vec2 uv=world.xy*.185+world.zy*vec2(.169,.037);
    vec3 surface=texture2D(gneiss,uv).rgb;
    float course=fract(world.y*1.82);
    vec2 joint=abs(fract(vec2(world.x*.95+world.z*.955+.46*floor(world.y*1.82),course))-.5);
    float pointing=smoothstep(.441,.493,max(joint.x,joint.y));
    col=tint*(.352+1.21*surface)*(.836+.121*pointing);
  }
  #if defined(BY_RAIL) || defined(AT_SEA)
    if((barkAmount>1.5 && barkAmount<2.5)||barkAmount>6.5){
      // Keep courses level across rotated cottages and all thirteen arches.
      vec3 u = abs(n.y)>.998 ? vec3(1.,0.,0.) : normalize(vec3(n.z,0.,-n.x));
      vec3 v=cross(n,u);
      vec2 uv=vec2(dot(world,u),dot(world,v));
      float stain=texture2D(noise,world.zy*.087+world.xy*.041).g;
      vec3 tile;
      if(barkAmount<2.5){
        tile=texture2D(masonry,uv*.253+vec2(.093*floor(world.y*.253),0.)).rgb;
        col=tint*(.126+1.49*tile.r);
        col*=.648+.37*smoothstep(.04,1.02,world.y-.26*stain);
        col*=.82+.31*stain;
        #ifdef BY_RAIL
          if(world.y<17.15) col*=.73+.27*smoothstep(.0,1.87,17.15-world.y);
        #endif
      }else if(barkAmount<7.5){
        tile=texture2D(siding,uv*vec2(.376,.589)).rgb;
        col=tint*(.258+1.41*tile.r)*(.857+.268*stain);
      }else{
        tile=texture2D(slates,uv*.313).rgb;
        col=tint*(.171+1.624*tile.r);
      }
      n=normalize(n+(u*(tile.g-.5)+v*(tile.b-.5))*2.4);
      lit=dot(n,sunDir)*.5+.5;
      cover=min(cover,canopy(world,1.1)*.84+.16);
    }
  #endif
  col*=mix(vec3(.547,.653,.745),vec3(1.25,1.078,.848),lit*lit*cover);
  col*=.898+.193*n.y;
  if(barkAmount<.5)col*=1.11;
  if(barkAmount>2.5&&barkAmount<3.5){
    vec3 grain=texture2D(oak,vec2(world.z*.41,world.x*.097)).rgb;
    float band=texture2D(noise,world.xz*.17).g;
    col=tint*(grain*.874+.38)*(.69+.26*band+.27*cover);
    col*=1.-.33*sunBlocked(world)*cover;
    col*=contactShadow(underCar(world.xz));
    #ifdef AT_SEA
      vec3 plank=texture2D(siding,world.zx*vec2(.38,.576)).rgb;
      col*=.43+.973*plank.r+.417*plank.g;
      col*=mix(vec3(.45,.53,.58),vec3(1.13,1.07,1.),smoothstep(.15,.83,world.y));
    #endif
  }
  if(barkAmount>3.5&&barkAmount<4.5){
    float rim=sin(3.14159265*st.x);
    float sheen=smoothstep(-.4,.95,dot(n,sunDir));
    col=tint*vec3(1.09,1.05,.961)*(.686+.196*rim+.22*sheen+.049*n.y);
    col+=vec3(.12,.06,.018)*rim*max(n.y,0.);
  }
  if(barkAmount>4.5&&barkAmount<6.5){
    float grain=texture2D(noise,st*vec2(.52,1.82)).b;
    vec3 fibre=texture2D(hay,st*vec2(1.73,.67)).rgb;
    col=tint*(grain*.325+fibre*.826+.371)*(.662+.28*lit+.2*n.y);
  }
  #ifdef BAY
    float dusk=smoothstep(.19,.854,warmth);
    vec3 air=mix(mist,vec3(.959,.814,.628),.158*(1.-night));
    float haze=1.-exp(-.00118*length(world-cameraPosition));
    col*=mix(vec3(1.034,1.017,.979),vec3(1.148,.831,.649),dusk);
    col=mix(col,col*vec3(.317,.569,.896)+vec3(.021,.027,.049),night);
    gl_FragColor=vec4(mix(col,air,haze),1.);
    if(barkAmount>5.5&&barkAmount<6.5){
      vec3 ray=normalize(world-cameraPosition);
      vec3 view=reflect(ray,n);
      float silk=texture2D(noise,view.xy*.427+world.xy*.032).g;
      vec3 sky=mix(vec3(.114,.205,.226),vec3(.643,.718,.807),smoothstep(.002,.871,view.y+.317*silk));
      float curtains=.61+.37*texture2D(noise,vec2(world.x+world.z,world.y*.31)*.72).g;
      vec3 lamplight=mix(vec3(.994,.671,.371),vec3(1.37,.943,.408),curtains);
      float lit=smoothstep(.127,.727,warmth+.251*curtains);
      float pane=1.-.33*length(2.*st-1.);
      gl_FragColor.rgb=mix(mix(sky,lamplight,lit)*(.656+.477*pane),air,haze);
    }
  #else
  gl_FragColor=vec4(medium(col,world),1.);
  #if defined(BY_RAIL) || defined(AT_SEA)
    if(barkAmount>5.5&&barkAmount<6.5){
      vec2 uv=2.*st-1.;
      float shade=1.-.19*dot(uv,uv)-.11*uv.y;
      vec3 light=mix(tint,vec3(1.,.694,.321),warmth)*shade;
      float d=distance(world,cameraPosition);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,light*(1.+.153*warmth),(.61+.39*warmth)*exp(-.00167*d));
    }
  #endif
  #endif
}`;

export function palettes(uniforms, route) {
  const planks = route.berth ? 7 : 0;
  function surface(color, material = 0) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      uniforms: {
        ...uniforms,
        tint: { value: new T.Color(color).convertLinearToSRGB() },
        barkAmount: { value: material }
      }
    });
  }
  return {
    ...(route.bay
      ? {
          verdigris: surface(0x169575, 8),
          brass: surface(0xe4b65e, 4),
          chalk: surface(0xf8eee0, 2),
          oxide: surface(0xb53223, 2)
        }
      : {}),
    poppy: surface(0xf33d20, 4),
    rust: surface(0xb72d19, 4),
    canvas: surface(0xfff1ca, 4),
    gold: surface(0xffab29, 4),
    straw: surface(0xe4b060, 5),
    twine: surface(0xb38b5e),
    deck: surface(0xb69b77, 3),
    pine: surface(0xb78a60),
    bark: surface(0xf5dfcc, 1),
    silvery: surface(0xb8a079),
    dark: surface(0x513825),
    paint: surface(0x3c7881, planks),
    trim: surface(0xf6e3ba),
    oak: surface(0x805034, planks),
    brick: surface(0xa84628, planks),
    slate: surface(route.berth ? 0x4c5262 : 0x493d32, route.berth ? 8 : 0),
    window: surface(0xffcd6a),
    lamp: surface(0xffdc87, 6),
    ochre: surface(0xde8f46, planks),
    stone: surface(0xa58b70, 2),
    trimStone: surface(0xdac6a0, 2),
    bronze: surface(0xa66c38),
    iron: surface(0x405253),
    scarlet: surface(0xff4728),
    ivory: surface(0xffefd0),
    charcoal: surface(0x272d37),
    roof: surface(0x6a7281),
    railGlass: surface(0x3e6479)
  };
}

function landing(g, m, r, route) {
  const s = 229;
  const foot = group(g, [route.path(s) + route.bank(s) - 1.81, route.water, -s], [0, -0.17, 0]);
  for (let i = 0; i < 36; i++) {
    block(
      foot,
      i % 4 === 2 ? m.pine : m.silvery,
      [i * 0.225, 0.416 + r() * 0.012, 0.029 * r()],
      [0.215, 0.086, 1.557 + r() * 0.066],
      0.008,
      [r() * 0.017, 0, 0.025 * r()],
      1
    );
  }
  for (const z of [-0.658, 0.658]) {
    block(foot, m.oak, [3.968, 0.288, z], [8.143, 0.182, 0.146]);
    for (let i = 0; i <= 3; i++) {
      const x = 0.469 + i * 2.444;
      disk(foot, m.bark, [x, -0.179, z * 1.14], 0.101, 1.995, [0.022, 0, r() * 0.065], 0.127, 9);
      disk(foot, m.pine, [x, 0.818, z * 1.14], 0.096, 0.021, null, 0.106, 9);
    }
  }
  const boat = group(foot, [6.474, 0, 1.902], [0, 0.084, 0]);
  const hull = (u, v) => {
    const x = (u - 0.5) * 3.864;
    const beam = Math.sin(Math.PI * (0.081 + 0.919 * u)) ** 0.807;
    return [x, -0.161 + v * 0.551 + 0.24 * (u - 0.5) ** 2, beam * (0.412 + 0.277 * v)];
  };
  for (const sign of [-1, 1]) {
    surface(boat, m.paint, 20, 5, (u, v) => {
      const [x, y, z] = hull(u, v);
      return [x, y, z * sign, u, v];
    });
    for (const v of [0.827, 1]) {
      const points = Array.from({ length: 18 }, (_, i) => {
        const [x, y, z] = hull(i / 17, v);
        return [x, y, z * sign];
      });
      tube(boat, v === 1 ? m.oak : m.trim, points, v === 1 ? 0.036 : 0.023);
    }
  }
  block(boat, m.paint, [-1.93, 0.137, 0], [0.042, 0.544, 0.384], 0.019);
  for (const u of [0.159, 0.453, 0.731]) {
    const [x, y, z] = hull(u, 0.88);
    block(boat, m.pine, [x, y, 0], [0.304, 0.061, z * 1.98], 0.009);
  }
  for (const sign of [-1, 1]) {
    const oar = group(boat, [-0.212, 0.412, sign * 0.134], [0.08, 0.157 * sign, 0.007]);
    bar(oar, m.pine, [-1.177, 0, 0], [1.281, 0, 0], 0.024);
    oval(oar, m.trim, [-1.174, 0, 0], [0.397, 0.017, 0.089], null, 10);
  }
  tube(
    foot,
    m.trim,
    [
      [8.394, 0.47, 1.742],
      [8.02, 0.459, 1.201],
      [7.82, 0.665, 0.733]
    ],
    0.014
  );
}

function woodland(g, m, r, route) {
  for (const [s, d, count] of [
    [48, 6.83, 6],
    [193, 6.06, 5],
    [368, -13.1, 6],
    [375, 7.88, 4]
  ]) {
    const stack = group(g, [route.path(s) + d, route.ground(d, s) - 0.22, -s], [0, 0.221 - 0.39 * r(), 0]);
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < count - j; i++) {
        const log = group(
          stack,
          [(i - (count - j - 1) * 0.5) * 0.416, 0.222 + j * 0.351, r() * 0.373],
          [r() * 0.055, r() * 0.025, 0]
        );
        const length = 3.993 + r() * 0.434;
        const radius = 0.171 + r() * 0.041;
        disk(log, m.bark, [0, 0, 0], radius, length, [Math.PI / 2, 0, 0], radius * 1.041, 13);
        for (const z of [-1, 1]) {
          disk(
            log,
            m.pine,
            [0, 0, (z * length) / 2],
            radius * 0.91,
            0.013,
            [Math.PI / 2, 0, 0],
            radius * 0.929,
            12
          );
          disk(
            log,
            m.silvery,
            [0, 0, z * (length / 2 + 0.011)],
            radius * 0.49,
            0.006,
            [Math.PI / 2, 0, 0],
            radius * 0.472,
            12
          );
        }
      }
    }
  }
}

function fence(g, m, r, route, from, to, offset) {
  let previous;
  for (let s = from; s < to; s += 2.802 + r() * 0.284) {
    const d = offset + Math.sin(s / 16) * 0.98;
    const x = route.path(s) + d,
      y = route.ground(d, s);
    block(
      g,
      m.silvery,
      [x, y + 0.482, -s],
      [0.109, 1.292 + r() * 0.12, 0.147],
      0.007,
      [0.072 * (r() - 0.5), r() * 0.374, 0.093 * (r() - 0.5)],
      1
    );
    if (previous) {
      const [x0, y0, z0] = previous;
      const len = Math.hypot(x - x0, y - y0, -s - z0);
      for (const h of [0.46, 0.904]) {
        const rail = block(
          g,
          m.pine,
          [(x + x0) / 2 + 0.081, (y + y0) / 2 + h, (-s + z0) / 2],
          [0.071, 0.113, len + 0.12]
        );
        rail.quaternion.setFromUnitVectors(
          new T.Vector3(0, 0, 1),
          new T.Vector3(x - x0, y - y0, -s - z0).normalize()
        );
      }
    }
    previous = [x, y, -s];
  }
}

function homestead(g, m, route, s, d, k, angle) {
  const home = group(g, [route.path(s) + d, route.ground(d, s) - 0.136, -s], [0, angle, 0]);
  home.scale.setScalar(k);
  block(home, m.dark, [0, 1.246, 0], [6.727, 4.291, 8.877]);
  for (let i = 0; i < 13; i++) block(home, m.oak, [0, 0.233 + i * 0.251, 0], [6.829, 0.242, 8.966]);
  for (let i = 0; i < 8; i++)
    block(home, m.pine, [0, 3.54 + i * 0.266, 0], [6.771 - i * 0.891, 0.274, 8.954]);
  for (const sign of [-1, 1]) {
    const roof = group(home, [sign * 1.954, 4.555, 0], [0, 0, -sign * 0.557]);
    block(roof, m.brick, [0, 0, 0], [4.732, 0.217, 10.474]);
    for (let i = 0; i < 14; i++) block(roof, m.slate, [0, 0.113, (i - 6.5) * 0.774], [4.731, 0.013, 0.047]);
    block(roof, m.slate, [sign * 2.324, -0.11, 0], [0.104, 0.26, 10.512]);
    for (const z of [-2.814, 0, 2.716]) {
      block(home, m.dark, [3.437 * sign, 1.997, z], [0.122, 1.414, 1.335]);
      block(home, m.window, [3.506 * sign, 1.991, z], [0.018, 1.135, 1.069]);
      block(home, m.trim, [3.527 * sign, 1.997, z], [0.039, 0.061, 1.121]);
      block(home, m.trim, [3.525 * sign, 1.997, z], [0.039, 1.259, 0.059]);
    }
    block(home, m.dark, [0, 1.492, 4.515 * sign], [1.287, 2.886, 0.145]);
    for (const x of [-2.016, 2.016]) block(home, m.window, [x, 2.003, 4.537 * sign], [0.985, 1.102, 0.213]);
  }
  block(home, m.slate, [1.342, 5.46, 2.11], [0.731, 2.487, 0.81]);
  block(home, m.brick, [1.342, 6.73, 2.11], [0.916, 0.148, 1.019]);
}

export function details(scene, route, uniforms) {
  const r = randomStream(route.seed + 10547);
  const materials = palettes(uniforms, route);
  if (route.berth)
    materials.glow = lampGlow({
      get value() {
        return 0.4 * uniforms.warmth.value;
      }
    });
  const g = group(scene);
  let advance;
  if (route.id === 'train') advance = mountainLine(scene, g, materials, r, route, uniforms);
  if (route.id === 'boat') advance = harbour(scene, g, materials, r, route, uniforms);
  if (route.id === 'river') {
    landing(g, materials, r, route);
    advance = railway(scene, g, materials, route);
  }
  if (route.id === 'forest') {
    woodland(g, materials, r, route);
    crossing(g, materials, r, route);
    cascade(scene, route, uniforms);
    advance = thaw(scene, route, uniforms, r);
  }
  if (route.id === 'lake') {
    fence(g, materials, r, route, 25, 142, -6.76);
    fence(g, materials, r, route, 233, 337, 12.58);
    fence(g, materials, r, route, 426, 535, -16.2);
    homestead(g, materials, route, 303, 23.21, 0.784, -0.526);
    homestead(g, materials, route, 310, 30.367, 0.461, -0.33);
    homestead(g, materials, route, 498, -25.13, 0.718, 0.644);
    homestead(g, materials, route, 394, -36.83, 1.33, 1.806);
    homestead(g, materials, route, 413, -42, 0.81, 0.924);
    advance = alpine(scene, g, materials, r, route);
  }
  if (route.coast) {
    fence(g, materials, r, route, 134, 209, 5.34);
    fence(g, materials, r, route, 370, 432, -6.48);
    fence(g, materials, r, route, 510, 562, 5.87);
    advance = cape(scene, g, materials, r, route);
  }
  assemble(g, 'Landmarks', false);
  for (const piece of g.children) {
    piece.castShadow = false;
    piece.layers.enable(2);
    piece.layers.enable(1);
  }
  return advance;
}
