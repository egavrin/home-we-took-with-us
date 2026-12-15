import * as T from '../../vendor/three.module.min.js';

export const shadowCoordinates = /* glsl */ `
uniform mat4 treeMatrix;
uniform sampler2D shadows;
vec3 shadowCoordinatesFor(vec3 p){
  return (treeMatrix*vec4(p,1.)).xyz*.5+.5;
}
float treeShade(vec3 uv, float blur){
  vec2 hit=textureLod(shadows,uv.xy,blur).rg;
  // Coverage and premultiplied blocker depth share a mip so distant trees
  // behind the receiver cannot cast their shadows towards the light.
  float occluder=hit.g/max(hit.r,.001);
  vec3 margin=min(uv,1.-uv);
  float inside=smoothstep(.0,.09,min(margin.x,margin.y))*smoothstep(.0,.13,margin.z);
  return hit.r*inside*smoothstep(-.001,.008,uv.z-occluder);
}
`;

export const atmosphere =
  shadowCoordinates +
  /* glsl */ `
uniform vec3 mist, sunDir;
uniform float density, warmth, timber, mountains, coast, end;
uniform sampler2D noise;
vec3 medium(vec3 col, vec3 world){
  vec3 ray=world-cameraPosition;
  float d=length(ray);
  float glare=pow(max(0.,dot(ray/d,sunDir)),14.);
  float veil=(1.-exp(-d*density*mix(.68,1.23,glare)));
  vec3 air,base;
  #ifdef AT_SEA
    vec3 last=mix(vec3(.942,.689,.496),vec3(.503,.421,.591),warmth);
    vec3 haze=mix(vec3(.697,.719,.797),vec3(.303,.357,.569),warmth);
    air=mix(haze,last,pow(max(0.,dot(ray/d,sunDir)),3.));
    base=col*mix(vec3(.931,.901,.882),vec3(.391,.446,.706),warmth);
    base+=vec3(.049,.031,.083)*warmth+.067*glare;
    float fogBank=(1.-exp(-d*.021))*exp(-.101*max(0.,world.y-.5));
    veil+=(.136+.131*fogBank)*(1.-exp(-d*.02))*(1.-veil);
    base+=vec3(.092,.044,.014)*fogBank*glare*(1.-warmth);
    return mix(base,air,min(.993,veil));
  #endif
  if(coast>.5){
    float seaAir=pow(max(0.,dot(ray/d,sunDir)),3.);
    vec3 twilight=mix(vec3(.594,.624,.719),vec3(.421,.368,.544),warmth);
    vec3 horizon=mix(vec3(1.,.767,.546),vec3(.988,.559,.422),warmth);
    air=mix(twilight,horizon,seaAir);
    vec3 dusk=mix(vec3(.915,.79,.78),vec3(.548,.476,.554),warmth);
    base=col*dusk+vec3(.034,.016,.042)+vec3(.135,.059,.011)*glare;
    base+=vec3(.053,.018,.006)*seaAir*smoothstep(1.,38.,d);
    // Warm sea mist gathers low along the shore. In the pines it catches
    // more light in the gaps between crowns than under a branch.
    float mistLevel=exp(-.099*max(0.,world.y-2.));
    float drift=(1.-exp(-d*.015))*mistLevel;
    float light=1.-treeShade(shadowCoordinatesFor(cameraPosition+ray*min(.52,37./d)),3.2);
    base+=vec3(.072,.041,.013)*seaAir*light*drift;
    veil+=.26*drift*(1.-veil);
    air=mix(air,twilight,.32*smoothstep(164.,620.,d));
    return mix(base,air,min(.984,veil));
  }
  float evening=smoothstep(.22,1.,warmth);
  float toward=pow(max(0.,dot(ray/d,sunDir)),3.);
  if(timber>0.){
    // Accumulate light through clear stretches of the view ray between the pines.
    vec3 a=shadowCoordinatesFor(cameraPosition);
    vec3 b=shadowCoordinatesFor(cameraPosition+ray*min(57./d,1.));
    float lanes=0.;
    for(int i=1;i<=5;i++) lanes+=1.-treeShade(mix(a,b,float(i)*.163),2.79);
    float frost=1.-smoothstep(36.,176.,-cameraPosition.z);
    float depth=1.-exp(-d*.054);
    float rays=lanes*.2*depth*(.09+.91*toward)*(1.-.86*frost);
    air=mix(vec3(.476,.626,.631),vec3(.333,.446,.519),evening);
    air=mix(air,vec3(.97,.721,.406),.79*toward);
    base=col*mix(vec3(.962,1.,.956),vec3(.574,.626,.72),evening);
    base+=vec3(.022,.031,.048)*evening+vec3(.423,.264,.063)*rays;
    base+=vec3(.073,.066,.029)*depth*(1.-frost);
    air=mix(air,vec3(.714,.827,.936),frost);
    base=mix(base,col*vec3(.792,.893,1.057)+vec3(.011,.026,.067),frost);
    veil+=frost*.152*depth;
  }else{
    // At the river the low haze stays gold. The valley falls into violet shadow.
    vec3 shadow=mix(vec3(.764,.607,.596),vec3(.671,.572,.736),mountains);
    vec3 low=mix(vec3(.973,.568,.293),vec3(.964,.588,.579),mountains);
    vec3 high=mix(vec3(.42,.414,.503),vec3(.399,.394,.596),mountains);
    float nearGround=exp(-.094*max(0.,world.y-2.-mountains*7.));
    float airlight=(1.-exp(-.017*d))*nearGround;
    air=mix(mist,high,evening);
    air=mix(air,mix(vec3(1.,.839,.609),low,evening),toward*.93);
    base=col*mix(vec3(.969,.962,.918),shadow,evening);
    base+=mix(vec3(.022,.013,.028),vec3(.034,.016,.051),mountains)*evening;
    base+=vec3(.113,.052,.014)*glare*(.29+.71*min(1.,d*.04));
    base+=vec3(.121,.065,.016)*toward*airlight;
    veil+=airlight*(.084+.125*evening)*(1.-veil);
    #ifdef BY_RAIL
      float fillLight=1.-treeShade(shadowCoordinatesFor(cameraPosition+ray*min(.517,26./d)),3.24);
      float vapour=(1.-exp(-.018*d))*exp(-.034*max(0.,world.y-16.));
      base+=vec3(.081,.046,.021)*vapour*fillLight*toward;
      veil+=.096*vapour*(1.-veil);
    #endif
    air=mix(air,mix(vec3(.48,.584,.669),high,evening),.53*smoothstep(121.,534.,d));
  }
  return mix(base,air,min(.992,veil));
}
float spring(vec3 p){
  return 1.-smoothstep(41.,167.,-p.z);
}
float canopy(vec3 p,float blur){
  vec3 uv=shadowCoordinatesFor(p);
  float fade=smoothstep(.0,.072,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  return clamp(1.-fade*treeShade(uv,blur),0.,1.);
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

// The windscreen and the main camera see the same cloud layer and sun.
const skyLight = /* glsl */ `
uniform sampler2D skyMap;
uniform vec3 sunDir;
uniform float warmth, seconds;
// The longitude jumps by one turn behind the camera. Keep the mip footprint local.
vec3 cloudMap(vec2 uv) {
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=round(dx.x);
  dy.x-=round(dy.x);
  return textureGrad(skyMap,uv,dx,dy).rgb;
}
// In the marine sky the colour of the low clouds changes independently of their motion.
vec3 evening(vec3 ray, float alt, float d, float sun){
  float az=atan(ray.x,-ray.z);
  vec2 uv=vec2(.512+az*.15915494+seconds*.000019,min(.998,.048+alt*1.42));
  vec3 cloud=cloudMap(uv);
  float luma=dot(cloud,vec3(.46,.43,.11));
  float halo=pow(sun,4.);
  float scatter=pow(sun,16.);
  float ht=1.-exp(-5.3*alt);
  vec3 low=mix(vec3(1.,.733,.497),vec3(.968,.498,.378),warmth);
  vec3 high=mix(vec3(.254,.452,.691),vec3(.182,.207,.421),warmth);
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
  light+=vec3(.15,.057,.014)*halo*(1.-smoothstep(.03,.31,alt));
  light+=vec3(.056,.026,.004)*scatter;
  light=mix(light,vec3(.386,.341,.541)+.16*silk, .39*warmth*smoothstep(.04,.226,alt));
  light+=vec3(.332,.201,.057)*exp(-9.8*d)+vec3(.38,.233,.061)*exp(-26.*d);
  light+=vec3(.038,.054,.052)*exp(-49.*alt)*halo;
  // The below-water mirror gets the glow. The water shader supplies the broken reflection.
  float disc=step(0.,cameraPosition.y)*(1.-smoothstep(.0221,.0243,d));
  light=mix(light,mix(vec3(1.,.914,.569),vec3(1.,1.,.93),smoothstep(.0,.073,ray.y+.019)),disc);
  return mix(low,light,smoothstep(-.025,.001,ray.y));
}`;

export const skyColour =
  skyLight +
  /* glsl */ `
