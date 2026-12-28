// Scroll-driven entrance. Units are metres; the door leaf is 1.0 x 2.193.
{
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const T = THREE, story = $('story'), stage = $('stage');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const span = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  let ren;
  try { ren = new T.WebGLRenderer({ canvas: $('gl'), antialias: true }); }
  catch (e) { story.style.height = 'auto'; $('gl').style.display = 'none'; $('open').style.display = 'none'; throw e; }
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.15;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0x0c1118);
  scene.fog = new T.Fog(0x0c1118, 7, 15);
  const cam = new T.PerspectiveCamera(35, 1, .05, 40);

  let dirty = true;
  const load = new T.TextureLoader();
  const aniso = ren.capabilities.getMaxAnisotropy();
  const tex = (f, srgb = true) => { const t = load.load('ulaz/img/' + f, () => dirty = true); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t; };

  // Seeded noise so the plaster and stone look the same on every visit.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; return t; };
  const cloud = (g, w, h, n, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = mix(r0, r1, rnd()), v = rnd() > .5 ? 255 : 0; for (const dx of [-w, 0, w]) { if (x + dx + r < 0 || x + dx - r > w) continue; const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); q.addColorStop(0, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + dx - r, y - r, 2 * r, 2 * r); } } };
  const plaster = canvas(1024, 1024, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); cloud(g, w, h, 260, 30, 190, .07); cloud(g, w, h, 5000, 1, 7, .1); });
  const slabs = bump => canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = bump ? '#909090' : '#8b8882'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 2; x++) { const v = 120 + rnd() * 26; g.fillStyle = `rgb(${v},${v - 2},${v - 7})`; g.fillRect(x * 512 + (y % 2) * 256 + 2, y * 256 + 2, 508, 252); }
    cloud(g, w, h, 900, 4, 60, .06);
    g.strokeStyle = bump ? '#000' : '#2c2b29'; g.lineWidth = 5;
    for (let y = 0; y < 4; y++) { g.beginPath(); g.moveTo(0, y * 256); g.lineTo(w, y * 256); for (let x = 0; x < 3; x++) { const X = x * 512 + (y % 2) * 256; g.moveTo(X, y * 256); g.lineTo(X, y * 256 + 256); } g.stroke(); }
  });

  // A tiny studio gives the metal something to reflect.
  {
    const s = new T.Scene(), p = new T.PMREMGenerator(ren);
    s.background = new T.Color(0x141c28);
    const add = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    add(0xffd9b0, 5, 0, 5, 2, 4, 1.4); add(0x7fa6d8, 1.4, -5, 1, 4, 3, 5); add(0x6c8db8, .8, 5, 1, 4, 2, 5);
    scene.environment = p.fromScene(s, .03).texture;
  }

  // Wall with an opening, frame, canopy.
  const DW = 1, DH = 2.193, FR = .085, SW = .42;   // SW: side light or fanlight with its profile
  const wallShape = (l, r, t) => {
    const w = new T.Shape(); w.moveTo(-8, 0); w.lineTo(8, 0); w.lineTo(8, 5); w.lineTo(-8, 5);
    const h = new T.Path(), x0 = -DW / 2 - FR - l * SW, x1 = DW / 2 + FR + r * SW, y1 = DH + FR + t * SW;
    h.moveTo(x0, 0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, 0); w.holes.push(h); return w;
  };
  plaster.repeat.set(.32, .32);
  const wallM = new T.MeshStandardMaterial({ color: 0xa39a8e, roughness: .95, bumpMap: plaster, bumpScale: 1.1, envMapIntensity: .25 });
  const wall = new T.Mesh(new T.ExtrudeGeometry(wallShape(0, 0, 0), { depth: .3, bevelEnabled: false }), wallM);
  wall.position.z = -.1; wall.receiveShadow = wall.castShadow = true; scene.add(wall);
  const metal = new T.MeshStandardMaterial({ color: 0x393f44, roughness: .42, metalness: .25, envMapIntensity: .8 });
  const metalIn = metal.clone(); metalIn.color.set(0xeeece8);
  const twoSided = o => { o.material = [metal, metal, metal, metal, metal, metalIn]; };   // the frame has the outside colour outside and the inside colour inside
  const box = (w, h, d, x, y, z, m = metal, par = scene) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; par.add(b); return b; };
  const frame = new T.Group(); scene.add(frame);
  box(FR, DH + FR, .12, -DW / 2 - FR / 2, (DH + FR) / 2, .02, metal, frame);
  box(FR, DH + FR, .12, DW / 2 + FR / 2, (DH + FR) / 2, .02, metal, frame);
  box(DW, FR, .12, 0, DH + FR / 2, .02, metal, frame);
  frame.children.forEach(twoSided);
  box(5.2, .14, 1.5, .2, 2.95, .85, new T.MeshStandardMaterial({ color: 0x3a3633, roughness: .8 })).castShadow = false;
  const strip = new T.Mesh(new T.BoxGeometry(3.4, .012, .03), new T.MeshBasicMaterial({ color: new T.Color(4, 2.7, 1.5) })); strip.position.set(0, 2.87, .3); scene.add(strip);

  // Door leaf: real product photographs, colour wipe in the shader, glass lit from inside.
  const FS = [['Antracit', 'FS 7016'], ['Bijela', 'FS 9016'], ['Tamnocrvena', 'FS 3004'], ['Bež', 'FS 1015'], ['Antracit', 'FS 7016']];
  const maps = ['7016', '9016', '3004', '1015'].map(c => tex(`leaf-${c}.webp`)); maps.push(maps[0]);
  const tones = ['#393f44', '#eeece8', '#650504', '#dcc9aa', '#393f44'].map(c => new T.Color(c));
  const U = { mapB: { value: maps[1] }, wipe: { value: 0 }, night: { value: 1 }, kind: { value: 0 } };
  const leafM = new T.MeshStandardMaterial({ map: maps[0], roughness: .5, metalness: .25, envMapIntensity: .55, emissive: 0xff7d2b, emissiveMap: tex('glass.png'), emissiveIntensity: 0 });
  leafM.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.fragmentShader = 'uniform sampler2D mapB; uniform float wipe, night; uniform int kind;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `vec4 a = texture2D(map, vMapUv), b = texture2D(mapB, vMapUv);
        float edge = wipe * 1.3 - .15 - (vMapUv.y * .8 + vMapUv.x * .2);
        diffuseColor *= mix(a, b, smoothstep(-.07, .07, edge));`)
      .replace('#include <emissivemap_fragment>', `float g = texture2D(emissiveMap, vEmissiveMapUv).r;
        if (kind == 0) g *= 1. - .3 * smoothstep(.0, .02, abs(fract((vMapUv.x * .9 + vMapUv.y * .55) * 2.1) - .5) - .3);
        if (kind == 2) g *= 1. - .5 * step(.86, fract(vMapUv.y * 15.));
        if (kind == 3) g *= .62 + .38 * step(.5, fract(vMapUv.y * 34.));
        diffuseColor.rgb *= mix(vec3(1.), vec3(.55, .68, .76) * (kind == 1 ? 1.25 : 1.), g * (1. - night));
        diffuseColor.rgb *= 1. - g * .82 * night;
        totalEmissiveRadiance *= g * (.35 + .95 * (1. - abs(vMapUv.y - .45) * 1.25));`);
  };
  const leaf = new T.Group(); leaf.position.set(DW / 2, 0, .02); scene.add(leaf);
  const side = new T.MeshStandardMaterial({ color: 0x2a2f35, roughness: .5, metalness: .5 });
  const inner = new T.MeshStandardMaterial({ map: tex('leaf-in.webp'), roughness: .6, fog: false, envMapIntensity: .5 });
  const I = { coat: { value: tex('coat-in.png', false) }, paint: { value: new T.Color(1, 1, 1) } };
  inner.onBeforeCompile = s => { Object.assign(s.uniforms, I); s.fragmentShader = 'uniform sampler2D coat; uniform vec3 paint;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(vec3(1.), paint, texture2D(coat, vMapUv).r);'); };
  const slab = new T.Mesh(new T.BoxGeometry(DW - .008, DH - .008, .085), [side, side, side, side, leafM, inner]);
  slab.position.set(-DW / 2, DH / 2, 0); slab.castShadow = true; slab.receiveShadow = true; leaf.add(slab);
  // The photographed bar sits at 11 % of the width; a real one stands in front of it.
  const steel = new T.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .22, metalness: 1, envMapIntensity: 1.5 });
  const bar = new T.Mesh(new T.CylinderGeometry(.017, .017, 1.5, 32), steel); bar.position.set(-DW + .112, 1.17, .115); bar.castShadow = true; leaf.add(bar);
  for (const y of [.62, 1.72]) { const c = new T.Mesh(new T.CylinderGeometry(.009, .009, .07, 16), steel); c.rotation.x = Math.PI / 2; c.position.set(-DW + .112, y, .075); leaf.add(c); }

  // Floor. A dimmed mirror image under it reads as wet stone.
  const stone = slabs(false); stone.colorSpace = T.SRGBColorSpace; stone.repeat.set(5, 4); seed = 7;
  const floor = new T.Mesh(new T.PlaneGeometry(14, 10), new T.MeshStandardMaterial({ map: stone, color: 0x9a9a9c, roughness: .55, bumpMap: plaster, bumpScale: 1, transparent: true, opacity: .8, envMapIntensity: .35 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 5.12); floor.receiveShadow = true; scene.add(floor);
  const mirror = new T.Group(); mirror.scale.y = -1; scene.add(mirror);
  const mLeaf = leaf.clone(); /* children: slab, bar, two posts */ mirror.add(mLeaf, frame.clone());
  const mWall = new T.Mesh(new T.ShapeGeometry(wallShape(0, 0, 0)), new T.MeshBasicMaterial({ color: 0x241f1a })); mWall.position.z = .19; mirror.add(mWall);
  const mGlow = new T.Mesh(new T.PlaneGeometry(DW, DH), new T.MeshBasicMaterial({ color: 0x4a2f18 })); mGlow.position.set(0, DH / 2, -.6); mirror.add(mGlow);
  mirror.traverse(o => o.castShadow = o.receiveShadow = false);

  // Hall behind the door: lit by its own spot that points away from the street.
  const hall = new T.Group(); scene.add(hall);
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, envMapIntensity: .3, fog: false, ...o });
  const flat = (w, h, m, x, y, z, rx = 0, ry = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; hall.add(q); return q; };
  const HZ = -5.2, plasterIn = std(0xd8c3a5, { emissive: 0x7a4e28, emissiveIntensity: .32, bumpMap: plaster, bumpScale: .8 });
  const planks = canvas(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 6; i++) { const x = i * w / 6, off = rnd() * h; for (let k = -1; k < 2; k++) { const v = mix(.82, 1.1, rnd()); g.fillStyle = `rgb(${150 * v},${104 * v},${64 * v})`; g.fillRect(x, off + k * h, w / 6, h); g.fillStyle = 'rgba(30,16,6,.75)'; g.fillRect(x, off + k * h, w / 6, 3); }
      for (let n = 0; n < 70; n++) { g.strokeStyle = `rgba(${rnd() > .5 ? '70,40,18' : '205,160,110'},${.05 + rnd() * .12})`; g.lineWidth = .6 + rnd() * 1.8; const q = x + rnd() * w / 6; g.beginPath(); g.moveTo(q, 0); g.bezierCurveTo(q + rnd() * 12 - 6, h * .3, q + rnd() * 12 - 6, h * .7, q, h); g.stroke(); }
      g.fillStyle = 'rgba(28,15,6,.8)'; g.fillRect(x, 0, 2.5, h); }
  });
  planks.colorSpace = T.SRGBColorSpace; planks.repeat.set(4.4, 2.4);
  flat(4.6, 2.9, plasterIn, .2, 1.45, HZ);
  flat(4.6, 5.1, std(0xffffff, { map: planks, roughness: .5, envMapIntensity: .5 }), .2, .001, HZ / 2 - .05, -Math.PI / 2);
  flat(5.1, 2.9, plasterIn, -2.1, 1.45, HZ / 2 - .05, 0, Math.PI / 2);
  flat(5.1, 2.9, plasterIn, 2.5, 1.45, HZ / 2 - .05, 0, -Math.PI / 2);
  flat(4.6, 5.1, std(0xe8d8c0), .2, 2.9, HZ / 2 - .05, Math.PI / 2);
  const grain = planks.clone(); grain.rotation = Math.PI / 2; grain.repeat.set(.12, .9); grain.needsUpdate = true;
  const wood = std(0xe8c39a, { map: grain, roughness: .6, emissive: 0x3a2210, emissiveIntensity: .3 });
  const hb = (w, h, d, x, y, z, m) => box(w, h, d, x, y, z, m, hall);
  hb(4.6, .09, .02, .2, .045, HZ + .01, std(0xe9dcc6));
  hb(1.55, .07, .36, .3, .47, HZ + .27, wood); hb(.09, .44, .32, -.36, .22, HZ + .27, wood); hb(.09, .44, .32, .96, .22, HZ + .27, wood);
  // books, cushion, shoes box, runner
  hb(.3, .035, .21, .72, .523, HZ + .27, std(0x2f4a5e)); hb(.26, .03, .19, .73, .555, HZ + .27, std(0xe6ddcd)); hb(.23, .028, .17, .71, .584, HZ + .27, std(0x8e3d2c));
  flat(1.15, 2.7, std(0xffffff, { roughness: 1, map: (() => { const t = canvas(256, 512, (g, w, h) => { g.fillStyle = '#8c4a35'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e2cfae'; g.lineWidth = 5; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 2; g.strokeRect(28, 28, w - 56, h - 56); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,230,200' : '20,5,0'},.09)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); t.colorSpace = T.SRGBColorSpace; return t; })() }), .3, .012, -3.05, -Math.PI / 2);
  // round mirror
  const rim = new T.Mesh(new T.TorusGeometry(.41, .016, 16, 90), new T.MeshStandardMaterial({ color: 0xb98a4e, roughness: .3, metalness: 1, envMapIntensity: 1.6 })); rim.position.set(.55, 1.5, HZ + .03); rim.castShadow = true; hall.add(rim);
  const glassIn = canvas(256, 256, (g) => { const q = g.createLinearGradient(0, 0, 256, 256); q.addColorStop(0, '#f1d9b4'); q.addColorStop(.45, '#c9a87c'); q.addColorStop(1, '#8a6c4b'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }); glassIn.colorSpace = T.SRGBColorSpace;
  const mir = new T.Mesh(new T.CircleGeometry(.405, 72), new T.MeshBasicMaterial({ map: glassIn, color: 0xb9a68d, fog: false })); mir.position.set(.55, 1.5, HZ + .025); hall.add(mir);
  const lampAt = new T.Vector3(-.12, 1.8, -3.9);
  const lampM = new T.MeshBasicMaterial({ color: new T.Color(3.4, 2.2, 1.15), fog: false });
  const lamp = new T.Mesh(new T.SphereGeometry(.13, 40, 24), lampM); lamp.position.copy(lampAt); hall.add(lamp);
  const cord = new T.Mesh(new T.CylinderGeometry(.004, .004, 1), new T.MeshBasicMaterial({ color: 0x2b2118 })); cord.position.set(lampAt.x, lampAt.y + .62, lampAt.z); hall.add(cord);
  const halo = canvas(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,205,140,1)'); q.addColorStop(.25, 'rgba(255,180,105,.42)'); q.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  halo.colorSpace = T.SRGBColorSpace;
  const spr = (s, o, x, y, z) => { const m = new T.Sprite(new T.SpriteMaterial({ map: halo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false })); m.scale.set(s, s, 1); m.position.set(x, y, z); scene.add(m); return m; };
  const halo2 = spr(1.5, .3, lampAt.x, lampAt.y, lampAt.z + .02);
  const air = spr(5.2, 0, 0, 1.15, .5);      // light spilling into the evening
  const glassGlow = spr(1.9, 0, -.12, 1.2, .3); glassGlow.material.color.set(0xff9a4a);

  // Olive tree in a pot; its shadow moves on the plaster.
  const tree = new T.Group(); tree.position.set(1.72, 0, .95); scene.add(tree);
  const potP = [[.0, 0], [.17, 0], [.25, .16], [.29, .36], [.26, .54], [.2, .62], [.235, .66], [.225, .69], [.18, .68], [.17, .6]].map(v => new T.Vector2(...v));
  const pot = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(potP).getPoints(50), 48), new T.MeshStandardMaterial({ color: 0xb3a08a, roughness: .92, bumpMap: plaster, bumpScale: 2, envMapIntensity: .3 })); pot.castShadow = pot.receiveShadow = true; tree.add(pot);
  const crown = new T.Group(); crown.position.y = .6; tree.add(crown);
  const bark = new T.MeshStandardMaterial({ color: 0x5c4a3a, roughness: 1 });
  const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r1, r0, d.length(), 7), bark); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; crown.add(m); };
  const tips = [];
  const fork = new T.Vector3(.03, .5, 0); limb(new T.Vector3(), fork, .03, .022);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd(), b = fork.clone().add(new T.Vector3(Math.cos(a) * mix(.12, .3, rnd()), mix(.25, .55, rnd()), Math.sin(a) * mix(.1, .26, rnd()))); limb(fork, b, .014, .007); for (let k = 0; k < 6; k++) { const e = b.clone().add(new T.Vector3((rnd() - .5) * .5, mix(.02, .42, rnd()), (rnd() - .5) * .42)); limb(b, e, .005, .002); tips.push([b, e]); } }
  const lf = new T.Shape(); lf.moveTo(0, 0); lf.quadraticCurveTo(.011, .03, 0, .066); lf.quadraticCurveTo(-.011, .03, 0, 0);
  const N = 2600, leaves = new T.InstancedMesh(new T.ShapeGeometry(lf, 4), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .75, side: T.DoubleSide, envMapIntensity: .3 }), N);
  { const o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < N; i++) { const [a, b] = tips[i % tips.length]; o.position.lerpVectors(a, b, mix(.15, 1.05, rnd())).add(new T.Vector3((rnd() - .5) * .05, (rnd() - .5) * .05, (rnd() - .5) * .05)); o.rotation.set((rnd() - .5) * 2.2, rnd() * 6.3, (rnd() - .5) * 2.4); o.scale.setScalar(mix(.7, 1.25, rnd())); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); leaves.setColorAt(i, c.setHSL(mix(.2, .27, rnd()), .2, mix(.2, .4, rnd()))); } }
  leaves.castShadow = true; crown.add(leaves);

  {
    const vase = new T.Group(); vase.position.set(-.18, .505, HZ + .27); hall.add(vase);
    const v = new T.Mesh(new T.LatheGeometry(new T.SplineCurve([[0, 0], [.07, 0], [.12, .08], [.125, .17], [.07, .27], [.05, .31], [.062, .34]].map(q => new T.Vector2(...q))).getPoints(40), 40), std(0xe6dac6, { side: T.DoubleSide })); v.castShadow = v.receiveShadow = true; vase.add(v);
    const twigs = [], n = 520, im = new T.InstancedMesh(leaves.geometry, new T.MeshStandardMaterial({ roughness: .75, side: T.DoubleSide, envMapIntensity: .3, fog: false }), n), o = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < 9; i++) { const e = new T.Vector3(mix(-.42, .3, i / 8) + (rnd() - .5) * .08, mix(.66, 1.02, rnd()), (rnd() - .5) * .22), m = new T.Vector3(e.x * .35, .5, e.z * .4); twigs.push(new T.QuadraticBezierCurve3(new T.Vector3(0, .25, 0), m, e)); const tw = new T.Mesh(new T.TubeGeometry(twigs[i], 14, .0035, 5), bark); tw.castShadow = true; vase.add(tw); }
    for (let i = 0; i < n; i++) { const t = mix(.4, 1, Math.sqrt(rnd())), q = twigs[i % 9]; o.position.copy(q.getPoint(t)); o.rotation.set((rnd() - .5) * 2, rnd() * 6.3, (rnd() - .5) * 2.6); o.scale.setScalar(mix(.75, 1.25, rnd())); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(mix(.2, .27, rnd()), .24, mix(.2, .4, rnd()))); }
    im.castShadow = true; vase.add(im);
  }

  // Lights: blue evening, one warm downlight, the lamp behind the door.
  const sky = new T.HemisphereLight(0x5f7da8, 0x1a1a20, .75); scene.add(sky);
  const moon = new T.DirectionalLight(0x7d9cc9, .55); moon.position.set(-3.4, 5.2, 7); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 5, bottom: -3, near: 1, far: 16 }); moon.shadow.bias = -.001; moon.shadow.normalBias = .03; moon.shadow.autoUpdate = false; moon.shadow.needsUpdate = true; scene.add(moon);
  const spot = (c, x, y, z, tx, ty, tz, a, pen, size) => { const l = new T.SpotLight(c, 0, 14, a, pen, 1.6); l.position.set(x, y, z); l.target.position.set(tx, ty, tz); l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 4; scene.add(l, l.target); return l; };
  const down = spot(0xffd9b4, 0, 2.8, .95, 0, 0, .3, .95, .75, 1024);
  const wash2 = spot(0xffb87a, 2.7, .08, 1.9, 1.3, 1.5, 0, .7, .9, 1024);
  const home = spot(0xffb066, .1, 2.0, -2.1, 0, .1, 2.2, .62, .35, 2048);
  home.shadow.camera.near = .3;
  const room = spot(0xffcf9a, lampAt.x, 2.7, -2.3, .25, .75, HZ, 1.0, .7, 1024);
  hall.traverse(m => { if (m === lamp || m === cord) m.castShadow = false; });

  const portrait = () => innerWidth / innerHeight < .85;
  // The story in page progress p: 0 to .43 the door opens and leads in, a pause in the hall,
  // at CUT a short dark moment, then the same door close up in its colours.
  // Each entry: progress, camera xyz, target xyz (landscape | portrait).
  const CUT = .58, HALL = .46;
  const L = [[0, .75, 1.05, 5.5, -.82, 1.32, 0], [.13, -.25, 1.5, 6.1, 0, .98, 0], [.29, .0, 1.5, 4.9, 0, .98, 0], [.43, -.15, 1.42, -1.25, -.45, 1.0, -5.2]];
  const P = [[0, -.5, 1.35, 7.6, .12, .78, 0], [.13, -.2, 1.5, 7.6, 0, .95, 0], [.29, 0, 1.5, 6.2, 0, .95, 0], [.43, .1, 1.42, -.45, .2, .95, -5.2]];
  const L2 = [[CUT, .1, 1.3, 4.7, -.72, 1.16, 0], [1, -1.15, 1.2, 4.4, -.62, 1.14, 0]];
  const P2 = [[CUT, .8, 1.35, 6.4, .02, .76, 0], [1, -1.2, 1.3, 6.25, .02, .76, 0]];
  const at = (K, p) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const t = span(p, K[i][0], K[i + 1][0]); return K[i].map((v, j) => mix(v, K[i + 1][j], t)); };

  // What the configurator needs from the scene; its cfg function takes over drawing while it is open.
  const S = window.pinaScene = { T, ren, scene, cam, stage, still, tex, box, metal, metalIn, twoSided, side, wall, mWall, wallShape, DW, DH, FR, SW, frame, mirror, leaf, mLeaf, leafM, U, I, bar, steel, hall, lamps: [lamp, cord, halo2], strip, mGlow, air, glassGlow, canvas, crown, sky, moon, down, wash2, home, room, inner, span, mix, clamp, cfg: null, wake: () => { dirty = true; }, get lit() { return lit; } };

  let p = 0, lit = still ? 1 : 0, mx = 0, my = 0, px = 0, py = 0, tone = -1, ajar = 0, hover = false, tried = false, moved = false, trip = null, veil = 0, t0 = performance.now(), last = 0;
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; ren.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.6)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; };
  const target = () => clamp(-story.getBoundingClientRect().top / (story.offsetHeight - innerHeight));
  const colourLink = () => `#v-07-${['7016', '9016', '3004', '1015', '7016'][Math.max(0, tone)]}-9016-0-0-0-0-0-0`;
  const yOf = v => story.offsetTop + (story.offsetHeight - innerHeight) * v, hintAt = new T.Vector3();
  const show = (id, o) => { const e = $(id); e.style.opacity = o; e.style.pointerEvents = o > .6 ? 'auto' : 'none'; e.style.visibility = o < .01 ? 'hidden' : 'visible'; };

  let pose;
  const draw = (now, dt = 0) => {
    if (S.cfg) { S.cfg(now, dt); return; }
    const again = p > CUT;                      // second half: colours
    const k = at(again ? (portrait() ? P2 : L2) : portrait() ? P : L, p), start = trip ? 1 - span(trip.t, 0, .42) : 0;
    if (trip) for (let j = 1; j < 7; j++) k[j] = mix(k[j], trip.pose[j], start);
    pose = k;
    cam.position.set(k[1] + px * .16, k[2] - py * .08, k[3]);
    cam.lookAt(k[4], k[5], k[6]);
    // lights come on once at the start
    const a = span(lit, .05, .5), b = span(lit, .3, 1);
    down.intensity = 11 * a; wash2.intensity = 3.2 * a; strip.material.color.setRGB(4 * a + .05, 2.7 * a + .05, 1.5 * a + .05);
    // colour wipes
    const c = clamp((p - .66) / .3) * 4, i = Math.min(3, Math.floor(c)), f = span(c - i, .35, .95);
    leafM.map = maps[i]; U.mapB.value = maps[i + 1]; U.wipe.value = f;
    metal.color.copy(tones[i]).lerp(tones[i + 1], f); side.color.copy(metal.color);
    const n = f > .5 ? i + 1 : i;
    if (n !== tone) { tone = n; $('tn').textContent = FS[n][0]; $('tc').textContent = 'MA07, ' + FS[n][1]; $('tl').href = colourLink(); }
    // the door
    const o = again ? 0 : span(p, .145, .3), ang = mix(ajar * .09, 1.72, o);
    hall.visible = ang > .001;
    leaf.rotation.y = mLeaf.rotation.y = -ang;
    room.intensity = hall.visible ? 15 : 0;
    home.intensity = 48 * Math.max(again ? 0 : span(p, .14, .24), ajar * .5);
    air.material.opacity = .16 * (again ? 0 : span(p, .14, .28) * (1 - span(p, .31, .4)));
    leafM.emissiveIntensity = 1.15 * b * (1 - .85 * o);
    glassGlow.material.opacity = .16 * b * (again ? 1 : 1 - span(p, .13, .17));
    mGlow.visible = ang > .01; strip.visible = !portrait(); 
    crown.rotation.z = still ? 0 : Math.sin(now / 1900) * .012; crown.rotation.y = still ? 0 : Math.sin(now / 2700) * .03;
    const near = trip ? 1 - span(trip.t, 0, .16) : 0;
    show('hero', Math.max(1 - span(p, .02, .07), near * (trip ? trip.hero : 0)));
    show('tone', span(p, CUT + .02, CUT + .05));
    hintAt.set(0, .3, .1).project(cam);
    $('open').style.transform = `translate(-50%,-50%) translate(${(hintAt.x + 1) / 2 * stage.clientWidth}px,${(1 - hintAt.y) / 2 * stage.clientHeight}px)`;
    // The swipe hint leaves with the first scroll or touch of the door and does not come back.
    if (p > .025 || tried) moved = true;
    $('more').classList.toggle('on', !moved);
    show('open', trip ? 0 : (1 - span(p, .02, .06)) * b);
    show('in', span(p, .385, .42) * (1 - span(p, .52, .55)));
    $('wash').style.opacity = Math.max(veil, 1 - Math.abs(p - CUT) / .03, 0);
    $('shade').style.opacity = again ? 1 : Math.max(1 - span(p, .08, .16), start, span(p, .37, .42));
    ren.render(scene, cam);
  };
  const tick = now => {
    requestAnimationFrame(tick);
    if (S.cfg) { const d = Math.min(.1, (now - last) / 1000); last = now; if (!still) lit = clamp((now - t0) / 2600); draw(now, d); return; }
    const r = story.getBoundingClientRect();
    const h = document.querySelector('header'), gone = r.bottom < innerHeight * 1.02; h.style.opacity = gone ? 0 : 1; h.style.visibility = gone ? 'hidden' : 'visible';
    if (r.bottom < 0) return;
    const q = target(), raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
    const e = still ? 1 : 1 - Math.exp(-dt * 7);
    if (!still) lit = clamp((now - t0) / 2600);
    if (trip) {
      // Counted in drawn frames: a slow first frame must not skip the way in.
      const t = trip.t = clamp(trip.t + Math.min(.1, raw) / 6.2);
      p = mix(.13, HALL, span(t, .1, 1));   // the same way in as by scrolling, also with reduced motion: it was asked for by touch
      if (trip.t >= 1) { trip = null; veil = 0; }
    } else { p += (q - p) * e; if (Math.abs(q - p) < .0002) p = q; }
    // Until someone touches the door it opens a crack now and then: the invitation to go in.
    const idle = (now - t0) / 1000 - 3.4, peek = !still && !tried && p < .02 && idle > 0 && idle % 6.5 < 2.2;
    ajar += ((!trip && ((hover && p < .12) || peek) ? (peek && !hover ? 1.5 : 1) : 0) - ajar) * e * (peek ? .45 : .7);
    px += (mx - px) * e * .5; py += (my - py) * e * .5;
    if (!still || trip || dirty || p !== draw.p) { draw(now); draw.p = p; dirty = false; }
  };
  addEventListener('resize', resize); S.resize = resize;
  addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && !still) { mx = ev.clientX / innerWidth * 2 - 1; my = ev.clientY / innerHeight * 2 - 1; } });
  // Touching the door opens it in the colour it has now and leads inside.
  // The page waits at the end position; an own scroll takes over where the camera is.
  const ray = new T.Raycaster(), pt = new T.Vector2();
  const onDoor = ev => { const r = $('gl').getBoundingClientRect(); pt.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, cam); return (p < .36 || p > CUT + .02) && ray.intersectObjects([slab, bar, ...frame.children]).length > 0; };
  const enter = () => {
    if (p > CUT) { location.href = colourLink(); return; }   // in the colours the door leads to the configurator
    tried = true;
    if (trip || p > .36) return;
    trip = { t: 0, pose: pose.slice(), hero: +$('hero').style.opacity };
    scrollTo(0, yOf(HALL));
  };
  const stop = () => { if (trip) { trip = null; veil = 0; dirty = true; scrollTo(0, yOf(p)); } };
  $('open').onclick = enter;
  $('more').onclick = enter;
  $('open').onpointerenter = () => hover = true;
  $('open').onpointerleave = () => hover = false;
  stage.addEventListener('click', ev => { if (!ev.target.closest('a,button') && onDoor(ev)) enter(); });
  stage.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse') return; hover = !!ev.target.closest('#open') || (!ev.target.closest('a') && onDoor(ev)); stage.style.cursor = hover ? 'pointer' : ''; });
  stage.addEventListener('pointerleave', () => hover = false);
  for (const n of ['wheel', 'touchmove']) addEventListener(n, stop, { passive: true });
  addEventListener('keydown', ev => { if (/Arrow|Page|Home|End|Escape/.test(ev.key)) stop(); });
  document.querySelector('header').style.transition = 'opacity .3s, visibility .3s';
  resize(); hall.visible = true; room.intensity = 1; ren.compile(scene, cam); ren.render(scene, cam); requestAnimationFrame(tick);
}
