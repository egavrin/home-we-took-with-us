import { V, group, block, disk, assemble, paint, HALF_PI } from '../camper/workshop.js';
import { rabbit } from './animals.js';
import { smooth } from '../routes.js';

// Planks between the rails, with a closed foot gate on each side.
function gates(stage, maps) {
  const booth = group(stage);
  const wood = paint(0xb78a58, 0.754, 0, { map: maps.oak, bumpMap: maps.oak, bumpScale: 0.0018 });
  const dark = paint(0x5c4232, 0.74, 0, { map: maps.oak });
  const cream = paint(0xffedc4, 0.623);
  const red = paint(0xb43929, 0.54);
  const iron = paint(0x333333, 0.47, 0.49);
  for (let i = -5; i <= 5; i++) {
    const z = i * 0.179;
    block(booth, wood, [0, -0.1, z], [1.22, 0.116, 0.169], 0.012);
    for (const s of [-1, 1]) {
      block(booth, wood, [s * 1.537, -0.102, z], [1.382, 0.119, 0.166], 0.012);
      block(booth, wood, [s * 3.518, -0.121, z], [2.534, 0.124, 0.165], 0.012);
      for (const x of [0.48, 1.055, 2.035, 3.966])
        disk(booth, iron, [s * x, -0.041, z], 0.017, 0.012, null, 0.017, 6);
    }
  }
  for (const s of [-1, 1]) {
    const gate = group(booth, [s * 3.92, -0.072, 0], [0, s * HALF_PI, 0]);
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = d * (1.033 + j * 1.738);
        block(gate, dark, [x, 0.294, 0], [0.167, 1.584, 0.176], 0.017);
        block(gate, cream, [x, 1.044, 0], [0.173, 0.157, 0.182], 0.011);
        if (!j) continue;
        for (const y of [0.271, 0.735])
          block(gate, wood, [x - d * 0.867, y, 0.102], [1.804, 0.114, 0.079], 0.009);
      }
    }
    for (const y of [0.131, 0.469, 0.824]) block(gate, cream, [0, y, 0], [1.867, 0.115, 0.065], 0.008);
    block(gate, cream, [-0.021, 0.485, 0.057], [1.929, 0.116, 0.049], 0.01, [0, 0, 0.371]);
    for (const y of [0.129, 0.837]) block(gate, iron, [-0.806, y, 0.05], [0.437, 0.067, 0.039], 0.007);
    const cross = group(gate, [1.34, 0, -0.09], [0, -0.255, 0]);
    block(cross, dark, [0, 0.77, 0], [0.116, 2.65, 0.116], 0.012);
    for (const d of [-1, 1]) {
      const arm = group(cross, [0, 1.77, 0.12 + d * 0.034], [0, 0, d * 0.549]);
      block(arm, cream, [0, 0, 0], [1.433, 0.175, 0.064], 0.011);
      for (const x of [-0.621, 0.621]) block(arm, red, [x, 0, 0.031], [0.148, 0.174, 0.008]);
    }
    disk(cross, iron, [0, 1.77, 0.188], 0.032, 0.04, [HALF_PI, 0, 0]);
  }
  assemble(booth, 'Pedestrian crossing');
}

export function crossing({ scene, map, events, crew, maps }) {
  const rail = map.paths.train;
  function site(s) {
    const p = rail.at(s),
      f = rail.at(s + 0.3).sub(rail.at(s - 0.3));
    return group(scene, p.toArray(), [0, Math.atan2(f.x, f.z), 0]);
  }
  const gate = site(370);
  gates(gate, maps);
  const bank = site(421);
  const bunny = rabbit(bank, false);
  const home = bank.localToWorld(V(4.197, 0, 0.306));
  bunny.root.position.set(4.197, map.height(home.x, home.z) - home.y, 0.306);
  bunny.root.rotation.y = -2.277;
  bank.name = 'Meadow listener';
  events.tales.register(bank, false);
  return {
    update(t) {
      const offset = rail.offset(crew.subject.train.userData.meters - 421);
      const listen = smooth(-46, -18, offset) - smooth(14, 32, offset);
      bunny.pose(t, 0, 0, listen, (1 - listen) * (0.51 + 0.346 * Math.sin(2.93 * t)));
    },
    frame({ shot }, t, view) {
      if (shot === 'listen') return view(V(302.83, 21.45, 7.88), V(295.8, 20.78, 2.77), 45.9);
      return view(bank.localToWorld(V(5.245, 0.482, -0.683)), bank.localToWorld(V(0, 0.582, 1.77)), 60.16);
    }
  };
}
