import * as T from '../../vendor/three.module.min.js';
import { assemble, group, surface, TAU } from '../camper/workshop.js';
import { randomStream } from '../routes.js';
import { air } from './land.js';
import { cascadeBed } from './map.js';

// Follow the three lips of the cut in the rock. Foam travels in the sloping sheets,
// then spreads out in rings where the last sheet enters the lake.
export function falls(scene, u) {
  const water = new T.ShaderMaterial({
    uniforms: u,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 world,norm;
      varying vec2 st;
      uniform float seconds;
      void main(){
        st=uv;
        world=position;
        norm=normal;
        float foam=sin(24.*uv.x-2.4*seconds)*sin(11.*uv.y-1.6*seconds);
        if(uv.y>=0.)world.z+=.049*foam;
        else world.y+=.028*foam;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader:
      air +
      `
      varying vec3 world,norm;
      varying vec2 st;
      void main(){
        float x=st.x,t=st.y;
        vec3 c;
        float alpha;
        if(t>=0.){
          float lane=texture2D(noise,vec2(.81*x,t*.116-.063*seconds)).g;
          float foam=texture2D(noise,vec2(1.184*x,.832*t-.238*seconds)).r;
          float streaks=texture2D(noise,vec2(3.147*x,t*1.52-.469*seconds)).g;
          float side=x+.356*(foam-.472)+.16*(lane-.55);
          float fan=smoothstep(.018,.343,side)*smoothstep(.018,.364,1.-side);
          float stream=smoothstep(.334,.674,lane*.289+foam*.444+streaks*.267);
          float froth=.18+.488*stream+.264*abs(norm.y)+.294*foam;
          c=mix(vec3(.247,.526,.591),vec3(.959,.983,.977),froth);
          c*=.81+.22*lane+.113*streaks;
          alpha=fan*min(.74,.069+.698*stream)*smoothstep(.021,.116,t);
        }else{
          float density=texture2D(noise,world.xz*.426+vec2(.027*seconds,-.061*seconds)).g;
          float ripple=sin(-t*36.6-2.89*seconds+7.82*density);
          c=vec3(.747,.899,.91)+.093*ripple;
          alpha=(.316+.29*ripple+.62*density)*(1.-smoothstep(.06,.983,-t));
        }
        c*=mix(vec3(1.),vec3(.864,.78,.847),warmth);
        gl_FragColor=vec4(airlight(c,world),alpha);
      }
    `
  });
  const falls = group(scene);
  for (let n = 0; n < 3; n++)
    surface(falls, water, 17, 89, (s, t) => {
      const [x, y, w] = cascadeBed(t);
      const pace = (t - 0.16) * Math.PI * 6;
      const spread = (s - 0.5) * w * (1.946 + 0.246 * Math.sin(t * 46.49));
      const scatter = n === 0 ? 0 : (n === 1 ? 1 : -1) * (0.443 + 0.957 * t) * Math.sin(16.1 * t + 0.74);
      const edge = (s - 0.5) ** 2;
      return [
        x + spread + scatter,
        y + 0.172 * Math.sin(16 * s + 19 * t) + 0.136 * n + 0.36 * edge,
        -171 + 30 * t - 0.56 * edge + n * 0.169 + 0.164 * Math.cos(pace),
        s,
        t
      ];
    });
  const [x] = cascadeBed(0.886);
  surface(falls, water, 62, 18, (s, t) => {
    const a = TAU * s;
    return [
      x + (4.63 + 0.59 * Math.sin(5 * a)) * t * Math.sin(a),
      0.077 - 0.023 * t,
      -144.35 + 5.88 * t * Math.cos(a),
      s,
      -t - 0.0001
    ];
  });
  assemble(falls, 'Three falls above the railway');
  for (const item of falls.children) item.layers.enable(1);
  const r = randomStream(377);
  const pos = [];
  for (const t of [0.331, 0.63, 0.905]) {
    const [x, y] = cascadeBed(t);
    for (let i = 0; i < 54; i++)
      pos.push(x + 4.57 * (r() - 0.5), y + 1.23 * r(), -171 + 30 * t + 0.782 + r() * 1.46);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const mist = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...u, height: { value: 600 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float seconds,height;
      varying float alpha;
      void main(){
        float f=fract(position.x*.853+position.z*7.32);
        float k=fract(f+.241*seconds);
        vec3 p=position+vec3((f-.5)*k*4.86,k*3.1,k*1.78);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(height*projectionMatrix[1][1]*(1.+k*1.5)/max(-v.z,1.),.6,107.);
        alpha=.043*sin(k*3.1415926);
      }`,
      fragmentShader: `
      varying float alpha;uniform float night;
      void main(){
        gl_FragColor=vec4(mix(vec3(.893,.942,.939),vec3(.409,.623,.911),night),alpha*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));
      }`
    })
  );
  mist.onBeforeRender = (renderer) => (mist.material.uniforms.height.value = renderer.domElement.height);
  scene.add(mist);
}
