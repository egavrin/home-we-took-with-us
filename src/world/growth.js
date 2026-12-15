import * as T from '../../vendor/three.module.min.js';
import { atmosphere, camperShadow } from './light.js';

export const tau = Math.PI * 2;
export const point = (x, y, z) => new T.Vector3(x, y, z);
export const tint = (c, m) => [c[0] * m, c[1] * m, c[2] * m];
export const radial = (r, y, a) => point(r * Math.cos(a), y, r * Math.sin(a));

const natureVertex = /* glsl */ `
attribute vec4 pigment;
varying vec3 world,norm;
varying vec4 dye;
varying vec2 coords;
uniform float limit,seconds,timber;
void main(){
  vec3 p=position;
  vec3 root=instanceMatrix[3].xyz;
  float dist=length(cameraPosition-root);
  float near=1.-smoothstep((limit<130.? .487 : .72)*limit,limit,dist);
  if(near==0.){
    gl_Position=vec4(0.,0.,2.,1.);
    return;
  }
  if(timber>0. && limit<130. && pigment.a>3.5){
    p.y*=.19+.81*smoothstep(41.,174.,-root.z);
  }
  if(limit<130.)p*=near;
  else p.y-=(1.-near)*32.;
  world=(instanceMatrix*vec4(p,1.)).xyz;
  mat3 basis=mat3(instanceMatrix);
  vec3 weight=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
  norm=normalize(basis*(normal/max(weight,vec3(.0001))));
  coords=uv;
  dye=pigment;
  float age=fract(abs(root.x*.05267+root.z*.1691));
  float change=(age-.5)*.24;
  dye.rgb*=vec3(1.+change,1.+change*.46,1.-change*.71);
  if(pigment.a<.5||pigment.a>3.5) {
    float wave=sin(world.z*.858+world.x*1.12+seconds*.79);
    world.xz+=vec2(.011,.005)*wave*min(1.,abs(p.y)*1.24);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const natureShader =
  atmosphere +
  camperShadow +
  /* glsl */ `
