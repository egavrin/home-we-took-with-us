import * as T from '../../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

export const HALF_PI = Math.PI / 2;
export const TAU = Math.PI * 2;
export const V = (x, y, z) => new T.Vector3(x, y, z);

function place(group, item, at, rotation) {
  if (at) item.position.set(...at);
  if (rotation) item.rotation.set(...rotation);
  group.add(item);
  return item;
}

export function group(parent, at, rotation) {
  return place(parent, new T.Group(), at, rotation);
}

export function mesh(group, material, geometry, at, rotation) {
  return place(group, new T.Mesh(geometry, material), at, rotation);
}

export function block(group, m, at, size, r = 0, rotation, segments = 2) {
  const geo = r ? new RoundedBoxGeometry(...size, segments, r) : new T.BoxGeometry(...size);
  return mesh(group, m, geo, at, rotation);
}

export function oval(group, m, at, radii, rotation, segments = 20) {
  const sphere = new T.SphereGeometry(1, segments, Math.ceil(segments * 0.72));
  return mesh(group, m, sphere.scale(...radii), at, rotation);
}

export function disk(group, m, at, r, h, rotation, r2 = r, sides = 28) {
  return mesh(group, m, new T.CylinderGeometry(r, r2, h, sides), at, rotation);
}

export function ring(group, m, at, r, t, rotation, segments = 40) {
  return mesh(group, m, new T.TorusGeometry(r, t, 8, segments), at, rotation);
}

export function bar(group, m, a, b, r, r2 = r, sides = 9) {
  const u = V(...a),
    v = V(...b);
  const mid = u.clone().lerp(v, 0.5).toArray();
  const part = disk(group, m, mid, r2, u.distanceTo(v), null, r, sides);
  part.quaternion.setFromUnitVectors(V(0, 1, 0), v.sub(u).normalize());
  return part;
}

export function tube(group, m, points, r, closed = false, steps = 0, sides = 8) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => V(...p)),
    closed
  );
  return mesh(group, m, new T.TubeGeometry(path, steps || points.length * 3, r, sides, closed));
}

// Window frames have continuous curved corners, including the inside surface.
export function roundedPath(w, h, r, x = 0, y = 0) {
  const p = new T.Shape();
  const l = x - w / 2,
    t = y + h / 2,
    b = y - h / 2,
    a = x + w / 2;
  r = Math.min(w / 2, h / 2, r);
  p.moveTo(l + r, b);
  p.lineTo(a - r, b);
  p.absarc(a - r, b + r, r, -HALF_PI, 0, false);
  p.lineTo(a, t - r);
  p.absarc(a - r, t - r, r, 0, HALF_PI, false);
  p.lineTo(l + r, t);
  p.absarc(l + r, t - r, r, HALF_PI, Math.PI, false);
  p.lineTo(l, b + r);
  p.absarc(l + r, b + r, r, Math.PI, HALF_PI * 3, false);
  p.closePath();
  return p;
}

export function panel(parent, m, shape, at, depth, bevel = 0.004, rotation) {
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 5
  });
  geo.translate(0, 0, -depth / 2);
  return mesh(parent, m, geo, at, rotation);
}

export function frame(g, m, at, w, h, r, thickness, depth) {
  const outline = roundedPath(w, h, r);
  outline.holes.push(roundedPath(w - 2 * thickness, h - 2 * thickness, Math.max(0.003, r - thickness)));
  return panel(g, m, outline, at, depth, Math.min(thickness * 0.22, 0.005));
}

export function star(g, m, at, r, depth, points = 5, rotation) {
  const s = new T.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (TAU * i) / (points * 2);
    const size = r * (i % 2 ? 0.54 : 1);
    s[i ? 'lineTo' : 'moveTo'](size * Math.sin(a), size * Math.cos(a));
  }
  s.closePath();
  return panel(g, m, s, at, depth, r * 0.067, rotation);
}

// Drape fabric and form curved sheet metal with actual rows of vertices.
export function surface(parent, m, n, k, fn) {
  const geo = new T.PlaneGeometry(1, 1, n, k);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i);
    const [x, y, z, s = u, t = v] = fn(u, v);
    position.setXYZ(i, x, y, z);
    uv.setXY(i, s, t);
  }
  geo.computeVertexNormals();
  return mesh(parent, m, geo);
}

// Bake fixed parts in body coordinates. Wheels and the steering assembly stay independent.
export function assemble(root, name, stationary = true) {
  root.updateMatrixWorld(true);
  const relative = new T.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map();
  root.traverse((part) => {
    if (!part.isMesh) return;
    const geo = part.geometry;
    const m = part.material;
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(relative, part.matrixWorld));
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(geo);
  });
  root.clear();
  root.name = name;
  root.userData.stationary = stationary;
  for (const [material, parts] of groups) {
    const geo = parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
    const object = mesh(root, material, geo);
    object.castShadow = !material.transparent && !material.userData.noShadow;
    object.receiveShadow = !material.transparent;
    if (parts.length > 1) for (const p of parts) p.dispose();
  }
  return root;
}

export function paint(color, roughness = 0.65, metalness = 0, extras = {}) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...extras });
}
