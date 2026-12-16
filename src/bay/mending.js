import { group, block, bar, star, surface, assemble } from '../camper/workshop.js';
import { DAY } from './map.js';

export function stitchStar(corner, m) {
  block(corner, m.patch, [0, 0, 0], [0.624, 0.538, 0.018], 0.008);
  star(corner, m.red, [0, 0, 0.014], 0.211, 0.008);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++)
      bar(
        corner,
        m.twine,
        [-0.29 + i * 0.043, s * 0.239, 0.017],
        [-0.264 + i * 0.043, s * 0.239, 0.017],
        0.0042,
        0.0042,
        4
      );
    for (let i = 0; i < 11; i++)
      bar(
        corner,
        m.twine,
        [s * 0.29, -0.224 + i * 0.043, 0.017],
        [s * 0.29, -0.197 + i * 0.043, 0.017],
        0.0042,
        0.0042,
        4
      );
  }
}

// Shape the patch over the billowing canvas. It relaxes with the rest of the
// sail in a calm, including the thread around the edge of the repair.
export function rigSails(rig, m, patched) {
  const sheets = group(rig, null, [0, -0.17, 0]);
  const boat = group(sheets);
  for (const sign of [-1, 1]) {
    const peak = sign === 1 ? 10.37 : 12.61;
    const spread = sign === 1 ? 3.94 : 4.54;
    surface(boat, m.canvas, 23, 24, (u, v) => {
      const s = 1 - v;
      return [
        0.41 + sign * (0.09 + u * spread * s),
        v * peak + s * (1.911 + 0.26 * u),
        (0.043 + 0.82 * Math.sin(Math.PI * u)) * s
      ];
    });
  }
  assemble(boat, 'Main and jib', false);
  if (patched) {
    const patch = group(sheets);
    const fabric = { patch: m.straw, red: m.oxide, twine: m.ivory };
    for (const s of [-1, 1]) {
      const corner = group(patch, [-1.733, 3.396, s * 0.014], [0, s < 0 ? Math.PI : 0, -0.131]);
      stitchStar(corner, fabric);
    }
    assemble(patch, 'Stitched sail of the bay', false);
    for (const { geometry } of patch.children) {
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const along = (0.32 - p.getX(i)) / 4.54;
        const h = (12.61 - p.getY(i) + 0.26 * along) / (12.61 - 1.911);
        const bulge = (0.043 + 0.82 * Math.sin((Math.PI * along) / h)) * h;
        p.setZ(i, p.getZ(i) + bulge);
      }
      geometry.computeVertexNormals();
    }
  }
  return sheets;
}

export function trimSails(rig, u, day, time) {
  const sheets = rig.userData.sheets;
  const wind = u.breeze.value;
  sheets.scale.z = 0.104 + wind * (0.881 + 0.063 * Math.sin(u.windTime.value * 0.959));
  const patch = sheets.children[1];
  if (patch) patch.visible = day > 0 && (day % 4 !== 0 || time % DAY < 117 || time % DAY > 366);
}
