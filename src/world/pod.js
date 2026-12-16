import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import { TAU, assemble, group, oval, surface, tube } from '../camper/workshop.js';

// The bow wave, mirrored body and surface ripples all use the same swimming phase.
function dolphin(scene, m, uniforms) {
  const skin = new T.ShaderMaterial({
    uniforms: { ...uniforms, beat: { value: 0 } },
    side: T.DoubleSide,
    vertexShader: `
      uniform float beat;
      uniform bool submergedView;
      varying vec3 world,n,body;
      void main(){
        body=position;
        float tail=smoothstep(.18,1.52,body.z);
        vec3 p=body;
        p.y+=tail*(.156*sin(beat-1.6*body.z)-.047);
        world=(modelMatrix*vec4(p,1.)).xyz;
        n=mat3(modelMatrix)*normal;
        vec3 image=world;
        if(submergedView)image.y*=.751;
        gl_Position=projectionMatrix*viewMatrix*vec4(image,1.);
      }`,
    fragmentShader: `
      uniform vec3 sunDir;
      uniform bool submergedView;
      uniform float warmth;
      uniform sampler2D swell;
      varying vec3 world,n,body;
      void main(){
        float level=(texture2D(swell,world.xz/24.).r-.5)*.243;
        float depth=level-world.y;
        if(submergedView ? depth<-.02 : depth>0.)discard;
        vec3 eye=normalize(cameraPosition-world);
        vec3 normal=normalize(n);
        if(dot(normal,eye)<0.) normal=-normal;
        float belly=1.-smoothstep(-.242,.003,body.y+.056*sin(4.5*body.z)+.29*smoothstep(.58,1.32,body.z)+.181*smoothstep(.258,.414,abs(body.x)));
        float cheek=1.-smoothstep(.004,.095,abs(body.y+.036-.096*sin(body.z*2.7)));
        vec3 base=mix(vec3(.091,.213,.276),vec3(.59,.707,.742),belly);
        float flank=abs(body.y-.065-.083*sin(3.13*body.z+.33));
        float flankMark=(1.-smoothstep(.049,.176,flank))*smoothstep(-1.07,-.62,body.z);
        base=mix(base,vec3(.482,.478,.394),flankMark*(1.-smoothstep(-.4,.15,body.z))*.72);
        base+=vec3(.101,.158,.172)*cheek;
        float streak=abs(body.y-.024+.061*sin((body.z+.91)*4.81));
        float eyeMask=(1.-smoothstep(.016,.052,streak))*(1.-smoothstep(-.749,-.442,body.z));
        base*=1.-.56*eyeMask;
        base*=1.-.191*smoothstep(.249,.361,body.y);
        float gloss=pow(1.-clamp(dot(normal,eye),0.,1.),2.6);
        float sky=smoothstep(-.31,.53,normal.y);
        vec3 c=base*(.64+.47*sky)+vec3(.263,.302,.437)*(.096+.398*sky);
        c+=vec3(.37,.478,.648)*gloss;
        c+=vec3(.661,.373,.243)*pow(max(0.,dot(normal,normalize(eye+sunDir))),18.);
        c+=vec3(.452,.513,.643)*pow(max(0.,dot(normal,normalize(eye+vec3(.24,.969,.036)))),52.);
        c*=mix(vec3(1.,.964,.904),vec3(.82,.948,1.),warmth);
        if(submergedView){
          float shimmer=texture2D(swell,world.xz*.499).a;
          c=mix(c*vec3(.574,.907,.986),vec3(.021,.291,.349),smoothstep(.01,.695,depth)*.63);
          c*=.822+.324*shimmer;
          gl_FragColor=vec4(c,exp(-max(0.,depth)*1.991)*(1.-smoothstep(.84,1.52,depth)));
        }else gl_FragColor=vec4(c,1.);
      }`
  });
  const form = group(scene);
  // Longitudinal section. Each point gives distance along the spine, beam and vertical offset.
  const profile = new T.CatmullRomCurve3(
    [
      [-1.365, 0.004, -0.055],
      [-1.331, 0.044, -0.051],
      [-1.198, 0.055, -0.049],
      [-1.116, 0.081, -0.018],
      [-1.053, 0.129, 0.033],
      [-0.96, 0.201, 0.039],
      [-0.724, 0.246, 0.027],
      [-0.456, 0.27, 0.029],
      [-0.123, 0.277, 0.033],
      [0.311, 0.242, 0.033],
      [0.626, 0.176, 0.018],
      [1.047, 0.082, 0.003],
      [1.223, 0.049, 0.004],
      [1.359, 0.027, 0.008],
      [1.411, 0.004, 0.001]
    ].map((p) => new T.Vector3(...p))
  );
  surface(form, skin, 66, 23, (u, v) => {
    const { x: z, y: r, z: y } = profile.getPoint(u);
    return [r * Math.sin(v * TAU), y + 1.062 * r * Math.cos(v * TAU), z];
  });
  // Swept dorsal fin, pectorals and a split horizontal tail.
  surface(form, skin, 17, 14, (u, v) => [
    0.058 * (1 - u) * Math.sin(v * TAU),
    0.213 + 0.35 * u,
    0.22 + 0.226 * u + 0.246 * (1 - u ** 0.64) * Math.cos(v * TAU)
  ]);
  for (const s of [-1, 1]) {
    surface(form, skin, 16, 12, (u, v) => [
      s * (0.159 + 0.365 * u),
      -0.061 - 0.198 * u + 0.034 * (1 - u) * Math.sin(v * TAU),
      -0.545 + 0.389 * u + 0.178 * (1 - u ** 1.5) * Math.cos(v * TAU)
    ]);
    surface(form, skin, 21, 12, (u, v) => [
      s * (0.009 + 0.429 * u),
      0.03 * Math.sin(u * 2.1) + 0.04 * (1 - u) * Math.sin(v * TAU),
      1.316 + 0.292 * u ** 1.66 + 0.147 * (1 - u ** 1.61) * Math.cos(v * TAU)
    ]);
    oval(form, m.charcoal, [s * 0.207, 0.028, -0.916], [0.023, 0.022, 0.03], null, 10);
    oval(form, m.trim, [s * 0.228, 0.034, -0.922], [0.004, 0.005, 0.006], null, 5);
    tube(
      form,
      m.charcoal,
      [
        [0.039 * s, -0.067, -1.337],
        [0.055 * s, -0.071, -1.21],
        [0.105 * s, -0.057, -1.088],
        [0.162 * s, -0.043, -1.014]
      ],
      0.004
    );
  }
  assemble(form, 'Common dolphin', false);
  for (const o of form.children) {
    o.castShadow = false;
    o.layers.enable(1);
    if (o.material === skin) o.layers.enable(4);
  }
  return { form, beat: skin.uniforms.beat };
}

