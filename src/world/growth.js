import * as T from '../../vendor/three.module.min.js';

export const tau = Math.PI * 2;
export const point = (x, y, z) => new T.Vector3(x, y, z);
export const tint = (c, m) => [c[0] * m, c[1] * m, c[2] * m];
export const radial = (r, y, a) => point(r * Math.cos(a), y, r * Math.sin(a));

// A small mesh builder for tapered limbs, folded leaves, stone and seed heads.
export class Growth {
  constructor(random) {
    this.random = random;
    this.points = [];
    this.uv = [];
    this.pigment = [];
    this.triangles = [];
  }
  vertex(p, c, type, u = 0, v = 0) {
    this.points.push(p.x, p.y, p.z);
    this.pigment.push(...c, type);
    this.uv.push(u, v);
    return this.points.length / 3 - 1;
  }
  strip(a, b, c, d) {
    this.triangles.push(a, b, c, c, b, d);
  }
  // An open, buckled triangle or a folded diamond. No plane turns toward the camera.
  leaf(a, delta, wide, color, kind = 0, fold = true) {
    const b = a.clone().add(delta);
    const mid = a.clone().addScaledVector(delta, 0.46);
    const k = this.vertex(a, tint(color, 0.73), kind);
    this.vertex(mid.clone().sub(wide), color, kind);
    this.vertex(mid.clone().add(wide), tint(color, 0.88), kind);
    if (fold) {
      this.vertex(b, tint(color, 1.067), kind);
      this.strip(k, k + 1, k + 2, k + 3);
    } else this.triangles.push(k, k + 1, k + 2);
  }
  stem(path, radii, c = [1, 1, 1], kind = 1, n = 7) {
    let v = 0,
      side = point(0, 0, 1);
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      if (i) v += p.distanceTo(path[i - 1]);
      const dir = path[Math.min(i + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, i - 1)])
        .normalize();
      if (Math.abs(side.dot(dir)) > 0.999) side = point(1, 0, 0);
      const across = dir.clone().cross(side).normalize();
      side = across.clone().cross(dir).normalize();
      for (let j = 0; j <= n; j++) {
        const a = (tau * j) / n;
        const radius =
          radii[i] * (1 + 0.067 * Math.sin(5 * a + i * 0.79) + 0.045 * Math.cos(3 * a - i * 0.32));
        const node = p
          .clone()
          .addScaledVector(across, Math.cos(a) * radius)
          .addScaledVector(side, Math.sin(a) * radius);
        const k = this.vertex(node, c, kind, (j / n) * Math.max(0.27, radii[0] * 3.74), v * 0.487);
        if (i && j) this.strip(k - n - 2, k - 1, k - n - 1, k);
      }
    }
  }
  blob(p, scale, color, kind = 2, n = 7, m = 5, rough = 0.24) {
    const phase = this.random() * tau;
    for (let row = 0; row <= m; row++) {
      const t = row / m;
      const r = Math.sin(t * Math.PI),
        y = -Math.cos(t * Math.PI);
      const light = 0.67 + 0.414 * t;
      for (let col = 0; col <= n; col++) {
        const a = ((col % n) / n) * tau + phase + 0.3 * (row % 2);
        const w = 1 + rough * (0.45 * Math.sin(3 * a + row * 2.7) + 0.42 * Math.cos(7 * a + 0.7 * row));
        const node = point(
          Math.cos(a) * r * scale.x * w,
          y * scale.y * (1 + rough * 0.5 * Math.sin(4 * a) * r),
          Math.sin(a) * r * scale.z * w
        ).add(p);
        const i = this.vertex(node, tint(color, light * (0.815 + this.random() * 0.324)), kind);
        if (row && col) this.strip(i - n - 2, i - 1, i - n - 1, i);
      }
    }
  }
  finish(shade) {
    const geo = new T.BufferGeometry();
    geo.setIndex(this.triangles);
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.pigment, 4));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    if (shade) geo.userData.shadowHull = shade.finish();
    return geo;
  }
}
