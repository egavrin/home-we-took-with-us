import * as T from '../../vendor/three.module.min.js';
import { grid, mountains } from '../world/terrain.js';
import { shingleBed } from '../world/waves.js';
import {
  groundVertex,
  shadowCoordinates,
  camperShadow,
  skyColour,
  skyVertex,
  bayAir
} from '../world/light.js';
import { smooth } from '../routes.js';
import { bearing, turnout, hourAngle } from './map.js';

export const air =
  /* glsl */ `
uniform vec3 sunDir, mist;
uniform float warmth,snow,wet;
uniform vec4 season,showLight;
vec3 amberPool(vec3 p){
  if(showLight.w<.001)return vec3(0.);
  vec3 d=showLight.xyz-p;
  float r=dot(d,d);
  return vec3(.939,.61,.215)*showLight.w*(.24*exp(-r*.319)+.419*exp(-1.672*r));
}
uniform sampler2D noise;
` + bayAir;

const heavens =
  skyColour +
  /* glsl */ `
uniform float night, aurora, overcast, haze, rainbow, mirrorNight;
uniform sampler2D noise;
varying vec3 direction;
vec3 ribbon(vec3 d,float k){
  float a=atan(d.x,-d.z);
  float speed=seconds*.036;
  float h=.338+.098*sin(3.*a+speed*.79+k)+.089*sin(6.*a-speed*.65+1.6*k);
  h+=.043*sin(11.*a+speed+k*.57)+.017*cos(19.*a-speed*.76);
  float u=a+.22*d.y+.074*sin(a*7.+speed*.78)+k;
  float fold=texture2D(noise,vec2(u*.31830989,speed*.031)).r;
  float t=d.y-h-.124*(fold-.5)-.128*k;
  float grain=texture2D(noise,vec2(u*4.29718346+speed*.038, .691+speed*.011)).g;
  float haze=smoothstep(-.037,.028,t)*exp(-6.2*max(0.,t));
  float flux=.57+.43*sin(3.*u-speed+.2*k);
  vec3 spectrum=mix(vec3(.026,.951,.544),vec3(.587,.236,.82),smoothstep(.0,.276,t));
  return spectrum*haze*(.31+.64*flux)*(.53+.81*grain)*(.43+.83*fold);
}
void main() {
  vec3 d=normalize(direction);
  vec3 sky=daylight(d);
  float y=max(.0,d.y);
  vec3 dark=mix(vec3(.318,.373,.555),vec3(.026,.055,.156),1.-exp(-5.3*y));
  vec2 dome=d.xz/(1.+y);
  vec2 st=dome*354.;
  vec3 h=fract(floor(st).xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  h=fract((h.xxy+h.yzz)*h.zyx);
  float pixel=min(.56,.47*length(fwidth(st)));
  float star=(1.-smoothstep(0.,.048+pixel,length(fract(st)-.16-h.xy*.68)));
  dark+=vec3(.989,.934,.79)*star*(.089/max(.087,pixel))*smoothstep(.04,.31,y)*smoothstep(.913,.978,h.z);
  if(mirrorNight>.01){
    // Larger points survive the downsampling of the mirrored sky.
    vec2 cell=dome*68.2;
    vec3 anchor=texture2D(noise,(floor(cell)+.5)/256.).rgb;
    float size=length(fract(cell)-.21-anchor.xy*.54);
    float pulse=smoothstep(.695,.879,anchor.z)*(1.-smoothstep(.021,.104,size));
    dark+=mirrorNight*vec3(2.237,1.756,1.484)*pulse*smoothstep(.071,.316,y);
  }
  dark+=vec3(.067,.093,.149)*texture2D(noise,dome*1.63).r;
  // The train, launch and hillside see the very same trail at the same instant.
  if(night>.08&&d.z<-.34){
    float age=mod(seconds-212.+2.5,38.)-2.5;
    float pass=floor((seconds-212.+2.5)/38.);
    if(abs(age)<2.5){
      vec2 course=normalize(vec2(.963,-.338+.094*sin(2.46*pass)));
      vec2 p=d.xy/(-d.z)-vec2(.231+.22*sin(pass*2.35),.756+.071*cos(pass*4.29));
      float x=dot(p,course)-.204*age;
      float y=abs(dot(p,vec2(-course.y,course.x)));
      float peak=exp(-174.*length(vec2(x,y)));
      float streak=exp(-453.*y+min(0.,8.371*x))*(1.-smoothstep(-.003,.009,x));
      float pulse=smoothstep(-2.31,-.88,age)*(1.-smoothstep(.41,2.1,age));
      dark+=vec3(1.,.844,.545)*pulse*(1.221*peak+.812*streak);
    }
  }
  vec3 moon=normalize(vec3(.455,.458,-.746));
  float disc=distance(d,moon);
  dark+=vec3(.208,.204,.156)*exp(-15.*disc);
  dark=mix(dark,vec3(.996,.96,.754),(1.-smoothstep(.016,.0178,disc))*smoothstep(.015,.017,length(d-normalize(moon+vec3(.012,.004,.0)))));
  sky=mix(sky,dark,night);
  if(aurora>.001)sky+=aurora*(ribbon(d,0.)+.64*ribbon(d,1.173))*smoothstep(.04,.19,y)*(1.-smoothstep(.72,.98,y));
  if(overcast+haze>.0001){
    vec2 uv=d.xz/(y+.154);
    vec2 drift=vec2(-.0038,.00194)*seconds;
    vec3 fold=texture2D(noise,uv*.094+drift).rgb;
    float shower=texture2D(noise,uv*.32+fold.rg*.094+drift*2.7).g;
    float deck=.645*fold.r+.261*shower+.094*fold.b;
    vec3 silver=mix(mist,vec3(.356,.434,.529),smoothstep(.0,.54,y))*(1.-.41*night);
    silver+=vec3(.364,.333,.303)*(deck-.438)*(1.-.53*night);
    float cover=overcast*(.613+.37*smoothstep(.23,.615,deck+.28*overcast));
    sky=mix(sky,silver,cover);
    sky=mix(sky,mist,.498*haze*exp(-9.8*y));
  }
  if(rainbow>.001){
    // Colour follows the angular radius in the sky and its water reflection.
    vec3 axis=normalize(vec3(.864,-.206,-.462));
    float a=acos(clamp(dot(axis,d),-.999,.999));
    float band=(a-.713)*33.;
    vec3 c=vec3(.997,.956,1.)*exp(-5.3*pow(abs(vec3(.64,.02,-.64)-band),vec3(2.)));
    float fade=smoothstep(.02,.128,y)*rainbow;
    sky+=fade*(vec3(.056,.05,.035)*(1.-smoothstep(.68,.76,a)) + .344*c*(1.-.52*sky));
    sky+=.027*fade*exp(-8.*abs(length(band)-1.04));
  }
  gl_FragColor=vec4(sky,1.);
}`;

