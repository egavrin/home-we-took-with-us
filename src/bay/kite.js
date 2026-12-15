import * as T from '../../vendor/three.module.min.js';
import {
  group,
  block,
  bar,
  disk,
  oval,
  star,
  paint,
  surface,
  assemble,
  V,
  HALF_PI as H
} from '../camper/workshop.js';
import { smooth } from '../routes.js';

const { sin, cos, PI } = Math;

export function kite(yard, m) {
  const sail = group(yard),
    frame = group(sail);
  const corners = [V(0, 1.176, 0), V(1.134, 0.264, 0.141), V(0, -1.554, 0), V(-1.134, 0.264, 0.141)];
  const seam = paint(0xffda99, 0.731, 0, { side: T.DoubleSide });
  const red = paint(0xce2519, 0.603, 0, { side: T.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4];
    surface(frame, [m.canvas, red, m.verdigris, m.gold][i], 8, 5, (u, v) => {
      const p = a
        .clone()
        .lerp(b, u)
        .lerp(V(0, 0.264, 0), v);
      p.z -= 0.105 * sin(u * PI) * sin(v * PI);
      return p.toArray();
    });
    bar(frame, seam, a.toArray(), b.toArray(), 0.018, 0.018, 6);
    bar(frame, m.oak, [0, 0.264, 0.018], a.toArray(), 0.022, 0.016, 7);
    bar(frame, m.twine, [0, 0, 0.465], a.clone().multiplyScalar(0.624).toArray(), 0.008, 0.006, 5);
  }
  for (const s of [-1, 1]) {
    disk(frame, seam, [0, 0.264, 0.051 * s], 0.377, 0.031, [H, 0, 0], 0.366, 28);
    star(frame, red, [0, 0.264, 0.084 * s], 0.291, 0.021);
  }
  assemble(frame, 'Parcel kite');
  const ties = [];
  const ribbon = surface(sail, red, 1, 44, () => [0, 0, 0]);
  ribbon.frustumCulled = false;
  for (let j = 0; j < 6; j++) {
    const knot = group(sail);
    for (const s of [-1, 1]) {
      oval(
        knot,
        [m.brass, m.canvas, m.verdigris][j % 3],
        [s * 0.136, 0, 0],
        [0.178, 0.079, 0.041],
        [0, 0, -s * 0.276],
        7
      );
    }
    block(knot, red, [0, 0, 0], [0.131, 0.109, 0.094], 0.036, null, 1);
    assemble(knot, 'Tail bow', false);
    ties.push(knot);
  }
  const cord = new T.BufferGeometry();
  cord.setAttribute('position', new T.BufferAttribute(new Float32Array(23 * 3), 3));
  const string = new T.Line(
    cord,
    new T.LineBasicMaterial({ color: 0xf5dfaa, transparent: true, opacity: 0.776 })
  );
  string.frustumCulled = false;
  yard.add(string);
  const spindle = group(yard);
  disk(spindle, m.twine, [0, 0, 0], 0.056, 0.186, [0, 0, H], 0.056, 13);
  for (const s of [-1, 1]) disk(spindle, m.brick, [0.085 * s, 0, 0], 0.079, 0.023, [0, 0, H], 0.081, 13);
  function update(t, child, color) {
    sail.visible = string.visible = spindle.visible = t > 342.71 && t < 428;
    if (!sail.visible) return;
    red.color.set(color);
    const spread = smooth(342.71, 348.633, t);
    const pull = smooth(349.51, 360.173, t);
    const climb = smooth(359.56, 377.361, t);
    const high = smooth(367.9, 393, t);
    const settle = smooth(405, 427.998, t);
    const wind = spread * (1 - settle);
    const h = (2.701 + 2.42 * pull + 13.574 * climb + 8.839 * high) * wind;
    const drift = sin(0.377 * t);
    sail.position.set(
      0.26 + wind * (-1.187 - 1.539 * drift + 4.82 * pull + 8.71 * climb + 7.86 * high),
      0.226 + h + 0.294 * wind * sin(0.886 * t),
      -0.931 + wind * (1.341 * cos(t * 0.408) + 1.736 * pull + 5.88 * high)
    );
    sail.rotation.set(
      -0.26 - 0.081 * cos(t * 0.876),
      0.116 + 1.362 * climb + 0.262 * drift,
      -0.17 - 0.261 * sin(0.937 * t)
    );
    sail.scale.setScalar(wind * (0.89 + 0.337 * climb));
    const trail = smooth(349.7, 361.54, t);
    const tail = (v) => {
      const a = 4.966 * t - 10.61 * v;
      return V(
        (0.476 * sin(a * 0.592) + 0.893 * v) * v,
        -1.52 - v * (0.256 + trail * 3.203),
        v * (0.248 * sin(a) + 1.391)
      );
    };
    const position = ribbon.geometry.attributes.position;
    for (let i = 0; i <= 44; i++) {
      const p = tail(i / 44);
      position.setXYZ(i * 2, p.x - 0.048, p.y, p.z);
      position.setXYZ(i * 2 + 1, p.x + 0.048, p.y, p.z + 0.033 * sin(t + i * 0.244));
    }
    position.needsUpdate = true;
    ribbon.geometry.computeVertexNormals();
    ties.forEach((g, i) => {
      g.position.copy(tail((i + 0.426) / 6));
      g.rotation.set(0.126, 0.172 * drift, 0.326 * cos(3.593 * t - 1.178 * i));
      g.scale.setScalar(0.155 + 0.845 * trail);
    });
    child.hands[0].getWorldPosition(spindle.position).sub(yard.position);
    spindle.rotation.y = child.root.rotation.y;
    spindle.scale.setScalar(wind);
    const pin = V(0, 0, 0.455)
      .applyQuaternion(sail.quaternion)
      .multiplyScalar(sail.scale.x)
      .add(sail.position);
    for (let i = 0; i < 23; i++) {
      const v = i / 22;
      const p = spindle.position.clone().lerp(pin, v);
      cord.attributes.position.setXYZ(
        i,
        p.x + sin(PI * v) * 0.064 * drift,
        p.y - 0.061 * h * sin(PI * v),
        p.z
      );
    }
    cord.attributes.position.needsUpdate = true;
  }
  return { sail, update };
}
