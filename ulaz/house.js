// Puts the door into a photo of the customer's own entrance. The photo never leaves the page.
// The door is rendered straight on, then warped to four corners the customer sets.
window.pinaHouse = (S, on) => {
  const { T, ren, mix, clamp } = S, $ = id => document.getElementById(id), body = document.body;
  const rt = new T.WebGLRenderTarget(900, 1800, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const flatCam = new T.OrthographicCamera(-1, 1, 1, 0, .1, 12); flatCam.position.z = 5;
  const U = { photo: { value: null }, door: { value: rt.texture }, inv: { value: new T.Matrix3() }, view: { value: new T.Vector4() }, size: { value: new T.Vector2(1, 1) }, gain: { value: 1 }, tint: { value: new T.Color(1, 1, 1) }, show: { value: 1 } };
  const mat = new T.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D photo, door; uniform mat3 inv; uniform vec4 view; uniform vec2 size; uniform float gain, show; uniform vec3 tint; varying vec2 v;
      vec3 film(vec3 x) { x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main() {
        vec2 p = view.xy + vec2(v.x, 1. - v.y) * view.zw;                   // photo pixels, y down
        vec2 q = p / size; vec3 c = texture2D(photo, vec2(q.x, 1. - q.y)).rgb;
        float in_ = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
        c = mix(vec3(.05, .07, .095), c, in_);
        vec3 h = inv * vec3(p, 1.); vec2 u = h.xy / h.z;
        vec2 w = max(fwidth(u), vec2(1e-5)), e = min(u, 1. - u) / w;         // antialiased outline
        float a = clamp(e.x + .5, 0., 1.) * clamp(e.y + .5, 0., 1.) * show;
        // soft dark line where the frame meets the wall
        vec2 o = max(-u, u - 1.) * vec2(1., 2.); float d = max(o.x, o.y);
        c *= 1. - .34 * show * (1. - smoothstep(0., .035, max(d, 0.))) * step(0., d) * in_;
        if (a > 0.) {
          vec3 m = film(texture2D(door, clamp(u, 0., 1.)).rgb * gain * tint);
          m = mix(12.92 * m, 1.055 * pow(m, vec3(1. / 2.4)) - .055, step(.0031308, m));
          m *= mix(.72, 1., smoothstep(0., .05, 1. - u.y)) * mix(.86, 1., smoothstep(0., .03, min(u.x, 1. - u.x)));
          c = mix(c, m, a);
        }
        gl_FragColor = vec4(c, 1.);
      }`
  });
  const plate = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; plate.add(quad);
  const dull = new T.Camera();

  const H = { on: false };
  let img = null, pts = null, fitting = false, first = true, auto = 1, last = '', cur = null, wide = false;

  // Corner order: top left, top right, bottom right, bottom left. Door coordinates: u right, v up.
  const solve = () => {
    const [d, c, b, a] = pts, [x0, y0] = a, [x1, y1] = b, [x2, y2] = c, [x3, y3] = d;
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, n = dx1 * dy2 - dx2 * dy1 || 1e-6;
    const g = (sx * dy2 - dx2 * sy) / n, h = (dx1 * sy - sx * dy1) / n;
    U.inv.value.set(x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1).invert();
  };
  const convex = q => { let s = 0; for (let i = 0; i < 4; i++) { const [a, b, c] = [q[i], q[(i + 1) % 4], q[(i + 2) % 4]], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 60 || (s && Math.sign(z) !== s)) return false; s = Math.sign(z); } return s > 0; };

  // Part of the photo that is on screen: all of it while fitting, the entrance afterwards.
  const goal = aspect => {
    const [W, Hh] = [img.width, img.height]; let w, h, cx, cy;
    if (fitting && set.size < 4) { h = Math.max(Hh, W / aspect) * 1.04; w = h * aspect; cx = W / 2; cy = Hh / 2; }
    else {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const m = fitting ? 1.75 : 1.5; h = Math.max((y1 - y0) * m, (x1 - x0) * (m - .15) / aspect); h = Math.min(h, Math.max(Hh, W / aspect)); w = h * aspect;
      const hold = (c, half, max) => half * 2 >= max ? max / 2 : clamp(c, half, max - half);
      cx = hold((x0 + x1) / 2, w / 2, W); cy = hold((y0 + y1) / 2 - h * .03, h / 2, Hh);
    }
    return [cx - w / 2, cy - h / 2, w, h];
  };

  // Brightness and warmth of the photo, so that the door does not look pasted in.
  const measure = () => {
    const c = document.createElement('canvas'), n = 72, g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; g.drawImage(img, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data, xs = pts.map(p => p[0] / img.width * n), ys = pts.map(p => p[1] / img.height * n), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = (x1 - x0) * .7, my = (y1 - y0) * .25;
    let r = 0, gr = 0, b = 0, k = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (x > x0 - mx && x < x1 + mx && y > y0 - my && y < y1 + my && !(x > x0 && x < x1 && y > y0 && y < y1)) { const i = (y * n + x) * 4; r += d[i]; gr += d[i + 1]; b += d[i + 2]; k++; } }
    if (!k) return { evening: false };
    r /= k * 255; gr /= k * 255; b /= k * 255; const l = .3 * r + .59 * gr + .11 * b;
    auto = clamp(.45 + l * 1.05, .5, 1.25); const t = v => clamp(1 + (v / Math.max(l, .02) - 1) * .3, .85, 1.15); U.tint.value.setRGB(t(r), t(gr), t(b));
    return { evening: l < .36 };
  };

  // Handles sit outside the corners so that the finger does not cover them.
  const net = $('net'); let drawn = '', hand = -1, off = [0, 0]; const set = new Set();   // corners already placed; the view moves closer once all are
  const scr = p => [(p[0] - cur[0]) / cur[2] * S.stage.clientWidth, (p[1] - cur[1]) / cur[3] * S.stage.clientHeight];
  const DIR = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const grips = () => pts.map((p, i) => { const [x, y] = scr(p); return [clamp(x + DIR[i][0] * 30, 22, S.stage.clientWidth - 22), clamp(y + DIR[i][1] * 30, 22, S.stage.clientHeight - 22)]; });
  const lines = () => {
    const q = pts.map(scr), g = grips();
    const next = `<polygon points="${q.map(p => p.join()).join(' ')}" fill="none" stroke="#ffc98a" stroke-width="2"/>` + q.map((p, i) => `<line x1="${p[0]}" y1="${p[1]}" x2="${g[i][0]}" y2="${g[i][1]}" stroke="#ffc98a" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#ffc98a"/><circle data-i="${i}" tabindex="0" role="button" aria-label="Kut ${i + 1}, pomaknite strelicama" cx="${g[i][0]}" cy="${g[i][1]}" r="19" fill="rgba(10,14,20,.6)" stroke="#fff" stroke-width="3"/>`).join('');
    if (next !== drawn) { drawn = next; net.innerHTML = next; }
  };
  const place = (i, x, y) => { const q = pts.map(p => p.slice()); q[i] = [clamp(x, 0, img.width), clamp(y, 0, img.height)]; if (convex(q)) { pts = q; solve(); } };
  net.addEventListener('pointerdown', e => {
    const r = net.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = grips(); let best = 46; hand = -1;
    g.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < best) { best = d; hand = i; } });
    if (hand < 0) return; const s = scr(pts[hand]); off = [s[0] - x, s[1] - y]; net.setPointerCapture(e.pointerId); e.preventDefault();
  });
  net.addEventListener('pointermove', e => { if (hand < 0) return; const r = net.getBoundingClientRect(); place(hand, cur[0] + (e.clientX - r.left + off[0]) / r.width * cur[2], cur[1] + (e.clientY - r.top + off[1]) / r.height * cur[3]); });
  for (const n of ['pointerup', 'pointercancel']) net.addEventListener(n, () => { if (hand >= 0) set.add(hand); hand = -1; });
  net.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], i = e.target.dataset?.i; if (!m || i === undefined) return; e.preventDefault(); const s = img.width / 500; place(+i, pts[i][0] + m[0] * s, pts[i][1] + m[1] * s); lines(); net.querySelector(`[data-i="${i}"]`).focus(); });

  const use = (i, corners) => {
    const s = Math.min(1, 2048 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    img = c; U.photo.value?.dispose(); const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; U.photo.value = t; U.size.value.set(c.width, c.height);
    const h = c.height * .5, w = Math.min(h * .52, c.width * .5), x = c.width / 2, y = c.height * .55;
    pts = corners ? corners.map(p => [p[0] * s, p[1] * s]) : [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
    solve(); first = true; cur = null; set.clear(); if (corners) [0, 1, 2, 3].forEach(i => set.add(i)); $('lum').value = 100; $('add').classList.remove('on'); edit(true);
  };
  const edit = v => { fitting = v; body.classList.toggle('fit', v); body.classList.toggle('pic', !!img && !v); S.resize(); };
  const take = (src, corners, done) => { const i = new Image(); i.onload = () => { $('pe').textContent = ''; use(i, corners); done?.(); }; i.onerror = () => { $('pe').textContent = 'Fotografija se ne može otvoriti. Odaberite JPG ili PNG.'; done?.(); }; i.src = src; };
  const pick = f => { if (!f) return; const u = URL.createObjectURL(f); take(u, null, () => URL.revokeObjectURL(u)); };
  $('ph').onchange = e => { pick(e.target.files[0]); e.target.value = ''; };
  $('ex').onclick = () => take('ulaz/img/example.jpg', [[624, 372], [992, 427], [992, 921], [624, 954]]);
  $('again').onclick = () => { edit(false); img = null; $('add').classList.add('on'); };
  $('ed').onclick = () => edit(true);
  $('ok').onclick = () => {
    [0, 1, 2, 3].forEach(i => set.add(i));
    edit(false); const m = first ? measure() : { evening: null }; const w = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), h = Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]);
    if (first) { first = false; on.ready({ evening: m.evening, wide: w / h > .6 }); } else on.changed();
  };

  H.open = () => { H.on = true; body.classList.add('home'); $('add').classList.toggle('on', !img); last = ''; if (img) edit(false); };
  H.close = () => { if (!H.on) return; H.on = false; body.classList.remove('home', 'fit', 'pic'); fitting = false; $('add').classList.remove('on'); S.resize(); };
  H.edit = () => { if (img) edit(true); };
  H.draw = (dt, { box, busy, sig, square }) => {
    if (!img) { ren.clear(); return; }
    const key = sig + box.join(); if (busy || key !== last) {
      last = busy ? '' : key; flatCam.left = box[0]; flatCam.right = box[1]; flatCam.top = box[2]; flatCam.bottom = 0; flatCam.updateProjectionMatrix();
      const glow = S.glassGlow.visible; S.glassGlow.visible = false; ren.setRenderTarget(rt); ren.render(S.scene, flatCam); ren.setRenderTarget(null); S.glassGlow.visible = glow;
    }
    const aspect = square ? 1 : S.stage.clientWidth / S.stage.clientHeight, g = hand >= 0 && cur ? cur : goal(aspect);
    if (square || !cur || S.still) { if (!square) cur = g; } else { const e = 1 - Math.exp(-dt * 7); cur = cur.map((v, i) => mix(v, g[i], e)); cur[2] = cur[3] * aspect; }
    U.view.value.fromArray(square ? g : cur); U.gain.value = auto * $('lum').value / 100;
    ren.render(plate, dull);
    if (fitting) lines();
  };
  return H;
};
