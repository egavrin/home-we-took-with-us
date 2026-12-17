import * as T from '../../vendor/three.module.min.js';
import { smooth, ramp, randomStream } from '../routes.js';
import { DAY } from './map.js';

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
  return (t, fall) => {
    strength.value =
      fall ?? (polar ? 0.79 * (1 - smooth(54, 91, t)) : smooth(79, 106, t) * (1 - smooth(140, 159, t)));
    points.visible = strength.value > 0.001;
  };
}

export function weather(scene, u, compact, seed, route, map) {
  const { id, endless } = route;
  const snowy = endless || id === 'depot' || route.subject === 'train';
  const flakes = snowy && flurries(scene, u, compact, id === 'aurora');
  const drops = (endless || id === 'rain' || id === 'paint' || id === 'brook') && drizzle(u, compact);
  if (drops) scene.add(drops);
  const offset = (seed / 4294967296) * Math.PI * 2;
  const season = u.season.value;
  if (id === 'depot') season.set(0, 0, 1, 0);
  if (id === 'apples') season.set(0, 1, 0, 0);
  if (id === 'paint') season.set(0, 0, 0, 1);
  return (t) => {
    u.windTime.value = t;
    if (id === 'depot') {
      flakes(t, 0.79 - 0.465 * smooth(95, 161, t));
      u.haze.value = 0.22 + 0.201 * Math.sin(0.023 * t);
      return;
    }
    if (id === 'apples') {
      u.haze.value = 0.59 - 0.461 * smooth(11, 54, t);
      return;
    }
    if (id === 'rain' || id === 'paint' || id === 'brook') {
      u.rain.value = 0.94 * (1 - smooth(18, 53, t));
      u.overcast.value =
        id === 'rain'
          ? 0.88 - 0.466 * smooth(33, 43, t) - 0.414 * smooth(43, 89, t)
          : 0.88 * (1 - smooth(22, 89, t));
      u.wet.value = 1 - 0.26 * smooth(72, 152, t);
      u.haze.value = 0.22 + 0.56 * smooth(22, 45, t) * (1 - smooth(57, 91, t));
      drops.visible = u.rain.value > 0.001;
      return;
    }
    if (!endless) {
      if (flakes) flakes(t);
      return;
    }
    // A season lasts a whole visit. Blend the next one in at dawn. The mill
    // shaft uses integrated wind so stopping the breeze cannot rewind it.
    const hour = t - DAY * Math.floor(t / DAY),
      day = map.day(t) % 4;
    const change = smooth(DAY - 83, DAY - 3, hour);
    season.set(0, 0, 0, 0);
    season.setComponent(day, 1 - change);
    season.setComponent((day + 1) % 4, change);
    const { still, herd, fog } = map.sightings(t);
    const startCalm = still ? 216 : 169 + 13 * Math.cos(map.day(t) * 1.871 + offset);
    const wind = hour - startCalm;
    const lull = smooth(0, 24, wind) - smooth(67, 91, wind);
    u.breeze.value = 1 - lull;
    u.windTime.value = t - (67 * Math.floor(t / DAY) + 24 * (ramp(wind / 24) - ramp((wind - 67) / 24)));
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
    const chill = season.z + season.y * smooth(344, 405, hour) * (1 - smooth(414, 480, hour));
    u.rain.value = shower * fall * (1 - chill);
    flakes(
      t,
      chill * (0.128 + 0.768 * fall + 0.144 * bank) +
        0.443 * season.y * smooth(345, 365, hour) * (1 - smooth(381, 401, hour))
    );
    u.haze.value = 0.47 * bank + (0.51 + 0.49 * r()) * clearing;
    u.haze.value +=
      season.y * (0.14 + 0.321 * (1 - smooth(0, 76, hour) + smooth(422, 480, hour))) + 0.12 * season.w;
    u.wet.value = (1 - chill) * shower * smooth(25, 52, x) * (1 - smooth(length, length + 63, x));
    const millRain = season.x * (smooth(125, 149, hour) - smooth(158, 183, hour));
    const showers = season.w * (smooth(257, 297, hour) - smooth(312, 325, hour)) + 0.66 * millRain;
    u.wet.value = Math.max(
      u.wet.value,
      millRain,
      season.x * (smooth(149, 173, hour) - smooth(196, 240, hour))
    );
    u.rain.value = Math.max(u.rain.value, 0.745 * showers);
    u.overcast.value = Math.max(u.overcast.value, 0.842 * showers);
    u.wet.value = Math.max(
      u.wet.value,
      season.w * (0.78 - 0.57 * (smooth(64, 196, hour) - smooth(263, 311, hour)))
    );
    if (herd)
      u.haze.value = Math.max(u.haze.value, 0.768 * (smooth(395, 422, hour) - smooth(437, 463, hour)));
    if (fog) u.haze.value = Math.max(u.haze.value, 0.949 * (smooth(235, 258, hour) - smooth(287, 342, hour)));
    u.mirrorNight.value = still ? lull : 0;
    u.rain.value *= 1 - u.mirrorNight.value;
    u.overcast.value *= 1 - u.mirrorNight.value;
    u.haze.value *= 1 - u.mirrorNight.value;
    drops.visible = u.rain.value > 0.001;
  };
}
