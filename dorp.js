// Mijn dorp: elke afgewerkte set krijgt een plek rond het plein, in de volgorde waarin ze gebouwd is.
(function () {
  const T = THREE, { SETS, PRIJZEN } = BOUW, { samen, dansStand } = BLOK, $ = id => document.getElementById(id);
  const PX = 22, PZ = 15, STRAAT = 3.4; // afstand tussen de plekken
  const B = (t, c, x, z, y, p) => ({ t, c, x, z, y, p, f: 'z' });
  let r3, toneel, cam, wereld, hulp = {}, open = false, plekken = [], autos = [], gebouwd = '', volgendeDans = 3;
  const kijk = { x: 0, z: 0, a: 60 }, doel = { x: 0, z: 0, a: 60 }, YAW = 0.42, PITCH = 0.72;

  // Plekken van binnen naar buiten; de eerste is het plein.
  const cellen = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) cellen.push([i, j, Math.hypot(i * PX, j * PZ) + (i + j * 0.1) * 0.01]);
  cellen.sort((a, b) => a[2] - b[2]);

  function begin() {
    r3 = new T.WebGLRenderer({ canvas: $('dorpDoek'), antialias: true });
    r3.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap; r3.shadowMap.autoUpdate = false;
    toneel = new T.Scene(); toneel.background = new T.Color('#9fdcff'); toneel.fog = new T.Fog('#9fdcff', 170, 420);
    cam = new T.PerspectiveCamera(32, 1, 1, 700);
    toneel.add(new T.HemisphereLight('#ffffff', '#b9b2d6', 2.1));
    const zon = new T.DirectionalLight('#fff6e6', 2.3); zon.position.set(40, 90, 60); zon.castShadow = true;
    zon.shadow.mapSize.set(2048, 2048); zon.shadow.normalBias = 0.12; Object.assign(zon.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 260 });
    toneel.add(zon);
    const gras = new T.Mesh(new T.PlaneGeometry(1200, 1200), new T.MeshStandardMaterial({ color: '#8ccf4d', roughness: 1 })); gras.rotation.x = -Math.PI / 2; gras.receiveShadow = true; toneel.add(gras);
    wereld = new T.Group(); toneel.add(wereld);
    const kijkMaat = new ResizeObserver(maat); kijkMaat.observe($('dorp'));
    luister(); requestAnimationFrame(lus);
  }
  function maat() {
    const w = $('dorp').clientWidth, h = $('dorp').clientHeight; if (!w || !h) return;
    r3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  function plein(n) {
    const bl = [B('p16x8', 'geel', 0, 0, 0)], plek = [0, 3, 11, 14];
    PRIJZEN.forEach((p, i) => { if (n >= p.bij) for (const b of p.blokken) bl.push({ ...b, x: b.x + (p.bij === 25 ? 6 : plek[i]), z: b.z + (p.bij === 25 ? 2 : 3) }); });
    if (n < 25) bl.push(B('r4', 'grijs', 6, 2, 1), B('r2', 'lichtblauw', 7, 3, 4), B('d2', 'lichtblauw', 7, 3, 7)); // fontein
    return bl;
  }
  const auto = k => [B('w2x4', 'donkergrijs', 0, 0, 0), B('w2x4', 'donkergrijs', 4, 0, 0), B('p6x4', k, 0, 0, 3), B('2x4', k, 0, 0, 4), B('4x4', k, 2, 0, 4), B('2x4', 'lichtblauw', 1, 0, 7), B('p2x4', k, 1, 0, 10)];
  const boompje = [B('r2', 'bruin', 0, 0, 0), B('r2', 'bruin', 0, 0, 3), B('c4', 'groen', -1, -1, 6), B('k2', 'donkergroen', 0, 0, 12)];

  function bouw(ids) {
    for (const o of wereld.children) o.traverse(m => { if (m.isMesh && m.geometry.type !== 'PlaneGeometry') m.geometry.dispose(); });
    wereld.clear(); plekken = []; autos = [];
    const vol = ids.length >= SETS.length, bezet = new Set();
    const lijst = [{ id: 'plein', naam: 'Het plein' }, ...ids.map(id => SETS.find(s => s.id === id))];
    if (!vol) lijst.push({ id: 'leeg', naam: 'Hier is nog plaats!' });
    const straat = new T.MeshStandardMaterial({ color: '#8f96a3', roughness: 1 });
    lijst.forEach((s, i) => {
      const [ci, cj] = cellen[i], g = new T.Group(), beweegt = new T.Group(); bezet.add(ci + ',' + cj);
      g.position.set(ci * PX - 8, 0.05, cj * PZ - 4);
      if (s.id === 'plein') g.add(samen(plein(ids.length)));
      else if (s.id === 'leeg') g.add(samen([B('p16x8', 'lime', 0, 0, 0), B('4x2', 'wit', 6, 3, 1), B('4x2', 'wit', 6, 3, 4, 'ster')]));
      else {
        const [a, b] = s.beweeg.stappen, stil = [], los = [];
        s.stappen.forEach((st, n) => (n + 1 >= a && n + 1 <= b ? los : stil).push(...st.slice(1)));
        beweegt.add(samen(los)); g.add(samen(stil), beweegt);
      }
      // Straat rondom
      for (const [w, d, x, z] of [[PX + STRAAT, STRAAT, 8, 4 - PZ / 2], [PX + STRAAT, STRAAT, 8, 4 + PZ / 2], [STRAAT, PZ, 8 - PX / 2, 4], [STRAAT, PZ, 8 + PX / 2, 4]]) {
        const v = new T.Mesh(new T.BoxGeometry(w, 0.04, d), straat); v.position.set(x, 0, z); v.receiveShadow = true; g.add(v);
      }
      wereld.add(g); g.updateMatrixWorld(true);
      plekken.push({ s, g, beweegt, dans: 0, doos: new T.Box3().setFromObject(g).expandByScalar(-1.5), x: ci * PX, z: cj * PZ });
    });
    // Bomen op de lege stukken errond, altijd op dezelfde plaats
    const bomen = [];
    for (const [ci, cj] of cellen) if (!bezet.has(ci + ',' + cj)) for (let k = 0; k < 3; k++) {
      const r = Math.abs(Math.sin(ci * 12.9 + cj * 78.2 + k * 37.7) * 43758.5) % 1, q = Math.abs(Math.sin(ci * 39.3 + cj * 11.1 + k * 83.1) * 24634.6) % 1;
      const x = Math.round(ci * PX + (k - 1) * 6 + (r - 0.5) * 3), z = Math.round(cj * PZ + (q - 0.5) * 6);
      for (const b of boompje) bomen.push({ ...b, x: b.x + x, z: b.z + z });
    }
    if (bomen.length) wereld.add(samen(bomen));
    // Hoe groter het dorp, hoe meer auto's
    const kl = ['rood', 'blauw', 'geel', 'roze', 'paars'];
    for (let i = 0; i < Math.min(5, 1 + Math.floor(ids.length / 4)); i++) {
      const g = new T.Group(), m = samen(auto(kl[i])); m.position.set(-3, 0, -2); g.add(m); g.scale.setScalar(0.52); wereld.add(g);
      autos.push({ g, p: plekken[(i * 4) % plekken.length], t: i * 9 });
    }
    r3.shadowMap.needsUpdate = true;
  }

  // Auto rijdt met de klok mee rond een plek.
  function rij(a, dt) {
    a.t += dt * 5; const w = PX, d = PZ, o = 2 * (w + d); let t = a.t % o, x, z, h;
    if (t < w) { x = -w / 2 + t; z = -d / 2; h = 0; } else if ((t -= w) < d) { x = w / 2; z = -d / 2 + t; h = -Math.PI / 2; }
    else if ((t -= d) < w) { x = w / 2 - t; z = d / 2; h = Math.PI; } else { t -= w; x = -w / 2; z = d / 2 - t; h = Math.PI / 2; }
    a.g.position.set(a.p.x + x, 0.03, a.p.z + z); a.g.rotation.y = h;
  }

  function richt() {
    cam.position.set(kijk.x + kijk.a * Math.sin(YAW) * Math.cos(PITCH), kijk.a * Math.sin(PITCH), kijk.z + kijk.a * Math.cos(YAW) * Math.cos(PITCH));
    cam.lookAt(kijk.x, 0, kijk.z); cam.updateMatrixWorld();
  }
  let vorige = 0;
  function lus(nu) {
    if (!open) return;
    requestAnimationFrame(lus);
    const dt = Math.min((nu - vorige) / 1000, 0.05), f = hulp.rustig ? 1 : 1 - Math.exp(-dt * 9); vorige = nu;
    for (const k of ['x', 'z', 'a']) kijk[k] += (doel[k] - kijk[k]) * f;
    if (!hulp.rustig) {
      for (const a of autos) rij(a, dt);
      if ((volgendeDans -= dt) < 0) { volgendeDans = 3; const p = plekken[1 + Math.floor(Math.random() * (plekken.length - 1))]; if (p && p.s.beweeg && !p.dans) p.dans = 0.001; }
      for (const p of plekken) if (p.dans) { p.dans += dt; const v = dansStand(p.s.beweeg.hoe, p.dans); p.beweegt.position.set(v.x, v.y, 0); if (v.klaar) p.dans = 0; }
    }
    richt(); r3.render(toneel, cam);
  }

  // --- Slepen, knijpen en tikken ---
  const straal = new T.Raycaster(), punt = new T.Vector3(), raak = new T.Vector3();
  function mik(x, y) { const v = $('dorpDoek').getBoundingClientRect(); straal.setFromCamera({ x: ((x - v.left) / v.width) * 2 - 1, y: 1 - ((y - v.top) / v.height) * 2 }, cam); }
  function grens() {
    const mx = Math.max(...plekken.map(p => Math.abs(p.x))) + 8, mz = Math.max(...plekken.map(p => Math.abs(p.z))) + 6, k = (v, m) => Math.max(-m, Math.min(m, v));
    doel.x = k(doel.x, mx); doel.z = k(doel.z, mz); doel.a = Math.max(28, Math.min(230, doel.a));
  }
  function luister() {
    const doek = $('dorpDoek'), vingers = new Map(); let ver = 0, spreiding = 0;
    const span = () => { const [a, b] = [...vingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    doek.addEventListener('pointerdown', e => {
      try { doek.setPointerCapture(e.pointerId); } catch {}
      vingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (vingers.size === 1) ver = 0; else { ver = 99; if (vingers.size === 2) spreiding = span(); }
    });
    doek.addEventListener('pointermove', e => {
      const v = vingers.get(e.pointerId); if (!v) return;
      const dx = e.clientX - v.x, dy = e.clientY - v.y; v.x = e.clientX; v.y = e.clientY; ver += Math.hypot(dx, dy);
      if (vingers.size === 2) { const n = span(); if (n > 10) doel.a *= spreiding / n; spreiding = n; }
      const s = (2 * kijk.a * Math.tan((cam.fov * Math.PI) / 360)) / doek.clientHeight / vingers.size, rx = -dx * s, rz = (-dy * s) / Math.sin(PITCH);
      doel.x += rx * Math.cos(YAW) + rz * Math.sin(YAW); doel.z += -rx * Math.sin(YAW) + rz * Math.cos(YAW); grens();
    });
    const op = e => { const v = vingers.get(e.pointerId); vingers.delete(e.pointerId); if (vingers.size === 2) spreiding = span(); if (v && !vingers.size && ver < 12 && e.type === 'pointerup') tik(e.clientX, e.clientY); };
    doek.addEventListener('pointerup', op); doek.addEventListener('pointercancel', op);
    doek.addEventListener('wheel', e => { e.preventDefault(); doel.a *= 1 + e.deltaY * 0.0008; grens(); }, { passive: false });
    $('groter').onclick = () => { doel.a *= 0.75; grens(); }; $('kleiner').onclick = () => { doel.a *= 1.33; grens(); };
  }
  function bord(tekst, knop, waarheen) {
    const [t, k] = $('bord').children; t.textContent = tekst; k.textContent = knop || ''; k.onclick = () => { location.hash = waarheen; };
  }
  function tik(x, y) {
    mik(x, y); let best = null, afst = 1e9;
    for (const p of plekken) if (straal.ray.intersectBox(p.doos, raak)) { const a = raak.distanceTo(cam.position); if (a < afst) { afst = a; best = p; } }
    if (!best) return;
    doel.x = best.x; doel.z = best.z; doel.a = Math.min(doel.a, 62); grens(); hulp.goed();
    if (best.s.id === 'leeg') { bord(best.s.naam, 'Bouwen', ''); hulp.zeg('Hier is nog plaats! Kies een nieuwe doos.'); }
    else if (best.s.id === 'plein') { bord(best.s.naam, 'Stickers', 'stickers'); hulp.zeg('Dit is het plein. Hier staan je speciale prijzen.'); }
    else { bord(best.s.naam, 'Bekijken', best.s.id); hulp.zeg(best.s.klaar); if (!best.dans) best.dans = 0.001; }
  }

  window.DORP = {
    open(ids, h) {
      hulp = h; open = true; if (!r3) begin(); else requestAnimationFrame(lus);
      maat(); if (gebouwd !== ids.join()) { gebouwd = ids.join(); bouw(ids); for (const a of autos) rij(a, 0); }
      const mx = Math.max(...plekken.map(p => Math.abs(p.x))) + 13, mz = Math.max(...plekken.map(p => Math.abs(p.z))) + 9;
      doel.x = doel.z = 0; doel.a = Math.max(mx / Math.min(cam.aspect, 1.6), mz) * 2.1; doel.a = Math.max(48, Math.min(cam.aspect < 1 ? 120 : 200, doel.a));
      Object.assign(kijk, doel); richt();
      bord(ids.length ? 'Tik op een bouwwerk!' : 'Bouw een doos af, dan komt ze hier te staan.', ids.length ? '' : 'Bouwen', '');
    },
    dicht() { open = false; },
    // Alleen voor de test
    plekken: () => plekken.map(p => { const v = $('dorpDoek').getBoundingClientRect(); punt.set(p.x, 1, p.z).project(cam); return { id: p.s.id, x: v.left + ((punt.x + 1) / 2) * v.width, y: v.top + ((1 - punt.y) / 2) * v.height }; }),
    info: () => ({ driehoeken: r3.info.render.triangles, tekenbeurten: r3.info.render.calls }),
  };
})();
