import * as T from '../../vendor/three.module.min.js';
import { surface, V, TAU } from '../camper/workshop.js';
import { randomStream, smooth } from '../routes.js';
import { DAY } from './map.js';
import { rigPoint } from './fleet.js';

const { sin, cos } = Math;

function rainbow(scene, u) {
  const material = new T.ShaderMaterial({
    uniforms: { seconds: u.seconds, noise: u.noise, light: { value: 0 } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 arc; void main(){
      arc=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec2 arc;
    uniform sampler2D noise;
    uniform float seconds,light;
    void main(){
      vec2 uv=arc*vec2(1.33,.071)+vec2(.036,-.02)*seconds;
      vec3 n=texture2D(noise,uv).rgb;
      float v=arc.y+.034*(n.r-.36);
      vec3 spectrum=.51+.49*cos(5.58*v+vec3(1.398,3.519,4.981));
      float tint=smoothstep(.103,.331,v)*(1.-smoothstep(.793,.947,v));
      float haze=sin(arc.x*3.141593);
      gl_FragColor=vec4(.055+.699*spectrum,light*haze*tint*(.237+.613*n.g));
    }`
  });
  const arc = surface(scene, material, 64, 6, (s, t) => {
    const a = 3.092 * (s - 0.5),
      r = 8.74 + 1.974 * t;
    return [58.149 + r * sin(a), 0.45 + r * cos(a), -139.73 + 1.75 * sin(a), s, t];
  });
  arc.name = 'Glass in the spray';
  arc.layers.enable(1);
  return (value) => {
    material.uniforms.light.value = value;
    arc.visible = value > 0.0001;
  };
}

function cloud(scene, u, name, point, rx, ry, rz, fire, compact) {
  const r = randomStream(fire ? 1726 : 13224),
    positions = [];
  const count = fire ? (compact ? 246 : 488) : compact ? 64 : 109;
  for (let i = 0; i < count; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r());
    positions.push(rx * d * cos(a), ry * (0.072 + 0.96 * r() ** 1.7), rz * d * sin(a));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const mat = new T.ShaderMaterial({
    uniforms: {
      seconds: u.seconds,
      night: u.night,
      noise: u.noise,
      light: { value: 0 },
      pixels: { value: 720 }
    },
    transparent: true,
    depthWrite: false,
    blending: fire ? T.AdditiveBlending : T.NormalBlending,
    defines: { FIREFLY: fire ? 1 : 0 },
    vertexShader: `
      uniform float seconds,light,pixels;
      varying float strength,seed;
      void main(){
        float phase=position.x*11.+position.y*4.12+9.74*position.z;
        seed=fract(phase*.326);
        vec3 p=position;
        #if FIREFLY
          p+=vec3(.39*sin(phase+.532*seconds),.221*sin(.713*seconds+phase),.34*cos(phase-.612*seconds));
          float blink=cos((1.08+.539*seed)*seconds+phase);
          strength=light*(.27+.73*smoothstep(-.55,.986,blink))*smoothstep(.0,.68,light+.51*seed-.423);
          float extent=.057+.119*seed;
        #else
          p+=vec3(sin(phase+.072*seconds)*3.95,.36*sin(.087*seconds+phase),cos(phase-.123*seconds));
          float extent=5.81+seed*9.41;
          strength=light*(.137+.031*cos(.241*seconds+phase));
        #endif
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        float px=extent*pixels*projectionMatrix[1][1]/max(.28,-v.z);
        gl_PointSize=clamp(px,1.8,FIREFLY==1?33.:350.);
        strength*=smoothstep(.8,2.7,-v.z);
      }`,
    fragmentShader: `
      uniform float night,seconds;
      uniform sampler2D noise;
      varying float strength,seed;
      void main(){
        vec2 st=gl_PointCoord-.5;
        float d=length(st);
        #if FIREFLY
          float halo=.294*(1.-smoothstep(.042,.49,d));
          vec3 c=mix(vec3(.71,1.,.112),vec3(1.,.687,.046),seed);
          gl_FragColor=vec4(c,strength*(halo+1.621*exp(-155.*d*d)));
        #else
          st.y*=1.28;
          float cloud=texture2D(noise,(st+seed)*.643+vec2(.005,-.002)*seconds).g;
          float a=(1.-smoothstep(.02,.49,length(st)))*strength*(.518+.951*cloud);
          gl_FragColor=vec4(mix(vec3(.996,.875,.738),vec3(.406,.518,.628),night),a);
        #endif
      }`
  });
  const spread = new T.Points(geo, mat);
  spread.name = name;
  spread.position.copy(point);
  spread.layers.enable(1);
  spread.onBeforeRender = (renderer) => {
    mat.uniforms.pixels.value = renderer.domElement.height;
  };
  scene.add(spread);
  return (level) => {
    spread.visible = level > 0.001;
    mat.uniforms.light.value = level;
  };
}

function murmuration(scene, compact) {
  const r = randomStream(41410273);
  const count = compact ? 113 : 224;
  const geometry = new T.InstancedBufferGeometry();
  const shape = [
    -0.16, 0.062, 0, 0.232, 0.044, 0, 0.051, 0, 0.099, -0.149, 0.091, 0.114, -0.295, 0.116, 0.523, -0.074,
    0.145, 0.297, 0.073, 0.064, 0.071, 0.051, 0, -0.099, -0.149, 0.091, -0.114, -0.295, 0.116, -0.523, -0.074,
    0.145, -0.297, 0.073, 0.064, -0.071
  ];
  geometry.setAttribute('position', new T.Float32BufferAttribute(shape, 3));
  geometry.setIndex([
    0, 1, 2, 0, 2, 3, 3, 5, 4, 3, 6, 5, 2, 6, 3, 0, 7, 1, 0, 8, 7, 8, 9, 10, 8, 10, 11, 7, 8, 11
  ]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(56 * (r() - 0.5), 8 * (r() - 0.5), 13 * (r() - 0.5), r());
  geometry.setAttribute('band', new T.InstancedBufferAttribute(new Float32Array(group), 4));
  geometry.instanceCount = count;
  const material = new T.ShaderMaterial({
    uniforms: { age: { value: 0 } },
    side: T.DoubleSide,
    vertexShader: `attribute vec4 band;uniform float age;
      varying float sun;
      void main(){
        vec3 p=position;
        float angle=sin(age*(8.18+band.w*2.7)+band.w*46.+band.z)*.916;
        p.y+=angle*abs(position.z);
        p.z*=cos(angle);
        p*=1.32+band.w;
        float wave=.142*band.x+age*.751+band.z*.053;
        p+=band.xyz;
        p.y+=5.84*sin(wave)+.774*cos(age*.732+2.*band.w);
        p.z+=6.24*cos(wave*.591);
        sun=.05+smoothstep(.26,.65,angle);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `varying float sun;
      void main(){gl_FragColor=vec4(vec3(.073,.081,.114)+sun*vec3(.139,.086,.051),1.);}`
  });
  const birds = new T.Mesh(geometry, material);
  birds.name = 'Wave of starlings';
  birds.layers.enable(1);
  birds.frustumCulled = false;
  scene.add(birds);
  return {
    birds,
    move(hour, seen) {
      birds.visible = seen && hour > 103 && hour < 183;
      const age = hour - 141;
      birds.position.set(
        -82 + 5.681 * age,
        51.57 + 3.32 * sin(age * 0.192),
        -105.341 + 8.876 * sin(0.125 * age)
      );
      material.uniforms.age.value = age;
    }
  };
}

export function skywatch({ scene, events, map, crew, u, compact, port }) {
  const bow = rainbow(scene, u),
    wave = murmuration(scene, compact);
  const { forest } = port.places;
  const light = cloud(scene, u, 'Light of fireflies', forest.at, 12, 3, 11, true, compact);
  const cliff = V(-99, map.height(-99, 26) + 6.1, 26);
  const fog = cloud(scene, u, 'Mist by the beacon', cliff, 18, 14, 13, false, compact);
  const stag = events.tales.herds[0];
  const dawn = cloud(scene, u, 'Mists in the glade', stag.center, 11, 1.2, 12, false, compact);
  const { boat } = crew.subject;
  function update(time) {
    const t = time % DAY;
    const seen = map.sightings(time);
    const peak = (a, b, c, d) => smooth(a, b, t) - smooth(c, d, t);
    bow(seen.bow ? peak(442, 455, 465, 477) : 0);
    light(seen.fireflies ? peak(149, 198, 254, 293) : 0);
    dawn(seen.herd ? peak(399, 421, 433, 448) : 0);
    fog(seen.fog ? peak(244, 270, 279, 308) * 1.57 : 0);
    wave.move(t, seen.starlings);
  }
  function frame({ shot, at }, time, view) {
    const k = smooth(-1, 15, time - at);
    switch (shot) {
      case 'prism':
        return view(
          V(49.954 + 5.556 * k, 2.973 + 1.6 * k, -123.928 - 3.591 * k),
          V(58.17, 6.524 + 0.713 * k, -141.72),
          54.31
        );
      case 'morning': {
        const herd = stag.family[0].root.parent;
        return view(
          rigPoint(herd, 2 * k - 1, 1.437 - 0.294 * k, 7.526 - 0.641 * k),
          rigPoint(herd, -0.113, 0.984, 0),
          27.94
        );
      }
      case 'starlings': {
        const p = wave.birds.position;
        return view(
          p.clone().add(V(-13.182 + 8.46 * k, -36.446 + 5.52 * k, 65.57 + 8.293 * k)),
          p.clone().add(V(0, -5.18, 0)),
          33.49
        );
      }
      case 'sparkle': {
        const p = forest.at;
        return view(
          p.clone().add(V(5.013 - 2.17 * k, 1.036 + 0.41 * k, 6.29)),
          p.clone().add(V(-1.921, 0.852, -0.984)),
          36.821
        );
      }
      case 'mist':
        return view(
          V(-72.442 + 8.579 * k, 7.921 + 6.361 * k, 69.57 - 4.297 * k),
          cliff.clone().add(V(0, 6.51, 0)),
          28.97
        );
      case 'glass': {
        const p = boat.position;
        return view(
          p.clone().add(V(-1.245 - 1.469 * k, 8.483 - 1.548 * k, 15.679 - 1.64 * k)),
          p.clone().add(V(1.37, 0.083, 0)),
          35.697
        );
      }
      case 'flakes':
        return view(
          V(-219.242 + 1.182 * k, 14.693 - 0.751 * k, 35.163 + 3.49 * k),
          V(-224.317, 12.737, 46.122),
          39.47
        );
    }
  }
  return { update, frame };
}
