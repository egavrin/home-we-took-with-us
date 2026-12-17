import * as T from '../../vendor/three.module.min.js';
import { Growth, point, radial, tint, tau } from '../world/growth.js';
import { granite, sward, wildflowers } from '../world/verge.js';
import { relief } from '../world/terrain.js';
import { shadowCoordinates } from '../world/light.js';
import { randomStream, smooth } from '../routes.js';
import {
  bearing,
  cascadeBed,
  coast,
  gardenPlot,
  deerGlades,
  glade,
  islands,
  polar,
  radius,
  railRadius,
  roadRadius,
  turnout
} from './map.js';
import { air } from './land.js';
import { willow } from '../world/trees.js';

const vertex = /* glsl */ `
attribute vec4 pigment;
uniform float windTime,range,branchRange,breeze;
uniform bool reflection;
uniform vec3 viewer;
varying vec3 world,norm;
varying vec2 tile;
varying vec4 dye;
varying float fog;
void main(){
  vec3 p=position;
  vec3 root=instanceMatrix[3].xyz;
  float d=distance(viewer,root);
  float near=1.-smoothstep(.59*range,range,d);
  if(near==0.){
    gl_Position=vec4(0.,0.,2.,1.);return;
  }
  float k=pigment.w;
  if(k>17.5 && !reflection && d<branchRange*.375){
    gl_Position=vec4(0.,0.,2.,1.);return;
  }
  if((range<97. && k>2. && k<10.) || k<-2.5)p*=near;
  if(k<0. && k>-2.5)p.y-=1.12*(1.-near);
  if(range<270. && k<3.5)p.y-=.91*(1.-near)*step(2.,k);
  if(range>330. && k>2.)p.y-=22.*(1.-near);
  world=(instanceMatrix*vec4(p,1.)).xyz;
  vec3 n=mat3(instanceMatrix)*normal;
  norm=n*inversesqrt(max(.00001,dot(n,n)));
  float age=fract(abs(root.x*.05267+root.z*.1691));
  float hue=(age-.5)*.331;
  dye=vec4(pigment.rgb*vec3(1.+hue,1.+hue*.493,1.-hue*.916),k);
  tile=uv;fog=range<300.?near:1.;
  if(k>17.5&&!reflection)fog=smoothstep(.375*branchRange,.875*branchRange,d);
  if(k>3.||k<-2.5){
    float gust=sin(dot(world.xz,vec2(.373,.278))+windTime*.731)+.52*cos(root.x*1.38+windTime*1.21);
    world.xz+=gust*breeze*vec2(.018,.006)*min(1.43,p.y*1.32);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const leaf =
  air +
  shadowCoordinates +
  /* glsl */ `
