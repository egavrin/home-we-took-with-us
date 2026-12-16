import * as T from '../../vendor/three.module.min.js';
import { smooth, randomStream } from '../routes.js';
import { lightSurfaces } from '../camper/last-light.js';
import { fixedParts } from '../camper/shading.js';
import { print, bed, lamplight } from '../camper/cabin.js';
import { companions, plushPalette } from '../camper/plush.js';
import {
  HALF_PI as H,
  TAU,
  assemble,
  bar,
  block,
  disk,
  group,
  oval,
  paint,
  ring,
  star,
  surface,
  tube
} from '../camper/workshop.js';

// Shared bedding, toys and reading lamps, lit by the windows of each vehicle.
export function berth(parent, m, maps, route) {
  const root = group(parent, route.berth);
  const wood = group(root);
  bed(wood, m);
  lamplight(wood, m);
  for (const s of [-1, 1]) {
    block(wood, m.oak, [s * 0.875, 1.124, 1.202], [0.102, 0.422, 1.697], 0.021);
    block(wood, m.walnut, [s * 0.856, 1.338, 1.202], [0.159, 0.043, 1.704], 0.009);
    block(wood, m.oak, [s * 0.876, 1.683, 1.855], [0.072, 0.705, 0.18], 0.021);
    const art = maps[route.gallery[s > 0 ? 0 : 1]];
    print(wood, m, art, [0.818 * s, 1.587, 0.859], 0.326, 0.24, [0, -s * H, -s * 0.026]);
  }
  block(wood, m.walnut, [0, 1.21, 2.035], [1.84, 0.475, 0.073], 0.03);
  assemble(wood, 'Reading lamps, drawings and quilt');
  const friends = group(root);
  companions(friends, plushPalette(m));
  assemble(friends, 'Plush passengers');
  return root;
}

