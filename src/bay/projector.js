import { stitchStar } from './mending.js';
import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  disk,
  ring,
  oval,
  surface,
  tube,
  assemble,
  V,
  HALF_PI as H,
  TAU
} from '../camper/workshop.js';
import { study } from './album.js';
import { lampGlow } from '../world/coast.js';
import { smooth } from '../routes.js';
const { sin, cos, PI } = Math;

// The shadow is the silhouette seen from the bulb, including ear bones, ears
// of the toy, and the moth's two beating wings. Do not copy their animation.
function projectorView(scene, rig, parts, at, indoor, compact) {
  const n = compact ? 320 : 640;
  const image = new T.WebGLRenderTarget(n, n, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true
  });
  const eye = new T.PerspectiveCamera(indoor ? 69 : 71, 1, 0.031, indoor ? 1.071 : 5.594);
  const channel = indoor ? 6 : 5;
  eye.layers.set(channel);
  for (const item of parts)
    item.traverse((o) => {
      if (o.isMesh) o.layers.enable(channel);
    });
  const transform = { value: new T.Matrix4() };
  const ink = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
  function project(renderer) {
    rig.updateWorldMatrix(true, false);
    eye.position.set(...at).applyMatrix4(rig.matrixWorld);
    eye.quaternion.copy(rig.quaternion);
    if (indoor) eye.rotateY(PI);
    eye.updateMatrixWorld(true);
    transform.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    const alpha = renderer.getClearAlpha(),
      target = renderer.getRenderTarget();
    const flags = parts.map((o) => o.visible);
    parts.forEach((o) => (o.visible = true));
    scene.overrideMaterial = ink;
    renderer.setRenderTarget(image);
    renderer.setClearAlpha(0);
    renderer.clear();
    renderer.render(scene, eye);
    scene.overrideMaterial = null;
    renderer.setRenderTarget(target);
    renderer.setClearAlpha(alpha);
    parts.forEach((o, i) => (o.visible = flags[i]));
  }
  return { image, transform, project, ink };
}

