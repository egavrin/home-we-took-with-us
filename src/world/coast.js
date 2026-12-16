import * as T from '../../vendor/three.module.min.js';

export function lampGlow(light) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { light },
    vertexShader: `varying vec3 n;
      void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n; uniform float light;
      void main(){float v=clamp(normalize(n).z,0.,1.);gl_FragColor=vec4(1.,.51,.121,light*pow(v,5.));}`
  });
}