uniform sampler2D woods,farwoods,bark,gneiss,moss,outcrop,contact,banks;
varying vec3 world,norm;
varying vec2 tile;
varying vec4 dye;
varying float fog;
void main(){
  if(world.y<-.028)discard;
  vec3 delta=world-cameraPosition;
  float d=length(delta);
  vec3 ray=delta/d;
  vec3 c=dye.rgb,n=normalize(norm);
  float k=dye.w;
  float glimmer=0.;
  float wash=texture2D(noise,world.xz*.066+world.zy*.132).g;
  if(k>17.5){
    vec4 branch=texture2D(farwoods,tile,-.38);
    if(branch.a*fog<mix(.517,.217,smoothstep(129.,478.,d)))discard;
    c*=branch.rgb*(.91+.26*wash);
    n=normalize(vec3(n.x*.511,.42+.91*branch.g-.137*wash,n.z*.511));
    glimmer=pow(max(0.,dot(ray,sunDir)),5.4)*.26;
  }else if(k>9.){
    vec2 uv=tile*vec2(2048.,1024.);
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    float lod=clamp(.5*log2(max(.01,max(dot(dx,dx),dot(dy,dy))))-.63,0.,5.42);
    vec4 spray=textureLod(woods,tile,lod);
    bool broad=(k>11.5&&k<13.5)||k>16.5;
    float cutoff=broad?mix(.554,.266,smoothstep(14.,106.,d)):mix(.456,.148,smoothstep(9.,139.,d));
    if(spray.a*fog<cutoff)discard;
    // The alpha plane contains a photographed twig. The bent spine supplies its orientation.
    float avg=dot(spray.rgb,vec3(.262,.63,.108));
    float brightness=.301+1.27*avg;
    if(k>10.5&&k<11.5)brightness*=1.24;
    c*=brightness*(broad?.863:1.);
    c*=mix(vec3(1.),spray.rgb/max(.108,avg),.235);
    n.y=abs(n.y);
    // Let the leaf normals follow the small veins in the scanned mask.
    n=normalize(n+vec3((spray.g-avg)*.928,(avg-.43)*.72,(spray.r-avg)*1.393));
    c*=.881+(.16*wash+.151*smoothstep(.372,.874,avg));
    glimmer=pow(max(0.,dot(ray,sunDir)),5.4)*.416;
  }
  vec2 rootShade=texture2D(contact,world.xz/860.+.5).rg;
  float shade=1.-.91*treeShade(shadowCoordinatesFor(world),1.656);
  float sky=clamp(.646+.298*n.y+.137*wash,.1,1.);
  float light=dot(n,sunDir);
  if(k<0.){
    vec4 skin=texture2D(banks,tile,-.48);
    c*=skin.rgb;
    if(k<-2.5){
      if(skin.a<mix(.504,.147,smoothstep(3.,21.,d)))discard;
      n.y=abs(n.y);
      light=dot(n,sunDir);
      light=.627*light+.373*abs(light);
      glimmer=pow(max(0.,dot(ray,sunDir)),4.)*.495;
      c*=vec3(1.11,1.245,.967)*(.861+.267*wash);
    }else{
      // The scans retain their own grain and lichen. Vary the wet line with the bank.
      float dry=smoothstep(.021,.641,world.y+.193*(wash-.52));
      c*=mix(vec3(.544,.621,.703),vec3(1.13,1.145,1.159),dry);
      if(k<-1.5)c*=vec3(1.32,1.224,1.095);
      if(d<15.){
        float detail=1.-smoothstep(3.,15.,d);
        if(k<-1.5) {
          vec3 grain=texture2D(bark,tile*vec2(4.127,3.126)).rgb;
          c*=1.+detail*(.953*grain.r-.357);
        }else{
          vec2 uv=world.xz*.728+world.y*vec2(.367,.529);
          vec3 grain=texture2D(outcrop,uv).rgb;
          c*=1.+detail*(.793*grain.r-.312);
          n=normalize(n+detail*vec3(grain.g-.5,0.,grain.b-.5)*.753);
          light=dot(n,sunDir);
        }
      }
      glimmer=.86*(1.-dry)*pow(max(0.,dot(reflect(ray,n),sunDir)),13.);
    }
  }else if(k<1.6){
    glimmer=0.;
    vec3 surface=texture2D(bark,tile).rgb;
    float stipple=texture2D(noise,tile*vec2(.923,2.77)).g;
    c*=surface*(.854+.33*stipple);
    float rind=smoothstep(.637,.712,stipple+.156*wash);
    c=mix(c,c*vec3(1.05,1.22,.756)+.037,rind*wash);
  }else if(k<3.5) {
    vec3 a=abs(n);a*=a;a*=a;a/=max(.001,a.x+a.y+a.z);
    vec3 q=world*.153;
    vec3 x=texture2D(outcrop,q.zy).rgb,y=texture2D(outcrop,q.xz).rgb,z=texture2D(outcrop,q.xy).rgb;
    float cracks=dot(a,vec3(x.r,y.r,z.r));
    vec3 lichen=texture2D(moss,q.xz*1.52+q.zy*.35).rgb;
    vec3 bedrock=texture2D(gneiss,q.zy+q.xz*.61).rgb;
    float mat=smoothstep(.456,.807,abs(n.y)+.79*(lichen.g-.52)-.38*(1.-wash));
    vec3 rough=a.x*vec3(0.,x.b-.5,x.g-.5)+a.y*vec3(y.g-.5,0.,y.b-.5)+a.z*vec3(z.g-.5,z.b-.5,0.);
    n=normalize(n+rough*.94);
    light=dot(n,sunDir);
    c*=mix(bedrock*vec3(.924,.953,1.022),lichen,mat*.87)*(.256+1.36*cracks);
    float dry=smoothstep(.048,.808,world.y+.187*(x.r+z.r-1.));
    c*=mix(vec3(.397,.479,.525),vec3(.917,.925,.934),dry);
    c+=vec3(.052,.049,.043)*dry*wash;
    c+=vec3(.134,.116,.061)*pow(max(0.,dot(reflect(ray,n),sunDir)),13.)*(1.-dry);
  }else{
    light=.73*light+.27*abs(light);
    c*=.881+.22*wash;
    if(abs(k-7.)<.1 && d<21.){
      float detail=1.-smoothstep(4.,21.,d);
      float veins=sin((tile.y+.193*abs(tile.x))*117.);
      c*=1.+detail*(.238*(1.-smoothstep(.0,.053,abs(tile.x)))+.071*veins+.29*wash-.045);
      vec2 bead=vec2(4.14*tile.x,26.8*tile.y);
      vec2 uv=fract(bead)-.5;
      float drops=smoothstep(.71,.81,texture2D(noise,floor(bead)*.264).r);
      glimmer+=detail*wet*drops*(1.-smoothstep(.041,.189,length(uv)))*2.34;
      glimmer+=pow(max(.0,dot(ray,sunDir)),4.)*.286;
    }
  }
  // Keep the evergreen canopy green. Match the distant crowns to the scanned
  // branches below them, including the pale undersides of spring leaves.
  bool deciduous=(k>11.5&&k<13.5)||(k>16.5&&k<17.5)||(k>17.5&&tile.x>.6);
  if(deciduous){
    float age=texture2D(noise,world.xz*.023+world.y*.014).g;
    float copper=smoothstep(.238,.81,age*.82+.32*wash);
    float value=dot(c,vec3(.24,.681,.079))+.024;
    vec3 fall=mix(vec3(1.39,.31,.098),vec3(2.15,1.22,.228),copper)*value;
    c=mix(c,fall,season.y*.956);
    c=mix(c,vec3(.76,.581,.451)*value,season.z*.966);
    c=mix(c,c*vec3(1.177,1.223,.754)+vec3(.019,.032,.007),season.w);
  }else if((k>3.5&&k<9.5)||k<-2.5){
    c*=mix(vec3(1.),vec3(1.417,.863,.551),season.y);
    c=mix(c,vec3(.464,.419,.348),season.z*.72);
  }
  c*=1.-.213*wet;
  glimmer+=wet*.63*pow(max(0.,dot(reflect(ray,n),sunDir)),13.);
  float broad=mix(.97,.44,rootShade.r);
  float shadeGrass=k>13.5&&k<17.5?.7:.354;
  float blocked=mix(1.,broad,shadeGrass)*shade;
  float key=blocked*(.137+.88*smoothstep(-.28,.884,light));
  vec3 diffuse=vec3(.454,.605,.765)*(.767+.22*sky);
  vec3 sunlight=mix(vec3(1.361,1.207,.826),vec3(1.434,.858,.332),warmth);
  vec3 result=c*mix(diffuse,sunlight,key);
  result+=vec3(.045,.063,.071)*(.45+.458*sky);
  result+=c*vec3(.925,.681,.244)*glimmer*(.42+.69*blocked);
  result*=1.-.28*rootShade.g*(k<4.?1.:.34);
  result=mix(result,vec3(dot(result,vec3(.255,.656,.089))),.121);
  float powder=snow*smoothstep(.24,.793,n.y+.794*(wash-.43))*(k>0.&&k<1.6?.146:.983);
  result=mix(result,mix(vec3(.492,.616,.723),vec3(.993,.959,.892),key)*(.909+.214*wash),powder);
  gl_FragColor=vec4(airlight(result,world)+amberPool(world)*(.61+1.97*c.r),1.);
}`;

// Each strip follows the wood from base to tip. Opposing fans have different camber.
function shoot(b, i, from, to, wide, c, bow = 0, n = 1, strip = 0) {
  const u = (i % 4) * 0.25,
    v = 1 - (Math.floor(i / 4) + 1) * 0.5;
  const dx = i === 5 ? 1 / 3 : 1;
  for (let j = 0; j <= n; j++) {
    const t = j / n,
      p = from.clone().lerp(to, t);
    p.y += 4 * bow * t * (1 - t);
    for (const dir of [-1, 1]) {
      const q = p.clone().addScaledVector(wide, dir * (0.896 + 0.104 * t));
      const x = (dir === -1 ? 0.004 : 0.996) * dx + strip * dx;
      const key = b.vertex(
        q,
        tint(c, (0.648 + 0.521 * t) * (dir === -1 ? 1.061 : 0.96)),
        10 + i,
        u + 0.25 * x,
        v + 0.5 * (0.004 + 0.992 * t)
      );
      if (j && dir === 1) b.strip(key - 3, key - 2, key - 1, key);
    }
  }
}

// Branch forks set the silhouette. Outermost shoots carry small sprays with many normals.
function crown(r, k, tree, trunk, color, bark, h, w, compact) {
  const { middle, near, cast } = tree;
  const birch = k === 3;
  const n = birch ? 8 : 10,
    fan = birch ? 2 : 7;
  for (let i = 0; i < n; i++) {
    const a = 2.39996 * i + r() * 0.754;
    const low = 0.174 + (0.534 * i) / n + 0.055 * r();
    const length = w * (0.719 + 0.377 * r()) * (1 - (0.453 * i) / n);
    const lift = h * (0.243 + (birch ? 0.266 : 0.194) * r());
    const p0 = trunk(low),
      elbow = p0.clone().add(radial(length * 0.329, lift * 0.321, a + 0.162));
    const peak = p0.clone().add(radial(length * 0.844, lift, a));
    const shoulder = p0.clone().add(radial(length * 0.761, lift * 0.596, a - 0.119));
    middle.stem([p0, elbow, peak], [0.041 * h * 0.36, 0.065, 0.014], bark, 1, 4);
    middle.stem([elbow, shoulder, peak], [0.051, 0.042, 0.008], bark, 1, 4);
    const density = birch ? 0.71 : 1.021;
    const crown = peak.clone().sub(elbow).multiplyScalar(1.11);
    const w0 = radial(density * 1.52, 0.213, a + 1.57);
    cast.leaf(elbow, crown, w0, color);
    cast.leaf(elbow, crown, radial(1.238, 0.712, a + 0.21), color);
    for (let j = 0; j < (compact ? 5 : 7); j++) {
      const angle = a + 2.4 * j + r() * 0.71;
      const t = (j + 0.357) / 7,
        bud = elbow.clone().lerp(peak, 0.118 + 0.881 * t);
      const length = (1.433 + r() * 0.919) * density;
      const tintLeaf = tint(color, (0.675 + r() * 0.353 + t * 0.267) * (1 + 0.217 * (low - 0.4)));
      const tip = bud
        .clone()
        .add(radial(length * (0.698 + 0.331 * r()), length * (0.074 + 0.89 * r()), angle));
      const wide = radial(length * 0.56, (r() - 0.53) * 0.923, angle + Math.PI * 0.5);
      const tg = birch && j % 3 === 1 ? 3 : fan;
      shoot(middle, tg, bud, tip, wide, tintLeaf, length * 0.097, 2);
      const upward = radial(length * 0.144, length * 0.566, angle);
      upward.addScaledVector(wide, 0.528 * (r() - 0.51));
      shoot(middle, tg, bud, tip, upward, tint(tintLeaf, 0.922), length * 0.044);
      if (j % 2 === 0) middle.stem([bud, tip], [0.031, 0.003], bark, 1, 3);
      if (!compact || j % 2 === 1) {
        const half = bud.clone().lerp(tip, 0.5);
        const dir = angle + 1.23 * (j % 2 ? 1 : -1);
        const end = half.clone().add(radial(0.671 + r() * 0.875, r() - 0.266, dir));
        shoot(near, fan, half, end, radial(0.649, r() * 0.212, dir + 1.57), tint(tintLeaf, 1.173), 0.179, 3);
        shoot(near, fan, half, end, point(0.226, 0.511, -0.249), tintLeaf, 0.071, 2);
      }
    }
  }
}

function tree(r, k, compact) {
  const broad = k > 2,
    aspen = k === 3,
    open = k === 1;
  const h = [18.6, 22.7, 12.7, 12.4, 8.7][k],
    w = [3.78, 4.41, 3.051, 3.736, 3.76][k];
  const base = [0.149, 0.416, 0.09, 0.241, 0.179][k],
    wood = [1.11, 1.059, 1.013];
  const colors = [
    [0.151, 0.303, 0.228],
    [0.267, 0.381, 0.237],
    [0.171, 0.338, 0.24],
    [0.381, 0.443, 0.201],
    [0.298, 0.403, 0.203]
  ];
  const tintBark = aspen ? [1.921, 1.854, 1.686] : wood;
  const core = new Growth(r),
    middle = new Growth(r),
    near = new Growth(r),
    cast = new Growth(r);
  const amplitude = (r() - 0.5) * (broad ? 3.5 : 1.55);
  const trunk = (t) =>
    point(amplitude * t * t + 0.117 * Math.sin(6.7 * t), t * h, 0.152 * Math.sin(7.49 * t));
  const levels = [-0.084, 0.034, 0.413, 0.71, 1];
  const spine = levels.map(trunk),
    radii = levels.map((t) => 0.0168 * h * (1.042 - t) ** 0.705 * (t < 0.05 ? 1.127 : 1));
  core.stem([spine[0], spine[2], spine[4]], [0.78 * radii[0], 0.78 * radii[2], radii[4]], tintBark, 1, 3);
  middle.stem(spine, radii, tintBark, 1, broad ? 5 : 6);
  cast.stem(spine, radii, wood, 1, 3);
  for (let j = 0; j < 7; j++) {
    const a = 2.444 * j + r() * 0.67;
    const root = trunk(0.018 + r() * 0.008);
    const length = h * (0.038 + 0.043 * r());
    near.stem(
      [root, radial(length * 0.4, 0.112, a), radial(length, -0.087, a + 0.16)],
      [0.176, 0.108, 0.023],
      tintBark,
      1,
      5
    );
  }
  if (open || broad)
    for (let i = 0; i < 42; i++) {
      const a = i * 2.39 + r() * 0.78,
        level = 0.093 + base * 0.872 * r(),
        length = 0.22 + r() * 0.97;
      const p = trunk(level),
        tip = p.clone().add(radial(length, length * (r() - 0.57), a));
      near.stem([p, tip], [0.042, 0.011], wood, 1, 4);
    }
  if (broad) crown(r, k, { core, middle, near, cast }, trunk, colors[k], tintBark, h, w, compact);
  const n = broad ? 0 : compact ? 58 : 77;
  for (let j = 0; j < n; j++) {
    const f = (j + 0.888 * r()) / n,
      a = j * 2.39996 + r() * 0.66;
    const t = base + f * (1 - base);
    const len = w * (0.758 + 0.424 * r()) * (0.094 + Math.pow(1 - f, open ? 0.592 : 0.757));
    const rise = len * ((open ? 0.056 : -0.263) + 0.268 * r() + 0.26 * f * f);
    const root = trunk(t),
      dir = radial(len, rise, a),
      tip = root.clone().add(dir);
    const c = tint(colors[k], (0.617 + 0.572 * f) * (0.759 + 0.472 * r()));
    const bend = -len * (0.035 + 0.14 * r());
    const width = len * 0.409;
    const bow = radial(width, width * (r() - 0.63) * 1.5, a + 1.571);
    const tag = open ? 1 : 0;
    const simple = j % (compact ? 5 : 6) === 0;
    if (simple) {
      bow.multiplyScalar(1.391);
      bow.y += len * (0.216 + 0.34 * Math.cos(4.09 * j));
    }
    shoot(middle, tag, root, tip, bow, c, bend, simple ? 1 : 2);
    const up = point(0, width * 0.824, 0).addScaledVector(bow, r() * 0.93 - 0.48);
    if (simple || !compact) shoot(middle, tag, root, tip, up, tint(c, 0.882));
    if (simple) {
      cast.leaf(root, dir, bow, c);
      cast.leaf(root, dir, up, c);
    }
    const half = root.clone().lerp(tip, 0.528);
    half.y += bend;
    if (j % 2 === 0) {
      const size = len * 0.0231;
      near.stem([root, half, tip], [size, size * 0.53, 0.004], tintBark, 1, 4);
    }
    if (!compact || simple)
      for (const s of [-1, 1]) {
        const p = half
          .clone()
          .addScaledVector(dir, 0.159 + r() * 0.324)
          .addScaledVector(bow, s * (0.63 + r() * 0.678));
        p.y += len * (r() - 0.52) * 0.389;
        const fan = radial(len * 0.274, len * 0.297 * (r() - 0.31), a + 1.57 + s * 0.916);
        shoot(near, r() < 0.21 ? 4 : tag, half, p, fan, tint(c, 1.16), 0.024 * len, 2);
      }
  }
  // At distance use three folded profiles baked from the full branches.
  // They turn with the trunk and keep their parallax across the hillside.
  const [breadth, top] = [
    [12, 19.5],
    [13.2, 23.76],
    [9.9, 13.3],
    [15.2, 15.2],
    [15.4, 12.7]
  ][k];
  for (let turn = 0; turn < 3; turn++) {
    const a = (turn * tau) / 6;
    for (let j = 0; j <= 2; j++) {
      const level = j / 2,
        y = (top + 0.5) * level - 0.5;
      for (let i = -1; i <= 1; i++) {
        const dy = level * (1 - level) * i * top * 0.074;
        const p = radial(0.5 * breadth * i, y + dy, a + 0.122 * level);
        p.add(radial((1 - Math.abs(i)) * breadth * 0.051, (turn - 1) * level * top * 0.031, a + 1.57));
        const idx = core.vertex(
          p,
          tint([1.019, 1.005, 0.939], 0.84 + 0.232 * level),
          18,
          (k + 0.5 + i * (turn === 1 ? -0.493 : 0.493)) / 5,
          0.005 + level * 0.99
        );
        if (i > -1 && j > 0) core.strip(idx - 4, idx - 3, idx - 1, idx);
      }
    }
  }
  return {
    height: h * 1.127,
    width: w * 1.31,
    core: core.finish(),
    middle: middle.finish(),
    near: near.finish(),
    cast: cast.finish()
  };
}
function fern(r, compact) {
  const b = new Growth(r);
  for (let j = 0; j < (compact ? 8 : 13); j++) {
    const a = j * 2.399 + r() * 0.3,
      len = 0.401 + r() * 0.514;
    const top = radial(len, 0.178 + r() * 0.313, a),
      wide = radial(0.158 * len, r() * 0.063, a + 1.571);
    shoot(
      b,
      5,
      point(0, -0.061, 0),
      top,
      wide,
      tint([0.378, 0.552, 0.149], 0.734 + 0.53 * r()),
      0.23 + r() * 0.237,
      5,
      j % 3
    );
  }
  return b.finish();
}
function grass(r) {
  const b = new Growth(r);
  for (let j = 0; j < 4; j++) {
    const a = j * 2.399 + r() * 0.533,
      p = radial(0.23 * r(), -0.049, a);
    shoot(
      b,
      6,
      p,
      p.clone().add(radial(r() * 0.256, 0.383 + 0.382 * r(), a)),
      radial(0.38, 0, a + 1.57),
      [0.664, 0.696, 0.329],
      0,
      1
    );
  }
  return b.finish();
}
function shrub(r, k) {
  const b = new Growth(r);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399 + r() * 0.74,
      amount = 0.523 + r() * 0.642;
    const p = radial(0.276 * r(), -0.09, a),
      to = radial(amount, 0.273 + 1.138 * r(), a);
    const wide = radial(0.49, r() * 0.345, a + 1.57);
    const c = tint(k === 2 ? [0.582, 0.564, 0.153] : [0.293, 0.435, 0.169], 0.783 + 0.375 * r());
    shoot(b, k, p, to, wide, c, 0.111, 2);
  }
  return b.finish();
}

// An aligned set of plant clusters, from the distant crowns to the shoots by the wheels.
// Drawing a nearer layer adds detail to the same branches without swapping the silhouette.
function nearHerd(x, z, clearance) {
  return deerGlades.some(
    ([cx, cz]) => Math.abs(x - cx) < clearance && Math.hypot(x - cx, z - cz) < clearance
  );
}

function batches(scene, u, compact) {
  const layers = new Map(),
    finishes = new Map(),
    caster = new T.MeshBasicMaterial();
  const mat = new T.Matrix4(),
    v = new T.Vector3(),
    viewer = { value: point(0, 0, 0) },
    reflected = { value: false };
  const sight = new T.Frustum(),
    vp = new T.Matrix4();
  function add(geo, x, y, z, scale, angle, range, mirror = false, shadow = false) {
    if (Math.abs(x - gardenPlot[0]) < 2.64 && Math.hypot(x - gardenPlot[0], z - gardenPlot[2]) < 2.64) return;
    // The short meadow between the pull-in and the arches is kept clear for the view.
    if (z > -207.9 && z < -187 && Math.abs(x - 3.43) < 3.1 + (z + 208) * 0.41) {
      if (range > 145) return;
      if (range > 40 && typeof scale === 'number') scale *= 0.33;
    }
    if (range > 63 && nearHerd(x, z, 6.6)) return;
    let batch = layers.get(geo);
    if (!batch) {
      batch = { geo, range, mirror, shadow, tiles: new Map(), count: 0 };
      layers.set(geo, batch);
    }
    const span = range > 360 ? 43 : range > 120 ? 31 : 17;
    const tag = Math.floor(x / span) * 1024 + Math.floor(z / span);
    if (!batch.tiles.has(tag)) batch.tiles.set(tag, { values: [], bounds: new T.Box3() });
    const tile = batch.tiles.get(tag);
    const s = typeof scale === 'number' ? v.setScalar(scale) : scale;
    mat.makeRotationY(angle);
    mat.scale(s);
    mat.setPosition(x, y, z);
    tile.values.push(...mat.elements);
    tile.bounds.expandByPoint(v.set(x, y, z));
    batch.count++;
  }
  const bounds = new T.Sphere();
  function finish() {
    for (const batch of layers.values()) {
      const { geo, range, shadow, mirror, count } = batch;
      if (!finishes.has(range))
        finishes.set(
          range,
          new T.ShaderMaterial({
            uniforms: {
              ...u,
              range: { value: range },
              viewer,
              branchRange: { value: compact ? 99 : 167 },
              reflection: reflected
            },
            vertexShader: vertex,
            fragmentShader: leaf,
            side: T.DoubleSide
          })
        );
      const mesh = new T.InstancedMesh(geo, shadow ? caster : finishes.get(range), count);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (shadow) mesh.layers.set(2);
      else if (mirror) mesh.layers.enable(1);
      scene.add(mesh);
      batch.mesh = mesh;
      // The forest floor has dense fern and moss meshes. A tile at the edge
      // of the lens can contain hundreds of plants outside the view.
      if (!shadow && geo.index.count >= 156) {
        const extent = geo.boundingSphere.clone().expandByPoint(point(0, 0, 0));
        const k = geo.attributes.pigment.getW(0);
        // Keep space for recession in the shader on rocks and undergrowth.
        extent.radius += k < 0 || (k >= 2 && k < 3.5) ? 1.18 : 0.132;
        batch.extent = extent;
      }
      for (const tile of batch.tiles.values()) {
        tile.values = new Float32Array(tile.values);
        tile.sphere = tile.bounds.getBoundingSphere(new T.Sphere());
        tile.sphere.radius += Math.max(4.31, geo.boundingSphere.radius * 1.932);
      }
    }
    return (camera, reflection = false, level = 0) => {
      reflected.value = reflection;
      viewer.value.copy(camera.position);
      if (reflection) viewer.value.y = 2 * level - viewer.value.y;
      sight.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const { mesh, range, shadow, mirror, tiles, extent } of layers.values()) {
        // Cast once in the first pass. The main view reuses the same canopy map.
        if (reflection ? !mirror && !shadow : shadow) continue;
        const array = mesh.instanceMatrix.array;
        let n = 0;
        for (const { values, sphere } of tiles.values()) {
          if (sphere.distanceToPoint(shadow ? u.vehicle.value : camera.position) > range) continue;
          if (!shadow && !sight.intersectsSphere(sphere)) continue;
          if (!extent) {
            array.set(values, n);
            n += values.length;
            continue;
          }
          for (let offset = 0; offset < values.length; offset += 16) {
            mat.fromArray(values, offset);
            const d = v.setFromMatrixPosition(mat).distanceToSquared(viewer.value);
            if (d > (range + 0.01) ** 2) continue;
            // Far silhouettes sink below the hillside during the fade.
            if (range < 330 || d < (0.59 * range) ** 2) {
              bounds.copy(extent).applyMatrix4(mat);
              if (!sight.intersectsSphere(bounds)) continue;
            }
            mat.toArray(array, n);
            n += 16;
          }
        }
        mesh.count = n / 16;
        mesh.visible = n > 0;
        if (!n) continue;
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0, n);
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  }
  return { add, finish };
}
function shade(bank, x, z, w, factor, component) {
  const { width, data } = bank.image;
  const step = width / 860,
    px = (x + 430) * step,
    pz = (z + 430) * step,
    r = w * step;
  for (let j = Math.max(0, Math.floor(pz - r)); j < Math.min(width, pz + r); j++)
    for (let i = Math.max(0, Math.floor(px - r)); i < Math.min(width, px + r); i++) {
      const d = ((i + 0.5 - px) ** 2 + (j + 0.5 - pz) ** 2) / (r * r);
      if (d < 1) {
        const index = 4 * (i + j * width) + component;
        data[index] = 255 - (255 - data[index]) * (1 - factor * (1 - d) * (1 - d));
      }
    }
}

// Shared UV atlas. Each chunk has two counts, signed normalized XYZ / normal / UV and indices.
function woodland(data) {
  let offset = 0;
  function read(kind) {
    const count = data[offset++],
      length = data[offset++];
    if (!(count > 0 && length > 0 && length % 3 === 0 && offset + 8 * count + length <= data.length))
      throw new Error('Incomplete woodland mesh');
    const g = new T.BufferGeometry();
    const vertices = new T.InterleavedBuffer(data.subarray(offset, offset + 8 * count), 8);
    const p = new Float32Array(count * 3);
    const dye = new Float32Array(count * 4);
    for (let i = 0; i < count; i++, offset += 8) {
      for (let j = 0; j < 3; j++) p[3 * i + j] = data[offset + j] * (4 / 32767);
      const shade = 0.763 + 0.315 * smooth(-0.052, 0.241, p[3 * i + 1]);
      dye.set([shade, shade, shade, kind], i * 4);
    }
    const indices = new Uint16Array(data.buffer, data.byteOffset + 2 * offset, length);
    if (indices.some((i) => i >= count)) throw new Error('Invalid woodland index');
    offset += length;
    g.setIndex(new T.BufferAttribute(indices, 1));
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.InterleavedBufferAttribute(vertices, 3, 3, true));
    g.setAttribute('uv', new T.InterleavedBufferAttribute(vertices, 2, 6, true));
    g.setAttribute('pigment', new T.BufferAttribute(dye, 4));
    g.computeBoundingSphere();
    return g;
  }
  const bank = {
    stones: [read(-1), read(-1), read(-1), read(-1)],
    ferns: [read(-3), read(-3)],
    stump: read(-2),
    log: read(-2),
    grass: read(-3),
    sorrel: read(-3)
  };
  if (offset !== data.length) throw new Error('Unexpected woodland data');
  return bank;
}

export function grove(scene, map, u, port, compact, data, ground) {
  const { sites, places } = port;
  const wood = woodland(data);
  const scatter = randomStream(27181);
  const herbRange = compact ? 19 : 35;
  const timberRange = compact ? 54 : 93;
  const stoneRange = compact ? 129 : 183;
  const r = randomStream(9184437),
    bank = u.contact.value;
  const { add: plantAt, finish } = batches(scene, u, compact);
  const depot = map.yard.point(0, 0, -10);
  const platform = map.paths.train.at(map.yard.station);
  // Railway verge scatter must also respect the platform and the inspection pit.
  function add(shape, x, y, z, ...options) {
    if (Math.abs(x - 290.04) < 1.674 && Math.abs(z - 53.47) < 1.698) return;
    if (Math.abs(x + 137.46) < 2.78 && Math.abs(z - 171.92) < 1.86) return;
    if (Math.abs(x + 209.55) < 5.19 && Math.abs(z + 35.65) < 5.31) return;
    if (Math.hypot(x - map.yard.terrace.x, z - map.yard.terrace.z) < 13.7) return;
    if (Math.hypot(x - map.yard.commons.x, z - map.yard.commons.z) < 8.704) return;
    if (Math.abs(x - depot.x) < 46) {
      if (
        Math.hypot(x - depot.x, z - depot.z) < 12.23 ||
        Math.hypot(x - map.yard.car.x, z - map.yard.car.z) < 4.836
      )
        return;
      const a = map.yard.yaw,
        dx = x - platform.x,
        dz = z - platform.z;
      const across = dx * Math.cos(a) - dz * Math.sin(a);
      if (across < -0.79 && across > -11 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 16.8) return;
    }
    plantAt(shape, x, y, z, ...options);
  }
  const species = Array.from({ length: 5 }, (_, k) => tree(r, k, compact));
  const ferns = fern(r, compact),
    heather = shrub(r, 7),
    gold = shrub(r, 2),
    tuft = grass(r);
  const rocks = Array.from({ length: 3 }, () => granite(r));
  const banks = new Growth(randomStream(7115));
  banks.blob(point(0, 0.193, 0), point(1.25, 1.1, 1.06), [1.161, 1.184, 1.176], 3, 6, 3, 0.18);
  const buried = banks.finish();
  const blades = sward(r, [0.463, 0.618, 0.264], compact ? 12 : 19);
  const flowers = wildflowers(r, 1, compact ? 3 : 6);
  const choose = (items) => items[Math.floor(r() * items.length)];
  const occupied = (x, z, margin) =>
    sites.some(([a, b, w]) => Math.abs(a - x) < w + margin && Math.hypot(a - x, b - z) < w + margin);
  const clear = (x, z) => {
    const a = bearing(x, z),
      d = radius(x, z);
    return Math.min(
      Math.max(d - roadRadius(a), roadRadius(a) - turnout(a) - d) - 3.72,
      Math.abs(d - railRadius(a)) - 3.15
    );
  };
  const flight = map.paths.balloon;
  // Include both axes of a rotated crown and half a path sample near the mooring.
  const samples = 420;
  const envelope = Array.from({ length: samples }, (_, j) => flight.at((j * flight.length) / samples)).filter(
    (p) => p.y < 45
  );
  // The door paths end at postboxes. Reserve the footpath and space beside
  // it for the people who walk down to send a letter.
  const yards = sites.filter((row) => row[4]).map(([, , , door, lane]) => lane.clone().lerp(door, 0.19));
  const resting = sites.filter(([, , w]) => w < 2);
  const plant = (k, x, z, y, s) => {
    const angle = r() * tau,
      model = species[k];
    const scale = point(s * (0.827 + 0.37 * r()), s * (0.87 + 0.351 * r()), s * (0.833 + 0.371 * r()));
    const a = bearing(x, z),
      offset = radius(x, z) - roadRadius(a);
    // Leave room between the trunks for the water, the meadow and the picnic stops.
    if (Math.abs(offset) < 23 && (turnout(a) > 0.21 || (a > 1.87 && a < 2.278))) return;
    if (Math.abs(offset) < 37 && a > 0.004 && a < 0.482) return;
    if (Math.abs(offset) < 18 && yards.some((p) => Math.hypot(p.x - x, p.z - z) < 7.46)) return;
    if (nearHerd(x, z, 15)) return;
    if (glade(x, z) < 0.942 && radius(x, z) < railRadius(bearing(x, z)) + 2) {
      add(heather, x, y - 0.171, z, s * 1.56, angle, 158, true);
      return;
    }
    if (Math.abs(x + 99) < 15 && Math.hypot(x + 99, z - 26) < 15) {
      add(heather, x, y - 0.14, z, s * 1.31, angle, 130, true);
      return;
    }
    const width = 10.96 + model.width * Math.max(scale.x, scale.z);
    if (
      x < -123 &&
      envelope.some(
        (p) => y + scale.y * model.height > p.y - 1.6 && (x - p.x) ** 2 + (z - p.z) ** 2 < width ** 2
      )
    )
      return;
    add(model.core, x, y, z, scale, angle, 1320, true);
    add(model.middle, x, y, z, scale, angle, compact ? 99 : 167);
    add(model.near, x, y, z, scale, angle, compact ? 38 : 68);
    add(model.cast, x, y, z, scale, angle, 103, false, true);
    const w = s * (k === 2 ? 3.22 : 4.62);
    shade(bank, x, z, w, 0.779, 1);
    shade(bank, x - w * 0.57, z + w * 0.413, w * 1.725, 0.659, 0);
  };
  const boulder = (x, z, y, size) => {
    const scale = point(
      size * (0.711 + r() * 0.541),
      size * (0.32 + r() * 0.464),
      size * (0.67 + r() * 0.471)
    );
    const model = choose(rocks),
      angle = r() * tau;
    if (size > 1.41) add(buried, x, y - size * 0.32, z, scale, angle, 712, true);
    if (size < 2.44 && y > -1.08 && (y < 3.2 || scatter() < 0.47)) {
      const index = Math.floor(scatter() * wood.stones.length);
      const width = [1.73, 1.38, 1.07, 1.12][index];
      const stone = point(scale.x * width, scale.y * width * 1.94, scale.z * width);
      add(wood.stones[index], x, y - size * 0.046, z, stone, angle, stoneRange, true);
    } else add(model, x, y - size * 0.168, z, scale, angle, compact ? 73 : 138);
    shade(bank, x - 0.25 * size, z + 0.41 * size, size * 1.97, 0.83, 1);
    shade(bank, x - 0.457 * size, z + 0.35 * size, size * 2.3, 0.52, 0);
  };
  for (const [x, z, w, door, lane, open] of sites) {
    if (open) {
      const field = randomStream(4639);
      const daisies = wildflowers(field, 0, compact ? 3 : 6);
      shade(bank, x + 4.25, z - 7.15, 6.53, 0.842, 1);
      const range = compact ? 30 : 62;
      for (let i = 0; i < (compact ? 1200 : 2510); i++) {
        const a = i * 2.399 + field() * 0.45,
          d = 13.87 * Math.sqrt(field());
        const dx = d * Math.sin(a),
          dz = d * Math.cos(a);
        if (dx > 0.07 && dx < 9 && dz < -4.13) continue;
        const path = Math.abs(dx + 0.913 * dz - 0.533);
        const shade = relief(dx * 0.733, dz * 0.731);
        const high = smooth(2.4, 8.35, d);
        const size = (0.247 + high * 0.41 + 0.212 * field()) * (0.57 + shade);
        const h = map.height(x + dx, z + dz);
        const k = smooth(0.41, 1.79, path + shade * 0.36);
        if (k < 0.1) continue;
        const scale = size * (0.41 + 0.59 * k);
        add(blades, x + dx, h - 0.009, z + dz, point(scale * 1.48, scale * 0.79, scale * 1.41), a, range);
        if (d > 2.41 && shade > 0.367 && field() < 0.068 && Math.abs(dx + 2.35) > 0.56)
          add(field() > 0.62 ? flowers : daisies, x + dx, h, z + dz, 0.432 + scale * 0.65, a, range);
        if (d > 10.743 && field() < 0.106)
          add(ferns, x + dx, h - 0.042, z + dz, 0.43 + field() * 0.97, a, range);
      }
      continue;
    }
    shade(bank, x, z, 1.647 * w, 0.868, 1);
    shade(bank, x - 0.67 * w, z + 0.55 * w, w * 1.39, 0.773, 0);
    if (!lane) continue;
    // The depth channel is free on dry ground. Stamp a worn path to each porch.
    const steps = Math.ceil(door.distanceTo(lane) / 0.36),
      p = point(0, 0, 0);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      p.copy(door).lerp(lane, t);
      p.z += Math.sin(t * 5.8) * 0.047 * steps * Math.sin(Math.PI * t);
      if (map.height(p.x, p.z) > 2.02) shade(bank, p.x, p.z, 1.224, 0.719, 3);
    }
  }
  // Nurse groups in gullies and open glades on the spurs.
  const extent = compact ? 483 : 530,
    step = compact ? 6.22 : 5.09;
  for (let row = -extent; row < extent; row += step)
    for (let col = -extent; col < extent; col += step) {
      const x = col + r() * step,
        z = row + r() * step,
        a = bearing(x, z),
        d = radius(x, z);
      if (d > extent || d < coast(a) + 3.6) continue;
      const space = clear(x, z);
      if (space < 2.32 || occupied(x, z, 1)) continue;
      const y = map.height(x, z);
      if (y < 0.96) continue;
      if (x > 236 && z > -84 && z < 57 && space < 19.3) continue;
      if (Math.abs(x + 274) < 26 && z > 105 && z < 164 && space < 6.9) continue;
      const cover = relief(0.0167 * x, 0.0167 * z);
      const rise = smooth(7, 38, d - coast(a));
      const field = smooth(0.3, 0.628, cover - 0.04 * Math.sin(a * 7));
      let chance = (0.139 + 0.878 * field) * (0.708 + 0.292 * rise) * (1 - smooth(86, 123, y));
      if ((x < -186 && Math.abs(z) < 109) || (x > 170 && z > -97 && z < 47)) chance *= 0.414;
      if (Math.abs(x + 222) < 18 && Math.abs(z - 46) < 26) chance = 0;
      if (x < -142 && z > 75 && z < 145 && d < roadRadius(a)) chance *= 0.072;
      if (x > 162 && z > -126 && z < -24 && space < 31) chance *= 0.093;
      if (x > -0.01 && x < 33 && z < -159) chance *= 0.37;
      if (r() > chance) continue;
      const deciduous = rise < 0.5 ? 0.456 : 0.104;
      const k = r() < deciduous ? (r() > 0.5 ? 4 : 3) : r() < 0.21 ? 1 : r() < 0.38 ? 2 : 0;
      let s = 0.621 + 0.601 * r() + 0.125 * rise;
      if (space < 5) s *= 0.63;
      if (d > 410) s *= 0.748;
      if (x < -186 && Math.abs(z) < 109 && d > 247) s *= 1.08;
      plant(k, x, z, y, s);
      if (r() < 0.37 && space > 3.74 && d < 338) {
        const q = x + 1.83 * (r() - 0.5),
          w = z + 4.91 * (r() - 0.5);
        plant(2, q, w, map.height(q, w), s * 0.39);
      }
    }
  // A sculpted margin of broken stone, reeds and thickets surrounds every island.
  for (let j = 0; j < (compact ? 480 : 745); j++) {
    const a = tau * r(),
      s = 0.281 + 2.97 * r() ** 2;
    const p = polar(a, coast(a) - 0.45 + 5.23 * (r() - 0.566), 0);
    const y = map.height(p.x, p.z);
    if (y > -1.9 && y < 2.66 && clear(p.x, p.z) > s * 0.72) boulder(p.x, p.z, y, s);
  }
  for (const [x, z, w, h] of islands) {
    for (let i = 0; i < Math.round(w * 6.86); i++) {
      const a = i * 2.399 + r() * 0.53,
        d = w * (0.234 + 1.008 * r());
      const q = x + Math.sin(a) * d,
        v = z + Math.cos(a) * d * 0.899,
        y = map.height(q, v);
      if (y < -3.1 || (h > 30 && Math.abs(q - 60) < 6.01 && v > -171)) continue;
      if (y < 0.69 || r() < 0.35) {
        boulder(q, v, y, 0.412 + Math.min(4.09, 0.176 * w) * r());
        continue;
      }
      if (y > h * 0.57 && d > w * 0.341 && r() < 0.297)
        plant(r() > 0.3 ? 2 : 4, q, v, y, 0.284 + 0.546 * r());
      else if ((y < h * 0.4 || y > h * 0.64) && Math.abs(q - 63) > 6.4)
        add(heather, q, y - 0.164, v, 0.712 + r() * 0.856, a, 233, true);
    }
  }
  // Colonies of bedstraw, oat grass and low scrub follow the soil on the
  // cut bank. An independent seed keeps the old trees and the animal paths.
  const wind = randomStream(30912),
    ears = new Growth(wind);
  for (let i = 0; i < 8; i++) {
    const a = 2.4 * i + wind(),
      foot = radial(wind() * 0.297, -0.016, a);
    const lean = radial(0.138 + 0.168 * wind(), 0.34 + 0.42 * wind(), a);
    const colour = tint([0.779, 0.653, 0.274], 0.54 + 0.53 * wind());
    const stem = foot.clone().add(lean);
    const side = radial(0.0043, 0.001, a + 1.57);
    ears.leaf(foot, lean, side, colour, 4);
    for (let n = 0; n < 3; n++) {
      const node = stem.clone().addScaledVector(lean, -0.17 + n * 0.08);
      ears.leaf(
        node,
        radial(0.017 + 0.046 * wind(), 0.092 + n * 0.007, a + n * 2.39),
        radial(0.014, 0, a + 1.51 + n * 2.39),
        tint(colour, 1.28),
        5
      );
    }
  }
  const plumes = ears.finish(),
    white = wildflowers(wind, 0, compact ? 2 : 4);
  const grassland = sward(randomStream(1526), [0.434, 0.509, 0.209], compact ? 12 : 22);
  function verge(x, y, z, height, angle) {
    // Gaps between drifts of flowers should reveal individual oat heads
    // and grass blades instead of repeating a photographed clump.
    const patch = relief(x * 0.072 - z * 0.068, z * 0.151 + x * 0.046);
    const plant = patch > 0.596 ? tuft : patch > 0.469 ? plumes : grassland;
    const h = (0.722 + 0.378 * relief(0.882 * x, 0.887 * z)) * height;
    if (plant === tuft) add(tuft, x, y - 0.088, z, h, angle, compact ? 42 : 81);
    else add(plant, x, y - 0.035, z, h * (plant === plumes ? 0.748 : 1.027), angle, compact ? 34 : 68);
  }
  const road = map.paths.camper;
  for (let dist = 0.3; dist < road.length; dist += 1.17 + wind() * 2.9) {
    const p = road.at(dist),
      a = bearing(p.x, p.z);
    const side = wind() < 0.57 ? 1 : -1;
    const run = side * (4.073 + wind() ** 1.52 * 9.711 + (side === 1 ? 0 : turnout(a)));
    const spot = polar(a, roadRadius(a) + run, 0);
    const { x, z } = spot,
      y = ground(x, z);
    if (y < 0.493 || clear(x, z) < 0.116 || occupied(x, z, 0.51) || nearHerd(x, z, 7.8)) continue;
    const crest = Math.max(0, y - p.y);
    const crag = crest > 1.17 && wind() < 0.48;
    const light = relief(x * 0.087, z * 0.083);
    const spread = 0.58 + 0.688 * light;
    if (crag) {
      const rock = wood.stones[Math.floor(wind() * wood.stones.length)];
      const size = (0.408 + wind() ** 1.191 * 1.35) * smooth(0.14, 1.639, clear(x, z));
      add(
        rock,
        x,
        y - 0.109 * size,
        z,
        point(size * 1.431, size * 1.092, size),
        a + wind() * 1.834,
        stoneRange,
        true
      );
      shade(bank, x, z, 2.13 * size, 0.85, 1);
    }
    const open = light > 0.499 && crest < 1.486;
    const green = open ? plumes : light < 0.456 ? blades : grassland;
    const tilt = wind() * tau;
    for (let i = 0; i < (compact ? 5 : 10); i++) {
      const angle = tilt + 2.403 * i,
        offset = 0.31 + Math.sqrt(i) * 0.461;
      const xx = x + offset * Math.sin(angle),
        zz = z + offset * Math.cos(angle),
        yy = ground(xx, zz);
      if (yy < 0.289 || clear(xx, zz) < 0.032) continue;
      const scale = spread * (0.516 + wind() * 0.819);
      if (!i && !open) {
        add(heather, xx, yy - 0.118, zz, scale * (crag ? 0.739 : 0.498), angle, 130, true);
        shade(bank, xx, zz, 1.608 * scale, 0.56, 1);
      } else if (i === 2 && light > 0.41 && light < 0.679) {
        add(white, xx, yy - 0.039, zz, scale * 0.78, angle, compact ? 28 : 51);
      } else if (!open && i === 3 && crest > 0.887) {
        add(wood.ferns[light > 0.41 ? 0 : 1], xx, yy - 0.048, zz, scale * 1.4, angle, herbRange);
      } else add(green, xx, yy - 0.048, zz, scale, angle, compact ? 34 : 68);
    }
  }

  const forest = (x, z, y, rise) => {
    const seed = r();
    const scale = 0.53 + 1.08 * r();
    if (seed < 0.076) boulder(x, z, y, 0.232 + r() * 0.83);
    else if (seed < 0.32)
      add(seed < 0.097 ? gold : heather, x, y - 0.137, z, scale * (0.44 + rise * 0.51), r() * tau, 130, true);
    else if (seed < 0.458)
      add(wood.ferns[seed < 0.372 ? 0 : 1], x, y - 0.021, z, scale * 1.526, r() * tau, herbRange);
    else if (seed < 0.632) add(ferns, x, y - 0.067, z, scale, r() * tau, compact ? 24 : 48);
    else verge(x, y, z, scale * 1.13, r() * tau);
  };
  for (const name of ['camper', 'train']) {
    const road = map.paths[name],
      rail = name === 'train',
      edge = rail ? 2.45 : 3.26;
    for (let j = 0; j < road.length; j += compact ? 0.956 : 0.64) {
      const p = road.at(j),
        f = road
          .at(j + 0.6)
          .sub(road.at(j - 0.6))
          .normalize();
      if (rail && p.y - map.height(p.x, p.z) > 2.34) continue;
      for (const sign of [-1, 1]) {
        const spread = relief(p.x * 0.081, p.z * 0.081 + sign * 7.4);
        for (let i = 0; i < (compact ? 3 : 5); i++) {
          const wider = !rail && sign < 0 ? turnout(bearing(p.x, p.z)) : 0;
          const d = sign * (edge + wider - 0.387 + (i === 0 ? 0 : 4.82 * r() ** 2));
          const x = p.x - f.z * d + (r() - 0.5) * 0.59,
            z = p.z + f.x * d + (r() - 0.5) * 0.59;
          const y = ground(x, z);
          if (y < 0.36 || resting.some(([a, b, w]) => Math.hypot(x - a, z - b) < w)) continue;
          if (i === 0) {
            verge(x, y, z, 0.416 + spread * 0.983, r() * tau);
            if (!rail) add(blades, x, y - 0.037, z, 0.587 + 0.725 * r(), r() * tau, compact ? 20 : 37);
          } else if (Math.abs(d) < edge + 0.15 || r() < 0.47) {
            verge(x, y, z, 0.58 + 0.91 * r(), r() * tau);
            if (!rail && r() < 0.06) add(flowers, x, y, z, 0.839 + 0.443 * r(), r() * tau, compact ? 22 : 47);
          } else if (clear(x, z) > 0.35) forest(x, z, y, spread);
        }
      }
    }
  }
  // Roots beside the road. Keep whole trunks off paths and lie them along the contour.
  const pine = places.forest.at;
  add(
    wood.stump,
    pine.x,
    pine.y - 0.634,
    pine.z,
    point(1.33, 1.9, 1.33),
    places.forest.yaw + Math.PI,
    timberRange
  );
  shade(bank, pine.x, pine.z, 1.56, 0.882, 1);
  function understory(x, z, size) {
    for (let j = 0; j < 5; j++) {
      const a = scatter() * tau,
        d = size * (0.273 + 0.516 * scatter());
      const px = x + d * Math.sin(a),
        pz = z + d * Math.cos(a);
      if (clear(px, pz) < 0.081) continue;
      const y = ground(px, pz);
      if (y < 0.156) continue;
      const type = j === 0 ? wood.ferns[0] : j < 3 ? wood.grass : wood.sorrel;
      const scale = size * (0.74 + 0.73 * scatter()) * (j < 3 ? 1.38 : 4.12);
      add(type, px, y - 0.014, pz, scale, a, herbRange);
    }
  }
  for (const id of ['river', 'forest', 'lake', 'sunset']) {
    const { at } = places[id];
    for (let k = 0; k < 18; k++) {
      const d = 1.112 + 2.41 * scatter(),
        a = k * 2.399;
      understory(at.x + d * Math.sin(a), at.z + d * Math.cos(a), 0.487 + 0.465 * scatter());
    }
  }
  for (const path of [map.paths.camper, map.paths.train]) {
    for (let j = 0; j < path.length; j += 3.84 + 7.24 * scatter()) {
      const p = path.at(j),
        f = path
          .at(j + 1)
          .sub(path.at(j - 1))
          .normalize();
      const side = (scatter() < 0.5 ? 1 : -1) * (4.72 + scatter() * 2.87);
      const x = p.x + side * f.z,
        z = p.z - side * f.x;
      const y = map.height(x, z);
      if (y < 0.51 || nearHerd(x, z, 7) || clear(x, z) < 1.14 || occupied(x, z, 2.4)) continue;
      const size = 0.731 + scatter() * 0.761;
      understory(x, z, size);
      if (scatter() > 0.36 || glade(x, z) < 0.965) continue;
      const a = Math.atan2(-f.z, f.x);
      const span = 1.508 * size;
      const low = map.height(x + f.x * span, z + f.z * span);
      const high = map.height(x - f.x * span, z - f.z * span);
      if (
        Math.max(Math.abs(y - low), Math.abs(y - high)) < 0.098 &&
        Math.min(clear(x + f.x * span, z + f.z * span), clear(x - f.x * span, z - f.z * span)) > 0.565
      ) {
        add(wood.log, x, Math.min(y, low, high) - 0.019, z, size, a, timberRange);
        for (const k of [-0.69, 0, 0.69])
          shade(bank, x + f.x * span * k, z + f.z * span * k, size * 0.823, 0.75, 1);
      } else {
        add(wood.stump, x, y - 0.045, z, size, a, timberRange);
        shade(bank, x, z, size * 0.948, 0.79, 1);
      }
    }
  }
  // A fern bed borders the clearing, low enough to keep the squirrel in silhouette.
  const beds = randomStream(463720);
  const forestYaw = places.forest.yaw;
  for (let i = 0; i < 74; i++) {
    const along = -2.63 + 3.14 * beds(),
      side = 0.51 + beds() * 1.046;
    const x = pine.x + Math.cos(forestYaw) * along + Math.sin(forestYaw) * side;
    const z = pine.z - Math.sin(forestYaw) * along + Math.cos(forestYaw) * side;
    if (Math.hypot(x + 137.436, z - 172.547) < 1.456) continue;
    const y = Math.max(ground(x, z), clear(x, z) < 0.57 ? map.roadSurface(x, z) : -1);
    if (i % 8 === 0 && side > 0.73)
      plantAt(
        wood.ferns[beds() < 0.45 ? 0 : 1],
        x,
        y - 0.034,
        z,
        1.12 + beds() * 0.486,
        beds() * tau,
        herbRange
      );
    else if (i % 2) plantAt(wood.grass, x, y - 0.019, z, 0.92 + beds() * 0.756, beds() * tau, herbRange);
    else plantAt(wood.sorrel, x, y - 0.009, z, 2.4 + beds() * 3.056, beds() * tau, herbRange);
  }
  // Erosion exposes loose, flat shoulders below the larger island outcrops.
  for (const [x, z, w] of islands) {
    for (let i = 0; i < w * 2.3; i++) {
      const a = tau * beds();
      const dx = Math.sin(a),
        dz = Math.cos(a) * 0.895;
      let low = 0,
        high = w * 1.424;
      if (map.height(x + dx * high, z + dz * high) > -0.63) continue;
      for (let j = 0; j < 6; j++) {
        const mid = (low + high) * 0.5;
        if (map.height(x + dx * mid, z + dz * mid) > 0.154) low = mid;
        else high = mid;
      }
      const q = x + dx * low,
        v = z + dz * low;
      if (v > -171 && v < -139 && Math.abs(q - 61) < 8.13) continue;
      const scale = 0.42 + 1.729 * beds() ** 2;
      const stone = wood.stones[Math.floor(beds() * 4)];
      const size = point(scale * 1.526, scale * 0.979, scale * 1.07);
      add(stone, q, 0.032, v, size, a + 0.71 * (beds() - 0.5), stoneRange, true);
      shade(bank, q, v, scale * 1.756, 0.704, 1);
      const h = map.height(q - dx * 0.753, v - dz * 0.753);
      if (h > 0.52 && h < 1.92 && beds() < 0.455) understory(q - dx * 0.753, v - dz * 0.753, scale * 0.784);
    }
  }
  // A broken ledge frames the lighthouse from the beach, above the gravel shelf.
  for (const [i, x, y, z, size, a] of [
    [3, -201.34, 0.04, 19.37, 1.25, 1.62],
    [1, -200.26, 0.071, 17.92, 1.25, 1.73],
    [3, -200.16, 0.09, 23.69, 1.49, 0.61],
    [2, -199.57, 0.097, 24.17, 0.71, 0.213],
    [3, -201.72, 0.181, 23.93, 0.986, 2.1],
    [1, -198.99, 0.034, 24.86, 0.39, 1.73]
  ]) {
    add(wood.stones[i], x, y, z, size, a, stoneRange, true);
    shade(bank, x, z, size * 1.17, 0.843, 1);
  }
  // Low scrub grows in the stone shelves below the lighthouse.
  for (let k = 0; k < 132; k++) {
    const a = 2.399 * k + 0.416 * beds(),
      d = 5.1 + 8.64 * beds();
    const x = -99 + Math.sin(a) * d,
      z = 26 + 0.91 * Math.cos(a) * d;
    const y = ground(x, z);
    if (y < -0.54 || y > 12.74) continue;
    const size = 0.61 + 1.654 * beds();
    if (k % 3 === 0) add(heather, x, y - 0.248, z, size * 0.71, a, 130, true);
    else add(wood.stones[k % 4], x, y - 0.13, z, point(size * 1.35, size * 1.78, size), a, stoneRange, true);
  }
  // A low wet meadow lets the arches clear the blades even from a dog's eye level.
  const shoreGrass = randomStream(3035);
  for (let i = 0; i < (compact ? 570 : 1380); i++) {
    const x = 3.46 + (shoreGrass() - 0.5) * 7.65,
      z = -207.17 + shoreGrass() * 4.1;
    const h = map.height(x, z);
    if (h < 0.2) continue;
    const side = smooth(0.82, 3.8, Math.abs(x - 3.3));
    const s = 0.4 + 0.234 * shoreGrass() + 0.41 * side;
    add(i % 4 === 0 ? tuft : blades, x, h + 0.037, z, s, shoreGrass() * tau, compact ? 20 : 37);
    if (i % 18 === 0) add(flowers, x, h - 0.02, z, 0.43 + s * 0.4, shoreGrass() * tau, compact ? 22 : 47);
  }
  // The spring flower grows on the grassy shoulder of the forest pull-in.
  const sprigs = randomStream(8981370);
  for (let i = 0; i < 462; i++) {
    const theta = i * 2.39996,
      d = 0.193 + Math.sqrt(sprigs()) * 1.682;
    const x = -137.436 + d * Math.cos(theta),
      z = 172.547 + d * Math.sin(theta);
    const h = map.height(x, z);
    if (clear(x, z) < -0.744 || h < 8.407 || h > 8.793) continue;
    const size = 0.155 + 0.219 * sprigs() + d * 0.0607;
    plantAt(blades, x, h - 0.019, z, size, sprigs() * tau, compact ? 16 : 31);
    if (i % 13 === 0 && d > 0.45)
      plantAt(flowers, x, h - 0.037, z, size * 0.705, sprigs() * tau, compact ? 17 : 33);
  }
  // A soft edge outside the blankets. Leave the centre of the lawn trampled.
  const lawn = randomStream(65427);
  for (let i = 0; i < (compact ? 840 : 1880); i++) {
    const theta = i * 2.39996,
      d = Math.sqrt(lawn()) * 5.61;
    const x = -209.55 + Math.cos(theta) * d * 0.91,
      z = -35.63 + Math.sin(theta) * d * 1.1;
    if (x < -212.907) continue;
    const h = map.height(x, z);
    const edge = smooth(3.627, 5.241, d);
    const size = 0.075 + 0.338 * edge + 0.177 * lawn();
    plantAt(blades, x, h - 0.019, z, size, lawn() * tau, compact ? 21 : 44);
    if (i % 11 === 0 && d > 4.531)
      plantAt(flowers, x, h - 0.057, z, size * 0.765, lawn() * tau, compact ? 24 : 49);
  }
  // Break the cliff into projecting beds and let the wet crevices collect plants.
  for (let i = 0; i < 172; i++) {
    const t = 0.015 + 0.916 * r(),
      [cx, , width] = cascadeBed(t);
    const s = i % 2 === 0 ? 1 : -1,
      z = -171 + 30 * t;
    const shelf = 0.745 + 2.452 * r(),
      x = cx + s * (0.69 * width + shelf + 0.935 * r() + 13.671 * r() ** 1.49);
    const y = map.height(x, z);
    if (y < -0.57) continue;
    const scale = point(
      shelf * (1.042 + 0.31 * r()),
      shelf * (0.458 + 0.662 * r()),
      shelf * (0.641 + 0.261 * r())
    );
    const angle = (r() - 0.53) * 0.94;
    add(choose(rocks), x, y - 0.283 * shelf, z, scale, angle, compact ? 73 : 138);
    add(buried, x, y - 0.56 * shelf, z, scale, angle, 712, true);
    shade(bank, x, z, shelf * 2.01, 0.611, 1);
    if (r() < 0.71) add(heather, x, y + 0.226 * shelf, z, 0.709 + 0.851 * r(), angle, 233, true);
    if (r() < 0.258 && Math.abs(cx - x) > 5.9) plant(r() > 0.3 ? 2 : 4, x, z, y - 0.47, 0.291 + 0.371 * r());
    if (r() < 0.618)
      add(ferns, x, y + 0.19 * shelf, z + 0.439 * shelf, 0.84 + 0.55 * r(), r() * tau, compact ? 24 : 48);
  }
  for (const [x, z, width] of sites) {
    if (width > 10) continue;
    for (let i = 0; i < (compact ? 29 : 51); i++) {
      const a = i * 2.399 + 0.46 * r(),
        dist = width * (0.69 + 1.271 * r());
      const q = x + Math.sin(a) * dist,
        v = z + Math.cos(a) * dist;
      const y = map.height(q, v);
      if (y < 0.372 || clear(q, v) < 0.75 || Math.hypot(q + 224, v - 46) < 5.5) continue;
      if (r() < 0.114 && dist > 7.72 && !occupied(q, v, 0.81))
        plant(r() < 0.32 ? 3 : 4, q, v, y - 0.096, 0.363 + 0.209 * r());
      else if (i % 5 === 0) add(flowers, q, y - 0.014, v, 1.12 + 0.55 * r(), a, compact ? 22 : 47);
      else forest(q, v, y, 0.71);
    }
  }
  // Young trees and patches of bracken on the steep, thin soil above the villages.
  for (let j = 0; j < 3200; j++) {
    const a = 3.14159 + r() * 3.92,
      d = roadRadius(a) + 24 + 147 * r();
    const p = polar(a, d, 0),
      x = p.x,
      z = p.z,
      y = map.height(x, z);
    if (clear(x, z) < 4 || occupied(x, z, 2.21) || y > 106 || y < 7) continue;
    const slope = map.height(x + 1.61, z + 1.714) - y;
    if (Math.abs(slope) < 0.91) continue;
    if (r() < 0.248) plant(r() < 0.51 ? 2 : 4, x, z, y - 0.49, 0.261 + 0.51 * r());
    else if (r() < 0.476) boulder(x, z, y - 0.261, 1.76 + 3.86 * r());
    else add(heather, x, y - 0.269, z, 1.08 + 1.071 * r(), a, 233, true);
  }
  // Pendulous willows mark the river reach on both sides of the channel.
  const reeds = randomStream(93184);
  const trees = [willow(reeds), willow(reeds)];
  for (const tree of trees) {
    const dye = tree.attributes.pigment;
    for (let i = 0; i < dye.count; ++i) if (dye.getW(i) !== 1 && dye.getW(i) !== 7) dye.setW(i, 6);
  }
  for (const [i, a] of [-0.388, -0.241, -0.132, -0.055, 0.111, 0.187, 0.333, 0.418, 0.52, 0.674].entries()) {
    const tree = trees[i % 2];
    const p = polar(a, roadRadius(a) - 9.8, 0);
    const y = map.height(p.x, p.z) - 0.165;
    const size = 0.767 + 0.294 * reeds(),
      angle = -a + 0.24 * reeds();
    add(tree, p.x, y, p.z, size, angle, 425, true);
    add(tree.userData.shadowHull, p.x, y, p.z, size, angle, 117, false, true);
    shade(bank, p.x, p.z, 5.2 * size, 0.724, 1);
  }
  // Leave the two wheel tracks clear and let a strip of grass grow between them.
  for (let j = 0; j < map.paths.camper.length; j += 0.233) {
    const path = map.paths.camper;
    const p = path.at(j),
      inset = turnout(bearing(p.x, p.z));
    if (inset < 4.64) continue;
    const f = path
      .at(j + 0.17)
      .sub(path.at(j - 0.17))
      .normalize();
    const d = -2.328 + 0.523 * (reeds() - 0.5);
    const x = p.x - f.z * d,
      z = p.z + f.x * d;
    const height = map.height(x, z) + 0.045;
    add(
      blades,
      x,
      height,
      z,
      (0.235 + 0.42 * reeds()) * smooth(4.64, 5.25, inset),
      tau * reeds(),
      compact ? 30 : 57
    );
    if (reeds() < 0.078) add(flowers, x, height, z, 0.517, reeds() * tau, compact ? 28 : 51);
  }
  const golden = sward(reeds, [0.831, 0.641, 0.267], compact ? 12 : 18);
  for (let i = 0; i < (compact ? 1800 : 3760); i++) {
    const a = 1.819 + reeds() * 0.554;
    const p = polar(a, roadRadius(a) + (reeds() < 0.42 ? -1 : 1) * (3.871 + reeds() ** 1.5 * 19), 0);
    const { x, z } = p,
      y = map.height(x, z);
    if (y < 0.92 || occupied(x, z, 0.38) || clear(x, z) < 0.071) continue;
    const scale = 0.432 + 0.98 * reeds() + relief(x * 0.131, z * 0.139) * 0.46;
    add(golden, x, y - 0.049, z, scale, a + i * 0.391, compact ? 45 : 88);
    if (i % 7 === 0) add(flowers, x, y, z, 1.31 * scale, i * 0.513, compact ? 30 : 52);
  }
  for (const [x, z] of deerGlades) {
    for (let i = 0; i < (compact ? 710 : 1420); ++i) {
      const a = i * 2.3999,
        d = 6.01 * Math.sqrt(reeds());
      const q = x + Math.sin(a) * d,
        w = z + Math.cos(a) * d;
      const scale = 0.317 + 0.364 * reeds() + 0.464 * smooth(3.21, 6, d);
      add(i % 4 ? blades : golden, q, map.height(q, w) - 0.011, w, scale, a, compact ? 22 : 47);
      if (i % 24 === 0) add(flowers, q, map.height(q, w), w, scale * 1.27, a, compact ? 22 : 47);
    }
  }
  // Fringes of the cutting, beyond the foot gates. Keep both tracks clear.
  const rail = map.paths.train;
  for (const s of [370, 421]) {
    for (let i = 0; i < (compact ? 890 : 1696); i++) {
      const along = s + 31 * (r() - 0.53),
        outside = s === 370 && i % 3 === 0;
      const footway = s === 370 && Math.abs(along - s) < 1.17;
      if (footway) continue;
      const p = rail.at(along),
        f = rail
          .at(along + 0.1)
          .sub(p)
          .normalize();
      const depth = outside ? 3.21 + 2.52 * r() : 3.23 + 7.61 * r() ** 1.31;
      const d = outside ? depth : -depth;
      const x = p.x + d * f.z,
        z = p.z - d * f.x,
        y = map.height(x, z);
      const size = 0.577 + 0.63 * r() + 0.276 * Math.sin(along);
      const a = i * 2.3999;
      if (!outside && i % 33 === 0 && depth > 6.1 && Math.abs(along - s) > 2) {
        if (i % 99 === 0) plant(i % 2 ? 2 : 4, x, z, y - 0.47, 0.334 + 0.237 * r());
        else boulder(x, z, y - 0.248, 0.57 + r() * 1.777);
      } else if (!outside && depth > 4.5 && i % 13 === 0)
        add(heather, x, y - 0.171, z, size * 1.28, a, 89, true);
      else if (i % 9 === 0) add(ferns, x, y - 0.126, z, size * 0.769, a, 42);
      else if (i % 11 === 0) add(flowers, x, y - 0.053, z, size * 0.827, a, 39);
      else add(i % 4 ? blades : golden, x, y - 0.055, z, size, a, 46);
    }
  }
  for (let i = 0; i < 164; i++) {
    const a = 2.4 * i,
      d = 0.457 + 1.38 * r(),
      x = 289.741 + d * Math.sin(a),
      z = 53.51 + d * Math.cos(a);
    const m = i % 13 === 0 ? flowers : blades;
    const size = 0.146 + 0.63 * smooth(0.28, 1.67, Math.abs(z - 53.51)) * r();
    plantAt(m, x, map.height(x, z) - 0.028, z, size, a, 26);
  }
  return finish();
}
