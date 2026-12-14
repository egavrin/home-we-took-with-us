import * as T from '../../vendor/three.module.min.js';

export const shadowCoordinates = /* glsl */ `
uniform vec3 shadowDir;
uniform float end;
vec2 shadowUV(vec3 p){
  vec2 ground=p.xz-shadowDir.xz*p.y/shadowDir.y;
  return vec2((ground.x+66.)/124.,(-ground.y+62.)/(end+121.));
}
`;

export const atmosphere =
  shadowCoordinates +
  /* glsl */ `
uniform vec3 mist, sunDir;
uniform float density, warmth, timber, coast;
uniform sampler2D noise, shadows;
vec3 medium(vec3 col, vec3 world){
  vec3 ray=world-cameraPosition;
  float d=length(ray);
  float glare=pow(max(0.,dot(ray/d,sunDir)),14.);
  float veil=(1.-exp(-d*density*mix(.68,1.23,glare)));
  vec3 air=mist+vec3(.125,.061,.018)*glare+vec3(.034,.009,-.016)*warmth;
  vec3 base=col*mix(vec3(1.),vec3(1.031,.941,.907),warmth);
  base+=vec3(.042,.023,.009)*glare*(.38+.62*min(1.,d*.04));
  if(coast>.5){
    float seaAir=pow(max(0.,dot(ray/d,sunDir)),3.);
    vec3 twilight=mix(vec3(.615,.57,.65),vec3(.484,.402,.56),warmth);
    vec3 horizon=mix(vec3(1.,.771,.518),vec3(1.,.546,.363),warmth);
    air=mix(twilight,horizon,seaAir);
    vec3 dusk=mix(vec3(.915,.79,.78),vec3(.548,.476,.554),warmth);
    base=col*dusk+vec3(.034,.016,.042)+vec3(.135,.059,.011)*glare;
    base+=vec3(.053,.018,.006)*seaAir*smoothstep(1.,38.,d);
    return mix(base,air,min(.993,veil));
  }
  if(timber>0.){
    vec2 a=shadowUV(cameraPosition);
    vec2 endUV=shadowUV(cameraPosition+ray*min(58./d,1.));
    float lanes=0.;
    for(int i=1;i<=5;i++){
      float shade=textureLod(shadows,mix(a,endUV,float(i)*.163),3.24).r;
      lanes+=1.-shade;
    }
    float gold=smoothstep(.22,.91,dot(normalize(ray),sunDir));
    base+=vec3(.184,.133,.046)*gold*lanes*.2*smoothstep(2.,43.,d);
    base+=vec3(.047,.048,.027)*smoothstep(4.,56.,d);
    float blueHour=(1.-smoothstep(36.,176.,-cameraPosition.z));
    air=mix(air,vec3(.729,.821,.91),blueHour*.91);
    base=mix(base,base*vec3(.868,.941,1.083)+vec3(.0,.017,.041),blueHour);
    veil+=blueHour*.176*(1.-exp(-d*.038));
  }
  // Distant trees and the base of the mountains share the same blue shadow.
  float distanceBlue=(1.-timber)*smoothstep(134.,523.,d);
  air=mix(air,vec3(.485,.578,.624)+vec3(.115,.073,.014)*glare,distanceBlue*.794);
  return mix(base,air,min(.992,veil));
}
float spring(vec3 p){
  return 1.-smoothstep(41.,167.,-p.z);
}
float canopy(vec3 p,float blur){
  vec2 uv=shadowUV(p);
  float fade=smoothstep(.0,.072,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  return clamp(1.-fade*textureLod(shadows,uv,blur).r,0.,1.);
}
`;

export const skyVertex = /* glsl */ `
varying vec3 direction;
uniform mat3 orientation;
uniform vec2 lens;
void main(){
  direction=orientation*vec3(position.xy*lens,-1.);
  gl_Position=vec4(position.xy,.999998,1.);
}`;