function snowGlobe(parent, m) {
  const center = group(parent, [-0.294, 1.099, 0.535], [0, -0.074, 0]);
  const stand = group(center);
  const rim = [H, 0, 0];
  disk(stand, m.walnut, [0, 0.034, 0], 0.111, 0.068, null, 0.136, 48);
  for (const [y, r] of [
    [0.011, 0.133],
    [0.049, 0.119],
    [0.07, 0.113]
  ])
    ring(stand, m.brass, [0, y, 0], r, 0.004, rim, 48);
  for (let i = 0; i < 20; i++) {
    const a = (TAU * i) / 20;
    star(stand, m.brass, [0.123 * Math.sin(a), 0.033, 0.123 * Math.cos(a)], 0.0103, 0.002, 5, [0, a, 0.13]);
  }
  // The train station reappears in miniature inside the globe.
  const winter = paint(0xebf6ff, 0.83, 0, { emissive: 0x51637a, emissiveIntensity: 0.42 });
  const fir = paint(0x185250);
  const warm = paint(0xffcc75, 0.44, 0, { emissive: 0xff9a32, emissiveIntensity: 2 });
  oval(stand, winter, [0, 0.078, 0], [0.107, 0.028, 0.106], null, 24);
  for (const [x, z, k] of [
    [-0.057, 0.019, 1.04],
    [0.06, 0.047, 0.73],
    [-0.086, -0.023, 0.392],
    [0.075, -0.029, 0.463]
  ]) {
    const tree = group(stand, [x, 0.086, z]);
    tree.scale.setScalar(k);
    for (let i = 0; i < 4; i++) {
      const radius = 0.046 - 0.0072 * i;
      disk(tree, fir, [0, 0.048 + 0.03 * i, 0], 0.003, 0.071, null, radius, 11);
      disk(tree, winter, [0, 0.055 + 0.03 * i, 0], 0.002, 0.066, null, radius * 0.923, 11);
    }
    star(tree, warm, [0, 0.186, 0], 0.013, 0.003);
  }
  const lodge = group(stand, [0.009, 0.12, -0.009], [0, -0.378, 0]);
  block(lodge, m.walnut, [0, 0, 0], [0.078, 0.056, 0.072], 0.002);
  block(lodge, m.oak, [0, 0.026, 0], [0.052, 0.052, 0.072], 0, [0, 0, 0.785]);
  for (const s of [-1, 1]) {
    block(lodge, winter, [s * 0.025, 0.041, 0], [0.069, 0.01, 0.093], 0.003, [0, 0, -s * 0.641]);
    block(lodge, warm, [s * 0.022, 0.006, -0.037], [0.012, 0.016, 0.003], 0.001);
    for (const z of [-0.018, 0.018]) block(lodge, warm, [s * 0.039, 0.004, z], [0.003, 0.015, 0.013]);
  }
  for (const s of [-1, 1]) {
    for (const i of [-1, 1]) {
      block(lodge, m.walnut, [s * 0.022 + i * 0.007, 0.006, -0.039], [0.0014, 0.021, 0.002]);
    }
    block(lodge, m.walnut, [s * 0.022, 0.006, -0.04], [0.016, 0.0015, 0.002]);
    bar(lodge, m.brass, [s * 0.042, -0.021, -0.054], [s * 0.042, 0.02, -0.054], 0.0018);
    block(lodge, m.oak, [s * 0.018, 0.017, -0.046], [0.059, 0.006, 0.02]);
    block(lodge, winter, [s * 0.018, 0.021, -0.046], [0.058, 0.002, 0.021]);
  }
  block(lodge, m.leather, [0, -0.008, -0.038], [0.016, 0.031, 0.004]);
  disk(lodge, warm, [0, 0.034, -0.037], 0.006, 0.002, rim);
  block(lodge, m.tan, [-0.025, 0.057, 0.019], [0.012, 0.041, 0.013]);
  assemble(stand, 'A station under glass', false);
  const globe = paint(0xbde5f8, 0.136, 0.081, {
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    envMapIntensity: 1.55
  });
  globe.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 eye=normalize(vViewPosition);
      float rim=1.-abs(dot(eye,normal));
      vec2 w=normal.xy;
      float shine=exp(-92.*dot(w-vec2(-.37,.64),w-vec2(-.37,.64)))+.32*exp(-154.*pow(length(w+vec2(.02,.09))-.842,2.));
      vec2 bars=(w-vec2(.367,.426))*vec2(4.2,2.4);
      float window=(1.-smoothstep(.608,.684,length(bars)))*smoothstep(.023,.096,abs(bars.x));
      shine+=window*.26;
      outgoingLight+=vec3(.44,.67,.95)*rim+vec3(2.4,1.76,.99)*shine;
      diffuseColor.a=.049+.58*rim*rim+.53*shine;
      #include <opaque_fragment>`
    );
  };
  const ball = oval(center, globe, [0, 0.184, 0], [0.157, 0.157, 0.157], null, 52);
  ball.renderOrder = 5;
  const r = randomStream(33566),
    flakes = group(center, [0, 0.184, 0]);
  const ice = new T.MeshBasicMaterial({ color: 0xfff9ea });
  for (let i = 0; i < 147; i++) {
    const a = r() * TAU,
      radius = 0.14 * Math.sqrt(r()),
      size = 0.00077 + r() ** 1.49 * 0.00269;
    const h = Math.sqrt(0.14 ** 2 - radius ** 2);
    oval(
      flakes,
      ice,
      [radius * Math.sin(a), (0.99 - 1.98 * r()) * h, radius * Math.cos(a)],
      [size, size, size],
      null,
      5
    );
  }
  assemble(flakes, 'Snow in the glass', false);
  return (t) => {
    const still = smooth(151, 171, t);
    flakes.rotation.set(-1.6 * still, 0.16 * t + still * 1.63, 0.32 * still);
    warm.emissiveIntensity = 0.08 + 2.38 * smooth(155, 164, t);
  };
}

