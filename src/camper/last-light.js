import * as T from '../../vendor/three.module.min.js';
import { smooth } from '../routes.js';
import { keepsake } from './keepsakes.js';
import { heartOutline } from './plush.js';
import { assemble, bar, group, mesh, oval, paint, panel, ring, tube } from './workshop.js';

// The glass and copper are real, bevelled pieces. No family image is needed.
function suncatcher(vehicle) {
  const hanging = group(vehicle, [-0.074, 2.052, -1.932]);
  hanging.scale.setScalar(0.86);
  const metal = paint(0xc88742, 0.23, 0.72, { emissive: 0x401a07 });
  const thread = paint(0x683c22);
  const glass = paint(0xffffff, 0.18, 0.1, {
    vertexColors: true,
    transparent: true,
    depthWrite: false
  });
  const transmission = { value: 0.65 };
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.transmissionGain = transmission;
    shader.vertexShader =
      'varying vec2 pane;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pane = position.xy;');
    shader.fragmentShader =
      'uniform float transmissionGain; varying vec2 pane;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `vec3 eye = normalize(vViewPosition);
       float edge = 1. - abs(dot(normal,eye));
       // The rolled glass has faint ridges and a broad reflection of the sky.
       float ridge = sin(191.*pane.x + 98.*pane.y + 1.44*sin(119.*pane.y));
       float gleam = dot(pane+vec2(0.,.15), vec2(15.,-10.))+.046*ridge + .54*normal.x;
       outgoingLight += diffuseColor.rgb * transmissionGain * (.94+.16*ridge);
       outgoingLight += vec3(.51,.37,.24)*(edge*edge + .46*exp(-155.*gleam*gleam));
       diffuseColor.a = clamp(.72 + .08*ridge + .19*edge, .56, .96);
       #include <opaque_fragment>`
      );
  };
  function tint(part, hex, other = hex) {
    const geo = part.geometry,
      left = new T.Color(hex),
      right = new T.Color(other);
    const colors = new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3);
    for (let i = 0; i < colors.count; i++) {
      const c = geo.attributes.position.getX(i) > 0 ? right : left;
      colors.setXYZ(i, c.r, c.g, c.b);
    }
    geo.setAttribute('color', colors);
  }
  const center = group(hanging, [0, -0.15, 0]);
  center.scale.x = 1.14;
  const colors = [0xe31f59, 0x0085c9, 0x8c38b3, 0x8bbb31, 0xfb6a13, 0xffc435];
  const radii = [0.058, 0.047, 0.037, 0.028, 0.019, 0.01];
  for (const [i, r] of radii.entries()) {
    const shape = heartOutline(r);
    const curve = shape
      .getPoints(15)
      .slice(0, -1)
      .map((p) => [p.x, p.y, 0.0018]);
    tube(center, metal, curve, i ? 0.00072 : 0.00155, true, 44, 5);
    if (i + 1 < radii.length) shape.holes.push(heartOutline(radii[i + 1]));
    const pane = panel(center, glass, shape, [0, 0, 0], 0.0024, 0.00038);
    tint(pane, colors[i], i === radii.length - 1 ? 0x21a568 : colors[i]);
  }
  bar(hanging, thread, [0, 0, 0], [0, -0.105, 0], 0.0009);
  for (const y of [-0.062, -0.095]) oval(hanging, metal, [0, y, 0], [0.0035, 0.004, 0.0035], null, 10);
  ring(hanging, metal, [0, -0.112, 0], 0.008, 0.0013);
  ring(hanging, metal, [0, -0.213, 0], 0.0055, 0.0011);
  const prism = mesh(hanging, glass, new T.OctahedronGeometry(0.009), [0, -0.23, 0]);
  prism.geometry.scale(1, 1.65, 1);
  tint(prism, 0xffdeb7, 0x71d2e7);
  assemble(hanging, 'Copper and coloured glass', false);
  const rays = { value: new T.Vector3() };
  const point = { value: new T.Vector3() };
  function update(time, localSun, dusk, side) {
    const settle = smooth(151.95, 163.6, time);
    // All motion uses the story clock. Pause, a late audio-only exit or a
    // camera change must reproduce exactly the same light and glass angle.
    hanging.rotation.set(
      0.027 - 0.071 * settle,
      -0.378 + 0.088 * settle + 0.146 * localSun.x,
      0.071 * localSun.x - 0.019
    );
    point.value
      .set(0, -0.23, 0)
      .multiply(hanging.scale)
      .applyQuaternion(hanging.quaternion)
      .add(hanging.position);
    transmission.value = 0.47 + 0.22 * (1 - side) - 0.31 * dusk;
    rays.value.set(
      // The drop now receives the glancing light through the right window.
      -0.093 + 0.206 * settle - 0.018 * localSun.x,
      -0.085 - 0.209 * settle - 0.196 * localSun.y,
      0.71 * smooth(113, 151, time) * side * (1 - smooth(159.7, 163.8, time))
    );
  }
  return { fragment: spectrumFragment, uniforms: { spectrum: rays, prismPoint: point }, update };
}

