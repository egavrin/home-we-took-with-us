import * as T from '../../vendor/three.module.min.js';
import { lastLight } from '../camper/last-light.js';
import { camperGift, souvenir } from './gift.js';
import { buildBody } from '../camper/coachwork.js';
import { shelf } from '../camper/keepsakes.js';
import { buildCabin } from '../camper/cabin.js';
import { finishes } from '../camper/materials.js';
import { shadeCamper } from '../camper/shading.js';
import { buildTrain } from '../vehicles/train.js';
import { buildLaunch } from '../vehicles/launch.js';
import { berth, nightLight } from '../vehicles/berth.js';
import { weathering } from '../vehicles/finishes.js';
import { aircraft, aerostat } from './flight.js';
import { submersible } from './undersea.js';
import { person } from './figures.js';
import { routes, smooth } from '../routes.js';
import { group, V } from '../camper/workshop.js';

// Both the load and the camera use the same metre-scale offsets before the renderer updates world matrices.
export const rigPoint = (rig, x, y, z) => V(x, y, z).applyQuaternion(rig.quaternion).add(rig.position);

export function flightAngle({ forward, point, bend }) {
  const pitch = Math.asin(forward.y) * 0.51 * smooth(0.02, 4, point.y);
  const bank = Math.atan(25 * bend) * smooth(2, 34, point.y);
  return new T.Euler(pitch, Math.atan2(-forward.x, -forward.z), bank * 0.65, 'YXZ');
}

// Riders belong to their moving seats. The engine and the rear coach rotate
// independently on bends, so the people follow those cars, not the camera.
function passengers({ train, plane, boat, dive }) {
  const riders = [];
  function board(parent, name, xyz, scale, coat, hat, hands, facing = 0, style = {}) {
    const actor = person(parent, { name, scale, coat, hat, seated: true, ...style });
    actor.root.position.set(...xyz);
    actor.root.rotation.y = Math.PI + facing;
    if (parent === dive) actor.root.traverse((part) => part.layers.set(3));
    riders.push({ actor, hands, facing });
  }
  const engine = train.getObjectByName('Locomotive');
  const rear = train.getObjectByName('Passenger coach');
  board(
    engine,
    'Engine driver',
    [0.849, 1.223, 2.428],
    0.913,
    0x256282,
    'guard',
    [0.197, 0.157, 0.457],
    -0.17,
    { beard: true }
  );
  board(train, 'Window traveller', [-0.78, 1.211, -1.401], 0.835, 0xe9a33e, 'bow', null, 0.31, {
    braid: true,
    skin: 0xb47850
  });
  board(rear, 'Young passenger', [0.778, 1.297, -1.33], 0.715, 0x1e8076, 'wool', null, -0.51, {
    child: true
  });
  board(rear, 'Reader', [-0.78, 1.201, 2.031], 0.844, 0x913935, 'guard', null, 0.24);
  board(plane, 'Floatplane pilot', [-0.42, 1.407, -0.603], 0.862, 0x306277, 'guard', [0.17, 0.19, 0.664], 0, {
    trim: 0xffc556
  });
  board(boat, 'Helmswoman', [-0.314, 0.356, -0.525], 0.878, 0xb73724, 'guard', [0.277, 0.309, 0.534], 0, {
    braid: true,
    hair: 0x512d25,
    trim: 0xf3cb69
  });
  board(
    dive,
    'Submersible pilot',
    [-0.296, -1.073, -0.395],
    0.803,
    0xe67926,
    'wool',
    [0.18, 0.039, 0.478],
    0,
    { skin: 0xb47958 }
  );
  return (time) => {
    for (const [i, { actor, hands, facing }] of riders.entries()) {
      const [x, y, z] = hands ?? [0.139, 0.053, 0.308];
      const glance = Math.sin(time * 0.514 + i * 4.68);
      const centre = actor.root.parent === boat ? -0.018 : 0;
      actor.pose(time, {
        left: [centre - x, y, z],
        right: [centre + x, y, z],
        wave: i === 2 ? smooth(0.33, 0.93, Math.cos(time * 0.87)) : 0,
        lean: hands ? 0.066 : 0.119,
        turn:
          0.122 * glance +
          (hands ? 0.37 : 0.96) * facing +
          (i === 4 ? 0.71 * (smooth(47, 51, time) - smooth(58, 62, time)) : 0),
        nod: 0.052 * Math.sin(time * 0.921 + i) + (hands ? 0.049 : 0.126)
      });
    }
  };
}

