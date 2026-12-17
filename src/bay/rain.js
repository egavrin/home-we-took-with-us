import * as T from '../../vendor/three.module.min.js';
import { smooth, randomStream } from '../routes.js';
import {
  V,
  group,
  oval,
  bar,
  tube,
  mesh,
  surface,
  paint,
  assemble,
  TAU,
  HALF_PI
} from '../camper/workshop.js';
import { rigPoint } from './fleet.js';
import { walk } from './farm.js';
import { drawingTable } from './album.js';
import { windowBead } from './raindrop.js';
import { DAY } from './map.js';

const { sin, cos } = Math;
const center = V(3.43, 2.2, -208.53);
const poolPoint = (x, y, z) => center.clone().add(V(x, y, z));

// The water is a second horizontal mirror. Only the step and the neighbouring bank
// can see enough of its surface to warrant a second reflection of the real crossing.
function rainPool(root, u, compact) {
  const image = new T.WebGLRenderTarget(compact ? 768 : 1600, compact ? 432 : 900, {
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true
  });
  const sip = { value: 0 },
    time = { value: 0 },
    source = { value: new T.Vector2(-0.82, 0.64) };
  const mat = new T.ShaderMaterial({
    uniforms: {
      pool: { value: image.texture },
      gravel: u.gravel,
      noise: u.noise,
      ground: u.ground,
      wet: u.wet,
      night: u.night,
      rain: u.rain,
      sip,
      time,
      source
    },
    vertexShader: /* glsl */ `
      varying vec4 clip;
      varying vec2 p;
      void main(){
        p=position.xy*vec2(1.,-1.);
        clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=clip;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D pool,noise,gravel,ground;
      uniform float sip,time,wet,rain,night;
      uniform vec2 source;
      varying vec2 p;
      varying vec4 clip;
      vec2 ring(vec2 d,float age){
        float r=length(d);
        float w=age-r*1.35;
        float h=smoothstep(.0,.11,w)*(1.-smoothstep(.15,.83,w))*exp(-r*1.62);
        return (d/(.0001+r))*h*cos(28.*w);
      }
      void main(){
        vec3 speck=texture2D(noise,p*.151).rgb;
        vec3 dust=texture2D(gravel,p*2.37+speck.r*.009).rgb;
        vec3 soil=texture2D(ground,p*.69).rgb;
        float shape=length(p*vec2(.661,.87))+.18*(speck.g-.5)+.084*(soil.r-.52)+.031*(dust.r-.49);
        float edge=1.02-shape;
        if(edge<-.103) discard;
        vec2 st=(clip.xy/clip.w)*vec2(.5,-.5)*.915+.5;
        vec2 f=p+vec2(.015,-.049)*time;
        vec2 warp=(texture2D(noise,f*.257).bg-.5)*vec2(.0007,.00094);
        vec2 swell=ring(p-vec2(.67,-.51),time-61.9)*.69;
        for(int i=0;i<6;i++)swell+=ring(p-source,time-(96.95+float(i)*.685));
        vec2 foot=p-source;
        swell+=sip*.19*(foot/(length(foot)+.001))*sin(43.*length(foot)-19.*time)*exp(-2.*length(foot));
        for(int i=0;i<6;i++){
          float id=float(i);
          vec2 offset=vec2(1.23*sin(21.16*id+2.),.93*cos(id*5.47+.4));
          swell+=ring(p-offset,mod(time+.914*id,4.52))*(rain*.44+.021);
        }
        warp+=swell*vec2(.044,.12);
        vec3 mirror=textureLod(pool,clamp(st+warp,.001,.999),.11+.31*length(swell)).rgb;
        vec3 bed=(.33*dust+.67*soil)*vec3(.681,.592,.51);
        mirror=mix(mirror,sqrt(max(mirror,vec3(0.))),.5*(1.-smoothstep(.085,.35,max(mirror.r,max(mirror.g,mirror.b)))));
        vec3 reflection=mirror*vec3(1.085,1.057,1.018)+vec3(.028,.03,.046);
        float depth=smoothstep(-.018,.142,edge+.028*(dust.r-.52));
        float w=depth*(.92-.46*smoothstep(3.,7.,clip.w));
        vec3 c=mix(bed,reflection,w);
        c+=vec3(.27,.183,.092)*max(0.,dot(swell,vec2(-.46,1.)));
        c*=.77+.23*smoothstep(-.004,.012,edge);
        c+=vec3(.192,.149,.095)*(1.-smoothstep(.0,.013,abs(edge-.004)))*dust.r;
        gl_FragColor=vec4(c*(1.-.33*night),1.);
      }`
  });
  const pool = mesh(root, mat, new T.PlaneGeometry(3.72, 2.92), null, [-HALF_PI, 0, 0]);
  pool.name = 'Rain pool · viaduct mirror';
  const frustum = new T.Frustum();
  const projection = new T.Matrix4();
  return {
    image,
    level: center.y,
    time,
    sip,
    source,
    near(camera) {
      const nearby =
        root.visible && camera.position.distanceToSquared(center) < 169 && camera.position.y > center.y;
      pool.visible =
        nearby && frustum.setFromProjectionMatrix(
          projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        ).intersectsObject(pool);
      return pool.visible;
    }
  };
}

