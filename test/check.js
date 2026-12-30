// Controleert elke set: genoeg stappen, niets botst, alles klikt vast en is van bovenaf te plaatsen.
const { SETS, GROEPEN, PRIJZEN, maat, noppen } = require('../sets.js');
let fout = 0;
const meld = (...a) => { fout++; console.log('FOUT', ...a); };
for (const s of SETS) {
  const vol = new Map(), nop = new Set(), top = new Map();
  let n = 0;
  if (s.stappen.length < 40) meld(s.id, 'heeft maar', s.stappen.length, 'stappen');
  s.stappen.forEach(([tekst, ...bl], i) => {
    const waar = `${s.id} stap ${i + 1} (${tekst})`;
    if (!bl.length) meld(waar, 'geen blokjes');
    if (bl.some(a => bl.some(b => a.y < b.y))) meld(waar, 'heeft blokjes op verschillende hoogte; maak er twee stappen van');
    for (const b of bl) {
      n++;
      const m = maat(b.t), steun = [];
      for (let x = b.x; x < b.x + m.w; x++) for (let z = b.z; z < b.z + m.d; z++) {
        if (x < 0 || x > 15 || z < 0 || z > 7) meld(waar, b.t, 'steekt buiten de grondplaat');
        if (nop.has([x, b.y, z] + '')) steun.push([x, z]);
        if ((top.get(x + ',' + z) || 0) > b.y) meld(waar, b.t, 'zit onder een ander blokje', x, z);
        for (let y = b.y; y < b.y + m.h; y++) {
          const k = [x, y, z] + '';
          if (vol.has(k)) meld(waar, b.t, 'botst met', vol.get(k)); else vol.set(k, waar);
        }
      }
      if (b.y > 0 && !steun.length) meld(waar, b.t, 'zweeft');
      if (b.y > 0 && steun.length) {
        const cx = b.x + m.w / 2, xs = steun.map(q => q[0]);
        if (cx < Math.min(...xs) || cx > Math.max(...xs) + 1) meld(waar, b.t, 'kantelt');
      }
      for (let x = b.x; x < b.x + m.w; x++) for (let z = b.z; z < b.z + m.d; z++) top.set(x + ',' + z, b.y + m.h);
      for (const [x, z] of noppen(b.t)) nop.add([b.x + x, b.y + m.h, b.z + z] + '');
    }
  });
  console.log(`${s.naam}: ${s.stappen.length} stappen, ${n} blokjes`);
}
// iOS 12 kent deze schrijfwijzen niet: het hele spel zou niet starten
for (const f of ['toestel.js', 'sets.js', 'bricks.js', 'bewaar.js', 'dorp.js', 'app.js', 'sw.js']) { const m = /\?\.[a-zA-Z([]|\?\?|\.at\(|\.replaceAll\(|structuredClone|\|\|=|&&=/.exec(require('fs').readFileSync(__dirname + '/../' + f, 'utf8')); if (m) meld(f, 'gebruikt te nieuwe JavaScript:', m[0]); }
if (SETS.length > 63) meld('de bewaarcode kan maar 63 sets aan');
// Prijzen op het plein mogen niet door elkaar staan
const plek = JSON.parse(/plek = (\[\[.*?\]\]);/.exec(require('fs').readFileSync(__dirname + '/../dorp.js', 'utf8'))[1]), plein = new Map();
PRIJZEN.forEach((p, i) => p.blokken.forEach(b => { const m = maat(b.t); for (let x = 0; x < m.w; x++) for (let z = 0; z < m.d; z++) { const px = plek[i][0] + b.x + x, pz = plek[i][1] + b.z + z, k = px + ',' + pz; if (px > 15 || pz > 7 || (plein.has(k) && plein.get(k) !== p)) meld('prijs', p.naam, 'past niet op het plein', k); plein.set(k, p); } }));
for (const s of SETS) { const n = GROEPEN.filter(g => g.sets.includes(s.id)).length; if (n !== 1) meld(s.id, 'zit in', n, 'groepen in plaats van 1'); }
for (const g of GROEPEN) for (const id of [...g.sets, g.plaatje]) if (!SETS.some(s => s.id === id)) meld('groep', g.id, 'kent geen set', id);
console.log(fout ? fout + ' fouten' : 'Alles past');
process.exit(fout ? 1 : 0);
