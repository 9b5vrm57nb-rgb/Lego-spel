{
  const { SETS, PRIJZEN, GROEPEN, maat } = BOUW, { dansStand, sticker, PL, maak, plaats, omtrek, licht, kader, richt, knip, blokPlaatje, sleutel } = BLOK, T = THREE;
  const $ = id => document.getElementById(id);
  const rustig = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // --- Pagina niet laten inzoomen; iPhone en iPad negeren de instelling in de pagina zelf ---
  for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

  // --- Op het beginscherm en zonder internet (sw.js) ---
  let vraagInstallatie = null; const isApp = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); vraagInstallatie = e; $('installeer').hidden = false; });
  addEventListener('appinstalled', () => { vraagInstallatie = null; $('installeer').hidden = true; });
  // Niet in een ingesloten pagina, en tijdens het testen op localhost alleen met ?sw
  if ('serviceWorker' in navigator && window.self === window.top && location.protocol.startsWith('http') && (location.hostname !== 'localhost' || /[?&]sw\b/.test(location.search))) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { $('offline').textContent = 'Klaar: dit toestel kan het spel nu ook zonder internet spelen.'; }).catch(() => {});
  }

  // --- Bewaren op dit toestel ---
  const lees = (k, d) => { try { const v = JSON.parse(localStorage.getItem('bouw.' + k)); return v === null || v === undefined ? d : v; } catch { return d; } };
  const bewaar = (k, v) => { try { localStorage.setItem('bouw.' + k, JSON.stringify(v)); } catch {} };

  // --- Verzameling: welke sets zijn ooit afgewerkt, in volgorde ---
  // Opnieuw bouwen neemt een sticker nooit weg.
  let klaarLijst = lees('klaar', null);
  if (!Array.isArray(klaarLijst)) {
    // Eerste keer: de eerste tien sets waren vroeger korter. Wie ze toen afwerkte, krijgt ook een sticker.
    const vroeger = { dino: 32, raket: 29, eenhoorn: 33, ijskar: 31, kasteel: 30, brandweer: 30, boot: 29, poes: 27, robot: 27, taart: 27 };
    klaarLijst = SETS.filter(s => lees(s.id, 0) >= (vroeger[s.id] || s.stappen.length)).map(s => s.id);
    bewaar('klaar', klaarLijst);
  }
  klaarLijst = klaarLijst.filter((id, i, a) => SETS.some(s => s.id === id) && a.indexOf(id) === i);
  // Muntjes voor het dorp: 10 per nieuwe set, 5 als ze een set helemaal opnieuw bouwt.
  if (typeof lees('munten', null) !== 'number') bewaar('munten', klaarLijst.length * 10);
  try { navigator.storage.persist().catch(() => {}); } catch {} // vraag de browser om dit niet zomaar te wissen
  const stickers = {};
  function stickerVan(s, heb) {
    const [a, b] = s.sticker || s.beweeg.stappen;
    return stickers[s.id + heb] || (stickers[s.id + heb] = sticker(s.stappen.slice(a - 1, b).flatMap(x => x.slice(1)), s.yaw - 6, heb));
  }
  const prijsVan = (p, heb) => stickers['prijs' + p.bij + heb] || (stickers['prijs' + p.bij + heb] = sticker(p.blokken, 24, heb));

  // --- Geluid en stem ---
  let ac;
  function toon(f, wacht = 0, duur = 0.12, soort = 'triangle', hard = 0.2) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wacht;
      o.type = soort; o.frequency.value = f; g.gain.setValueAtTime(hard, t); g.gain.exponentialRampToValueAtTime(0.001, t + duur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + duur);
    } catch {}
  }
  const klik = () => { toon(190, 0, 0.05, 'square', 0.14); toon(780, 0.045, 0.08); };
  const goed = () => [523, 659, 784].forEach((f, i) => toon(f, 0.08 + i * 0.08, 0.16));
  const oeps = () => { toon(260, 0, 0.14); toon(200, 0.12, 0.2); };
  const fanfare = () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => toon(f, i * 0.14, 0.32));
  let stemAan = lees('stem', true), hulpAan = lees('hulp', true);
  function zeg(t) {
    try {
      const s = window.speechSynthesis; if (!s) return;
      s.cancel(); if (!stemAan) return;
      const u = new SpeechSynthesisUtterance(t), v = s.getVoices().filter(v => /^nl/i.test(v.lang));
      u.lang = 'nl-BE'; u.rate = 0.9; const best = v.find(v => /BE/i.test(v.lang)) || v[0]; if (best) u.voice = best;
      s.speak(u);
    } catch {}
  }

  // --- 3D-toneel ---
  const doek = $('doek'), veld = $('veld');
  const r3 = new T.WebGLRenderer({ canvas: doek, antialias: true, alpha: true });
  r3.shadowMap.enabled = KWALITEIT.n > 1; r3.shadowMap.type = T.PCFSoftShadowMap; r3.shadowMap.autoUpdate = false;
  const toneel = new T.Scene(), zon = licht(toneel, true);
  let wakker = 0; const wek = () => { wakker = performance.now() + 300; }; // er is iets veranderd: teken weer op volle snelheid
  const cam = new T.PerspectiveCamera(26, 1, 0.5, 400);
  const vast = new T.Group(), los = new T.Group(), spook = new T.Group(); toneel.add(vast, los, spook);
  const zicht = { mid: new T.Vector3(8, 2, 4), r: 10, yaw: 30, pitch: 30 }, doel = { mid: new T.Vector3(8, 2, 4), r: 10, yaw: 30, pitch: 30 };
  const spookMat = new T.MeshBasicMaterial({ color: '#ffe600', transparent: true, opacity: 0.5, depthTest: false });
  const spookLijn = new T.LineBasicMaterial({ color: '#ff1f6b', depthTest: false, transparent: true });

  let set = null, stap = 0, open = [], sleep = null, gekozen = null, missers = 0, klaar = false, dans = 0, wissel = 0;
  const animaties = [];

  const blokkenTot = n => set.stappen.slice(0, n).flatMap(s => s.slice(1));
  function zetNeer(b, nr, val) {
    const g = plaats(maak(b), b); g.userData.stap = nr; vast.add(g); wek();
    if (val && !rustig) { const y = g.position.y; animaties.push({ t: 0, duur: 0.13, doe: p => { g.position.y = y + 0.7 * (1 - p); }, }); }
  }
  function leeg(g) { wek(); while (g.children.length) g.remove(g.children[0]); }

  function toonSpook() {
    leeg(spook);
    if (klaar || !(hulpAan || missers > 1)) return;
    for (const b of open) {
      const m = maat(b.t), H = m.h * PL, geo = new T.BoxGeometry(m.w, H, m.d);
      const d = new T.Mesh(geo, spookMat), l = new T.LineSegments(new T.EdgesGeometry(geo), spookLijn);
      for (const o of [d, l]) { o.position.set(b.x + m.w / 2, b.y * PL + H / 2, b.z + m.d / 2); o.renderOrder = 5; spook.add(o); }
    }
  }

  function richtDoel() {
    const alle = blokkenTot(Math.min(stap + 1, set.stappen.length));
    const k = kader(stap === 0 || klaar ? alle : alle.slice(1));
    doel.mid.copy(k.mid); doel.r = Math.max(k.r * (klaar ? 1.25 : 1.04), 4.6);
    if (!klaar && stap) { // kleine blokjes: dichterbij, zodat ze met een vinger te raken zijn
      const n = kader(set.stappen[stap].slice(1)), r = Math.min(doel.r, Math.max(n.r * 3.4, 5.4));
      doel.mid.lerp(n.mid, 1 - r / doel.r); doel.r = r;
    }
    if (klaar) doel.mid.y -= cam.aspect < 0.9 ? (k.r * 0.42) / cam.aspect : k.r * 0.3; // ruimte voor de knoppen
    doel.yaw = set.yaw; doel.pitch = 30;
  }

  // Plaatje voor een stap: alles tot nu toe, met een roze rand om wat nieuw is.
  function stapPlaatje(s, i, w, h) {
    const voor = s.stappen.slice(0, i).flatMap(x => x.slice(1)), nieuw = s.stappen[i].slice(1);
    const beeld = i ? voor.slice(1).concat(nieuw) : nieuw;
    return knip(voor, nieuw, w, h, s.yaw, 30, beeld);
  }

  // Het plaatje krijgt de vorm van het vel papier, zodat het zo groot mogelijk is.
  function tekenBlad() {
    const p = $('stapPlaat'), w = p.clientWidth || 400, h = p.clientHeight || 300, f = Math.min(KWALITEIT.n > 1 ? 2 : 1, 1400 / Math.max(w, h));
    p.src = stapPlaatje(set, stap, Math.round(w * f), Math.round(h * f));
  }
  function startStap(praat = true) {
    if (stap >= set.stappen.length) return maakKlaar();
    const [tekst, ...bl] = set.stappen[stap];
    open = bl.slice(); missers = 0; gekozen = null;
    $('stapNr').textContent = stap + 1; $('stapTekst').textContent = tekst;
    tekenBlad(); $('stapPlaat').alt = 'Stap ' + (stap + 1) + ': ' + tekst;
    $('terug').hidden = stap === 0;
    vulBak(); toonSpook(); richtDoel(); balk();
    if (praat) zeg(stap ? tekst : set.verhaal + ' ' + tekst); // het verhaaltje hoort bij het begin
  }
  function balk() {
    const v = $('voortgang'), n = set.stappen.length;
    v.firstElementChild.style.width = (100 * stap) / n + '%'; v.setAttribute('aria-valuemax', n); v.setAttribute('aria-valuenow', stap);
  }

  // De bak: de juiste blokjes, plus foute om te kiezen.
  const naam = b => { const m = maat(b.t); return `${b.c}, ${m.soort} ${m.w} bij ${m.d}`; };
  function vulBak() {
    const nodig = [...new Map(open.map(b => [sleutel(b), b])).values()], keuze = nodig.slice();
    const rest = set.stappen.flatMap(s => s.slice(1)).filter(b => maat(b.t).w < 9);
    for (let i = 0; i < rest.length && keuze.length < 3 && stap > 0; i++) {
      const b = rest[(stap * 7 + i * 5) % rest.length];
      // Niet twee keer bijna hetzelfde: zelfde kleur met zelfde grootte of zelfde ronde vorm is te moeilijk.
      const lijkt = k => { const p = maat(k.t), q = maat(b.t); return k.c === b.c && ([p.w, p.d].sort() + '' === [q.w, q.d].sort() + '' || (p.soort === q.soort && p.soort !== 'blok')); };
      if (!keuze.some(lijkt)) keuze.push(b);
    }
    const draai = stap % keuze.length, rij = keuze.slice(draai).concat(keuze.slice(0, draai));
    $('bak').replaceChildren(...rij.map(b => {
      const k = document.createElement('button'), im = new Image(), n = document.createElement('b');
      k.className = 'blokje'; k.dataset.s = sleutel(b); k.setAttribute('aria-label', naam(b)); im.src = blokPlaatje(b); im.alt = ''; k.append(im, n);
      k.addEventListener('pointerdown', e => pak(e, b, k));
      k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const d = open.find(o => sleutel(o) === sleutel(b)); d ? raak(d) : fout(k); } });
      return k;
    }));
    telBak();
  }
  function telBak() {
    for (const k of $('bak').children) {
      const n = open.filter(b => sleutel(b) === k.dataset.s).length;
      k.lastChild.textContent = n > 1 ? n + '×' : '';
      k.classList.toggle('gekozen', gekozen === k);
    }
  }
  function schud(k, klasse) { k.classList.remove('mis', 'dit'); void k.offsetWidth; k.classList.add(klasse); }
  function fout(k) {
    oeps(); schud(k, 'mis'); missers++;
    if (missers > 1) { const j = [...$('bak').children].find(x => open.some(b => sleutel(b) === x.dataset.s)); if (j) schud(j, 'dit'); }
    zeg('Oeps! Kijk nog eens goed in het boekje.'); toonSpook();
  }

  // --- Slepen ---
  const straal = new T.Raycaster(), vlak = new T.Plane(new T.Vector3(0, 1, 0), 0), punt = new T.Vector3();
  function pak(e, b, k) {
    if (e.button || sleep || klaar || wissel) return;
    e.preventDefault(); toon(420, 0, 0.05);
    if (!open.some(o => sleutel(o) === sleutel(b))) return fout(k);
    gekozen = k; telBak(); begin(e, b, true);
  }
  function begin(e, b, uitBak) {
    const g = maak(b); g.visible = false; los.add(g);
    sleep = { b, g, id: e.pointerId, x0: e.clientX, y0: e.clientY, ver: false, uitBak, raakt: null, hef: e.pointerType === 'touch' ? 46 : 0 };
    beweeg(e);
  }
  function beweeg(e) {
    if (!sleep || e.pointerId !== sleep.id) return;
    if (Math.hypot(e.clientX - sleep.x0, e.clientY - sleep.y0) > 12) sleep.ver = true;
    const v = doek.getBoundingClientRect();
    const in3d = !sleep.uitBak || sleep.ver;
    sleep.g.visible = in3d; if (!in3d) return;
    straal.setFromCamera({ x: ((e.clientX - v.left) / v.width) * 2 - 1, y: 1 - ((e.clientY - sleep.hef - v.top) / v.height) * 2 }, cam);
    const m = maat(sleep.b.t); let best = null;
    for (const o of open) {
      if (sleutel(o) !== sleutel(sleep.b)) continue;
      vlak.constant = -(o.y + m.h / 2) * PL;
      if (!straal.ray.intersectPlane(vlak, punt)) continue;
      const x = punt.x - m.w / 2, z = punt.z - m.d / 2, a = Math.hypot(x - o.x, z - o.z);
      if (!best || a < best.a) best = { o, a, x, z };
    }
    if (!best) return;
    const grens = Math.max(1.3, Math.min(m.w, m.d) * 0.6), raakt = best.a < grens;
    if (raakt && !sleep.raakt) toon(620, 0, 0.04);
    sleep.raakt = raakt ? best.o : null;
    if (raakt) sleep.g.position.set(best.o.x, best.o.y * PL + 0.3, best.o.z);
    else sleep.g.position.set(best.x, best.o.y * PL + 0.5, best.z);
  }
  function los3(e, stop) {
    if (!sleep || e.pointerId !== sleep.id) return;
    if (!stop) beweeg(e);
    const s = sleep; sleep = null; los.remove(s.g); wek();
    if (stop) return;
    if (s.uitBak && !s.ver) return; // alleen getikt: blokje blijft gekozen
    if (s.raakt) return raak(s.raakt);
    const v = $('bak').getBoundingClientRect();
    if (e.clientY > v.top && e.clientX > v.left && e.clientX < v.right) return; // teruggelegd
    oeps(); missers++; zeg('Bijna! Probeer nog eens.'); toonSpook();
  }
  function raak(b) {
    if (klaar || wissel) return;
    open = open.filter(o => o !== b); zetNeer(b, stap + 1, true); klik(); missers = 0;
    if (!open.some(o => gekozen && sleutel(o) === gekozen.dataset.s)) gekozen = null;
    if (open.length) { toonSpook(); return telBak(); }
    telBak(); leeg(spook); goed(); stap++; bewaar(set.id, stap); balk();
    wissel = setTimeout(() => { wissel = 0; startStap(); }, 550);
  }

  // Draaien: vinger over het bouwwerk. Met een gekozen blokje: tik om het te plaatsen.
  let draai = null;
  doek.addEventListener('pointerdown', e => {
    if (sleep || draai) return;
    draai = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
    try { doek.setPointerCapture(e.pointerId); } catch {}
  });
  addEventListener('pointermove', e => {
    beweeg(e);
    if (draai && e.pointerId === draai.id) {
      doel.yaw -= (e.clientX - draai.x) * 0.4; doel.pitch = Math.max(8, Math.min(75, doel.pitch + (e.clientY - draai.y) * 0.25));
      draai.x = e.clientX; draai.y = e.clientY;
    }
  });
  function eind(e, stop) {
    if (draai && e.pointerId === draai.id) {
      const tik = Math.hypot(e.clientX - draai.x0, e.clientY - draai.y0) < 10; draai = null;
      if (tik && !stop && gekozen && !wissel) { const b = open.find(o => sleutel(o) === gekozen.dataset.s); if (b) { begin(e, b, false); sleep.hef = 0; } }
    }
    los3(e, stop);
  }
  addEventListener('pointerup', e => eind(e)); addEventListener('pointercancel', e => eind(e, true));
  doek.addEventListener('wheel', e => { e.preventDefault(); doel.r = Math.max(3, Math.min(22, doel.r * (1 + e.deltaY * 0.001))); }, { passive: false });

  // --- Klaar! ---
  let extraZin = '';
  function maakKlaar() {
    klaar = true; open = []; leeg(spook); $('bouwen').classList.add('klaar'); $('feest').hidden = false;
    $('feest').querySelector('h2').textContent = set.klaar; balk();
    const nieuw = !klaarLijst.includes(set.id); if (nieuw) { klaarLijst.push(set.id); bewaar('klaar', klaarLijst); }
    const prijs = nieuw && PRIJZEN.find(p => p.bij === klaarLijst.length), bel = $('beloning'), [im, im2] = bel.querySelectorAll('img');
    bel.hidden = false; bel.querySelector('span').textContent = prijs ? 'Twee nieuwe stickers!' : nieuw ? 'Nieuwe sticker!' : 'Jouw sticker';
    im.src = stickerVan(set, true); im2.hidden = !prijs; if (prijs) im2.src = prijsVan(prijs, true);
    const her = !nieuw && lees('her', []).includes(set.id), erbij = nieuw ? 10 : her ? 5 : 0, mt = bel.querySelector('.munt');
    if (erbij) bewaar('munten', lees('munten', 0) + erbij);
    if (her || nieuw) bewaar('her', lees('her', []).filter(i => i !== set.id));
    mt.hidden = !erbij; mt.textContent = '+' + erbij;
    extraZin = prijs ? ' Je krijgt ook een speciale sticker: ' + prijs.naam + '!' : nieuw ? ' Je hebt een nieuwe sticker en tien muntjes!' : her ? ' Je krijgt vijf muntjes!' : ''; maatDoek(); richtDoel(); vier();
  }
  function vier() {
    dans = 0.0001; fanfare(); zeg(set.klaar + extraZin); extraZin = '';
    if (rustig) return;
    const kl = ['#e8312a', '#ffd21f', '#35ad4a', '#2f7bea', '#ff7fb5', '#ffffff'];
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('i'); s.className = 'snipper';
      s.style.cssText = `left:${Math.random() * 100}%;background:${kl[i % 6]};animation-delay:${Math.random() * 1.4}s;--dx:${Math.random() * 160 - 80}px;--r:${Math.random() * 1400 - 700}deg`;
      document.body.append(s); s.addEventListener('animationend', () => s.remove());
    }
  }
  function dansPas(dt) {
    dans += dt;
    const [a, b] = set.beweeg.stappen, v = dansStand(set.beweeg.hoe, dans); if (v.klaar) dans = 0;
    for (const g of vast.children) if (g.userData.stap >= a && g.userData.stap <= b) { g.userData.p = g.userData.p || g.position.clone(); g.position.set(g.userData.p.x + v.x, g.userData.p.y + v.y, g.userData.p.z); }
    if (dans) doel.yaw += dt * 20;
  }

  // --- Tekenlus ---
  function maatDoek() {
    const w = veld.clientWidth, h = veld.clientHeight; if (!w || !h) return;
    r3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wek();
  }
  const kwaliteit = () => { r3.setPixelRatio(KWALITEIT.scherp(2)); zon.castShadow = KWALITEIT.n > 1; maatDoek(); }; kwaliteit(); KWALITEIT.bij.push(kwaliteit);
  doek.addEventListener('webglcontextrestored', wek);
  const kijkMaat = new ResizeObserver(maatDoek); kijkMaat.observe(veld);
  let bladWacht; addEventListener('resize', () => { clearTimeout(bladWacht); bladWacht = setTimeout(() => { if (set && !klaar && !$('bouwen').hidden) tekenBlad(); }, 200); });
  let vorige = 0, laatst = 0, getekend = false;
  function lus(nu) {
    requestAnimationFrame(lus);
    const dt = Math.min((nu - vorige) / 1000, 0.05); if (getekend) KWALITEIT.meet(nu - vorige); vorige = nu; getekend = false;
    if (!set || $('bouwen').hidden) return;
    const f = rustig ? 1 : 1 - Math.exp(-dt * 6);
    zicht.mid.lerp(doel.mid, f); for (const k of ['r', 'yaw', 'pitch']) zicht[k] += (doel[k] - zicht[k]) * f;
    for (let i = animaties.length; i--;) { const a = animaties[i]; a.t += dt; a.doe(Math.min(a.t / a.duur, 1)); if (a.t >= a.duur) animaties.splice(i, 1); }
    if (dans && !rustig) dansPas(dt);
    // Staat alles stil? Dan volstaan 20 beelden per seconde. Dat spaart de batterij.
    const actief = nu < wakker || animaties.length || dans || sleep || zicht.mid.distanceTo(doel.mid) + Math.abs(zicht.r - doel.r) + (Math.abs(zicht.yaw - doel.yaw) + Math.abs(zicht.pitch - doel.pitch)) * 0.05 > 0.004;
    if (!actief && nu - laatst < 50) return;
    laatst = nu; getekend = true; r3.shadowMap.needsUpdate = !!actief;
    spookMat.opacity = rustig ? 0.5 : 0.42 + 0.22 * Math.sin(nu / 230);
    richt(cam, zicht.mid, zicht.r, zicht.yaw, zicht.pitch);
    r3.render(toneel, cam);
  }
  requestAnimationFrame(lus);

  // --- Schermen, met de hash: #dino bouwt, #dino-boek toont het boekje ---
  function kleurSet(el, s) { el.style.setProperty('--set', s.kleur); el.style.setProperty('--donker', s.donker); }
  function laadSet(s) {
    KWALITEIT.opnieuw(); set = s; klaar = false; dans = 0; sleep = null; clearTimeout(wissel); wissel = 0; animaties.length = 0; leeg(vast); leeg(los);
    $('bouwen').classList.remove('klaar'); $('feest').hidden = $('beloning').hidden = true;
    stap = Math.max(0, Math.min(lees(s.id, 0) | 0, s.stappen.length));
    for (let i = 0; i < stap; i++) for (const b of s.stappen[i].slice(1)) zetNeer(b, i + 1);
    maatDoek(); startStap(); zicht.mid.copy(doel.mid); for (const k of ['r', 'yaw', 'pitch']) zicht[k] = doel[k];
  }
  // Teken een doos pas als ze bijna in beeld is: zo opent het beginscherm vlot, ook met veel sets.
  const teTekenen = [];
  // Wat nu in beeld is, gaat voor.
  const inBeeld = k => { if (!k.getBoundingClientRect) return true; const b = k.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  function tekenRij() { const t = performance.now(); while (teTekenen.length && performance.now() - t < 24) teTekenen.splice(Math.max(0, teTekenen.findIndex(inBeeld)), 1)[0].tekenDoos(); if (teTekenen.length) requestAnimationFrame(tekenRij); }
  const teken = k => { if (teTekenen.push(k) === 1) requestAnimationFrame(tekenRij); };
  const kijkDoos = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { kijkDoos.unobserve(e.target); teken(e.target); } }, { rootMargin: KWALITEIT.n > 1 ? '500px' : '200px' });
  function toonDozen() {
    $('telMunt').textContent = lees('munten', 0);
    $('tel').textContent = klaarLijst.length + '/' + SETS.length;
    kijkDoos.disconnect(); teTekenen.length = 0;
    const groep = GROEPEN.find(g => g.id === lees('groep', '')), bezig = s => { const n = lees(s.id, 0); return n > 0 && n < s.stappen.length; };
    const keuze = [null, ...GROEPEN].map(g => {
      const k = document.createElement('button'), t = document.createElement('span'); t.textContent = g ? g.naam : 'Alles';
      k.dataset.id = g ? g.id : ''; k.style.setProperty('--set', g ? g.kleur : '#2a1c4a'); k.setAttribute('aria-pressed', g === (groep || null));
      if (g) { const im = new Image(); im.alt = ''; teken({ tekenDoos: () => { im.src = stickerVan(SETS.find(s => s.id === g.plaatje), true); } }); k.append(im); }
      else k.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2" fill="#e8312a"/><rect x="13" y="3" width="8" height="8" rx="2" fill="#ffb800"/><rect x="3" y="13" width="8" height="8" rx="2" fill="#2f9e44"/><rect x="13" y="13" width="8" height="8" rx="2" fill="#2f7bea"/></svg>';
      k.append(t); k.addEventListener('click', () => { bewaar('groep', k.dataset.id); toon(520, 0, 0.06); zeg(t.textContent); toonDozen(); $('groepen').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); });
      return k;
    });
    $('groepen').replaceChildren(...keuze);
    // Eerst waar ze aan bezig is, dan de rest per groep
    const van = g => g.sets.map(id => SETS.find(s => s.id === id)), alle = groep ? van(groep) : SETS, open = alle.filter(bezig);
    const vakken = [...(open.length ? [['Verder bouwen', open]] : []), ...(groep ? [groep] : GROEPEN).map(g => [g.naam, van(g).filter(s => !open.includes(s))])].filter(([, l]) => l.length);
    $('dozen').replaceChildren(...vakken.map(([titel, lijst]) => {
      const vak = document.createElement('section'), h = document.createElement('h2'), rooster = document.createElement('div'); h.textContent = titel; rooster.className = 'rooster';
      rooster.append(...lijst.map(doos)); vak.append(h, rooster); return vak;
    }));
    for (const k of document.querySelectorAll('.doos')) kijkDoos.observe(k);
  }
  function doos(s) {
    const k = document.createElement('button'), n = lees(s.id, 0); k.className = 'doos'; kleurSet(k, s);
    k.innerHTML = '<span class="plaat"><img alt=""></span><span class="naam"><strong></strong></span>';
    k.tekenDoos = () => { s.foto = s.foto || knip(s.stappen.flatMap(x => x.slice(1)), [], ...(KWALITEIT.n > 2 ? [900, 640] : [540, 384]), s.yaw - 6, 20, null, 0.86); k.querySelector('img').src = s.foto; };
    k.querySelector('strong').textContent = s.naam;
    if (n > 0) { const b = document.createElement('span'); b.className = 'bezig'; b.textContent = n >= s.stappen.length ? 'Klaar!' : `Stap ${n + 1}`; k.append(b); }
    k.addEventListener('click', () => { location.hash = s.id; });
    return k;
  }
  function toonBoek(s) {
    $('boekNaam').textContent = s.naam;
    const tel = new Map(); for (const b of s.stappen.flatMap(x => x.slice(1))) { const k = sleutel(b), o = tel.get(k); o ? o.n++ : tel.set(k, { b, n: 1 }); }
    const deel = ({ b, n }, el) => { const f = document.createElement(el), i = new Image(), t = document.createElement('b'); i.src = blokPlaatje(b); i.alt = naam(b); t.textContent = n + '×'; f.append(i, t); return f; };
    $('onderdelen').replaceChildren(...[...tel.values()].map(x => deel(x, 'figure')));
    $('stappen').replaceChildren(...s.stappen.map(([tekst, ...bl], i) => {
      const li = document.createElement('li'), nr = document.createElement('b'), im = new Image(), p = document.createElement('p'), d = document.createElement('div');
      nr.textContent = i + 1; im.src = stapPlaatje(s, i, 480, 360); im.alt = ''; p.textContent = tekst; d.className = 'nodig';
      const m = new Map(); for (const b of bl) { const k = sleutel(b), o = m.get(k); o ? o.n++ : m.set(k, { b, n: 1 }); }
      d.append(...[...m.values()].map(x => deel(x, 'span'))); li.append(nr, im, p, d); return li;
    }));
  }
  // Teken iets pas als het bijna in beeld is.
  function toonStickers() {
    kijkDoos.disconnect(); teTekenen.length = 0;
    const n = klaarLijst.length, volgende = PRIJZEN.find(p => p.bij > n);
    $('stand').textContent = `Je hebt ${n} van de ${SETS.length} stickers.` + (volgende ? ` Nog ${volgende.bij - n} voor een speciale sticker!` : ' Je hebt ze allemaal!');
    const plek = (heb, naam, teken, tik) => {
      const k = document.createElement('button'), im = new Image(), t = document.createElement('span');
      k.className = 'plek' + (heb ? ' heb' : ''); im.alt = ''; t.textContent = naam; k.append(im, t);
      k.tekenDoos = () => { im.src = teken(); };
      k.addEventListener('click', () => { if (!heb) return tik(); k.classList.remove('wiebel'); void k.offsetWidth; k.classList.add('wiebel'); goed(); zeg(naam); });
      return k;
    };
    $('plakken').replaceChildren(...SETS.map(s => { const heb = klaarLijst.includes(s.id); return plek(heb, s.naam, () => stickerVan(s, heb), () => { location.hash = s.id; }); }));
    $('prijzen').replaceChildren(...PRIJZEN.map(p => { const heb = n >= p.bij; return plek(heb, heb ? p.naam : p.bij + ' sets', () => prijsVan(p, heb), () => zeg(`Bouw ${p.bij} sets voor deze sticker.`)); }));
    for (const k of document.querySelectorAll('.plek')) kijkDoos.observe(k);
  }
  // --- Bewaren en overzetten ---
  const DN = DORP.DECO.map(d => d.id);
  const staatNu = () => ({ stap: SETS.map(s => lees(s.id, 0) | 0), klaar: klaarLijst.map(id => SETS.findIndex(s => s.id === id)), munten: lees('munten', 0), deco: lees('deco', []).map(d => [DN.indexOf(d.i), d.x, d.z]).filter(d => d[0] >= 0) });
  let voorstel = null;
  function neemOver(st) {
    bewaar('vorig', BEWAAR.codeer(staatNu()));
    SETS.forEach((s, i) => bewaar(s.id, Math.min(st.stap[i] || 0, s.stappen.length)));
    bewaar('klaar', st.klaar.filter(i => SETS[i]).map(i => SETS[i].id)); bewaar('munten', st.munten); bewaar('her', []);
    bewaar('deco', st.deco.filter(d => DN[d[0]]).map(([i, x, z]) => ({ i: DN[i], x, z })));
    // replaceState: zo opent het oude dorp niet nog even, want dat zou de nieuwe versiering verschuiven
    history.replaceState(null, '', location.pathname + location.search + '#dorp'); location.reload();
  }
  function stelVoor(tekst) {
    voorstel = BEWAAR.decodeer(tekst); $('vraag').hidden = !voorstel;
    $('plakMelding').textContent = voorstel ? '' : 'Deze code klopt niet. Kijk of je alles gekopieerd hebt.';
    if (!voorstel) return;
    const n = voorstel.klaar.length, tel = k => (k === 1 ? '1 afgewerkte set' : k + ' afgewerkte sets');
    $('vraagTekst').textContent = `Het nieuwe dorp heeft ${tel(n)} en ${voorstel.munten} muntjes. Het dorp op dit toestel, met ${tel(klaarLijst.length)}, wordt vervangen.`;
    $('vraag').scrollIntoView({ block: 'center' });
  }
  function toonBewaren(code) {
    const c = BEWAAR.codeer(staatNu()), los = window.self !== window.top, link = location.href.split('#')[0].split('?')[0] + '#over-' + c;
    $('code').value = los ? c : link; $('kopieMelding').textContent = $('plakMelding').textContent = ''; $('plak').value = ''; $('vraag').hidden = true; voorstel = null;
    $('qr').hidden = los; if (los) $('qrUitleg').textContent = 'Kopieer deze code en plak hem in het spel op het andere toestel.';
    else { const q = qrcode(0, 'L'); q.addData(link); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }); }
    $('vorige').hidden = !lees('vorig', null);
    if (code) stelVoor(code);
  }
  let thuisHoogte = 0; // waar ze was in de lijst met dozen
  function route() {
    if (!$('thuis').hidden) thuisHoogte = scrollY;
    const over = /^#over-(.+)$/.exec(location.hash);
    if (over) history.replaceState(null, '', location.pathname + location.search + '#bewaren');
    const [id, deel] = location.hash.slice(1).split('-'), s = SETS.find(x => x.id === id);
    const dorp = id === 'dorp' || id === 'winkel', boekje = id === 'stickers', opslag = id === 'bewaren';
    $('bewaren').hidden = !opslag;
    $('dorp').hidden = !dorp; $('stickers').hidden = !boekje; DORP.dicht();
    $('thuis').hidden = !!s || dorp || boekje || opslag; $('boek').hidden = !(s && deel); $('bouwen').hidden = !s || !!deel;
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch {}
    if (sleep) { los.remove(sleep.g); sleep = null; }
    scrollTo(0, 0);
    if (!s) { clearTimeout(wissel); wissel = 0; set = null; if (dorp) return DORP.open(klaarLijst, { zeg, goed, oeps, klik, rustig, lees, bewaar }, id === 'winkel'); if (opslag) return toonBewaren(over && over[1]); if (boekje) return toonStickers(); toonDozen(); return scrollTo(0, thuisHoogte); }
    kleurSet($(deel ? 'boek' : 'bouwen'), s); deel ? toonBoek(s) : laadSet(s);
  }
  addEventListener('hashchange', route);

  // Vernieuwen: haal elk bestand opnieuw op, voorbij het geheugen van de browser, en herlaad dan.
  $('vernieuw').onclick = async () => {
    const k = $('vernieuw'), tekst = k.querySelector('span'), balkje = k.querySelector('i');
    const alles = ['index.html', 'style.css', 'toestel.js', 'sets.js', 'bricks.js', 'bewaar.js', 'dorp.js', 'app.js', location.pathname]; let n = 0;
    k.disabled = true; tekst.textContent = 'Even wachten...';
    const klaarMet = await Promise.all(alles.map(async f => {
      let ok = false; try { ok = (await fetch(f, { cache: 'reload' })).ok; } catch {}
      balkje.style.transform = `scaleX(${++n / alles.length})`; return ok;
    }));
    if (klaarMet.some(Boolean)) { try { (await navigator.serviceWorker.getRegistration()).update().catch(() => {}); } catch {} return location.reload(); }
    tekst.textContent = 'Geen internet. Probeer straks nog eens.'; balkje.style.transform = ''; k.disabled = false;
  };
  $('naarHuis').onclick = $('andere').onclick = () => { location.hash = ''; };
  const ga = (h, ...k) => k.forEach(i => { $(i).onclick = () => { location.hash = h; }; });
  ga('dorp', 'naarDorp', 'feestDorp', 'stickersDorp'); ga('winkel', 'naarWinkel'); ga('stickers', 'naarStickers', 'beloning', 'dorpStickers'); ga('', 'dorpUit', 'stickersUit', 'bewarenUit');
  $('kopieer').onclick = async () => {
    try { await navigator.clipboard.writeText($('code').value); $('kopieMelding').textContent = 'Gekopieerd!'; }
    catch { $('code').focus(); $('code').select(); $('kopieMelding').textContent = 'Kopieer de geselecteerde tekst hieronder.'; }
  };
  $('installeren').hidden = isApp || window.self !== window.top;
  $('installeer').onclick = () => { if (vraagInstallatie) vraagInstallatie.prompt(); vraagInstallatie = null; $('installeer').hidden = true; };
  $('gebruik').onclick = () => stelVoor($('plak').value);
  $('vraagJa').onclick = () => voorstel && neemOver(voorstel);
  $('vraagNee').onclick = () => { voorstel = null; $('vraag').hidden = true; };
  $('vorigeTerug').onclick = () => stelVoor(lees('vorig', ''));
  $('naarBoek').onclick = () => { location.hash = set.id + '-boek'; };
  $('boekDicht').onclick = () => { location.hash = location.hash.slice(1).split('-')[0]; };
  $('nogEens').onclick = () => { if (!dans || rustig) vier(); };
  $('opnieuw').onclick = () => { bewaar(set.id, 0); if (!lees('her', []).includes(set.id)) bewaar('her', [...lees('her', []), set.id]); laadSet(set); };
  $('terug').onclick = () => { if (!wissel && stap > 0) { bewaar(set.id, stap - 1); const { yaw, pitch } = zicht; laadSet(set); zicht.yaw = yaw; zicht.pitch = pitch; } };
  const knopStand = () => { $('stem').setAttribute('aria-pressed', stemAan); $('hulp').setAttribute('aria-pressed', hulpAan); };
  $('stem').onclick = () => { stemAan = !stemAan; bewaar('stem', stemAan); knopStand(); zeg(klaar ? set.klaar : set.stappen[stap][0]); };
  $('hulp').onclick = () => { hulpAan = !hulpAan; bewaar('hulp', hulpAan); knopStand(); missers = 0; toonSpook(); };
  $('blad').onclick = () => { if (set && !klaar) zeg(set.stappen[stap][0]); };
  $('afdruk').hidden = window.self !== window.top; $('afdruk').onclick = () => window.print();
  knopStand(); route(); window.BOUW_KLAAR = true; if ($('teOud')) $('teOud').remove();

  // Alleen voor de test: waar op het scherm moet het volgende blokje heen?
  window.TESTPLEK = () => {
    const b = open[0]; if (!b || wissel) return null;
    const m = maat(b.t), v = doek.getBoundingClientRect(), p = new T.Vector3(b.x + m.w / 2, (b.y + m.h / 2) * PL, b.z + m.d / 2).project(cam);
    return { s: sleutel(b), x: v.left + ((p.x + 1) / 2) * v.width, y: v.top + ((1 - p.y) / 2) * v.height, stap, rust: Math.abs(zicht.r - doel.r) + zicht.mid.distanceTo(doel.mid) + Math.abs(zicht.yaw - doel.yaw) < 0.3 };
  };
}
