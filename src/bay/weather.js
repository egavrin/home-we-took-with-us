import * as T from '../../vendor/three.module.min.js';
import { smooth, randomStream } from '../routes.js';

// Both cameras in a dissolve see the same falling drops. Tile a small volume
// around the observer, with transparent seams and a dry space inside the cabin.
function drizzle(u, compact) {
  const count = compact ? 1460 : 2880;
  const random = randomStream(390761);
  const samples = new Float32Array(6 * count);
  for (let i = 0; i < samples.length; i += 6) {
    samples[i] = samples[i + 3] = random();
    samples[i + 1] = samples[i + 4] = random();
    samples[i + 2] = samples[i + 5] = random();
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(samples, 3));
  const drops = new T.LineSegments(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: u,
      vertexShader: /* glsl */ `
      uniform float seconds,rain;
      varying float strength;
      void main() {
        vec3 bounds=vec3(36.,21.,36.);
        float f=fract(position.x*71.);
        vec3 wind=vec3(.692+.277*f,-5.9-2.1*f,-.394);
        vec3 p=(fract(position+(wind*seconds-cameraPosition)/bounds+.5)-.5)*bounds;
        float r=length(p);
        strength=.39*rain*(.56+.44*f)*smoothstep(3.,6.,r)*(1.-smoothstep(11.,17.9,r));
        strength*=1.-smoothstep(8.,10.4,abs(p.y));
        strength*=smoothstep(.0,.32,p.y+cameraPosition.y);
        p+=wind*(float(gl_VertexID%2)-.5)*(.022+.012*f);
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
      }`,
      fragmentShader: /* glsl */ `
      uniform float night;
      varying float strength;
      void main() {
        gl_FragColor=vec4(mix(vec3(.891,.938,.964),vec3(.593,.691,.863),night),strength);
      }`
    })
  );
  drops.frustumCulled = false;
  drops.renderOrder = 4;
  return drops;
}

// A short flurry on the two mountain journeys shares the world clock and
// settles before the cabin scene. Wrap in world space so it stays put on cuts.
function flurries(scene, u, compact, polar) {
  const count = compact ? 1620 : 3380;
  const random = randomStream(747030);
  const coords = Float32Array.from({ length: 3 * count }, () => random());
  const snow = new T.BufferGeometry();
  snow.setAttribute('position', new T.BufferAttribute(coords, 3));
  const strength = { value: 0 };
  const points = new T.Points(
    snow,
    new T.ShaderMaterial({
      uniforms: { seconds: u.seconds, strength, pixelHeight: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
      uniform float seconds,pixelHeight,strength;
      varying float opacity;
      void main(){
        float k=fract(position.x*112.59+position.z*31.12);
        vec3 pattern=position*48.+vec3(.348,-.63-.48*k,.128)*seconds;
        pattern.x+=.415*sin(seconds*.68+position.y*53.);
        pattern.z+=.35*cos(seconds*.42+position.x*11.);
        vec3 p=mod(pattern-cameraPosition+24.,48.)-24.;
        float d=length(p);
        opacity=strength*(1.-smoothstep(15.,23.9,d))*smoothstep(2.4,6.,d)*smoothstep(.0,.32,p.y+cameraPosition.y);
        vec3 v=mat3(viewMatrix)*p;
        gl_Position=projectionMatrix*vec4(v,1.);
        gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*(.012+.023*k)/max(.4,-v.z),1.,6.);
      }`,
      fragmentShader: /* glsl */ `
      varying float opacity;
      void main(){
        gl_FragColor=vec4(1.,.959,.936,opacity*.82*(1.-smoothstep(.07,.5,length(gl_PointCoord-.5))));
      }`
    })
  );
  points.frustumCulled = false;
  points.onBeforeRender = (renderer) => {
    points.material.uniforms.pixelHeight.value = renderer.domElement.height;
  };
  scene.add(points);
  return (t) => {
    strength.value = polar ? 0.79 * (1 - smooth(54, 91, t)) : smooth(79, 106, t) * (1 - smooth(140, 159, t));
    points.visible = strength.value > 0.001;
  };
}

export function weather(scene, u, compact, seed, route) {
  if (route.subject === 'train') return flurries(scene, u, compact, route.id === 'aurora');
  if (!route.endless) return null;
  const drops = drizzle(u, compact);
  scene.add(drops);
  const offset = (seed / 4294967296) * Math.PI * 2;
  return (t) => {
    // The front moves independently of the mail run. Pavement stays dark
    // and mist lifts off the water long after the last drops fall.
    const clock =
      t +
      15 * (Math.sin(t * 0.013 + offset) - Math.sin(offset)) +
      11 * (Math.cos(t * 0.0213 - offset) - Math.cos(offset));
    const i = Math.floor(clock / 236);
    const r = randomStream(seed ^ Math.imul(i + 1, 0x7f4a7c15));
    const start = 16 + 39 * r();
    const length = 59 + 50 * r();
    const x = clock - i * 236 - start;
    const bank = smooth(0, 32, x) * (1 - smooth(length - 10, length + 24, x));
    const shower = i && r() < 0.31 ? 0 : 0.72 + 0.28 * r();
    const fall = smooth(23, 43, x) * (1 - smooth(length - 21, length, x));
    const clearing = smooth(length - 26, length + 10, x) * (1 - smooth(length + 22, length + 67, x));
    u.overcast.value = bank * (0.72 + 0.27 * shower);
    u.rain.value = shower * fall;
    u.haze.value = 0.47 * bank + (0.51 + 0.49 * r()) * clearing;
    u.wet.value = shower * smooth(25, 52, x) * (1 - smooth(length, length + 63, x));
    drops.visible = u.rain.value > 0.001;
  };
}