// Ground for the water's edge and the collie's four independent paw contacts.
function edgeHeight(x, z) {
  const d = Math.hypot(0.661 * x, 0.87 * z) + 0.023 * sin(7 * x - 5 * z);
  const lip = smooth(0.937, 1.162, d);
  const bank = 0.024 + 0.009 * sin(5.1 * x + 3.298 * z) + 0.005 * sin(12 * z - 7.3 * x);
  return -0.024 + (bank + 0.024) * lip - 0.21 * smooth(3.21, 3.73, d);
}
const pawHeight = ({ x, z }) => center.y + Math.max(0, edgeHeight(x - center.x, z - center.z));

function margin(root, maps, compact) {
  const r = randomStream(35189),
    bank = group(root);
  const clay = paint(0x7d695b, 0.219, 0, {
    map: maps.gravel,
    roughnessMap: maps.outcrop,
    envMapIntensity: 1.04
  });
  const bed = surface(root, clay, compact ? 48 : 88, compact ? 21 : 36, (u, v) => {
    const a = TAU * u;
    const d = 0.792 + 3.04 * v ** 1.52;
    const x = (cos(a) * d) / 0.661, z = (sin(a) * d) / 0.87;
    return [x, edgeHeight(x, z), z, x * 0.872, z * 0.872];
  });
  bed.name = 'Clay at the waterline';
  bed.receiveShadow = true;
  const rock = paint(0xab9984, 0.247, 0, { map: maps.gneiss, bumpMap: maps.gravel, bumpScale: 0.0018 });
  const moss = paint(0x9ba350, 0.72, 0, { map: maps.moss });
  const stem = paint(0x78872c, 0.64, 0, { side: T.DoubleSide });
  const grass = [0x668237, 0xb6b646, 0x59712d, 0x83973b].map((c) =>
    paint(c, 0.61, 0, { side: T.DoubleSide, emissive: c, emissiveIntensity: 0.07 })
  );
  const petals = [0x8e73d6, 0xc0adff].map((c) =>
    paint(c, 0.48, 0, { side: T.DoubleSide, emissive: 0x493993, emissiveIntensity: 0.21 })
  );
  const drops = paint(0xe2edfa, 0.06, 0.65);
  for (let i = 0; i < (compact ? 180 : 358); i++) {
    const a = TAU * r(),
      w = 1.018 + 0.396 * r() ** 2;
    const x = 1.51 * w * cos(a),
      z = 1.14 * w * sin(a),
      size = 0.007 + 0.1 * r() ** 4;
    oval(
      bank,
      i % 3 === 0 ? clay : rock,
      [x, -0.002, z],
      [1.21 * size, (z > 0.2 ? 0.42 : 0.76) * size, size],
      [0.16 * r(), r() * TAU, 0.18],
      7
    );
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 92; i++) {
      const a = (r() - 0.5) * 2.46,
        d = 1.04 + 0.57 * r();
      const x = s * 1.54 * cos(a) * d,
        z = 1.17 * sin(a) * d;
      if (x > 1.3 && z < -0.02) continue;
      oval(
        bank,
        moss,
        [x, -0.011, z],
        [0.09 + 0.137 * r(), 0.046 + 0.036 * r(), 0.127 + 0.102 * r()],
        null,
        8
      );
      for (let j = 0; j < (compact ? 6 : 11); j++) {
        const yaw = TAU * r(),
          length = 0.067 + 0.218 * r() ** 2,
          width = 0.004 + 0.009 * r(),
          curl = 0.21 + 0.78 * r();
        const leaf = surface(bank, grass[(j + i) % 4], 2, 5, (u, v) => {
          const bend = length * (v * 0.27 + v * v * curl),
            off = width * (u - 0.5) * (1 - v * v);
          return [
            x + cos(yaw) * bend + sin(yaw) * off,
            0.016 + length * (v * 1.33 - 0.56 * curl * v * v * v) + width * (0.5 - Math.abs(u - 0.5)),
            z + sin(yaw) * bend - cos(yaw) * off
          ];
        });
        if (j === 0 && i % 3 === 0) {
          const p = V().fromBufferAttribute(leaf.geometry.attributes.position, 4);
          oval(bank, drops, p.toArray(), [0.0031, 0.0042, 0.0038], null, 6);
        }
      }
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.306 - 0.966;
      const x = 1.71 * s * cos(a),
        z = 1.32 * sin(a);
      if (s > 0 && z < -0.26) continue;
      const h = 0.163 + 0.146 * r(),
        lean = -s * (0.057 + 0.12 * r());
      tube(
        bank,
        stem,
        [
          [x, 0.019, z],
          [x + 0.22 * lean, h * 0.79, z + 0.045],
          [x + lean, h, z],
          [x + 1.22 * lean, h - 0.032, z]
        ],
        0.0021,
        false,
        10,
        5
      );
      const bloom = group(bank, [x + 1.21 * lean, h - 0.024, z], [0.24 + 0.52 * r(), 0.171, -s * 0.55]);
      surface(bloom, petals[i % 2], 25, 7, (u, v) => {
        const angle = TAU * u,
          g = 0.006 + v * 0.019 + 0.009 * v * v * v + 0.004 * v * cos(5 * angle);
        return [cos(angle) * g, -v * (0.052 + 0.01 * cos(5 * angle)), sin(angle) * g];
      });
      for (let k = -1; k <= 1; k++)
        bar(bloom, stem, [0, 0, 0], [0.008 * k, -0.052, 0.014 * k], 0.0016, 0.00085, 5);
    }
  }
  // Parallel pressed chevrons in the wet shoulder end at the rear tyre.
  for (let i = 0; i < 40; i++) {
    const x = -1.64 + i * 0.08;
    for (const s of [-1, 1])
      oval(
        bank,
        clay,
        [x, -0.004, 1.55 - 0.033 * x + 0.064 * s],
        [0.063, 0.017, 0.024],
        [0, -s * 0.53, 0],
        7
      );
  }
  assemble(bank, 'Slick stones, moss, harebells and water beads');
  bank.traverse((o) => o.layers.enable(1));
  const leaf = group(root);
  const amber = paint(0xca6519, 0.336, 0, { side: T.DoubleSide }),
    gold = paint(0xf4af3c, 0.629);
  surface(leaf, amber, 12, 22, (u, v) => {
    const x = (u - 0.5) * 0.116 * Math.pow(sin(Math.PI * v), 0.67) * (1 + 0.18 * sin(28 * v));
    return [x, 0.001 + 0.07 * Math.abs(x) + 0.0023 * sin(v * 9), 0.164 * (v - 0.5)];
  });
  bar(leaf, gold, [0, 0.004, 0.098], [0, 0.004, -0.074], 0.0014, 0.00051);
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1])
      bar(leaf, gold, [0, 0.004, i * 0.023 - 0.033], [s * 0.036, 0.005, i * 0.023 - 0.051], 0.00052);
  return assemble(leaf, 'An alder leaf after the rain', false);
}

