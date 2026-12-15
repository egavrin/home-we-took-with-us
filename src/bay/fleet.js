import * as T from '../../vendor/three.module.min.js';
import { lastLight } from '../camper/last-light.js';
import { camperGift, souvenir } from './gift.js';
import { buildBody } from '../camper/coachwork.js';
import { buildCabin } from '../camper/cabin.js';
import { finishes } from '../camper/materials.js';
import { shadeCamper } from '../camper/shading.js';
import { buildTrain } from '../vehicles/train.js';
import { buildLaunch } from '../vehicles/launch.js';
import { berth, nightLight } from '../vehicles/berth.js';
import { weathering } from '../vehicles/finishes.js';
import { aircraft, aerostat } from './flight.js';
import { submersible } from './undersea.js';
import { routes, smooth } from '../routes.js';
import { group, V } from '../camper/workshop.js';

// Both the load and the camera use the same metre-scale offsets before the renderer updates world matrices.
export const rigPoint = (rig, x, y, z) => V(x, y, z).applyQuaternion(rig.quaternion).add(rig.position);

export function flightAngle({ forward, point, bend }) {
  const pitch = Math.asin(forward.y) * 0.51 * smooth(0.02, 4, point.y);
  const bank = Math.atan(25 * bend) * smooth(2, 34, point.y);
  return new T.Euler(pitch, Math.atan2(-forward.x, -forward.z), bank * 0.65, 'YXZ');
}

export function fleet(scene, map, route, maps, u, sea) {
  const photo = maps[route.id];
  const cabinId = route.cabin;
  const subject = {},
    turns = {},
    windows = {};
  const trainRoute = {
    ...routes.train,
    track: map.paths.train,
    station: (t) => map.meters('train', t, route.id)
  };
  const interior = [],
    detail = [];
  let settle;
  for (const name of Object.keys(map.paths)) {
    const obj = (subject[name] = group(scene));
    obj.name = name;
    const m = finishes(maps);
    m.window.color.setHex(0x465e72);
    m.window.envMapIntensity = 2.27;
    m.window.opacity = 0.34;
    if (['train', 'boat', 'camper'].includes(name)) m.window.emissive.setHex(0xffaf55);
    windows[name] = m.window;
    const views = { ...maps, [name]: photo };
    switch (name) {
      case 'camper': {
        turns[name] = buildBody(obj, m);
        const cabin = buildCabin(obj, m, views, { id: name, gallery: route.gallery });
        interior.push(...cabin.parts);
        if (cabinId === name) {
          const gift = camperGift(obj, cabin, m, route.id);
          settle = lastLight(obj, cabin, maps, m.light, route, gift);
        }
        break;
      }
      case 'train':
        turns[name] = buildTrain(obj, m, trainRoute, views, scene, u);
        break;
      case 'boat':
        turns[name] = buildLaunch(obj, m, routes.boat, views);
        break;
      case 'balloon':
        turns[name] = aerostat(obj, m, photo);
        break;
      case 'plane':
        turns[name] = aircraft(obj, m, maps, photo);
        break;
      case 'dive':
        turns[name] = submersible(obj, m, maps, photo);
        break;
    }
    if (name === cabinId && name !== 'camper') {
      const car = { ...routes[name], gallery: route.gallery };
      const place = berth(obj, m, maps, car);
      interior.push(place);
      weathering(m, maps);
      settle = nightLight(place, m, car, maps, souvenir(route.id, u));
    } else if (name === 'boat' || name === 'train' || name === 'camper') weathering(m, maps);
    if (['train', 'boat', 'camper'].includes(name)) shadeCamper(obj, name === cabinId ? maps.bake : null, u);
    obj.traverse((o) => {
      if (!o.isMesh) return;
      if (name === 'dive') o.layers.set(3);
      else {
        const geo = o.geometry;
        if (!geo.boundingSphere) geo.computeBoundingSphere();
        const radius = geo.boundingSphere.radius;
        // The reflection pass also builds the shadow map for the cabin.
        const reflect = !o.material.transparent && radius > 0.226 && !interior.includes(o.parent);
        if (o.castShadow || reflect) o.layers.enable(1);
        if (radius < 1.12) detail.push([o, name, radius]);
      }
    });
  }
  function update(t) {
    for (const [id, g] of Object.entries(subject)) {
      const { point, forward, meters, bend } = map.actor(id, t, route.id);
      // The basket turns gently in the wind, independently of ground velocity.
      const yaw =
        id === 'balloon'
          ? 0.05 - (2 * Math.PI * meters) / map.paths.balloon.length
          : Math.atan2(-forward.x, -forward.z);
      g.position.copy(point);
      g.userData.meters = meters;
      if (id === 'plane') g.rotation.copy(flightAngle({ forward, point, bend }));
      else g.rotation.set(id === 'balloon' ? 0 : Math.asin(forward.y), yaw, 0, 'YXZ');
      if (id === 'boat') {
        sea.floatHull(g, -yaw, u.warmth.value);
        u.speed.value = smooth(
          0.03,
          3.8,
          map.meters(id, t + 0.5, route.id) - map.meters(id, t - 0.5, route.id)
        );
        u.launch.value.copy(g.position);
        u.beam.value.set(-forward.z, forward.x);
        u.curve.value = bend;
      } else if (id === 'train') {
        const lamp = map.paths.train.at(meters + 12);
        const dir = map.paths.train
          .at(meters + 14)
          .sub(lamp)
          .normalize();
        u.headlight.value.set(lamp.x, lamp.z, dir.x, dir.z);
      } else if (id === 'camper') {
        u.car.value.copy(point);
        u.course.value.set(-forward.z, forward.x);
      } else if (id === 'plane') {
        const speed = map.meters('plane', t + 0.5, route.id) - map.meters('plane', t - 0.5, route.id);
        u.plane.value.copy(point);
        u.heading.value.set(-forward.z, forward.x);
        u.thrust.value = smooth(2, 14, speed) * (1 - smooth(0.04, 1.31, point.y));
      }
      if (id === 'dive') u.capsule.value.copy(point);
      if (id === 'plane' && route.endless) turns[id](meters / 18);
      else if (id === 'plane' || id === 'balloon' || id === 'dive') turns[id](t);
      else turns[id](meters, -Math.atan(bend * 2.7), t);
    }
    settle(t, u.sunDir.value, u.warmth.value);
  }
  function frame(camera, room, aboard) {
    for (const [id, g] of Object.entries(subject)) {
      const d = camera.position.distanceTo(g.position);
      const inside = aboard === id || d < 3.59;
      windows[id].opacity = inside ? 0.068 : 0.374;
      windows[id].emissiveIntensity = inside
        ? 0
        : 0.49 * smooth(0.37, 0.84, u.night.value) * smooth(4, 21, d);
    }
    for (const g of interior) g.visible = camera.position.distanceTo(g.parent.position) < 18;
    const px = 1 / Math.tan((camera.fov * Math.PI) / 360);
    for (const [mesh, name, radius] of detail) {
      const distance = camera.position.distanceTo(subject[name].position);
      mesh.visible = (room && name === cabinId) || distance < 27 || radius * px * 294 > distance;
    }
  }
  return { subject, update, frame, cabinId };
}
