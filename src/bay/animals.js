import { smooth } from '../routes.js';
import { V, TAU } from '../camper/workshop.js';
import { actor } from './cast.js';

const { sin, cos } = Math;

function blink(mesh, t, rest = 0) {
  const pulse = Math.max(0, cos(1.46 * t + 0.53 * sin(t * 0.83))) ** 249;
  mesh.morphTargetInfluences[0] = Math.max(pulse, rest);
}

export function animal(parent, type) {
  const { root, mesh, joints: j, reset, play, cycle } = actor(parent, type);
  const dog = type === 'dog',
    cat = type === 'cat',
    lamb = type === 'lamb',
    sheep = !dog && !cat;
  root.scale.setScalar(cat ? 0.536 : lamb ? 0.644 : dog ? 0.933 : 1.04);
  mesh.material.color.setScalar(cat ? 1.002 : sheep ? 1.03 : 1.25);
  function pose(
    t,
    {
      stride = 0,
      period = 0,
      walk = 0,
      nod = 0,
      turn = 0,
      crouch = 0,
      wag = 0,
      hop = 0,
      lap = 0,
      pawHeight = null,
      tilt = 0,
      rest = 0,
      sit = 0
    } = {}
  ) {
    reset();
    play('idle', t / (sheep ? 4 : 3));
    if (walk && cycle) play('stride', (stride * period) / (cycle * root.scale.y * TAU), walk);
    if (sheep) {
      const feed = smooth(0.39, 1.21, nod);
      play('graze', t / 4, feed);
      j.Head.rotateX((1 - feed) * (nod * 0.51 - 0.1) + 0.05 * sin(t * 4.3));
      j.Root.position.y += hop;
    } else {
      play('sit', t / 3, sit);
      const drinking = Math.min(1, lap / 0.68);
      if (cat) mesh.morphTargetInfluences[1] = smooth(0.649, 0.966, crouch);
      if (cat && crouch) {
        play('rise', 0.5 * (1 - mesh.morphTargetInfluences[1]));
        j.Spine.position.y += 0.004 * sin(t * 1.786);
        j.Tail5.rotateY(0.093 * sin(t * 1.958));
      }
      if (dog) {
        play('lie', t / 3.57, rest > 0 ? Math.min(1, rest / 0.711) : 0);
        play('bow', t / 0.684, drinking);
        if (pawHeight) {
          const base = root.getWorldPosition(V());
          for (const leg of ['Front_Paw_R', 'Front_Paw_L', 'Hind_Paw_R', 'Hind_Paw_L']) {
            const paw = j[leg];
            const at = paw.getWorldPosition(V());
            const lift = at.y - base.y - 0.038;
            const stance = 1 - smooth(0.012, 0.067, lift);
            // Move the pastern in its parent's frame. Preserve the lift of the stride clip.
            at.y += (pawHeight(at) - base.y - 0.65 * lift) * stance;
            const pastern = paw.parent;
            pastern.position.copy(
              pastern.parent.worldToLocal(at).sub(paw.position.clone().applyQuaternion(pastern.quaternion))
            );
          }
        }
      }
      const look = (1 - drinking) * (1 - rest);
      j.Neck1.rotateX((nod * 0.32 - 0.057 + (cat ? 0 : crouch * 0.42)) * look);
      j.Neck2.rotateX(nod * 0.28 * look);
      j.Head.rotateX((nod * 0.29 - 0.066 + 0.029 * cos(t * 1.61)) * look);
      j.Head.rotateZ(tilt * 0.86 + 0.045 * sin(1.86 * t));
      if (lap) j.Jaw.rotateX(lap * (0.08 + 0.07 * sin(9.18 * t)));
      j.Tail1.rotateX(0.453 * wag);
      j.Tail1.rotateY((0.073 + 0.45 * wag) * sin(t * (cat ? 2.74 : 6.37)));
      j.Tail2.rotateY(0.16 * wag * sin(t * 5.96 - 0.431));
    }
    j.Neck1.rotateY(turn * 0.49);
    j.Head.rotateY(turn * 0.46);
    j.Ear_L.rotateZ(0.09 * sin(2 * t + 0.48));
    j.Ear_R.rotateZ(0.128 * sin(1.947 * t));
    blink(mesh, t, rest);
  }
  return { root, head: j.Head, pose };
}

export function rabbit(parent, kit) {
  const { root, mesh, joints: j, reset } = actor(parent, 'rabbit');
  root.scale.setScalar(kit ? 0.655 : 0.887);
  mesh.material.color.setScalar(kit ? 1.18 : 1.07);
  function pose(t, lift, spring, listen, nibble) {
    reset();
    j.Root.position.y += 0.116 * lift;
    j.Spine.rotation.x = 0.142 - 0.139 * listen + 0.274 * nibble - 0.21 * spring + 0.014 * sin(3.21 * t);
    j.Neck.rotation.x = 0.131 - 0.142 * listen + 0.33 * nibble + 0.051 * spring;
    j.Head.rotation.set(
      0.086 + 0.144 * nibble + 0.021 * sin(10 * t),
      0.174 * sin(1.43 * t) + 0.287 * listen,
      0.083 * cos(1.734 * t)
    );
    j.Nose.position.z += 0.0013 * sin(28 * t);
    for (const [s, ear, foot, shoulder, wrist] of [
      [1, j.Ear_L, j.Foot_L, j.Shoulder_L, j.Wrist_L],
      [-1, j.Ear_R, j.Foot_R, j.Shoulder_R, j.Wrist_R]
    ]) {
      const twitch = Math.max(0, cos(1.933 * t + 0.881 * s)) ** 16;
      ear.rotation.set(
        -0.671 * lift - 0.49 * nibble - 0.32 * twitch,
        s * (0.162 + 0.212 * listen),
        0.145 * s * listen + 0.093 * sin(3.81 * t + s)
      );
      foot.rotation.x = 0.494 * spring;
      shoulder.rotation.x = -0.508 * spring + 0.166 * nibble;
      wrist.rotation.x = 0.358 * lift - 0.135 * listen;
    }
    j.Tail1.rotation.x = 0.101 * sin(4.53 * t);
    blink(mesh, t + (kit ? 0.714 : 0));
  }
  return { root, pose };
}