export const skyShader = /* glsl */ `
varying vec3 direction;
uniform sampler2D skyMap;
uniform vec3 blue, mist, sunDir;
uniform float warmth, seconds, timber, mountains, coast;
// In the marine sky the colour of the low clouds changes independently of their motion.
vec3 evening(vec3 ray, float alt, float d, float sun){
  float az=atan(ray.x,-ray.z);
  vec2 uv=vec2(.512+az*.15915494+seconds*.000019,min(.998,.048+alt*1.42));
  vec3 cloud=texture2D(skyMap,uv).rgb;
  float luma=dot(cloud,vec3(.46,.43,.11));
  float halo=pow(sun,4.);
  float scatter=pow(sun,16.);
  float ht=1.-exp(-4.3*alt);
  vec3 low=mix(vec3(1.,.709,.41),vec3(.986,.418,.294),warmth);
  vec3 high=mix(vec3(.258,.473,.695),vec3(.172,.199,.387),warmth);
  vec3 light=mix(low,high,ht);
  light=mix(light,vec3(.586,.544,.652),.36*(1.-halo)*(1.-ht));
  float cover=smoothstep(-.123,.059,cloud.r-cloud.b+.23*(luma-.68));
  float silk=smoothstep(.495,.92,luma);
  vec3 violet=mix(vec3(.498,.468,.551),vec3(.329,.253,.428),warmth);
  vec3 amber=mix(vec3(1.032,.732,.548),vec3(1.1,.49,.282),warmth);
  vec3 flank=mix(violet,amber,silk*(.86+.14*halo));
  flank=mix(flank,high+.24*silk,smoothstep(.22,.62,alt)*.78);
  light=mix(light,flank,(.41+.47*cover)*smoothstep(.004,.069,alt));
  light+=vec3(.49,.414,.39)*(luma-.676)*smoothstep(.0,.088,alt);
  light+=vec3(.173,.061,.012)*halo*(1.-smoothstep(.15,.55,alt));
  light+=vec3(.099,.051,.003)*scatter;
  light+=vec3(.36,.193,.026)*exp(-9.8*d)+vec3(.32,.213,.043)*exp(-26.*d);
  float disc=1.-smoothstep(.0221,.0243,d);
  light=mix(light,mix(vec3(1.,.914,.569),vec3(1.,1.,.93),smoothstep(.0,.073,ray.y+.019)),disc);
  return mix(low,light,smoothstep(-.025,.001,ray.y));
}
void main(){
  vec3 ray=normalize(direction);
  float up=max(0.,ray.y);
  float sun=max(0.,dot(ray,sunDir));
  float d=length(ray-sunDir);
  vec3 horizon=mix(vec3(1.,.844,.654),vec3(1.,.701,.482),warmth);
  vec3 clear=mix(horizon,blue,1.-exp(-5.09*up));
  clear+=vec3(.043,.021,.0)*exp(-17.*abs(up-.06));
  // The sky survey supplies cloud shapes. The sun and changing colours follow the route.
  float heading=atan(ray.x,-ray.z)-atan(sunDir.x,-sunDir.z);
  float lat=asin(min(1.,up))*.63661977;
  if(coast>.5){
    gl_FragColor=vec4(evening(ray,lat,d,sun),1.);
    return;
  }
  if(mountains+timber<.01){
    vec2 uv=vec2(.601+heading*.15915494+seconds*.000025,min(.993,.062+lat*.807));
    vec3 silk=texture2D(skyMap,uv).rgb;
    float gap=.18+smoothstep(.225,.624,silk.r)*.81;
    vec3 sky=silk*mix(vec3(1.09,1.015,.996),vec3(1.142,1.025,.948),warmth);
    sky+=vec3(.183,.092,.032)*exp(-6.3*d);
    clear=mix(clear,sky,(.77+.076*gap)*smoothstep(.0,.118,lat));
    clear+=vec3(.089,.035,.01)*pow(sun,9.);
    clear+=vec3(.201,.132,.061)*exp(-8.14*d)+vec3(.215,.154,.104)*exp(-26.*d);
    clear=mix(clear,vec3(1.,.992,.886),1.-smoothstep(.0139,.0166,d));
  }else{
    vec2 uv=vec2(heading*.15915494+.491+seconds*.000046,min(.994,.012+lat*1.14));
    vec3 clouds=texture2D(skyMap,uv).rgb;
    float pale=clouds.r+.24*(clouds.g-clouds.b);
    float layer=smoothstep(.562,.826,pale+.069*smoothstep(.075,.306,lat));
    float rim=smoothstep(.815,.984,clouds.r);
    vec3 grey=mix(vec3(.689,.736,.838),vec3(.856,.697,.65),.23+.6*warmth);
    vec3 pearl=mix(grey,vec3(1.,.959,.86),rim);
    float body=layer*smoothstep(.016,.052,lat)*(1.-smoothstep(.375,.459,lat));
    clear=mix(clear,pearl,.817*body);
    clear=mix(clear,clouds*vec3(1.047,1.012,.979),.26*smoothstep(.013,.079,up)*(1.-smoothstep(.53,.69,up)));
    clear+=vec3(.052,.025,.001)*pow(sun,9.);
    clear+=vec3(.197,.097,.027)*exp(-6.02*d)+vec3(.178,.133,.094)*exp(-29.*d);
    clear=mix(clear,vec3(1.,1.,.936),1.-smoothstep(.0139,.0166,d));
  }
  clear=mix(mist,clear,smoothstep(-.05,.026,ray.y));
  float cold=timber*(1.-smoothstep(42.,176.,-cameraPosition.z));
  clear=mix(clear,vec3(.747,.837,.921),cold*.954);
  gl_FragColor=vec4(clear,1.);
}`;

