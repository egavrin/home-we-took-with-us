import * as T from '../../vendor/three.module.min.js';
import { shadowCoordinates } from '../world/light.js';

// The moving cabin passes through the same tree shadows as the road. Soften the
// projection to avoid flashes of direct sun between the needles.
function filterSun(vehicle, uniforms) {
  const finishes = new Set();
  vehicle.traverse((o) => {
    if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) finishes.add(o.material);
  });
  for (const mat of finishes) {
    const prepare = mat.onBeforeCompile;
    const cacheKey = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => 'canopy:' + cacheKey;
    mat.onBeforeCompile = (shader, renderer) => {
      prepare.call(mat, shader, renderer);
      for (const field of ['shadows', 'treeMatrix']) shader.uniforms[field] = uniforms[field];
      shader.fragmentShader =
        shadowCoordinates +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `
        #include <lights_fragment_end>
        vec3 surfacePoint=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 shadeUV=shadowCoordinatesFor(surfacePoint);
        float shade=.68*treeShade(shadeUV,3.8)+.32*treeShade(shadeUV,2.4);
        reflectedLight.directDiffuse*=1.-.72*shade;
        reflectedLight.directSpecular*=1.-.79*shade;
        `
        );
    };
  }
}

export async function occlusion(name = 'camper') {
  const request = await fetch('assets/materials/' + name + '.ao');
  if (!request.ok || !window.DecompressionStream) return null;
  const stream = request.body.pipeThrough(new DecompressionStream('deflate'));
  const packed = await new Response(stream).arrayBuffer();
  const [w, h, count] = new Uint32Array(packed, 0, 3);
  const sizes = new Uint32Array(packed, 12, count);
  const offset = packed.byteLength - w * h;
  const data = new T.DataTexture(new Uint8Array(packed, offset, w * h), w, h, T.RedFormat);
  data.magFilter = T.LinearFilter;
  data.minFilter = T.LinearMipmapLinearFilter;
  data.generateMipmaps = true;
  data.channel = 1;
  data.needsUpdate = true;
  return { data, sizes, uv: new Uint16Array(packed, 12 + count * 4, 2 * sizes.reduce((a, b) => a + b, 0)) };
}

// Group transforms can animate while each assembled body keeps the same light-map coordinates.
export function fixedParts(vehicle) {
  const parts = [];
  vehicle.traverse((o) => {
    if (o.isMesh && o.parent.userData.stationary && !o.material.transparent) parts.push(o);
  });
  return parts;
}

// The light map stores only texture coordinates and ray visibility. It contains no artwork.
export function shadeCamper(vehicle, bake, uniforms) {
  filterSun(vehicle, uniforms);
  if (!bake) return;
  const fixed = fixedParts(vehicle);
  if (fixed.length !== bake.sizes.length || fixed.some((o, i) => o.geometry.index.count !== bake.sizes[i])) {
    console.warn('Model changed. Using dynamic light without the baked shadows.');
    return;
  }
  let offset = 0;
  for (const item of fixed) {
    const original = item.geometry;
    const geometry = original.toNonIndexed();
    const length = geometry.attributes.position.count * 2;
    geometry.setAttribute('uv1', new T.BufferAttribute(bake.uv.subarray(offset, offset + length), 2, true));
    offset += length;
    item.geometry = geometry;
    original.dispose();
    const mat = item.material;
    mat.aoMap = bake.data;
    mat.aoMapIntensity = 1;
  }
  vehicle.traverse((o) => {
    if (o.isMesh && o.material.aoMap && !o.geometry.attributes.uv1) {
      // Rolling tires share materials with the body and sample the unshadowed corner.
      o.geometry.setAttribute(
        'uv1',
        new T.BufferAttribute(new Uint8Array(o.geometry.attributes.position.count * 2), 2, true)
      );
    }
  });
}