function pearlShell(parent, m) {
  const shell = group(parent, [0.287, 1.158, 0.659], [0, 0.126, 0.024]);
  const coral = new T.MeshPhysicalMaterial({
    color: 0xee8f83,
    roughness: 0.31,
    metalness: 0.047,
    side: T.DoubleSide,
    iridescence: 0.68,
    iridescenceIOR: 1.381,
    iridescenceThicknessRange: [202, 437],
    clearcoat: 0.351,
    clearcoatRoughness: 0.21
  });
  const sheen = { value: 0 };
  coral.onBeforeCompile = (shader) => {
    shader.uniforms.sheenLight = sheen;
    shader.vertexShader =
      'varying vec2 fanUV;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n fanUV=uv;');
    shader.fragmentShader =
      'varying vec2 fanUV; uniform float sheenLight;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float v=fanUV.y;
        float ridge=.5+.5*cos(fanUV.x*81.6814);
        float ripple=.5+.5*cos(287.*v+3.1*ridge);
        float rim=1.-abs(dot(normalize(vViewPosition),normal));
        float close=exp(-6.48*v*v);
        float cleft=pow(ridge,2.);
        vec3 soft=vec3(.497,.617,.829)*(.46+.52*rim);
        vec3 lining=mix(vec3(.337,.091,.068),vec3(.93,.512,.409),1.-cleft);
        outgoingLight=outgoingLight*.236+lining*(.231+.267*v+.157*rim);
        outgoingLight*=.516+.45*smoothstep(.03,.54,v)+.044*ripple;
        outgoingLight+=soft*(.176+.084*ridge+.79*close)*sheenLight;
        outgoingLight+=vec3(.204,.121,.11)*sin(11.9*v+ridge)*rim*.317;
        #include <opaque_fragment>`
      );
  };
  const edge = paint(0xffcc98, 0.274, 0.296, { side: T.DoubleSide });
  const nacre = paint(0xffe6c6, 0.277, 0.159, { side: T.DoubleSide });
  const pearl = paint(0xc8eeff, 0.251, 0.193, { emissive: 0x2cabd2, emissiveIntensity: 0.07 });
  pearl.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float edge=1.-abs(dot(normalize(vViewPosition),normal));
      vec3 shine=vec3(.238,.563,.747)*(.78+.36*normal.y)+vec3(.261,.143,.025)*normal.x;
      float ring=.5+.5*cos(edge*18.6+normal.x*1.852);
      outgoingLight=outgoingLight*.11+shine*(.48+totalEmissiveRadiance.b*.666);
      outgoingLight+=mix(vec3(.604,.393,.556),vec3(.266,.621,.904),ring)*pow(edge,.714);
      outgoingLight+=vec3(.496,.301,.139)*pow(max(0.,-normal.y),2.3);
      vec2 spot=normal.xy-vec2(-.34,.52);
      outgoingLight+=vec3(3.21)*exp(-59.*dot(spot,spot));
      #include <opaque_fragment>`
    );
  };
  const glow = oval(shell, pearl, [0, 0, -0.143], [0.052, 0.052, 0.052], null, 42);
  disk(shell, m.brass, [0, 0, 0], 0.016, 0.087, [0, 0, H]);
  function fan(sign) {
    const wing = group(shell);
    const point = (u, v) => {
      const a = (u - 0.5) * 2.65;
      const ridge = 0.5 + 0.5 * Math.cos(u * TAU * 13);
      const r = 1 - 0.061 * ridge;
      const bowl = Math.sin(v * Math.PI) * Math.cos(a * 0.994);
      const x = Math.sin(a) * (0.031 + (0.161 - 0.017 * a * a) * v * r);
      return [x, sign * (0.004 + bowl * (0.041 + 0.01 * ridge)), -v * (0.066 + 0.201 * Math.cos(a)) * r];
    };
    surface(wing, coral, 156, 22, (u, v) => point(u, v * 0.948));
    surface(wing, nacre, 156, 2, (u, v) => point(u, 0.948 + v * 0.052));
    const rim = Array.from({ length: 157 }, (_, i) => point(i / 156, 1));
    tube(wing, edge, rim, 0.00279, false, 201, 5);
    for (let i = 1; i < 13; i++) {
      const a = i / 13;
      surface(wing, edge, 2, 20, (u, v) => {
        const [x, y, z] = point(a + (u - 0.5) * 0.009, v * 0.96);
        return [x, y - sign * 0.00076, z];
      });
    }
    return assemble(wing, 'Ribbed nacre', false);
  }
  fan(-1);
  const lid = fan(1);
  return (t) => {
    const open = smooth(153, 164.2, t);
    lid.rotation.x = 0.019 + 1.084 * open;
    sheen.value = smooth(157.3, 166.1, t);
    pearl.emissiveIntensity = 0.093 + 1.173 * sheen.value;
    glow.position.y = 0.006 + 0.047 * open;
  };
}

