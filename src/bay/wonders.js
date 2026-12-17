import * as T from '../../vendor/three.module.min.js';
import { group, assemble, bar, oval, surface, paint, TAU, HALF_PI as H } from '../camper/workshop.js';
import { person } from './figures.js';
import { rigSails, trimSails } from './mending.js';
import { sailing } from '../world/alpine.js';
import { randomStream, smooth } from '../routes.js';
import { breathing } from './map.js';

function cruiser(parent, m, size) {
  const rig = group(parent);
  sailing(rig, m);
  const boat = rig.children[0];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = -4.2 + i * 0.918;
      const z = s * (1.281 - (0.066 * x) / 4.76) * (1 - (Math.abs(x) / 4.76) ** 2.3);
      bar(boat, m.iron, [x, 0.66, z], [x, 1.173, z], 0.017);
      if (i) {
        const q = x - 0.918,
          back = s * (1.281 - (0.066 * q) / 4.76) * (1 - (Math.abs(q) / 4.76) ** 2.3);
        bar(boat, m.iron, [x, 1.173, z], [q, 1.173, back], 0.012);
      }
    }
    bar(boat, m.iron, [0.41, 12.74, 0], [-0.226, 0.774, s * 1.16], 0.012);
  }
  assemble(rig, 'Sloop with stays and rails', false);
  rig.userData.sheets = rigSails(rig, m, size > 0.8);
  const sailor = person(rig, {
    name: 'Sailing crew',
    hat: 'rain',
    coat: size > 0.8 ? 0xf0a228 : 0x165878,
    scale: 0.811,
    seated: true
  });
  sailor.root.position.set(-2.976, 0.173, -0.147);
  sailor.root.rotation.y = 1.35;
  sailor.pose(0, { lean: 0.111, turn: -0.181, right: [0.196, 0.087, 0.317], left: [-0.158, 0.076, 0.352] });
  sailor.root.traverse((o) => {
    if (o.isMesh) o.frustumCulled = true;
  });
  rig.scale.setScalar(size);
  return rig;
}

