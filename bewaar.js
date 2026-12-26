// Bewaarcode: het hele spel (sets, stickers, muntjes, versiering) in een korte tekst van letters en cijfers.
// Sets en versiering staan er als volgnummer in. Voeg nieuwe dus altijd ACHTERAAN toe in sets.js en in DECO.
(function (root) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_.';
  const som = t => { let s = 7; for (const c of t) s = (s * 31 + ABC.indexOf(c)) % 4096; return ABC[s >> 6] + ABC[s & 63]; };

  // staat = { stap: [stap per set], klaar: [nummers van sets], munten, deco: [[nummer, x, z]] }
  function codeer(st) {
    const uit = [st.stap.length, ...st.stap, st.klaar.length, ...st.klaar, Math.min(st.munten, 4095) >> 6, Math.min(st.munten, 4095) & 63];
    for (const [i, x, z] of st.deco) uit.push(i, x + 32, z + 32);
    const t = uit.map(n => ABC[Math.max(0, Math.min(63, n))]).join('');
    return 'B' + t + som(t);
  }
  // Geeft null als de code niet klopt.
  function decodeer(code) {
    const c = String(code).replace(/\s/g, '').replace(/^.*#over-/, '');
    if (!/^B[A-Za-z0-9_.]{6,}$/.test(c)) return null;
    const t = c.slice(1, -2); if (som(t) !== c.slice(-2)) return null;
    const g = [...t].map(x => ABC.indexOf(x)); let i = 0;
    const lijst = () => { const n = g[i++], l = g.slice(i, i + n); i += n; return l; };
    const stap = lijst(), klaar = lijst(), munten = g[i++] * 64 + g[i++], rest = g.slice(i);
    if (!(munten >= 0) || rest.length % 3 || klaar.some(k => k >= stap.length)) return null;
    const deco = []; for (let k = 0; k < rest.length; k += 3) deco.push([rest[k], rest[k + 1] - 32, rest[k + 2] - 32]);
    return { stap, klaar, munten, deco };
  }
  const api = { codeer, decodeer };
  if (typeof module !== 'undefined') module.exports = api; else root.BEWAAR = api;
})(this);
