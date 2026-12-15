import { SplineCurve, Vector2, Vector3 } from '../../vendor/three.module.min.js';
import { assemble, bar, block, disk, group, ring, surface, tube, TAU } from '../camper/workshop.js';

export function balloon(parent, m, envelopeOnly = false) {
  const shape = new SplineCurve(
    [
      [1.32, -8.8],
      [1.68, -7.67],
      [4.15, -4.87],
      [7.04, -1.56],
      [8.46, 1.14],
      [8.52, 4.34],
      [7.39, 7.44],
      [5.01, 9.52],
      [2.65, 10.36],
      [0, 10.7]
    ].map((p) => new Vector2(...p))
  );
  const count = 20;
  // Each fabric panel’s seams have a lower radius than the centre of its fabric.
  for (let i = 0; i < count; i++) {
    const cloth = [m.poppy, m.canvas, m.rust, m.gold, m.canvas][i % 5];
    surface(parent, cloth, 6, 26, (u, v) => {
      const a = (TAU * (i + u)) / count;
      const p = shape.getPoint(v);
      const radius = p.x * (1 + 0.042 * Math.sin(Math.PI * u));
      return [Math.sin(a) * radius, p.y, Math.cos(a) * radius];
    });
    if (envelopeOnly) continue;
    const a = (TAU * i) / count;
    bar(
      parent,
      m.dark,
      [0.76 * Math.sin(a), -10.43, 0.76 * Math.cos(a)],
      [1.33 * Math.sin(a), -8.77, 1.33 * Math.cos(a)],
      0.021
    );
  }
  disk(parent, m.paint, [0, -8.68, 0], 1.46, 0.63, null, 1.25, 36);
  disk(parent, m.poppy, [0, 10.58, 0], 1.65, 0.18, null, 1.43, 36);
  if (envelopeOnly) return;
  block(parent, m.oak, [0, -11.27, 0], [1.76, 1.17, 1.42], 0.183);
  block(parent, m.dark, [0, -10.726, 0], [1.89, 0.145, 1.58], 0.063);
  for (const x of [-0.769, 0.769])
    for (const z of [-0.611, 0.611]) bar(parent, m.dark, [x, -10.82, z], [x * 0.74, -9.558, z * 0.78], 0.042);
}

export function sailing(parent, m) {
  const boat = group(parent, null, [0, -0.17, 0]);
  for (const side of [-1, 1]) {
    surface(boat, m.paint, 20, 5, (u, v) => {
      const t = 2 * u - 1;
      return [
        t * 4.76,
        -0.257 + v * 0.913 + t * t * 0.26,
        side * (1.28 - 0.06 * t) * (1 - Math.pow(Math.abs(t), 2.3)) * (0.21 + 0.79 * Math.sqrt(v))
      ];
    });
    const points = Array.from({ length: 16 }, (_, i) => {
      const t = (2 * i) / 15 - 1;
      return [t * 4.76, 0.673 + t * t * 0.26, side * (1.28 - 0.06 * t) * (1 - Math.pow(Math.abs(t), 2.3))];
    });
    tube(boat, m.trim, points, 0.108);
  }
  block(boat, m.trim, [-0.65, 0.771, 0], [3.32, 0.862, 1.795], 0.268);
  block(boat, m.railGlass, [-0.69, 0.955, 0], [2.98, 0.219, 1.855], 0.06);
  bar(boat, m.oak, [0.41, 0.655, 0], [0.41, 12.88, 0], 0.084, 0.05);
  bar(boat, m.oak, [0.41, 1.78, 0], [-4.17, 1.872, 0], 0.069);
  for (const sign of [-1, 1]) {
    const peak = sign === 1 ? 10.37 : 12.61;
    const spread = sign === 1 ? 3.94 : 4.54;
    surface(boat, m.canvas, 13, 16, (u, v) => {
      const s = 1 - v;
      return [
        0.41 + sign * (0.09 + u * spread * s),
        v * peak + s * (1.911 + 0.26 * u),
        (0.043 + 0.82 * Math.sin(Math.PI * u)) * s
      ];
    });
    bar(boat, m.dark, [0.41, peak, 0], [4.67 * sign, 0.89, 0], 0.022);
  }
  surface(boat, m.poppy, 5, 1, (u, v) => [
    0.41 - u * 1.83,
    12.87 - (1 - v) * 0.68 * (1 - u),
    0.115 * Math.sin(u * 7.26)
  ]);
}

function rolls(g, m, r, route) {
  for (const [s, d] of [
    [43, 9],
    [72, 21],
    [84, 9.4],
    [89, 10.2],
    [104, 17],
    [118, 22],
    [141, 6.83],
    [146, 9.25],
    [186, 15.2],
    [192, 22.64],
    [196, 12.3],
    [204, 18.3],
    [259, 20],
    [268, 16.3],
    [338, 9.12],
    [341, 8.75],
    [358, 15.74],
    [369, 12.82],
    [391, -11.74],
    [409, -7.68],
    [424, -13.7],
    [435, -10.29],
    [455, -26.84],
    [513, 8.38]
  ]) {
    const y = route.ground(d, s),
      x = route.path(s) + d;
    const dx = route.ground(d + 0.5, s) - route.ground(d - 0.5, s);
    const ds = route.ground(d, s + 0.5) - route.ground(d, s - 0.5);
    const scale = 0.88 + 0.35 * r(),
      radius = 0.803 * scale;
    const bed = group(g, [x, y - 0.048, -s]);
    bed.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-dx, 1, ds).normalize());
    const roll = group(bed, [0, radius, 0], [0, r() * TAU, 0]);
    disk(roll, m.straw, [0, 0, 0], radius, scale * 1.34, [Math.PI / 2, 0, 0], radius, 28);
    for (const z of [-1, 1]) {
      ring(roll, m.twine, [0, 0, z * scale * 0.418], radius, 0.015);
      for (let j = 1; j < 5; j++) ring(roll, m.twine, [0, 0, z * scale * 0.673], radius * j * 0.195, 0.009);
    }
  }
}

export function alpine(scene, g, m, r, route) {
  rolls(g, m, r, route);
  const air = group(scene),
    water = group(scene);
  balloon(air, m);
  sailing(water, m);
  for (const [item, name] of [
    [air, 'Balloon'],
    [water, 'Sloop']
  ]) {
    assemble(item, name, false);
    for (const piece of item.children) {
      piece.castShadow = false;
      piece.layers.enable(1);
    }
  }
  return (time) => {
    air.position.set(64 + time * 1.12, 54 - 20 * Math.sin(time * 0.013), -452 - 0.27 * time);
    air.rotation.y = 0.041 + 0.013 * time;
    water.position.set(135 - 0.287 * time, 0.016 * Math.sin(0.81 * time), -711 - 0.05 * time);
    water.rotation.z = 0.013 * Math.sin(0.609 * time);
  };
}