function migration(parent, r) {
  const flock = group(parent),
    body = group(flock);
  const buff = paint(0xfff1d2, 0.643, 0.036);
  buff.vertexColors = true;
  buff.side = T.DoubleSide;
  const tone = new T.Color();
  function color(piece, hex) {
    const c = [];
    tone.setHex(hex);
    for (let j = 0; j < piece.geometry.attributes.position.count; j++) c.push(tone.r, tone.g, tone.b);
    piece.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  }
  color(oval(body, buff, [0, 0, 0], [0.117, 0.116, 0.354], null, 10), 0xfff9f1);
  color(oval(body, buff, [0, 0.064, -0.292], [0.099, 0.099, 0.153], null, 9), 0xfffcf8);
  color(bar(body, buff, [0, 0.05, -0.36], [0, 0.031, -0.512], 0.038, 0.009, 6), 0xf0af32);
  for (const s of [-1, 1]) {
    color(oval(body, buff, [0.092 * s, 0.084, -0.346], [0.016, 0.016, 0.018], null, 5), 0x29302a);
    const wing = (u, k) => [
      s * (0.048 + 0.938 * u),
      0.031 + 0.141 * Math.sin(1.49 * Math.PI * u) - 0.029 * (2 * k - 1) ** 2,
      0.23 * Math.sin(u * 4.29) + 0.249 * u ** 4 + (k - 0.52) * 0.318 * (1 - u ** 2.352)
    ];
    color(surface(body, buff, 12, 4, wing), 0xb3c2c8);
    for (let i = 0; i < 5; i++) {
      color(
        surface(body, buff, 4, 2, (u, v) => {
          const p = wing(0.721 + u * (0.278 - i * 0.017), 0.13 + i * 0.166 + 0.16 * v);
          p[1] += 0.0064;
          p[2] += u * u * i * 0.025;
          return p;
        }),
        0x243546
      );
    }
    color(
      surface(body, buff, 5, 1, (u, v) => [
        s * u * 0.167,
        -0.018 + 0.084 * v,
        0.231 + 0.241 * v - 0.082 * u * u
      ]),
      0xf6f2e7
    );
  }
  assemble(body, 'Black-tipped gull', false);
  const bird = body.children[0];
  const flight = new T.InstancedMesh(bird.geometry, buff, 15);
  flock.remove(body);
  const temp = new T.Object3D();
  for (let i = 0; i < flight.count; i++) {
    const s = i % 2 === 0 ? 1 : -1,
      k = Math.floor((i + 1) / 2);
    temp.position.set((k * 1.91 + r() * 0.84) * s, r() * 2.49 + k * 0.166, 1.856 * k + 2.68 * r());
    temp.scale.setScalar(0.741 + 0.317 * r());
    temp.rotation.set(0.041 * r(), (r() - 0.5) * 0.181, (r() - 0.5) * 0.43);
    temp.updateMatrix();
    flight.setMatrixAt(i, temp.matrix);
  }
  flock.add(flight);
  // The second flock banks around the ridge. Its own lead and altitude let the
  // seaplane catch it, pass under it and leave it behind on each crossing.
  const formation = new T.InstancedMesh(bird.geometry, buff, 9);
  for (let i = 0; i < formation.count; i++) {
    const step = Math.ceil(i / 2),
      side = i % 2 ? -1 : 1;
    temp.position.set(
      step * side * 2.39,
      0.184 * step + 0.452 * Math.sin(i * 3.94),
      step * 2.61 + 0.611 * Math.cos(i)
    );
    temp.rotation.set(-0.02, 0.081 * Math.sin(i * 7.26), 0.203 * Math.cos(i * 4.11));
    temp.scale.setScalar(1 + 0.128 * Math.sin(i * 5.2));
    temp.updateMatrix();
    formation.setMatrixAt(i, temp.matrix);
  }
  parent.add(formation);
  const ticks = { value: 0 };
  buff.customProgramCacheKey = () => 'wingbeat';
  buff.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = ticks;
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float seed=instanceMatrix[3].x*1.72;
      float glide=.5+.5*sin(seconds*.82+seed);
      float tip=abs(position.x);
      float bend=smoothstep(.096,.96,tip);
      float beat=sin(seconds*5.61+seed-1.42*tip);
      transformed.y+=bend*(.136+.484*beat*smoothstep(.32,.969,glide));
      transformed.x*=1.-.137*bend*beat*beat*glide;
      transformed.y+=.447*sin(seconds*.831+seed);
    `
      );
  };
  return {
    flock,
    formation,
    update(t, map) {
      ticks.value = t;
      const path = map.paths.plane,
        advance = map.flight(t);
      const point = path.at(advance);
      const f = path
        .at(advance + 28)
        .sub(path.at(advance - 28))
        .normalize();
      const ridge = smooth(0.165, 0.756, -Math.cos((TAU * advance) / path.length));
      const harbour = 1 - smooth(17, 127, point.y);
      const across = 23.82 + 4.236 * Math.cos(t * 0.126) - 15.26 * ridge + 16 * harbour;
      const altitude = Math.max(
        32 + 4.2 * Math.sin(t * 0.324),
        point.y + 12.31 + 2.897 * ridge + 3.146 * Math.sin(t * 0.212)
      );
      formation.position.set(point.x - f.z * across, altitude, point.z + f.x * across);
      formation.rotation.set(
        Math.asin(f.y) * 0.7,
        Math.atan2(-f.x, -f.z),
        -0.127 * Math.cos(t * 0.38),
        'YXZ'
      );
      const a = t * 0.0431 + 1.238;
      flock.position.set(
        -38 + 109 * Math.cos(a),
        30.65 + 5.183 * Math.cos(a * 1.744),
        -48 + 41 * Math.sin(a)
      );
      flock.rotation.set(
        -0.031 * Math.sin(a),
        Math.atan2(109 * Math.sin(a), -41 * Math.cos(a)),
        0.067 * Math.cos(a * 0.847),
        'YXZ'
      );
    }
  };
}

// Fine, wind-carried droplets above the actual blowhole.
function breath(root, u, { whale, calf }, r) {
  const geo = new T.BufferGeometry(),
    positions = [];
  for (let i = 0; i < 1060; i++) {
    const a = r() * TAU,
      d = 0.14 + 0.949 * r() ** 1.4;
    positions.push(Math.sin(a) * d, r(), Math.cos(a) * d);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const puff = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float seconds;
      uniform vec4 surfacing;
      varying float mist;
      void main(){
        float life=fract(seconds*.471+position.y);
        vec3 p=vec3(position.x,0.,position.z)*(life*(1.1+.36*position.y)+.034);
        p.x+=life*life*1.553;
        p.y+=4.375*(1.-pow(1.-life,2.14))*(.83+.197*position.y);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((338.+78.*projectionMatrix[1][1])*(.628+life)/max(.3,-v.z),2.,54.);
        mist=surfacing.w*(1.-life)*smoothstep(.0,.036,life);
      }`,
      fragmentShader: `
      varying float mist;
      void main(){
        float edge=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.922,.962,.987,.247*mist*edge*edge);
      }`
    })
  );
  puff.frustumCulled = false;
  root.add(puff);
  const blow = new T.Vector3();
  return (t) => {
    const f = breathing(t);
    const height = f * f;
    whale.position.y += (5.972 - 0.853 * Math.sin(t * 0.126)) * height;
    const above = whale.position.y > -2.73;
    if (above) {
      blow.set(0, 1.09, -2.974).applyQuaternion(whale.quaternion).add(whale.position);
      puff.position.copy(blow);
    }
    const pulse = Math.sin((t - 159.7) * 0.0371);
    const strength =
      smooth(0.832, 0.998, height) * smooth(-0.212, -0.069, pulse) * (1 - smooth(0.008, 0.165, pulse));
    puff.visible = strength > 0.001;
    u.surfacing.value.set(whale.position.x, whale.position.z, height, strength);
    const young = breathing(t - 3.68);
    calf.position
      .set(6.27 + 0.63 * Math.sin(t * 0.289), 0, 1.92 + 1.14 * Math.sin(0.124 * t))
      .applyQuaternion(whale.quaternion)
      .add(whale.position);
    calf.position.y = -7.42 + 7.044 * young * young + 0.178 * Math.cos(t * 0.249);
    calf.rotation.copy(whale.rotation);
    calf.rotation.z = 0.188 * Math.sin((t - 1.44) * 0.613);
    calf.rotation.y += 0.133 * Math.sin(t * 0.289);
    u.calf.value.set(calf.position.x, calf.position.z, young * young, 0);
    u.whaleHeading.value.set(Math.sin(whale.rotation.y), Math.cos(whale.rotation.y));
    for (const body of [whale, calf]) {
      const near = body.position.y > -6.31;
      u.podVisible.value ||= near;
      for (const part of body.children) {
        if (body.position.y > -2.73) part.layers.enable(0);
        else part.layers.disable(0);
        if (near) part.layers.enable(4);
        else part.layers.disable(4);
      }
    }
  };
}