export function cushion(wood, m, sea) {
  // Compress only the cloth under the keepsake, keeping the baked folds around it.
  const quilt = wood.children.find((o) => o.material === m.orange);
  const pos = quilt.geometry.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - (sea ? 0.287 : -0.294);
    const dz = pos.getZ(i) - (sea ? 0.529 : 0.535);
    const distance = Math.hypot(dx, dz);
    const weight = 1 - smooth(0.122, 0.211, distance);
    const contact = 1 - 0.746 * (1 - smooth(0.094, 0.22, distance));
    colors.push(contact, contact * 0.986 + 0.014, contact * 0.943 + 0.057);
    pos.setY(i, pos.getY(i) * (1 - weight) + (sea ? 1.102 : 1.101) * weight);
  }
  quilt.geometry.computeVertexNormals();
  quilt.geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  m.orange.vertexColors = true;
}

const keepsake = /* glsl */ `
uniform vec3 gleam;
vec3 keepsakeLight(vec3 local){
  #ifdef USE_AOMAP
    return gleam*max(0.,texture2D(lightFields,vAoMapUv*.5).a-.2)*1.25;
  #else
    return vec3(0.);
  #endif
}
`;

export function nightLight(root, m, route, maps, souvenir) {
  const sea = route.id === 'boat';
  if (sea || !souvenir) cushion(root.children[0], m, sea);
  const gift = souvenir ? souvenir(root, m, sea) : sea ? pearlShell(root, m) : snowGlobe(root, m);
  const lamps = new T.PointLight(0xffbe71, 1, 2.47, 1.72);
  lamps.position.set(0.128, 1.97, 1.48);
  const reflection = new T.PointLight(sea ? 0x5bddff : 0xaddfff, 0.036, 1.06, 1.63);
  reflection.position.set(sea ? 0.29 : -0.29, sea ? 1.329 : 1.362, 0.416);
  // The furniture is culled on wide shots. Keep its lighting rig on the vehicle.
  const vehicle = root.parent;
  lamps.position.add(root.position);
  reflection.position.add(root.position);
  vehicle.add(lamps, reflection);
  const gleam = { value: new T.Vector3() };
  const level =
    maps?.bake &&
    lightSurfaces(vehicle, fixedParts(vehicle), maps.irradiance, route, {
      fragment: keepsake,
      uniforms: { gleam }
    });
  const direction = new T.Vector3(),
    inverse = new T.Quaternion();
  return (time, sun, dusk) => {
    gift(time);
    const glow = smooth(111, 157, time);
    const reveal = smooth(156, 165.81, time);
    if (level) {
      direction.copy(sun).applyQuaternion(inverse.copy(vehicle.quaternion).invert());
      const side = sea ? smooth(-0.69, -0.18, direction.x) : smooth(-0.806, -0.348, direction.x);
      level.value.set((1 - 0.86 * dusk) * 1.49, side, 0.109 + 0.879 * smooth(48, 154, time), dusk);
      gleam.value.set(0.126, 0.674, 1.185).multiplyScalar(reveal * (sea ? 0.967 : 0.654));
    }
    lamps.intensity = level ? 0.048 + 0.202 * glow : 0.211 + 0.715 * glow;
    reflection.intensity = 0.001 + reveal * (level ? 0.009 : sea ? 0.027 : 0.048);
    m.light.emissiveIntensity = 0.128 + glow * 2.15;
  };
}