// Each quadrant holds square-root encoded linear light measured on the same
// triangles as the cabin occlusion map. Direct sunlight and its shadows stay live.
const fragment = /* glsl */ `
uniform sampler2D lightFields;
uniform vec4 eveningLight;

vec3 field(vec2 tile) {
  vec3 c = texture2D(lightFields, (vAoMapUv + tile) * .5).rgb;
  return c*c;
}
`;
const spectrumFragment = /* glsl */ `
uniform vec3 spectrum;
uniform vec3 prismPoint;
vec3 keepsakeLight(vec3 local) {
  #ifdef USE_AOMAP
  if(spectrum.z<=.001 || local.z<=.35) return vec3(0.);
  // A soft bundle of dispersed rays from the drop under the heart.
  vec3 ray = local - prismPoint;
  vec2 slope = ray.xy/max(.4, ray.z) - spectrum.xy;
  vec2 q = mat2(.922,-.386,.386,.922)*slope;
  vec3 bands = (q.y + 1.14*q.x*q.x) * 38. - vec3(.71,.02,-.65);
  vec3 ribbon = exp(-3.2*bands*bands);
  float edges = 1.-smoothstep(.016,.099,abs(q.x));
  float visible = max(0.,texture2D(lightFields,vAoMapUv*.5).a-.2)*1.25;
  return ribbon * vec3(.99,.88,1.21) * edges * spectrum.z * visible;
  #else
  return vec3(0.);
  #endif
}
`;
const lighting = /* glsl */ `
  #include <aomap_fragment>
  #ifdef USE_AOMAP
    vec3 fill = field(vec2(0.,0.))*.84;
    vec3 sunPatch = mix(field(vec2(1.,0.)),field(vec2(0.,1.)),eveningLight.y)*.5;
    vec3 bulbs = field(vec2(1.,1.))*2.;
    #ifdef ON_BOARD
      vec3 bounced=fill*mix(vec3(1.184,1.091,1.008),vec3(.236,.288,.509),eveningLight.w);
    #else
      vec3 bounced = fill*mix(vec3(2.09,2.05,1.82),vec3(1.36,1.39,1.82),eveningLight.w);
    #endif
    bounced += sunPatch * eveningLight.x;
    bounced += bulbs * eveningLight.z;
    bounced += keepsakeLight(cabinPoint);
    #ifdef ON_BOARD
      reflectedLight.indirectDiffuse *= .36;
      reflectedLight.indirectSpecular *= .869;
      reflectedLight.indirectSpecular += .083 * keepsakeLight(cabinPoint);
    #else
      reflectedLight.indirectDiffuse *= .49;
      reflectedLight.indirectSpecular *= .76;
    #endif
    reflectedLight.indirectDiffuse += material.diffuseColor*bounced*(.77+.23*ambientOcclusion);
  #else
    reflectedLight.indirectDiffuse += material.diffuseColor*keepsakeLight(cabinPoint);
  #endif
`;

export function lightSurfaces(vehicle, receivers, atlas, route, accent) {
  atlas.flipY = false;
  atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping;
  atlas.anisotropy = 1;

  const level = { value: new T.Vector4(1, 0.3, 0.07, 0) };
  const lit = new Set(receivers),
    exterior = new Set(),
    finishes = new Map();
  vehicle.traverse((o) => {
    if (o.isMesh && !lit.has(o)) exterior.add(o.material);
  });
  for (const mesh of receivers) {
    const source = mesh.material;
    if (!finishes.has(source)) {
      // The wooden floor and some brass fittings also occur outside the cabin.
      const surface = exterior.has(source) ? source.clone() : source;
      const prepare = source.onBeforeCompile,
        key = source.customProgramCacheKey();
      surface.customProgramCacheKey = () => route.id + ':evening:' + key;
      surface.onBeforeCompile = (shader, renderer) => {
        prepare.call(surface, shader, renderer);
        if (route.berth) shader.defines.ON_BOARD = 1;
        shader.uniforms.lightFields = { value: atlas };
        shader.uniforms.eveningLight = level;
        Object.assign(shader.uniforms, accent.uniforms);
        shader.vertexShader =
          'varying vec3 cabinPoint;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n cabinPoint=position;'
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <aomap_pars_fragment>',
            `#include <aomap_pars_fragment>
              varying vec3 cabinPoint;
              #ifdef USE_AOMAP
              ${fragment}
              #endif
              ${accent.fragment}`
          )
          .replace('#include <aomap_fragment>', lighting);
      };
      finishes.set(source, surface);
    }
    mesh.material = finishes.get(source);
  }
  return level;
}

export function lastLight(vehicle, cabin, maps, lamps, route, gift) {
  const { irradiance, bake } = maps;
  const accent = gift ?? (route.coast ? suncatcher(vehicle) : keepsake(vehicle, cabin, route));
  const level = lightSurfaces(
    vehicle,
    cabin.parts.flatMap((p) => p.children),
    irradiance,
    route,
    accent
  );
  const localSun = new T.Vector3(),
    inverse = new T.Quaternion();
  return (time, sun, dusk) => {
    localSun.copy(sun).applyQuaternion(inverse.copy(vehicle.quaternion).invert());
    const side = smooth(0.064, 0.55, localSun.x);
    const lit = smooth(135, 163, time) * (route.coast ? 1 : 1 - 0.34 * smooth(159, 168, time));
    const glow = route.timber ? 1 - 0.66 * smooth(161, 167, time) : 1;
    level.value.set(1.39 - 0.66 * dusk, side, 0.046 + 1.12 * lit, dusk);
    accent.update(time, localSun, dusk, side);
    lamps.emissiveIntensity = 0.08 + 2.38 * lit;
    // Keep the original point lights on browsers without DecompressionStream.
    cabin.lamp.intensity = (bake ? 0.047 + 0.209 * lit : 0.25 + 0.73 * lit) * glow;
    cabin.bounce.intensity = bake ? 0.206 + 0.118 * lit : 0.5;
  };
}