function lightSweep(root, u, map) {
  const g = group(root, [-99, map.height(-99, 26) + 16.43, 26]);
  const beam = new T.Mesh(
    new T.ConeGeometry(14.86, 220, 28, 1, true),
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec3 world,norm; varying vec2 st;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;norm=mat3(modelMatrix)*normal;st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
      fragmentShader: `
      varying vec3 world,norm;
      varying vec2 st;
      uniform vec4 harbourRay;
      uniform float warmth,night,haze;
      void main(){
        float rim=abs(dot(normalize(world-cameraPosition),normalize(norm)));
        float shaft=smoothstep(.38,.873,warmth)*smoothstep(.003,.166,rim)*pow(st.y,2.473);
        // Keep the near clip plane from cutting the beam across the whole picture.
        float nearFade=smoothstep(.15,8.5,length(world-cameraPosition));
        gl_FragColor=vec4(1.,.839,.504,(.092+.061*night+.215*haze)*shaft*harbourRay.w*nearFade);
      }`
    })
  );
  beam.rotation.x = -H + 0.099;
  beam.position.set(0, -10.87, 109.46);
  g.add(beam);
  return (t, angle = 0.158 * t - 0.53, power = 1, strength = 0.62 * u.night.value) => {
    g.rotation.y = angle;
    u.harbourRay.value.set(Math.sin(angle), Math.cos(angle), power * strength, power);
  };
}

