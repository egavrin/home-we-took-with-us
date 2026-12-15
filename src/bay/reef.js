import * as T from '../../vendor/three.module.min.js';
import { grid, relief } from '../world/terrain.js';
import { Growth, point, radial, tint, tau } from '../world/growth.js';
import { granite } from '../world/verge.js';
import { group } from '../camper/workshop.js';
import { randomStream } from '../routes.js';

const vertex = /* glsl */ `
uniform float seconds;
#ifdef USE_INSTANCING
attribute vec4 pigment;
#endif
varying vec3 world,norm;
varying vec4 dye;
varying vec2 tile;
void main(){
  vec3 p=position;
  tile=uv;
  #ifdef USE_INSTANCING
    vec3 root=instanceMatrix[3].xyz;
    vec3 scale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    dye=pigment;
    if(length(root-cameraPosition)>62.){gl_Position=vec4(0.,0.,2.,1.);return;}
    world=(instanceMatrix*vec4(p,1.)).xyz;
    norm=mat3(instanceMatrix)*(normal/(scale*scale));
    if(pigment.a<2.5||abs(pigment.a-4.)<.25){
      float a=seconds*.81+.29*root.x+.321*root.z-.376*world.y;
      float amp=min(1.,position.y*1.6)*(.09+min(11.,world.y-root.y)*.038);
      world.xz+=amp*vec2(sin(a),.62*cos(a*.712));
    }
  #else
    dye=vec4(1.,1.,1.,0.);world=p;norm=normal;
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

export const seaLight = /* glsl */ `
uniform sampler2D noise, swell;
uniform float seconds;
float sparkle(vec3 point){
  vec2 x=point.xz-point.y*vec2(.38,-.47);
  vec2 offset=texture2D(swell,x*.04167).gb-.5;
  float t=seconds*.021;
  vec2 q=x*.157+offset*.255;
  vec2 f=texture2D(noise,q*.68+vec2(-t,.71*t)).gb;
  vec2 h=texture2D(noise,vec2(q.x+.12*q.y,-q.y)+.118*f+vec2(.09*t,t)).gr;
  vec2 rim=vec2(1.)-smoothstep(vec2(.0),vec2(.062),abs(h-.5+f*.23-.115));
  return dot(rim,vec2(.512,.49));
}
uniform vec3 launch;
uniform vec2 beam;
vec3 waterColumn(vec3 ray){
  float up=max(.036,ray.y);
  vec2 p=cameraPosition.xz-ray.xz*(cameraPosition.y/up);
  vec3 swellMap=texture2D(swell,p*.0416667).gba-.5;
  float caustic=.5+swellMap.z;
  vec3 sun=normalize(vec3(.39,.91,-.56));
  float a=acos(clamp(dot(ray,sun),-1.,1.));
  float lit=exp(-a*2.7);
  vec2 lightUV=(cameraPosition.xz-cameraPosition.y*vec2(.429,-.615))*.0567;
  vec2 drift=(ray.xz-ray.y*vec2(.429,-.615))*.131;
  vec2 shafts=lightUV+vec2(.0043,.00163)*seconds;
  float beam1=0.;
  for(int i=1;i<=5;i++){
    vec2 st=shafts+drift*float(i);
    beam1+=.2*texture2D(noise,st).r;
  }
  float beam2=texture2D(noise,shafts*.398+drift*2.15).g;
  vec3 c=mix(vec3(.011,.108,.226),vec3(.039,.486,.536),smoothstep(-.86,.8,ray.y));
  c+=vec3(.237,.512,.596)*lit*(.64+.89*beam1);
  c+=vec3(.161,.283,.302)*smoothstep(.316,.726,beam1)*(.082+beam2)*(.24+.76*max(0.,ray.y));
  float portal=smoothstep(.552,.825,up+swellMap.x*.276+swellMap.y*.194);
  c+=vec3(.397,.484,.423)*portal*(.369+.821*caustic);
  c+=vec3(.557,.775,.619)*exp(-a*7.2)*(.61+caustic);
  vec2 shore=p-launch.xz+swellMap.xy*1.04;
  vec2 hull=vec2(dot(shore,beam),dot(shore,vec2(beam.y,-beam.x)));
  float outline=length(hull/vec2(1.37,4.14));
  float shadow=1.-smoothstep(.809,1.12,outline);
  float foam=exp(-.094*max(0.,hull.y))*smoothstep(2.,6.,hull.y)*(1.-smoothstep(1.,2.,abs(hull.x)*.59))*(.36+1.12*abs(swellMap.b));
  return mix(c,vec3(.012,.103,.119),shadow*smoothstep(.079,.448,up))+.32*foam*smoothstep(.128,.38,up);
}
vec3 haze(vec3 c,vec3 p){
  vec3 ray=p-cameraPosition;
  float d=length(ray);ray/=max(.001,d);
  vec3 fog=waterColumn(ray);
  return mix(c,fog,1.-exp(-d*(.0253+.000913*d)));
}`;

const fragment =
  seaLight +
  /* glsl */ `
