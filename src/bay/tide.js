import * as T from '../../vendor/three.module.min.js';
import { Growth, point, radial, tint, tau } from '../world/growth.js';
import { group } from '../camper/workshop.js';
import { randomStream } from '../routes.js';
import { seaLight } from './reef.js';

const vertex = /* glsl */ `
uniform float seconds;
attribute vec4 pigment;
varying vec3 world,norm;
varying vec4 dye;
varying vec2 tile;
void main(){
  vec3 p=position;
  tile=uv;dye=pigment;
  #ifdef USE_INSTANCING
    mat4 body=modelMatrix*instanceMatrix;
    float phase=instanceMatrix[3].x*1.35+instanceMatrix[3].z*.56;
  #else
    mat4 body=modelMatrix;
    float phase=.35;
  #endif
  #ifdef MEDUSA
    float pulse=seconds*1.32+phase;
    float contraction=pow(.5+.5*sin(pulse),2.7);
    float strand=clamp(-p.y*2.7,0.,1.);
    p.xz*=1.-.218*contraction*(.515+.485*(1.-smoothstep(.0,.194,p.y)));
    p.y+=.036*contraction+.039*sin(pulse-1.42);
    p.xz+=strand*vec2(.045*sin(phase+p.y*7.+seconds*1.045),.024*sin(phase+p.y*8.+seconds*1.119));
    #ifndef LAMP
      p.y+=.14*sin(phase+seconds*.433);
    #endif
  #else
    float beat=seconds*6.79+phase;
    p.x+=.057*smoothstep(-.074,.34,p.z)*sin(beat-p.z*10.);
    p.y+=.179*cos(phase+seconds*.761)+.088*sin(seconds*1.362+p.z*2.);
    p.x+=.228*sin(phase+.771*seconds);
  #endif
  world=(body*vec4(p,1.)).xyz;
  norm=normalize(mat3(body)*normal);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const bell = /* glsl */ `
varying vec3 world,norm;
varying vec4 dye;
varying vec2 tile;
void main(){
  vec3 n=normalize(norm),ray=normalize(world-cameraPosition);
  float rim=1.-abs(dot(n,ray));
  float lace=pow(.5+.5*cos(tile.x*6.283185*32.+1.47*sin(11.*tile.y)),3.);
  vec3 color=dye.rgb;
  float opacity=.673;
  if(dye.a<.5){
    opacity=.116+.66*rim*rim+.222*lace+.145*smoothstep(.807,.914,tile.y);
    color+=vec3(.236,.371,.431)*rim+vec3(.19,.084,.173)*lace;
  }else if(dye.a<1.5){
    opacity=.294+.289*rim;
  }else if(dye.a<2.5){
    opacity=.7;
  }else{
    opacity=.64;
  }
  #ifdef LAMP
    color=mix(color,vec3(1.,.693,.405),.17);
    opacity=min(.973,opacity+.163);
  #else
    color=haze(color,world);
    opacity*=1.-smoothstep(8.,23.,distance(world,cameraPosition));
  #endif
  gl_FragColor=vec4(color,opacity);
}`;

const scale =
  seaLight +
  /* glsl */ `