function clothMaterial(projection, maps, u, face, indoor) {
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: indoor ? { CURTAIN: 1 } : {},
    uniforms: {
      weave: { value: maps.knit },
      grain: { value: maps.powder },
      roll: u.windTime,
      breeze: u.breeze,
      night: u.night,
      lightMatrix: projection.transform,
      mask: { value: projection.image.texture },
      lit: { value: 0 },
      picture: { value: face },
      next: { value: face },
      blend: { value: 0 },
      upside: { value: 0 },
      wash: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec4 litPoint;
      varying vec2 st;
      varying float shape;
      uniform mat4 lightMatrix;
      uniform float roll,breeze;
      void main(){
        st=uv;
        vec3 p=position;
        #ifndef CURTAIN
          float billow=sin(uv.x*3.14159)*sin(uv.y*3.14159);
          p.z+=billow*(.067*sin(uv.y*7.+uv.x*9.+roll*.974)+.018*cos(roll*1.35-uv.y*14.))*breeze;
        #endif
        shape=p.z;
        vec4 world=modelMatrix*vec4(p,1.);
        litPoint=lightMatrix*world;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 litPoint;
      varying vec2 st;
      varying float shape;
      uniform sampler2D mask,weave,grain,picture,next;
      uniform float lit,night,blend,upside,wash;
      float seam(float f) {
        float w=max(.0014,.66*fwidth(f));
        return 1.-smoothstep(.0,w,abs(f));
      }
      void main(){
        vec2 lightUV=(litPoint.xy/litPoint.w)*.5+.5;
        float shadow=textureLod(mask,lightUV,1.58).a*.32;
        for(int i=0;i<8;i++){
          float a=float(i)*.785398;
          shadow+=.085*textureLod(mask,lightUV+.0031*vec2(sin(a),cos(a)),1.62).a;
        }
        vec2 l=st-.5;
        float cloth=texture2D(weave,st*vec2(4.29,2.44)).r;
        float fleck=texture2D(grain,st*vec2(2.84,1.85)).g;
        float fade=min(min(st.x,1.-st.x),min(st.y,1.-st.y));
        float hem=.841+.159*smoothstep(.011,.026,fade);
        hem*=1.-.199*(seam(fade-.019)+seam(fade-.024));
        float falloff=exp(-dot(l,l)*1.95);
        vec3 c;
        #ifdef CURTAIN
          c=mix(vec3(.39,.219,.146),vec3(1.,.823,.489),falloff*lit+.08);
          c*=.936+.039*sin(93.*st.x+st.y*.727)+.053*sin(42.*st.x);
          c*=mix(vec3(1.),vec3(.39,.33,.41),shadow*lit);
          c*=.886+.214*cloth;
        #else
          vec2 uv0=(st-.5)*vec2(1.09,1.089)+.5;
          vec3 a=pow(texture2D(picture,mix(uv0,1.-uv0,upside)).rgb,vec3(.46));
          vec3 b=pow(texture2D(next,uv0).rgb,vec3(.46));
          vec3 film=mix(mix(a,b,blend),vec3(1.,.867,.629),wash);
          vec3 warm=vec3(1.087,.943,.814);
          film=mix(film*warm,vec3(1.,.78,.52),.136);
          vec3 canvas=mix(vec3(.856,.706,.523),vec3(.476,.372,.338),night);
          float aperture=1.-smoothstep(.459,.483,max(abs(l.x)*.993,abs(l.y)));
          c=mix(canvas,film*(.827+.236*falloff),lit*aperture);
          c+=lit*vec3(.176,.099,.034)*falloff;
          c*=mix(vec3(1.),vec3(.27,.294,.388),lit*shadow*.942);
          float thread=seam(st.y+.123*st.x-.398)+seam(st.y+.108*st.x-.756);
          c*=1.-.153*thread;
          c*=.901+.165*cloth+.052*fleck+.02*sin(52.*st.x+4.*st.y)+.043*sin(15.*st.x+2.9*st.y);
          c*=.936+shape*.692;
        #endif
        gl_FragColor=vec4(c*hem,1.);
      }
    `
  });
  return material;
}

function fabric(root, m, mat) {
  const hem = group(root);
  for (const s of [-1, 1]) {
    bar(root, m.timber, [s * 2.636, -0.225, 0.013], [s * 2.576, 3.588, 0.013], 0.071, 0.056, 14);
    bar(root, m.timber, [s * 2.669, 0.08, 0.966], [s * 2.585, 2.33, -0.073], 0.049, 0.039);
    bar(root, m.cord, [s * 2.574, 3.248, 0], [s * 3.645, 0, -0.941], 0.01);
    bar(root, m.oak, [s * 3.645, -0.172, -0.941], [s * 3.647, 0.225, -0.921], 0.038);
    for (const y of [0.17, 3.251]) {
      for (let k = 0; k < 6; k++)
        ring(
          root,
          m.cord,
          [s * 2.578, y + 0.021 * k, 0.013],
          0.079 - 0.003 * sin(k),
          0.013,
          [H + 0.071 * k, 0, 0.138],
          15
        );
    }
    for (let i = 0; i <= 7; i++) {
      const y = 0.244 + i * 0.408;
      ring(hem, m.brass, [s * 2.331, y, 0.023], 0.046, 0.01, null, 14);
      tube(
        hem,
        m.cord,
        [
          [s * 2.323, y, -0.021],
          [s * 2.331, y, 0.041],
          [s * 2.563, y - 0.029, 0.089],
          [s * 2.664, y, -0.026],
          [s * 2.428, y + 0.03, -0.05],
          [s * 2.327, y, -0.015]
        ],
        0.012,
        true,
        16,
        5
      );
    }
  }
  bar(root, m.timber, [-2.814, 3.29, -0.017], [2.807, 3.297, -0.017], 0.065, 0.047, 12);
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.419;
    ring(hem, m.brass, [x, 3.075, 0.019], 0.048, 0.0087);
    tube(
      hem,
      m.cord,
      [
        [x, 3.066, -0.017],
        [x, 3.07, 0.06],
        [x + 0.062, 3.317, 0.067],
        [x + 0.041, 3.38, -0.045],
        [x, 3.255, -0.071],
        [x, 3.056, -0.02]
      ],
      0.012,
      true,
      15,
      5
    );
  }
  const corner = group(hem, [1.912, 0.556, 0.083], [0, 0, -0.131]);
  stitchStar(corner, m);
  assemble(hem, 'Lacing, brass eyes and mended corner', false);
  surface(hem, mat, 73, 44, (x, y) => {
    const d = sin(x * PI) * sin(y * PI);
    return [
      (x - 0.5) * (4.802 - 0.021 * sin(PI * y)),
      0.157 + 2.989 * y - 0.047 * sin(PI * x),
      0.006 + d * (0.029 * sin(x * 38 + y * 4) - 0.082 + 0.017 * cos(12 * y + 3 * x))
    ];
  });
  return hem;
}

function lampStand(root, m) {
  const casework = group(root);
  block(casework, m.oak, [0, 0.138, 0.26], [0.638, 0.258, 0.718], 0.023);
  block(casework, m.timber, [0, 0.267, 0.26], [0.664, 0.043, 0.733], 0.015);
  for (const s of [-1, 1]) {
    block(casework, m.brass, [0.273 * s, 0.137, 0.261], [0.04, 0.302, 0.734], 0.008);
    bar(casework, m.dark, [0.286 * s, 0.158, 0.646], [0.286 * s, 0.116, 0.646], 0.022);
    bar(casework, m.brass, [s * 0.164, 0.228, 0.61], [s * 0.164, 0.183, 0.674], 0.009);
  }
  bar(casework, m.brass, [-0.164, 0.183, 0.674], [0.164, 0.183, 0.674], 0.01);
  block(casework, m.black, [0, 0.43, 0.294], [0.318, 0.287, 0.486], 0.034);
  for (let i = 0; i < 9; i++) block(casework, m.dark, [0, 0.375 + 0.015 * i, 0.539], [0.219, 0.009, 0.009]);
  for (let i = 0; i < 4; i++) block(casework, m.brass, [0, 0.583, 0.142 + 0.091 * i], [0.267, 0.012, 0.014]);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 7; k++)
      block(casework, m.brass, [s * 0.161, 0.423, 0.177 + 0.047 * k], [0.008, 0.136, 0.013], 0.002);
    disk(casework, m.dark, [s * 0.176, 0.435, 0.352], 0.061, 0.043, [0, 0, H]);
    for (let k = 0; k < 5; k++)
      disk(
        casework,
        m.brass,
        [s * 0.198, 0.435 + 0.046 * sin(k * 1.257), 0.352 + 0.046 * cos(k * 1.257)],
        0.0078,
        0.01,
        [0, 0, H],
        0.0078,
        8
      );
  }
  disk(casework, m.dark, [0, 0.454, -0.031], 0.076, 0.234, [H, 0, 0]);
  disk(casework, m.brass, [0, 0.454, -0.148], 0.078, 0.034, [H, 0, 0]);
  disk(casework, m.lens, [0, 0.454, -0.168], 0.064, 0.017, [H, 0, 0]);
  bar(casework, m.black, [0, 0.51, 0.288], [0, 0.824, 0.072], 0.028);
  bar(casework, m.black, [0, 0.513, 0.333], [0, 0.797, 0.554], 0.026);
  assemble(casework, 'Travelling projector and tin');
  return [0, 1].map((i) => {
    const wheel = group(root, [0, i ? 0.803 : 0.833, i ? 0.557 : 0.085]);
    disk(wheel, m.dark, [0, 0, 0], 0.212, 0.103, [0, 0, H]);
    for (const s of [-1, 1]) {
      disk(wheel, m.brass, [0.062 * s, 0, 0], 0.225, 0.014, [0, 0, H], 0.225, 42);
      disk(wheel, m.black, [0.077 * s, 0, 0], 0.034, 0.017, [0, 0, H]);
      ring(wheel, m.brass, [0.079 * s, 0, 0], 0.037, 0.005, [0, H, 0], 20);
      for (let j = 0; j < 6; j++) {
        const a = (TAU * j) / 6;
        disk(wheel, m.black, [0.071 * s, 0.138 * sin(a), 0.138 * cos(a)], 0.052, 0.008, [0, 0, H], 0.052, 18);
      }
    }
    return assemble(wheel, 'Film reel', false);
  });
}

function cone(parent, source) {
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { lit: source },
    vertexShader: `
      varying float dist;
      void main(){
        dist=position.z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform float lit;
      varying float dist;
      void main(){
        float density=.36*exp(-2.78*dist)+.015;
        gl_FragColor=vec4(1.,.745,.341,lit*density);
      }
    `
  });
  const beam = surface(parent, material, 37, 8, (x, v) => {
    const a = TAU * x;
    return [(v * 2.206 + 0.052) * cos(a), 0.356 + v * 1.201 + (v * 1.328 + 0.052) * sin(a), v * 5.047];
  });
  // The barrel points towards local −Z. Distance in the shader remains positive.
  beam.scale.z = -1;
  beam.position.z = -0.135;
  return beam;
}

export function projectionist({ scene, stage, camper, dog, moth, maps, u, m, route, compact }) {
  const projector = projectorView(scene, stage, [dog.root, moth], [0, 0.356, 5.047], false, compact);
  const latest = route.sketch === 'paint' ? 'flower' : route.sketch || 'rain';
  const first = route.endless ? latest : 'rain';
  const pages = [...new Set([first, 'wings', latest, 'depot', 'apples'])]
    .slice(0, 3)
    .map((key) => study(key));
  const saved = [...pages, projector.image, projector.ink];
  const last = route.endless ? maps.flower : maps[route.id];
  const mat = clothMaterial(projector, maps, u, pages[0], false);
  const screen = fabric(stage, m, mat),
    desk = group(stage, [0, 0, 5.182]);
  const housing = group(desk);
  housing.scale.setScalar(0.78);
  const reels = lampStand(housing, m);
  const lens = oval(housing, lampGlow(mat.uniforms.lit), [0, 0.457, -0.211], [0.336, 0.327, 0.278], null, 24);
  lens.renderOrder = 2;
  const beam = cone(desk, mat.uniforms.lit);
  const local = new T.PointLight(0xffac55, 0, 5.74, 1.72);
  local.position.set(0.148, 1.313, 2.567);
  stage.add(local);
  const amber = new T.PointLight(0xffa93b, 0, 4.269, 1.71);
  amber.position.set(0.158, 0.529, -0.435);
  desk.add(amber);
  function set(t) {
    const lit = smooth(81.67, 85, t) * (1 - smooth(157.4, 161, t));
    const q = smooth(28, 44.3, t);
    screen.scale.y = 0.035 + 0.965 * q;
    screen.position.y = 0.12 * (1 - q);
    const v = mat.uniforms;
    v.lit.value = lit;
    let a = pages[0],
      b = pages[1];
    let change = smooth(110.42, 113.04, t);
    v.upside.value = first === 'rain' ? 1 : 0;
    if (t >= 113.04) {
      v.upside.value = 0;
      a = pages[1];
      b = pages[2];
      change = smooth(122.49, 124.59, t);
    }
    if (t >= 124.59) {
      a = pages[2];
      b = last;
      change = smooth(135.413, 138.643, t);
    }
    v.blend.value = change;
    v.picture.value = a;
    v.next.value = b;
    v.wash.value = 0.64 * smooth(142.61, 150.13, t);
    local.intensity = 3.817 * lit;
    amber.intensity = 1.495 * lit;
    const pool = stage.localToWorld(V(0.161, 0.396, 2.917));
    u.showLight.value.set(pool.x, pool.y, pool.z, lit);
    m.lens.emissiveIntensity = 0.08 + lit * 4.77;
    beam.visible = lit > 0.001;
    const run = Math.max(0, Math.min(76.5, t - 82.71));
    reels[0].rotation.x = -1.477 * run;
    reels[1].rotation.x = -1.736 * run;
    return lit;
  }
  let lamp = null,
    linen = null;
  if (!route.endless) {
    const plush = camper.getObjectByName('Plush passengers');
    lamp = projectorView(scene, camper, [plush], [-0.181, 1.123, 0.195], true, compact);
    saved.push(lamp.image, lamp.ink);
    const shade = clothMaterial(lamp, maps, u, last, true);
    linen = group(camper);
    const curtain = surface(linen, shade, 113, 22, (x, y) => [
      (x - 0.5) * 1.379,
      1.292 + 0.681 * y + 0.009 * sin(18 * x),
      1.946 + 0.017 * sin(40 * x) + 0.012 * cos(32 * x + y * 0.66)
    ]);
    curtain.renderOrder = 1;
    const torch = group(linen, [-0.181, 1.123, 0.176]);
    disk(torch, m.brass, [0, 0, -0.077], 0.043, 0.156, [H, 0, 0]);
    disk(torch, m.dark, [0, 0, 0.023], 0.061, 0.072, [H, 0, 0], 0.045);
    disk(torch, m.lens, [0, 0, 0.062], 0.054, 0.012, [H, 0, 0]);
    for (const h of [-0.118, -0.103, -0.088]) ring(torch, m.dark, [0, 0, h], 0.043, 0.003);
    const reading = new T.PointLight(0xffb459, 0, 1.68, 1.67);
    reading.position.set(-0.181, 1.175, 0.436);
    camper.add(reading);
    lamp.turnOn = (t) => {
      linen.visible = t > 157;
      const on = smooth(158, 161.41, t);
      shade.uniforms.lit.value = on;
      reading.intensity = 0.192 * on;
    };
  }
  return { projector, lamp, saved, desk, lights: [amber, local], set };
}
