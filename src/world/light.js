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

// The lantern shaft, window reflections and passing pool of light all use one bearing.
export const harbourLight = /* glsl */ `
uniform vec4 harbourRay;
float passingLight(vec3 world){
  if(harbourRay.z<=.001) return 0.;
  vec3 d=world-vec3(-99.,29.44,26.);
  float along=dot(d.xz,harbourRay.xy);
  float across=dot(d.xz,vec2(harbourRay.y,-harbourRay.x));
  float width=1.16+.066*max(0.,along);
  float circle=length(vec2(across, .65*(d.y+.099*along)))/width;
  return harbourRay.z*(1.-smoothstep(.07,1.08,circle))*smoothstep(2.,11.,along)*(1.-smoothstep(202.,246.,along));
}
`;

export const bayAir = /* glsl */ `
uniform float seconds,night,overcast,haze;
vec3 airlight(vec3 c,vec3 p){
  vec3 ray=p-cameraPosition;
  float r=length(ray);
  float glare=pow(max(0.,dot(ray/r,sunDir)),7.);
  float layer=1.-smoothstep(4.,44.,p.y);
  float moisture=haze*(.0017+.0043*layer)+.00131*overcast;
  float strength=1.-exp(-r*(.00085+.000729*glare+moisture));
  vec3 horizon=mist+vec3(.195,.096,.029)*glare*(1.-night);
  float cloud=smoothstep(.72,.93,texture2D(noise,p.xz*.00162+seconds*.0004).r);
  // Mist pools between the low islands. Backlight catches the lowest band first.
  float bank=1.-smoothstep(1.9,22.4+5.1*cloud,p.y);
  float veil=(.044+.144*cloud)*smoothstep(76.,341.,r)*(1.-smoothstep(11.,52.,p.y));
  veil+=bank*smoothstep(47.,194.,r)*(.091+.182*glare)*(1.-night);
  float shaft=glare*glare*glare*(1.-overcast)*(1.-night);
  horizon+=vec3(.182,.147,.072)*shaft;
  c=mix(c,c*vec3(.41,.545,.766)+vec3(.014,.024,.051),night);
  c=mix(c,c*vec3(.692,.765,.891)+vec3(.039,.042,.063),.89*overcast);
  float scatter=glare*warmth*(1.-night)*(1.-overcast)*(1.-exp(-r*.022));
  c+=vec3(.183,.082,.021)*scatter+vec3(.098,.071,.032)*shaft*smoothstep(6.,121.,r);
  return mix(c,horizon,min(.995,strength+veil));
}
`;

export const buildingLight =
  shadowCoordinates +
  /* glsl */ `
uniform vec3 mist, sunDir;
uniform float warmth, coast;
uniform sampler2D noise;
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

export const groundVertex = /* glsl */ `
varying vec3 world, norm;
varying vec2 ds;
varying vec4 ndc;
#ifdef LAYBYS
attribute float inset;
varying float bypass;
#endif
void main(){
  #ifdef LAYBYS
    bypass=inset;
  #endif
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
