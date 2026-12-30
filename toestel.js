// Zorgt dat het spel op oude en nieuwe toestellen draait. Dit bestand laadt als eerste en gebruikt
// daarom alleen oude JavaScript (ES5). Doel: iOS 12 (iPad Air, mini 2, iPhone 5s) en Chrome 64, of nieuwer.
(function () {
  'use strict';
  var w = window, d = document, root = d.documentElement;

  // --- Start het spel niet? Zeg dat dan, in plaats van een leeg scherm ---
  function melding() {
    if (w.BOUW_KLAAR || d.getElementById('teOud')) return;
    var m = d.createElement('div'); m.id = 'teOud';
    m.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99;background:#ffd21f;color:#2a1c4a;padding:40px 24px;font:600 22px/1.4 sans-serif;text-align:center';
    m.innerHTML = '<h1>Oei, het spel start niet</h1><p>Herlaad de pagina eens. Lukt het nog niet? Werk dan je browser of toestel bij.</p>';
    (d.body || root).appendChild(m);
  }
  w.addEventListener('error', function (e) { if (e.message || (e.target && e.target.tagName === 'SCRIPT')) setTimeout(melding, 0); }, true);
  w.addEventListener('load', function () { setTimeout(melding, 3000); });

  // --- Ontbrekende functies aanvullen ---
  if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    this.append.apply(this, arguments);
  };
  if (!w.ResizeObserver) w.ResizeObserver = function (doe) {
    var lijst = [];
    function kijk() { var anders = false; lijst.forEach(function (o) { var b = o.el.clientWidth, h = o.el.clientHeight; if (b !== o.b || h !== o.h) { o.b = b; o.h = h; anders = true; } }); if (anders) doe(); }
    this.observe = function (el) { lijst.push({ el: el }); setTimeout(kijk, 0); };
    this.disconnect = function () { lijst = []; };
    w.addEventListener('resize', kijk); setInterval(kijk, 400);
  };
  if (!w.IntersectionObserver) w.IntersectionObserver = function (doe) {
    this.observe = function (el) { setTimeout(function () { doe([{ target: el, isIntersecting: true }]); }, 0); };
    this.unobserve = this.disconnect = function () {};
  };

  // --- Vinger en muis (PointerEvent) voor browsers die dat niet kennen ---
  if (!w.PointerEvent) {
    var vingers = {}, laatsteAanraking = 0;
    var stuur = function (soort, doel, punt, id, type, bron) {
      var e = d.createEvent('Event'); e.initEvent(soort, true, true);
      e.clientX = punt.clientX; e.clientY = punt.clientY; e.pointerId = id; e.pointerType = type; e.button = 0; e.isPrimary = true;
      doel.dispatchEvent(e); if (e.defaultPrevented && bron.cancelable && soort !== 'pointerdown') bron.preventDefault();
    };
    var elk = function (e, doe) { laatsteAanraking = Date.now(); for (var i = 0; i < e.changedTouches.length; i++) doe(e.changedTouches[i], e.changedTouches[i].identifier); };
    d.addEventListener('touchstart', function (e) { elk(e, function (t, id) {
      var el = t.target.nodeType === 1 ? t.target : t.target.parentNode;
      vingers[id] = { el: el, x: t.clientX, y: t.clientY, vast: !!el.closest('canvas,.blokje'), winkel: !!el.closest('#winkel button'), weg: false };
      stuur('pointerdown', el, t, id + 2, 'touch', e);
    }); }, { passive: false });
    d.addEventListener('touchmove', function (e) { elk(e, function (t, id) {
      var v = vingers[id]; if (!v || v.weg) return;
      var dx = Math.abs(t.clientX - v.x), dy = Math.abs(t.clientY - v.y);
      if (!v.vast && dx + dy > 8) { // omhoog slepen in de winkel pakt iets vast; al de rest is scrollen
        if (v.winkel && dy > dx) v.vast = true; else { v.weg = true; stuur('pointercancel', v.el, t, id + 2, 'touch', e); return; }
      }
      if (v.vast && e.cancelable) e.preventDefault();
      stuur('pointermove', v.el, t, id + 2, 'touch', e);
    }); }, { passive: false });
    var los = function (soort) { return function (e) { elk(e, function (t, id) { var v = vingers[id]; delete vingers[id]; if (v && !v.weg) stuur(soort, v.el, t, id + 2, 'touch', e); }); }; };
    d.addEventListener('touchend', los('pointerup'), { passive: false }); d.addEventListener('touchcancel', los('pointercancel'));
    [['mousedown', 'pointerdown'], ['mousemove', 'pointermove'], ['mouseup', 'pointerup']].forEach(function (p) {
      d.addEventListener(p[0], function (e) { if (Date.now() - laatsteAanraking > 900 && !e.button) stuur(p[1], e.target, e, 1, 'mouse', e); });
    });
  }

  // --- Ruimte tussen knoppen: oude Safari kent 'gap' niet in een flex-rij ---
  var f = d.createElement('div'), k; f.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; f.appendChild(d.createElement('i')); f.appendChild(d.createElement('i'));
  root.appendChild(f); k = f.scrollHeight === 1; root.removeChild(f); if (!k || w.BOUW_GEEN_GAP) root.className += ' geen-gap';

  // --- Beeldkwaliteit: 3 hoog, 2 midden, 1 licht (geen schaduw), 0 zuinig (ook minder scherp) ---
  // Begint met een schatting en gaat vanzelf omlaag als het tekenen te traag gaat.
  var DAG = 864e5, BEWAAR = 'bouw.kwaliteit', geheugen = navigator.deviceMemory || 8, kernen = navigator.hardwareConcurrency || 8, n = 3;
  if (!w.WebGL2RenderingContext || geheugen <= 4 || kernen <= 4) n = 2;
  if (!w.PointerEvent || geheugen <= 2 || kernen <= 2) n = 1;
  try { var b = JSON.parse(localStorage.getItem(BEWAAR)); if (b && Date.now() - b.sinds < 14 * DAG) n = Math.min(n, b.n); } catch (e) {}
  var vast = typeof w.BOUW_NIVEAU === 'number'; if (vast) n = w.BOUW_NIVEAU;
  var tijden = [], overslaan = 30;
  var Q = w.KWALITEIT = {
    n: n, bij: [],
    scherp: function (max) { return Math.min(w.devicePixelRatio || 1, [0.75, 1, 1.5, max][Q.n]); },
    opnieuw: function () { tijden = []; overslaan = 30; },
    // ms = hoe lang het vorige beeld duurde. 30 beelden per seconde (spaarstand) is nog goed.
    meet: function (ms) {
      if (vast || Q.n === 0 || ms > 1500) return; if (overslaan > 0) { overslaan--; return; }
      tijden.push(ms); if (tijden.length < 40) return;
      tijden.sort(function (x, y) { return x - y; }); var midden = tijden[20]; tijden = [];
      if (midden < 45) return;
      Q.n = Math.max(0, Q.n - (midden > 110 ? 2 : 1)); overslaan = 30;
      try { localStorage.setItem(BEWAAR, JSON.stringify({ n: Q.n, sinds: Date.now() })); } catch (e) {}
      Q.bij.forEach(function (doe) { doe(); });
    }
  };
})();
