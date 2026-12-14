import * as T from '../../vendor/three.module.min.js';
import { paint } from './workshop.js';

// The three projections meet on the curved edges of the metal body.
function camouflage(surface) {
  const outer = paint(0xffffff, 0.382, 0.17);
  outer.onBeforeCompile = (shader) => {
    shader.uniforms.surface = { value: surface };
    shader.vertexShader =
      'varying vec3 shell;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n shell = position;');
    shader.fragmentShader =
      `
      varying vec3 shell;
      uniform sampler2D surface;
      float hash3(vec3 p) {
        p = fract(p*.1031); p += dot(p,p.zyx+31.71);
        return fract((p.x+p.y)*p.z);
      }
      float dye(vec3 p) {
        vec3 i=floor(p), u=fract(p);u=u*u*(3.-2.*u);
        vec3 a=vec3(1.,0.,0.);
        return mix(
          mix(mix(hash3(i),hash3(i+a),u.x),mix(hash3(i+a.yxz),hash3(i+a+a.yxz),u.x),u.y),
          mix(mix(hash3(i+a.zyx),hash3(i+a+a.zyx),u.x),mix(hash3(i+a.yxz+a.zyx),hash3(i+1.),u.x),u.y),u.z);
      }
    ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 p=shell*vec3(1.62,2.1,1.76)+vec3(8.7,3.8,11.67);
      float camo = .79*dye(p)+.159*dye(p*2.7)+.051*dye(p*6.);
      vec3 coat=mix(vec3(.051,.057,.044),vec3(.132,.149,.078),smoothstep(.388,.405,camo));
      coat=mix(coat,vec3(.286,.245,.152),smoothstep(.552,.57,camo));
      coat=mix(coat,vec3(.211,.199,.133),smoothstep(.666,.68,camo));
      vec2 uv=vec2(shell.z+shell.x*.831,shell.y+shell.z*.162-shell.x*.163);
      vec3 grain=texture2D(surface,uv*vec2(.73,.42)).rgb;
      float pits=texture2D(surface,uv*vec2(1.81,1.66)).b;
      float apron=1.-smoothstep(.46,1.29,shell.y+.424*(grain.g-.5));
      float specks=smoothstep(.561,.702,grain.b*.399+pits*.6);
      float dust=apron*(.184+.439*grain.r+.58*specks);
      coat*=1.+.139*(grain.b-.5)+.095*(pits-.5);
      diffuseColor.rgb=mix(coat,vec3(.236,.176,.11),dust);
      diffuseColor.rgb+=vec3(.032,.026,.018)*specks;
    `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.21*(grain.r-.5)+.261*dust,.244,.768);
      `
        );
  };
  return outer;
}

function plaid() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const stripes = [
    '#21494b',
    '#244449',
    '#d57943',
    '#f2ddb4',
    '#21393c',
    '#a54c32',
    '#be6536',
    '#26474c',
    '#24464a',
    '#f6e1ba',
    '#ead4a6',
    '#274447',
    '#326163',
    '#213b42',
    '#a35a35',
    '#ebc999'
  ];
  for (let i = 0; i < 16; i++) {
    g.fillStyle = stripes[i];
    g.fillRect(i * 32, 0, 32, 512);
  }
  g.globalAlpha = 0.52;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = stripes[i];
    g.fillRect(0, i * 32, 512, 32);
  }
  g.globalAlpha = 0.27;
  for (let i = 0; i <= 512; i += 4) {
    g.fillStyle = '#ffecce';
    g.fillRect(i, 0, 1, 512);
    g.fillRect(0, i, 512, 1);
    g.fillStyle = '#431f0b';
    g.fillRect(i + 2, 0, 1, 512);
    g.fillRect(0, i + 2, 512, 1);
  }
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function finishes(maps) {
  const { oak, check, fleece, leather } = maps;
  fleece.repeat.set(2.5, 2.5);
  for (const t of [oak, check]) t.colorSpace = T.SRGBColorSpace;
  const wood = (color, rough = 0.49) => {
    const material = paint(color, rough, 0, { map: oak, side: T.DoubleSide });
    if (maps.irradiance) {
      material.bumpMap = oak;
      material.bumpScale = 0.0014;
      material.roughness *= 0.86;
    }
    return material;
  };
  const cloth = (color, map = null, amount = 0.61) => {
    const material = paint(color, 0.94, 0, {
      map,
      side: T.DoubleSide,
      normalMap: fleece,
      normalScale: new T.Vector2(amount, amount)
    });
    if (!map && maps.knit) {
      material.map = maps.knit;
      // The neutral fleece has a mean reflectance of 0.30. Preserve the yarn dye.
      material.color.multiplyScalar(3.31);
    }
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 yarn;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n yarn=position;');
      shader.fragmentShader =
        'varying vec3 yarn;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        vec3 s=fract(yarn*vec3(280.,361.,243.));
        float fuzz=fract(52.982*fract(dot(s,vec3(.06711,.005837,.01123))));
        float fade=1.-smoothstep(.16,2.4,length(vViewPosition));
        diffuseColor.rgb *= 1.+(fuzz-.5)*.17*fade;
      `
          )
          .replace(
            '#include <opaque_fragment>',
            `
        float nap=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.5);
        outgoingLight+=diffuseColor.rgb*(.133*nap);
        #include <opaque_fragment>
      `
          );
    };
    return material;
  };
  const hide = (color) => paint(color, 0.68, 0.04, { normalMap: leather, normalScale: new T.Vector2(0.42, 0.42) });
  const glass = paint(0x77969a, 0.145, 0.42, {
    opacity: 0.056,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.55
  });
  const lamp = (base, emission, amount) =>
    paint(base, 0.26, 0.23, { emissive: emission, emissiveIntensity: amount });
  return {
    body: camouflage(maps.noise),
    headlamp: lamp(0xffedc6, 0xffc079, 1.86),
    dark: paint(0x24251f, 0.53, 0.27),
    olive: paint(0x68684c, 0.61, 0.18),
    sage: paint(0x84836a, 0.35, 0.27),
    under: paint(0x1b1b19, 0.79, 0.05),
    steel: paint(0x41413a, 0.43, 0.65),
    chrome: paint(0xc9cbc5, 0.24, 0.89),
    zinc: paint(0x88877b, 0.38, 0.72),
    brass: paint(0xba8645, 0.39, 0.74),
    enamel: paint(0xd8d1b3, 0.25, 0.23),
    rubber: paint(0x24211f, 0.868),
    tread: paint(0x322d27, 0.799),
    mirror: paint(0xadbab0, 0.09, 0.96),
    window: glass,
    light: lamp(0xffe6a5, 0xffd69a, 1.1),
    amber: lamp(0xc76923, 0xee6a0f, 0.19),
    red: lamp(0xa32a15, 0xed2f0b, 0.34),
    ivory: paint(0xe4d8b8, 0.75),
    mat: paint(0x372f24, 0.85),
    walnut: wood(0xaf835f),
    oak: wood(0xdeb894),
    maple: wood(0xfff8de, 0.37),
    leather: hide(0x4d3021),
    tan: hide(0x83533b),
    quilt: cloth(0xffffff, plaid(), 0.8),
    orange: cloth(0xdf7439),
    cream: cloth(0xf4ddba),
    linen: cloth(0xdfbf94),
    cushion: cloth(0xd3c2a8, check),
    cloth,
    hide
  };
}