export const groundVertex = /* glsl */ `
varying vec3 world, norm;
varying vec2 ds;
varying vec4 ndc;
void main(){
  world=position;
  norm=normal;
  ds=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  ndc=gl_Position;
}`;

// Project the real roof rack, wheels and body onto the slope and the grass.
// Reuse the directional light map. The receiver can be beyond its far plane.
export const camperShadow = /* glsl */ `
#include <packing>
uniform mat4 camperMatrix;
uniform sampler2D camperMap;
uniform vec3 vehicle;
uniform vec2 course;
vec2 underCar(vec2 point){
  vec2 rel=point-vehicle.xz;
  return vec2(dot(course,rel),dot(vec2(-course.y,course.x),rel));
}
float contactShadow(vec2 position){
  vec2 p=abs(position);
  float under=length(max(p-vec2(.855,1.98),0.));
  float foot=length((p-vec2(.879,1.353))*vec2(1.09,.874));
  return (.236+.764*smoothstep(.04,1.04,under))*(.065+.935*smoothstep(.119,.463,foot));
}
float sunBlocked(vec3 pos){
  vec3 xy = pos - vehicle;
  if(abs(xy.x) > 18. || abs(xy.z) > 24. || xy.y > 3.2) return 0.;
  vec3 q = (camperMatrix * vec4(pos,1.)).xyz;
  if(any(greaterThan(abs(q.xy-.5), vec2(.481))) || q.z < .01) return 0.;
  float z = min(q.z-.0004,.99996);
  float mask = 0.;
  float radius = .00135+.00276*smoothstep(.55,1.45,z);
  for(int i=0;i<8;i++){
    float a = float(i)*2.39996;
    vec2 disc=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.);
    float d=unpackRGBAToDepth(texture2D(camperMap,q.xy+disc*radius));
    mask+=step(d,z);
  }
  float softness=coast*smoothstep(3.,17.,length(xy))*(.64+.36*warmth);
  return mask*.125*(1.-softness)*(1.-.41*coast*warmth);
}
`;

