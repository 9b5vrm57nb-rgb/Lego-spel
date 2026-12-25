// Speelt elke set helemaal uit door elk blokje echt te slepen (of te tikken).
// Gebruik: node test/speel.js <naam van een set|regels> [map voor schermafbeeldingen]
// Start ze gerust naast elkaar; raket draait met animaties aan, de rest zonder (sneller).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const map = path.join(__dirname, '..'), wie = process.argv[2], uit = process.argv[3];
const soort = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(map, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': soort[path.extname(f)] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise(k => srv.listen(0, k));
  const url = `http://localhost:${srv.address().port}/`, br = await chromium.launch(), fouten = [];
  const foto = (p, n) => uit && p.screenshot({ path: path.join(uit, n + '.png') });
  const nieuw = async (w, h) => {
    const c = await br.newContext({ viewport: { width: w, height: h }, reducedMotion: wie === 'raket' ? 'no-preference' : 'reduce' });
    await c.route(/^https:/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => fouten.push(e.message)); await p.goto(url); return p;
  };
  const maten = { dino: [1024, 768], raket: [390, 780], eenhoorn: [820, 1100], ijskar: [1280, 720], kasteel: [844, 390], brandweer: [900, 650], boot: [390, 700], poes: [768, 900], robot: [900, 650], taart: [390, 700], trein: [900, 650], olifant: [768, 900], boerderij: [900, 650], zeemeermin: [390, 700], speeltuin: [900, 650], heli: [900, 650], draak: [768, 900], pinguin: [390, 700], race: [900, 650], graaf: [900, 650], sneeuwpop: [390, 700], giraf: [768, 900], kabouter: [900, 650], vuurtoren: [390, 700], uil: [900, 650] };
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
    eis(await p.locator('.doos').count() === 25, 'vernieuwen herlaadt en houdt de voortgang');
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
