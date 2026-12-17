import * as T from '../../vendor/three.module.min.js';
import { V, TAU } from '../camper/workshop.js';
import { actor } from './cast.js';

const { sin, cos, sqrt, max } = Math;
const down = V(0, -1, 0);

// Solve both links against the same target. Tools and parcels stay attached to the palm.
function bend(upper, lower, origin, tip, length, pole) {
  const line = tip.clone().sub(origin);
  const d = line.length();
  line.normalize();
  const normal = pole.addScaledVector(line, -pole.dot(line)).normalize();
  const hinge = origin
    .clone()
    .lerp(tip, 0.5)
    .addScaledVector(normal, sqrt(max(0.00009, length * length - d * d * 0.25)));
  upper.position.copy(origin);
  lower.position.copy(hinge);
  for (const [part, to] of [
    [upper, hinge],
    [lower, tip]
  ]) {
    const vector = to.clone().sub(part.position);
    part.scale.y = vector.length() / length;
    part.quaternion.setFromUnitVectors(down, vector.normalize());
  }
}

function resident({ child, braid, hat, skin, apron, beard }) {
  if (child) return skin ? 'deckkid' : braid ? 'keeper' : 'junior';
  if (hat === 'guard') return skin ? 'aviator' : braid ? 'post' : beard ? 'engineer' : 'pilot';
  if (hat === 'rain') return beard ? 'sailor' : 'fisherman';
  if (hat === 'bow') return apron ? 'baker' : skin ? 'passenger' : 'driver';
  if (hat === 'straw') return beard ? 'elder' : 'gardener';
  return braid ? 'postwoman' : skin ? 'rambler' : 'walker';
}