export function fleet(scene, map, route, maps, u, sea) {
  const photo = maps[route.id];
  const cabinId = route.cabin;
  const subject = {},
    turns = {},
    windows = {};
  const trainRoute = {
    ...routes.train,
    serving: route.id === 'bread' || route.endless,
    track: map.paths.train,
    yard: map.yard,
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
        turns[name] = buildBody(
          obj,
          m,
          u,
          route.id === 'apples' || route.id === 'bread' || route.id === 'depot'
            ? () => map.yard.car.y
            : map.roadSurface
        );
        const cabin = buildCabin(obj, m, views, { id: name, gallery: route.gallery });
        shelf(obj, m, route.keepsakes);
        interior.push(...cabin.parts);
        if (cabinId === name) {
          const gift = ['balloon', 'emerald', 'beacon', 'world'].includes(route.id)
            ? camperGift(obj, cabin, m, route.id)
            : null;
          settle = lastLight(obj, cabin, maps, m.light, { ...route, map }, gift);
        }
        break;
      }
      case 'train':
        turns[name] = buildTrain(obj, m, trainRoute, views, scene, u);
        break;
      case 'boat':
        turns[name] = buildLaunch(obj, m, routes.boat, views, u, route.id === 'brook' || route.endless);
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
  const ride = passengers(subject);
  function update(t) {
    ride(t);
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
        const speed = map.meters(id, t + 0.5) - map.meters(id, t - 0.5);
        // Water at the stern left the propeller several seconds before this frame.
        u.speed.value = smooth(0.03, 5.03, speed);
        u.propWash.value = smooth(0.03, 5.03, (meters - map.meters(id, t - 4.1)) / 4.1);
        sea.floatHull(g, -yaw, u.warmth.value);
        g.rotation.x += 0.013 * u.speed.value + 0.021 * (u.speed.value - u.propWash.value);
        g.rotation.z -= T.MathUtils.clamp(0.054 * speed * speed * bend, -0.024, 0.024);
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
        const before = meters - map.meters(id, t - 0.48);
        const after = map.meters(id, t + 0.32) - meters;
        const speed = (before + after) / 0.8;
        const acceleration = (after / 0.32 - before / 0.48) / 0.4;
        turns.camper(meters, -Math.atan(bend * 2.706), t, speed, acceleration);
        continue;
      } else if (id === 'plane') {
        const speed = map.meters(id, t + 0.5) - map.meters(id, t - 0.5);
        const wet = 1 - smooth(0.042, 0.353, point.y);
        const skimming = smooth(0.42, 14, speed);
        if (wet > 0) sea.floatPontoons(g, -yaw, u.warmth.value, wet, skimming);
        u.plane.value.copy(g.position);
        u.heading.value.set(-forward.z, forward.x).normalize();
        u.thrust.value = skimming * wet;
        // A lift-off must leave its last two streaks of foam behind on the water.
        const trail = (age) => {
          if (point.y > 21) return 0;
          const past = map.meters(id, t - age);
          const immersion = 1 - smooth(0.042, 0.353, map.paths.plane.at(past).y);
          return immersion * smooth(0.42, 14, (meters - past) / age);
        };
        u.floatWake.value.set(wet, trail(0.4), trail(0.95), trail(1.63));
        turns.plane(meters, speed);
        continue;
      }
      if (id === 'dive') u.capsule.value.copy(point);
      if (id === 'balloon' || id === 'dive') turns[id](t);
      else turns[id](meters, -Math.atan(bend * 2.7), t);
    }
    const lightTime = route.endless ? 130 + 35 * smooth(0.54, 1, u.warmth.value) : t;
    settle(lightTime, u.sunDir.value, u.warmth.value);
  }
  function frame(camera, room, aboard) {
    for (const [id, g] of Object.entries(subject)) {
      const d = camera.position.distanceTo(g.position);
      const inside = aboard === id || d < 3.59;
      windows[id].opacity = inside ? 0.068 : 0.172 + 0.202 * smooth(7, 22, d);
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
