import * as T from '../../vendor/three.module.min.js';
import { randomStream } from '../routes.js';
import { camperShadow, shadowCoordinates } from './light.js';

// Sum travelling gravity waves on a periodic patch. A seeded spectrum and the
// audio time give the same water on a seek, a camera dissolve or a resumed trip.
export function windSea(seed, compact) {
  const size = compact ? 64 : 128,
    count = size * size,
    mask = size - 1;
  const r = randomStream(seed + 1718);
  const sine = new Float32Array(size),
    cosine = new Float32Array(size);
  const real = new Float32Array(count),
    imag = new Float32Array(count);
  const phase = new Float32Array(count),
    omega = new Float32Array(count),
    amplitude = new Float32Array(count);
  const reversed = new Uint16Array(size);
  const tau = Math.PI * 2;
  for (let i = 0; i < size; i++) {
    sine[i] = Math.sin((tau * i) / size);
    cosine[i] = Math.cos((tau * i) / size);
    for (let n = size, k = i; n > 1; n >>= 1, k >>= 1) reversed[i] = 2 * reversed[i] + (k & 1);
  }
  let variance = 0;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i < size / 2 ? i : i - size) * tau) / 24;
      const z = ((j < size / 2 ? j : j - size) * tau) / 24;
      const k = Math.hypot(x, z);
      if (k === 0) continue;
      const index = reversed[i] + size * reversed[j];
      const alignment = (0.581 * x + 0.814 * z) / k;
      // A sheltered reach with a short fetch. Suppress the very longest crests.
      const energy =
        (Math.exp(-1.85 / (k * k) - 0.003 * k * k) *
          (0.14 + 0.86 * alignment * alignment) *
          (alignment < 0 ? 0.21 : 1)) /
        k ** 4;
      amplitude[index] = Math.sqrt(-energy * Math.log(1 - r()));
      variance += 0.5 * amplitude[index] ** 2;
      omega[index] = Math.sqrt(9.81 * k);
      phase[index] = tau * r();
    }
  // Input is already in bit-reversed order along both axes.
  function transform(stride, step) {
    for (let span = 1; span < size; span *= 2) {
      const offset = span * stride;
      for (let j = 0; j < span; j++) {
        const angle = (j * size) / (span * 2),
          c = cosine[angle],
          s = sine[angle];
        for (let row = 0; row < size; row++)
          for (let i = j; i < size; i += 2 * span) {
            const a = row * step + i * stride,
              b = a + offset;
            const x = c * real[b] - s * imag[b],
              y = c * imag[b] + s * real[b];
            real[b] = real[a] - x;
            imag[b] = imag[a] - y;
            real[a] += x;
            imag[a] += y;
          }
      }
    }
  }
  const bytes = new Uint8ClampedArray(4 * count);
  const texture = new T.DataTexture(new Uint8Array(bytes.buffer), size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  const norm = 1 / Math.sqrt(variance),
    slope = (norm * size) / 48;
  let previous = -1,
    wind = 1;
  function update(time, breeze) {
    wind = breeze;
    if (previous === time) return;
    previous = time;
    for (let i = 0; i < count; i++) {
      const a = phase[i] - time * omega[i];
      real[i] = amplitude[i] * Math.cos(a);
      imag[i] = amplitude[i] * Math.sin(a);
    }
    transform(1, size);
    transform(size, 1);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const k = j * size + i;
        const left = real[size * j + ((i - 1) & mask)],
          right = real[size * j + ((i + 1) & mask)];
        const near = real[size * ((j - 1) & mask) + i],
          far = real[size * ((j + 1) & mask) + i];
        bytes[4 * k] = 127.5 + norm * 31 * real[k];
        bytes[4 * k + 1] = 127.5 + slope * 24 * (right - left);
        bytes[4 * k + 2] = 127.5 + slope * 24 * (far - near);
        bytes[4 * k + 3] = 127.5 + slope * 43 * (4 * real[k] - left - right - near - far);
      }
    texture.needsUpdate = true;
  }
  // Sample the displaced surface at the bow, beam and stern. Average the
  // footprint so the launch rides the long waves and ignores short chop.
  function height(x, z) {
    const u = (x * size) / 24 - 0.5,
      v = (z * size) / 24 - 0.5;
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j;
    const left = i & mask,
      right = (i + 1) & mask,
      lo = (j & mask) * size,
      hi = ((j + 1) & mask) * size;
    const h =
      (1 - b) * ((1 - a) * real[lo + left] + a * real[lo + right]) +
      b * ((1 - a) * real[hi + left] + a * real[hi + right]);
    return wind * (h * norm * 0.0332 + 0.014 * Math.sin(0.581 * x + 0.914 * z - previous * 2.9));
  }
  function floatHull(vehicle, yaw, dusk) {
    const { x, z } = vehicle.position;
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    let lift = 0,
      pitch = 0,
      roll = 0;
    for (let i = -3; i <= 3; i++)
      for (let j = -1; j <= 1; j++) {
        const along = i * 0.834,
          side = j * 1.03;
        const h = height(x + side * c - along * s, z + along * c + side * s);
        lift += h;
        pitch += h * along;
        roll += h * side;
      }
    const calm = 1 - 0.49 * T.MathUtils.smoothstep(dusk, 0.63, 1);
    vehicle.position.y += (calm * lift) / 21;
    vehicle.rotation.x -= 0.0048 * pitch * calm;
    vehicle.rotation.z += 0.025 * roll * calm;
  }
  function floatPontoons(vehicle, yaw, dusk, wet, speed) {
    const { x, z } = vehicle.position;
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    let lift = 0,
      pitch = 0,
      roll = 0;
    for (const side of [-1.164, 1.164]) {
      for (const along of [-2.32, -0.73, 0.86]) {
        const h = height(x + side * c - along * s, z + along * c + side * s);
        lift += h;
        roll += h * side;
        pitch += h * (along + 0.73);
      }
    }
    const calm = 1 - 0.49 * T.MathUtils.smoothstep(dusk, 0.63, 1);
    const response = calm * wet * (1 - 0.59 * speed);
    vehicle.position.y += (response * lift) / 6 + 0.098 * speed * wet;
    vehicle.rotation.x += 0.037 * speed * wet - 0.042 * pitch * response;
    vehicle.rotation.z += 0.048 * roll * response;
  }
  return { texture, update, floatHull, floatPontoons, height };
}