export function person(parent, style) {
  const { coat, child = false, hat, trim = 0xffedce, legs = 0x4c6377, hair = 0x68422d } = style;
  const colors = [
    coat,
    legs,
    hair,
    hat === 'guard' ? 0xb23725 : trim,
    hat === 'rain' ? coat : 0xb72921,
    trim
  ];
  const { root, mesh, joints, play, reset } = actor(parent, resident(style), style.name, colors);
  const { Chest: body, Head: head } = joints;
  root.userData.seated = !!style.seated;
  root.scale.setScalar(style.scale ?? (child ? 0.733 : 1));
  if (style.seated) mesh.material.color.multiplyScalar(1.17);
  const phase = style.name.length * 0.736 + style.name.charCodeAt(0) * 0.322;
  const limbs = ['L', 'R'].map((suffix, index) => {
    const hand = joints['Hand' + suffix];
    const grip = new T.Object3D();
    grip.name = 'Grip' + suffix;
    body.add(grip);
    return {
      s: index ? 1 : -1,
      upper: joints['Upper' + suffix],
      lower: joints['Fore' + suffix],
      hand,
      grip,
      fingers: joints['Fingers' + suffix],
      tips: joints['Tips' + suffix],
      thumb: joints['Thumb' + suffix],
      eye: joints['Eye' + suffix],
      thigh: joints['Thigh' + suffix],
      shin: joints['Shin' + suffix],
      foot: joints['Foot' + suffix]
    };
  });

  // The recording controls the gait. Story cues own the head, hands, seat and ground contacts.
  function pose(
    t,
    {
      stride = 0,
      period = 1.16 * root.scale.x,
      walk = 0,
      wave = 0,
      sit = 0,
      crouch = 0,
      lean = 0,
      turn = 0,
      nod = 0,
      stroke = 0,
      pet = 0,
      tray = 0,
      reach = 1,
      left = null,
      right = null,
      leftContact = null,
      rightContact = null,
      footTargets = null,
      floorAt = null
    } = {}
  ) {
    reset();
    const breath = 0.004 * sin(2.5 * t + phase);
    play('walk', stride / TAU, walk);
    body.position.y += breath - 0.347 * crouch - 0.476 * sit;
    body.position.z += 0.042 * crouch;
    body.rotation.x += lean + 0.247 * crouch;
    head.rotation.set(
      nod - 0.57 * body.rotation.x + 0.017 * sin(t * 2.08 + phase),
      turn - 0.43 * body.rotation.y + 0.027 * sin(t * 1.94 + phase),
      -0.7 * body.rotation.z - 0.036 * sin(t * 1.363 + phase),
      'YXZ'
    );
    const blink = Math.pow(max(0, cos(t * 1.383 + phase + 0.351 * sin(0.91 * t + phase))), 375);
    mesh.morphTargetInfluences[0] = blink;
    mesh.morphTargetInfluences[1] = 0.34 + 0.089 * sin(t * 0.891 + phase) + 0.27 * wave;
    for (const { s, upper, lower, hand, grip, fingers, tips, thumb, eye, thigh, shin, foot } of limbs) {
      eye.rotation.set(0.041 * nod, 0.061 * turn + 0.027 * sin(1.76 * t + phase), 0);
      const target = s === 1 ? right : left,
        hello = s === 1 ? wave : 0;
      const goal = grip.position
        .set(s * 0.273, -0.152 + breath, 0.099 + 0.108 * crouch)
        .lerp(hand.position, walk);
      if (target) goal.lerp(V(...target), reach);
      // Contacts are in the shared stage, independent of a moving shoulder or a bowed chest.
      const contact = s === 1 ? rightContact : leftContact;
      if (contact?.weight) {
        const world = root.parent.localToWorld(contact.point.clone());
        goal.lerp(body.worldToLocal(world), contact.weight);
      }
      if (hello) goal.lerp(V(0.449 + 0.118 * sin(5.96 * t), 0.921 + 0.031 * cos(t * 5.96), 0.257), hello);
      bend(upper, lower, V(s * 0.219, 0.461, 0), goal, 0.322, V(s * 0.51, -0.75, -1));
      // Bend the fingers around a held handle. The unrotated grip also carries paper and kite props.
      const close = (0.19 + (target ? 0.75 * reach : 0)) * (1 - hello);
      hand.position.copy(goal);
      hand.quaternion.copy(lower.quaternion);
      if (hello) {
        const up = new T.Quaternion().setFromEuler(
          new T.Euler(-2.992, s * 1.29, -s * 0.13 + 0.202 * sin(t * 5.96), 'ZXY')
        );
        hand.quaternion.slerp(up, hello);
      }
      const touch = s === 1 ? stroke : pet;
      const cup = contact?.cup ? contact.weight : 0;
      const flatness = Math.max(tray, cup);
      if (touch || flatness) {
        const flat = new T.Quaternion().setFromEuler(
          new T.Euler(-Math.PI / 2, 0, ((flatness ? -s : s) * Math.PI) / 2, 'ZXY')
        );
        if (cup) flat.premultiply(body.quaternion.clone().invert());
        hand.quaternion.slerp(flat, touch || flatness);
      }
      if (close) {
        hand.position.sub(
          V(-s * 0.026 * (1 - flatness), -0.036, 0)
            .applyQuaternion(hand.quaternion)
            .multiplyScalar(close)
        );
        bend(upper, lower, V(s * 0.219, 0.461, 0), hand.position, 0.322, V(s * 0.51, -0.75, -1));
      }
      const flex = close * (1 - 0.83 * touch - 0.922 * tray - 0.62 * cup);
      fingers.rotation.z = -s * (0.93 * flex - 0.156 * hello);
      tips.rotation.z = -s * (1.24 * flex + 0.084 * tray);
      thumb.rotation.x = 0.162 + 0.805 * flex;

      // Foot Z in the clip is a fraction of a stride. Roll on the heel or toe, keeping the sole above the ground.
      const pitch = foot.rotation.x;
      foot.position.z *= period / root.scale.x;
      foot.position.x += 0.022 * s * (1 - walk);
      foot.position.y += sin(Math.abs(pitch)) * (pitch > 0 ? 0.159 : 0.069);
      foot.position.z += 0.223 * crouch * s;
      if (style.seated) foot.position.set(0.135 * s, 0.297, 0.468);
      foot.position.x += s * 0.067 * sit;
      foot.position.z += 0.492 * sit;
      foot.rotation.x += 0.27 * sit;
      if (footTargets) {
        // Contacts live on the stage. Solve the knees after the tread or pedal has moved.
        foot.position
          .copy(footTargets[s > 0 ? 1 : 0])
          .sub(root.position)
          .applyQuaternion(root.quaternion.clone().invert())
          .divideScalar(root.scale.x);
        foot.rotation.set(0, 0, 0);
      }
      if (floorAt) {
        const pos = foot.position
          .clone()
          .multiply(root.scale)
          .applyQuaternion(root.quaternion)
          .add(root.position);
        foot.position.y += (floorAt(pos) - root.position.y) / root.scale.y;
      }
      const socket = body.position.clone().add(V(0.102 * s, -0.008, 0));
      const ankle = V(0, 0.073, 0).applyQuaternion(foot.quaternion).add(foot.position);
      bend(thigh, shin, socket, ankle, 0.385, V(s * 0.165, 0, 1));
    }
  }
  return { root, head, pose, hands: limbs.map((l) => l.grip) };
}
