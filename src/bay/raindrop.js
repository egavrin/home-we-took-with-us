import * as T from '../../vendor/three.module.min.js';
import { group, mesh, HALF_PI as H } from '../camper/workshop.js';
import { rigPoint } from './fleet.js';
import { randomStream, smooth } from '../routes.js';

// A telephoto view through the passenger window supplies the scenery inside
// the moving drop. A lower mip of the same view supplies the distant bokeh.
export function windowBead(camper, compact) {
  const size = compact ? 256 : 512;
  const image = new T.WebGLRenderTarget(size, size, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter
  });
  const scope = new T.PerspectiveCamera(18, 1, 0.074, 1200);
  const glass = group(camper, [0.966, 1.836, -1.471], [0, -H, 0]);
  glass.visible = false;
  const uniforms = { landscape: { value: image.texture }, trail: { value: new T.Vector2() } };
  const mist = new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D landscape;
      uniform vec2 trail;varying vec2 p;
      void main(){
        float x=p.x-trail.x+.00044*sin(187.*(p.y-trail.y));
        float streak=(1.-smoothstep(.0008,.0032,abs(x)))*smoothstep(.0,.004,p.y-trail.y)*(1.-smoothstep(.006,.024,p.y-trail.y));
        vec2 uv=clamp(.5+(p-vec2(0.,trail.y)) * vec2(5.41,6.12),.0,1.);
        uv.x+=.013*streak*tanh(720.*x);
        vec3 b=textureLod(landscape,uv,5.48-.94*streak).rgb;
        float vignette=1.-.28*smoothstep(.011,.047,length(p));
        gl_FragColor=vec4((b*vec3(1.,.98,.951)+vec3(.074,.055,.034))*vignette+.054*streak,1.);
      }`
  });
  mesh(glass, mist, new T.PlaneGeometry(0.31, 0.318), [0, 0, -0.00009]);
  const water = new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 n; varying vec3 shift;
      void main(){
        vec3 p=position;
        p.xy*=1.-.177*max(0.,p.y);
        p.y+=.171*pow(max(p.y,0.),4.);
        n=normalMatrix*normal;
        float pin=1.-smoothstep(.0022,.005,length(modelMatrix[0].xyz));
        shift=pin*vec3(clamp(modelViewMatrix[3].xy*19.,-.45,.45),1.27);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `uniform sampler2D landscape;
      varying vec3 n; varying vec3 shift;
      void main(){
        vec3 normal=normalize(n);
        vec2 ray=normal.xy;
        float rim=1.-smoothstep(.0,.61,normal.z);
        vec2 uv=.5-ray*(.913-.22*dot(ray,ray));
        uv=clamp(uv+shift.xy,.001,.999);
        vec3 c=textureLod(landscape,uv,.42+rim*3.13+shift.z).rgb;
        float edge=pow(1.-max(.0,normal.z),3.);
        vec3 sky=mix(vec3(.091,.123,.149),vec3(.919,.965,.974),smoothstep(-.68,.78,ray.y));
        float highlight=exp(-272.*dot(ray-vec2(-.331,.519),ray-vec2(-.331,.519)));
        highlight+=.638*exp(-731.*dot(ray-vec2(-.193,.558),ray-vec2(-.193,.558)));
        float glint=exp(-179.*pow(abs(length(ray+vec2(.09,.086))-.711),2.))*smoothstep(.09,.72,-ray.y);
        c=mix((c-.39)*1.32+.353,sky,.09+edge*.84);
        c+=highlight*.93+glint*vec3(.437,.396,.303);
        gl_FragColor=vec4(c,1.);
      }`
  });
  const stone = new T.SphereGeometry(1, 48, 36);
  const drop = mesh(glass, water, stone);
  drop.name = 'Bead on the passenger window';
  const pin = new T.SphereGeometry(1, 12, 10);
  const r = randomStream(62382);
  for (let i = 0; i < 176; i++) {
    const x = (r() - 0.5) * 0.11,
      y = (r() - 0.5) * 0.111;
    if (Math.abs(x) < 0.0104 && Math.abs(y) < 0.032) continue;
    const bead = mesh(glass, water, pin, [x, y, 0]);
    const d = 0.00024 + 0.00147 * r() ** 3;
    bead.scale.set(d, d * (1.01 + 0.263 * r()), d * 0.54);
  }
  function frame(t, view) {
    const slip = smooth(7.7, 16.33, t);
    const fall = 0.0034 * slip + 0.0067 * smooth(8.7, 10.36, t) + 0.0151 * smooth(11.53, 15.78, t);
    const x = 0.0014 * Math.sin(slip * 4.691),
      y = 0.014 - fall;
    const elongate = 0.0011 * Math.sin(Math.PI * slip) + 0.00047 * Math.sin(4.2 * t);
    drop.position.set(x, y, 0);
    drop.scale.set(0.0067, 0.00736 + elongate, 0.00423);
    uniforms.trail.value.set(x, y);
    const point = (...args) => rigPoint(camper, ...args);
    scope.position.copy(point(1.039, 1.836 + y, -1.471 + x));
    scope.lookAt(-103.61 + 9.39 * slip, 21.338, 26);
    scope.updateMatrixWorld();
    return view(
      point(0.846, 1.836 + y + 0.0014, -1.472 + 0.0038 * slip),
      point(0.964, 1.836 + 0.0074 - 0.0128 * slip, -1.471 + x),
      19.71 - 2.745 * slip
    );
  }
  return { image, scope, glass, frame };
}