export function makeSky(u, quad) {
  const mesh = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: skyVertex,
      fragmentShader: heavens,
      depthTest: false,
      depthWrite: false
    })
  );
  mesh.frustumCulled = false;
  mesh.layers.enable(1);
  return mesh;
}
const evening = {
  boat: [-2.662, 0.19],
  wings: [-1.385, 0.413],
  river: [-2.711, 0.243],
  rain: [-2.825, 0.162],
  apples: [1.893, 0.296],
  beacon: [1.716, 0.148],
  depot: [1.672, 0.185],
  cinema: [-1.738, 0.145],
  paint: [-1.992, 0.198],
  forest: [-1.135, 0.245],
  lake: [-1.55, 0.19],
  sunset: [1.71, 0.196]
};
export function daylight(u, story, t) {
  const cycle = hourAngle(t);
  const live = story === 'world';
  const morning = story === 'paint' ? smooth(159, 168, t) : 0;
  const dim = live ? 0.5 - 0.5 * Math.cos(cycle) : smooth(18, 158, t) * (1 - morning);
  const polar = story === 'aurora';
  const fireside = story === 'beacon' || story === 'depot' || story === 'cinema';
  const night = live
    ? Math.max(smooth(0.62, 0.992, dim), u.mirrorNight.value)
    : story === 'paint'
      ? 0.932 * smooth(142, 156, t) * (1 - morning)
      : fireside
        ? 0.137 + 0.855 * smooth(22, 112, t)
        : polar
          ? 0.18 + 0.82 * smooth(12, 82, t)
          : (evening[story] ? 0.112 : 0.33) * smooth(112, 162, t);
  const dusk = fireside
    ? 0.576 + 0.413 * smooth(4, 77, t)
    : polar
      ? 0.865
      : live
        ? smooth(0.07, 0.82, dim)
        : 0.074 + 0.82 * dim;
  const light = evening[story];
  // Long eastern shadows after dawn, a low western sun, then soft light from the moon.
  const a = live
    ? 0.46 + 1.62 * Math.sin(cycle) + 0.17 * Math.sin(t * 0.0047)
    : (light?.[0] ?? 1.04) - 0.32 * (1 - dusk);
  const elevation = light ? light[1] + 0.241 * (1 - dim) : 0.539 - 0.37 * dusk + 0.242 * night;
  u.sunDir.value.set(Math.sin(a), elevation, -Math.cos(a)).normalize();
  u.warmth.value = dusk;
  u.night.value = night;
  u.aurora.value = polar
    ? smooth(31, 83, t)
    : live
      ? smooth(0.45, 0.97, night) *
        (0.793 + 0.206 * Math.sin(t * 0.062)) *
        (0.197 + 0.803 * u.season.value.z) *
        (1 - u.mirrorNight.value)
      : 0;
  u.snow.value = polar ? 0.96 : story === 'train' ? 0.22 * smooth(102, 155, t) : 0.958 * u.season.value.z;
  u.mist.value.set(
    0.754 + 0.074 * dusk - 0.545 * night,
    0.792 - 0.124 * dusk - 0.317 * night,
    0.829 - 0.174 * dusk - 0.109 * night
  );
  u.mist.value.x -= 0.084 * u.overcast.value;
  u.mist.value.y += 0.041 * u.haze.value;
  u.mist.value.z += 0.053 * u.overcast.value;
}

