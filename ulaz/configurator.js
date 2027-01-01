// Configurator for MA01 to MA36. It borrows the entrance scene.
// Addresses: #konfigurator, #konfigurator-ma05, and #v-05-7016-9016-… for a shared door.
if (window.pinaScene) {
  const S = window.pinaScene, { T, cam, leafM, U, I, mix, span, clamp } = S, $ = id => document.getElementById(id);
  const FS = [
    ['9016', 'Bijela', 'FS 9016', '#eeece8'], ['9010', 'Topla bijela', 'FS 9010', '#ebe8de'], ['1015', 'Bež', 'FS 1015', '#dcc9aa'], ['90147', 'Srebrna', '90147', '#898b8d'],
    ['7039', 'Kamen siva', 'FS 7039', '#69635e'], ['2900', 'Grafit', 'FS 2900', '#4b4947'], ['80077', 'Plavosiva', '80077', '#4c5559'], ['7016', 'Antracit', 'FS 7016', '#393f44'],
    ['3004', 'Tamnocrvena', 'FS 3004', '#650504'], ['8019', 'Smeđa', 'FS 8019', '#392509'], ['2100', 'Tamni metalik', 'FS 2100', '#2f2e31'], ['9005', 'Crna', 'FS 9005', '#111111']];
  // Catalogue colours of MA14 to MA36, as approximate screen values. The first one is the photograph.
  const RAL = [['9016', 'Prometno bijela', '#f1f0ea'], ['9006', 'Bijeli aluminij', '#a1a1a0'], ['9007', 'Sivi aluminij', '#878581'], ['7040', 'Prozorski siva', '#9da3a6'], ['7037', 'Prašnjavo siva', '#7a7b7a'], ['7016', 'Antracit siva', '#383e42'], ['9005', 'Duboko crna', '#0e0e10'],
    ['8003', 'Glineno smeđa', '#7e4b26'], ['8011', 'Orahovo smeđa', '#5a3a29'], ['8014', 'Sepija smeđa', '#4a3526'], ['8017', 'Čokoladno smeđa', '#442f29'], ['3004', 'Purpurnocrvena', '#6b1c23'], ['6005', 'Mahovinasto zelena', '#0f4336']].map(([c, n, h]) => [c, n, 'RAL ' + c, h]);
  const GLASS = ['Prozirno', 'Satensko', 'Pjeskareno', 'Satensko s motivom'], SIDE = ['Bez', 'Lijevo', 'Desno', 'Oba'], GRIP = ['Okrugli rukohvat', 'Pravokutni rukohvat'], LOCK = ['Ključ', 'Čitač otiska prsta'];
  const MODELS = {
    '01': {"c": "80077", "bar": null, "glass": null},
    '02': {"c": "80077", "bar": [0.1081, 0.3224, 0.6783], "glass": null},
    '03': {"c": "7016", "bar": [0.1081, 0.1441, 0.8566], "glass": null},
    '04': {"c": "2100", "bar": null, "glass": null},
    '05': {"c": "2100", "bar": [0.1081, 0.2748, 0.7259], "glass": [0.5, 0.5]},
    '06': {"c": "8019", "bar": [0.1081, 0.1441, 0.8566], "glass": [0.678, 0.5]},
    '07': {"c": "9005", "bar": [0.1081, 0.1441, 0.8566], "glass": [0.408, 0.501]},
    '08': {"c": "1015", "bar": [0.1081, 0.1441, 0.8566], "glass": [0.31, 0.5]},
    '09': {"c": "3004", "bar": [0.1082, 0.1437, 0.857], "glass": [0.499, 0.5]},
    '10': {"c": "7016", "bar": [0.1082, 0.2746, 0.726], "glass": [0.499, 0.52]},
    '11': {"c": "90147", "bar": [0.1082, 0.1795, 0.8212], "glass": [0.362, 0.5]},
    '12': {"c": "9016", "frame": "#d2d0cc", "bar": [0.1082, 0.2247, 0.7733], "glass": null},
    '13': {"c": "9016", "bar": null, "glass": [0.499, 0.5]},
    // From here on there is one catalogue photograph per model; the colours are computed from it.
    '14': {"c": "0", "hex": "#2a2a2e", "bar": null, "grip": 0, "glass": null},
    '15': {"c": "0", "hex": "#3a4146", "bar": null, "grip": 0, "glass": null},
    '16': {"c": "0", "hex": "#3a4246", "bar": null, "grip": 0, "glass": null},
    '17': {"c": "0", "hex": "#656567", "bar": [0.1307, 0.1307, 0.8739], "grip": 1, "glass": null},
    '18': {"c": "0", "hex": "#3a4146", "bar": [0.148, 0.3162, 0.7065], "grip": 0, "glass": null},
    '19': {"c": "0", "hex": "#3a4146", "bar": [0.148, 0.3162, 0.7065], "grip": 0, "glass": null},
    '20': {"c": "0", "hex": "#343436", "bar": [0.1337, 0.2082, 0.7872], "grip": 0, "glass": [0.5, 0.501]},
    '21': {"c": "0", "hex": "#343436", "bar": [0.1337, 0.2082, 0.7872], "grip": 0, "glass": [0.503, 0.501]},
    '22': {"c": "0", "hex": "#343436", "bar": [0.1337, 0.2082, 0.7872], "grip": 0, "glass": [0.498, 0.501]},
    '23': {"c": "0", "hex": "#79838b", "bar": [0.1322, 0.1231, 0.8723], "grip": 0, "glass": [0.371, 0.498]},
    '24': {"c": "0", "hex": "#58212f", "bar": [0.1337, 0.1003, 0.8845], "grip": 0, "glass": [0.67, 0.489]},
    '25': {"c": "0", "hex": "#3a4246", "bar": [0.1495, 0.1407, 0.879], "grip": 0, "glass": [0.668, 0.496]},
    '26': {"c": "0", "hex": "#3a4246", "bar": [0.1495, 0.1407, 0.879], "grip": 0, "glass": [0.502, 0.497]},
    '27': {"c": "0", "hex": "#717b83", "bar": [0.1322, 0.0897, 0.8815], "grip": 1, "glass": [0.494, 0.486]},
    '28': {"c": "0", "hex": "#3a4246", "bar": [0.1495, 0.1407, 0.879], "grip": 0, "glass": [0.346, 0.496]},
    '29': {"c": "0", "hex": "#3d2a22", "bar": [0.1307, 0.1337, 0.8754], "grip": 1, "glass": [0.502, 0.501]},
    '30': {"c": "0", "hex": "#9a999e", "bar": [0.1322, 0.2006, 0.7796], "grip": 1, "glass": [0.498, 0.5]},
    '31': {"c": "0", "hex": "#4b5258", "bar": [0.1337, 0.2082, 0.7872], "grip": 0, "glass": [0.351, 0.5]},
    '32': {"c": "0", "hex": "#bfbec4", "bar": [0.1322, 0.1915, 0.7705], "grip": 0, "glass": [0.5, 0.482]},
    '33': {"c": "0", "hex": "#313134", "bar": [0.1337, 0.0091, 0.9909], "grip": 0, "glass": [0.5, 0.501]},
    '34': {"c": "0", "hex": "#828286", "bar": [0.1322, 0.0091, 0.9909], "grip": 1, "glass": [0.5, 0.47]},
    '35': {"c": "0", "hex": "#858489", "bar": [0.1322, 0.0091, 0.9909], "grip": 1, "glass": [0.5, 0.499]},
    '36': {"c": "0", "hex": "#959597", "bar": [0.1322, 0.1307, 0.8723], "grip": 1, "glass": [0.614, 0.501]}
  };
  const modelDescription = model => pinaCatalogue.designs?.['ma' + model] || '';
  const PAGE = location.origin + location.pathname;
  const TABS = ['Model', 'Boja', 'Staklo', 'Oprema', 'Upit'];
  const C = { model: '07', tab: 0, gripOwn: false, own: false, inside: false, out: '7016', inn: '9016', frame: '', frameIn: '', part: 0, glass: 0, side: 0, top: false, grip: 0, lock: 0, day: false };
  const late = m => +m > 13;
  // Colours to choose from, outside or inside; MA14 has a printed glass face and stays as it is.
  const palette = (m, inn) => !late(m) ? FS : inn ? RAL : [['0', 'Kao na slici', 'iz kataloga', MODELS[m].hex], ...(m === '14' ? [] : RAL)];
  const col = (c, inn) => palette(C.model, inn).find(f => f[0] === c);

  // Side lights and fanlight: profile plus frosted pane.
  const extra = new T.Group(), extraM = new T.Group(); S.scene.add(extra); S.mirror.add(extraM);
  const soft = S.canvas(64, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#c99a68'); q.addColorStop(.45, '#fff0d2'); q.addColorStop(1, '#b07c4c'); g.fillStyle = q; g.fillRect(0, 0, a, b); });
  soft.colorSpace = T.SRGBColorSpace;
  const pane = new T.MeshStandardMaterial({ color: 0x9fb3bf, roughness: .35, emissive: 0xffa254, emissiveMap: soft, emissiveIntensity: 0, envMapIntensity: .6 });
  const build = () => {
    for (const g of [extra, extraM]) { g.children.forEach(o => o.geometry.dispose()); g.clear(); }
    const l = C.open && (C.side === 1 || C.side === 3) ? 1 : 0, r = C.open && C.side > 1 ? 1 : 0, t = C.open && C.top ? 1 : 0;
    const { DW, DH, FR, SW } = S, X = DW / 2 + FR, Y = DH + FR, F = FR * .75, D = .12;
    const bar = (w, h, x, y) => S.twoSided(S.box(w, h, D, x, y, .02, S.metal, extra)), glass = (w, h, x, y) => S.box(w, h, .03, x, y, .02, pane, extra);
    for (const [on, d] of [[l, -1], [r, 1]]) if (on) { bar(F, Y, d * (X + SW - F / 2), Y / 2); bar(SW - F, F, d * (X + (SW - F) / 2), Y - F / 2); bar(SW - F, F, d * (X + (SW - F) / 2), F / 2); glass(SW - F, Y - 2 * F, d * (X + (SW - F) / 2), Y / 2); }
    if (t) { const x0 = -X - l * SW, x1 = X + r * SW, w = x1 - x0, m = (x0 + x1) / 2; bar(w, F, m, Y + SW - F / 2); bar(F, SW - F, x0 + F / 2, Y + (SW - F) / 2); bar(F, SW - F, x1 - F / 2, Y + (SW - F) / 2); glass(w - 2 * F, SW - F, m, Y + (SW - F) / 2); }
    extra.children.forEach(o => { const c = o.clone(); c.castShadow = c.receiveShadow = false; extraM.add(c); });
    S.wall.geometry.dispose(); S.wall.geometry = new T.ExtrudeGeometry(S.wallShape(l, r, t), { depth: .3, bevelEnabled: false });
    S.mWall.geometry.dispose(); S.mWall.geometry = new T.ShapeGeometry(S.wallShape(l, r, t));
    S.moon.shadow.needsUpdate = true;
    return [l, r, t];
  };

  // Every model is one sheet with twelve colours (m05.webp) and one with
  // the inside, its paint mask and the glass mask (n05.webp), loaded when first chosen.
  const W = 560, H = 1228, sets = {};
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'ulaz/img/' + src; });
  const cut = (i, x, y, srgb) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(i, x * W, y * H, W, H, 0, 0, W, H); const t = new T.CanvasTexture(c); t.anisotropy = S.ren.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const load = m => sets[m] ||= Promise.all([img(`m${m}.webp`), img(`n${m}.webp`)]).then(([o, n]) => {
    const seen = {};
    if (late(m)) {   // photograph, shading of the lacquer, lacquer mask, glass mask
      const px = x => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(o, x * W, 0, W, H, 0, 0, W, H); return g.getImageData(0, 0, W, H); };
      const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, out = new Uint8Array(4096).map((_, i) => 255 * (i / 4095 <= .0031308 ? i / 4095 * 12.92 : 1.055 * (i / 4095) ** (1 / 2.4) - .055) + .5);
      let part;
      const coat = c => {
        const [photo, shade, mask] = part ||= [px(0), px(1), px(2)], hex = parseInt(palette(m).find(f => f[0] === c)[3].slice(1), 16), rgb = [hex >> 16, hex >> 8 & 255, hex & 255].map(v => lin(v / 255)), grey = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
        const a = photo.data, s = shade.data, k = mask.data, d = new ImageData(W, H), b = d.data, tab = rgb.map(v => mix(v, grey, .14) /* the light in the scene strengthens colours */).map(v => new Uint8Array(256).map((_, i) => out[Math.min(4095, v * i / 127.5 * 4095 | 0)]));
        for (let i = 0; i < b.length; i += 4) { const q = k[i] / 255; for (let j = 0; j < 3; j++) b[i + j] = a[i + j] * (1 - q) + tab[j][s[i]] * q; b[i + 3] = 255; }
        const t = cut(o, 0, 0, true); t.image.getContext('2d').putImageData(d, 0, 0); return t;
      };
      return { id: m, out: c => seen[c] ||= c === '0' ? cut(o, 0, 0, true) : coat(c), inner: cut(n, 0, 0, true), coat: cut(n, 1, 0), glass: cut(n, 2, 0) };
    }
    return { id: m, out: c => seen[c] ||= (i => cut(o, i % 4, i >> 2, true))(FS.findIndex(f => f[0] === c)), inner: cut(n, 0, 0, true), coat: cut(n, 1, 0), glass: cut(n, 2, 0) };
  }).catch(e => { delete sets[m]; throw e; });
  let cur = null, from = null, to = null, wipe = 1;
  let modelRequest = 0, modelPickerOpen = false;
  const previewStatus = text => {
    const status = $('preview-status');
    status.hidden = !text;
    status.textContent = text;
    $('sh').disabled = !!text;
  };
  const go = tex => { from = to || tex; to = tex; wipe = S.still ? 1 : 0; };
  const paint = c => { C.out = c; C.own = true; if (cur?.id === C.model) go(cur.out(c)); };
  const fitModel = set => {            // everything that differs between models apart from the colour photo
    const d = MODELS[set.id]; cur = set;
    leafM.emissiveMap = set.glass; S.inner.map = set.inner; I.coat.value = set.coat;
    for (const L of [S.leaf, S.mLeaf]) { const [, bar, p1, p2] = L.children; for (const o of [bar, p1, p2]) o.visible = !!d.bar; if (!d.bar) continue;
      const x = -S.DW + d.bar[0], y0 = d.bar[1] * S.DH, y1 = d.bar[2] * S.DH; bar.position.set(x, (y0 + y1) / 2, .115); bar.scale.y = (y1 - y0) / 1.5; p1.position.set(x, y0 + .14, .075); p2.position.set(x, y1 - .14, .075); }
    S.moon.shadow.needsUpdate = true;
    if (d.glass) S.glassGlow.position.set(d.glass[0] - .5, d.glass[1] * S.DH, .3);
  };
  const choose = async (m, colour) => {
    const request = ++modelRequest;
    previewStatus(`Učitavanje prikaza MA${m}…`);
    C.model = m; if (colour) C.out = colour; else if (!C.own) C.out = MODELS[m].c;
    if (!col(C.out)) { C.out = MODELS[m].c; C.own = false; }      // the two ranges have different colours
    if (!col(C.inn, true)) C.inn = '9016';
    for (const f of ['frame', 'frameIn']) if (C[f] && !col(C[f], true)) C[f] = '';
    if (!C.gripOwn) C.grip = MODELS[m].grip || 0;
    draw(true);
    $('gl').style.opacity = '0';
    try {
      const set = await load(m);
      if (request !== modelRequest) return;
      fitModel(set);
      go(set.out(C.out));
      from = to;
      wipe = 1;
      $('gl').style.opacity = '1';
      previewStatus('');
    } catch {
      if (request === modelRequest) previewStatus(`Prikaz MA${m} nije učitan. Ponovno odaberite model.`);
    }
  };
  const brushed = S.steel.clone(); brushed.roughness = .5; brushed.metalness = .55; brushed.color.set(0xd3d6da);
  const round = S.bar.geometry, flat = new T.BoxGeometry(.03, 1.5, .03);
  // Fingerprint reader: a small glass plate above the key cylinder, on the free strip beside the handle.
  const reader = new T.Group(); reader.visible = false; S.leaf.add(reader);
  {
    const plate = (w, h, q) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return s; };
    const solid = (w, h, q, d, m, z) => { const o = new T.Mesh(new T.ExtrudeGeometry(plate(w, h, q), { depth: d, bevelEnabled: false, curveSegments: 8 }), m); o.position.z = z; reader.add(o); };
    solid(.046, .082, .009, .008, brushed, 0); solid(.0425, .0785, .0075, .0015, new T.MeshStandardMaterial({ color: 0x08090b, roughness: .16, metalness: .3, envMapIntensity: 1.2 }), .008);
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 480; g.lineCap = 'round'; g.strokeStyle = '#a9d8ff'; g.lineWidth = 9;
    const arc = (r, a, b, y = 250) => { g.beginPath(); g.ellipse(128, y, r, r * 1.22, 0, a * Math.PI, b * Math.PI); g.stroke(); };
    arc(18, .92, 2.3); arc(38, .72, 1.62); arc(38, 1.78, 2.22); arc(58, .86, 2.28); arc(78, .78, 1.3); arc(78, 1.42, 2.16); arc(98, 1.02, 1.94);
    g.fillStyle = '#5dffa0'; g.beginPath(); g.arc(128, 58, 9, 0, 7); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const o = new T.Mesh(new T.PlaneGeometry(.0416, .078), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); o.position.z = .0099; reader.add(o);
  }
  let turning = false;           // the frame is still changing colour
  let near = 0, nearFor = 0;     // the camera steps up to the reader for a moment when it is chosen
  const inside = new T.Color(), base = new T.Color('#e4e2dd');

  let square = false, fit = [0, 0, 0], day = 0, k = 0, yaw = 0, yawT = 0, tint = new T.Color(1, 1, 1);
  const TAN = Math.tan(17.5 * Math.PI / 180), v = new T.Vector3(), w = new T.Vector3();
  const size = [1.17, 2.28, 0];
  const pose = (inside, out) => {
    const h = square ? 1e4 : S.stage.clientHeight, need = Math.max(size[1] * (inside ? 1.08 : 1.12) / 2 / TAN * h / (h - 66), size[0] * 1.3 / 2 / (TAN * cam.aspect)), d = inside ? Math.min(4.35, need) : need;
    const a = yaw + (inside ? .06 : -.14), y = size[1] / 2 + 60 / h * TAN * need, s = inside ? -1 : 1;
    out.x = clamp(size[2] + s * Math.sin(a) * d, inside ? -1.95 : -6, inside ? 2.35 : 6); out.y = y + .16; out.z = Math.max(-4.95, s * Math.cos(a) * d);
    const dx = size[2] - out.x, dz = -out.z;
    out.turn = Math.atan2(-dx, -dz); if (inside && out.turn < 0) out.turn += Math.PI * 2;
    out.pitch = Math.atan2(y - out.y, Math.hypot(dx, dz)); out.need = need / d; return out;
  };
  const A = {}, B = {};
  const frame = (now, dt) => {
    const e = S.still ? 1 : 1 - Math.exp(-dt * 6);
    const goal = C.inside ? 1 : 0;
    if (S.still) k = goal; else k = clamp(k + Math.sign(goal - k) * Math.min(dt / 4.6, Math.abs(goal - k)));
    day = S.still ? +C.day : mix(day, +C.day, e * .6); yaw = mix(yaw, yawT, e);
    size[0] = mix(size[0], 1.17 + (fit[0] + fit[1]) * S.SW, e); size[1] = mix(size[1], 2.28 + fit[2] * S.SW, e); size[2] = mix(size[2], (fit[1] - fit[0]) * S.SW / 2, e);
    // walk through the door and turn round
    pose(false, A); pose(true, B);
    const s1 = span(k, .1, .56), s2 = span(k, .52, .95), turn = span(k, .5, .93);
    cam.position.set(mix(mix(A.x, 0, s1), B.x, s2), mix(A.y, B.y, k), mix(mix(A.z, -2.1, s1), B.z, s2));
    cam.rotation.set(mix(mix(A.pitch, 0, s1), B.pitch, turn), mix(mix(A.turn, 0, s1), B.turn, turn), 0, 'YXZ');
    const fov = 2 * Math.atan(TAN * mix(1, B.need, span(k, .6, 1))) * 180 / Math.PI;
    if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const close = nearFor > 0 && !C.inside && k === 0 && !home.on; if (close) nearFor -= Math.min(dt, .05);
    near = clamp(near + (close ? 1 : -1) * Math.min(dt, .05) / .9, 0, 1);
    if (near > 0 && !square) {
      const q = near * near * (3 - 2 * near), x = S.leaf.position.x + reader.position.x;
      cam.position.lerp(v.set(x + .2, reader.position.y + .03, .86), q); cam.rotation.set(mix(cam.rotation.x, -.03, q), mix(cam.rotation.y, .2, q), 0, 'YXZ');
    }
    const open = span(k, .0, .32) * (1 - span(k, .64, .94));
    S.leaf.rotation.y = S.mLeaf.rotation.y = -1.72 * open;
    S.hall.visible = k > 0; S.mGlow.visible = open > .01;
    // colours
    if (!cur) return;
    wipe = Math.min(1, wipe + dt / .9);
    leafM.map = from; U.mapB.value = to; U.wipe.value = span(wipe, 0, 1); U.kind.value = C.glass;
    inside.set(col(C.inn, true)[3]); inside.r /= base.r; inside.g /= base.g; inside.b /= base.b; tint.lerp(inside, e); I.paint.value.copy(tint);
// The frame follows the leaf (outside colour outside, inside colour inside) unless it has a colour of its own. MA12 keeps white, like its left half.
    if (cur.id === C.model) {
      const tone = (m, c, soft) => { v2.set(c); if (soft) { const y = v2.r * .2126 + v2.g * .7152 + v2.b * .0722; v2.lerp(grey.setRGB(y, y, y), .14); } m.color.lerp(v2, e); };
const own = C.frame && col(C.frame, true)[3], ownIn = C.frameIn && col(C.frameIn, true)[3], door = C.model === '12' ? MODELS['12'].frame : col(C.out)[3];
      tone(S.metal, own || door, late(C.model)); turning = Math.abs(v2.r - S.metal.color.r) + Math.abs(v2.g - S.metal.color.g) + Math.abs(v2.b - S.metal.color.b) > .004;
      tone(S.side, door, late(C.model)); tone(S.metalIn, ownIn || col(C.inn, true)[3], ownIn && late(C.model));
    }
    reader.visible = !!C.lock; reader.position.set(-S.DW + (late(cur.id) ? .046 : .036), 1.21, .0425);
    S.bar.geometry = C.grip ? flat : round; S.bar.material = C.grip ? brushed : S.steel;
    // evening to day
    const n = 1 - day, on = span(S.lit, .1, .8) * n;
    U.night.value = n; S.down.intensity = 11 * on; S.wash2.intensity = 3.2 * on; cam.updateMatrixWorld();
    // The light strip under the canopy shows only when it is in the picture as a whole, not cut off at the edge.
    S.strip.visible = day < .9 && [-1.7, 1.7].every(x => { v.set(x, 2.95, .3).project(cam); return v.y < .97; }); S.strip.material.color.setRGB(4 * on + .3, 2.7 * on + .3, 1.5 * on + .3);
    S.sky.color.setHex(0x5f7da8).lerp(v2.setHex(0xdfeaf5), day); S.sky.groundColor.setHex(0x1a1a20).lerp(v2.setHex(0x9b9184), day); S.sky.intensity = mix(.75, 1.7, day * (1 - span(k, .45, .6)));
    S.moon.color.setHex(0x7d9cc9).lerp(v2.setHex(0xfff0d8), day); S.moon.intensity = mix(.55, 2.7, day);
    leafM.emissiveIntensity = 1.15 * on * (1 - .85 * open); pane.emissiveIntensity = .6 * on * (1 - span(k, .5, .6)); S.glassGlow.material.opacity = (MODELS[cur.id].glass ? .16 : 0) * on * (1 - span(k, 0, .06)); S.air.material.opacity = 0;
    S.room.intensity = k > 0 ? 15 : 0; const ins = span(k, .5, .9); S.home.intensity = mix(48 * open * mix(1, .4, day), 11, ins); S.home.angle = mix(.62, 1.05, ins); S.home.penumbra = mix(.35, 1, ins); S.home.color.setHex(0xffb066).lerp(v2.setHex(0xffeedd), ins); pane.color.setHex(0x54463a).lerp(v2.setHex(0x9fb3bf), Math.max(day, ins)); for (const o of S.lamps) o.visible = k < .72;   // out of sight by then, and in the way of the view back
    S.crown.rotation.z = S.still ? 0 : Math.sin(now / 1900) * .012;
    if (home.on) { home.draw(dt, { box: [-(1.17 / 2) - fit[0] * S.SW, 1.17 / 2 + fit[1] * S.SW, 2.278 + fit[2] * S.SW], busy: turning || wipe < 1 || Math.abs(day - +C.day) > .004 || S.lit < 1, sig: code() + (cur && cur.id), square }); return; }
    S.ren.render(S.scene, cam);
  };
  // The door in a photo of the customer's own house (house.js).
  const home = window.pinaHouse(S, {
    ready: ({ evening, wide }) => { C.day = !evening; if (wide && !C.side) { C.side = 3; fit = build(); } draw(true); },
    changed: () => { draw(true); }
  });
  const v2 = new T.Color(), grey = new T.Color();

  // Panel
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ops = (key, list, four) => `<div class="op${four ? ' four' : ''}">${list.map((t, i) => `<button type="button" data-k="${key}" data-v="${i}" aria-pressed="${+C[key] === i}">${t}</button>`).join('')}</div>`;
  const has = q => !!MODELS[C.model][q];
  const leafText = model => {
    const leaf = pinaCatalogue.models['ma' + model]?.leaf;
    if (leaf === 'concealed') return 'Obostrano skriveno krilo.';
    if (leaf === 'standard') return 'Standardno krilo.';
    return 'Izvedba krila na upit.';
  };
  const frameText = f => f ? col(f, true)[1] + ', ' + col(f, true)[2] : 'kao vrata';
  const summary = () => [`Model MA${C.model}`, `Izvana: ${col(C.out)[1]}, ${col(C.out)[2]}`, `Iznutra: ${col(C.inn, true)[1]}, ${col(C.inn, true)[2]}`, ...(C.frame || C.frameIn ? [`Okvir izvana: ${frameText(C.frame)}`, `Okvir iznutra: ${frameText(C.frameIn)}`] : ['Okvir: kao vrata']), ...(has('glass') ? [`Staklo: ${GLASS[C.glass].toLowerCase()}`] : []), `Bočno staklo: ${SIDE[C.side].toLowerCase()}`, `Nadsvjetlo: ${C.top ? 'da' : 'ne'}`, ...(has('bar') ? [GRIP[C.grip]] : []), `Otključavanje: ${LOCK[C.lock].toLowerCase()}`];
  const field = {};
  const draw = (keep) => {
    const p = $('pane'), y = p.scrollTop, x = p.querySelector('.md')?.scrollLeft;
    if (!$('tabs').children.length) {
      $('tabs').innerHTML = TABS.map((t, i) => `<button id="cfg-tab-${i}" role="tab" aria-controls="pane" data-t="${i}">${t}</button>`).join('');
    }
    for (const [i, tab] of [...$('tabs').children].entries()) {
      tab.setAttribute('aria-selected', String(i === C.tab));
      tab.tabIndex = i === C.tab ? 0 : -1;
    }
    p.setAttribute('aria-labelledby', `cfg-tab-${C.tab}`);
    p.tabIndex = 0;
    if (C.tab === 0) p.innerHTML = `<div class="model-current"><div><strong>MA${C.model}</strong><p>${modelDescription(C.model)}</p></div><button type="button" data-model-picker aria-controls="model-picker" aria-expanded="${modelPickerOpen}">${modelPickerOpen ? 'Zatvorite izbor' : 'Promijenite model'}</button></div><div class="md" id="model-picker"${modelPickerOpen ? '' : ' hidden'}>${Object.keys(MODELS).sort((a, b) => a - b).map((m, i) => `<button type="button" data-m="${m}" aria-pressed="${m === C.model}"><i${i > 12 ? ' class="l"' : ''} style="background-position:${i > 12 ? (i - 13) / 22 * 100 : i / 12 * 100}% 0"></i><b>MA${m}</b>${modelDescription(m)}</button>`).join('')}</div>`;
    if (C.tab === 1) { const like = MODELS[C.model].frame && !C.inside ? MODELS[C.model].frame : col(C.inside ? C.inn : C.out, C.inside)[3], cur = C.part ? C[C.inside ? 'frameIn' : 'frame'] : C.inside ? C.inn : C.out; p.innerHTML = `<div class="op part"><button type="button" data-p="0" aria-pressed="${!C.part}">Vrata</button><button type="button" data-p="1" aria-pressed="${!!C.part}">Okvir</button></div><h3>${C.part ? C.inside ? 'Boja okvira iznutra' : 'Boja okvira izvana' : C.inside ? 'Boja iznutra' : 'Boja izvana'}</h3><div class="sw">${(C.part ? [['', 'Kao vrata', 'ista boja', like], ...palette(C.model, true)] : palette(C.model, C.inside)).map(f => `<button type="button" data-c="${f[0]}" aria-pressed="${f[0] === cur}"><i style="background:${f[3]}"></i>${f[1]}<br><small>${f[2]}</small></button>`).join('')}</div>${C.part ? '<p>Okvir može iznutra biti druge boje nego izvana. Stranu mijenjate gumbima Izvana i Iznutra iznad vrata.</p>' : ''}${C.model === '12' && !C.inside && !C.part ? '<p>Kod modela MA12 boju mijenja desna strana.</p>' : ''}${C.model === '14' && !C.inside && !C.part ? '<p>MA14 ima staklenu oblogu s motivom, zato je ovdje samo jedan izgled.</p>' : late(C.model) ? `<p>Boje su izračunate i približne. Konačnu boju odaberite prema uzorku.${C.inside ? ' Unutarnja strana prikazana je shematski.' : ''}</p><p>Vulkanski pepeo, Metalik siva i Lijevano željezo na upit.</p>` : ''}`; }
    if (C.tab === 2) p.innerHTML = `<h3>Bočno staklo</h3>${ops('side', SIDE, 1)}<h3>Nadsvjetlo</h3>${ops('top', ['Bez', 'S nadsvjetlom'])}${has('glass') ? `<h3>Staklo u vratima</h3>${ops('glass', GLASS)}<p>Prikaz stakla je shematski.</p>` : ''}`;
    if (C.tab === 3) p.innerHTML = `${has('bar') ? `<h3>Vanjski rukohvat</h3>${ops('grip', GRIP)}` : ''}<h3>Otključavanje</h3>${ops('lock', LOCK)}${C.lock ? '<p>Čitač se ugrađuje u krilo. Prikaz je shematski.</p>' : ''}<p>${leafText(C.model)}</p>`;
    if (C.tab === 4) p.innerHTML = `<form id="inq"><label for="q-w">Širina u cm<input id="q-w" inputmode="numeric" maxlength="6" placeholder="ako znate"></label><label for="q-h">Visina u cm<input id="q-h" inputmode="numeric" maxlength="6" placeholder="ako znate"></label><p class="w" style="margin:0">Približne mjere su dovoljne. Ime i poruku upisujete u sljedećem koraku.</p></form><h3>Vaš odabir</h3><p>${summary().map(esc).join('<br>')}</p>`;
    for (const i of p.querySelectorAll('input')) i.value = field[i.id] || '';
    const now = col(C.inside ? C.inn : C.out, C.inside);
    $('gl').setAttribute('aria-label', `Vrata MA${C.model}, ${C.inside ? 'iznutra' : 'izvana'}, ${now[1]} ${now[2]}`);
    $('sum').innerHTML = `<b>MA${C.model}</b><br>${now[1]}, ${now[2]}${C[C.inside ? 'frameIn' : 'frame'] ? `<br>Okvir: ${col(C[C.inside ? 'frameIn' : 'frame'], true)[1]}` : ''}`;
    $('nx').textContent = C.tab < 4 ? 'Dalje: ' + TABS[C.tab + 1] : 'Nastavite na upit';
    $('hb').setAttribute('aria-pressed', home.on); $('vo').setAttribute('aria-pressed', !C.inside && !home.on); $('vi').setAttribute('aria-pressed', C.inside); $('dn').textContent = C.day ? 'Večer' : 'Dan'; $('dn').setAttribute('aria-label', C.day ? 'Prikaži navečer' : 'Prikaži po danu'); $('dn').removeAttribute('aria-pressed');
    p.scrollTop = keep ? y : 0;
    const md = p.querySelector('.md'); if (md && !md.hidden) { if (keep && x > 0) md.scrollLeft = x; else { const b = md.querySelector('[aria-pressed=true]'); md.scrollLeft = b.offsetLeft - md.offsetLeft - md.clientWidth / 2 + b.offsetWidth / 2; } }
  };
  const view = inside => { if (home.on) { home.close(); if (C.inside === inside) { draw(true); return; } } if (C.inside === inside) return; C.inside = inside; yawT = 0; draw(true); };
  $('vo').onclick = () => view(false); $('vi').onclick = () => view(true);
  $('hb').onclick = () => { if (home.on) home.close(); else { C.inside = false; k = 0; yaw = yawT = 0; home.open(); } draw(true); };
  $('dn').onclick = () => { C.day = !C.day; draw(true); };
  const showTab = i => {
    nearFor = 0;
    C.tab = i;
    draw();
    $('tabs').children[i].focus({ preventScroll: true });
  };
  $('tabs').onclick = e => {
    const tab = e.target.closest('[data-t]');
    if (tab) showTab(+tab.dataset.t);
  };
  $('tabs').onkeydown = e => {
    const i = { ArrowLeft: (C.tab + TABS.length - 1) % TABS.length,
      ArrowRight: (C.tab + 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
    if (i === undefined) return;
    e.preventDefault();
    showTab(i);
  };
  $('panel-size').onclick = () => {
    const expanded = document.body.classList.toggle('more-options');
    $('panel-size').setAttribute('aria-expanded', expanded);
    $('panel-size').textContent = expanded ? 'Veći prikaz' : 'Više opcija';
    S.resize();
  };
  $('pane').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (!b.dataset.k) nearFor = 0;
    if (b.hasAttribute('data-model-picker')) {
      modelPickerOpen = !modelPickerOpen;
      draw();
      $('pane').querySelector('[data-model-picker]').focus({ preventScroll: true });
      return;
    }
    if (b.dataset.m) {
      modelPickerOpen = false;
      if (C.inside) view(false);
      choose(b.dataset.m);
      $('pane').querySelector('[data-model-picker]').focus({ preventScroll: true });
      return;
    }
    if (b.dataset.p) { C.part = +b.dataset.p; draw(); $('pane').querySelector(`[data-p="${C.part}"]`).focus({ preventScroll: true }); return; }
    if (b.dataset.c !== undefined) { if (C.part) C[C.inside ? 'frameIn' : 'frame'] = b.dataset.c; else if (C.inside) C.inn = b.dataset.c; else paint(b.dataset.c); }
    if (b.dataset.k) { const q = b.dataset.k; C[q] = q === 'top' ? !!+b.dataset.v : +b.dataset.v; if (q === 'grip') C.gripOwn = true; if (q === 'side' || q === 'top') fit = build(); if (q !== 'glass' && C.inside) view(false); nearFor = q === 'lock' && C.lock ? 3.4 : 0; }
    draw(true);
    const sel = b.dataset.c !== undefined ? `[data-c="${b.dataset.c}"]` : `[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`; $('pane').querySelector(sel)?.focus({ preventScroll: true });
  };
  $('pane').addEventListener('input', e => { field[e.target.id] = e.target.value; });
  // Hand the door over to the contact form: within this tab by storage, with the picture; otherwise as text in the address.
  const send = () => {
    const mm = ['q-w', 'q-h'].map(k => (field[k] || '').trim()), link = PAGE + '#' + code();
    const text = [...summary(), ...(mm[0] || mm[1] ? [`Približne mjere: širina ${mm[0] || '?'} cm, visina ${mm[1] || '?'} cm`] : []), `Prikaz: ${link}`].join('\n');
    let hash = new URLSearchParams({ konfiguracija: text });
    try {
      const token = crypto.randomUUID(), image = cur ? picture().toDataURL('image/jpeg', .85).split(',')[1] : '';
      sessionStorage.setItem(new URL('.', location.href).pathname + 'pina-door-configuration-draft', JSON.stringify({ token, summary: text, picture: true, photos: image ? { outside: image } : {} }));
      hash = new URLSearchParams({ upit: token });
    } catch { /* the text in the address is enough */ }
    history.replaceState(null, '', '#' + code());   // the way back leads to this door
    location.href = 'kontakt/#' + hash;
  };
  $('pane').addEventListener('submit', e => { e.preventDefault(); send(); });
  $('nx').onclick = () => { nearFor = 0; if (C.tab < 4) showTab(C.tab + 1); else send(); };

  // Drag to look at the door from the side.
  let grab = null, moved = 0; const gl = $('gl');
  gl.addEventListener('pointerdown', e => { if (S.cfg) { nearFor = 0; grab = e.clientX; moved = 0; gl.setPointerCapture(e.pointerId); } });
  gl.addEventListener('pointermove', e => { if (grab !== null) { moved += Math.abs(e.clientX - grab); yawT = clamp(yawT - (e.clientX - grab) * .005, C.inside ? -.4 : -.75, C.inside ? .4 : .75); grab = e.clientX; } });
  // A tap without dragging walks through the door, as on the opening page.
  gl.addEventListener('pointerup', () => { if (grab !== null && moved < 8 && !home.on) view(!C.inside); grab = null; });
  gl.addEventListener('pointercancel', () => grab = null);

  // A door as text: model, colours, then one digit per option.
  const code = () => ['v', C.model, C.out, C.inn, C.glass, C.side, +C.top, C.grip, C.lock, +C.day, ...(C.frame || C.frameIn ? [C.frame || 0, C.frameIn || 0] : [])].join('-');   // 0: like the door
  const read = h => {
    const q = /^#v-(\d\d)-(\d+)-(\d+)-([0-3])-([0-3])-([01])-([01])-([01])-([01])(?:-(\d+)(?:-(\d+))?)?$/.exec(h);
    if (!q || !MODELS[q[1]] || !palette(q[1]).some(f => f[0] === q[2]) || !palette(q[1], true).some(f => f[0] === q[3]) || [q[10], q[11]].some(c => +c && !palette(q[1], true).some(f => f[0] === c))) return false;
    const frame = +q[10] ? q[10] : '', frameIn = q[11] === undefined ? frame : +q[11] ? q[11] : '';   // the first links had one frame colour for both sides
    Object.assign(C, { model: q[1], out: q[2], inn: q[3], frame, frameIn, glass: +q[4], side: +q[5], top: q[6] === '1', grip: +q[7], lock: +q[8], day: q[9] === '1', own: true, gripOwn: true }); return true;
  };
  const saved = { map: S.inner.map, coat: I.coat.value, glass: leafM.emissiveMap, glow: S.glassGlow.position.clone(), kids: S.leaf.children.map(o => [o.position.clone(), o.scale.y]) };
  const leave = () => {
    home.close(); document.body.classList.remove('cfg'); C.open = false; C.inside = false; S.cfg = null; build(); k = 0; day = 0; yaw = yawT = near = nearFor = 0; pane.emissiveIntensity = 0; $('gl').style.opacity = 1;
    U.night.value = 1; U.kind.value = 0; leafM.emissiveMap = saved.glass; S.inner.map = saved.map; I.coat.value = saved.coat; I.paint.value.setRGB(1, 1, 1); S.metalIn.color.set('#eeece8'); S.glassGlow.position.copy(saved.glow);
    for (const L of [S.leaf, S.mLeaf]) L.children.forEach((o, i) => { o.position.copy(saved.kids[i][0]); o.scale.y = saved.kids[i][1]; o.visible = o !== reader; });
    S.sky.color.setHex(0x5f7da8); S.sky.groundColor.setHex(0x1a1a20); S.sky.intensity = .75; S.moon.color.setHex(0x7d9cc9); S.moon.intensity = .55; S.bar.geometry = round; S.bar.material = S.steel; S.home.angle = .62; S.home.penumbra = .35; S.home.color.setHex(0xffb066); S.lamps.forEach(o => o.visible = true); cam.fov = 35; S.moon.shadow.needsUpdate = true; S.resize(); S.wake();
    modelRequest++;
    $('gl').setAttribute('aria-label', entranceLabel);
    previewStatus('');
    modelPickerOpen = false;
    cur = null; from = to = null;
  };
  const entranceLabel = $('gl').getAttribute('aria-label');
  let back = 0, opener = null;
  const route = () => {
    const h = location.hash, pick = /^#konfigurator(?:-ma(\d\d))?$/.exec(h), shared = read(h), on = !!pick || shared;
    if (on) {
      const opening = !S.cfg;
      if (opening) {
        back = scrollY;
        opener = document.activeElement;
        document.body.classList.add('cfg');
        C.open = true;
        S.cfg = frame;
        S.resize();
      }
      fit = build();
      if (pick?.[1] && MODELS[pick[1]]) { C.model = pick[1]; C.own = false; C.inside = false; C.part = 0; C.tab = 1; }
      if (shared) C.tab = 1;
      choose(C.model, shared ? C.out : undefined);
      if (opening) $('tabs').children[C.tab].focus({ preventScroll: true });
    } else if (S.cfg) {
      leave();
      const section = document.getElementById(h.slice(1));
      if (section && h !== '#top') section.scrollIntoView();
      else {
        scrollTo(0, back);
        if (opener?.matches('a,button') && opener.getClientRects().length) opener.focus({ preventScroll: true });
      }
      opener = null;
    }
  };

  // Something to take along: a picture of this door and an address that opens it again.
  const picture = () => {
    const w = 1080, h = 1350, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h;
    const old = [S.stage.clientWidth, S.stage.clientHeight, S.ren.getPixelRatio()];
    S.ren.setPixelRatio(1); S.ren.setSize(1080, 1080, false); cam.aspect = 1; cam.updateProjectionMatrix(); square = true; frame(performance.now(), 0); g.drawImage($('gl'), 0, 0, 1080, 1080); square = false;
    S.ren.setPixelRatio(old[2]); S.ren.setSize(old[0], old[1], false); cam.aspect = old[0] / old[1]; cam.updateProjectionMatrix(); frame(performance.now(), 0);
    g.fillStyle = '#0c1118'; g.fillRect(0, 1080, w, 270); g.fillStyle = '#f4f1ec'; g.font = '600 58px Archivo, Arial, sans-serif'; g.fillText(`MA${C.model}`, 56, 1180);
    g.font = '400 30px Archivo, Arial, sans-serif'; g.fillStyle = '#d9dce0'; const t = summary().slice(1), own = t.filter(x => x.startsWith('Okvir ')), rest = t.slice(2).filter(x => !/^(Okvir|Otključavanje)/.test(x)).slice(0, 3);
    [t.slice(0, 2), ...(own.length ? [own] : []), [...rest, ...(C.lock ? [LOCK[1]] : [])]].forEach((x, i) => g.fillText(x.join('   '), 56, (own.length ? 1234 : 1240) + i * (own.length ? 44 : 50), w - 112));
    const lg = $('logo'); if (lg.naturalWidth) g.drawImage(lg, w - 56 - 230, 1112, 230, 230 * lg.naturalHeight / lg.naturalWidth);
    return c;
  };
  $('sh').onclick = () => {
    if (!cur || cur.id !== C.model || wipe < 1) return;
    $('pic').src = picture().toDataURL('image/jpeg', .9); $('url').value = PAGE + '#' + code(); $('cp').textContent = 'Kopirajte poveznicu'; $('tn2').hidden = !home.on; $('take').showModal();
  };
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText($('url').value); $('cp').textContent = 'Kopirano'; } catch { $('url').select(); $('cp').textContent = 'Kopirajte označeni tekst'; } };
  $('tx').onclick = () => $('take').close();
  $('take').onclick = e => { if (e.target === $('take')) $('take').close(); };
  $('cx').onclick = () => { location.hash = 'top'; };
  addEventListener('keydown', e => { if (S.cfg && e.key === 'Escape' && !$('take').open) location.hash = 'top'; });
  addEventListener('hashchange', route); route();
  // Keep choices and typed fields when a new version of the page loads.
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ C: { ...C }, field: { ...field } }));
  const restore = d => { if (d?.C) { Object.assign(C, d.C, { open: !!S.cfg }); Object.assign(field, d.field); if (S.cfg) { fit = build(); choose(C.model, C.out); } } };
  if (hot?.ready) hot.ready(restore); else restore(hot?.data);
} else {
  // Without WebGL every way into the configurator leads to the earlier, flat one.
  const flat = h => `konfigurator/?model=${/ma\d\d$/.exec(h)?.[0] || 'ma' + (/^#v-(\d\d)/.exec(h)?.[1] || '07')}&klasik=1`, go = () => { if (/^#(konfigurator|v-)/.test(location.hash)) location.replace(flat(location.hash)); };
  document.querySelectorAll('[href^="#konfigurator"]').forEach(a => a.href = flat(a.getAttribute('href')));
  addEventListener('hashchange', go); go();
}