varying vec3 world,norm;
varying vec4 dye;
varying vec2 tile;
void main(){
  vec3 n=normalize(norm),eye=normalize(cameraPosition-world);
  vec3 c=dye.rgb;
  vec3 sun=normalize(vec3(.39,.91,-.56));
  float glint=pow(max(0.,dot(eye,reflect(-sun,n))),13.);
  if(dye.a<.5){
    float stripe=smoothstep(.648,.863,sin(24.*tile.x-.893*cos(tile.y*6.28)));
    c=mix(c,vec3(.129,.197,.256),.53*stripe*smoothstep(.198,.461,tile.x));
    c+=vec3(.96,.982,.966)*glint+.176*pow(abs(sin(tile.y*6.28)),3.);
  }
  c*=.713+.197*n.y+.721*sparkle(world);
  gl_FragColor=vec4(haze(c,world),1.);
}`;

function medusa(r) {
  const b = new Growth(r);
  for (let i = 0; i <= 13; i++)
    for (let j = 0; j <= 48; j++) {
      const a = (j / 48) * tau,
        t = i / 13,
        h = t * 1.739;
      const edge = Math.sin(h) * (0.31 - 0.011 * Math.cos(a * 16) * t * t);
      const y = 0.203 * Math.cos(h) + 0.016 * Math.sin(16 * a) * t ** 4;
      const n = b.vertex(radial(edge, y, a), tint([0.417, 0.737, 0.962], 0.718 + 0.314 * t), 0, j / 48, t);
      if (i && j) b.strip(n - 50, n - 49, n - 1, n);
    }
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32;
    const line = Array.from({ length: 6 }, (_, j) =>
      radial(0.301 - 0.0089 * j, -0.017 - j * (0.022 + 0.004 * r()), a + 0.019 * Math.sin(j + a))
    );
    b.stem(line, [0.004, 0.0038, 0.003, 0.0027, 0.002, 0.001], [0.727, 0.837, 0.95], 1, 3);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * tau;
    const curl = Array.from({ length: 16 }, (_, j) => {
      const h = (j / 15) * 5.56 + 0.296;
      return radial(0.087 - 0.052 * Math.cos(h), 0.061 + 0.022 * Math.sin(h), a + 0.479 * Math.sin(h));
    });
    b.stem(
      curl,
      curl.map(() => 0.0138),
      [0.929, 0.759, 1.013],
      3,
      6
    );
    for (let j = 0; j <= 19; j++) {
      const t = j / 19,
        w = 0.041 * (1 - t * t);
      const p = radial(0.066 + 0.028 * Math.sin(14 * t + a), 0.044 - t * (0.274 + 0.018 * i), a + t * 1.116);
      for (const sign of [-1, 1]) {
        const edge = p.clone().add(radial(sign * w, 0.019 * Math.sin(27 * t + a) * sign, a + 9.653 * t));
        const n = b.vertex(edge, [0.784, 0.851, 1.148], 2, t, 0.5 + 0.5 * sign);
        if (sign === 1 && j) b.strip(n - 3, n - 2, n - 1, n);
      }
    }
  }
  return b.finish();
}

// The same bell and four folded oral arms become a lamp on the pillow.
export function jellyLamp(seconds) {
  return new T.Mesh(
    medusa(randomStream(928)),
    new T.ShaderMaterial({
      uniforms: { seconds },
      defines: { MEDUSA: 1, LAMP: 1 },
      transparent: true,
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: bell,
      depthWrite: false
    })
  );
}

function herring(r) {
  const b = new Growth(r);
  const gold = [0.936, 0.657, 0.224],
    charcoal = [0.025, 0.062, 0.059];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14,
      z = -0.289 + 0.516 * t,
      h = Math.pow(Math.sin(Math.PI * t ** 0.813), 0.6) * (0.92 - 0.051 * t) + 0.087 * t;
    for (let j = 0; j <= 9; j++) {
      const a = (j / 9) * tau,
        y = Math.cos(a);
      const skin = y > 0.32 ? [0.139, 0.469, 0.558] : [0.786, 0.865, 0.838];
      const n = b.vertex(point(0.052 * h * Math.sin(a), 0.103 * h * y, z), skin, 0, t, j / 9);
      if (i && j) b.strip(n - 11, n - 1, n - 10, n);
    }
  }
  for (const s of [-1, 1]) {
    b.blob(point(s * 0.034, 0.016, -0.204), point(0.011, 0.013, 0.012), charcoal, 1, 6, 3, 0.04);
    b.leaf(point(0, 0, 0.191), point(0, s * 0.119, 0.176), point(0, 0.026 * s, -0.053), gold, 1);
    b.leaf(point(s * 0.034, 0.012, -0.111), point(s * 0.06, -0.044, 0.117), point(0.014, 0.028, 0), gold, 1);
    b.leaf(
      point(0, 0.058 * s, -0.116),
      point(0, 0.154 * s, 0.174),
      point(0.002, 0.022 * s, 0.117),
      tint(gold, 0.84),
      1,
      false
    );
  }
  return b.finish();
}

export function shoals(root, u, compact) {
  const rand = randomStream(85221),
    matrix = new T.Object3D();
  const medusae = group(root),
    school = group(root);
  const jelly = new T.InstancedMesh(
    medusa(rand),
    new T.ShaderMaterial({
      uniforms: u,
      defines: { MEDUSA: 1 },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: seaLight + bell
    }),
    compact ? 12 : 23
  );
  for (let i = 0; i < jelly.count; i++) {
    if (i === 0) matrix.position.set(0, 0, 0);
    else
      matrix.position.set(
        7 * (rand() - 0.5),
        3.7 * (rand() - 0.5),
        1.2 + (i / jelly.count) * 5.84 + rand() * 0.194
      );
    matrix.scale.setScalar(i ? 0.56 + 0.867 * rand() : 1.53);
    matrix.rotation.set((rand() - 0.5) * 0.81, rand() * tau, (rand() - 0.5) * 0.817);
    matrix.updateMatrix();
    jelly.setMatrixAt(jelly.count - 1 - i, matrix.matrix);
  }
  medusae.add(jelly);
  const fish = new T.InstancedMesh(
    herring(rand),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: vertex,
      fragmentShader: scale
    }),
    compact ? 94 : 184
  );
  for (let i = 0; i < fish.count; i++) {
    const a = rand() * tau,
      radius = Math.sqrt(rand()) * 2.782,
      t = rand() - 0.5;
    matrix.position.set(
      radius * Math.cos(a) + Math.sin(7.46 * t),
      0.614 * radius * Math.sin(a) + 0.463 * Math.cos(t * 7.84),
      t * 11.796
    );
    matrix.rotation.set(
      0.174 * (rand() - 0.5),
      0.05 + 0.31 * Math.cos(t * 6.06) + 0.376 * (rand() - 0.5),
      0.151 * (rand() - 0.5)
    );
    matrix.scale.setScalar(0.54 + 0.512 * rand());
    matrix.updateMatrix();
    fish.setMatrixAt(i, matrix.matrix);
  }
  school.add(fish);
  const fry = new T.InstancedMesh(fish.geometry, fish.material, compact ? 27 : 51);
  root.add(fry);
  for (let i = 0; i < fry.count; i++) {
    fish.getMatrixAt(i, matrix.matrix);
    matrix.matrix.decompose(matrix.position, matrix.quaternion, matrix.scale);
    matrix.position.multiplyScalar(0.651);
    matrix.scale.multiplyScalar(0.714);
    matrix.updateMatrix();
    fry.setMatrixAt(i, matrix.matrix);
  }
  // Sunlit particles drift through a small volume around the eye. Fade the boundary before it wraps.
  const particles = new T.BufferGeometry(),
    grains = [];
  for (let i = 0; i < (compact ? 890 : 1620); i++) grains.push(rand(), rand(), rand());
  particles.setAttribute('position', new T.Float32BufferAttribute(grains, 3));
  const flecks = new T.Points(
    particles,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float seconds;
      varying float glint;
      void main(){
        float phase=position.x*832.19+position.z*57.;
        vec3 p=position*27.+vec3(.39*sin(phase+seconds*.182),.094*seconds,.27*cos(phase+seconds*.179));
        vec3 q=mod(p-cameraPosition+13.5,27.)-13.5;
        float d=length(q);
        vec4 v=viewMatrix*vec4(q+cameraPosition,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((8.+6.*position.y)/max(1.,-v.z),1.,6.);
        glint=.239*(.68+.32*cos(phase+seconds*1.12))*smoothstep(.831,2.1,d)*(1.-smoothstep(8.,13.4,d));
      }`,
      fragmentShader: `
      varying float glint;
      void main(){
        float shade=1.-smoothstep(.0,.49,distance(gl_PointCoord,vec2(.5)));
        gl_FragColor=vec4(.703,.946,.991,shade*glint);
      }`
    })
  );
  flecks.frustumCulled = false;
  root.add(flecks);
  return {
    medusae,
    school,
    update(t) {
      medusae.position.set(
        -20 + 2.18 * Math.sin(t * 0.06),
        -7.11 + 0.49 * Math.sin(0.109 * t),
        39 + 2.183 * Math.cos(0.067 * t)
      );
      medusae.rotation.y = 0.067 * Math.sin(t * 0.042);
      const b = (t - 15) * 0.102;
      fry.position.set(
        -65.53 - 7.82 * Math.sin(b),
        -7.67 + 0.421 * Math.cos(0.183 * t),
        17.21 + 5.88 * Math.cos(b)
      );
      fry.rotation.set(
        0.028 * Math.cos(t * 0.17),
        Math.atan2(7.82 * Math.cos(b), 5.88 * Math.sin(b)),
        0.048 * Math.sin(t * 0.214),
        'YXZ'
      );
      const a = (t - 64) * 0.067;
      school.position.set(
        15 + 13 * Math.sin(a),
        -9.17 + 0.695 * Math.sin(0.148 * t),
        -31 - 9.18 * Math.cos(a)
      );
      school.rotation.set(
        0.087 * Math.cos(0.148 * t),
        Math.atan2(-13 * Math.cos(a), -9.18 * Math.sin(a)),
        0.067 * Math.cos(0.219 * t),
        'YXZ'
      );
    }
  };
}
