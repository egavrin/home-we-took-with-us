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
  const pencil = { value: 0 },
    pixel = { value: new T.Vector2() };
  const layer = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: /* glsl */ `
        varying vec2 st;
        uniform sampler2D previous;
        uniform float mixRatio,pencil;
        uniform vec2 pixel;
        float fibre(vec2 p){
          vec3 q=fract(p.xyx*vec3(.1321,.1948,.1069));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        void main(){
          vec3 c=texture2D(previous,st).rgb;
          if(pencil>.0){
            // The hatching stays on the page. Ridges and silhouettes belong
            // to the current moving view and are redrawn on every frame.
            vec2 p=gl_FragCoord.xy;
            float grain=fibre(floor(p));
            vec2 grainDir=vec2(dot(p,vec2(.884,.468)),dot(p,vec2(-.468,.884)));
            float tooth=fibre(floor(grainDir*vec2(.091,1.3)));
            vec2 d=pixel*(1.34+.87*tooth);
            vec3 e=texture2D(previous,st+d.xy).rgb;
            vec3 w=texture2D(previous,st-d.xy).rgb;
            vec3 n=texture2D(previous,st+vec2(-d.x,d.y)).rgb;
            vec3 s=texture2D(previous,st+vec2(d.x,-d.y)).rgb;
            float edge=smoothstep(.094,.486,length(e-w)+length(n-s));
            c=c*.46+.135*(e+w+s+n);
            float lum=dot(c,vec3(.259,.657,.084));
            vec3 wash=mix(vec3(lum),c,1.348);
            wash=floor(wash*9.+.371+.257*tooth)/9.;
            wash=mix(wash,vec3(1.,.945,.851),.106+.147*tooth+.193*grain*grain);
            wash=mix(wash,vec3(.098,.089,.147),edge*(.58-.231*tooth));
            wash+=.114*(tooth+grain-1.);
            c=mix(c,wash,pencil);
          }
          gl_FragColor=vec4(c,mixRatio);
        }`,
      uniforms: { previous, mixRatio, pencil, pixel },
      transparent: true,
      depthTest: false,
      depthWrite: false
    })
  );
  layer.frustumCulled = false;
  layer.layers.enable(3);
  return {
    show([a, b, weight], t, look, drawing = 0) {
      view(a, t, look, b && weight > 0.62);
      if ((!b || !weight) && !drawing) return;
      const { width, height } = renderer.domElement;
      const frame = previous.value;
      if (!frame || frame.image.width !== width || frame.image.height !== height) {
        frame?.dispose();
        previous.value = new T.FramebufferTexture(width, height);
      }
      if (b && weight) {
        renderer.copyFramebufferToTexture(previous.value);
        view(b, t, look, weight < 0.38);
        pencil.value = 0;
        mixRatio.value = 1 - weight;
        renderer.render(layer, camera);
      }
      if (drawing) {
        renderer.copyFramebufferToTexture(previous.value);
        pixel.value.set(1 / width, 1 / height);
        mixRatio.value = 1;
        pencil.value = drawing;
        renderer.render(layer, camera);
      }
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