export function squirrel(parent) {
  const { root, mesh, joints: j, reset } = actor(parent, 'squirrel');
  mesh.material.color.setScalar(1.18);
  return {
    root,
    update(t, attention) {
      const pause = smooth(0.15, 0.83, sin(0.743 * t + 0.8));
      const listen = Math.max(0.76 * pause, attention * (0.62 + 0.38 * sin(t * 1.19)));
      const nibble = (1 - listen) * (0.5 + 0.5 * cos(t * 14.79));
      reset();
      j.Spine.rotation.x = 0.047 - 0.123 * listen + 0.028 * sin(t * 3.13);
      j.Neck.rotation.set(0.214 - 0.294 * listen, 0, -0.092 * pause);
      j.Head.rotation.set(
        0.273 - 0.339 * listen + 0.11 * nibble,
        0.113 * sin(t * 1.63) - 0.734 * listen,
        -0.049 * cos(t * 1.05)
      );
      j.Ear_L.rotation.set(0.106 * sin(6.7 * t) - 0.21 * pause, 0, 0.074 * listen);
      j.Ear_R.rotation.x = 0.147 * cos(4.7 * t) - 0.12 * pause;
      j.Shoulder_L.rotation.x = -0.42 - 0.273 * nibble + 0.327 * listen;
      j.Shoulder_R.rotation.x = -0.42 - 0.277 * nibble + 0.327 * listen;
      j.Wrist_L.rotation.x = j.Wrist_R.rotation.x = -0.137 * nibble;
      j.Tail1.rotation.y = 0.288 * sin(1.328 * t) + 0.119 * listen;
      j.Tail2.rotation.x = 0.129 * cos(t * 1.68);
      j.Tail3.rotation.z = 0.145 * sin(1.59 * t);
      blink(mesh, t);
    }
  };
}

export function swan(parent, chick) {
  const { root, mesh, joints: j, reset, play } = actor(parent, 'swan', chick ? 'cygnet' : 'swan');
  if (chick) {
    root.scale.setScalar(0.412);
    mesh.material.color.setHex(0xadaba3);
    for (const part of [j.Neck1, j.Neck2, j.Neck3, j.Neck4, j.Neck5]) part.scale.y = 0.874;
    j.Head.scale.set(1.29, 2.1, 1.31);
  }
  return {
    root,
    bill: () => j.Head.localToWorld(V(0, -0.02, 0.151)),
    update(t, dip = 0) {
      const preen = smooth(0.324, 0.873, sin(0.334 * t));
      reset();
      play('idle', t / 3.2);
      play('peck', 0.498, dip);
      for (const part of [j.Neck3, j.Neck4, j.Neck5, j.Neck6]) {
        part.rotateY(-0.261 * preen);
        part.rotateX(0.055 * preen + 0.021 * sin(1.41 * t));
      }
      j.Head.rotateY(0.17 * sin(t) - 0.71 * preen);
      j.Head.rotateX(0.059 * cos(t * 2.42));
      blink(mesh, t);
    }
  };
}

export function deer(parent, kind) {
  const { root, mesh, joints: j } = actor(parent, kind);
  const stag = kind === 'stag',
    calf = kind === 'calf';
  root.scale.setScalar(stag ? 1.064 : calf ? 0.614 : 0.906);
  mesh.material.color.setScalar(stag ? 1.07 : 1.12);
  const shoulder = j.Neck1.position.y;
  return {
    root,
    graze(t, attention) {
      const feed = (1 - attention) * smooth(-0.49, 0.61, sin(0.439 * t));
      const listen = 0.095 * sin(0.743 * t) + 0.212 * attention;
      j.Neck1.position.y = shoulder + 0.006 * cos(t * 2.67) - feed * (stag ? 0.17 : 0.194);
      j.Neck1.rotation.set((stag ? 1.63 : 1.73) * feed - 0.067 * attention, listen, 0, 'YXZ');
      j.Neck2.rotation.x = 0.419 * feed;
      j.Head.rotation.set(
        0.045 * cos(2.94 * t) - 1.051 * feed,
        listen + 0.088 * sin(1.361 * t),
        0.062 * cos(0.914 * t)
      );
      j.Tail.rotation.y = 0.33 * sin(8.67 * t) * smooth(0.49, 0.971, sin(0.966 * t));
      j.Ear_L.rotation.set(0.14 * sin(2.43 * t), 0.254 * attention, 0.129 * cos(2.812 * t));
      j.Ear_R.rotation.set(0.136 * cos(2.173 * t), -0.212 * attention, -0.104 * sin(2.01 * t));
    }
  };
}
