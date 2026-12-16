import * as T from '../../vendor/three.module.min.js';
import { group, V } from '../camper/workshop.js';
import { smooth } from '../routes.js';
import { DAY, deerGlades, course } from './map.js';
import { deer, squirrel, swan } from './animals.js';
import { person } from './figures.js';
import { post } from './post.js';
import { rigPoint } from './fleet.js';
import { farm } from './farm.js';
import { replies } from './replies.js';
import { garden } from './garden.js';
import { village } from './village.js';

// The train picks up tomorrow’s parcel while today’s matching kite is still aloft.
const ribbons = [0xd71923, 0x087dc6, 0xb73877, 0x0c8b7b, 0x7237ac];

export function stories(scene, map, port, fleet, maps, wakes, waterLevel) {
  const m = port.materials;
  const root = group(scene),
    mail = post(root, map, m, fleet, maps);
  const hill = farm(root, m, mail),
    lights = replies(root, m, map, fleet.subject.balloon);
  const focus = V(0, 0, 0),
    vertical = V(0, 1, 0),
    players = [];
  const { boat, plane, camper, balloon } = fleet.subject;
  const patch = garden(root, map, m, camper);
  const locals = village(root, m, map, port.sites);
  const { forest, river } = port.places;
  const stump = group(root, forest.at.toArray(), [0, forest.yaw, 0]);
  const visitor = squirrel(stump);
  visitor.root.rotation.y = 0.379;
  const bench = group(root, river.at.toArray(), [0, river.yaw, 0]);
  const watcher = person(bench, {
    name: 'Bridge watcher',
    coat: 0x964033,
    hat: 'wool',
    trim: 0xf7b64f,
    scale: 0.94,
    seated: true
  });
  watcher.root.position.set(0.451, -0.232, 0.026);
  const herds = deerGlades.map(([x, z, y, station], i) => {
    const rail = map.paths.train;
    const forward = rail
      .at(station + 1)
      .sub(rail.at(station - 1))
      .normalize();
    const right = V(-forward.z, 0, forward.x);
    const center = V(x, y, z);
    const herd = group(root, [x, y, z], [0, Math.atan2(-right.x, -right.z), 0]);
    const family = (i ? ['hind', 'calf'] : ['stag', 'hind', 'calf']).map((kind, j) => {
      const pet = deer(herd, kind);
      pet.root.position.set(
        ...[
          [-1.81, 0, -0.343],
          [0.607, 0, 0.27],
          [1.923, 0, -0.638]
        ][j]
      );
      pet.root.rotation.y = [0.976, -1.364, -0.872][j];
      return pet;
    });
    return { center, right, forward, family };
  });
  const cove = course(
    (f) => V(-60.78 + 10.06 * Math.sin(f * 2 * Math.PI), 0, 67.83 + 4.22 * Math.cos(f * 2 * Math.PI)),
    256
  );
  const family = wakes.map((_, i) => swan(root, i > 0));
  const shade = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 p; void main(){gl_FragColor=vec4(.054,.028,.011,.59*pow(max(0.,1.-dot(p,p)),2.));}'
  });
  const ellipse = new T.PlaneGeometry(1, 1);
  function register(stage, reflect = true) {
    stage.traverse((o) => {
      if (o.isSkinnedMesh) {
        players.push(o.parent);
        if (o.parent.userData.seated || ['swan', 'cygnet'].includes(o.parent.name)) return;
        const contact = new T.Mesh(ellipse, shade);
        contact.rotation.x = -Math.PI * 0.5;
        contact.position.y = 0.019;
        const pet = ['lamb', 'dog', 'ewe', 'cat', 'stag', 'hind', 'calf'].includes(o.parent.name);
        contact.scale.set(pet ? 0.973 : 1.034, pet ? 1.796 : 0.743, 1);
        if (['stag', 'hind', 'calf'].includes(o.parent.name)) contact.scale.set(1.32, 2.38, 1);
        if (o.parent.name === 'cat') {
          contact.scale.set(0.654, 1.042, 1);
          contact.position.y = 0.002;
        }
        if (o.parent.name === 'rabbit') {
          contact.scale.set(0.483, 0.612, 1);
          contact.position.y = 0.003;
        }
        if (o.parent.name === 'gull') {
          contact.scale.set(0.351, 0.521, 1);
          contact.position.y = 0.003;
        }
        if (o.parent.name === 'squirrel') {
          contact.scale.set(0.256, 0.294, 1);
          contact.position.y = 0.002;
        }
        o.parent.add(contact);
      }
      if (reflect && (o.isMesh || o.isLight)) o.layers.enable(1);
    });
  }
  register(root);
  for (const cabin of Object.values(fleet.subject)) register(cabin, false);
  const point = V(0, 0, 0),
    cone = new T.Frustum(),
    matrix = new T.Matrix4(),
    bounds = new T.Sphere(point, 2.4);
  function view(camera) {
    cone.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const actor of players) {
      actor.getWorldPosition(point);
      actor.visible =
        !actor.userData.offDuty &&
        point.distanceToSquared(camera.position) < 95 * 95 &&
        cone.intersectsSphere(bounds);
    }
  }
  function frame(take, time, place) {
    const { at, shot, side } = take;
    const t = time % DAY;
    const k = smooth(-1, 11, time - at);
    const { box, wagon, courier, stop } = mail;
    const { lead, lamp, watch, gallery } = lights;
    const flying = hill.wind.sail.position.clone().add(hill.yard.position);
    const kid = hill.child.root.position.clone().add(hill.yard.position);
    const view = (eye, target, fov) => {
      if (
        take.angle &&
        !['signal', 'salute', 'station', 'outbound', 'passage', 'answer', 'homeward', 'courier'].includes(
          shot
        )
      ) {
        const shift = take.angle === 1 ? -0.118 : 0.142;
        const offset = eye.sub(target);
        offset.applyAxisAngle(vertical, shift * (0.719 + 0.28 * k));
        if (take.angle === 2) offset.y += offset.length() * 0.11;
        eye.add(target);
        fov += take.angle === 2 ? 3.5 : -1.45;
      }
      focus.copy(target);
      place(eye, target, fov, false);
    };
    const field = (x, y, z) => V(x, y, z).add(hill.yard.position);
    const lamb = hill.lamb.root.position.clone().add(hill.yard.position);
    const dog = hill.dog.root.position.clone().add(hill.yard.position);
    switch (shot) {
      case 'bench':
        return view(
          rigPoint(bench, -1.689 + 1.541 * k, 2.231 - 0.53 * k, 4.079 - 1.17 * k),
          rigPoint(bench, 1.864, 0.967 + 0.045 * k, -0.641),
          39.51 + 5.68 * k
        );
      case 'swans': {
        const mid = family[0].root.position.clone();
        if (!family[3].root.userData.offDuty) mid.lerp(family[3].root.position, 0.389);
        mid.y = 0;
        return view(
          mid.clone().add(V(-1.6 + 3 * k, 1.02 + 0.59 * k, -4.78 - 2 * k)),
          mid.add(V(0, 0.522, 0.2)),
          31
        );
      }
      case 'stump': {
        const eye = rigPoint(stump, 1.086 + 0.633 * k, 0.386 - 0.07 * k, 0.326 + 0.264 * k);
        const mid = rigPoint(stump, -0.061, 0.214 + 0.124 * k, 0.017 - 0.127 * k);
        focus.copy(mid);
        return place(eye, mid, 31.4 + 12.37 * k, false);
      }
      case 'winch': {
        const target = rigPoint(wagon, -0.208, 1.987, -0.331);
        const load = smooth(14, 19, t);
        target.lerp(box.position, 0.41 * load).y += 0.19 * load;
        return view(
          rigPoint(wagon, -3.12 - 0.493 * side - 1.6 * load, 2.658 + 1.373 * load, -4.59 - 1.81 * load),
          target,
          32.4
        );
      }
      case 'descent': {
        const a = smooth(19, 26.31, t);
        const eye = box.position
          .clone()
          .add(V(6.32 + side * 0.54 - 1.62 * a, 3.69 + 1.39 * a, -3.1 + 3.38 * a));
        return view(
          eye,
          box.position.clone().add(V(0.01, -0.454 - 0.484 * Math.sin(a * Math.PI) + 0.517 * a, -0.156)),
          41.13 + 3.36 * a
        );
      }
      case 'catch':
        return view(
          rigPoint(boat, 3.911 - 3.311 * k + 0.334 * side, 2.741 - 0.817 * k, 7.621 - 1.29 * k),
          rigPoint(boat, 0.271, 1.953 + 0.349 * (1 - k), 2.761),
          32.2 + 1.33 * k
        );
      case 'gate': {
        const mid = field(-3.23, 0.87, 4.474).lerp(
          dog.clone().add(V(0, 0.61, 0)),
          0.885 * smooth(49.6, 55.55, t)
        );
        return view(mid.clone().add(V(-3.254 + 1.95 * k, 0.763 - 0.287 * k, -5.988 + 0.326 * k)), mid, 32.84);
      }
      case 'find': {
        const mid = lamb
          .clone()
          .lerp(dog, 0.537)
          .add(V(0, 0.434, 0));
        return view(
          mid.clone().add(V(-1.731 + 2.67 * k, 1.126 - 0.621 * k, -3.762 - 0.61 * side)),
          mid,
          32.89 + 4.18 * k
        );
      }
      case 'flock': {
        const mid = lamb
          .clone()
          .lerp(field(-2.51, 0.13, 7.196), 0.33)
          .add(V(0, 0.471, 0));
        return view(
          mid.clone().add(V(-2.713 + 0.181 * k, 1.372 - 0.961 * k, 4.118 - 3.871 * k)),
          mid,
          37.14 - 7.64 * k
        );
      }
      case 'keeper': {
        const mid = gallery.eye.clone().lerp(gallery.lamp.root.position, 0.361);
        return view(mid.clone().add(V(4.227 - 1.103 * k, 0.824 - 0.813 * k, 3.719 - 2.552 * k)), mid, 32.41);
      }
      case 'kitten': {
        const slide = smooth(186, 191.71, t);
        const mid = V(-64.861, 1.543, 82.943).lerp(lead.position.clone().add(V(0, 0.35, 0)), 0.793 * slide);
        return view(
          mid.clone().add(V(-2.087 - 0.342 * k, 0.216 + 1.189 * k, -3.596 - 0.881 * k)),
          mid,
          34.861 + 1.316 * k
        );
      }
      case 'paper': {
        const mid = lead.position.clone().add(V(0, 0.216, 0));
        return view(mid.clone().add(V(-4.52 - 2.162 * k, 0.813 + 1.02 * k, -1.303 - 2.291 * k)), mid, 35.481);
      }
      case 'shore': {
        const mid = lead.position
          .clone()
          .lerp(watch.eye, 0.313)
          .add(V(0, 0.886, 0));
        return view(mid.clone().add(V(5.824 - 2.195 * k, 1.411 - 0.817 * k, 8.314 - 4.745 * k)), mid, 42.187);
      }
      case 'line': {
        const mid = lamp.root.position
          .clone()
          .lerp(watch.eye, 0.608)
          .add(V(0, 0.212, 0));
        return view(mid.clone().add(V(2.893 - 1.517 * k, 0.231 + 0.826 * k, 4.676 - 1.057 * k)), mid, 39.437);
      }
      case 'star': {
        const mid = watch.eye
          .clone()
          .lerp(lamp.root.position, 0.512)
          .add(V(0, 0.241, 0));
        return view(mid.clone().add(V(-1.479 + 2.015 * k, 0.534 - 0.634 * k, 3.869 - 0.707 * k)), mid, 34.81);
      }
      case 'ribbon': {
        const mid = stop
          .clone()
          .lerp(flying, 0.472 * smooth(342.76, 348.6, t))
          .add(V(0.08, 0.51, 0));
        return view(
          mid.clone().add(V(2.42 - 1.6 * k, 1.496 - 1.212 * k, 3.98 + 1.958 * k)),
          mid,
          37.517 + 8.412 * k
        );
      }
      case 'run': {
        const mid = kid
          .clone()
          .add(V(0, 0.616, 0))
          .lerp(flying, 0.39);
        return view(mid.clone().add(V(5.415 - 5.27 * k, 0.591 + 1.63 * k, 8.563 + 3.611 * k)), mid, 42.103);
      }
      case 'kite': {
        const mid = flying.clone().lerp(kid, 0.126);
        return view(mid.clone().add(V(4.552 + 4.441 * k, 1.236 + 6.811 * k, 5.63 - 1.811 * k)), mid, 42.6);
      }
      case 'soar': {
        const mid = flying.clone().add(V(0, -1.685, 0));
        return view(
          mid.clone().add(V(8.773 + 2.137 * k, 3.441 + 2.978 * k, -5.337 + 9.319 * k)),
          mid,
          44.14 + 3.16 * k
        );
      }
      case 'salute': {
        const eye = rigPoint(wagon, -1.906 + 0.558 * k, 2.311, -1.547);
        const mid = rigPoint(wagon, -0.811, 2.341, 0.143);
        const toward = flying.clone().sub(eye).normalize();
        const aim = mid.sub(eye).normalize().lerp(toward, 0.57).add(eye);
        return view(eye, aim, 54.89);
      }
      case 'signal': {
        const eye = V(-103.18 + 0.413 * k, 1.111 - 0.211 * k, 49.05 - 0.302 * k);
        const near = watch.eye.clone().lerp(lamp.root.position, 0.55).sub(eye).normalize();
        const far = rigPoint(balloon, 0, 8.781, 0).sub(eye).normalize();
        return view(eye, eye.clone().add(near.lerp(far, 0.533)), 67.61);
      }
      case 'answer': {
        const target = rigPoint(balloon, -0.379, 1.411, 0.145);
        return view(
          rigPoint(balloon, -4.488 + 1.687 * k, 1.671 + 0.044 * k, 0.854 - 0.889 * k),
          target,
          32.56 + 2.01 * k
        );
      }
      case 'windsock': {
        return view(
          V(-217.77 + 1.906 * k, 12.311 + 1.417 * k, 41.847 - 1.159 * k),
          V(-222, 11.44, 45).lerp(rigPoint(balloon, 0, 1.14, 0), 0.49),
          46.861
        );
      }
      case 'porch': {
        const rest = smooth(244.2, 252.81, t);
        const mid = field(2.04, 0.866, -3.14).lerp(dog.clone().add(V(0, 0.574, 0)), 0.445 - 0.351 * rest);
        return view(mid.clone().add(V(-2.87 + 2.599 * k, 0.683 - 0.576 * k, 4.223 - 1.991 * k)), mid, 40.93);
      }
      case 'homeward': {
        const rise = smooth(-1, 15, time - at);
        return view(
          V(-75 - 29 * rise, 54 + 23 * rise, 99 - 6 * rise),
          V(-65 + 19 * rise, 19 - 2 * rise, -111 + 8 * rise),
          53 - 2 * rise
        );
      }
      case 'letters': {
        const { stage, neighbor } = locals.lane;
        const mid = rigPoint(stage, 0.139, 1.103, 0.388).lerp(
          rigPoint(stage, 0, neighbor.root.position.y + 0.961, neighbor.root.position.z),
          0.431
        );
        return view(
          rigPoint(stage, 3.388 - 1.043 * k, 1.997 - 0.331 * k, -1.082 + 2.931 * k),
          mid,
          32.87 + 5.643 * k
        );
      }
      case 'garden': {
        const mid = rigPoint(patch.plot, -0.246 - 0.409 * (1 - k), 0.782 - 0.339 * k, 0.065);
        return view(
          rigPoint(patch.plot, -2.379 + 2.716 * k, 1.156 - 0.855 * k, 3.988 - 1.847 * k),
          mid,
          35.87
        );
      }
      case 'passage': {
        const mid = rigPoint(patch.plot, -0.136 + 0.464 * k, 0.875, 0.84);
        return view(
          rigPoint(patch.plot, -2.34 + 0.678 * k, 1.237 + 0.467 * k, -2.96 - 0.116 * k),
          mid,
          45.21
        );
      }
      case 'station': {
        const depot = mail.station.stage;
        const mid = rigPoint(depot, 0.071, 1.239, -2.21).lerp(box.position, 0.337);
        return view(
          rigPoint(depot, -3.952 + 0.619 * k, 2.14 - 0.253 * k, -5.174 + 1.113 * k),
          mid,
          39.17 + 2.34 * k
        );
      }
      case 'outbound': {
        const move = smooth(406.71, 411.12, t);
        const mid = rigPoint(
          mail.station.stage,
          -0.084 + 1.68 * move,
          1.287 + 0.28 * move,
          -1.47 + 0.202 * move
        );
        return view(
          rigPoint(mail.station.stage, -2.419 - 0.923 * k, 1.72 + 1.148 * k, -7.067 - 1.711 * k),
          mid,
          34.4 + 5.4 * k
        );
      }
      case 'arrival': {
        const a = smooth(85, 97, t);
        const mid = plane.position
          .clone()
          .lerp(boat.position, 0.474 * smooth(87.9, 93.72, t))
          .add(V(0, 1.384, 0));
        return view(mid.clone().add(V(22.32 - 3.63 * a, 7.97 - 2.26 * a, -24.3 + 15.2 * a)), mid, 37.44);
      }
      case 'pickup':
        return view(
          V(-66.431 + 1.562 * k, 3.296 - 0.746 * k, 80.86 + 0.372 * side),
          box.position
            .clone()
            .lerp(courier.root.position, 0.47)
            .add(V(0, 0.448, 0)),
          37.23
        );
      case 'courier': {
        const mid = courier.root.position
          .clone()
          .lerp(box.position, 0.46)
          .add(V(0, 0.691, 0));
        return view(
          mid
            .clone()
            .add(V(3.71 + 0.157 * side - 1.22 * Math.sin(Math.PI * k), 0.621 - 0.278 * k, 1.57 - 3.94 * k)),
          mid,
          37.38
        );
      }
      case 'farewell':
        return view(
          V(-65.13 - 2.423 * k, 2.81 + 1.36 * k, 82.48 + 1.72 * k),
          courier.root.position
            .clone()
            .lerp(plane.position, 0.541)
            .add(V(0, 1.19, 0)),
          49.23
        );
      case 'takeoff':
        return view(
          rigPoint(plane, -16.2 - 6.33 * k, 4.76 + 5.29 * k, 14.12 - 10.43 * k),
          rigPoint(plane, 0.4, 1.88, -1.73),
          37.66
        );
      case 'drop': {
        const fade = smooth(139.15, 142.54, t);
        const target = box.position.clone().add(V(0.863 * (1 - fade), 0.669 + 1.351 * fade, 0));
        return view(
          target.clone().add(V(-1.83 + 2.6 * k, 1.491 + 1.73 * k, -8.13 - 5.77 * k)),
          target,
          38.67 + 2.137 * k
        );
      }
      case 'silk': {
        const mid = box.position.clone().add(V(0, 2.154, 0));
        return view(mid.clone().add(V(8.32 + 5.9 * k, 3.71 + 2.44 * k, -8.19 + 7.61 * k)), mid, 39.6);
      }
      case 'landingPost': {
        const mid = box.position.clone().add(V(0, 1.237 - 0.76 * k, 0));
        return view(mid.clone().add(V(-4.34 + 2.93 * k, 1.773 - 1.39 * k, 6.52 - 2.59 * k)), mid, 45.46);
      }
      case 'gift':
        return view(
          stop.clone().add(V(1.46 - 1.941 * k, 1.133 - 0.21 * k, 2.849 + 0.399 * k)),
          stop.clone().add(V(0.069, 0.555 + 0.194 * k, -0.236)),
          32.61
        );
    }
  }
  return {
    focus,
    register,
    shade,
    mail,
    herds,
    hill,
    patch,
    family,
    lights,
    view,
    frame,
    update(time) {
      const calendar = map.localTime(time),
        t = calendar % DAY,
        day = Math.floor(calendar / DAY);
      const visit = map.day(calendar);
      const color = ribbons[visit % ribbons.length];
      mail.update(t, time, t > 376 ? ribbons[(visit + 1) % ribbons.length] : color);
      const delay = map.farmDelay(day) * smooth(8, 36, t) * (1 - smooth(88, 126, t));
      hill.update(t - delay, time, color);
      lights.update(t, time, color);
      for (const { center, family } of herds) {
        const d = center.distanceTo(fleet.subject.train.position);
        family.forEach((pet, i) => pet.graze(time + 7.731 * i, 1 - smooth(23, 61 - 8 * i, d)));
      }
      family.forEach((bird, i) => {
        const s = (time - 141.9) * 0.567 - [0, 1.064, 1.743, 2.407][i];
        const f = cove
          .at(s + 0.27)
          .sub(cove.at(s - 0.27))
          .normalize();
        const p = bird.root.position.copy(cove.at(s));
        const drift = i ? 0.122 * Math.sin(1.34 * time - 1.6 * i) : 0;
        p.x += drift * f.z;
        p.z -= drift * f.x;
        p.y = waterLevel(p.x, p.z);
        wakes[i].set(p.x, p.z, f.x, f.z);
        bird.root.rotation.y = Math.atan2(f.x, f.z) + (i ? 0.227 * Math.cos(1.34 * time - 1.6 * i) : 0);
        bird.update(time - i * 4.77);
      });
      visitor.update(time, 1 - smooth(5.4, 16, forest.at.distanceTo(camper.position)));
      const passing = 1 - smooth(26, 79, river.at.distanceTo(fleet.subject.train.position));
      watcher.pose(time, {
        turn: 0.42 * Math.sin(time * 0.318),
        lean: 0.136,
        nod: -0.078,
        wave: passing * (0.5 + 0.5 * Math.sin(time * 1.17)),
        left: [-0.17, 0.04, 0.327],
        right: [0.183, 0.049, 0.317]
      });
      patch.update(time);
      locals.update(time);
    }
  };
}
