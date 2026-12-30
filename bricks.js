// Maakt 3D-blokjes (three.js) en plaatjes daarvan voor de handleiding.
(function () {
  const T = THREE, { maat, noppen } = BOUW;
  const PL = 0.4; // hoogte van een plaatje; een nop is 1 breed
  const KLEUR = {
    wit: '#ffffff', geel: '#ffd21f', oranje: '#ff8a1f', rood: '#e8312a', roze: '#ff7fb5', paars: '#8b4fd6', lila: '#c9a4f5',
    blauw: '#2f7bea', lichtblauw: '#9fdcff', mint: '#a8ebc9', lime: '#a5dc3c', groen: '#35ad4a', donkergroen: '#1c7a37',
    bruin: '#a5683a', huid: '#ffcf9f', licht: '#ffd21f', lichtrood: '#ff5a4d', lichtzee: '#4d9bff', lichtgroen: '#4fe07a', lichtroze: '#ff86cf', lichtvuur: '#ff8a1f', grijs: '#c3c9d3', donkergrijs: '#6d7686',
  };

  // --- Vormen: losse driehoeken samenvoegen tot 1 geometrie ---
  function voegSamen(lijst) {
    const pos = [], nor = [];
    for (const g0 of lijst) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      for (const v of g.attributes.position.array) pos.push(v);
      for (const v of g.attributes.normal.array) nor.push(v);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    return g;
  }
  const cil = (r1, r2, h, x, y, z, n = 20) => new T.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z);
  const cache = {};
  // grof = minder driehoeken en zonder noppen (die voegt samen() toe), voor het dorp.
  function vorm(t, grof) {
    const sl = t + (grof ? '~' : ''), rond = grof ? 16 : 32;
    if (cache[sl]) return cache[sl];
    const m = maat(t), H = m.h * PL, g = 0.02, w = m.w - 2 * g, d = m.d - 2 * g, cx = m.w / 2, cz = m.d / 2;
    const lijf = [], wiel = [], velg = [];
    if (m.soort === 'blok') lijf.push(new T.BoxGeometry(w, H - 0.015, d).translate(cx, H / 2, cz));
    if (m.soort === 'rond') lijf.push(cil(cx - g, cx - g, H - 0.015, cx, 0, cz, rond));
    if (m.soort === 'kegel') {
      const boven = m.w === 4 ? 1.42 : cx * 0.3;
      lijf.push(cil(cx - g, cx - g, 0.18, cx, 0, cz, rond), cil(boven, cx - g, H - 0.18, cx, 0.18, cz, rond));
    }
    if (m.soort === 'bol') lijf.push(new T.SphereGeometry(cx - g, grof ? 14 : 28, grof ? 6 : 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, H / (cx - g), 1).translate(cx, 0, cz));
    if (m.soort === 'schuin') {
      const s = new T.Shape();
      const p = m.kant > 0 ? [[g, 0], [m.w - g, 0], [m.w - g, 0.2], [1, H], [g, H]] : [[g, 0], [m.w - g, 0], [m.w - g, H], [m.w - 1, H], [g, 0.2]];
      p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      lijf.push(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, g));
    }
    if (m.soort === 'wiel') {
      lijf.push(new T.BoxGeometry(w, H - 0.6, d).translate(cx, 0.6 + (H - 0.6) / 2, cz));
      for (const z of [-0.42, m.d + 0.42]) {
        wiel.push(new T.CylinderGeometry(0.98, 0.98, 0.78, grof ? 16 : 28).rotateX(Math.PI / 2).translate(cx, 0.98, z));
        velg.push(new T.CylinderGeometry(0.52, 0.52, 0.86, grof ? 10 : 20).rotateX(Math.PI / 2).translate(cx, 0.98, z));
      }
    }
    if (!grof) for (const [x, z] of noppen(t)) lijf.push(cil(0.3, 0.3, 0.19, x + 0.5, H - 0.01, z + 0.5, KWALITEIT.n > 1 ? 20 : 12));
    const v = { lijf: voegSamen(lijf) };
    if (wiel.length) { v.wiel = voegSamen(wiel); v.velg = voegSamen(velg); }
    if (!grof) v.rand = new T.EdgesGeometry(v.lijf, 32);
    return (cache[sl] = v);
  }

  // --- Prints: getekend op een doorzichtig vlak voor het blokje ---
  function hartPad(c, x, y, s) {
    c.beginPath(); c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  }
  const rondje = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const TEKEN = {
    oog(c, w, h) { const r = h * 0.4; rondje(c, w / 2, h / 2, r * 1.02, '#1d1d28'); rondje(c, w / 2, h / 2, r * 0.9, '#fff'); rondje(c, w / 2, h / 2, r * 0.58, '#1d1d28'); rondje(c, w / 2 + r * 0.2, h / 2 - r * 0.22, r * 0.2, '#fff'); },
    gezicht(c, w, h) {
      for (const x of [0.3, 0.7]) { rondje(c, w * x, h * 0.4, h * 0.13, '#1d1d28'); rondje(c, w * x + h * 0.04, h * 0.35, h * 0.045, '#fff'); }
      for (const x of [0.16, 0.84]) rondje(c, w * x, h * 0.64, h * 0.09, 'rgba(255,80,110,.55)');
      c.strokeStyle = '#1d1d28'; c.lineWidth = h * 0.06; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h * 0.52, h * 0.24, 0.35, Math.PI - 0.35); c.stroke();
    },
    mond(c, w, h) { c.strokeStyle = '#1d1d28'; c.lineWidth = h * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.2, h * 0.35); c.quadraticCurveTo(w / 2, h * 1.1, w * 0.8, h * 0.35); c.stroke(); for (const x of [0.13, 0.87]) rondje(c, w * x, h * 0.6, h * 0.16, 'rgba(255,80,110,.55)'); },
    hart(c, w, h) { c.fillStyle = '#fff'; hartPad(c, w / 2, h / 2, h * 0.42); c.fill(); c.fillStyle = '#e8312a'; hartPad(c, w / 2, h / 2, h * 0.32); c.fill(); },
    ster(c, w, h) { c.fillStyle = '#ffb800'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = h * (i % 2 ? 0.2 : 0.46); c.lineTo(w / 2 + r * Math.cos(a), h * 0.53 + r * Math.sin(a)); } c.fill(); },
    raam(c, w, h) { rondje(c, w / 2, h / 2, h * 0.46, '#ffd21f'); rondje(c, w / 2, h / 2, h * 0.35, '#c9f0ff'); c.strokeStyle = '#fff'; c.lineWidth = h * 0.06; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.23, 3.4, 4.6); c.stroke(); },
    venster(c, w, h) { for (const x of [0.3, 0.7]) { c.fillStyle = '#6b3fb0'; c.beginPath(); c.arc(w * x, h * 0.42, h * 0.28, Math.PI, 0); c.lineTo(w * x + h * 0.28, h * 0.9); c.lineTo(w * x - h * 0.28, h * 0.9); c.fill(); c.fillStyle = '#ffe680'; c.beginPath(); c.arc(w * x, h * 0.42, h * 0.18, Math.PI, 0); c.lineTo(w * x + h * 0.18, h * 0.82); c.lineTo(w * x - h * 0.18, h * 0.82); c.fill(); } },
    snoet(c, w, h) {
      c.fillStyle = '#ff7fb5'; c.beginPath(); c.ellipse(w / 2, h * 0.3, h * 0.14, h * 0.1, 0, 0, 7); c.fill();
      c.strokeStyle = '#1d1d28'; c.lineWidth = h * 0.045; c.lineCap = 'round';
      for (const k of [-1, 1]) {
        c.beginPath(); c.arc(w / 2 + k * h * 0.13, h * 0.5, h * 0.13, 0, Math.PI); c.stroke();
        for (const y of [0.42, 0.56, 0.7]) { c.beginPath(); c.moveTo(w / 2 + k * h * 0.42, h * (0.5 + (y - 0.5) * 0.5)); c.lineTo(w / 2 + k * h * 0.74, h * y); c.stroke(); }
      }
    },
    knoppen(c, w, h) { ['#e8312a', '#ffd21f', '#35ad4a', '#ffffff'].forEach((k, i) => { rondje(c, w * (0.2 + i * 0.2), h / 2, h * 0.32, '#1d1d28'); rondje(c, w * (0.2 + i * 0.2), h / 2, h * 0.25, k); }); },
    schedel(c, w, h) {
      const x = w / 2; rondje(c, x, h * 0.42, h * 0.36, '#fff'); c.fillRect(x - h * 0.2, h * 0.6, h * 0.4, h * 0.3);
      for (const k of [-1, 1]) rondje(c, x + k * h * 0.14, h * 0.4, h * 0.09, '#1d1d28');
      c.strokeStyle = '#1d1d28'; c.lineWidth = h * 0.05; c.lineCap = 'round'; c.beginPath(); c.arc(x, h * 0.54, h * 0.16, 0.4, Math.PI - 0.4); c.stroke();
    },
    lamp(c, w, h) { rondje(c, w / 2, h / 2, h * 0.38, '#fff'); rondje(c, w / 2, h / 2, h * 0.3, '#ffd21f'); },
  };
  const prints = {};
  function printMat(naam, w, h) {
    const k = naam + w;
    if (!prints[k]) {
      const cv = document.createElement('canvas'); cv.width = Math.round(w * 128); cv.height = Math.round(h * 128);
      TEKEN[naam](cv.getContext('2d'), cv.width, cv.height);
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
      prints[k] = new T.MeshBasicMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    }
    return prints[k];
  }

  // Op trage toestellen een eenvoudiger soort verf, zonder glans
  const soortVerf = o => { if (KWALITEIT.n > 1) return new T.MeshStandardMaterial(o); const { roughness, ...rest } = o; return new T.MeshLambertMaterial(rest); };
  const mats = {};
  const verf = c => mats[c] || (mats[c] = soortVerf({ color: KLEUR[c], roughness: 0.38, transparent: c === 'lichtblauw', opacity: c === 'lichtblauw' ? 0.72 : 1 }));
  const lijnMat = new T.LineBasicMaterial({ color: '#1a1430', transparent: true, opacity: 0.38 });
  const rubber = soortVerf({ color: '#2b2f3a', roughness: 0.8 });
  const omtrekMat = new T.MeshBasicMaterial({ color: '#ff1f6b', side: T.DoubleSide, depthWrite: false });

  function maak(b) {
    const v = vorm(b.t), m = maat(b.t), g = new T.Group();
    const schaduw = o => { o.castShadow = o.receiveShadow = true; g.add(o); };
    schaduw(new T.Mesh(v.lijf, verf(b.c)));
    if (v.wiel) { schaduw(new T.Mesh(v.wiel, rubber)); schaduw(new T.Mesh(v.velg, verf('geel'))); }
    g.add(new T.LineSegments(v.rand, lijnMat));
    if (b.p) {
      const H = m.h * PL, len = b.f === 'x' ? m.d : m.w;
      const p = new T.Mesh(new T.PlaneGeometry(len - 0.06, H - 0.06), printMat(b.p, len, H));
      if (b.f === 'x') { p.rotation.y = Math.PI / 2; p.position.set(m.w - 0.01, H / 2, m.d / 2); } else p.position.set(m.w / 2, H / 2, m.d - 0.01);
      g.add(p);
    }
    return g;
  }
  const plaats = (g, b) => (g.position.set(b.x, b.y * PL, b.z), g);

  // --- Voor het dorp: veel blokjes in zo weinig mogelijk tekenbeurten ---
  // Alle gewone kleuren zitten in 1 vorm (kleur per hoekpunt) en alle prints op 1 groot blad.
  const kleurMat = soortVerf({ vertexColors: true, roughness: 0.38 }), bytes = {};
  const kleurBytes = c => bytes[c] || (bytes[c] = (k => [k.r, k.g, k.b].map(v => Math.round(v * 255)))(new T.Color(c)));
  const blad = { x: 0, rij: 0, plek: {}, maat: KWALITEIT.n > 1 ? 100 : 50, mat: null };
  function printPlek(naam, len, H) {
    const k = naam + len, m = blad.maat, B = m * 10.24, R = m * 1.25; if (blad.plek[k]) return blad.plek[k];
    if (!blad.mat) {
      blad.cv = document.createElement('canvas'); blad.cv.width = Math.round(B); blad.cv.height = Math.round(B * 2);
      blad.tx = new T.CanvasTexture(blad.cv); blad.tx.colorSpace = T.SRGBColorSpace; blad.tx.anisotropy = 4;
      blad.mat = new T.MeshBasicMaterial({ map: blad.tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    }
    const w = len * m, h = H * m; if (blad.x + w > B) { blad.x = 0; blad.rij++; }
    const x = blad.x, y = blad.rij * R, c = blad.cv.getContext('2d'); c.save(); c.translate(x, y); TEKEN[naam](c, w, h); c.restore(); blad.x += w + m * 0.06; blad.tx.needsUpdate = true;
    return (blad.plek[k] = { u0: x / B, u1: (x + w) / B, v0: 1 - (y + h) / (B * 2), v1: 1 - y / (B * 2) });
  }
  let nop = null;
  function samen(blokken) {
    if (!nop) { const n = KWALITEIT.n > 1 ? 8 : 6; nop = voegSamen([new T.CylinderGeometry(0.3, 0.3, 0.19, n, 1, true).translate(0, 0.085, 0), new T.CircleGeometry(0.3, n).rotateX(-Math.PI / 2).translate(0, 0.18, 0)]); }
    const per = new Map(), uit = new T.Group(), bedekt = new Set(), pr = [];
    const erbij = (mat, geo, x, y, z, k) => { if (!per.has(mat)) per.set(mat, []); per.get(mat).push([geo, x, y, z, k]); };
    for (const b of blokken) { const m = maat(b.t); for (let x = 0; x < m.w; x++) for (let z = 0; z < m.d; z++) bedekt.add((b.x + x) + ',' + b.y + ',' + (b.z + z)); }
    for (const b of blokken) {
      const v = vorm(b.t, true), m = maat(b.t), eigen = b.c.startsWith('licht'), mat = eigen ? verf(b.c) : kleurMat, k = eigen ? null : kleurBytes(KLEUR[b.c]), y = b.y * PL, H = m.h * PL;
      erbij(mat, v.lijf, b.x, y, b.z, k);
      if (v.wiel) { erbij(kleurMat, v.wiel, b.x, y, b.z, kleurBytes('#2b2f3a')); erbij(kleurMat, v.velg, b.x, y, b.z, kleurBytes(KLEUR.geel)); }
      // Noppen waar een ander blokje op staat, zie je toch niet
      if (KWALITEIT.n > 1 || b.t !== 'p16x8') for (const [x, z] of noppen(b.t)) if (!bedekt.has((b.x + x) + ',' + (b.y + m.h) + ',' + (b.z + z))) erbij(mat, nop, b.x + x + 0.5, y + H, b.z + z + 0.5, k);
      if (b.p) pr.push([b, m, y, H]);
    }
    for (const [mat, lijst] of per) {
      const n = lijst.reduce((a, [g]) => a + g.attributes.position.array.length, 0), pos = new Float32Array(n), nor = new Float32Array(n), kl = lijst[0][4] ? new Uint8Array((n / 3) * 4) : null; let i = 0;
      for (const [g, x, y, z, k] of lijst) {
        const p = g.attributes.position.array; nor.set(g.attributes.normal.array, i);
        for (let q = 0; q < p.length; q += 3) {
          pos[i + q] = p[q] + x; pos[i + q + 1] = p[q + 1] + y; pos[i + q + 2] = p[q + 2] + z;
          if (kl) { const c = ((i + q) / 3) * 4; kl[c] = k[0]; kl[c + 1] = k[1]; kl[c + 2] = k[2]; kl[c + 3] = 255; }
        }
        i += p.length;
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (kl) g.setAttribute('color', new T.BufferAttribute(kl, 4, true));
      const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; uit.add(o);
    }
    if (pr.length) {
      const pos = [], uv = [];
      for (const [b, m, y, H] of pr) {
        const len = b.f === 'x' ? m.d : m.w, q = printPlek(b.p, len, H), e = 0.03;
        const hoek = (a, t) => { if (b.f === 'x') pos.push(b.x + m.w - 0.01, y + (t ? H - e : e), b.z + (a ? e : m.d - e)); else pos.push(b.x + (a ? m.w - e : e), y + (t ? H - e : e), b.z + m.d - 0.01); uv.push(a ? q.u1 : q.u0, t ? q.v1 : q.v0); };
        hoek(0, 0); hoek(1, 0); hoek(1, 1); hoek(0, 0); hoek(1, 1); hoek(0, 1);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); uit.add(new T.Mesh(g, blad.mat));
    }
    return uit;
  }
  // Platte balken (straten, parken) in 1 vorm: [breed, hoog, diep, x, y, z, kleur]
  function balken(lijst) {
    const geo = voegSamen(lijst.map(([w, h, d, x, y, z]) => new T.BoxGeometry(w, h, d).translate(x, y, z))), kl = new Uint8Array(lijst.length * 36 * 4);
    lijst.forEach((l, i) => { const k = kleurBytes(l[6]); for (let q = 0; q < 36; q++) kl.set([k[0], k[1], k[2], 255], (i * 36 + q) * 4); });
    geo.setAttribute('color', new T.BufferAttribute(kl, 4, true));
    const o = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); o.receiveShadow = true; return o;
  }

  // Waar staat een dansend bouwwerk na zoveel seconden?
  function dansStand(hoe, sec) {
    const t = Math.min(sec / (hoe === 'spring' ? 4 : 6), 1), v = { x: 0, y: 0, klaar: t >= 1 };
    if (v.klaar) return v;
    if (hoe === 'spring') v.y = Math.abs(Math.sin(t * Math.PI * 5)) * 1.8 * (1 - t * 0.4);
    if (hoe === 'vlieg') v.y = t < 0.15 ? Math.abs(Math.sin(t * 160)) * 0.08 : t < 0.5 ? ((t - 0.15) / 0.35) ** 2 * 30 : (1 - (t - 0.5) / 0.5) ** 2 * 30;
    if (hoe === 'rij') v.x = Math.sin(t * Math.PI * 4) * 1.6 * (1 - t);
    return v;
  }

  // Roze rand rond een nieuw blokje, zoals in een echte handleiding.
  // Wordt na de oude en voor de nieuwe blokjes getekend: zo blijft alleen de rand zichtbaar.
  function omtrek(b) {
    const m = maat(b.t), H = m.h * PL, dik = 0.13, o = new T.Mesh(vorm(b.t).lijf, omtrekMat);
    const sx = (m.w + 2 * dik) / m.w, sy = (H + 2 * dik) / H, sz = (m.d + 2 * dik) / m.d;
    o.scale.set(sx, sy, sz); o.position.set(b.x - dik, b.y * PL - dik, b.z - dik);
    const g = new T.Group(); g.renderOrder = 1; g.add(o); return g;
  }

  function licht(scene, schaduw) {
    scene.add(new T.HemisphereLight('#ffffff', '#b9b2d6', 2.1));
    const z = new T.DirectionalLight('#fff6e6', 2.3); z.position.set(13, 26, 19); z.target.position.set(8, 0, 4);
    if (schaduw) {
      z.castShadow = true; z.shadow.mapSize.setScalar(KWALITEIT.n > 2 ? 2048 : 1024); z.shadow.bias = -0.0006; z.shadow.normalBias = 0.03;
      Object.assign(z.shadow.camera, { left: -16, right: 16, top: 18, bottom: -14, near: 1, far: 70 });
    }
    scene.add(z, z.target); return z;
  }

  // Bol rond een lijst blokjes, om de camera op te richten.
  function kader(blokken) {
    const doos = new T.Box3();
    for (const b of blokken) { const m = maat(b.t); doos.expandByPoint(new T.Vector3(b.x, b.y * PL, b.z)); doos.expandByPoint(new T.Vector3(b.x + m.w, (b.y + m.h) * PL + 0.2, b.z + m.d)); }
    const s = doos.getBoundingSphere(new T.Sphere());
    return { mid: s.center, r: s.radius };
  }
  function richt(cam, mid, r, yaw, pitch) {
    const half = T.MathUtils.degToRad(cam.fov / 2), smal = Math.min(half, Math.atan(Math.tan(half) * cam.aspect));
    const a = r / Math.sin(smal), y = T.MathUtils.degToRad(yaw), p = T.MathUtils.degToRad(pitch);
    cam.position.set(mid.x + a * Math.sin(y) * Math.cos(p), mid.y + a * Math.sin(p), mid.z + a * Math.cos(y) * Math.cos(p));
    cam.lookAt(mid); cam.updateMatrixWorld();
  }

  // --- Fototoestel: 1 kleine renderer die plaatjes maakt ---
  let foto, fotoCam;
  function knip(blokken, nieuw, w, h, yaw, pitch = 30, alles, ruim = 1) {
    if (foto && foto.getContext().isContextLost()) foto = null; // toestel had geheugen tekort: nieuwe maken
    if (!foto) {
      foto = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      fotoCam = new T.PerspectiveCamera(22, 1, 1, 400);
    }
    foto.setSize(w, h, false); fotoCam.aspect = w / h; fotoCam.updateProjectionMatrix();
    const sc = new T.Scene(); licht(sc);
    for (const b of blokken) sc.add(plaats(maak(b), b));
    for (const b of nieuw) { const g = plaats(maak(b), b); g.renderOrder = 2; sc.add(omtrek(b), g); }
    const k = kader(alles || blokken.concat(nieuw));
    richt(fotoCam, k.mid, k.r * ruim, yaw, pitch);
    foto.render(sc, fotoCam);
    return foto.domElement.toDataURL('image/png');
  }
  const sleutel = b => [b.t, b.c, b.p || ''].join('|');
  const los = {};
  function blokPlaatje(b) {
    const k = sleutel(b);
    return los[k] || (los[k] = knip([{ ...b, x: 0, y: 0, z: 0 }], [], 240, 180, b.f === 'x' ? 52 : 32, 32));
  }

  // Sticker: het bouwwerk met een witte rand, of een grijze schaduw als ze hem nog niet heeft.
  function sticker(blokken, yaw, heb) {
    const n = 320, r = 9; knip(blokken, [], n, n, yaw, 18, null, 1.02);
    const tint = kleur => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.drawImage(foto.domElement, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = kleur; x.fillRect(0, 0, n, n); return c; };
    const uit = document.createElement('canvas'); uit.width = uit.height = n; const c = uit.getContext('2d');
    if (heb) {
      const wit = tint('#fff'); c.save(); c.shadowColor = 'rgba(30,10,60,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 3;
      c.drawImage(wit, 0, r); c.restore();
      for (let i = 0; i < 24; i++) c.drawImage(wit, r * Math.cos((i * Math.PI) / 12), r * Math.sin((i * Math.PI) / 12));
      c.drawImage(foto.domElement, 0, 0);
    } else c.drawImage(tint('#bda9e0'), 0, 0);
    return uit.toDataURL('image/png');
  }

  window.BLOK = { verf, samen, balken, dansStand, sticker, PL, KLEUR, maak, plaats, omtrek, licht, kader, richt, knip, blokPlaatje, sleutel };
})();