uniform vec3 blue, mist;
uniform float timber, mountains, coast;
vec3 daylight(vec3 ray){
  float up=max(0.,ray.y);
  float sun=max(0.,dot(ray,sunDir));
  float d=length(ray-sunDir);
  vec3 horizon=mix(vec3(1.,.844,.654),vec3(1.,.701,.482),warmth);
  vec3 clear=mix(horizon,blue,1.-exp(-5.09*up));
  clear+=vec3(.043,.021,.0)*exp(-17.*abs(up-.06));
  // The sky survey supplies cloud shapes. The sun and changing colours follow the route.
  float heading=atan(ray.x,-ray.z)-atan(sunDir.x,-sunDir.z);
  float lat=asin(min(1.,up))*.63661977;
  #ifdef AT_SEA
    vec3 peach=evening(ray,lat,d,sun);
    float fall=smoothstep(.03,.93,warmth);
    float west=pow(sun,6.);
    vec3 glow=mix(vec3(.585,.516,.716),vec3(.992,.56,.487),west);
    vec3 blueHour=mix(glow,vec3(.073,.133,.343),1.-exp(-6.3*up));
    vec3 night=mix(peach,blueHour,fall*.776);
    night+=vec3(.11,.033,.076)*west*exp(-9.*up);
    vec3 moon=normalize(vec3(.393,.194,.921));
    float disc=length(ray-moon);
    float shade=length(ray-normalize(moon+vec3(.0127,.003,0.)));
    float crescent=(1.-smoothstep(.021,.0226,disc))*smoothstep(.019,.0209,shade);
    night+=vec3(.303,.234,.135)*exp(-17.*disc)*fall;
    vec2 grid=vec2(atan(ray.x,-ray.z),asin(up))*96.;
    vec2 cell=floor(grid);
    vec3 h=fract(cell.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    h=fract((h.xxy+h.yzz)*h.zyx);
    float pixel=max(.014,min(.33,fwidth(grid.y)));
    float star=1.-smoothstep(.0,.064+pixel,length(fract(grid)-.16-.68*h.xy));
    night+=vec3(1.,.945,.862)*star*(.092/pixel)*smoothstep(.047,.281,up)*smoothstep(.913,.978,h.z)*fall;
    return mix(night,vec3(1.,.967,.813),crescent*smoothstep(.326,.755,warmth));
  #endif
  if(coast>.5) return evening(ray,lat,d,sun);
  float dusk=smoothstep(.12,1.,warmth);
  float scatter=pow(sun,4.);
  if(mountains+timber<.01){
    vec2 uv=vec2(.601+heading*.15915494+seconds*.000025,min(.993,.062+lat*.807));
    vec3 silk=cloudMap(uv);
    float gap=.18+smoothstep(.225,.624,silk.r)*.81;
    vec3 pearl=mix(vec3(.32,.331,.491),vec3(1.05,.617,.342),smoothstep(.42,.94,silk.r));
    vec3 sky=mix(silk*vec3(1.09,1.015,.996),pearl+.327*(silk-.67),dusk*.82);
    vec3 gold=mix(vec3(.456,.409,.528),vec3(1.,.586,.256),scatter);
    clear=mix(clear,mix(gold,vec3(.176,.277,.488),1.-exp(-4.3*up)),dusk*.89);
    clear=mix(clear,sky,(.77+.076*gap)*smoothstep(.0,.118,lat));
    clear+=vec3(.14,.059,.009)*pow(sun,9.);
    clear+=vec3(.244,.139,.034)*exp(-6.3*d)+vec3(.314,.199,.067)*exp(-22.*d);
  }else{
    vec2 uv=vec2(heading*.15915494+.491+seconds*.000046,min(.994,.012+lat*1.14));
    vec3 clouds=cloudMap(uv);
    float pale=clouds.r+.24*(clouds.g-clouds.b);
    float layer=smoothstep(.562,.826,pale+.069*smoothstep(.075,.306,lat));
    float rim=smoothstep(.78,.97,clouds.r);
    vec3 late=mix(vec3(.469,.537,.709),vec3(.444,.393,.621),mountains);
    vec3 blush=mix(vec3(.988,.76,.421),vec3(1.06,.596,.526),mountains);
    vec3 high=mix(blue,mix(vec3(.198,.326,.539),vec3(.202,.208,.465),mountains),dusk);
    vec3 low=mix(horizon,mix(late,blush,.29+.71*scatter),dusk);
    clear=mix(low,high,1.-exp(-4.72*up));
    vec3 grey=mix(vec3(.728,.729,.795),late+.161*scatter,dusk);
    vec3 pearl=mix(grey,mix(vec3(1.,.959,.86),blush,dusk),rim);
    float body=layer*smoothstep(.016,.052,lat)*(1.-smoothstep(.375,.459,lat));
    clear=mix(clear,pearl,.815*body);
    clear+=.237*(clouds-vec3(.59,.66,.76))*smoothstep(.013,.079,up)*(1.-smoothstep(.53,.69,up));
    clear+=vec3(.134,.073,.035)*pow(sun,8.);
    clear+=vec3(.223,.092,.03)*exp(-5.43*d)+vec3(.339,.231,.083)*exp(-21.*d);
    if(mountains>.5){
      // The unlit edge of the crescent faces away from the setting sun.
      vec3 moon=normalize(vec3(.777,.214,-.631));
      vec3 dark=normalize(moon+normalize(moon-sunDir)*.0087);
      float crescent=(1.-smoothstep(.0139,.0158,length(ray-moon)))*smoothstep(.0138,.0157,length(ray-dark));
      clear=mix(clear,vec3(1.,.959,.823),crescent*smoothstep(.55,.93,warmth)*(.96-.45*body));
    }
  }
  clear=mix(clear,vec3(1.,.987,.84),step(0.,cameraPosition.y)*(1.-smoothstep(.0162,.0183,d)));
  clear=mix(mist,clear,smoothstep(-.05,.026,ray.y));
  float cold=timber*(1.-smoothstep(42.,176.,-cameraPosition.z));
  clear=mix(clear,vec3(.747,.837,.921),cold*.954);
  return clear;
}`;

export const skyShader =
  skyColour +
  /* glsl */ `
varying vec3 direction;
void main(){
  gl_FragColor=vec4(daylight(normalize(direction)),1.);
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
  float softness=smoothstep(3.,17.,length(xy))*(.64+.36*warmth);
  return mask*.125*(1.-softness)*(1.-.41*warmth);
}
`;

export const groundShader =
  atmosphere +
  camperShadow +
  /* glsl */ `
uniform sampler2D ground,gravel,earth,moss,contact,puddles,pasture,hay;
#ifdef BY_RAIL
uniform sampler2D powder,outcrop;
#endif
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
  #ifdef BY_RAIL
    track=1.-smoothstep(1.3,1.99,abs(ds.x)+.187*(broad.g-.45)+.3*(detail.g-.48));
  #endif
  #ifdef AT_SEA
    if(world.y<0.)discard;
    track=0.;
  #endif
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
  #ifdef BY_RAIL
    vec3 ballast=(.12+.659*stones)*(.94+.26*pebbles+.17*(detail.b-.5));
    float frost=.33+.72*smoothstep(462.,647.,ds.y)+.272*(soil.g-.4)+.47*(broad.g-.5);
    float blanket=smoothstep(.193,.589,frost+.45*(detail.g-.48));
    vec3 snow=mix(vec3(.564,.71,.854),vec3(1.,.98,.936),.184+.794*spots);
    vec3 crust=texture2D(powder,skew*.295+.042*detail.g).rgb;
    float flake=dot(crust.gb-.5,sunDir.xz);
    snow+=.096*(detail.g-.5)+.071*(soil.r-.5)+.34*(crust.r-.5)+.37*flake;
    snow*=.827+.153*clamp(lit+.421,0.,1.);
    vec3 n=normalize(norm);
    // Snow accumulates on the benches of the valley, leaving broken, exposed rock faces.
    float incline=1.-abs(n.y);
    float slope=smoothstep(.043,.417,incline+.131*(detail.r-.5));
    float ledge=smoothstep(.109,.417,incline+.232*(detail.g-.5));
    vec3 axis=pow(abs(n),vec3(3.));
    axis/=max(.001,axis.x+axis.y+axis.z);
    vec3 p=world*.076;
    vec3 slab=texture2D(outcrop,p.zy).rgb*axis.x+texture2D(outcrop,p.xz).rgb*axis.y+
              texture2D(outcrop,p.xy).rgb*axis.z;
    vec3 schist=mix(vec3(.185,.174,.159),vec3(.557,.542,.514),slab.r);
    schist*=.673+.571*smoothstep(-.21,.56,lit+dot(slab.gb-.5,sunDir.xz)*.739);
    schist*=.663+.48*detail.g+.38*(slab.r-.5);
    float bank=(1.-smoothstep(3.,16.,world.y))*(1.-track);
    color=mix(color*vec3(.829,.935,.96),schist*incident,max(slope,.69*bank));
    color=mix(color,snow,blanket*(1.-.879*ledge)*(1.-.91*bank));
    color=mix(color,ballast*incident,track*(1.-.33*blanket));
    color*=1.-.377*root;
  #endif
  #ifdef AT_SEA
    vec3 heath=mix(vec3(.505,.411,.208),vec3(.267,.373,.172),smoothstep(.21,.733,.6*broad.r+.4*soil.r));
    heath*=.56+.79*soil.r+.38*(detail.b-.38);
    color=mix(color,heath*incident,smoothstep(.4,2.77,world.y)*.688);
    color*=.559+.48*smoothstep(.0,.78,world.y+.35*(detail.g-.5));
    color*=.697+.37*smoothstep(-.156,.41,lit);
    color*=1.-.49*root;
  #endif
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
  #ifdef BY_RAIL
    vec2 gap=max(abs(car-vec2(0.,.644))-vec2(1.1,13.2),0.);
    color*=.35+.65*smoothstep(.01,.804,length(gap));
  #else
  color*=contactShadow(car);
  float front=-car.y-2.36;
  if(front>0. && front<10. && abs(car.x)<4.){
    float wide=.63+.221*front;
    float beam=1.-smoothstep(.12,wide,abs(abs(car.x)-.712));
    float glow=beam*smoothstep(.12,1.57,front)*(1.-smoothstep(2.1,10.,front));
    color+=vec3(.114,.077,.034)*glow*(.21+.79*(1.-spots)+1.4*coast*warmth)*(.4+stones.r);
  }
  #endif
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
uniform float seconds,warmth,coast,mountains,timber;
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
    float distant=texture2D(noise,vec2(atan(ray.x,-ray.z)*.18,h*2.7)+pan*.21).g-.47;
    vec3 sky=texture2D(reflected,clamp(st+vec2(.013*(m+n),wave+chop*(.015+.086*line)+.019*distant),vec2(.002),vec2(.998))).rgb;
    vec3 deep=mix(vec3(.268,.443,.532),vec3(.189,.198,.346),warmth);
    vec3 tint=mix(vec3(.617,.57,.613),vec3(.5,.336,.469),warmth);
    vec2 wind=normalize(sunDir.xz);
    vec2 swell=vec2(dot(world.xz,vec2(-wind.y,wind.x)),dot(world.xz,wind));
    vec2 lace=texture2D(noise,sea*vec2(.048,.169)-pan*.82,-.32).rg-.5;
    float small=sin(3.21*swell.y+lace.x*3.1+seconds*.79+1.9*n);
    float crest=chop+.39*lace.y+.31*distant+.119*small*(1.-smoothstep(1.,4.,fwidth(swell.y)));
    float glitter=smoothstep(.034,.371,crest);
    vec3 seaColor=mix(sky,deep,.31+.37*line)+vec3(.11,.132,.153)*chop;
    // At a grazing angle the reflected disc breaks up into wavelets.
    float farSea=1.-smoothstep(.002,.047,h);
    seaColor=mix(seaColor,tint,.62*farSea);
    float width=.022+.181*h;
    float lateral=sun/(width+.046*abs(crest));
    float track=exp(-lateral*lateral);
    float warm=exp(-sun*4.3);
    float nearby=1.-smoothstep(70.,356.,distance);
    float glare=mix(.109+.96*glitter,.012+1.35*glitter,nearby);
    seaColor+=vec3(.181,.059,.011)*warm;
    seaColor+=vec3(1.09,.711,.336)*track*(glare+.104);
    seaColor+=vec3(.525,.209,.061)*exp(-sun*12.)*(.27+.85*glitter);
    seaColor+=vec3(.093,.046,.039)*farSea;
    float horizon=1.-smoothstep(.001,.012,h);
    seaColor=mix(seaColor,vec3(.849,.576,.523)+vec3(.194,.129,.039)*warm,.38*horizon);
    gl_FragColor=vec4(seaColor,1.);
    return;
  }
  if(timber>0.) {
    color+=vec3(.238,.127,.072)*exp(-19.*sun);
  }else{
    // The lee of the bank is calm. Long, low wave fronts break up the reflection.
    vec2 wind=normalize(sunDir.xz);
    vec2 along=vec2(dot(world.xz,vec2(wind.y,-wind.x)),dot(world.xz,wind));
    float chop=texture2D(noise,along*vec2(.041,.213)-pan*.86).g-.49;
    float small=sin(along.y*3.1+chop*3.4+seconds*.67+n*2.9);
    float swell=.77*n+.44*m+.61*chop+.114*small*(1.-smoothstep(.32,2.4,fwidth(along.y)));
    float crest=smoothstep(-.012,.309,swell);
    float spread=.028+.09*h+.032*abs(swell);
    float band=exp(-sun*sun/(spread*spread));
    float fringe=exp(-10.*sun);
    vec3 shade=mix(vec3(.229,.288,.335),vec3(.164,.244,.402),mountains);
    vec3 blaze=mix(vec3(1.,.633,.194),vec3(1.,.598,.424),mountains);
    vec3 below=mix(waterColor,shade,warmth);
    color=mix(mirror,below,.186+.458*smoothstep(.019,.426,h));
    color+=vec3(.095,.106,.114)*swell;
    color+=blaze*(fringe*(.073+.281*crest)+band*(.08+1.062*crest));
    color+=vec3(.111,.036,.009)*warmth*exp(-3.17*sun);
  }
  gl_FragColor=vec4(color,1.);
}`;

// A small orthographic light view follows the van and the descending sun.
export function canopyShadows(renderer, scene, uniforms, compact) {
  const width = compact ? 768 : 1536;
  const map = new T.WebGLRenderTarget(width, width / 4, {
    format: T.RGFormat,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter
  });
  const camera = new T.OrthographicCamera(-72, 72, 18, -18, 1, 193);
  camera.layers.set(2);
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
      void main() {
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader: 'void main(){ gl_FragColor=vec4(1.,gl_FragCoord.z,0.,1.); }'
  });
  const target = new T.Vector3();
  function update() {
    target.copy(uniforms.vehicle.value);
    target.y += 2;
    camera.position.copy(target).addScaledVector(uniforms.sunDir.value, 97);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // Keep the grid anchored to world texels during the tracking shots.
    const step = 144 / width;
    const snap = (n) => n - Math.round(n / step) * step;
    camera.translateX(snap(camera.matrixWorldInverse.elements[12]));
    camera.translateY(snap(camera.matrixWorldInverse.elements[13]));
    camera.updateMatrixWorld();
    uniforms.treeMatrix.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    scene.overrideMaterial = material;
    renderer.setRenderTarget(map);
    renderer.setClearColor(0, 1);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
  }
  uniforms.shadows.value = map.texture;
  update();
  return {
    update,
    dispose() {
      material.dispose();
      map.dispose();
    }
  };
}
