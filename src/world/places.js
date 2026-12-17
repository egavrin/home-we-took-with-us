import * as T from '../../vendor/three.module.min.js';
import { buildingLight, bayAir, camperShadow, harbourLight } from './light.js';

const vertexShader = /* glsl */ `
varying vec3 world,norm;
varying vec2 st;
void main(){
  mat4 transform=modelMatrix;
  #ifdef USE_INSTANCING
    transform*=instanceMatrix;
  #endif
  world=(transform*vec4(position,1.)).xyz;
  norm=mat3(transform)*normal;
  st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;

const fragmentShader =
  buildingLight +
  harbourLight +
  bayAir +
  camperShadow +
  /* glsl */ `
uniform vec3 tint;
uniform sampler2D oak,bark,gneiss,hay;
uniform float barkAmount, snow, wet;
uniform sampler2D masonry,siding,slates;
varying vec3 world,norm;
varying vec2 st;
void main(){
  if(coast>.5 && world.y<0.) discard;
  if(world.y<0.)discard;
  vec3 n=normalize(norm);
  float cover=mix(canopy(world,1.34),.84,smoothstep(3.,8.,world.y));
  float lit=dot(n,sunDir)*.5+.5;
  float grain=texture2D(oak,st*vec2(.39,.718)).r;
  vec3 col=tint*(.85+.376*grain);
  col=mix(col,texture2D(bark,st*vec2(1.34,2.1)).rgb*tint,min(barkAmount,1.));
  if(barkAmount>1.5&&barkAmount<2.5){
    vec2 uv=world.xy*.185+world.zy*vec2(.169,.037);
    vec3 surface=texture2D(gneiss,uv).rgb;
    float course=fract(world.y*1.82);
    vec2 joint=abs(fract(vec2(world.x*.95+world.z*.955+.46*floor(world.y*1.82),course))-.5);
    float pointing=smoothstep(.441,.493,max(joint.x,joint.y));
    col=tint*(.352+1.21*surface)*(.836+.121*pointing);
  }
    if((barkAmount>1.5 && barkAmount<2.5)||barkAmount>6.5){
      // Keep courses level across rotated cottages and all thirteen arches.
      vec3 u = abs(n.y)>.998 ? vec3(1.,0.,0.) : normalize(vec3(n.z,0.,-n.x));
      vec3 v=cross(n,u);
      vec2 uv=vec2(dot(world,u),dot(world,v));
      float stain=texture2D(noise,world.zy*.087+world.xy*.041).g;
      vec3 tile;
      if(barkAmount<2.5){
        tile=texture2D(masonry,uv*.253+vec2(.093*floor(world.y*.253),0.)).rgb;
        col=tint*(.126+1.49*tile.r);
        col*=.648+.37*smoothstep(.04,1.02,world.y-.26*stain);
        col*=.82+.31*stain;
      }else if(barkAmount<7.5){
        tile=texture2D(siding,uv*vec2(.376,.589)).rgb;
        col=tint*(.258+1.41*tile.r)*(.857+.268*stain);
      }else{
        tile=texture2D(slates,uv*.313).rgb;
        col=tint*(.171+1.624*tile.r);
      }
      n=normalize(n+(u*(tile.g-.5)+v*(tile.b-.5))*2.4);
      lit=dot(n,sunDir)*.5+.5;
      cover=min(cover,canopy(world,1.1)*.84+.16);
    }
  col*=mix(vec3(.547,.653,.745),vec3(1.25,1.078,.848),lit*lit*cover);
  col*=.898+.193*n.y;
  if(barkAmount<.5)col*=1.11;
  if(barkAmount>2.5&&barkAmount<3.5){
    vec3 grain=texture2D(oak,vec2(world.z*.41,world.x*.097)).rgb;
    float band=texture2D(noise,world.xz*.17).g;
    col=tint*(grain*.874+.38)*(.69+.26*band+.27*cover);
    col*=1.-.33*sunBlocked(world)*cover;
    col*=contactShadow(underCar(world.xz));
      vec3 plank=texture2D(siding,world.zx*vec2(.38,.576)).rgb;
      col*=.43+.973*plank.r+.417*plank.g;
      col*=mix(vec3(.45,.53,.58),vec3(1.13,1.07,1.),smoothstep(.15,.83,world.y));
  }
  if(barkAmount>3.5&&barkAmount<4.5){
    float rim=sin(3.14159265*st.x);
    float sheen=smoothstep(-.4,.95,dot(n,sunDir));
    col=tint*vec3(1.09,1.05,.961)*(.686+.196*rim+.22*sheen+.049*n.y);
    col+=vec3(.12,.06,.018)*rim*max(n.y,0.);
  }
  if(barkAmount>4.5&&barkAmount<6.5){
    float grain=texture2D(noise,st*vec2(.52,1.82)).b;
    vec3 fibre=texture2D(hay,st*vec2(1.73,.67)).rgb;
    col=tint*(grain*.325+fibre*.826+.371)*(.662+.28*lit+.2*n.y);
  }
    float dusk=smoothstep(.19,.854,warmth);
    col*=mix(vec3(1.034,1.017,.979),vec3(1.148,.831,.649),dusk);
    if(barkAmount>5.5&&barkAmount<6.5){
      vec3 ray=normalize(world-cameraPosition);
      vec3 view=reflect(ray,n);
      float silk=texture2D(noise,view.xy*.427+world.xy*.032).g;
      vec3 sky=mix(vec3(.114,.205,.226),vec3(.643,.718,.807),smoothstep(.002,.871,view.y+.317*silk));
      float curtains=.61+.37*texture2D(noise,vec2(world.x+world.z,world.y*.31)*.72).g;
      vec3 lamplight=mix(vec3(.994,.671,.371),vec3(1.37,.943,.408),curtains);
      float lit=smoothstep(.127,.727,warmth+.251*curtains);
      if(world.y>28.28 && distance(world.xz,vec2(-99.,26.))<1.173) lit*=harbourRay.w;
      float pane=1.-.33*length(2.*st-1.);
      col=mix(sky,lamplight,lit)*(.656+.477*pane);
      col*=1.+vec3(.86,.43,.042)*night;
    }
    if(barkAmount<5.5||barkAmount>6.5){
      float top=smoothstep(.282,.734,normalize(norm).y+.21*(grain-.5));
      float sheen=pow(max(0.,dot(reflect(normalize(world-cameraPosition),n),sunDir)),21.);
      col=col*(1.-.213*wet)+vec3(.31,.259,.183)*wet*top*sheen;
      col=mix(col,mix(vec3(.559,.647,.76),vec3(.996,.951,.887),cover*lit)*(.854+.265*grain),snow*top);
    }
    col+=passingLight(world)*vec3(.978,.556,.172)*(.128+.943*col);
    gl_FragColor=vec4(airlight(col,world),1.);
}`;

export function palettes(uniforms) {
  const planks = 7;
  function surface(color, material = 0) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      uniforms: {
        ...uniforms,
        tint: { value: new T.Color(color).convertLinearToSRGB() },
        barkAmount: { value: material }
      }
    });
  }
  return {
    verdigris: surface(0x169575, 8),
    brass: surface(0xe4b65e, 4),
    chalk: surface(0xf8eee0, 2),
    oxide: surface(0xb53223, 2),
    poppy: surface(0xf33d20, 4),
    rust: surface(0xb72d19, 4),
    canvas: surface(0xfff1ca, 4),
    gold: surface(0xffab29, 4),
    straw: surface(0xe4b060, 5),
    twine: surface(0xb38b5e),
    deck: surface(0xb69b77, 3),
    pine: surface(0xb78a60),
    bark: surface(0xf5dfcc, 1),
    silvery: surface(0xb8a079),
    dark: surface(0x513825),
    paint: surface(0x3c7881, planks),
    trim: surface(0xf6e3ba),
    oak: surface(0x805034, planks),
    brick: surface(0xa84628, planks),
    slate: surface(0x4c5262, 8),
    window: surface(0xffcd6a),
    lamp: surface(0xffdc87, 6),
    ochre: surface(0xde8f46, planks),
    stone: surface(0xa58b70, 2),
    trimStone: surface(0xdac6a0, 2),
    bronze: surface(0xa66c38),
    iron: surface(0x405253),
    scarlet: surface(0xff4728),
    ivory: surface(0xffefd0),
    charcoal: surface(0x272d37),
    roof: surface(0x6a7281),
    railGlass: surface(0x3e6479)
  };
}
