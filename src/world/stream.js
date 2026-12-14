import * as T from '../../vendor/three.module.min.js';
import { block, disk, group, surface } from '../camper/workshop.js';
import { atmosphere } from './light.js';

// The wheels stay on the same centreline and grade across the whole span.
export function crossing(g, m, r, route) {
  const at = route.creek,
    half = 8.95;
  const heading = Math.atan((route.path(at + half) - route.path(at - half)) / (2 * half));
  const slope = Math.atan(((route.road(at + half) - route.road(at - half)) / (2 * half)) * Math.cos(heading));
  const bridge = group(g, [route.path(at), route.road(at), -at], [0, -heading, 0]);
  const frame = group(bridge, null, [slope, 0, 0]);
  const span = (2 * half) / Math.cos(heading);
  const step = span / 76;
  for (let i = 0; i < 76; i++) {
    const z = (i + 0.5) * step - span / 2;
    block(frame, m.deck, [0, -0.093 + r() * 0.004, z], [6.58 + r() * 0.078, 0.184, step - 0.005]);
  }
  for (const x of [-3.02, -1.47, 0, 1.47, 3.02]) block(frame, m.dark, [x, -0.45, 0], [0.374, 0.539, span]);
  for (const side of [-1, 1]) {
    const x = 3.012 * side;
    block(frame, m.oak, [x, 0.098, 0], [0.291, 0.217, span]);
    for (const z of [-span * 0.383, span * 0.383]) {
      block(frame, m.stone, [0, -1.924, z], [6.87, 2.52, 1.06], 0.08, null, 1);
      block(frame, m.trimStone, [0, -0.69, z], [7.08, 0.32, 1.24], 0.035, null, 1);
    }
    for (let i = 0; i <= 10; i++) {
      const z = span * (i * 0.1 - 0.5);
      block(frame, m.silvery, [x, 0.397, z], [0.175, 1.24, 0.172], 0.009, null, 1);
      block(frame, m.iron, [x, 0.983, z], [0.203, 0.082, 0.201], 0.009, null, 1);
      for (const h of [0.46, 0.883])
        disk(frame, m.bronze, [x + side * 0.111, h, z], 0.041, 0.056, [0, 0, Math.PI / 2], 0.041, 8);
    }
    for (const y of [0.46, 0.883])
      block(frame, m.pine, [x - side * 0.11, y, 0], [0.123, y > 0.5 ? 0.14 : 0.093, span + 0.16], 0.015, null, 1);
  }
}

// Falling water follows a curved lip, drops onto a shelf and separates again over the lower rocks.
export function cascade(scene, route, uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 world;
      varying vec2 st;
      void main(){
        st=uv;
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:
      atmosphere +
      `
      uniform float seconds;
      varying vec2 st;
      varying vec3 world;
      void main(){
        float u=st.x;
        vec2 uv=vec2(u*.26,.087*st.y-.084*seconds);
        float jet=texture2D(noise,uv).g;
        float foam=texture2D(noise,uv*vec2(2.6,.79)+vec2(.123,.45)).r;
        float a=smoothstep(.04,.44,st.y)+.4*smoothstep(.68,.977,st.y);
        float thread=texture2D(noise,vec2(.48*u+world.z*.065,.04*st.y)).r;
        float spray=smoothstep(.58,.94,st.y);
        float edge=min(u,1.-u);
        if(edge<.189*jet || jet+.51*foam+.65*thread<.396+.206*a)discard;
        vec3 c=mix(vec3(.152,.346,.378),vec3(.93,.975,.982),clamp(jet*.836+foam*.43+thread*.558+.167*spray-.303,0.,1.));
        c*=.81+.16*canopy(world,1.97);
        gl_FragColor=vec4(medium(c,world),1.);
      }`
  });
  const x = route.path(route.creek),
    z = -route.creek;
  for (const [d, offset, h, w, drop, reach] of [
    [16.85, 0.94, 6.31, 1.93, 5.02, 2.97],
    [16.97, -0.19, 6.38, 1.644, 5.38, 2.42],
    [16.39, -1.613, 5.63, 1.22, 5.237, 2.62],
    [16.84, 2.143, 5.69, 0.776, 5.27, 2.41],
    [14.65, -0.784, 2.42, 2.22, 3.88, 2.43],
    [14.38, 1.144, 2.455, 2.791, 3.954, 2.168],
    [14.04, -2.36, 1.821, 1.046, 3.394, 2.067],
    [14.64, 2.419, 1.889, 1.152, 3.631, 1.831]
  ]) {
    const sheet = surface(scene, material, 28, 16, (u, v) => {
      const rag = 0.166 * Math.sin(20 * u + 0.77 * offset) + 0.147 * Math.cos(8.43 * u);
      return [
        x + d - v * (reach + rag),
        h - drop * v * v + 0.424 * rag + 0.14 * Math.sin(u * 11 + offset),
        z + offset + (u - 0.5) * w * (0.744 + 0.472 * v) + rag * 0.42
      ];
    });
    sheet.layers.enable(1);
  }
}