varying vec3 world,norm;
varying vec4 dye;
varying vec2 tile;
uniform sampler2D tideline,shale,reefShade;
uniform vec3 capsule;
void main(){
  float kind=dye.a;
  vec3 n=normalize(norm);
  if(!gl_FrontFacing)n=-n;
  vec3 sun=normalize(vec3(.39,.91,-.56));
  float cloud=texture2D(noise,.025*world.xz+.0036*seconds).r;
  float shine=sparkle(world);
  vec3 shade=vec3(.462,.781,.881);
  vec3 c=dye.rgb;
  float light=dot(sun,n)*.5+.5;
  float depth=1.-smoothstep(.0,24.,-world.y);
  if(kind<.5){
    vec2 shift=world.xz*.293;
    vec3 sand=texture2D(tideline,shift).rgb;
    float grit=texture2D(tideline,shift*2.7+.047*cloud).r;
    float bed=texture2D(noise,world.xz*.038).r;
    vec3 wet=mix(vec3(.21,.368,.273),vec3(.744,.804,.753),smoothstep(.268,.648,bed+.084*grit));
    float dune=sin(14.24*world.z+7.*world.x+bed*16.+sand.r);
    n=normalize(n+vec3(sand.g-.5,.0,sand.b-.5)*.8+vec3(.066,0.,.122)*dune);
    light=dot(sun,n);
    float occlusion=texture2D(reefShade,world.xz/224.+.5).r;
    vec2 shadow=world.xz-capsule.xz-(world.y-capsule.y)*vec2(.38,-.47);
    occlusion*=1.-.41*exp(-.283*dot(shadow,shadow));
    c=wet*(.286+1.13*sand.r+grit*.37)*occlusion;
  }else if(kind>2.5&&kind<3.5){
    vec3 w=abs(n);w*=w;w/=max(.001,w.x+w.y+w.z);
    vec3 stone=texture2D(shale,world.xz*.241).rgb*w.y+texture2D(shale,world.xy*.214).rgb*w.z+texture2D(shale,world.zy*.21).rgb*w.x;
    n=normalize(n+vec3(stone.gb-.5,stone.r-.5)*.72);
    float algae=texture2D(noise,world.xz*.172+world.yy*.094).r+.158*n.y;
    c*=mix(vec3(.249,.229,.191),vec3(.413,.554,.207),smoothstep(.48,.699,algae))*(.21+1.42*stone.r);
    light=max(.12,dot(n,sun)*.59+.47);
  }else{
    float vein=texture2D(noise,tile*vec2(.76,.234)).g;
    c*=.81+vein*.397;
    float scatter=pow(max(0.,dot(normalize(world-cameraPosition),sun)),2.);
    if(kind<2.5)c*=.82+.34*abs(2.*tile.x-1.)+.46*scatter;
    light=.39+.56*abs(dot(n,sun));
  }
  c*=mix(shade,vec3(.99,1.,.945),depth)*(.55+.384*cloud+.422*light+(.497+1.85*light)*shine);
  gl_FragColor=vec4(haze(c,world),1.);
}`;

function kelp(r, short) {
  const b = new Growth(r);
  const height = short ? 1.83 : 9.51;
  const color = r() < 0.5 ? [0.514, 0.468, 0.096] : [0.314, 0.46, 0.095];
  for (let i = 0; i < (short ? 12 : 4); i++) {
    const a = tau * r(),
      h = (0.61 + 0.56 * r()) * height;
    const spread = (short ? 0.4 : 0.87) + r() * (short ? 0.67 : 1.034);
    const spine = (t) =>
      radial((0.132 + t) * spread, h * t, a + 0.35 * Math.sin(6 * t)).add(
        point(0.074 * Math.sin(8 * t + a), 0, 0.074 * Math.cos(8 * t))
      );
    const knots = Array.from({ length: 10 }, (_, k) => spine(k / 9));
    if (!short)
      b.stem(
        knots,
        knots.map((_, j) => 0.032 - (0.019 * j) / 9),
        tint(color, 0.713),
        1,
        4
      );
    const leaves = short ? 1 : 18;
    for (let k = 0; k < leaves; k++) {
      const origin = spine(short ? 0 : (k + 0.17) / leaves);
      const dir = a + k * 2.54 + r() * 0.61;
      const scale = short ? h : 2.144 + r() * 0.92;
      const length = short ? 0.58 : 0.647 + 0.267 * r();
      const broad = (short ? 0.067 : 0.093) + r() * 0.118;
      const tone = tint(color, 0.684 + 0.212 * r() + (0.154 * k) / leaves);
      const rows = short ? 5 : 9;
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        const axis = dir + 0.174 * Math.cos(t * 7.9 + dir);
        const mid = origin
          .clone()
          .add(
            radial(
              t * scale * length,
              scale * (t * (short ? 1.232 : 0.682) - t * t * (short ? 0.474 : 0.728)),
              axis
            )
          );
        const width = broad * (0.036 + 0.97 * Math.pow(Math.sin(Math.PI * t), 0.694));
        for (const q of [-1, 1]) {
          const bend = 0.038 * q * Math.sin(t * 13.7 + a) * Math.sin(Math.PI * t);
          const edge = mid.clone().add(radial(q * width, bend, axis + 1.571));
          const n = b.vertex(edge, tint(tone, 0.69 + 0.437 * t), 2, (q + 1) / 2, t);
          if (q === 1 && j) b.strip(n - 3, n - 2, n - 1, n);
        }
      }
    }
  }
  return b.finish();
}

// One branching fan per species, recoloured by depth and local surface light.
function fan(r, c) {
  const b = new Growth(r);
  function shoot(a, angle, h, taper, depth) {
    const dx = Math.cos(angle) * h,
      dy = Math.sin(angle) * h;
    const base = a.clone().add(point(dx * 0.561, dy * 0.377, (r() - 0.5) * 0.17));
    const top = a.clone().add(point(dx, dy, (r() - 0.5) * 0.213));
    b.stem([a, base, top], [taper, taper * 0.811, taper * 0.61], tint(c, 1 - 0.092 * depth), 5, 4);
    if (depth > 0) {
      shoot(top, angle * 0.756 + 0.371 + 0.226 * r(), h * (0.64 + r() * 0.211), taper * 0.706, depth - 1);
      shoot(base, angle * 0.71 + 0.61 + (r() - 0.5) * 1.87, h * 0.717, taper * 0.627, depth - 1);
    } else {
      b.blob(top, point(0.023, 0.026, 0.023), tint(c, 1.3), 5, 4, 2);
    }
  }
  for (let j = 0; j < 4; j++) shoot(point(0, 0, 0), 0.44 + 0.757 * j, 0.268 + 0.16 * r(), 0.046, 4);
  return b.finish();
}

export function reef(scene, map, u, compact) {
  const r = randomStream(753188),
    root = group(scene);
  const shadeSize = 448;
  const occlusion = new Uint8ClampedArray(shadeSize ** 2).fill(255);
  const shade = new T.DataTexture(new Uint8Array(occlusion.buffer), shadeSize, shadeSize, T.RedFormat);
  shade.minFilter = shade.magFilter = T.LinearFilter;
  shade.needsUpdate = true;
  const seabed = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { ...u, reefShade: { value: shade } },
    side: T.DoubleSide
  });
  const w = compact ? 186 : 272;
  const floor = grid(w + 1, w + 1, (i, j) => {
    const x = (i / w - 0.5) * 224,
      z = (0.5 - j / w) * 224;
    return [x, map.height(x, z), z, x, z];
  });
  root.add(new T.Mesh(floor, seabed));
  const stone = [granite(r), granite(r), granite(r)];
  const long = [kelp(r, false), kelp(r, false)],
    grass = [kelp(r, true), kelp(r, true)];
  const fans = [
    [0.823, 0.253, 0.123],
    [0.672, 0.223, 0.397],
    [0.957, 0.647, 0.224]
  ].map((c) => fan(r, c));
  const path = map.paths.dive;
  const course = Array.from({ length: 164 }, (_, i) => path.at((path.length * i) / 164));
  const clusters = new Map();
  const temp = new T.Object3D();
  function add(variants, x, y, z, s, h, weight) {
    const g = variants[Math.floor(r() * variants.length)];
    const cell = Math.floor(x / 36) + ':' + Math.floor(z / 36);
    if (!clusters.has(g)) clusters.set(g, new Map());
    const batch = clusters.get(g);
    if (!batch.has(cell)) batch.set(cell, []);
    temp.position.set(x, y, z);
    temp.scale.set(s, h, s * (0.751 + r() * 0.463));
    temp.rotation.set(0, r() * tau, 0);
    temp.updateMatrix();
    batch.get(cell).push(temp.matrix.clone());
    const a = (x + 112) * 2,
      b = (z + 112) * 2,
      radius = Math.max(2, s * 4);
    for (let j = Math.max(0, Math.floor(b - radius)); j < Math.min(shadeSize, b + radius); j++)
      for (let i = Math.max(0, Math.floor(a - radius)); i < Math.min(shadeSize, a + radius); i++) {
        const d = ((i - a) ** 2 + (j - b) ** 2) / radius ** 2;
        if (d < 1) occlusion[j * shadeSize + i] *= 1 - weight * (1 - d) ** 2;
      }
  }
  // Leave the surveyed transit corridor free of projecting reef and tall fronds.
  for (let i = 0; i < (compact ? 1210 : 2040); i++) {
    const a = r() * tau,
      h = 11 + 85 * Math.sqrt(r());
    const x = h * Math.sin(a),
      z = h * 0.838 * Math.cos(a);
    const y = map.height(x, z);
    if (y > -9) continue;
    const open = course.reduce((d, p) => Math.min(d, (x - p.x) ** 2 + (z - p.z) ** 2), Infinity);
    const size = 0.283 + 2.32 * r() ** 2.23;
    const pocket = relief(x * 0.087 + 1.44, z * 0.09);
    if (pocket > 0.469) {
      const rock = open < 23 ? Math.min(size, 1.237) : size;
      const height = rock * (0.46 + 0.746 * r());
      add(stone, x, y - 0.16 * rock, z, rock, height, 0.68);
      if (r() < 0.311)
        add(fans, x, y + 0.77 * height - 0.11, z, 0.569 + r() * 0.782, 0.715 + r() * 0.681, 0.264);
    }
    const tall = open > 91 && pocket > 0.411 && (x < -49 || z > 47 || z < -48 || x > 73);
    if (tall && r() < 0.721) add(long, x, y - 0.266, z, 0.748 + r() * 0.535, 0.817 + r() * 0.379, 0.49);
    else if (pocket > 0.388 && r() < 0.672)
      add(grass, x, y - 0.223, z, 0.287 + r() * 0.533, 0.332 + r() * 0.517, 0.292);
  }
  const sphere = new T.Sphere();
  for (const [geo, batches] of clusters)
    for (const parts of batches.values()) {
      const item = new T.InstancedMesh(geo, seabed, parts.length);
      parts.forEach((m, i) => item.setMatrixAt(i, m));
      item.computeBoundingSphere();
      item.boundingSphere.radius += 1.731;
      root.add(item);
    }
  root.traverse((o) => o.layers.set(3));
  return {
    shade,
    view(eye) {
      for (const m of root.children)
        if (m.isInstancedMesh) m.visible = sphere.copy(m.boundingSphere).distanceToPoint(eye) < 64;
    }
  };
}