// Extra border lets small waves refract the edges of the reflected image.
// Clip the mirror to the surface so the underside of the hull cannot reflect.
const waterPlane = new T.Plane(),
  corner = new T.Vector4(),
  clip = new T.Vector4();
export function clipMirror(eye, level) {
  eye.updateMatrixWorld();
  waterPlane.setComponents(0, 1, 0, -level).applyMatrix4(eye.matrixWorldInverse);
  clip.set(...waterPlane.normal, waterPlane.constant);
  const p = eye.projectionMatrix.elements;
  p[0] *= 0.915;
  p[5] *= 0.915;
  corner.set(Math.sign(clip.x) / p[0], Math.sign(clip.y) / p[5], -1, (1 + p[10]) / p[14]);
  const d = clip.dot(corner);
  if (d > 0.0001) {
    clip.multiplyScalar(2 / d);
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1;
    p[14] = clip.w;
  }
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
}

// The dry bank and the submerged gravel meet at the same world coordinates.
export const shingleBed = /* glsl */ `
uniform sampler2D shingle;
vec3 gravelLight(vec2 point,vec3 sun){
  vec2 texel=mat2(.406,.078,-.078,.406)*point;
  texel+=.126*sin(point.yx*vec2(.339,.549));
  vec3 stone=texture2D(shingle,texel).rgb;
  vec2 relief=stone.gb*2.-1.;
  vec3 bevel=normalize(vec3(relief.x,.997,-relief.y));
  float split=smoothstep(.22,.62,stone.r);
  vec3 mineral=mix(vec3(.705,.76,.764),vec3(1.05,.966,.823),split);
  return mineral*stone.r*(.815+.599*dot(bevel,sun));
}
`;