// Slow flurries in the opening stand of pines, then spray behind the four tires.
// Each flake belongs to a position on the road, independent of the selected camera.
export function thaw(scene, route, uniforms, r) {
  const count = 9200,
    drops = 224;
  const points = new Float32Array((count + drops) * 3);
  const seeds = new Float32Array((count + drops) * 2);
  for (let i = 0; i < count + drops; i++) {
    const s = r() * 170 - 36;
    points.set(
      i < count ? [route.path(s) + 37 * (r() - 0.5), r() * 14, -s] : [i % 2 ? 1 : -1, i % 4 < 2 ? 1 : -1, -500],
      3 * i
    );
    seeds.set([r(), r()], 2 * i);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(points, 3));
  geo.setAttribute('seed', new T.BufferAttribute(seeds, 2));
  const mist = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      transparent: true,
      vertexShader: `
      attribute vec2 seed;
      uniform vec3 vehicle;
      uniform vec2 course;
      uniform float seconds;
      varying float strength;
      void main(){
        vec3 p=position;
        float radius;
        if(p.z > -400.){
          float t=seconds*(.54+.43*seed.y);
          p.y=mod(p.y-t,14.);
          p.x+=.37*sin(1.27*t+seed.x*21.)+.068*seconds;
          p.z+=.32*cos(.91*t+seed.y*14.);
          float outOfCab=smoothstep(2.81,3.54,length(p-vehicle-vec3(0.,1.26,0.)));
          strength=outOfCab*.69*(1.-smoothstep(27.,94.,-p.z))*smoothstep(0.,1.63,p.y);
          radius=12.+23.*seed.x;
        }else{
          float age=fract(seconds*(3.+seed.y*1.14)+seed.x*29.);
          vec2 axle=course*p.x*(.946+age*(.13+.48*seed.x));
          vec2 dir=vec2(-course.y,course.x);
          vec2 q=axle+dir*(p.y*1.353+.044+age*(.43+.727*seed.y));
          p=vehicle+vec3(q.x,.055+age*(1.-age)*(.287+.67*seed.y),q.y);
          float wet=smoothstep(16.,62.,-p.z)*(1.-smoothstep(140.,189.,-p.z));
          strength=.34*wet*(1.-age)*(.44+.56*sin(age*3.14159265));
          radius=12.+24.*seed.x;
        }
        vec4 v=viewMatrix*vec4(p,1.);
        float d=length(v.xyz);
        strength*=smoothstep(1.8,4.7,d)*(1.-smoothstep(17.,31.,d));
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(radius/max(d,1.),1.,9.);
      }`,
      fragmentShader: `
      varying float strength;
      void main(){
        float disc=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.886,.952,1.,strength*(1.-smoothstep(.087,.494,disc)));
      }`
    })
  );
  mist.frustumCulled = false;
  scene.add(mist);
  return () => {
    mist.visible = uniforms.vehicle.value.z > -193;
  };
}