export const groundShader =
  atmosphere +
  camperShadow +
  /* glsl */ `
uniform sampler2D ground,gravel,earth,moss,contact,puddles,pasture,hay;
uniform float mountains;
varying vec4 ndc;
uniform vec3 grass;
uniform float roadWidth, waterline;
varying vec3 world,norm;
varying vec2 ds;
void main(){
  vec2 xz=world.xz;
  vec3 broad=texture2D(noise,xz/81.).rgb;
  vec3 detail=texture2D(noise,xz/12.).rgb;
  vec2 skew=mat2(.717,-.696,.696,.717)*xz;
  vec3 sand=texture2D(earth,xz*.193,-.52).rgb;
  vec3 stones=texture2D(gravel,skew*.175+.018*detail.r,-.64).rgb;
  vec3 soil=texture2D(ground,skew*.232).rgb;
  vec3 rock=texture2D(moss,xz*.107).rgb;
  float offset=ds.x+.046*sin(ds.y*.71)+.071*sin(ds.y*.15);
  float r=abs(offset);
  float tyre=abs(r-.863+.16*(detail.r-.5)+.07*sin(.43*ds.y));
  float groove=1.-smoothstep(.117,.477,tyre);
  float tread=1.-smoothstep(.098,.17,tyre);
  float rut=1.-smoothstep(.02,.126,abs(tyre-.235));
  float edge=r-roadWidth+(broad.r-.5)*1.13+(detail.g-.5)*.81+(stones.r-.47)*.76;
  float track=(1.-smoothstep(-.32,.37,edge))*(1.-smoothstep(end-13.,end+2.,ds.y+5.*(broad.g-.5)));
  float rough=.184*detail.r+.133*broad.g+.262*smoothstep(-.86,.19,edge)-.123*groove;
  float pebbles=texture2D(gravel,xz*.64,-.42).r-.525;
  vec3 lane=mix(sand,stones,rough+.21);
  lane=(lane*vec3(1.085,1.048,1.062)+vec3(.034,.032,.029))
      *(.866+.141*groove+.04*tread-.079*rut+.213*(broad.g-.5)+.195*(detail.g-.5));
  lane+=vec3(pebbles)*(.18+.19*(1.-groove))*(1.-smoothstep(8.,39.,distance(world,cameraPosition)));
  float center=1.-smoothstep(.125,.63,abs(r+.1*(detail.g-.5)));
  float tuft=smoothstep(.55,.65,.34*broad.g+.27*detail.r+.39*soil.g+.1*pebbles);
  lane=mix(lane,grass*.875,tuft*center*.604);
  vec3 turf=grass*(.67+.55*soil.g+.39*(detail.r-.5))+.064*soil;
  turf=mix(turf,soil*vec3(.846,.837,.66),.25+.46*timber);
  float clumps=smoothstep(.38,.655,.59*broad.g+.29*detail.r+.12*soil.g);
  turf*=mix(vec3(.798,.833,.835),vec3(1.11,1.114,.944),clumps);
  if(timber<.01){
    // Dry grass stalks and broad bands of mixed grass have independent spatial scales.
    vec3 grain=texture2D(hay,skew*.128,-.41).rgb;
    vec3 grazed=texture2D(pasture,xz*.036+.038*detail.r,-.64).rgb;
    vec3 meadow=mix(grass*vec3(.785,.894,.985),grass*vec3(1.116,1.017,.925),clumps);
    meadow+=.55*(grazed-vec3(.444,.382,.143))+.48*(grain-vec3(.67,.58,.47));
    float pastureMix=smoothstep(.33,.68,.67*broad.r+.33*broad.g);
    meadow=mix(meadow,meadow*vec3(.721,.95,1.013 ),pastureMix*(.36+.36*mountains));
    turf=mix(turf,meadow,.57+.319*mountains);
  }
  if(ds.x>400.)turf=mix(turf,vec3(.155,.273,.17)*(.4+1.12*broad.g),.865);
  float glade=timber*(1.-smoothstep(18.,54.,length(vec2(ds.x-5.,ds.y-end-7.))));
  turf=mix(turf,vec3(.685,.663,.271)*(.678+.68*soil.g),glade*1.41);
  float beach=1.-smoothstep(.17,.67,world.y-waterline);
  turf=mix(turf,rock*vec3(.86,.87,.778),beach);
  if(coast>.5){
    float strand=1.-smoothstep(.21,1.21,world.y-waterline+.35*(detail.r-.5));
    turf=mix(turf,sand*vec3(1.41,1.282,1.23),strand*.863);
    lane*=vec3(1.15,1.038,.976);
  }
  float cover=canopy(world,1.73);
  float spots=smoothstep(.03,.81,cover+.36*(detail.r-.5)+.24*(broad.g-.5)+.12*(detail.g-.5));
  spots=mix(spots,.994,glade*1.47);
  float lit=dot(normalize(norm),sunDir);
  vec3 incident=mix(vec3(.557,.622,.71),vec3(1.14,1.034,.857),spots);
  incident+=vec3(.074,.131,.104)*timber;
  vec3 color=mix(turf,lane,track)*incident*(.835+.29*smoothstep(-.32,.47,lit));
  vec2 uv=vec2((xz.x+64.)/128.,(61.-xz.y)/(end+122.));
  float root=texture2D(contact,uv).r;
  color*=(1.-.49*root);
  if(timber>0.){
    float chill=spring(world);
    float frost=chill+.34*(detail.g-.5)+.52*(broad.r-.5)+.17*(stones.g-.5)+.28*(.53-spots);
    float drift=smoothstep(.436,.745,frost-.44*track-.25*groove);
    float glint=smoothstep(.048,.474,lit)*spots;
    vec3 snow=mix(vec3(.671,.773,.878),vec3(1.,.992,.967),.23+glint*.79);
    snow+=.146*(detail.g-.5)+.134*(soil.r-.5);
    float thaw=smoothstep(8.,63.,ds.y)*(1.-smoothstep(165.,217.,ds.y));
    float bed=.58*detail.r+.18*detail.b+.24*broad.g+.08*pebbles;
    float pond=smoothstep(.508,.566,bed+.119*groove-.046*center-.088*pebbles);
    float damp=thaw*track;
    color*=1.-damp*(.169+.189*pond);
    float graze=abs(dot(normalize(world-cameraPosition),normalize(norm)));
    vec2 sampleUV=ndc.xy/ndc.w*vec2(.5,-.5)+.5;
    vec2 trail=underCar(xz);
    float rear=trail.y-1.353;
    float band=abs(trail.x)-.879;
    float rings=.0031*sin(38.*band+15.*rear+pebbles*5.);
    sampleUV.y+=rings*smoothstep(.04,.54,rear)*(1.-smoothstep(.57,3.83,rear))*(1.-smoothstep(.06,.47,abs(band)));
    sampleUV+=vec2(pebbles*.017,(detail.g-.5)*.032+pebbles*.025);
    vec3 light=texture2D(puddles,clamp(sampleUV,vec2(.005),vec2(.995))).rgb;
    color=mix(color,light*.891+vec3(.034,.059,.068),pond*damp*(.36+.62*pow(1.-graze,2.1)));
    color=mix(color,snow,drift*(1.-.39*root));
  }
  color*=1.-.407*sunBlocked(world)*spots;
  vec2 car=underCar(xz);
  color*=contactShadow(car);
  float front=-car.y-2.36;
  if(front>0. && front<10. && abs(car.x)<4.){
    float wide=.63+.221*front;
    float beam=1.-smoothstep(.12,wide,abs(abs(car.x)-.712));
    float glow=beam*smoothstep(.12,1.57,front)*(1.-smoothstep(2.1,10.,front));
    color+=vec3(.114,.077,.034)*glow*(.21+.79*(1.-spots)+1.4*coast*warmth)*(.4+stones.r);
  }
  color*=mix(.57,1.,smoothstep(.0,.47,world.y-waterline));
  gl_FragColor=vec4(medium(color,world),1.);
}`;

