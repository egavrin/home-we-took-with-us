import * as T from '../../vendor/three.module.min.js';
import { skyColour } from '../world/light.js';

// Bake the actual room and surroundings into two local probes. Position and angle still
// change the reflected ray every frame. No second landscape render is needed for glass.
export function glazing(renderer, scene, vehicle, glass, sky, route, orient, compact) {
  function probe(layer, x, y, z) {
    const target = new T.WebGLCubeRenderTarget(compact ? 96 : 192, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter
    });
    const cam = new T.CubeCamera(0.025, 2392, target);
    cam.layers.set(layer);
    cam.position.set(x, y, z);
    cam.update(renderer, scene);
    return target;
  }
  const old = renderer.autoClear;
  renderer.autoClear = true;
  const lights = [];
  scene.traverse((obj) => {
    if (obj.isLight) {
      obj.layers.enable(3);
      lights.push(obj);
    }
  });
  vehicle.traverse((obj) => {
    if (obj.isMesh && obj.material !== glass) obj.layers.enable(3);
  });
  const room = route.berth
    ? probe(3, 0.165, route.id === 'train' ? 2.266 : 1.82, -0.311)
    : probe(3, 0.23, 1.7, -2.085);
  for (const light of lights) light.layers.disable(3);
  sky.renderOrder = -9999;
  sky.onBeforeRender = (renderer, scene, eye) => orient(eye);
  scene.add(sky);
  const position = route.length * 0.656;
  const landscape = probe(1, route.path(position), route.road(position) + 1.85, -position);
  scene.remove(sky);
  // Keep the filtered panorama so we can free its render target when the trip ends.
  let finishMap;
  if (route.berth) {
    const filter = new T.PMREMGenerator(renderer);
    finishMap = filter.fromCubemap(landscape.texture);
    filter.dispose();
    scene.environment = finishMap.texture;
  }
  sky.onBeforeRender = () => {};
  renderer.autoClear = old;

  const inside = { value: true };
  glass.side = T.FrontSide;
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.room = { value: room.texture };
    shader.uniforms.landscape = { value: landscape.texture };
    shader.uniforms.inside = inside;
    for (const key of [
      'skyMap',
      'sunDir',
      'seconds',
      'warmth',
      'coast',
      'mountains',
      'timber',
      'mist',
      'blue'
    ])
      shader.uniforms[key] = sky.material.uniforms[key];
    shader.vertexShader = `
      varying vec3 reflection,localRay,pane;
      varying float front, grazing;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vec3 ray=normalize(p-cameraPosition);
        vec3 n=normalize(mat3(modelMatrix)*normal);
        reflection=reflect(ray,n);
        pane=position;
        grazing=1.-abs(dot(ray,n));
        front=1.-smoothstep(-.84,-.68,position.z);
        localRay=reflection*mat3(modelMatrix);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`;
    shader.fragmentShader =
      skyColour +
      `
      uniform samplerCube room,landscape;
      uniform bool inside;
      varying vec3 reflection,localRay,pane;
      varying float front, grazing;
      void main(){
        float lit=smoothstep(135.,163.,seconds);
        if(inside){
          vec3 warm=textureCube(room,localRay,1.68).rgb;
          gl_FragColor=vec4(pow(warm,vec3(.4545))*vec3(.96,.97,1.)+vec3(.061,.076,.079),.078);
          gl_FragColor.rgb*=mix(vec3(.99,1.,1.04),vec3(1.47,1.04,.68),lit);
          gl_FragColor.a=.049+.091*grazing*grazing+.025*lit;
          #if defined(AT_SEA) || defined(BY_RAIL)
            float edge=pow(grazing,3.);
            vec3 tint=textureCube(landscape,reflection,1.34).rgb;
            gl_FragColor.rgb+=tint*.134;
            gl_FragColor.a=.071+.243*edge+.031*lit;
          #endif
        }else{
          vec3 light=textureCube(landscape,reflection,.75).rgb;
          vec3 ray=normalize(reflection);
          vec3 clouds=daylight(ray);
          float above=smoothstep(-.092,.18,ray.y);
          vec3 outside=mix(light*vec3(.77,.82,.95),clouds,above*.93);
          vec2 d=(vec2(abs(pane.x),pane.y)-vec2(.663,1.63))*vec2(4.,4.7);
          float lamp=lit*exp(-dot(d,d))*smoothstep(1.44,2.,pane.z);
          gl_FragColor.rgb=outside*(.67-.14*front)+vec3(.034,.031,.038)+lamp*vec3(.79,.34,.081);
          gl_FragColor.a=mix(.32-.09*lit,.68,front)+.21*grazing*grazing+.07*above;
          #if defined(AT_SEA) || defined(BY_RAIL)
            float evening=smoothstep(.15,.923,warmth);
            #ifdef AT_SEA
              vec2 panePoint=vec2(front>.5?pane.x:pane.z,pane.y-1.812);
            #else
              vec2 panePoint=vec2(mod(pane.z+.8475,1.695)-.8475,pane.y-2.283);
            #endif
            float amber=(.47+.53*exp(-dot(panePoint,panePoint)*3.69))*evening;
            float spark=pow(max(0.,dot(ray,sunDir)),97.);
            gl_FragColor.rgb=mix(gl_FragColor.rgb*1.182,vec3(1.134,.689,.268),amber*.813);
            gl_FragColor.rgb+=vec3(1.,.876,.593)*spark*(1.-evening);
            gl_FragColor.a=.413+.158*evening+.313*grazing*grazing;
          #endif
        }
      }`;
  };
  return {
    inside,
    dispose() {
      room.dispose();
      finishMap?.dispose();
      landscape.dispose();
    }
  };
}