// Terrain, living shoots and masonry share the same aerial perspective.
const soil =
  air +
  shadowCoordinates +
  camperShadow +
  shingleBed +
  /* glsl */ `
varying vec3 world,norm;
varying vec2 ds;
uniform sampler2D earth,ground,moss,pasture,gravel,outcrop,gneiss,contact,strata,shale;
#ifdef LAYBYS
varying float bypass;
#else
const float bypass=0.;
#endif
uniform vec4 headlight;
// Broad, soft pools on the road and track. The passing engine never lights the water below the bridge.
float lamp(vec2 point,float spacing){
  float lead=point.y;
  float width=.43+.19*max(0.,lead);
  float q=(abs(point.x)-spacing)/width;
  return smoothstep(-.3,2.1,lead)*(1.-smoothstep(3.,27.,lead))*exp(-q*q);
}
void main(){
  vec3 p=world;
  vec3 n=normalize(norm);
  vec2 st=p.xz;
  float dist=distance(cameraPosition,p);
  vec3 ray=normalize(p-cameraPosition);
  float dapple=texture2D(noise,st*.046).r;
  float wide=texture2D(noise,st*.0087).g;
  vec3 grain=texture2D(ground,st*.36).rgb;
  vec3 pebble=texture2D(gravel,st*.56+grain.r*.005).rgb;
  vec3 rock=texture2D(gneiss,st*.143+p.zy*.17).rgb;
  vec3 bed=texture2D(outcrop,st*.085+p.zy*.086).rgb;
  float facet=smoothstep(.51,.89,n.y+.31*(dapple-.45));
  float shoreline=1.-smoothstep(.03,1.43,p.y+.33*(pebble.r-.49));
  float cover=smoothstep(.228,.71,.68*wide+.32*dapple);
  vec3 lawn=texture2D(pasture,st*.052+st.yx*vec2(.039,-.039)).rgb;
  vec3 litter=texture2D(moss,st*.289).rgb;
  vec3 scrub=mix(litter*vec3(.729,.869,.702),lawn*vec3(1.03,1.01,.71),cover);
  scrub*=.73+.48*grain.g+.33*dapple;
  #ifndef DISTANT
    // Cross the aerial survey with close grass and loam on the last few metres of verge.
    if(dist<33.){
      vec2 edgeUV=st*mat2(.467,.173,-.173,.467)+grain.rg*.011;
      vec3 fine=texture2D(moss,edgeUV).rgb;
      float slash=texture2D(noise,edgeUV*.319).r;
      float close=1.-smoothstep(8.,33.,dist);
      scrub*=1.+close*(.973*(fine.g-.366)+.31*(slash-.513));
      scrub=mix(scrub,fine*vec3(.959,1.14,.745),close*.52*smoothstep(.33,.681,slash));
    }
  #endif
  float ridge=smoothstep(55.,126.,p.y+42.*(wide-.54));
  vec3 cliff=rock*vec3(.815,.83,.887)*(.236+1.3*bed.r);
  scrub=mix(scrub*vec3(.817,.878,.747),vec3(.101,.227,.191)*(.694+.83*wide),smoothstep(27.,71.,p.y+29.*(wide-.45))*.82);
  if(n.y<.889){
    vec3 axis=pow(abs(n),vec3(3.));
    axis/=max(.001,axis.x+axis.y+axis.z);
    vec3 q=p*.090;
    q.y+=.027*dapple-.016*q.x;
    vec3 a=texture2D(strata,q.zy).rgb,b=texture2D(strata,q.xy).rgb;
    vec3 weather=texture2D(shale,q.xy+q.zy*.623).rgb;
    float depth=dot(axis,vec3(a.r,weather.r,b.r));
    vec3 ripple=axis.x*vec3(0.,a.b-.5,a.g-.5)+axis.z*vec3(b.g-.5,b.b-.5,0.);
    n=normalize(n+1.63*ripple);
    vec3 strataColor=vec3(.448,.437,.415)*(.207+1.734*depth)*(.71+1.038*weather.r);
    cliff=mix(strataColor,cliff,.194);
    cliff*=.64+.5*smoothstep(.03,1.86,p.y+.478*wide);
  }
  vec3 c=mix(cliff,scrub,facet*(1.-ridge));
  float flecks=texture2D(noise,p.xz*.276).g;
  float talus=1.-smoothstep(.47,3.54,p.y+(flecks-.45)*2.1);
  c=mix(c,mix(cliff,pebble*vec3(1.1,1.06,1.),.43),talus);
  #ifndef DISTANT
    vec3 stones=gravelLight(st,sunDir);
    float gravelBank=(1.-smoothstep(.29,1.62,p.y+1.79*(flecks-.5)))*smoothstep(.35,.782,n.y);
    c=mix(c,stones*(.64+.372*dapple),gravelBank*.93);
  #endif
  c*=1.-.46*shoreline;
  float leaves=season.y*facet*smoothstep(.03,.89,.53*wide+.57*flecks+.16*dapple);
  c=mix(c,c*vec3(1.38,.792,.476)+vec3(.128,.032,.006),leaves);
  c=mix(c,c*vec3(.897,1.116,.681)+vec3(.021,.017,.007),season.w*facet);
  c*=1.-.214*wet*(1.-smoothstep(.65,.97,n.y)*.45);
  c=mix(c,c*vec3(.655,.543,.389),season.w*talus*(.39+.61*wide));
  float meadow=1.-smoothstep(2.2,5.9,length(st-vec2(3.43,-204.23)));
  c=mix(c,lawn*vec3(.943,.866,.553)*(.63+.86*grain.r),meadow*facet);
  float snowline=smoothstep(147.,204.,p.y+(n.y-.51)*58.+(rock.r-.47)*45.+56.*(dapple-.54));
  float thaw=season.w*.82*smoothstep(.65,.81,.56*wide+.39*dapple+.26*flecks);
  float frost=max(snow+thaw,snowline)*smoothstep(.321,.785,n.y+.615*(flecks-.46));
  c=mix(c,vec3(.867,.918,.963)*(.757+.43*pebble.r),frost);
  vec2 drops=texture2D(contact,st/860.+.5).rg*(1.-smoothstep(396.,428.,max(abs(st.x),abs(st.y))));
  float field=mix(1.,1.-drops.r,smoothstep(.0,.036,.5-max(abs(st.x),abs(st.y))/860.));
  #ifndef DISTANT
    float road=abs(ds.x+bypass);
    float verge=abs(ds.x);
    float shoulder=min(road,verge+.165*bypass)+.91*(flecks-.55)+.414*(pebble.r-.53)+.267*(dapple-.46);
    vec3 dust=texture2D(earth,vec2(.219*ds.x,.153*ds.y)+.043*grain.rg).rgb;
    // The compressed lanes follow the wheels. Loose gravel and grass come
    // through along their edges. Both blend into the worn parking spur.
    float spacing=.867+.137*(wide-.53)+.189*(dapple-.47);
    float lane=min(abs(road-spacing),abs(verge-spacing))+.107*(flecks-.49);
    float rut=1.-smoothstep(.067,.477,lane);
    vec3 track=mix(dust,pebble,.253+.28*flecks)*(1.04-.23*rut);
    if(shoulder<3.86){
      vec3 grit=texture2D(earth,st*mat2(.416,.719,-.719,.416)).rgb;
      float wear=smoothstep(.32,.68,.622*dapple+.42*flecks);
      float ridge=smoothstep(.29,.57,lane+.16*(grain.g-.49));
      float shoots=smoothstep(.57,.915,wide+.16*wear+.118*(pebble.g-.53));
      track*=.787+.381*dapple+.312*(grain.r-.44)+1.085*(grit.r-.553)*(1.-.537*rut);
      track*=mix(vec3(.899,.944,.979),vec3(1.061,1.012,.874),wear);
      track=mix(track,scrub, (.78*shoots*ridge+.23*wear*smoothstep(1.55,3.2,shoulder))*(1.-snow));
      track+=vec3(.039,.032,.029)*smoothstep(.125,.247,lane)*(1.-smoothstep(.255,.38,lane))*wear;
    }
    track=mix(track,vec3(.761,.719,.671)*(.84+.26*grain.r-.21*rut),.863*snow);
    // A band of local paving belongs to the towers from every viewpoint.
    float gilded=1.-smoothstep(42.,95.,length(st-vec2(197.,-56.)));
    if(gilded>.01&&shoulder<3.51){
      vec2 uv=ds*vec2(2.7,3.98);
      uv.x+=.5*mod(floor(uv.y),2.);
      vec2 edge=min(fract(uv),1.-fract(uv));
      float joint=min(edge.x,edge.y);
      float brick=smoothstep(.024,.088+fwidth(uv.y),joint+.105*(grain.g-.51));
      vec3 inlay=vec3(.925,.658,.217)*(.558+.58*pebble.r+.227*dapple);
      track=mix(track,inlay,gilded*(.31+.69*brick));
    }
    float paths=texture2D(contact,st/860.+.5).a*smoothstep(1.98,3.21,p.y);
    c=mix(c,mix(pebble*vec3(1.16,1.02,.824),lawn,.195),paths*.78*(1.-snow));
    if(wet>.001 && shoulder<3.51){
      float pools=wet*smoothstep(.34,.69,flecks+.21*rut+.19*(grain.r-.5));
      vec3 eye=normalize(cameraPosition-p);
      float glint=pow(1.-clamp(dot(n,eye),0.,1.),3.);
      track=mix(track,track*vec3(.596,.657,.743)+vec3(.168,.185,.217)*glint,wet);
      track=mix(track,vec3(.638,.745,.812),pools*(.128+.462*glint));
    }
    float island=(1.-smoothstep(.17,.715,abs(ds.x+2.31)+.33*(flecks-.5)))*smoothstep(4.5,5.25,bypass);
    track=mix(track,mix(pebble,dust,.25)*vec3(1.,.97,.85),.76*smoothstep(1.88,4.3,bypass)*(1.-smoothstep(1.18,2.06,verge)));
    c=mix(c,track,(1.-smoothstep(2.06,3.31,shoulder))*(1.-.93*island));
    c*=mix(1.,contactShadow(underCar(st)),1.-smoothstep(3.,4.,abs(ds.x)));
    float occl=treeShade(shadowCoordinatesFor(p),1.53);
    field*=1.-.65*occl;
    field*=1.-.69*sunBlocked(p);
  #endif
  float sweep=texture2D(noise,st*.0022+vec2(.98,.096)*seconds*.00123).r;
  float nl=dot(n,sunDir)+.34*(grain.g-.51);
  float direct=smoothstep(-.19,.756,nl);
  vec3 lit=vec3(1.152,1.02,.779)*(.73+.59*direct);
  lit=mix(lit,vec3(1.36,.898,.546)*(.525+.85*direct),warmth);
  vec3 sky=vec3(.486,.61,.786)*(1.-.26*warmth);
  c*=mix(sky,lit,mix(field,.555,overcast*.64)*(.83+.17*smoothstep(.24,.56,sweep)));
  c*=.96-.42*drops.g;
  c+=vec3(.017,.024,.034);
  if(p.y<0.)c=mix(c,vec3(.082,.361,.397),smoothstep(-.06,4.6,-p.y));
  #ifdef DISTANT
    float light=dot(n,sunDir)*.52+.48;
    float banks=texture2D(noise,st*.0062+p.zy*.003345).g;
    float exposed=smoothstep(62.,134.,p.y+31.*(banks-.51));
    vec3 base=mix(vec3(.124,.226,.229),vec3(.386,.427,.373),light)*(.652+.585*banks);
    float ice=smoothstep(155.,215.,p.y+n.y*17.+63.*(banks-.47)+44.*(rock.r-.46));
    vec3 stoneColor=mix(vec3(.247,.255,.29),vec3(.624,.593,.512),light)*(.64+.62*banks);
    vec3 cap=mix(vec3(.537,.586,.681),vec3(1.,.945,.851),light);
    c=mix(base,mix(stoneColor,cap,ice),exposed);
    c*=mix(vec3(1.),vec3(1.05,.679,.653),warmth*light);
    gl_FragColor=vec4(mix(c*mix(vec3(1.),vec3(.351,.497,.681),night),mist,.27+.71*(1.-exp(-dist*(.000608+.00251*haze+.0009*overcast)))),1.);
  #else
    vec3 surface=airlight(c,p)+amberPool(p)*(.62+1.713*c.r);
    if(night>.37 && p.y>1.){
      vec2 local=underCar(st);
      float van=lamp(vec2(local.x,-local.y-2.27),.72)*(1.-smoothstep(1.3,2.54,abs(p.y-vehicle.y)));
      vec2 rel=st-headlight.xy,axis=headlight.zw;
      float engine=lamp(vec2(dot(rel,vec2(-axis.y,axis.x)),dot(rel,axis)),.184);
      engine*=smoothstep(12.,15.,p.y)*(1.-smoothstep(21.,24.,p.y));
      float lamps=smoothstep(.37,.907,night)*(van+.72*engine)*max(0.,n.y);
      surface+=vec3(.943,.67,.316)*(c+.219)*lamps*exp(-.0021*dist);
    }
    gl_FragColor=vec4(surface,1.);
  #endif
}`;
function add(scene, geo, material) {
  const mesh = new T.Mesh(geo, material);
  mesh.layers.enable(1);
  scene.add(mesh);
  return mesh;
}