export const waterVertex = /* glsl */ `
varying vec3 world;
varying vec4 clip;
void main(){
  world=position;
  clip=projectionMatrix*viewMatrix*vec4(position,1.);
  gl_Position=clip;
}`;

export const waterShader = /* glsl */ `
uniform sampler2D reflected,noise;
uniform vec3 sunDir,waterColor;
uniform float seconds,warmth,coast;
varying vec3 world;
varying vec4 clip;
void main(){
  vec3 q=world-cameraPosition;
  vec3 ray=normalize(q);
  float h=-ray.y;
  vec2 p=vec2(dot(world.xz,vec2(.74,.67)),dot(world.xz,vec2(.67,-.74)));
  vec2 pan=vec2(.007,.009)*seconds;
  float n=texture2D(noise,p/vec2(19.,9.)+pan).b-.5;
  float m=texture2D(noise,p/vec2(36.,21.)-pan*.56).b-.5;
  float u=texture2D(noise,p/vec2(57.,39.)+pan*.27).g-.5;
  float wave=(n*.051+m*.039+u*.022)*(.371+.629*smoothstep(.0,.24,h));
  vec2 st=(clip.xy/clip.w)*vec2(.5,-.5)+.5;
  vec2 uv=st+vec2(.012*(m+n),wave);
  vec3 mirror=texture2D(reflected,clamp(uv,vec2(.002),vec2(.998))).rgb;
  vec3 color=mix(mirror,waterColor,.247+.354*smoothstep(.025,.43,h));
  color+=vec3(1.,.78,.6)*(n*.052+m*.093);
  float sun=length(normalize(ray.xz)-normalize(sunDir.xz));
  if(coast>.5){
    // Ripples stretch across the light path. Distant crests blend into a continuous band.
    float distance=length(q);
    vec2 sea=vec2(dot(world.xz,vec2(.89,.46)),dot(world.xz,vec2(.46,-.89)));
    float ripple=texture2D(noise,sea*vec2(.019,.087)+pan*1.29).b-.5;
    float chop=ripple+.52*m+.24*n;
    float line=smoothstep(.004,.088,h);
    vec3 sky=texture2D(reflected,clamp(st+vec2(.013*(m+n),wave+chop*(.015+.086*line)),vec2(.002),vec2(.998))).rgb;
    vec3 deep=mix(vec3(.268,.443,.532),vec3(.189,.198,.346),warmth);
    vec3 tint=mix(vec3(.617,.57,.613),vec3(.5,.336,.469),warmth);
    float glitter=smoothstep(.009,.289,chop+.11*sin(sea.y*2.7+seconds*.9));
    vec3 seaColor=mix(sky,deep,.36+.34*line)+vec3(.11,.132,.153)*chop;
    seaColor=mix(seaColor,tint,.53*(1.-smoothstep(.0,.027,h)));
    float width=.025+.235*h;
    float lateral=sun/(width+.064*abs(chop));
    float track=exp(-lateral*lateral);
    float warm=exp(-sun*4.3);
    float nearby=1.-smoothstep(70.,356.,distance);
    float glare=mix(.28+.62*glitter,.026+1.24*glitter,nearby);
    seaColor+=vec3(.228,.052,.007)*warm;
    seaColor+=vec3(1.12,.695,.255)*track*(glare+.095);
    seaColor+=vec3(.5,.176,.029)*exp(-sun*12.)*(.25+.75*glitter);
    gl_FragColor=vec4(seaColor,1.);
    return;
  }
  float beam=exp(-19.*sun);
  float sparkle=smoothstep(.127,.35,n+.64*m+.18*u);
  color+=vec3(.99,.652,.29)*beam*(.17+.97*sparkle)*(.72+.28*smoothstep(.0,.161,h));
  color+=vec3(.048,.019,.009)*warmth;
  gl_FragColor=vec4(color,1.);
}`;

