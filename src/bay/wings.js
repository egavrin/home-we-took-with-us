import { V, group, surface, paint, assemble } from '../camper/workshop.js';
import { rigPoint } from './fleet.js';
import { drawingTable } from './album.js';
import { smooth } from '../routes.js';
import { DoubleSide } from '../../vendor/three.module.min.js';

function glider(hand) {
  const plane = group(hand);
  const gold = paint(0xffbf21, 0.711, 0, { side: DoubleSide });
  const ochre = paint(0xdb6333, 0.73, 0, { side: DoubleSide });
  surface(plane, ochre, 1, 1, (u, v) => [0, 0.034 + 0.031 * v - u * (0.003 + 0.065 * v), 0.224 - v * 0.328]);
  for (const s of [-1, 1]) {
    const wing = (u, v, lift = 0) => [
      s * u * (0.004 + 0.177 * v),
      0.034 + 0.031 * v + 0.017 * u + lift,
      0.224 - v * (0.328 + 0.044 * u)
    ];
    surface(plane, gold, 1, 1, wing);
    surface(plane, ochre, 1, 1, (u, v) => wing(0.76 + 0.24 * u, v, 0.0014));
  }
  return assemble(plane, 'Pocket floatplane', false);
}

export function seaWings({ crew, maps, events, wildlife, route }) {
  const { plane, camper, boat, dive } = crew.subject;
  const { whale, calf } = wildlife;
  const { child, yard } = events.tales.hill;
  const paper = route.endless ? null : glider(child.hands[1]);
  const album = route.endless ? null : drawingTable(camper, maps, 'wings');
  const cabin = (x, y, z) => rigPoint(plane, x, y, z);
  const mom = (x, y, z) => rigPoint(whale, x, y, z);
  const pilot = plane.getObjectByName('Floatplane pilot');
  return {
    update(t) {
      if (route.endless) return;
      album.update(t);
      const hand = smooth(1.7, 7.21, t) - smooth(12, 21, t);
      child.root.position.set(-61.73, 0.776, 85.66).sub(yard.position);
      child.root.rotation.y = 0.515 + 1.14 * smooth(1.1, 13.145, t);
      child.pose(t, {
        turn: 0.17 * Math.sin(0.53 * t),
        nod: 0.216 - 0.327 * hand,
        right: [0.403, 0.026 + 0.642 * hand, 0.349 + 0.131 * hand]
      });
      paper.rotation.set(0.18 - 0.274 * hand, 0.2, 0.55 * Math.cos(0.534 * t));
    },
    frame({ shot, at }, t, view) {
      const k = smooth(-1.07, 12.76, t - at);
      const pod = whale.position.clone().lerp(calf.position, 0.363);
      switch (shot) {
        case 'model':
          return view(
            V(-63.475 + 0.966 * k, 2.078 + 0.26 * k, 84.097),
            child.root.getWorldPosition(V()).add(V(0.64, 1.181, 0.549)),
            42.2
          );
        case 'runway':
          return view(
            cabin(-14.76 + 1.277 * k, 4.496 + 1.21 * k, -12.1 + 18.1 * k),
            cabin(0, 1.94, 0.1),
            39.7
          );
        case 'aloft':
          return view(cabin(-13.41 - 4.77 * k, 6.12 + 9.751 * k, 17.1), cabin(1.31, 1.17, -2.36), 39.7);
        case 'glance':
          return view(
            cabin(-3.751 + 0.38 * k, 2.891, -2.106 + 2.94 * k),
            pilot.getWorldPosition(V()).add(V(0, 1.19, -0.133)),
            36.46
          );
        case 'ivory':
          return view(mom(-7.12 + 3.09 * k, 26.8 - 8.73 * k, -9.41 + 4.23 * k), pod, 37.85);
        case 'parallel': {
          const center = plane.position.clone().lerp(pod, 0.463);
          const radius = Math.hypot(18.9, plane.position.distanceTo(pod) * 1.036);
          const eye = center.clone().add(V(0.49, 1.058, 0.237).multiplyScalar(radius));
          return view(eye, center, 41.55);
        }
        case 'breaching':
          return view(
            mom(13.87 - 2.29 * k, 4.89 + 3.42 * k, -13.483 + 1.074 * k),
            pod.clone().add(V(0, 1.56, 0)),
            36.21
          );
        case 'below': {
          const eye = rigPoint(dive, 0.01, 1.37, -0.79);
          const aim = pod.clone().add(V(6.717 - 3.41 * k, 5.62, 4.39));
          return view(eye, aim, 69);
        }
        case 'copy':
          return view(mom(7.97 - 3.829 * k, -4.233, -12.17 + 1.956 * k), pod, 51);
        case 'giants':
          return view(mom(13.71 + 6 * k, -4.18, -1.25 + 9.739 * k), pod.add(V(0, 0.881, 0)), 42);
        case 'trailing':
          return view(
            rigPoint(dive, -10.93 + 0.49 * k, -1.47, -5.7 + 1.84 * k),
            dive.position.clone().lerp(pod, 0.407),
            48.86
          );
        case 'watched':
          return view(rigPoint(boat, -0.234, 1.526, -2.868), pod.clone().setY(0.87), 28.3 - 7.94 * k);
        case 'homebank':
          return view(
            rigPoint(camper, 0.718, 1.623, 1.035),
            plane.position.clone().lerp(V(-99, 18, 26), 0.514),
            41.21
          );
        case 'return':
          return view(V(-66.71, 2.25 + 1.311 * k, 78.178), plane.position.clone().add(V(0, 1.35, 0)), 36.1);
        case 'sketch':
          return album.frame(t, view);
      }
    }
  };
}