// Shared vertex data keeps normals continuous across the visible tiles.
function partition(scene, geo, mat, n, m, nx, nz) {
  for (let ix = 0; ix < nx; ix++)
    for (let iz = 0; iz < nz; iz++) {
      const a = Math.round((n * ix) / nx),
        b = Math.round((n * (ix + 1)) / nx);
      const c = Math.round((m * iz) / nz),
        d = Math.round((m * (iz + 1)) / nz);
      const patch = new T.BufferGeometry(),
        box = new T.Box3(),
        v = new T.Vector3();
      const indices = new Uint32Array(6 * (b - a) * (d - c));
      for (let i = c; i <= d; i++) {
        if (i < d)
          indices.set(geo.index.array.subarray((i * n + a) * 6, (i * n + b) * 6), (i - c) * (b - a) * 6);
        for (let j = a; j <= b; j++)
          box.expandByPoint(v.fromBufferAttribute(geo.attributes.position, i * (n + 1) + j));
      }
      if (box.max.y < -0.31) continue;
      for (const [name, attr] of Object.entries(geo.attributes)) patch.setAttribute(name, attr);
      patch.setIndex(new T.BufferAttribute(indices, 1));
      patch.boundingSphere = box.getBoundingSphere(new T.Sphere());
      add(scene, patch, mat);
    }
}
export function land(scene, map, u, alps, compact) {
  const material = new T.ShaderMaterial({
    defines: { LAYBYS: 1 },
    uniforms: { ...u, vehicle: u.car },
    vertexShader: groundVertex,
    fragmentShader: soil,
    side: T.DoubleSide
  });
  const far = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: groundVertex,
    fragmentShader: soil,
    side: T.DoubleSide,
    defines: { DISTANT: 1 }
  });
  const N = compact ? 122 : 187;
  const samples = [];
  for (let j = 0; j <= N; j++) samples.push((305 * j) / N);
  for (let i = 1; i <= 75; i++) samples.push(305 + i * 2.52 + i * i * 0.061);
  const rows = samples
    .slice(1)
    .reverse()
    .map((v) => -v)
    .concat(samples);
  const points = rows.length;
  const geo = grid(points, points, (i, j) => {
    const x = rows[i],
      z = -rows[j];
    return [x, map.height(x, z), z, 100, 0];
  });
  geo.setAttribute('inset', new T.BufferAttribute(new Float32Array(points * points), 1));
  partition(scene, geo, material, points - 1, points - 1, 7, 7);
  // Keep the sampled crest in each band of the distant relief map.
  const [colsDEM, rowsDEM] = alps,
    skip = compact ? 4 : 2;
  const columns = compact ? colsDEM / 2 : colsDEM,
    bands = Math.ceil(rowsDEM / skip);
  const relief = new Int16Array(2 + columns * bands);
  relief[0] = columns;
  relief[1] = bands;
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < bands; j++) {
      const start = 2 + j * skip * colsDEM + (i * colsDEM) / columns;
      let peak = alps[start];
      for (let s = 1; s < skip && start + s * colsDEM < alps.length; s++)
        peak = Math.max(peak, alps[start + s * colsDEM]);
      relief[2 + j * columns + i] = peak;
    }
  const peaks = mountains(relief);
  partition(scene, peaks, far, columns, bands - 1, 12, 1);
  const road = map.paths.camper;
  const count = Math.ceil(road.length / 0.86),
    cols = [-4.39, -3.62, -3.1, -2.62, -2.34, -1.62, -0.851, 0, 0.851, 1.62, 2.34, 2.62, 3.1, 3.62, 4.39];
  const insets = new Float32Array((count + 1) * cols.length);
  const strip = grid(count + 1, cols.length, (i, j) => {
    const s = (road.length * j) / count;
    const p = road.at(s),
      side = road
        .at(s + 0.3)
        .sub(road.at(s - 0.3))
        .normalize();
    const inset = turnout(bearing(p.x, p.z));
    const d = cols[i] - inset * smooth(0, 3.1, -cols[i]),
      x = p.x - side.z * d,
      z = p.z + side.x * d;
    const y = map.roadSurface(x, z);
    insets[j * cols.length + i] = inset;
    return [x, y, z, d, s];
  });
  strip.setAttribute('inset', new T.BufferAttribute(insets, 1));
  partition(scene, strip, material, cols.length - 1, count, 1, 16);
  // Root small plants on the rendered triangles. The analytic slope can be above the mesh.
  const height = geo.attributes.position;
  return (x, z) => {
    if (Math.max(Math.abs(x), Math.abs(z)) >= 305) return map.height(x, z);
    const center = (points - 1) / 2;
    const u = center + (x * N) / 305,
      v = center - (z * N) / 305;
    const i = Math.floor(u),
      j = Math.floor(v),
      base = i + points * j;
    const a = u - i,
      b = v - j;
    return (
      height.getY(base) * (1 - Math.max(a, b)) +
      height.getY(base + points + 1) * Math.min(a, b) +
      height.getY(base + (a > b ? 1 : points)) * Math.abs(a - b)
    );
  };
}
