// Speelt elke set helemaal uit door elk blokje echt te slepen (of te tikken).
// Gebruik: node test/speel.js <naam van een set|regels|verzamel|groepen|versier|lichtjes|overzet|offline|zoom|oud|kwaliteit> [map voor schermafbeeldingen]
// Start ze gerust naast elkaar; raket draait met animaties aan, de rest zonder (sneller).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const map = process.env.MAP || path.join(__dirname, '..'), wie = process.argv[2], uit = process.argv[3];
const soort = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(map, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': soort[path.extname(f)] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise(k => srv.listen(0, k));
  const url = `http://localhost:${srv.address().port}/`, br = await chromium.launch(), fouten = [];
  const foto = (p, n) => uit && p.screenshot({ path: path.join(uit, n + '.png') });
  const nieuw = async (w, h) => {
    const c = await br.newContext({ viewport: { width: w, height: h }, reducedMotion: wie === 'raket' ? 'no-preference' : 'reduce' });
    await c.route(/^https:/, r => r.abort());
    if (uit && wie !== 'kwaliteit') await c.addInitScript(() => { window.BOUW_NIVEAU = 3; }); // schermafbeeldingen in volle kwaliteit
    const p = await c.newPage(); p.on('pageerror', e => fouten.push(e.message)); await p.goto(url); return p;
  };
  const maten = { dino: [1024, 768], raket: [390, 780], eenhoorn: [820, 1100], ijskar: [1280, 720], kasteel: [844, 390], brandweer: [900, 650], boot: [390, 700], poes: [768, 900], robot: [900, 650], taart: [390, 700], trein: [900, 650], olifant: [768, 900], boerderij: [900, 650], zeemeermin: [390, 700], speeltuin: [900, 650], heli: [900, 650], draak: [768, 900], pinguin: [390, 700], race: [900, 650], graaf: [900, 650], sneeuwpop: [390, 700], giraf: [768, 900], kabouter: [900, 650], vuurtoren: [390, 700], uil: [900, 650], ziekenwagen: [900, 650], koets: [900, 650], duikboot: [390, 700], schildpad: [768, 900], camper: [900, 650], leeuw: [390, 700], kikker: [900, 650], vliegtuig: [900, 650], poppenhuis: [768, 900], krokodil: [900, 650], tractor: [900, 650], hond: [768, 900], flamingo: [390, 700], walvis: [900, 650], spookhuis: [900, 650], vuilniswagen: [900, 650], ufo: [390, 700], pizzeria: [768, 900], kameel: [900, 650], bijen: [900, 650], molen: [900, 650], boomhut: [768, 900], school: [900, 650], heks: [390, 700], fee: [900, 650], ridder: [900, 650], paashaas: [390, 700], maanbasis: [900, 650], ballon: [768, 900], vlinder: [900, 650] };
  if (wie === 'regels') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const p = await nieuw(1200, 900); await foto(p, 'thuis'); await foto(await nieuw(390, 780), 'thuis-smal');
    await p.evaluate(() => { localStorage.setItem('bouw.dino', 13); location.hash = 'dino'; }); await p.waitForSelector('.blokje');
    const nu = () => p.evaluate(() => TESTPLEK()), sleep = async (sel, x, y) => { const v = await p.locator(sel).first().boundingBox(); await p.mouse.move(v.x + 40, v.y + 40); await p.mouse.down(); await p.mouse.move(x, y, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(800); };
    let t = await nu(); eis(t.stap === 13, 'gaat verder waar ze gestopt was');
    await sleep(`.blokje:not([data-s="${t.s}"])`, t.x, t.y); eis((await nu()).stap === 13, 'fout blokje telt niet');
    await sleep(`.blokje[data-s="${t.s}"]`, t.x + 330, t.y + 200); eis((await nu()).stap === 13, 'foute plek telt niet');
    t = await nu(); await sleep(`.blokje[data-s="${t.s}"]`, t.x + 12, t.y + 8); eis((await nu()).stap === 14, 'ongeveer juist is goed genoeg');
    await p.click('#terug'); eis((await nu()).stap === 13, 'stap terug werkt');
    await p.reload(); await p.waitForSelector('.blokje'); eis((await nu()).stap === 13, 'blijft bewaard na herladen');
    await p.click('#naarHuis'); await Promise.all([p.waitForEvent('load'), p.click('#vernieuw')]); await p.waitForSelector('.doos .bezig');
    eis(await p.locator('.doos').count() === require('../sets.js').SETS.length, 'vernieuwen herlaadt en houdt de voortgang');
  }
  if (wie === 'verzamel') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const { SETS: sets, PRIJZEN: prijzen } = require('../sets.js'), laad = async (w, h, data) => { const p = await nieuw(w, h); await p.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem('bouw.' + k, JSON.stringify(d[k])); }, data); await p.reload(); return p; };
    const naar = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(900); };
    // Kind dat al speelde voor het stickerboek bestond: dino was toen klaar bij stap 32, trein nog 1 stap te gaan.
    const p = await laad(390, 700, { dino: 32, trein: 40, poes: 5 });
    await naar(p, 'stickers'); eis(await p.locator('#plakken .heb').count() === 1, 'vroeger afgewerkte set geeft een sticker'); await foto(p, 'stickers-smal');
    await naar(p, 'trein'); const t = await p.evaluate(() => TESTPLEK()); await p.locator(`.blokje[data-s="${t.s}"]`).press('Enter'); await p.waitForSelector('#beloning:not([hidden])');
    eis(await p.locator('#beloning span').textContent() === 'Nieuwe sticker!', 'set afwerken geeft een nieuwe sticker'); await foto(p, 'beloning');
    await p.click('#opnieuw'); await p.click('#naarHuis'); await p.waitForTimeout(900); eis(await p.locator('#tel').textContent() === '2/' + sets.length, 'opnieuw bouwen houdt de sticker');
    const rij = pg => pg.evaluate(() => { return getComputedStyle(document.querySelector('.rooster')).gridTemplateColumns.split(' ').length; });
    eis(await rij(p) === 2, 'telefoon: 2 dozen op een rij'); await p.setViewportSize({ width: 820, height: 1100 }); eis(await rij(p) === 3, 'tablet: 3 dozen op een rij'); await p.waitForTimeout(900); eis(await p.evaluate(() => [...document.querySelectorAll('.verzamel button')].every(k => { const r = [...k.children].map(c => c.getBoundingClientRect()), b = k.getBoundingClientRect(); return r.every((q, i) => q.left >= b.left && q.right <= b.right && r.every((w, j) => j <= i || q.bottom <= w.top + 1 || q.right <= w.left + 1)); })), 'knoppen overlappen niet op een tablet'); await foto(p, 'thuis-tablet'); await p.setViewportSize({ width: 390, height: 700 }); await p.waitForTimeout(300);
    await foto(p, 'thuis-smal'); await p.reload(); await naar(p, 'dorp'); await foto(p, 'dorp-klein');
    eis(await p.evaluate(() => DORP.plekken().length) === 4, 'dorp heeft een plein, twee sets en een lege plek');
    const w = await p.evaluate(() => DORP.plekken().find(x => x.id === 'trein')); await p.mouse.click(w.x, w.y);
    eis(await p.locator('#bord strong').textContent() === 'Trein Tsjoek', 'tikken in het dorp toont de naam');
    // Bijna alles klaar: de laatste set geeft twee stickers en een vol dorp.
    const q = await laad(1024, 768, { klaar: sets.slice(0, -1).map(s => s.id), [sets.at(-1).id]: sets.at(-1).stappen.length - 1 });
    await naar(q, sets.at(-1).id); for (let i = 0; i < 4; i++) { const u = await q.evaluate(() => TESTPLEK()); if (!u) break; await q.locator(`.blokje[data-s="${u.s}"]`).press('Enter'); }
    await q.waitForSelector('#beloning:not([hidden])'); eis(await q.locator('#beloning img:visible').count() === 2, 'de laatste set geeft ook een speciale sticker'); await foto(q, 'beloning-25');
    await naar(q, 'stickers'); eis(await q.locator('.heb').count() === sets.length + prijzen.length, 'alle stickers verzameld'); await q.locator('#prijzen').scrollIntoViewIfNeeded(); await q.waitForFunction(n => document.querySelectorAll('#prijzen img[src^="data:image"]').length === n, prijzen.length, { timeout: 8000 }).catch(() => {}); eis(await q.locator('#prijzen img[src^="data:image"]').count() === prijzen.length, 'speciale stickers verschijnen bij het scrollen'); if (uit) await q.screenshot({ path: path.join(uit, 'stickers.png'), fullPage: true });
    const t0 = Date.now(); await naar(q, 'dorp'); eis(await q.evaluate(() => DORP.plekken().length) === sets.length + 1, 'vol dorp heeft alle sets en een plein'); console.log('dorp', JSON.stringify(await q.evaluate(() => DORP.info())), Date.now() - t0, 'ms'); await foto(q, 'dorp-vol');
    await q.mouse.move(500, 400); await q.mouse.wheel(0, -900); await q.mouse.down(); await q.mouse.move(650, 480, { steps: 3 }); await q.mouse.up(); await q.waitForTimeout(500); await foto(q, 'dorp-dichtbij');
  }
  if (wie === 'versier') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const sets = require('../sets.js').SETS, wacht = (p, n = 700) => p.waitForTimeout(n), ls = (p, k) => p.evaluate(x => JSON.parse(localStorage.getItem('bouw.' + x)), k);
    const p = await nieuw(800, 560); await p.evaluate(d => { localStorage.clear(); localStorage.setItem('bouw.klaar', JSON.stringify(d)); location.hash = 'dorp'; }, sets.slice(5, 25).map(s => s.id)); await p.reload(); await wacht(p, 1500);
    eis(await p.locator('#munten').textContent() === '200', 'eerder gebouwde sets geven muntjes');
    await p.click('#versier'); await wacht(p); await p.evaluate(() => DORP.naar(22, 3, 46));
    const sleep = async (id, dx, dz) => { const k = p.locator(`#winkel [data-id=${id}]`); await k.scrollIntoViewIfNeeded(); const b = await k.boundingBox(), d = await p.evaluate(a => DORP.park(0, ...a), [dx, dz]); await p.mouse.move(b.x + 50, b.y + 50); await p.mouse.down(); await p.mouse.move(b.x + 50, b.y - 60, { steps: 2 }); await p.mouse.move(d.x, d.y, { steps: 3 }); await p.mouse.up(); await wacht(p, 250); };
    await sleep('molen', -5, 1); eis(await p.locator('#munten').textContent() === '180', 'draaimolen kost 20 muntjes');
    await sleep('fontein', -5, 1); eis((await ls(p, 'deco')).length === 1, 'niet bovenop iets anders');
    for (const [i, x, z] of [['fontein', 5, -1], ['lamp', 0, 3], ['bank', 1, -2], ['appel', 0.5, 0.9], ['lamp', 8, 4], ['bloembed', 4, 4]]) await sleep(i, x, z);
    const n = (await ls(p, 'deco')).length; eis(n >= 5, 'versiering blijft staan (' + n + ')'); await foto(p, 'versieren');
    // tikken op het blokje en dan in het park
    const voor = +(await p.locator('#munten').textContent()), b = await p.locator('#winkel [data-id=bloem]'); await b.scrollIntoViewIfNeeded(); await b.click(); const d = await p.evaluate(() => DORP.park(0, -8, -4)); await p.mouse.click(d.x, d.y); await wacht(p, 300);
    eis(+(await p.locator('#munten').textContent()) === voor - 2, 'tikken en dan in het park tikken werkt ook');
    const m = (await ls(p, 'deco')).findIndex(o => o.i === 'molen'), van = await p.evaluate(() => DORP.park(0, -5, 1)); await p.mouse.click(van.x, van.y); await p.click('#bord button'); await wacht(p, 300);
    eis(m >= 0 && !(await ls(p, 'deco')).some(o => o.i === 'molen') && +(await p.locator('#munten').textContent()) === voor + 18, 'weghalen geeft de muntjes terug');
    const lamp = (await ls(p, 'deco')).find(o => o.i === 'bloem'), a1 = await p.evaluate(() => DORP.park(0, -8, -4)), a2 = await p.evaluate(() => DORP.park(0, -6, 2)); await p.mouse.move(a1.x, a1.y - 6); await p.mouse.down(); await p.mouse.move(a2.x, a2.y, { steps: 4 }); await p.mouse.up(); await wacht(p, 300);
    const na = (await ls(p, 'deco')).find(o => o.i === 'bloem'); eis(na.x !== lamp.x && na.z !== lamp.z, 'verslepen van iets dat er al staat');
    // overal: langs de straat, bij een huisje en in het bos; niet op een bouwwerk of waar auto's rijden
    const aantal = async () => (await ls(p, 'deco')).length; let v = await aantal();
    await sleep('roodlicht', -13, 4); await sleep('blauwlicht', -13, -5); await sleep('slinger', -22, 5); eis(await aantal() === v + 3, 'lichtjes langs de straat en rond het plein');
    await p.evaluate(() => DORP.naar(0, 15, 46)); await sleep('bolletje', -13, 15); eis(await aantal() === v + 4, 'lichtje naast een huisje');
    await sleep('dubbellamp', -22, 15); eis(await aantal() === v + 4 && (await p.locator('#bord strong').textContent()) === 'Hier staat al iets.', 'niet op een bouwwerk');
    await p.evaluate(() => DORP.naar(70, 0, 60)); await sleep('kerstboom', 45, 0); eis(await aantal() === v + 5, 'kerstboom in het bos'); await foto(p, 'bos');
    await p.evaluate(() => DORP.naar(10, 5, 52));
    await sleep('molen', -5, 0); await p.click('#versier'); await p.click('#nacht'); await wacht(p, 900); await foto(p, 'nacht');
    const tempo = () => p.evaluate(() => new Promise(k => { let n = 0; const t = performance.now(), f = () => (++n === 6 ? k(Math.round((performance.now() - t) / 6)) : requestAnimationFrame(f)); requestAnimationFrame(f); }));
    const nachtMs = await tempo(); await p.click('#nacht'); console.log(`ms per beeld in deze testbrowser: nacht ${nachtMs}, dag ${await tempo()}`);
  }
  if (wie === 'zoom') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const c = await br.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), p = await c.newPage(); await p.route(/^https:/, r => r.abort()); p.on('pageerror', e => fouten.push(e.message));
    const cdp = await c.newCDPSession(p), schaal = () => p.evaluate(() => visualViewport.scale);
    // echte vingers: elke lijst punten is wat er op dat moment het scherm raakt
    const raak = (type, ...pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt.map(([x, y], id) => ({ x, y, id })) });
    const veeg = async (x, y, x2, y2) => { await raak('touchStart', [x, y]); for (let i = 1; i <= 8; i++) { await raak('touchMove', [x + ((x2 - x) * i) / 8, y + ((y2 - y) * i) / 8]); await p.waitForTimeout(16); } await raak('touchEnd'); await p.waitForTimeout(400); };
    const knijp = async (x, y) => { await raak('touchStart', [x - 15, y]); await raak('touchStart', [x - 15, y], [x + 15, y]); for (let i = 1; i <= 8; i++) { await raak('touchMove', [x - 15 - i * 18, y], [x + 15 + i * 18, y]); await p.waitForTimeout(16); } await raak('touchEnd'); await p.waitForTimeout(300); return schaal(); };
    const dubbel = async (x, y) => { for (let i = 0; i < 2; i++) { await raak('touchStart', [x, y]); await raak('touchEnd'); await p.waitForTimeout(60); } await p.waitForTimeout(400); return schaal(); };
    await p.goto('data:text/html,<meta name=viewport content="width=device-width"><p style="height:900px">x'); eis(await knijp(200, 300) > 1.2, 'controle: een gewone pagina zoomt wel');
    await p.goto(url); for (const h of ['', 'dino', 'dorp', 'winkel', 'stickers', 'bewaren', 'dino-boek']) {
      await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(900); const a = await knijp(200, 330); eis(a === 1, 'niet inzoomen met twee vingers: ' + (h || 'thuis'));
      if (h === 'dino' || h === 'dorp' || h === 'stickers') eis(await dubbel(200, 90) === 1, 'niet inzoomen met dubbel tikken: ' + h);
    }
    await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(500); await veeg(200, 600, 200, 250); eis(await p.evaluate(() => scrollY) > 100, 'scrollen werkt nog');
    await p.evaluate(() => scrollTo(0, 0)); await foto(p, 'thuis-smal'); await p.tap('#naarWinkel'); await p.waitForTimeout(1200); eis(await p.locator('#winkel').isVisible(), 'winkelknop op het beginscherm opent de winkel'); await foto(p, 'winkel-leeg');
    await p.evaluate(() => { localStorage.setItem('bouw.munten', 30); localStorage.setItem('bouw.klaar', '["dino","raket"]'); location.hash = 'dorp'; }); await p.reload(); await p.waitForTimeout(1200); await foto(p, 'dorp-smal');
    const breed = () => p.evaluate(() => { const [a, b] = DORP.plekken(); return Math.hypot(a.x - b.x, a.y - b.y); }), b0 = await breed(); await knijp(200, 330); eis(await breed() > b0 * 1.3 && await schaal() === 1, 'twee vingers in het dorp: enkel het dorp komt dichterbij'); await p.tap('#kleiner'); await p.tap('#kleiner'); await p.tap('#versier'); await p.waitForTimeout(700); await foto(p, 'winkel-smal');
    // met de vinger: opzij vegen schuift de winkel, omhoog slepen pakt iets vast
    await veeg(330, 630, 90, 630); eis(await p.evaluate(() => document.getElementById('winkel').scrollLeft) > 50, 'winkel schuift opzij'); await p.evaluate(() => { document.getElementById('winkel').scrollLeft = 0; });
    await p.locator('#winkel [data-id=boom]').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const b = await p.locator('#winkel [data-id=boom]').boundingBox(), d = await p.evaluate(() => { DORP.naar(22, 0); return DORP.park(0, 0, 0); });
    await veeg(b.x + 50, b.y + 50, d.x, d.y + 50);
    eis(await p.locator('#munten').textContent() === '27', 'kopen door met de vinger te slepen');
  }
  if (wie === 'lichtjes') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const deco = [], K = ['bolletje', 'roodlicht', 'blauwlicht', 'groenlicht', 'rozelicht']; let n = 0;
    for (const [cx, cz] of [[0, 0], [0, 15], [0, -15], [22, 0], [-22, 0]]) for (let x = -8; x <= 8; x += 4) for (const z of [-6, 5]) deco.push({ i: K[n++ % 5], x: cx + x, z: cz + z });
    deco.push({ i: 'kerstboom', x: 15, z: -3 }, { i: 'slinger', x: 21, z: 2 }, { i: 'vuurkorf', x: 23, z: -2 }, { i: 'dubbellamp', x: 28, z: -3 }, { i: 'lichtpaddenstoel', x: 19, z: -2 });
    const p = await nieuw(1024, 768); await p.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem('bouw.' + k, JSON.stringify(d[k])); location.hash = 'dorp'; }, { klaar: require('../sets.js').SETS.slice(0, 8).map(s => s.id), munten: 20, deco, nacht: true }); await p.reload(); await p.waitForTimeout(1500);
    const na = await p.evaluate(() => JSON.parse(localStorage.getItem('bouw.deco'))); eis(JSON.stringify(na) === JSON.stringify(deco), deco.length + ' lichtjes en versieringen blijven op hun plek');
    console.log(JSON.stringify(await p.evaluate(() => DORP.info()))); await p.evaluate(() => DORP.naar(8, 2, 72)); await p.waitForTimeout(500); await foto(p, 'lichtjes');
    await p.click('#nacht'); await p.click('#versier'); await p.waitForTimeout(600); await foto(p, 'lichtwinkel');
  }
  if (wie === 'groepen') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const { SETS: sets, GROEPEN: gr } = require('../sets.js'), p = await nieuw(390, 780), dozen = () => p.locator('.doos').count(), titels = () => p.locator('#dozen h2').allTextContents();
    eis(await dozen() === sets.length && (await titels()).join() === gr.map(g => g.naam).join(), 'alles toont elke set, per groep'); await foto(p, 'groepen-smal');
    for (const g of gr) { await p.click(`#groepen [data-id=${g.id}]`); eis(await dozen() === g.sets.length, `${g.naam}: ${g.sets.length} dozen`); }
    await p.evaluate(() => { localStorage.setItem('bouw.leeuw', 7); localStorage.setItem('bouw.trein', 3); localStorage.setItem('bouw.groep', '"dieren"'); }); await p.reload(); await p.waitForSelector('.doos');
    eis((await titels()).join() === 'Verder bouwen,Dieren' && (await p.locator('.doos strong').first().textContent()) === 'Leeuw Leo', 'groep wordt onthouden en begonnen doos staat bovenaan'); await p.waitForTimeout(500); await foto(p, 'groepen-dieren');
    await p.click('#groepen [data-id=""]'); eis(await dozen() === sets.length && (await p.locator('.rooster').first().locator('.doos').count()) === 2, 'alles: 2 begonnen dozen bovenaan, geen dubbele');
    await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(600); await p.locator('.doos', { hasText: 'Flamingo Fien' }).click(); await p.waitForSelector('.blokje'); await p.click('#naarHuis'); await p.waitForTimeout(500); eis(await p.evaluate(() => scrollY) > 800, 'terug op dezelfde plaats in de lijst');
    await p.setViewportSize({ width: 820, height: 1100 }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(900); await foto(p, 'groepen-tablet');
  }
  if (wie === 'offline') { // best met MAP=<map van bouw-site.sh>: dan test je de echte site
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const c = await br.newContext({ viewport: { width: 820, height: 1100 }, reducedMotion: 'reduce' }), p = await c.newPage(), buiten = []; p.on('pageerror', e => fouten.push(e.message)); p.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(url)) buiten.push(r.url()); });
    await p.goto(url + '?sw'); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    eis(!buiten.length, 'niets wordt van een andere site geladen ' + buiten); eis(await p.evaluate(async () => (await document.fonts.load('800 20px "Baloo 2"')).length) > 0, 'lettertype zit in het spel');
    const m = await p.evaluate(async () => { const m = await (await fetch('manifest.webmanifest')).json(); for (const i of m.icons) { const im = new Image(); im.src = i.src; await im.decode(); if (im.naturalWidth + 'x' + im.naturalHeight !== i.sizes) throw new Error(i.src); } return m; }); eis(m.icons.length === 3, 'iconen kloppen');
    srv.closeAllConnections(); await new Promise(k => srv.close(k)); await c.setOffline(true);
    await p.goto(url + '?iets#dino'); await p.waitForSelector('.blokje'); const u = await p.evaluate(() => TESTPLEK()); await p.locator(`.blokje[data-s="${u.s}"]`).press('Enter'); await p.waitForTimeout(800); eis((await p.evaluate(() => TESTPLEK())).stap === 1, 'bouwen zonder internet');
    await p.evaluate(() => { location.hash = 'dorp'; }); await p.waitForTimeout(1200); eis(await p.evaluate(() => DORP.plekken().length) === 2, 'dorp zonder internet');
    await p.evaluate(() => { location.hash = ''; }); await p.waitForTimeout(400); await p.click('#vernieuw'); await p.waitForTimeout(800); eis(/Geen internet/.test(await p.locator('#vernieuw').textContent()), 'vernieuwen zegt dat er geen internet is'); await p.reload(); await p.waitForSelector('.doos');
    await p.evaluate(() => { location.hash = 'bewaren'; }); await p.waitForTimeout(600); await foto(p, 'ouders');
    console.log(fouten.length ? 'FOUTEN: ' + fouten.join('\n') : 'Geen fouten'); await br.close(); process.exit(fouten.length ? 1 : 0);
  }
  if (wie === 'oud') { // bootst een iPad met iOS 12 na
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const c = await br.newContext({ viewport: { width: 768, height: 954 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), sets = require('../sets.js').SETS;
    await c.addInitScript(() => {
      for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) window.addEventListener(n, e => { if (e.isTrusted) e.stopImmediatePropagation(); }, true);
      for (const n of ['PointerEvent', 'ResizeObserver', 'IntersectionObserver', 'WebGL2RenderingContext', 'visualViewport']) delete window[n];
      delete Element.prototype.replaceChildren; delete Array.prototype.at; delete Element.prototype.setPointerCapture; delete navigator.__proto__.serviceWorker;
      const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (s, o) { return s === 'webgl2' ? null : g.call(this, s, o); };
      window.BOUW_GEEN_GAP = true;
    });
    // CSS die iOS 12 niet kent, eruit halen
    await c.route(/style\.css/, async r => {
      let s = fs.readFileSync(path.join(map, 'style.css'), 'utf8').replace(/@supports not \(aspect-ratio:1\)/, '@media all');
      s = s.replace(/[a-z-]+:clamp\([^;}]*\)/g, '').replace(/aspect-ratio:[^;}]+/g, '').replace(/height:100dvh/g, '').replace(/(^|[;{])inset:[^;}]+/g, '$1').replace(/margin-(block|inline):[^;}]+/g, '').replace(/touch-action:(pan|none)[^;}]*/g, '');
      const flex = ['#vernieuw', '.verzamel button', '.munt', '#versier', '#winkel', '.rij', '#groepen button', '.balk', '#bak', '#feest div', '#stappen .nodig', '#stappen .nodig span'];
      s = s.replace(/([^{}]+)\{([^{}]*)\}/g, (a, k, i) => (flex.includes(k.replace(/^.*\*\//s, '').trim()) && !/display:grid/.test(i) ? `${k}{${i.replace(/(^|;)gap:[^;]+/g, '$1')}}` : a)); await r.fulfill({ contentType: 'text/css', body: s });
    });
    const p = await c.newPage(); p.on('pageerror', e => fouten.push(e.message)); const cdp = await c.newCDPSession(p);
    const raak = (type, ...pt) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt.map(([x, y], id) => ({ x, y, id })) });
    const veeg = async (x, y, x2, y2) => { await raak('touchStart', [x, y]); for (let i = 1; i <= 6; i++) await raak('touchMove', [x + ((x2 - x) * i) / 6, y + ((y2 - y) * i) / 6]); await raak('touchEnd'); };
    const naar = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(900); };
    await p.goto(url); await p.evaluate(d => { localStorage.setItem('bouw.klaar', JSON.stringify(d)); localStorage.setItem('bouw.munten', 200); }, sets.slice(0, 54).map(s => s.id)); await p.reload(); await p.waitForTimeout(1500);
    eis(await p.evaluate(() => window.BOUW_KLAAR && KWALITEIT.n <= 1), 'start op, in lichte kwaliteit'); eis(await p.locator('.doos img[src]').count() >= 3, 'dozen worden getekend'); await foto(p, 'oud-thuis');
    await veeg(400, 800, 400, 300); await p.waitForTimeout(500); eis(await p.evaluate(() => pageYOffset) > 100, 'scrollen'); await p.evaluate(() => scrollTo(0, 0));
    await naar('vlinder'); let n = 0;
    for (; n < 25; n++) { await p.waitForFunction(() => { const t = TESTPLEK(); return t && t.rust; }); const t = await p.evaluate(() => TESTPLEK()), b = await p.locator(`.blokje[data-s="${t.s}"]`).boundingBox(); await veeg(b.x + b.width / 2, b.y + b.height / 2, t.x, t.y + 46); await p.waitForTimeout(80); }
    const st = await p.evaluate(() => TESTPLEK() ? TESTPLEK().stap : 99); eis(st >= 14, 'bouwen door te slepen met de vinger (stap ' + st + ')'); await p.waitForTimeout(700); await foto(p, 'oud-bouwen');
    await naar('vlinder-boek'); await foto(p, 'oud-boek'); await naar('stickers'); await p.waitForTimeout(600); await foto(p, 'oud-stickers');
    await naar('dorp'); await p.waitForFunction(() => DORP.info().nogTeBouwen === 0, null, { timeout: 30000 }); await p.waitForTimeout(500); console.log('vol dorp', JSON.stringify(await p.evaluate(() => DORP.info()))); await foto(p, 'oud-dorp');
    const v = await p.evaluate(() => DORP.plekken()[1].x); await veeg(400, 400, 550, 400); await p.waitForTimeout(300); eis(Math.abs(await p.evaluate(() => DORP.plekken()[1].x) - v) > 60, 'dorp verschuiven');
    await p.tap('#versier'); await p.waitForTimeout(600); await p.evaluate(() => DORP.naar(22, 3, 50)); const w = await p.locator('#winkel [data-id=roodlicht]').boundingBox(), d = await p.evaluate(() => DORP.park(0, 0, -1)); await veeg(w.x + 50, w.y + 50, d.x, d.y + 50); await p.waitForTimeout(400);
    eis(await p.locator('#munten').textContent() === '199', 'kopen door te slepen'); await veeg(600, 900, 200, 900); await p.waitForTimeout(500); eis(await p.evaluate(() => document.getElementById('winkel').scrollLeft) > 50, 'winkel opzij vegen'); await p.waitForTimeout(600); await p.tap('#nacht'); await p.waitForTimeout(500); eis(await p.locator('#nacht').getAttribute('aria-pressed') === 'true', 'nacht'); await foto(p, 'oud-winkel');
    await naar(''); eis(await p.evaluate(() => DORP.info().nogTeBouwen === 0), 'dorp wordt opgeruimd uit het geheugen');
    // Het grafische geheugen valt weg, zoals op een toestel met te weinig geheugen
    await naar('dino'); await p.evaluate(() => { const g = document.getElementById('doek').getContext('webgl').getExtension('WEBGL_lose_context'); g.loseContext(); setTimeout(() => g.restoreContext(), 200); }); await p.waitForTimeout(900);
    const beeld = await p.locator('#doek').screenshot(); eis(beeld.length > 4000, 'beeld komt terug na geheugentekort'); await foto(p, 'oud-herstel');
  }
  if (wie === 'kwaliteit') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const p = await nieuw(400, 400), proef = (n, ms, keer) => p.evaluate(([n, ms, keer]) => { localStorage.removeItem('bouw.kwaliteit'); KWALITEIT.n = n; KWALITEIT.opnieuw(); for (let i = 0; i < keer; i++) KWALITEIT.meet(ms); return KWALITEIT.n; }, [n, ms, keer]);
    eis(await proef(3, 17, 500) === 3, 'vlot toestel houdt hoge kwaliteit'); eis(await proef(3, 34, 500) === 3, 'spaarstand (30 beelden) telt niet als traag');
    eis(await proef(3, 60, 75) === 2, 'traag: een trapje lager'); eis(await proef(3, 200, 75) === 1, 'heel traag: twee trapjes lager'); eis(await proef(1, 80, 400) === 0, 'blijft traag: zuinigste stand');
    await p.evaluate(() => localStorage.setItem('bouw.kwaliteit', JSON.stringify({ n: 1, sinds: Date.now() }))); await p.reload(); eis(await p.evaluate(() => KWALITEIT.n) === 1, 'wordt onthouden');
    await p.evaluate(() => localStorage.setItem('bouw.kwaliteit', JSON.stringify({ n: 1, sinds: Date.now() - 15 * 864e5 }))); await p.reload(); eis(await p.evaluate(() => KWALITEIT.n) >= 2, 'na twee weken probeert het opnieuw');
  }
  if (wie === 'overzet') {
    const eis = (ok, t) => { console.log((ok ? 'ok   ' : 'FOUT ') + t); if (!ok) fouten.push(t); };
    const sets = require('../sets.js').SETS, wacht = (p, n = 700) => p.waitForTimeout(n), ls = (p, k) => p.evaluate(x => JSON.parse(localStorage.getItem('bouw.' + x)), k);
    const p = await nieuw(800, 700); await p.evaluate(d => { localStorage.clear(); for (const k in d) localStorage.setItem('bouw.' + k, JSON.stringify(d[k])); }, { klaar: sets.slice(5, 25).map(s => s.id), munten: 137, poes: 12, deco: [{ i: 'molen', x: 14, z: -4 }, { i: 'lamp', x: 22, z: 3 }, { i: 'zwembad', x: 23, z: -5 }, { i: 'bloem', x: 30, z: 4 }, { i: 'kerstboom', x: 62, z: -40 }, { i: 'slinger', x: -8, z: 4 }] }); await p.reload();
    await p.evaluate(() => { location.hash = 'dorp'; }); await p.waitForFunction(() => DORP.plekken().length > 20); await wacht(p, 300); eis((await ls(p, 'deco')).length === 6, 'alle versiering blijft staan');
    // Overzetten naar een ander toestel via de link
    await p.evaluate(() => { location.hash = 'bewaren'; }); await wacht(p, 300); await foto(p, 'bewaren'); const link = await p.locator('#code').inputValue(), deco = await ls(p, 'deco'); console.log('lengte link', link.length);
    const q = await nieuw(390, 700); await q.evaluate(() => { localStorage.setItem('bouw.dino', 12); }); await q.goto('about:blank'); await q.goto(link); await wacht(q, 500);
    eis(await q.locator('#vraag').isVisible(), 'link vraagt eerst of je het dorp wil overnemen'); eis((await ls(q, 'dino')) === 12, 'niets veranderd voor de bevestiging'); await foto(q, 'overnemen');
    await q.click('#vraagJa'); await wacht(q, 2000); eis(JSON.stringify(await ls(q, 'deco')) === JSON.stringify(deco) && (await ls(q, 'klaar')).length === 20, 'dorp staat op het andere toestel'); await foto(q, 'dorp-over');
    await q.evaluate(() => { location.hash = 'bewaren'; }); await wacht(q, 300); await q.fill('#plak', link.slice(0, -1) + 'A'); await q.click('#gebruik'); eis(!(await q.locator('#vraag').isVisible()), 'kapotte code wordt geweigerd');
    await q.click('#vorigeTerug'); await q.click('#vraagJa'); await wacht(q, 1500); eis((await ls(q, 'dino')) === 12 && !(await ls(q, 'klaar')).length, 'vorige dorp kan teruggezet worden');
    await q.evaluate(d => { for (const k in d) localStorage.setItem('bouw.' + k, JSON.stringify(d[k])); location.hash = 'dorp'; }, { klaar: ['dino', 'raket', 'poes'], munten: 0, deco: [{ i: 'lamp', x: 0, z: 0 }, { i: 'zwembad', x: 14, z: -4 }] }); await q.reload(); await wacht(q, 1200);
    const ds = await ls(q, 'deco'); eis(ds.length === 2 && (ds[0].x !== 0 || ds[0].z !== 0) && ds[1].x === 14, 'versiering schuift op voor een bouwwerk');
    // Opnieuw bouwen: 5 muntjes, maar niet door 1 stap terug te gaan
    await q.evaluate(l => { localStorage.setItem('bouw.klaar', '["dino"]'); localStorage.setItem('bouw.munten', 0); localStorage.setItem('bouw.dino', l); location.hash = 'dino'; }, sets[0].stappen.length - 1); await q.reload(); await q.waitForSelector('.blokje'); await wacht(q);
const maakAf = async () => { for (let k = 0; k < 9 && !(await q.locator('#beloning').isVisible()); k++) { const u = await q.evaluate(() => TESTPLEK()); if (u) await q.locator(`.blokje[data-s="${u.s}"]`).press('Enter'); await wacht(q, 300); } };
    await maakAf(); eis((await ls(q, 'munten')) === 0, 'laatste stap herhalen geeft geen muntjes');
    await q.click('#opnieuw'); await q.evaluate(l => localStorage.setItem('bouw.dino', l), sets[0].stappen.length - 1); await q.reload(); await q.waitForSelector('.blokje'); await wacht(q);
    await maakAf(); eis((await ls(q, 'munten')) === 5, 'een set helemaal opnieuw bouwen geeft 5 muntjes');
  }
  await Promise.all(Object.entries(maten).filter(([id]) => id === wie).map(async ([id, [w, h]]) => {
    const p = await nieuw(w, h); await p.evaluate(i => { location.hash = i; }, id); await p.waitForSelector('.blokje');
    let n = 0, laatste = -1;
    for (;;) {
      await p.waitForFunction(() => document.querySelector('.klaar') || window.TESTPLEK()?.rust, null, { timeout: 60000 });
      const t = await p.evaluate(() => TESTPLEK()); if (!t) break;
      if (t.stap !== laatste && [0, 4, 13, 24].includes(t.stap)) await foto(p, `${id}-${t.stap + 1}`);
      laatste = t.stap;
      const v = await p.locator(`.blokje[data-s="${t.s}"]`).boundingBox();
      await p.mouse.move(v.x + v.width / 2, v.y + v.height / 2); await p.mouse.down();
      if (n % 5 === 4) { await p.mouse.up(); await p.mouse.click(t.x, t.y); }
      else { await p.mouse.move(t.x, t.y, { steps: 3 }); await p.mouse.up(); }
      if (++n > 90) throw new Error(id + ' loopt vast bij stap ' + (t.stap + 1));
    }
    await p.waitForTimeout(700); await foto(p, id + '-klaar');
    const b = await p.evaluate(i => { location.hash = i + '-boek'; return new Promise(k => setTimeout(() => k(document.querySelectorAll('#stappen li').length), 1500)); }, id);
    await foto(p, id + '-boek');
    if (uit && id === 'dino') await p.screenshot({ path: path.join(uit, 'boek-heel.png'), fullPage: true });
    console.log(`${id}: klaar met ${n} blokjes, boekje heeft ${b} stappen`);
  }));
  console.log(fouten.length ? 'FOUTEN: ' + fouten.join('\n') : 'Geen fouten'); await br.close(); srv.close(); process.exit(fouten.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
