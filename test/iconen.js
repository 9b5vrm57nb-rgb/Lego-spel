// Maakt de app-iconen uit het spel zelf. Gebruik: node test/iconen.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), map = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.route(/^https:/, r => r.abort()); await p.goto('file://' + path.join(map, 'index.html')); await p.waitForSelector('.doos');
  // vol = hoeveel van het vlak de dino vult; een 'maskable' icoon heeft extra rand nodig
  for (const [naam, n, vol] of [['icoon-180', 180, 0.98], ['icoon-192', 192, 0.98], ['icoon-512', 512, 0.98], ['icoon-rand-512', 512, 0.74]]) {
    const url = await p.evaluate(async ([n, vol]) => {
      const s = BOUW.SETS[0], bl = s.stappen.slice(1, 26).flatMap(x => x.slice(1)), im = new Image(); im.src = BLOK.knip(bl, [], 1024, 1024, 40, 14, null, 0.8); await im.decode();
      const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
      x.fillStyle = '#ffd21f'; x.fillRect(0, 0, n, n); const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n * 0.6); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n);
      x.imageSmoothingQuality = 'high'; const m = n * vol; x.drawImage(im, (n - m) / 2, (n - m) / 2, m, m); return c.toDataURL('image/png');
    }, [n, vol]);
    fs.writeFileSync(path.join(map, 'iconen', naam + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