// The pod joins the boat past the western arch, where the seabed drops away.
export function pod(scene, m, path, uniforms) {
  const family = [
    [4.882, 2.95, 69.33, 6.293, 0.945],
    [7.214, 0.521, 70.69, 6.817, 0.745],
    [5.49, -2.62, 72.11, 7.53, 0.963]
  ];
  uniforms.swimmers = { value: family.map(() => new T.Vector4()) };
  uniforms.submergedView = { value: false };
  uniforms.podVisible = { value: false };
  const dives = family.map(([d, offset, crest, period, size], i) => {
    const { form, beat } = dolphin(scene, m, uniforms);
    const ripple = uniforms.swimmers.value[i];
    form.scale.setScalar(size);
    return (t, s, active) => {
      const cycle = ((t - crest) * TAU) / period;
      const theta = 0.19 * t + i;
      const along = s + offset + 1.327 * Math.sin(theta);
      const forward = path
        .at(along + 8)
        .sub(path.at(along - 8))
        .normalize();
      const p = path.at(along);
      const side = d + 0.84 * Math.cos(t * 0.266 + i) + 0.0007 * (s - 219) ** 2;
      const x = p.x - forward.z * side,
        z = p.z + forward.x * side;
      const rise = Math.cos(cycle);
      const height = size * (1.463 * rise - 0.993) - (1 - active) * 3.3;
      form.visible = height > -2.11;
      uniforms.podVisible.value ||= form.visible;
      form.position.set(x, height, z);
      const yaw = Math.atan2(-forward.x, -forward.z);
      form.rotation.set(
        -0.421 * Math.sin(cycle),
        yaw + 0.054 * Math.sin(theta),
        0.118 * Math.sin(theta),
        'YXZ'
      );
      beat.value = 4.62 * t + crest;
      ripple.set(
        x,
        z,
        active * smooth(-0.52, 0.01, height) * (1 - 0.42 * smooth(0.031, 0.641, height)),
        size
      );
    };
  });
  return (t, meters) => {
    const s = meters - Math.floor(meters / path.length) * path.length;
    uniforms.podVisible.value = false;
    const active = smooth(141, 167, s) * (1 - smooth(265, 292, s));
    for (const dive of dives) dive(t, s, active);
  };
}