export function afterRain({ scene, route, crew, events, maps, u, compact, map }) {
  const root = group(scene, center.toArray());
  const pool = rainPool(root, u, compact);
  const leaf = margin(root, maps, compact);
  const { camper, train } = crew.subject;
  const album = route.endless ? null : drawingTable(camper, maps, 'rain');
  const { dog, yard } = events.tales.hill;
  const drop = oval(
    root,
    paint(0xe4f6ff, 0.073, 0.53, { emissive: 0x8db6cd, emissiveIntensity: 0.21 }),
    [0, 0, 0],
    [0.009, 0.013, 0.009]
  );
  const step = walk(
    [
      [-3.38, 2.1],
      [-2.25, 1.64],
      [-1.42, 1.37],
      [-0.83, 1.21]
    ],
    89.8,
    94.65,
    0.685,
    [94.28, 96.37, 2.44]
  );
  const turn = walk(
    [
      [-0.83, 1.21],
      [-0.92, 1.49],
      [-0.71, 1.91]
    ],
    104,
    107.8,
    0.597,
    [107.5, 109, 0.291]
  );
  const live = route.endless;
  const lens = live ? null : windowBead(camper, compact);
  const swimTime = (time) => (live ? 95 + 1.79 * ((time % DAY) - 340.633) : time);
  const pass = V();
  const local = (x, y, z) => rigPoint(camper, x, y, z);
  const rear = train.getObjectByName('Passenger coach');
  const rider = train.getObjectByName('Young passenger');
  return {
    pool,
    lens,
    update(time) {
      album?.update(time);
      const t = swimTime(time);
      const spring = live && map.day(time) % 4 === 3 && t >= 71 && t < 130;
      pool.sip.value = 0;
      root.visible = !live || spring || (u.wet.value > 0.25 && u.snow.value < 0.32);
      if (!root.visible) return;
      pool.time.value = t;
      leaf.position.set(0.35 + 0.05 * sin(0.166 * t), 0.003, -0.551 + 0.044 * sin(0.24 * t));
      leaf.rotation.y = 0.928 + 0.19 * cos(0.426 * t);
      const hang = smooth(56.3, 61.17, t);
      drop.visible = !live && t > 54 && t < 61.9;
      const height = 2.405 * (1 - smooth(61.17, 61.9, t) ** 2);
      drop.position.copy(local(0.994, 2.157, -1.048)).sub(center);
      drop.position.y += height - 2.405;
      drop.scale.set(0.47 + 0.57 * hang, 0.51 + hang, 0.51 + 0.49 * hang);
      drop.position.y += 0.008 - 0.016 * hang;
      if (live && !spring) return;
      const pace = t < 104 ? step(dog.root, t) : turn(dog.root, t);
      if (t >= 104) dog.root.rotation.y += (2.44 - turn.entry) * (1 - smooth(104, 105.38, t));
      dog.root.position.add(center).sub(yard.position);
      dog.root.position.y += 0.024;
      const sip = smooth(94.6, 97.07, t) - smooth(100.6, 103.3, t);
      pool.sip.value = sip;
      dog.pose(time, {
        ...pace,
        crouch: sip * 0.773,
        lap: sip * 0.68,
        pawHeight,
        nod: sip * (0.965 + 0.05 * cos(9.18 * t)) - 0.21 * smooth(102.2, 106.5, t),
        turn: 0.13 * sin(t * 0.915),
        wag: 0.52
      });
      if (sip > 0.12) {
        pass.set(0, -0.111, 0.212);
        dog.head.localToWorld(pass).sub(center);
        pool.source.value.set(pass.x, pass.z);
      }
    },
    frame({ shot, at }, time, view) {
      const k = smooth(-1, 13, time - at);
      switch (shot) {
        case 'bead':
          return lens.frame(time, view);
        case 'rolling': {
          const d = smooth(23.86, 34, time);
          return view(
            local(1.926 + 0.73 * d, 0.535 + 0.792 * d, -2.323 - 4.59 * d),
            local(0.923 - 0.598 * d, 0.493 + 0.849 * d, -1.283 + 0.994 * d),
            39.67 - 2.46 * d
          );
        }
        case 'willows': {
          const s = time - 35.96;
          const d = 2.64 * (s + Math.hypot(s, 1.96)) - 1.61;
          const lead = 13.7 * (1 - smooth(32.3, 36.64, time));
          const eye = V(-49 + d, 3.8 - 0.018 * d, -183 - 0.239 * d - 0.00334 * d * d);
          return view(eye, local(0, 1.253, -lead), 22.737 + 6.9 * smooth(38, 45, time));
        }
        case 'bank':
          return view(poolPoint(8.7 - 2.4 * k, 3.54 - 1.6 * k, 6.8), local(0, 1.31, -0.23), 37);
        case 'drop':
          return view(local(1.211, 1.974, -1.45), local(0.994, 2.157 - 0.039 * k, -1.048), 24 - k * 5);
        case 'pool': {
          const h = swimTime(time);
          const pan = smooth(87, 101, h),
            up = smooth(102.14, 113.36, h);
          // Sweep from the rear wheels down to the reflected viaduct.
          const arc = live ? 1 : smooth(65.16, 84.92, h);
          const linger = live ? k : smooth(73, 87, h);
          const angle = 1.457 * (1 - arc);
          const radius = 3.03 - 0.209 * arc - 0.355 * linger;
          const eye = poolPoint(
            -radius * sin(angle) + arc * (-0.064 + 0.071 * linger),
            0.366 + 0.171 * arc + 0.095 * sin(Math.PI * arc) - 0.076 * linger + 0.71 * up,
            -radius * cos(angle) + 0.47 * up
          );
          const glance = live ? 1 : smooth(65.4, 76.9, h);
          const aim = poolPoint(1.273, 0.597, -0.53)
            .lerp(poolPoint(-0.011 - 0.112 * pan, 0.047 + 0.146 * pan, -0.047), glance)
            .sub(eye)
            .normalize()
            .lerp(
              train.position
                .clone()
                .add(V(0, 1.98, 0))
                .sub(eye)
                .normalize(),
              up
            );
          return view(eye, eye.clone().add(aim), 33 - 8.9 * arc - 5.63 * linger + 8.15 * pan - 8.13 * up);
        }
        case 'carriage': {
          const p = rider.getWorldPosition(V());
          return view(
            rear.localToWorld(V(5.35 - 1.18 * k, 2.39, -3.024 + 2.6 * k)),
            p.add(V(0, 0.583, 0)),
            36.5
          );
        }
        case 'farewell':
          return view(
            poolPoint(-4.81 - 4 * k, 2.38 + 2.81 * k, -8.51 - 5.67 * k),
            poolPoint(3.26, 1.32, 1.58),
            32.3
          );
        case 'sketch':
          return album.frame(time, view);
      }
    }
  };
}
