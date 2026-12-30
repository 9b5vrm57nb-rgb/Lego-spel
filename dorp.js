// Mijn dorp: elke afgewerkte set krijgt een plek rond het plein, in de volgorde waarin ze gebouwd is.
(function () {
  const T = THREE, { SETS, PRIJZEN } = BOUW, { samen, balken, dansStand, verf, knip } = BLOK, { maat: vorm } = BOUW, $ = id => document.getElementById(id);
  const PX = 22, PZ = 15, STRAAT = 3.4; // afstand tussen de plekken
  const B = (t, c, x, z, y, p) => ({ t, c, x, z, y, p, f: 'z' });
  let r3, toneel, cam, wereld, hulp = {}, open = false, plekken = [], autos = [], gebouwd = null, volgendeDans = 3;
  // Versiering: nieuwe dingen altijd achteraan toevoegen (bewaarcode gebruikt het volgnummer).
  const DECO = [
    { id: 'bloem', naam: 'Bloem', prijs: 2, bl: [B('r1', 'donkergroen', 0, 0, 0), B('q1', 'roze', 0, 0, 3)] },
    { id: 'hek', naam: 'Hekje', prijs: 2, bl: [B('1x1', 'wit', 0, 0, 0), B('1x1', 'wit', 3, 0, 0), B('p4x1', 'wit', 0, 0, 3), B('c1', 'wit', 0, 0, 4), B('c1', 'wit', 3, 0, 4)] },
    { id: 'boom', naam: 'Boom', prijs: 3, bl: [B('r2', 'bruin', 1, 1, 0), B('r2', 'bruin', 1, 1, 3), B('c4', 'donkergroen', 0, 0, 6), B('k2', 'groen', 1, 1, 12)] },
    { id: 'paddenstoel', naam: 'Paddenstoel', prijs: 3, bl: [B('r2', 'wit', 0, 0, 0), B('d2', 'rood', 0, 0, 3)] },
    { id: 'bloembed', naam: 'Bloembed', prijs: 4, bl: [B('p4x2', 'bruin', 0, 0, 0), B('c1', 'rood', 0, 0, 1), B('c1', 'geel', 1, 1, 1), B('c1', 'roze', 2, 0, 1), B('c1', 'oranje', 3, 1, 1)] },
    { id: 'bank', naam: 'Bankje', prijs: 4, bl: [B('1x2', 'grijs', 0, 0, 0), B('1x2', 'grijs', 3, 0, 0), B('p4x2', 'bruin', 0, 0, 3), B('4x1', 'bruin', 0, 0, 4)] },
    { id: 'lamp', naam: 'Lantaarn', prijs: 4, bl: [B('r1', 'donkergrijs', 0, 0, 0), B('r1', 'donkergrijs', 0, 0, 3), B('r1', 'donkergrijs', 0, 0, 6), B('1x1', 'licht', 0, 0, 9), B('c1', 'donkergrijs', 0, 0, 12)] },
    { id: 'ballon', naam: 'Ballonnen', prijs: 5, bl: [B('p2x2', 'wit', 0, 0, 0), B('r1', 'wit', 0, 0, 1), B('r1', 'wit', 1, 1, 1), B('r1', 'wit', 0, 0, 4), B('r1', 'wit', 1, 1, 4), B('r1', 'wit', 1, 1, 7), B('d1', 'rood', 0, 0, 7), B('d1', 'blauw', 1, 1, 10)] },
    { id: 'appel', naam: 'Appelboom', prijs: 6, bl: [B('r2', 'bruin', 1, 1, 0), B('r2', 'bruin', 1, 1, 3), B('4x4', 'groen', 0, 0, 6), B('q1', 'rood', 0, 3, 9), B('q1', 'rood', 3, 3, 9), B('q1', 'rood', 3, 0, 9), B('r2', 'groen', 1, 1, 9), B('q1', 'rood', 1, 2, 12)] },
    { id: 'zandbak', naam: 'Zandbak', prijs: 6, bl: [B('p4x4', 'geel', 0, 0, 0), B('r1', 'rood', 0, 3, 1), B('2x1', 'oranje', 1, 1, 1), B('c1', 'oranje', 1, 1, 4), B('c1', 'oranje', 2, 1, 4)] },
    { id: 'vijver', naam: 'Vijver', prijs: 7, bl: [B('p6x4', 'blauw', 0, 0, 0), B('1x1', 'geel', 3, 2, 1, 'oog'), B('c1', 'oranje', 3, 2, 4), B('q1', 'groen', 0, 0, 1), B('q1', 'groen', 5, 0, 1), B('c1', 'roze', 5, 3, 1)] },
    { id: 'tent', naam: 'Tentje', prijs: 8, bl: [B('s2x4-x', 'rood', 0, 0, 0), B('s2x4+x', 'geel', 2, 0, 0), B('p2x4', 'wit', 1, 0, 3)] },
    { id: 'fontein', naam: 'Fontein', prijs: 10, bl: [B('p6x6', 'grijs', 0, 0, 0), B('r4', 'lichtblauw', 1, 1, 1), B('r2', 'grijs', 2, 2, 4), B('d2', 'lichtblauw', 2, 2, 7)] },
    { id: 'glijbaan', naam: 'Glijbaan', prijs: 12, bl: [B('2x2', 'rood', 0, 0, 0), B('2x2', 'geel', 2, 0, 0), B('s2x2+x', 'geel', 4, 0, 0), B('2x2', 'rood', 0, 0, 3), B('s2x2+x', 'geel', 2, 0, 3), B('r1', 'wit', 0, 0, 6), B('r1', 'wit', 0, 1, 6)] },
    { id: 'zwembad', naam: 'Zwembad', prijs: 15, bl: [B('p8x6', 'wit', 0, 0, 0), B('p6x4', 'blauw', 1, 1, 1), B('q2', 'roze', 2, 2, 2), B('2x2', 'huid', 4, 2, 2, 'gezicht'), B('p2x2', 'bruin', 4, 2, 5), B('r1', 'wit', 7, 0, 1), B('r1', 'wit', 7, 0, 4), B('c1', 'rood', 7, 0, 7)] },
    { id: 'molen', naam: 'Draaimolen', prijs: 20, draait: true, bl: [B('p6x6', 'roze', 0, 0, 0), B('r2', 'geel', 2, 2, 1), B('r2', 'geel', 2, 2, 4), ...[[0, 0], [5, 0], [0, 5], [5, 5]].flatMap(([x, z], i) => [B('1x1', ['oranje', 'blauw', 'paars', 'groen'][i], x, z, 1, 'oog'), B('r1', 'wit', x, z, 4)]), B('p6x6', 'wit', 0, 0, 7), B('c4', 'rood', 1, 1, 8), B('q1', 'licht', 0, 0, 8), B('q1', 'licht', 5, 0, 8), B('q1', 'licht', 0, 5, 8), B('q1', 'licht', 5, 5, 8)] },
    { id: 'bolletje', naam: 'Lichtbolletje', prijs: 1, licht: true, bl: [B('r1', 'wit', 0, 0, 0), B('d1', 'licht', 0, 0, 3)] },
    { id: 'roodlicht', naam: 'Rood lichtje', prijs: 1, licht: true, bl: [B('r1', 'wit', 0, 0, 0), B('d1', 'lichtrood', 0, 0, 3)] },
    { id: 'blauwlicht', naam: 'Blauw lichtje', prijs: 1, licht: true, bl: [B('r1', 'wit', 0, 0, 0), B('d1', 'lichtzee', 0, 0, 3)] },
    { id: 'groenlicht', naam: 'Groen lichtje', prijs: 1, licht: true, bl: [B('r1', 'wit', 0, 0, 0), B('d1', 'lichtgroen', 0, 0, 3)] },
    { id: 'rozelicht', naam: 'Roze lichtje', prijs: 1, licht: true, bl: [B('r1', 'wit', 0, 0, 0), B('d1', 'lichtroze', 0, 0, 3)] },
    { id: 'slinger', naam: 'Lichtslinger', prijs: 6, licht: true, bl: [...[0, 5].flatMap(x => [B('r1', 'wit', x, 0, 0), B('r1', 'wit', x, 0, 3), B('r1', 'wit', x, 0, 6)]), B('p6x1', 'wit', 0, 0, 9), ...['lichtrood', 'licht', 'lichtgroen', 'lichtzee', 'lichtroze', 'licht'].map((k, i) => B('d1', k, i, 0, 10))] },
    { id: 'vuurkorf', naam: 'Kampvuur', prijs: 4, licht: true, bl: [B('q2', 'grijs', 0, 0, 0), B('2x2', 'bruin', 0, 0, 1), B('c2', 'lichtvuur', 0, 0, 4)] },
    { id: 'dubbellamp', naam: 'Grote lantaarn', prijs: 6, licht: true, bl: [B('2x2', 'donkergrijs', 0, 0, 0), B('r2', 'donkergrijs', 0, 0, 3), B('r2', 'donkergrijs', 0, 0, 6), B('2x2', 'licht', 0, 0, 9), B('c2', 'donkergrijs', 0, 0, 12)] },
    { id: 'kerstboom', naam: 'Kerstboom met lichtjes', prijs: 10, licht: true, bl: [B('r2', 'bruin', 1, 1, 0), B('4x4', 'donkergroen', 0, 0, 3), B('d1', 'lichtrood', 0, 3, 6), B('d1', 'licht', 3, 3, 6), B('d1', 'lichtzee', 3, 0, 6), B('d1', 'lichtroze', 0, 0, 6), B('r2', 'donkergroen', 1, 1, 6), B('r2', 'donkergroen', 1, 1, 9), B('k2', 'licht', 1, 1, 12)] },
    { id: 'lichtpaddenstoel', naam: 'Lichtgevende paddenstoel', prijs: 4, licht: true, bl: [B('r2', 'wit', 0, 0, 0), B('d2', 'lichtroze', 0, 0, 3)] },
  ];
  for (const d of DECO) { d.w = Math.max(...d.bl.map(b => b.x + vorm(b.t).w)); d.d = Math.max(...d.bl.map(b => b.z + vorm(b.t).d)); }
  // Parken: hier mag versiering staan. Ze gaan open na zoveel afgewerkte sets.
  const PARK = [{ i: 1, j: 0, na: 0 }, { i: -1, j: 0, na: 6 }, { i: 1, j: 1, na: 12 }, { i: -1, j: -1, na: 18 }];
  let parken = [], staan = [], versier = false, gekozen = null, trek = null, nacht = false, lichten = [], zon, lucht, gloed, vuur, straalLicht, bezet = new Set(), bomen = null, bomenNu = '';
  // Lampkleuren: kleur van het blokje -> kleur van de gloed 's nachts
  const LAMP = { licht: '#ffb52e', lichtrood: '#ff3a2e', lichtzee: '#3a8bff', lichtgroen: '#3dff6a', lichtroze: '#ff5fc0', lichtvuur: '#ff7a1a' };
  const kijk = { x: 0, z: 0, a: 60 }, doel = { x: 0, z: 0, a: 60 }, YAW = 0.42, PITCH = 0.72;

  // Plekken van binnen naar buiten; de eerste is het plein.
  const cellen = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) cellen.push([i, j, Math.hypot(i * PX, j * PZ) + (i + j * 0.1) * 0.01]);
  cellen.sort((a, b) => a[2] - b[2]);
  const plots = cellen.filter(([i, j]) => !PARK.some(p => p.i === i && p.j === j));

  function begin() {
    r3 = new T.WebGLRenderer({ canvas: $('dorpDoek'), antialias: true });
    r3.shadowMap.enabled = KWALITEIT.n > 1; r3.shadowMap.type = T.PCFSoftShadowMap; r3.shadowMap.autoUpdate = false;
    toneel = new T.Scene(); toneel.background = new T.Color('#9fdcff'); toneel.fog = new T.Fog('#9fdcff', 170, 420);
    cam = new T.PerspectiveCamera(32, 1, 1, 700);
    lucht = new T.HemisphereLight('#ffffff', '#b9b2d6', 2.1); toneel.add(lucht);
    zon = new T.DirectionalLight('#fff6e6', 2.3); zon.position.set(40, 90, 60); zon.castShadow = true;
    zon.shadow.mapSize.setScalar(KWALITEIT.n > 2 ? 2048 : 1024); zon.shadow.normalBias = 0.12; Object.assign(zon.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 1, far: 260 });
    toneel.add(zon);
    const gras = new T.Mesh(new T.PlaneGeometry(1200, 1200), new T.MeshStandardMaterial({ color: '#8ccf4d', roughness: 1 })); gras.rotation.x = -Math.PI / 2; gras.receiveShadow = true; toneel.add(gras);
    wereld = new T.Group(); toneel.add(wereld); toneel.add(decoGroep);
    // Zachte gloed voor lampen
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    gloed = { map: new T.CanvasTexture(cv), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false };
    for (const [k, kleur] of Object.entries(LAMP)) gloed[k] = {
      punt: new T.SpriteMaterial({ map: gloed.map, color: kleur, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false }),
      vloer: new T.MeshBasicMaterial({ map: gloed.map, color: kleur, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0.4 }),
    };
    // Vuurvliegjes
    const pos = new Float32Array(180); for (let i = 0; i < 60; i++) { pos[i * 3] = Math.random() * 110 - 55; pos[i * 3 + 1] = 2 + Math.random() * 9; pos[i * 3 + 2] = Math.random() * 80 - 40; }
    vuur = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)), new T.PointsMaterial({ map: gloed.map, color: '#e6ff8a', size: 1.6, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); vuur.frustumCulled = false; toneel.add(vuur);
    const kijkMaat = new ResizeObserver(maat); kijkMaat.observe($('dorp'));
    const kwaliteit = () => { r3.setPixelRatio(KWALITEIT.scherp(1.75)); zon.castShadow = KWALITEIT.n > 1; maat(); }; kwaliteit(); KWALITEIT.bij.push(kwaliteit);
    $('dorpDoek').addEventListener('webglcontextrestored', () => { r3.shadowMap.needsUpdate = true; });
    luister();
  }
  function maat() {
    const w = $('dorp').clientWidth, h = $('dorp').clientHeight; if (!w || !h) return;
    r3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  function plein(n) {
    const bl = [B('p16x8', 'geel', 0, 0, 0)], plek = [[0, 3], [3, 3], [11, 3], [14, 3], [6, 2], [2, 6], [12, 6], [6, 6], [0, 0], [13, 0], [9, 6]];
    PRIJZEN.forEach((p, i) => { if (n >= p.bij) for (const b of p.blokken) bl.push({ ...b, x: b.x + plek[i][0], z: b.z + plek[i][1] }); });
    if (n < 25) bl.push(B('r4', 'grijs', 6, 2, 1), B('r2', 'lichtblauw', 7, 3, 4), B('d2', 'lichtblauw', 7, 3, 7)); // fontein
    return bl;
  }
  const auto = k => [B('w2x4', 'donkergrijs', 0, 0, 0), B('w2x4', 'donkergrijs', 4, 0, 0), B('p6x4', k, 0, 0, 3), B('2x4', k, 0, 0, 4), B('4x4', k, 2, 0, 4), B('2x4', 'lichtblauw', 1, 0, 7), B('p2x4', k, 1, 0, 10)];
  const boompje = [B('r2', 'bruin', 0, 0, 0), B('r2', 'bruin', 0, 0, 3), B('c4', 'groen', -1, -1, 6), B('k2', 'donkergroen', 0, 0, 12)];

  // --- Dag en nacht ---
  const decoGroep = new T.Group();
  const vlakje = new T.PlaneGeometry(1, 1);
  function lampen(blokken, dx, dz, ouder) {
    for (const b of blokken) if (LAMP[b.c]) {
      const m = vorm(b.t), g = new T.Group(), s = new T.Sprite(gloed[b.c].punt), f = new T.Mesh(vlakje, gloed[b.c].vloer), k = m.w > 2 ? 14 : m.w > 1 ? 7.5 : b.c === 'licht' ? 5.5 : 4;
      s.scale.setScalar(k); s.position.set(b.x + m.w / 2, (b.y + m.h / 2) * BLOK.PL, b.z + m.d / 2);
      f.rotation.x = -Math.PI / 2; f.scale.setScalar(k * 1.9); f.position.set(s.position.x, 0.5, s.position.z);
      g.add(s, f); g.position.set(dx, 0, dz); g.visible = nacht; ouder.add(g); lichten.push(g);
    }
  }
  function zetNacht(aan) {
    nacht = aan; $('nacht').setAttribute('aria-pressed', aan); $('dorp').classList.toggle('donker', aan);
    const k = new T.Color(aan ? '#141a3d' : '#9fdcff'); toneel.background = k; toneel.fog.color = k;
    lucht.color.set(aan ? '#6f86d8' : '#ffffff'); lucht.groundColor.set(aan ? '#2a2f5c' : '#b9b2d6'); lucht.intensity = aan ? 0.75 : 2.1;
    zon.color.set(aan ? '#8fa6ff' : '#fff6e6'); zon.intensity = aan ? 0.55 : 2.3;
    for (const [k, kleur] of Object.entries(LAMP)) { const v = verf(k); v.emissive.set(aan ? kleur : '#000000'); v.emissiveIntensity = 1.4; }
    lichten = lichten.filter(g => g.parent); for (const g of lichten) g.visible = aan;
    vuur.visible = aan; if (straalLicht) straalLicht.visible = aan;
  }

  // --- Versieren ---
  const munten = () => hulp.lees('munten', 0), type = id => DECO.find(d => d.id === id);
  function toonMunten(er) { const m = $('munten'); m.textContent = munten(); if (er) { m.classList.remove('erbij'); void m.offsetWidth; m.classList.add('erbij'); } for (const k of $('winkel').children) k.classList.toggle('duur', type(k.dataset.id).prijs > munten()); }
  const bewaarDeco = () => hulp.bewaar('deco', staan.map(({ i, x, z }) => ({ i, x, z })));
  // Waarom mag iets hier niet staan? Leeg = het mag. Overal mag, behalve op een bouwwerk, waar auto's rijden of ver buiten het dorp.
  const raaktVak = (d, x, z, x1, z1, x2, z2) => x < x2 && x + d.w > x1 && z < z2 && z + d.d > z1;
  function waaromNiet(d, x, z, zelf) {
    if (!vrij(d, x, z, zelf) || plekken.some(p => raaktVak(d, x, z, p.x - 8, p.z - 4, p.x + 8, p.z + 4))) return 'Hier staat al iets.';
    const mx = x + d.w / 2, mz = z + d.d / 2, cel = plekken.concat(parken);
    if (!cel.some(c => Math.abs(mx - c.x) < 34 && Math.abs(mz - c.z) < 23)) return 'Dat is te ver weg.';
    const a = PX / 2, b = PZ / 2, h = 1; // rijstrook in het midden van elke straat
    for (const c of cel) for (const [x1, z1, x2, z2] of [[-a - h, -b - h, a + h, -b + h], [-a - h, b - h, a + h, b + h], [-a - h, -b, -a + h, b], [a - h, -b, a + h, b]])
      if (raaktVak(d, x, z, c.x + x1, c.z + z1, c.x + x2, c.z + z2)) return "Hier rijden de auto's!";
    return '';
  }
  // Dichtste plaats waar het wel mag, tot zover noppen ver.
  function dichtbij(d, x, z, ver, zelf) {
    if (!waaromNiet(d, x, z, zelf)) return { x, z };
    let best = null, afst = ver + 0.01;
    for (let i = -ver; i <= ver; i++) for (let j = -ver; j <= ver; j++) { const a = Math.hypot(i, j); if (a < afst && !waaromNiet(d, x + i, z + j, zelf)) { afst = a; best = { x: x + i, z: z + j }; } }
    return best;
  }
  const vrij = (d, x, z, zelf) => !staan.some(o => o !== zelf && x < o.x + o.d.w && x + d.w > o.x && z < o.z + o.d.d && z + d.d > o.z);
  function modelVan(d) {
    d.model = d.model || samen(d.bl); const g = new T.Group(), m = d.model.clone();
    m.position.set(-d.w / 2, 0, -d.d / 2); g.add(m); return g; // draait om zijn midden
  }
  function zetDeco(i, x, z) {
    const d = type(i), g = modelVan(d), o = { i, d, x, z, g }; g.position.set(x + d.w / 2, 0.08, z + d.d / 2); lampen(d.bl, -d.w / 2, -d.d / 2, g); decoGroep.add(g);
    o.doos = new T.Box3(new T.Vector3(x, 0, z), new T.Vector3(x + d.w, Math.max(...d.bl.map(b => b.y + vorm(b.t).h)) * BLOK.PL, z + d.d)).expandByScalar(0.6); staan.push(o); return o;
  }
  function laadDeco() {
    decoGroep.clear(); staan = []; let anders = false, terug = 0;
    // Staat er nu een bouwwerk of straat op die plek? Dan schuift het op; kan dat niet, dan krijgt ze haar muntjes terug.
    for (const o of hulp.lees('deco', [])) {
      const d = type(o.i); if (!d) continue;
      const p = dichtbij(d, o.x, o.z, 0) || dichtbij(d, o.x, o.z, 14);
      if (p) { zetDeco(o.i, p.x, p.z); if (p.x !== o.x || p.z !== o.z) anders = true; } else { terug += d.prijs; anders = true; }
    }
    if (anders) { bewaarDeco(); if (terug) hulp.bewaar('munten', munten() + terug); }
    plantBomen();
  }
  // Bomen op de lege stukken, altijd op dezelfde plaats. Ze gaan opzij voor versiering.
  function plantBomen() {
    const bl = [], weg = []; let n = 0;
    for (const [ci, cj] of cellen) if (!bezet.has(ci + ',' + cj)) for (let k = 0; k < 3; k++) {
      const r = Math.abs(Math.sin(ci * 12.9 + cj * 78.2 + k * 37.7) * 43758.5) % 1, q = Math.abs(Math.sin(ci * 39.3 + cj * 11.1 + k * 83.1) * 24634.6) % 1;
      const x = Math.round(ci * PX + (k - 1) * 6 + (r - 0.5) * 3), z = Math.round(cj * PZ + (q - 0.5) * 6); n++;
      if (staan.some(o => raaktVak(o.d, o.x, o.z, x - 1, z - 1, x + 3, z + 3))) { weg.push(n); continue; }
      for (const b of boompje) bl.push({ ...b, x: b.x + x, z: b.z + z });
    }
    const nu = [...bezet].join(';') + '|' + weg.join(); if (bomen && bomen.parent && bomenNu === nu) return;
    if (bomen) { wereld.remove(bomen); bomen.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); }
    bomenNu = nu; bomen = samen(bl); wereld.add(bomen);
  }
  function haalWeg(o) { staan = staan.filter(s => s !== o); decoGroep.remove(o.g); }
  function zetVersier(aan) {
    versier = aan; kies(null); $('versier').setAttribute('aria-pressed', aan); $('versier').lastElementChild.textContent = aan ? 'Klaar' : 'Winkel'; $('winkel').hidden = !aan; $('dorp').classList.toggle('versieren', aan);
    if (!aan) return bord('Tik op een bouwwerk!');
    if (!$('winkel').children.length) $('winkel').replaceChildren(...DECO.filter(d => d.licht).concat(DECO.filter(d => !d.licht)).map(d => {
      const k = document.createElement('button'), im = new Image(), p = document.createElement('b');
      k.dataset.id = d.id; k.setAttribute('aria-label', `${d.naam}, ${d.prijs} muntjes`); im.alt = ''; im.src = knip(d.bl, [], 208, 152, 28, 24); p.className = 'munt'; p.textContent = d.prijs; k.append(im, p);
      k.addEventListener('pointerdown', e => { if (e.button || trek) return; trek = { d, k, id: e.pointerId, x0: e.clientX, y0: e.clientY, hef: e.pointerType === 'touch' ? 50 : 0 }; });
      k.addEventListener('contextmenu', e => e.preventDefault());
      k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kanKopen(d, k) && kies(k); } });
      return k;
    }));
    toonMunten(); doel.a = Math.min(doel.a, cam.aspect < 1 ? 66 : 56); grens();
    const arm = munten() < Math.min(...DECO.map(d => d.prijs)), t = arm ? 'Bouw een doos en verdien muntjes!' : 'Sleep iets naar je dorp!'; bord(t, arm ? 'Bouwen' : '', ''); hulp.zeg(t);
  }
  function kies(k) { gekozen = k; for (const b of $('winkel').children) b.classList.toggle('gekozen', b === k); }
  function kanKopen(d, k) {
    if (d.prijs <= munten()) return true;
    hulp.oeps(); k.classList.remove('mis'); void k.offsetWidth; k.classList.add('mis'); bord('Nog even sparen!', 'Bouwen', ''); hulp.zeg('Nog even sparen! Bouw een doos en verdien muntjes.'); return false;
  }
  // Voorbeeld dat meebeweegt, met een groen of rood vlak eronder
  function schaduw(d, zelf) {
    const g = modelVan(d), v = new T.Mesh(new T.PlaneGeometry(d.w, d.d), new T.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthTest: false }));
    v.rotation.x = -Math.PI / 2; v.position.y = 0.1; g.add(v); toneel.add(g); return { g, v, d, zelf, goed: false, x: 0, z: 0 };
  }
  function volg(s, x, y) {
    mik(x, y); if (!straal.ray.intersectPlane(vloer, punt)) return;
    s.x = Math.round(punt.x - s.d.w / 2); s.z = Math.round(punt.z - s.d.d / 2);
    const p = dichtbij(s.d, s.x, s.z, 3, s.zelf); if (p) Object.assign(s, p); // klein beetje helpen
    s.reden = p ? '' : waaromNiet(s.d, s.x, s.z, s.zelf); s.goed = !!p;
    s.g.position.set(s.x + s.d.w / 2, 0.7, s.z + s.d.d / 2); s.v.material.color.set(s.goed ? '#3ddc5b' : '#ff3b3b');
  }
  function laatLos(s) {
    toneel.remove(s.g); s.v.geometry.dispose(); s.v.material.dispose();
    if (!s.goed) { hulp.oeps(); const t = s.reden || 'Probeer het ergens anders.'; bord(t); hulp.zeg(t); return false; }
    return true;
  }
  function koop(s) {
    if (!laatLos(s)) return;
    hulp.bewaar('munten', munten() - s.d.prijs); zetDeco(s.d.id, s.x, s.z); bewaarDeco(); hulp.klik(); hulp.goed(); toonMunten(true); bord(s.d.naam + ' staat er!'); kies(null); plantBomen(); r3.shadowMap.needsUpdate = true;
  }
  addEventListener('pointermove', e => {
    if (!trek || e.pointerId !== trek.id) return;
    if (!trek.s) { if (Math.hypot(e.clientX - trek.x0, e.clientY - trek.y0) < 12) return; if (!kanKopen(trek.d, trek.k)) { trek = null; return; } trek.s = schaduw(trek.d); }
    volg(trek.s, e.clientX, e.clientY - trek.hef);
  });
  addEventListener('pointerup', e => {
    if (!trek || e.pointerId !== trek.id) return; const t = trek; trek = null;
    if (!t.s) { if (kanKopen(t.d, t.k)) { kies(gekozen === t.k ? null : t.k); if (gekozen) { bord('Tik waar het moet staan!'); hulp.zeg(t.d.naam); } } return; }
    if (e.clientY > $('winkel').getBoundingClientRect().top) { toneel.remove(t.s.g); return; }
    koop(t.s);
  });
  addEventListener('pointercancel', e => { if (trek && e.pointerId === trek.id) { if (trek.s) toneel.remove(trek.s.g); trek = null; } });
  function raakDeco(x, y) { mik(x, y); let b = null, a = 1e9; for (const o of staan) if (straal.ray.intersectBox(o.doos, raak)) { const n = raak.distanceTo(cam.position); if (n < a) { a = n; b = o; } } return b; }

  let werk = []; // bouwwerken die nog getekend moeten worden, dichtst bij het plein eerst
  function opruimen() {
    for (const o of wereld.children) o.traverse(m => { if (m.isMesh && m.geometry !== vlakje) m.geometry.dispose(); });
    wereld.clear(); werk = []; bomen = null; lichten = lichten.filter(g => decoGroep.children.includes(g.parent)); gebouwd = null;
  }
  function bouw(ids) {
    opruimen(); plekken = []; autos = []; parken = []; bezet = new Set(); bomen = null; straalLicht = null;
    const vol = ids.length >= SETS.length;
    const lijst = [{ id: 'plein', naam: 'Het plein' }, ...ids.map(id => SETS.find(s => s.id === id))];
    if (!vol) lijst.push({ id: 'leeg', naam: 'Hier is nog plaats!' });
    const grond = []; // straten en parken samen in 1 vorm
    const straten = (cx, cz) => { for (const [w, d, x, z] of [[PX + STRAAT, STRAAT, 0, -PZ / 2], [PX + STRAAT, STRAAT, 0, PZ / 2], [STRAAT, PZ, -PX / 2, 0], [STRAAT, PZ, PX / 2, 0]]) grond.push([w, 0.04, d, cx + x, 0.05, cz + z, '#8f96a3']); };
    for (const p of PARK) if (ids.length >= p.na) {
      const q = { x: p.i * PX, z: p.j * PZ }; bezet.add(p.i + ',' + p.j); parken.push(q); straten(q.x, q.z);
      grond.push([18, 0.06, 10, q.x, 0.05, q.z, '#b4e873']);
    }
    lijst.forEach((s, i) => {
      const [ci, cj] = plots[i], g = new T.Group(), beweegt = new T.Group(); bezet.add(ci + ',' + cj);
      g.position.set(ci * PX - 8, 0.05, cj * PZ - 4);
      werk.push(() => {
        if (s.id === 'plein') g.add(samen(plein(ids.length)));
        else if (s.id === 'leeg') g.add(samen([B('p16x8', 'lime', 0, 0, 0), B('4x2', 'wit', 6, 3, 1), B('4x2', 'wit', 6, 3, 4, 'ster')]));
        else {
          const [a, b] = s.beweeg.stappen, stil = [], los = [];
          s.stappen.forEach((st, n) => {
            const lamp = /licht|lamp/i.test(st[0]); // gele lampen geven 's nachts licht
            (n + 1 >= a && n + 1 <= b ? los : stil).push(...st.slice(1).map(q => (lamp && q.c === 'geel' ? { ...q, c: 'licht' } : q)));
          });
          beweegt.add(samen(los)); g.add(samen(stil), beweegt); lampen(stil, 0, 0, g); lampen(los, 0, 0, beweegt);
          if (s.id === 'vuurtoren') {
            straalLicht = new T.Group(); straalLicht.position.set(8, 7.8, 3); straalLicht.visible = nacht; g.add(straalLicht);
            for (const k of [1, -1]) { const l = new T.Mesh(new T.ConeGeometry(3.2, 26, 20, 1, true), new T.MeshBasicMaterial({ color: '#ffe48a', transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); l.rotation.z = (k * Math.PI) / 2; l.position.x = k * 13; straalLicht.add(l); }
          }
        }
      });
      straten(ci * PX, cj * PZ); wereld.add(g);
      plekken.push({ s, g, beweegt, dans: 0, doos: new T.Box3(new T.Vector3(ci * PX - 8, 0, cj * PZ - 4), new T.Vector3(ci * PX + 8, Math.max(2, s.stappen ? Math.max(...s.stappen.flatMap(q => q.slice(1)).map(b => b.y + vorm(b.t).h)) * BLOK.PL : 4), cj * PZ + 4)), x: ci * PX, z: cj * PZ });
    });
    wereld.add(balken(grond));
    // Hoe groter het dorp, hoe meer auto's
    const kl = ['rood', 'blauw', 'geel', 'roze', 'paars'];
    for (let i = 0; i < Math.min(5, 1 + Math.floor(ids.length / 4)); i++) {
      const g = new T.Group(), m = samen(auto(kl[i])); m.position.set(-3, 0, -2); g.add(m); lampen([{ ...B('q1', 'licht', 3.5, 0, 3) }], 0, -0.5, g); g.scale.setScalar(0.52); wereld.add(g);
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
  let vorige = 0, laatst = 0, getekend = false, loopt = false, bezigMetVinger = false;
  function start() { KWALITEIT.opnieuw(); getekend = false; if (!loopt) { loopt = true; requestAnimationFrame(lus); } }
  function lus(nu) {
    if (!open) { loopt = false; return; }
    requestAnimationFrame(lus);
    if (getekend && !werk.length) KWALITEIT.meet(nu - vorige);
    // Zet er telkens een paar bouwwerken bij, zodat het scherm niet vastloopt
    if (werk.length) { const t = performance.now(); do werk.shift()(); while (werk.length && performance.now() - t < 20); if (!werk.length) { r3.shadowMap.needsUpdate = true; KWALITEIT.opnieuw(); } }
    const dt = Math.min((nu - vorige) / 1000, 0.05), f = hulp.rustig ? 1 : 1 - Math.exp(-dt * 9); vorige = nu;
    for (const k of ['x', 'z', 'a']) kijk[k] += (doel[k] - kijk[k]) * f;
    if (!hulp.rustig) {
      for (const a of autos) rij(a, dt);
      for (const o of staan) if (o.d.draait) o.g.rotation.y += dt * 0.7;
      if (nacht) { if (straalLicht) straalLicht.rotation.y += dt * 0.8; vuur.position.set(Math.sin(nu / 2300) * 3, Math.sin(nu / 1100), Math.cos(nu / 2900) * 3); }
      if ((volgendeDans -= dt) < 0) { volgendeDans = 3; const p = nacht ? plekken.find(q => q.s.id === 'uil') : plekken[1 + Math.floor(Math.random() * (plekken.length - 1))]; if (p && p.s.beweeg && !p.dans) p.dans = 0.001; }
      for (const p of plekken) if (p.dans) { p.dans += dt; const v = dansStand(p.s.beweeg.hoe, p.dans); p.beweegt.position.set(v.x, v.y, 0); if (v.klaar) p.dans = 0; }
    }
    // Trage toestellen: hoogstens 30 beelden per seconde, behalve tijdens het slepen
    getekend = KWALITEIT.n > 1 || bezigMetVinger || !!trek || nu - laatst > 30; if (!getekend) return;
    laatst = nu; richt(); r3.render(toneel, cam);
  }

  // --- Slepen, knijpen en tikken ---
  const straal = new T.Raycaster(), punt = new T.Vector3(), raak = new T.Vector3(), vloer = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function mik(x, y) { const v = $('dorpDoek').getBoundingClientRect(); straal.setFromCamera({ x: ((x - v.left) / v.width) * 2 - 1, y: 1 - ((y - v.top) / v.height) * 2 }, cam); }
  function grens() {
    mx = Math.max(...plekken.concat(parken).map(p => Math.abs(p.x))) + 8, mz = Math.max(...plekken.concat(parken).map(p => Math.abs(p.z))) + 6, k = (v, m) => Math.max(-m, Math.min(m, v));
    doel.x = k(doel.x, mx); doel.z = k(doel.z, mz); doel.a = Math.max(28, Math.min(230, doel.a));
  }
  function luister() {
    const doek = $('dorpDoek'), vingers = new Map(); let ver = 0, spreiding = 0, pakt = null;
    const span = () => { const [a, b] = [...vingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    doek.addEventListener('pointerdown', e => {
      try { doek.setPointerCapture(e.pointerId); } catch {}
      vingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); bezigMetVinger = true; if (vingers.size === 1) { ver = 0; pakt = versier && !gekozen ? raakDeco(e.clientX, e.clientY) : null; } else { if (pakt && pakt.s) { toneel.remove(pakt.s.g); pakt.g.visible = true; delete pakt.s; } pakt = null; ver = 99; if (vingers.size === 2) spreiding = span(); }
    });
    doek.addEventListener('pointermove', e => {
      const v = vingers.get(e.pointerId); if (!v) return;
      const dx = e.clientX - v.x, dy = e.clientY - v.y; v.x = e.clientX; v.y = e.clientY; ver += Math.hypot(dx, dy);
      if (pakt) { if (ver < 12) return; if (!pakt.s) { pakt.s = schaduw(pakt.d, pakt); pakt.g.visible = false; } return volg(pakt.s, v.x, v.y); }
      if (vingers.size === 2) { const n = span(); if (n > 10) doel.a *= spreiding / n; spreiding = n; }
      const s = (2 * kijk.a * Math.tan((cam.fov * Math.PI) / 360)) / doek.clientHeight / vingers.size, rx = -dx * s, rz = (-dy * s) / Math.sin(PITCH);
      doel.x += rx * Math.cos(YAW) + rz * Math.sin(YAW); doel.z += -rx * Math.sin(YAW) + rz * Math.cos(YAW); grens();
    });
    const op = e => { const v = vingers.get(e.pointerId); vingers.delete(e.pointerId); bezigMetVinger = vingers.size > 0; if (vingers.size === 2) spreiding = span(); 
      if (pakt && pakt.s) {
        const o = pakt, s = o.s; pakt = null; delete o.s; o.g.visible = true;
        if (e.type === 'pointercancel') toneel.remove(s.g); else if (laatLos(s)) { haalWeg(o); zetDeco(o.i, s.x, s.z); bewaarDeco(); hulp.klik(); plantBomen(); r3.shadowMap.needsUpdate = true; }
        return;
      }
      pakt = null;
      if (v && !vingers.size && ver < 12 && e.type === 'pointerup') tik(e.clientX, e.clientY); };
    doek.addEventListener('pointerup', op); doek.addEventListener('pointercancel', op);
    doek.addEventListener('wheel', e => { e.preventDefault(); doel.a *= 1 + e.deltaY * 0.0008; grens(); }, { passive: false });
    $('versier').onclick = () => zetVersier(!versier);
    $('munten').onclick = () => { if (!versier) zetVersier(true); };
    $('nacht').onclick = () => { zetNacht(!nacht); hulp.bewaar('nacht', nacht); hulp.klik(); hulp.zeg(nacht ? 'Welterusten, dorp!' : 'Goeiemorgen, dorp!'); };
    $('groter').onclick = () => { doel.a *= 0.75; grens(); }; $('kleiner').onclick = () => { doel.a *= 1.33; grens(); };
  }
  function bord(tekst, knop, waarheen) {
    const [t, k] = $('bord').children; t.textContent = tekst; k.textContent = knop || ''; k.onclick = () => { location.hash = waarheen; };
  }
  function tik(x, y) {
    if (versier) {
      if (gekozen) { const s = schaduw(type(gekozen.dataset.id)); volg(s, x, y); return koop(s); }
      const o = raakDeco(x, y); if (!o) return;
      hulp.klik(); hulp.zeg(o.d.naam); bord(o.d.naam, 'Weghalen', null);
      $('bord').children[1].onclick = () => { if (!staan.includes(o)) return; haalWeg(o); bewaarDeco(); hulp.bewaar('munten', munten() + o.d.prijs); toonMunten(true); hulp.klik(); bord('Je krijgt je muntjes terug!'); plantBomen(); r3.shadowMap.needsUpdate = true; };
      return;
    }
    mik(x, y); let best = null, afst = 1e9;
    for (const p of plekken) if (straal.ray.intersectBox(p.doos, raak)) { const a = raak.distanceTo(cam.position); if (a < afst) { afst = a; best = p; } }
    if (!best) return;
    doel.x = best.x; doel.z = best.z; doel.a = Math.min(doel.a, 62); grens(); hulp.goed();
    if (best.s.id === 'leeg') { bord(best.s.naam, 'Bouwen', ''); hulp.zeg('Hier is nog plaats! Kies een nieuwe doos.'); }
    else if (best.s.id === 'plein') { bord(best.s.naam, 'Stickers', 'stickers'); hulp.zeg('Dit is het plein. Hier staan je speciale prijzen.'); }
    else { bord(best.s.naam, 'Bekijken', best.s.id); hulp.zeg(best.s.klaar); if (!best.dans) best.dans = 0.001; }
  }

  window.DORP = {
    DECO,
    open(ids, h, winkel) {
      hulp = h; open = true; if (!r3) begin(); start();
      maat(); if (gebouwd !== ids.join()) { bouw(ids); gebouwd = ids.join(); for (const a of autos) rij(a, 0); }
      laadDeco(); zetVersier(false); toonMunten(); zetNacht(!!hulp.lees('nacht', false));
      const mx = Math.max(...plekken.concat(parken).map(p => Math.abs(p.x))) + 13, mz = Math.max(...plekken.concat(parken).map(p => Math.abs(p.z))) + 9;
      doel.x = doel.z = 0; doel.a = Math.max(mx / Math.min(cam.aspect, 1.6), mz) * 2.1; doel.a = Math.max(48, Math.min(cam.aspect < 1 ? 120 : 200, doel.a));
      Object.assign(kijk, doel); richt();
      bord(ids.length ? 'Tik op een bouwwerk!' : 'Bouw een doos af, dan komt ze hier te staan.', ids.length ? '' : 'Bouwen', '');
      if (winkel) zetVersier(true);
    },
    dicht() { if (open && KWALITEIT.n < 2) opruimen(); open = false; }, // trage toestellen: geheugen vrijmaken voor het bouwen
    // Alleen voor de test
    plekken: () => plekken.map(p => { const v = $('dorpDoek').getBoundingClientRect(); punt.set(p.x, 1, p.z).project(cam); return { id: p.s.id, x: v.left + ((punt.x + 1) / 2) * v.width, y: v.top + ((1 - punt.y) / 2) * v.height }; }),
    naar: (x, z, a = 50) => { Object.assign(doel, { x, z, a }); Object.assign(kijk, doel); richt(); },
    park: (n = 0, dx = 0, dz = 0) => { const v = $('dorpDoek').getBoundingClientRect(); punt.set(parken[n].x + dx, 0, parken[n].z + dz).project(cam); return { x: v.left + ((punt.x + 1) / 2) * v.width, y: v.top + ((1 - punt.y) / 2) * v.height }; },
    info: () => ({ driehoeken: r3.info.render.triangles, tekenbeurten: r3.info.render.calls, nogTeBouwen: werk.length }),
  };
})();
