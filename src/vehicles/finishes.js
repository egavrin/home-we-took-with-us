import * as T from '../../vendor/three.module.min.js';

export function lacquer(color, roughness, metalness) {
  return new T.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    clearcoat: 0.49,
    clearcoatRoughness: 0.227
  });
}

// Project the grain in the assembled object's coordinates, so it travels with
// the carriage even when the track curves. R is reflectance, GB the two normal
// components and A the scanned roughness. The scale is in metres.
export function weathering(m, maps) {
  for (const [name, finish] of Object.entries(m)) {
    if (!finish?.isMeshStandardMaterial || finish.transparent) continue;
    const wood = finish.map === maps.oak;
    if (
      !wood &&
      ![
        'blue',
        'green',
        'wine',
        'navy',
        'redPaint',
        'iron',
        'steel',
        'graphite',
        'brass',
        'gold',
        'enamel',
        'zinc'
      ].includes(name)
    )
      continue;
    const bright = name === 'brass' || name === 'gold' || name === 'zinc';
    const scale = wood ? 1.26 : bright ? 0.66 : 2.56;
    const strength = wood ? 0.52 : bright ? 0.32 : 0.78;
    const key = finish.customProgramCacheKey();
    finish.customProgramCacheKey = () => 'grain:' + key;
    finish.onBeforeCompile = (shader) => {
      shader.uniforms.finishSample = { value: wood ? maps.varnish : maps.enamel };
      shader.uniforms.grainParams = { value: new T.Vector2(1 / scale, strength) };
      shader.vertexShader =
        'varying vec3 localPoint, localNormal;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        localPoint=position;
        localNormal=normal;`
        );
      shader.fragmentShader =
        `
        varying vec3 localPoint, localNormal;
        uniform sampler2D finishSample;
        uniform vec2 grainParams;
        ` +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
          vec3 q=localPoint*grainParams.x;
          vec3 axis=pow(abs(localNormal),vec3(6.));
          axis/=max(.001,axis.x+axis.y+axis.z);
          vec4 trim=texture2D(finishSample,q.zy)*axis.x+
                    texture2D(finishSample,q.zx)*axis.y+
                    texture2D(finishSample,q.xy)*axis.z;
          float wear=grainParams.y;
          float luma=trim.r-.5;
          diffuseColor.rgb*=max(.38,1.+luma*wear*1.578);
          diffuseColor.rgb+=vec3(.073,.051,.035)*smoothstep(.59,.893,trim.r)*wear;
        `
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
          roughnessFactor=clamp(roughnessFactor+(trim.a-.474)*wear*.584,.164,.88);
        `
          )
          .replace(
            '#include <normal_fragment_maps>',
            `#include <normal_fragment_maps>
          vec2 ripple=trim.gb-.5;
          vec3 tangent=normalize(abs(normal.y)>.966 ? cross(vec3(1.,0.,0.),normal) : cross(vec3(0.,1.,0.),normal));
          normal=normalize(normal+wear*.631*(tangent*ripple.x+cross(normal,tangent)*ripple.y));
        `
          );
    };
  }
}