// A sun-space projection bakes the real tree and shrub silhouettes into one soft shadow atlas.
export function bakeShadows(renderer, scene, camera, uniforms, compact) {
  const max = renderer.capabilities.maxTextureSize;
  const atlas = new T.WebGLRenderTarget(compact ? 768 : 1536, Math.min(compact ? 3072 : 6144, max), {
    format: T.RedFormat,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter
  });
  const shader = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader:
      shadowCoordinates +
      `
      void main(){
        vec3 p=position;
        #ifdef USE_INSTANCING
          p=(instanceMatrix*vec4(p,1.)).xyz;
        #endif
        p=(modelMatrix*vec4(p,1.)).xyz;
        vec2 uv=shadowUV(p);
        gl_Position=vec4(uv*2.-1.,0.,1.);
      }`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}'
  });
  const casters = [];
  scene.traverse((o) => {
    if (o.isMesh && o.layers.isEnabled(2)) {
      casters.push([o, o.frustumCulled]);
      o.frustumCulled = false;
    }
  });
  camera.layers.set(2);
  scene.overrideMaterial = shader;
  renderer.setRenderTarget(atlas);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  camera.layers.set(0);
  scene.overrideMaterial = null;
  for (const [o, cull] of casters) o.frustumCulled = cull;
  shader.dispose();
  uniforms.shadows.value = atlas.texture;
  return atlas;
}
