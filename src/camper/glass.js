import * as T from '../../vendor/three.module.min.js';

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
  const room = probe(3, 0.23, 1.7, -2.085);
  for (const light of lights) light.layers.disable(3);
  sky.renderOrder = -9999;
  sky.onBeforeRender = (renderer, scene, eye) => orient(eye);
  scene.add(sky);
  const position = route.length * 0.656;
  const landscape = probe(1, route.path(position), route.road(position) + 1.85, -position);
  scene.remove(sky);
  sky.onBeforeRender = () => {};
  renderer.autoClear = old;

  const inside = { value: true };
  glass.side = T.FrontSide;
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.room = { value: room.texture };
    shader.uniforms.landscape = { value: landscape.texture };
    shader.uniforms.inside = inside;
    shader.vertexShader = `
      varying vec3 reflection,localRay;
      varying float front;
      void main(){
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        vec3 ray=normalize(p-cameraPosition);
        vec3 n=normalize(mat3(modelMatrix)*normal);
        reflection=reflect(ray,n);
        front=1.-smoothstep(-.84,-.68,position.z);
        localRay=reflection*mat3(modelMatrix);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`;
    shader.fragmentShader = `
      uniform samplerCube room,landscape;
      uniform bool inside;
      varying vec3 reflection,localRay;
      varying float front;
      void main(){
        if(inside){
          vec3 warm=textureCube(room,localRay,1.68).rgb;
          gl_FragColor=vec4(pow(warm,vec3(.4545))*vec3(.96,.97,1.)+vec3(.061,.076,.079),.078);
        }else{
          vec3 light=textureCube(landscape,reflection,.75).rgb;
          float sky=smoothstep(-.05,.34,reflection.y);
          float reflectionWeight=mix(.39+.21*sky,.76+.14*sky,front);
          gl_FragColor=vec4(light*vec3(.765,.844,.883)*(1.-.24*front)+vec3(.032,.039,.043),reflectionWeight);
        }
      }`;
  };
  return {
    inside,
    dispose() {
      room.dispose();
      landscape.dispose();
    }
  };
}