const seaCommon = /* glsl */ `
uniform sampler2D swell,bottomChart;
uniform float seconds,warmth,speed,propWash;
uniform vec4 floatWake;
uniform vec3 launch;
uniform vec2 beam;
varying vec3 world;
varying vec4 clip;
uniform vec3 plane;
uniform vec2 heading;
uniform float thrust, night, curve, overcast, rain, haze, breeze, mirrorNight;
uniform vec4 surfacing,calf;
uniform vec2 whaleHeading;
vec4 chart(vec2 p){
  return textureLod(bottomChart,p/860.+.5,0.).bgra;
}
// Bend the trailing wash with the launch on a turn.
vec2 wash(vec2 p){
  vec2 rel=p-launch.xz;
  float along=dot(rel,vec2(-beam.y,beam.x));
  vec2 boat=vec2(dot(rel,beam),along);
  return vec2(boat.x+.5*curve*pow(clamp(along,0.,28.),2.),boat.y);
}
float floatTrail(float s){
  float a=mix(thrust,floatWake.y,smoothstep(1.2,6.6,s));
  a=mix(a,floatWake.z,smoothstep(6.6,15.2,s));
  return mix(a,floatWake.w,smoothstep(15.2,26.,s))*(1.-smoothstep(8.,28.,s));
}
float hull(float s){
 return 1.41*(1.-exp(-.908*max(0.,s+.06)))*(1.-.276*smoothstep(5.2,7.37,s));
}
`;
export const lakeVertex =
  seaCommon +
  /* glsl */ `
void main(){
  // Concentrate vertices near the launch, then extend the grid to the horizon.
  vec2 a=position.xy*vec2(1.,-1.),b=a*a;
  vec2 p=clamp(cameraPosition.xz,vec2(-260.),vec2(260.))+a*(39.+b*138.+b*b*b*426.);
  vec4 bed=chart(p);
  float nearWater=smoothstep(.03,.46,bed.r-.45);
  float dist=length(p-cameraPosition.xz);
  float heave=textureLod(swell,p/24.,smoothstep(17.,139.,dist)*3.).r-.5;
  float y=(.273*heave+.014*sin(dot(p,vec2(.581,.914))-seconds*2.9))*nearWater*breeze;
  vec2 boat=wash(p);
  float s=boat.y+3.606;
  float x=abs(boat.x);
  float kelvin=x-hull(s)-.191*max(0.,s-1.42);
  float bow=exp(-abs(kelvin*2.4))+.45*sin(5.31*kelvin)*exp(-abs(kelvin*.85));
  float washEnergy=mix(speed,propWash,smoothstep(4.,14.,s));
  y+=.145*bow*washEnergy*smoothstep(-.4,.72,s)*(1.-smoothstep(1.4,16.,s));
  vec2 rel=p-plane.xz;
  float aft=dot(rel,vec2(-heading.y,heading.x))+3.21;
  if(aft>0.&&aft<28.&&abs(dot(rel,heading))<9.){
    float outboard=abs(dot(rel,heading))-1.164;
    float shoulder=abs(outboard)-.236-.133*max(0.,aft-2.86);
    float bowRise=exp(-abs(shoulder)*4.81)-.46*exp(-abs(outboard)*5.325);
    y+=.112*bowRise*floatTrail(aft)*smoothstep(0.,1.43,aft);
  }
  y*=mix(1.,.51,smoothstep(.63,1.,warmth));
  world=vec3(p.x,y,p.y);
  clip=projectionMatrix*viewMatrix*vec4(world,1.);
  gl_Position=clip;
}`;
export const lakeShader =
  seaCommon +
  shingleBed +
  shadowCoordinates +
  camperShadow +
  /* glsl */ `
uniform sampler2D reflected,noise;
uniform vec3 sunDir,mist;
uniform vec4 swimmers[3], swans[4], tender;
uniform sampler2D submerged;
uniform bool podVisible;

// Widen a glint below the sampling footprint so it fades gently at a distance.
float lightPath(vec3 source,vec3 ray,vec3 N,float rough) {
  vec3 halfWay=normalize(source-ray);
  float tilt=max(0.,1.-dot(halfWay,N));
  return pow(rough/(rough+tilt),2.);
}
void main(){
  vec2 p=world.xz;
  vec3 ray=world-cameraPosition;
  float dist=length(ray);ray/=dist;
  float angle=max(.0,-ray.y);
  vec4 depth=chart(p);
  // The blue channel resolves the first four metres and alpha holds the deeper survey.
  float shore=max(0.,(depth.r-.49)*8.+world.y);
  float column=mix(shore,24.*depth.a+world.y,smoothstep(3.2,4.01,shore));
  vec2 current=vec2(.014,.019)*seconds;
  // Independent scales for the open reach, wind ripples and capillary detail.
  vec4 low=texture2D(swell,p/24.)-.5;
  vec4 mid=texture2D(swell,mat2(.91,.42,-.42,.91)*p*.174+.18*current)-.5;
  vec4 small=texture2D(swell,mat2(.84,-.54,.54,.84)*p*.619-.44*current)-.5;
  // Rotate the gradients back to the lake axes after sampling each octave.
  vec2 slope=.181*low.gb+.113*mat2(.91,-.42,.42,.91)*mid.gb+
             .057*mat2(.84,.54,-.54,.84)*small.gb;
  float ripple=dot(low.gb,vec2(.7,.44))+dot(mid.gb,vec2(.21,.56));
  float froth=0.,washlight=0.,contact=0.,plume=0.;
  float activity=0.;
  vec2 swash=vec2(0.);
  vec3 tint;
  vec3 swellNoise=texture2D(noise,p*vec2(.15,.193)+current*.43).rgb;
  float v=swellNoise.g-.5;
  slope*=1.24-.49*smoothstep(.65,1.,warmth);
  vec2 q=wash(p);
  float s=q.y+3.6;
  if(s>-.68&&s<40.&&abs(q.x)<15.){
    // A bow wave, divergent crests and a turbulent propeller race. Each
    // spreads with distance. Cells of aerated water drift in world space.
    vec3 cells=texture2D(noise,p*vec2(.82,.769)-current*.716,-.41).rgb;
    float edge=.63*v+.19*low.r+.25*mid.r+.23*(cells.r-.5);
    float side=abs(q.x), spreadOut=smoothstep(3.,22.,s);
    float width=.11+.048*max(s,0.);
    float trail=side-hull(min(4.,s))-.207*max(0.,s-1.53);
    // Slow, uneven eddies separate the two streaks into short rafts of bubbles.
    vec2 stream=vec2(q.x,s-.31*seconds);
    vec3 curl=texture2D(noise,stream*vec2(.169,.071)+.24*low.gb).rgb-.5;
    float wavering=trail+(.42+2.6*spreadOut)*edge+(.16+spreadOut*2.7)*curl.g;
    float shoulder=abs(wavering);
    float washEnergy=mix(speed,propWash,smoothstep(4.,14.,s));
    float fan=smoothstep(-.39,.676,s)*(1.-smoothstep(8.,34.,s))*washEnergy;
    float breaker=exp(-shoulder/width);
    float roll=exp(-.729*abs(trail))*sin((trail+edge*.653)*6.-.47*s)*fan;
    vec2 transverse=vec2(-beam.y,beam.x);
    float wave=sin(4.5*s+9.7*edge-.44*seconds-2.53*side);
    float diverge=exp(-abs(side-.343*s-.63+edge)/max(.21,width))*fan;
    float core=exp(-pow(abs(q.x+.34*edge+.137*sin(s*1.14))/(.268+.085*max(0.,s)),2.));
    float screw=smoothstep(6.52,8.35,s)*(1.-smoothstep(11.,33.,s))*core*propWash;
    float bow=side-hull(s);
    float join=exp(-abs(bow+.25*edge)/.163)*smoothstep(-.18,.371,s)*(1.-smoothstep(3.,7.57,s));
    contact=(1.-smoothstep(-.09,.29,bow+.184*ripple))*smoothstep(-.38,.47,s)*(1.-smoothstep(6.46,7.094,s));
    float body=(join+breaker*.64)*fan;
    float wavelets=smoothstep(.17,.79,.43+2.65*edge+.206*wave+1.316*(cells.g-.5));
    float lace=smoothstep(.12,.58,cells.b+edge-.007);
    float ribbon=smoothstep(-.191,.206,curl.r+.614*edge-.09*spreadOut);
    float crest=(.121+.88*wavelets)*(.32+.68*lace)*(.388+.82*ribbon);
    froth=(1.143*body+.572*screw+.347*diverge)*crest;
    activity=body+screw+diverge*.56;
    plume=(.32+.81*wavelets)*exp(-shoulder/(width*1.783))*(.468+2.56*max(.0,edge))*fan;
    plume=plume*(.37+.54*ribbon)+screw*(.24+.61*wavelets);
    washlight=(.18+.82*wavelets)*smoothstep(.41,.78,cells.b+.233*small.a);
    swash=beam*sign(q.x)*(.136*roll-.142*sign(wavering)*body)+
        transverse*(.022*wave*(fan*exp(-shoulder*.61)+screw)+.076*diverge);
    swash+=(cells.rg-.5)*(.192*activity);
  }
  vec2 delta=p-plane.xz;
  float trail=dot(delta,vec2(-heading.y,heading.x))+3.21;
  float lateral=dot(delta,heading);
  if(trail>-.37&&trail<28.&&abs(lateral)<9.){
    float edge=abs(lateral)-1.164;
    float body=smoothstep(-.37,.81,trail)*(1.-smoothstep(3.,4.975,trail));
    contact=max(contact,.88*floatWake.x*body*(1.-smoothstep(.17,.53,abs(edge))));
    float aft=max(0.,trail-2.86);
    float line=abs(edge)-.236-.133*aft;
    float water=floatTrail(trail)*smoothstep(0.,1.09,trail);
    float den=.106+.041*max(0.,trail);
    float fringe=exp(-abs(line+(.17+.08*aft)*v+.094*ripple)/den);
    float bubbles=exp(-abs(edge+.141*ripple)/den)*smoothstep(2.81,5.75,trail);
    float foam=water*(fringe+.49*bubbles)*(.27+.89*swellNoise.b+.26*mid.a);
    froth+=foam;
    activity+=foam;
    swash+=.147*water*heading*sign(lateral*edge)*(fringe+.301*sin(11.*line)*exp(-abs(line)*1.69));
  }
  vec2 skiff=p-tender.xy;
  if(dot(skiff,skiff)<95. && dot(tender.zw,tender.zw)>.001) {
    vec2 axis=normalize(tender.zw),side=vec2(-axis.y,axis.x);
    float aft=1.67-dot(skiff,axis);
    float lane=dot(skiff,side),turn=abs(lane)-.29-.205*aft;
    float wake=length(tender.zw)*smoothstep(0.,1.24,aft)*(1.-smoothstep(2.7,9.,aft));
    float line=wake*exp(-abs(turn+.12*ripple)*6.8);
    float lace=.16+.72*swellNoise.b+.26*mid.a;
    froth+=line*lace;
    activity+=line;
    swash+=.201*line*side*sign(lane)*sin(turn*18.);
  }
  if(length(p-swans[0].xy)<6.){
    for(int i=0;i<4;i++){
      vec2 d=p-swans[i].xy, axis=swans[i].zw, right=vec2(-axis.y,axis.x);
      float behind=-dot(axis,d), side=dot(right,d), size=i==0?1.:.44;
      float offset=abs(side)-.253*size-.22*behind;
      float wake=smoothstep(-.43*size,.0,behind)*(1.-smoothstep(.0,3.4*size,behind));
      swash+=right*sign(side)*.074*size*wake*sin(63.*offset)*exp(-9.*abs(offset));
      float body=length(vec2(side,behind*.48));
      contact=max(contact,.76*(1.-smoothstep(.102,.335,body/size)));
    }
  }
  // Alpine silt near the cascade, wind lanes, and green shoals along the island shelf.
  vec2 windLane=p*mat2(.82,-.572,.572,.82);
  vec3 lanes=texture2D(noise,windLane*vec2(.0064,.0141)-current*.048).rgb;
  float sand=1.-smoothstep(1.3,14.4,column+4.8*(lanes.g-.5));
  float wind=.18+.69*smoothstep(.251,.756,.573*lanes.r+.242*lanes.g+.185*swellNoise.g);
  float silt=1.-smoothstep(8.,83.,length((p-vec2(54.,-131.))*vec2(1.07,.77))+.19*(lanes.r-.5));
  vec3 deep=mix(vec3(.024,.163,.224),vec3(.049,.274,.305),wind+.12*silt);
  vec3 shelf=mix(vec3(.086,.286,.247),vec3(.167,.419,.361),wind);
  tint=mix(deep,shelf,.91*sand)+vec3(.022,.118,.139)*silt;
  tint*=1.+.242*(lanes.b-.5)+.086*(swellNoise.g-.5);
  tint*=1.-.255*warmth-.197*overcast;
  tint=mix(tint,tint*vec3(.43,.503,.657)+vec3(.012,.01,.031),night);
  float fetch=mix(.48,1.,smoothstep(.08,4.92,column))*(.648+.813*wind);
  slope*=breeze*fetch+.258*rain;
  if(rain>.001){
    // A short train of rings expands from each impact. Suppress subpixel rings.
    vec2 uv=p*1.63;
    vec3 drop=textureLod(noise,(floor(uv)+.5)*.0042,0.).rgb;
    float age=fract(seconds*1.51+37.26*drop.b);
    vec2 rippleAt=fract(uv)-.5-(drop.rg-.5)*.44;
    float offset=length(rippleAt)-age*.398;
    float wave=sin(93.*offset)*exp(-23.*abs(offset))*(1.-smoothstep(.59,.987,age))*smoothstep(.0,.19,age);
    slope+=rain*wave*.397*rippleAt*(1.-smoothstep(6.,25.,length(world-cameraPosition)));
  }
  slope+=breeze*vec2(.019,.013)*(texture2D(noise,breeze*.062+current*.116).rg-.5);
  vec2 tilt=slope+swash;
  vec2 facet=fwidth(tilt);
  float grain=clamp(length(facet)*5.2,0.,1.);
  vec3 N=normalize(vec3(-tilt.x,1.,-tilt.y));
  // Offset a live planar reflection by the difference in reflected ray
  // direction, in the mirrored camera frame. Damp it close to the hull.
  vec3 deflect=mat3(viewMatrix)*(reflect(ray,N)-vec3(ray.x,-ray.y,ray.z));
  vec2 st=(clip.xy/clip.w)*vec2(.5,-.5)*.915+.5;
  vec2 shift=deflect.xy*vec2(.192,.413)*(.49+.51*smoothstep(.02,.36,angle));
  shift*=1.-.52*contact;
  vec2 uv=clamp(st+shift,vec2(.001),vec2(.999));
  float blur=.11+smoothstep(.09,.76,angle)*.51+grain*.93+min(1.4,activity);
  vec3 sky=textureLod(reflected,uv,blur*(1.-mirrorNight)).rgb;
  float facing=clamp(-dot(N,ray),0.,1.);
  float fresnel=.0204+.9796*pow(1.-facing,5.);
  float view=mix(.179,.992,pow(fresnel,.518));
  view+=.438*(1.-view)*mirrorNight;
  // Trace the bent sightline into the terrain. One correction keeps the gravel
  // attached to the bank on oblique views, even as the ripples pass over it.
  vec3 belowRay=refract(ray,N,.7502);
  vec2 stepXZ=belowRay.xz/max(.49,-belowRay.y);
  float stepY=min(9.,column);
  vec4 hit=chart(p+stepXZ*stepY);
  float hitDepth=mix(max(0.,(hit.r-.49)*8.+world.y),hit.a*24.,smoothstep(.898,.984,hit.r));
  float pathDepth=stepY*stepY/max(.001,2.*stepY-hitDepth);
  pathDepth=clamp(pathDepth,.59*stepY,1.56*stepY);
  vec2 footprint=p+stepXZ*pathDepth;
  vec3 floorLight=refract(-sunDir,vec3(0.,1.,0.),.7502);
  vec3 stone=gravelLight(footprint,-floorLight);
  float canopy=treeShade(shadowCoordinatesFor(world),1.83);
  float shade=max(sunBlocked(world),max(canopy,.69*depth.b+.23*depth.g));
  float lit=(1.-night)*(1.-.93*overcast)*(1.-min(shade,.97));
  vec2 beamAt=footprint+floorLight.xz*pathDepth/floorLight.y;
  float focus=texture2D(swell,beamAt*.137+current*.04).a;
  float glimmer=smoothstep(.55,.853,focus+.307*mid.a);
  float index=mix(.37,1.,smoothstep(.037,.323,column));
  vec3 returnLight=stone*mix(vec3(.783,.893,.743),vec3(.53,.683,.767),1.-lit);
  returnLight*=.743+.308*lit+.495*glimmer*lit*index;
  returnLight*=mix(vec3(1.),vec3(.63,.491,.394),warmth);
  returnLight*=mix(vec3(1.),vec3(.34,.45,.661),night);
  // A red ray is lost earlier than a green ray on its trip to the bed and back.
  float travel=pathDepth*(1./max(.49,-belowRay.y)-1./floorLight.y);
  vec3 clear=exp(-travel*vec3(.252,.125,.11))*(1.-smoothstep(6.9,11.,column));
  vec3 transmission=mix(tint,returnLight,clear);
  transmission*=1.-.38*shade;
  float striae=.89+.154*(.5+.52*low.r+.29*mid.r+.17*small.r);
  vec3 water=mix(transmission*striae,sky,view);
  water*=1.-.56*contact;
  float spread=.00037+.00051*smoothstep(19.,142.,dist)+.00121*grain*grain;
  float sun=lightPath(sunDir,ray,N,spread)*smoothstep(-.025,.091,sunDir.y);
  float under=abs(mod(p.x+18.,18.)-9.);
  float sill=length(max(vec2(under-1.34,abs(p.y+124.)-2.27),0.));
  water*=1.-.44*(1.-smoothstep(.0,2.1,sill))*(1.-smoothstep(87.,148.,abs(p.x)));
  float rayLength=(-124.-p.y)/sunDir.z;
  vec2 projected=p+sunDir.xz*rayLength;
  float block=abs(mod(projected.x,18.)-9.);
  float soffit=7.21+8.41*sqrt(clamp(1.-(9.-block)*(9.-block)/57.76,0.,1.));
  float height=rayLength*sunDir.y;
  float bridge=smoothstep(soffit-.86,soffit+.91,height)*(1.-smoothstep(16.42,18.42,height));
  bridge*=smoothstep(0.,2.,rayLength)*(1.-smoothstep(121.,158.,abs(projected.x)));
  water*=1.-.219*bridge*(1.-night);
  float shadow=exp(-length((p-plane.xz+plane.y*sunDir.xz/sunDir.y)*vec2(.58,.226)));
  water*=1.-.464*shadow*(1.-smoothstep(.05,43.,plane.y));
  vec3 sunColour=mix(vec3(1.,.917,.793),vec3(1.,.624,.296),warmth);
  float halo=lightPath(sunDir,ray,N,.017);
  float visibility=lit*(1.-.876*bridge)*(1.-.95*shadow);
  water+=sunColour*visibility*(sun*2.287/(1.+grain)+.203*halo);
  // A low bow wave hugs each back. Behind the flukes, bubbles stretch into thin streaks.
  if(max(surfacing.z,calf.z)>.55){
    for(int i=0;i<2;i++){
      vec4 body=i==0?surfacing:calf;
      vec2 d=(p-body.xy)*(i==0?1.:1.91);
      float fore=dot(d,whaleHeading);
      float across=abs(dot(d,vec2(-whaleHeading.y,whaleHeading.x)));
      float level=smoothstep(.55,1.,body.z);
      float pulse=length(vec2(across,fore*.252))+.116*mid.a+.209*ripple;
      float ring=pulse-1.29+.17*v;
      float edge=exp(-abs(ring)*4.4);
      float foam=.25+.75*smoothstep(.312,.81,swellNoise.b+.455*small.a+.392*mid.a);
      float spray=sin(ring*16.-seconds*2.9+mid.r*4.);
      float trail=exp(-abs(across-.96-.185*fore+low.r*.43)*2.12)*smoothstep(1.4,6.8,fore)*(1.-smoothstep(6.7,14.7,fore));
      froth+=level*foam*(edge*(.44+.171*spray)+.176*trail);
      water+=level*.027*vec3(.72,1.,1.)*spray*exp(-abs(ring)*.656);
    }
  }
  if(podVisible){
    vec2 uv=clip.xy/clip.w*.5+.5+tilt*vec2(.013,.029);
    vec4 below=texture2D(submerged,uv);
    water=mix(water,below.rgb,(.795-.57*fresnel)*below.a);
  }
  vec3 moon=normalize(vec3(.455,.458,-.746));
  float path=lightPath(moon,ray,N,spread*.861);
  water+=vec3(1.,.864,.636)*(.94*path+.091*lightPath(moon,ray,N,.029))*smoothstep(.47,.944,warmth);
  float veil=1.-exp(-dist*(.000574+.00438*haze+.00116*overcast));
  water=mix(water,mist,.79*veil);
  float blue=smoothstep(.233,.702,warmth)*(1.-smoothstep(.871,1.,warmth));
  vec3 light=mix(vec3(.484,.793,.806),vec3(.025,.731,1.),blue);
  if(podVisible)for(int k=0;k<3;k++){
    vec4 swim=swimmers[k];
    if(swim.z>.001){
      vec2 delta=(p-swim.xy)/swim.w;
      vec2 frame=vec2(dot(delta,beam),dot(delta,vec2(-beam.y,beam.x)));
      float tail=max(.0,frame.y+1.);
      float d=abs(frame.x);
      float bow=length(frame*vec2(1.43,.347));
      float splash=abs(d-.394*sqrt(tail)-.083*ripple-.187*v);
      float trail=exp(-splash/(.094+tail*.061))*smoothstep(-1.43,-.637,frame.y)*(1.-smoothstep(.242,3.98,frame.y));
      water*=1.-swim.z*.43*(1.-smoothstep(.174,.781,bow));
      froth+=swim.z*trail*(.257+.663*smoothstep(.33,.681,swellNoise.r+.39*mid.a));
      plume+=swim.z*.64*trail;
    }
  }
  vec3 foamLight=mix(vec3(.526,.629,.703),mix(vec3(.971,.979,.963),vec3(.997,.853,.625),warmth),visibility);
  water=mix(water,foamLight,min(.835,froth*(1.145-.51*blue)));
  water+=light*(.216*froth+plume*(.115+.343*blue)+blue*activity*washlight*.369);
  float fringe=1.-smoothstep(.02,.171,shore+.17*ripple+.165*v);
  water+=foamLight*fringe*.389*smoothstep(.36,.743,swellNoise.b+.24*mid.a);
  gl_FragColor=vec4(water,1.);
}`;