function starSeeds(parent, u, r, compact) {
  const positions = [];
  for (let i = 0; i < (compact ? 120 : 232); i++) {
    const a = r() * TAU;
    positions.push((9.46 + 10 * r()) * Math.cos(a), r(), (11.92 + 12 * r()) * Math.sin(a));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const lights = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float seconds,night,warmth;
      varying float age;
      void main(){
        float p=position.y;
        float phase=fract(seconds*(.021+.012*p)+p*16.8);
        vec3 v=position+vec3(3.41*sin(seconds*.314+position.z)+phase*8.,26.71*phase,2.612*cos(seconds*.266+position.x));
        vec4 q=modelViewMatrix*vec4(v,1.);
        gl_Position=projectionMatrix*q;
        gl_PointSize=clamp(127./max(1.,-q.z)+5.,3.,24.);
        age=smoothstep(.23,.88,warmth)*(.66+.34*night)*sin(phase*3.14159)*(.72+.28*sin(p*81.+seconds*1.436));
      }`,
      fragmentShader: `
      varying float age;
      void main(){
        float x=length(gl_PointCoord-.5);
        float a=(1.-smoothstep(.021,.16,x))+.45*exp(-7.23*x);
        gl_FragColor=vec4(1.,.659,.146,a*age);
      }`
    })
  );
  lights.position.set(-216, 9.23, 26);
  lights.frustumCulled = false;
  parent.add(lights);
}

export function wonders(scene, map, u, port, wildlife, compact) {
  const root = group(scene),
    r = randomStream(4872);
  const sloop = cruiser(root, port.materials, 0.893),
    cutter = cruiser(root, port.materials, 0.681);
  const flock = migration(root, r),
    lamp = lightSweep(root, u, map);
  const whale = breath(root, u, wildlife, r);
  starSeeds(root, u, r, compact);
  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.layers.enable(1);
    }
  });
  function position(vessel, a, t) {
    vessel.position.set(-39 + 33 * Math.cos(a), 0.039 * Math.sin(0.792 * t), -31 + 28 * Math.sin(a));
    vessel.rotation.set(
      0.013 * Math.cos(t * 0.56),
      Math.atan2(-28 * Math.cos(a), -33 * Math.sin(a)) + 0.17,
      0.041 * Math.sin(0.476 * t),
      'YXZ'
    );
  }
  return {
    sloop,
    cutter,
    lamp,
    flock: flock.flock,
    formation: flock.formation,
    update(t, tideTime) {
      lamp(t);
      flock.update(t, map);
      whale(tideTime);
      const day = map.day(t);
      trimSails(sloop, u, day, t);
      trimSails(cutter, u, day, t);
      position(sloop, u.windTime.value * 0.0245 - 0.271, t);
      position(cutter, u.windTime.value * 0.0245 - 1.12 - 0.239 * Math.cos(u.windTime.value * 0.026), t + 41);
    }
  };
}
