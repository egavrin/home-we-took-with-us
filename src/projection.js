import * as T from '../vendor/three.module.min.js';

export function orientSky(eye, uniforms) {
  eye.updateMatrixWorld();
  uniforms.orientation.value.setFromMatrix4(eye.matrixWorld);
  uniforms.lens.value.set(1 / eye.projectionMatrix.elements[0], 1 / eye.projectionMatrix.elements[5]);
}

// Only overlapping shots need a second view. Keep the two cameras on the same simulation step.
export function projection(renderer, camera, quad, view) {
  const previous = { value: null };
  const mixRatio = { value: 0 };
  const layer = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 st;uniform sampler2D previous;uniform float mixRatio;void main(){gl_FragColor=vec4(texture2D(previous,st).rgb,mixRatio);}',
      uniforms: { previous, mixRatio },
      transparent: true,
      depthTest: false,
      depthWrite: false
    })
  );
  layer.frustumCulled = false;
  layer.layers.enable(3);
  return {
    show([a, b, weight], t, look) {
      view(a, t, look);
      if (!b || !weight) return;
      const { width, height } = renderer.domElement;
      const frame = previous.value;
      if (!frame || frame.image.width !== width || frame.image.height !== height) {
        frame?.dispose();
        previous.value = new T.FramebufferTexture(width, height);
      }
      renderer.copyFramebufferToTexture(previous.value);
      view(b, t, look);
      mixRatio.value = 1 - weight;
      renderer.render(layer, camera);
    },
    dispose(scene, maps, resources) {
      const owned = new Set([quad, previous.value, layer.material, maps.bake?.data, ...resources]);
      const collect = (material) => {
        for (const texture of Object.values(material)) if (texture?.isTexture) owned.add(texture);
      };
      collect(maps);
      scene.traverse((item) => {
        if (!item.geometry) return;
        owned.add(item.geometry);
        owned.add(item.material);
        if (item.isSkinnedMesh) owned.add(item.skeleton);
        if (item.isInstancedMesh) owned.add(item);
        collect(item.material);
      });
      for (const obj of owned) obj?.dispose();
      renderer.renderLists.dispose();
    }
  };
}