uniform sampler2D bark, moss, leafTile, gneiss;
#if defined(AT_SEA) || defined(BY_RAIL)
uniform sampler2D spruce, aspen, outcrop;
#endif
varying vec3 world,norm;
varying vec2 coords;
varying vec4 dye;
void main(){
  // The reflection camera is below the water. Submerged rocks must stay out of its view.
  if(coast>.5 && world.y<0.) discard;
  #if defined(AT_SEA) || defined(BY_RAIL)
    if(world.y<0.)discard;
  #endif
  vec3 n=normalize(norm);
  float d=length(world-cameraPosition);
  vec3 ray=normalize(world-cameraPosition);
  vec3 c=dye.rgb;
  float kind=dye.a;
  #if defined(AT_SEA) || defined(BY_RAIL)
    if(kind>6.5){
      vec4 twig=kind<7.5?texture2D(spruce,coords,-.52):texture2D(aspen,coords,-.4);
      float cover=twig.a;
      if(cover<mix(.423,.162,smoothstep(12.,165.,d)))discard;
      // Preserve the veins and needles while varying species and the age of each whorl.
      n.y=abs(n.y);
      float grain=dot(twig.rgb,vec3(.21,.72,.07));
      c*=kind<7.5 ? .139+2.07*grain : .062+1.314*grain;
      c*=vec3(1.+.139*coords.y,1.,1.-.206*coords.y);
    }
  #endif
  float nl=dot(n,sunDir);
  float ambient=.79+.23*n.y;
  float shade=canopy(world,1.48);
  float glade=timber*(1.-smoothstep(12.,51.,length(vec2(world.x-11.,-world.z-end-7.))));
  shade=mix(shade,.98,glade*1.28);
  float scatter=pow(max(0.,dot(ray,sunDir)),4.);
  vec3 shadeColor=vec3(.571,.665,.743);
  if(kind>.5 && kind<1.5){
    vec3 grain=texture2D(bark,coords,-.36).rgb;
    float diffuse=max(.0,nl);
    float fleck=texture2D(noise,world.xy*.141+world.zy*.26).g;
    c*=grain*(.77+.34*fleck);
    c*=mix(vec3(.48,.492,.54),vec3(1.34,1.126,.925),diffuse*(.24+.76*shade));
    c+=vec3(.017,.018,.021);
  }else if(kind>2.5&&kind<3.5){
    vec3 stone=texture2D(moss,world.xz*.381+world.zy*.314).rgb;
    if(timber>0.){
      // Project each face of the crag along its principal axes, avoiding stretched cliff faces.
      vec3 a=pow(abs(n),vec3(4.));
      a/=max(.001,a.x+a.y+a.z);
      vec3 granite=a.x*texture2D(gneiss,world.zy*.226).rgb+
                   a.y*texture2D(gneiss,world.xz*.226).rgb+
                   a.z*texture2D(gneiss,world.xy*.226).rgb;
      float fleck=texture2D(noise,world.xy*.091+world.zy*.158).g;
      stone=mix(granite*vec3(.974,.991,1.037),stone,smoothstep(.47,.81,fleck)*.562);
    }
    #if defined(BY_RAIL) || defined(AT_SEA)
      vec3 a=pow(abs(n),vec3(4.));
      a/=max(.001,a.x+a.y+a.z);
      vec3 q=world*.112;
      vec3 x=texture2D(outcrop,q.zy).rgb, y=texture2D(outcrop,q.xz).rgb, z=texture2D(outcrop,q.xy).rgb;
      float cracks=dot(a,vec3(x.r,y.r,z.r));
      vec3 lichen=texture2D(moss,q.xz*1.52+q.zy*.35).rgb;
      vec3 rock=texture2D(gneiss,q.zy+q.xz*.61).rgb;
      float mat=smoothstep(.57,.84,n.y+.49*(lichen.g-.52));
      vec3 rough=a.x*vec3(0.,x.b-.5,x.g-.5)+a.y*vec3(y.g-.5,0.,y.b-.5)+a.z*vec3(z.g-.5,z.b-.5,0.);
      n=normalize(n+rough*.862);
      nl=dot(n,sunDir);
      stone=mix(rock*vec3(.864,.918,1.04),lichen,mat*.77)*(.332+1.144*cracks);
      float dry=smoothstep(.06,.753,world.y+.187*(x.r+z.r-1.));
      stone*=mix(vec3(.373,.411,.474),vec3(.88,.9,.931),dry);
      stone+=vec3(.18,.16,.13)*pow(max(0.,dot(reflect(ray,n),sunDir)),13.)*(1.-dry);
    #endif
    c*=stone*(.67+.61*max(0.,nl));
    c*=mix(vec3(.63,.691,.776),vec3(1.34,1.23,1.11),shade);
  }else{
    float indirect=.078+.243*clamp(nl,0.,1.);
    float light=smoothstep(-.4,.74,nl);
    if(kind>3.5||kind<.5){
      light=mix(light,abs(nl),.41);
      shade=mix(shade,.86,smoothstep(1.5,5.,world.y)*.52);
    }
    float high=smoothstep(1.6,6.6,world.y);
    float canopyLight=mix(shade,.49+.41*light,high*.73);
    vec3 incident=mix(shadeColor,vec3(1.154,1.042,.823),canopyLight);
    float detail=texture2D(noise,world.xz*.056+world.zy*.117).g;
    if(kind>5.5&&kind<6.5){
      vec2 uv=world.xy*vec2(.249,.433)+world.zy*vec2(.153,-.294)+world.xz*vec2(.102,.369);
      float needles=texture2D(leafTile,uv,-.96).g;
      float branch=texture2D(leafTile,world.zy*.146+world.xz*.243,-.58).g;
      float coverage=.56*needles+.44*branch;
      float cut=mix(.408,.283,smoothstep(7.,97.,d));
      if(coverage<cut)discard;
      c*=.178+1.56*coverage;
      c+=vec3(.081,.059,.013)*smoothstep(.43,.79,coverage);
    }else if(kind>1.5&&kind<2.5){
      vec2 uv=world.xy*vec2(.427,.531)+world.zy*vec2(.246,-.119)+world.xz*vec2(.05,.231);
      float leaves=texture2D(leafTile,uv,-.96).g;
      float shade=texture2D(leafTile,world.zy*.139+world.xz*.207,-.91).g;
      float cover=.59*leaves+.41*shade;
      if(cover<mix(.427,.316,smoothstep(14.,106.,d)))discard;
      c*=.046+.31*detail+1.66*cover;
      c+=vec3(.058,.04,.018)*smoothstep(.451,.69,cover);
    }else{
      c*=.919+detail*.18;
    }
    c*=incident*(.745+.287*light+indirect)*(.33+.67*ambient);
    float translucency=kind>4.5?.24:1.;
    c+=c*vec3(.41,.186,.018)*scatter*translucency*(.32+.68*shade);
    c+=vec3(.028,.028,.021);
  }
  if(kind>3.5&&kind<5.5)c*=vec3(1.)+glade*vec3(.536,.288,.062);
  #ifdef BY_RAIL
  {
    float frost=.26+.84*smoothstep(435.,635.,-world.z);
    if(kind>5.5&&kind<7.5) c=mix(c,c*vec3(1.34,1.14,.79),1.-smoothstep(127.,239.,-world.z));
  #else
  if(timber>0. && -world.z < 170.){
    float frost=spring(world);
  #endif
    float fleck=texture2D(noise,world.xz*.29+world.yz*.087).g;
    float cup=kind>3.5&&kind<5.5?.71:kind>5.5?.28+.48*n.y:kind>2.5?.88*n.y:.15+.487*n.y;
    float ice=frost*smoothstep(.437,.926,cup+.768*fleck-.194*shade);
    #ifdef BY_RAIL
      if(kind>6.5)ice*=smoothstep(.064,.823,fleck+.28*n.y+.12*coords.y);
    #endif
    if(kind>.5&&kind<1.5) ice*=.07;
    vec3 powder=mix(vec3(.558,.697,.812),vec3(1.,.976,.896),.17+.47*shade+.29*max(0.,nl));
    c=mix(c,powder+vec3(.089)*(fleck-.5),ice);
  }
  c*=1.-.36*sunBlocked(world)*shade;
  gl_FragColor=vec4(medium(c,world),1.);
}`;

// A small mesh builder for tapered limbs, folded leaves, stone and seed heads.
export class Growth {
  constructor(random) {
    this.random = random;
    this.points = [];
    this.uv = [];
    this.pigment = [];
    this.triangles = [];
  }
  vertex(p, c, type, u = 0, v = 0) {
    this.points.push(p.x, p.y, p.z);
    this.pigment.push(...c, type);
    this.uv.push(u, v);
    return this.points.length / 3 - 1;
  }
  strip(a, b, c, d) {
    this.triangles.push(a, b, c, c, b, d);
  }
  // An open, buckled triangle or a folded diamond. No plane turns toward the camera.
  leaf(a, delta, wide, color, kind = 0, fold = true) {
    const b = a.clone().add(delta);
    const mid = a.clone().addScaledVector(delta, 0.46);
    const k = this.vertex(a, tint(color, 0.73), kind);
    this.vertex(mid.clone().sub(wide), color, kind);
    this.vertex(mid.clone().add(wide), tint(color, 0.88), kind);
    if (fold) {
      this.vertex(b, tint(color, 1.067), kind);
      this.strip(k, k + 1, k + 2, k + 3);
    } else this.triangles.push(k, k + 1, k + 2);
  }
  stem(path, radii, c = [1, 1, 1], kind = 1, n = 7) {
    let v = 0,
      side = point(0, 0, 1);
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      if (i) v += p.distanceTo(path[i - 1]);
      const dir = path[Math.min(i + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, i - 1)])
        .normalize();
      if (Math.abs(side.dot(dir)) > 0.999) side = point(1, 0, 0);
      const across = dir.clone().cross(side).normalize();
      side = across.clone().cross(dir).normalize();
      for (let j = 0; j <= n; j++) {
        const a = (tau * j) / n;
        const radius =
          radii[i] * (1 + 0.067 * Math.sin(5 * a + i * 0.79) + 0.045 * Math.cos(3 * a - i * 0.32));
        const node = p
          .clone()
          .addScaledVector(across, Math.cos(a) * radius)
          .addScaledVector(side, Math.sin(a) * radius);
        const k = this.vertex(node, c, kind, (j / n) * Math.max(0.27, radii[0] * 3.74), v * 0.487);
        if (i && j) this.strip(k - n - 2, k - 1, k - n - 1, k);
      }
    }
  }
  blob(p, scale, color, kind = 2, n = 7, m = 5, rough = 0.24) {
    const phase = this.random() * tau;
    for (let row = 0; row <= m; row++) {
      const t = row / m;
      const r = Math.sin(t * Math.PI),
        y = -Math.cos(t * Math.PI);
      const light = 0.67 + 0.414 * t;
      for (let col = 0; col <= n; col++) {
        const a = ((col % n) / n) * tau + phase + 0.3 * (row % 2);
        const w = 1 + rough * (0.45 * Math.sin(3 * a + row * 2.7) + 0.42 * Math.cos(7 * a + 0.7 * row));
        const node = point(
          Math.cos(a) * r * scale.x * w,
          y * scale.y * (1 + rough * 0.5 * Math.sin(4 * a) * r),
          Math.sin(a) * r * scale.z * w
        ).add(p);
        const i = this.vertex(node, tint(color, light * (0.815 + this.random() * 0.324)), kind);
        if (row && col) this.strip(i - n - 2, i - 1, i - n - 1, i);
      }
    }
  }
  finish(shade) {
    const geo = new T.BufferGeometry();
    geo.setIndex(this.triangles);
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.pigment, 4));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    if (shade) geo.userData.shadowHull = shade.finish();
    return geo;
  }
}

export function instances(scene, uniforms) {
  const layouts = new Map(),
    materials = new Map();
  // Bake contact shade where trunks, rocks and shrubs meet the terrain. Four samples per metre.
  const width = 512,
    height = Math.ceil(4 * (uniforms.end.value + 122));
  const occlusion = new Uint8Array(width * height);
  function footprint(x, z, radius) {
    const u = (x + 64) * 4,
      v = (-z + 61) * 4,
      w = radius * 4;
    if (u < -w || u > width + w || v < -w || v > height + w) return;
    for (let j = Math.max(0, Math.floor(v - w)); j < Math.min(height, v + w); j++) {
      for (let i = Math.max(0, Math.floor(u - w)); i < Math.min(width, u + w); i++) {
        const d = ((i + 0.5 - u) ** 2 + (j + 0.5 - v) ** 2) / (w * w);
        const k = i + j * width;
        if (d < 1) occlusion[k] = Math.max(occlusion[k], Math.round(255 * (1 - d) ** 2));
      }
    }
  }
  function distribute(model, x, y, z, scale, angle, range = 320, shadow = false, reflect = true) {
    if (shadow) {
      const w = typeof scale === 'number' ? scale : Math.max(scale.x, scale.z);
      footprint(x, z, Math.min(5.5, w * (0.48 + model.boundingSphere.radius * 0.64)));
    }
    if (!layouts.has(model)) layouts.set(model, new Map());
    const sections = layouts.get(model);
    const chunk = range < 150 ? 32 : range < 410 ? 74 : 184;
    const key = Math.floor(-z / chunk);
    if (!sections.has(key)) sections.set(key, { range, shadow, reflect, matrices: [], chunk, key });
    const matrix = new T.Matrix4().makeRotationY(angle);
    matrix.scale(typeof scale === 'number' ? point(scale, scale, scale) : scale);
    matrix.setPosition(x, y, z);
    sections.get(key).matrices.push(matrix);
  }
  function finish() {
    const ao = new T.DataTexture(occlusion, width, height, T.RedFormat);
    ao.magFilter = ao.minFilter = T.LinearFilter;
    ao.needsUpdate = true;
    uniforms.contact.value = ao;
    // The light camera replaces this shared material with its depth shader.
    const caster = new T.MeshBasicMaterial();
    for (const [geometry, sections] of layouts) {
      const blockers = [];
      for (const { range, shadow, reflect, matrices, chunk, key } of sections.values()) {
        if (!materials.has(range))
          materials.set(
            range,
            new T.ShaderMaterial({
              uniforms: { ...uniforms, limit: { value: range } },
              vertexShader: natureVertex,
              fragmentShader: natureShader,
              side: T.DoubleSide
            })
          );
        const cluster = new T.InstancedMesh(geometry, materials.get(range), matrices.length);
        matrices.forEach((matrix, i) => cluster.setMatrixAt(i, matrix));
        cluster.computeBoundingSphere();
        cluster.userData.section = [key * chunk - range, (key + 1) * chunk + range];
        if (reflect) cluster.layers.enable(1);
        if (shadow) blockers.push(...matrices);
        scene.add(cluster);
      }
      if (!blockers.length) continue;
      // One shadow-only batch per plant or stone species for the entire route.
      // Trees have branch hulls. Small shrubs and rocks use their bounds.
      let hull = geometry.userData.shadowHull;
      if (!hull) {
        geometry.computeBoundingBox();
        const bounds = geometry.boundingBox,
          c = bounds.getCenter(new T.Vector3());
        const r = bounds.getSize(new T.Vector3()).multiplyScalar(0.48);
        hull = new T.IcosahedronGeometry(1, 0).scale(r.x, r.y, r.z).translate(c.x, c.y, c.z);
      }
      const silhouettes = new T.InstancedMesh(hull, caster, blockers.length);
      blockers.forEach((matrix, i) => silhouettes.setMatrixAt(i, matrix));
      silhouettes.layers.set(2);
      scene.add(silhouettes);
    }
  }
  return { distribute, finish };
}
