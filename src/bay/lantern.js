import { group, disk, star, oval, ring, paint, assemble } from '../camper/workshop.js';
import { lampGlow } from '../world/coast.js';

// The pierced brass rim, glass and handle repeat on the smaller lights across the bay.
export function lantern(parent, m) {
  const root = group(parent),
    glass = paint(0xffbe47, 0.31, 0.033, { emissive: 0xffa52a });
  const light = { value: 0 };
  const glow = lampGlow(light);
  star(root, m.brass, [0, 0, 0], 0.226, 0.074);
  for (const sign of [-1, 1]) {
    star(root, glass, [0, 0, 0.052 * sign], 0.194, 0.021);
    star(root, m.brass, [0, 0, 0.079 * sign], 0.054, 0.014);
  }
  disk(root, m.brass, [0, 0.212, 0], 0.033, 0.036, null, 0.04, 10);
  ring(root, m.brass, [0, 0.266, 0], 0.052, 0.011, null, 16);
  oval(root, glow, [0, 0, 0], [0.68, 0.68, 0.62], null, 15);
  assemble(root, 'Star lamp');
  function turn(on) {
    glass.emissiveIntensity = on * 2.7;
    light.value = on * 0.587;
  }
  return { root, turn };
}
