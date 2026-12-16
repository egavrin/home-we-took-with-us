import * as T from '../../vendor/three.module.min.js';
import { randomStream, smooth } from '../routes.js';
import { star, V } from '../camper/workshop.js';

// Only light is drawn. Stems, curtains and the toys occlude the points in 3D.
function lights(parent, count, diameter) {
  const geo = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const energy = new T.BufferAttribute(new Float32Array(count), 1);
  geo.setAttribute('position', positions);
  geo.setAttribute('energy', energy);
  const scale = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { scale },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float scale;
      attribute float energy;
      varying float radiance;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(scale*projectionMatrix[1][1]/max(.5,-p.z),1.,144.);
        radiance=energy*smoothstep(.35,1.12,-p.z)*(1.-smoothstep(20.,51.,-p.z));
      }`,
    fragmentShader: /* glsl */ `
      varying float radiance;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=dot(p,p);
        vec3 light=vec3(1.,.98,.59)*exp(-780.*d)+vec3(.69,.391,.046)*exp(-123.*d)+
                   vec3(.32,.204,.023)*exp(-22.*d);
        gl_FragColor=vec4(light,radiance);
      }`
  });
  const points = new T.Points(geo, material);
  points.frustumCulled = false;
  points.onBeforeRender = (renderer) => {
    scale.value = renderer.domElement.height * diameter * 0.5;
  };
  parent.add(points);
  return { positions, energy };
}

export function fireflies(vehicle, { badge, stitches }, route) {
  const random = randomStream(route.seed + 300);
  const { point: clearing, forward } = route.map.actor('camper', 150, 'forest');
  const glade = Array.from({ length: 92 }, (_, i) => {
    const d = (i % 2 ? 1 : -1) * (2.1 + 16 * random());
    const p = clearing.clone().addScaledVector(forward, -10 + random() * 34);
    p.x -= forward.z * d;
    p.z += forward.x * d;
    p.y = route.map.height(p.x, p.z) + 0.53 + random() * 1.69;
    return p;
  });
  const outside = lights(vehicle.parent, glade.length, 0.59);
  const inside = lights(vehicle, stitches.length, 0.109);
  const visit = new T.CatmullRomCurve3([
    V(-0.03, 1.825, -1.925),
    V(0.214, 1.676, -1.736),
    V(0.39, 1.718, -1.616),
    V(0.418, 1.492, -1.545),
    badge
  ]);
  // The paths end on the embroidered stars, measured before the fabric is batched.
  const paths = [
    [V(0.732, 1.593, 1.05), V(0.322, 1.731, 1.194), V(0.221, 1.413, 1.024)],
    [V(-0.754, 1.691, 0.72), V(-0.51, 1.335, 1.067), V(-0.19, 1.534, 0.866)],
    [V(0.467, 1.804, 0.782), V(0.482, 1.443, 1.028), V(0.157, 1.222, 0.995)]
  ].map((path, i) => new T.CatmullRomCurve3([...path, stitches[i].point.clone().add(V(0, 0, -0.006))]));
  const sparks = stitches.map(({ point, angle, radius }) => {
    const glow = new T.MeshBasicMaterial({
      color: 0xffe379,
      toneMapped: false,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const spark = star(vehicle, glow, point.toArray(), radius * 0.726, 0.001);
    spark.quaternion.copy(angle);
    spark.translateZ(0.0036);
    return glow;
  });
  const flies = stitches.map(() => new T.Vector4());
  const point = V(0, 0, 0);
  return {
    uniforms: { flies: { value: flies } },
    fragment: /* glsl */ `
      uniform vec4 flies[3];
      vec3 keepsakeLight(vec3 p){
        if(flies[0].w==0.) return vec3(0.);
        float glow=0.;
        for(int i=0;i<3;i++){
          vec3 q=p-flies[i].xyz;
          glow+=flies[i].w*(.0011/(.00146+dot(q,q)));
        }
        return vec3(1.,.45,.058)*glow;
      }`,
    update(time) {
      const dusk = smooth(136, 153, time);
      for (let i = 0; i < glade.length; i++) {
        const p = glade[i];
        const a = i * 13.9 + 0.591 * time;
        outside.positions.setXYZ(
          i,
          p.x + 0.43 * Math.cos(a),
          p.y + 0.218 * Math.sin(1.37 * a),
          p.z + 0.319 * Math.sin(a)
        );
        outside.energy.setX(i, dusk * (0.59 + 0.42 * Math.sin(time * (0.82 + 0.028 * (i % 9)) + i * 3.71)));
      }
      for (const [i, path] of paths.entries()) {
        const start = 161.1 + 1.48 * i;
        const u = smooth(start, start + 6.04, time);
        path.getPoint(u, point);
        point.y += 0.043 * Math.sin(13 * u + i) * Math.sin(Math.PI * u);
        const intensity = smooth(start, start + 1.4, time);
        inside.positions.setXYZ(i, point.x, point.y, point.z);
        const landed = smooth(0.91, 1, u);
        inside.energy.setX(i, intensity * (1.21 - 1.095 * landed));
        flies[i].set(point.x, point.y, point.z, intensity * (1 - 0.727 * landed));
        sparks[i].opacity = landed;
      }
      // One light visits the cow's badge in the windscreen shot before the others settle.
      if (time < 157) {
        const u = smooth(141.4, 150.6, time);
        visit.getPoint(u, point);
        const power = smooth(141.4, 144.1, time) * (1 - smooth(153, 157, time));
        inside.positions.setXYZ(0, point.x, point.y, point.z);
        inside.energy.setX(0, power * (1.26 - 0.84 * smooth(0.88, 1, u)));
        flies[0].set(point.x, point.y, point.z, power);
      }
      for (const batch of [inside, outside]) {
        batch.positions.needsUpdate = true;
        batch.energy.needsUpdate = true;
      }
    }
  };
}
