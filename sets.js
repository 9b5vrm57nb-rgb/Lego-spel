// De bouwsets. Elke stap is [tekst, blokje, blokje, ...].
//
// Een blokje maak je met B(vorm, kleur, x, z, y, extra):
//   x = naar rechts, z = naar voren (in noppen), y = hoogte in platte plaatjes (1 blokje = 3 plaatjes)
// Vormen (breedte x diepte):
//   '4x2' blokje   'p4x2' plat plaatje   's2x4+x' schuin blokje dat afloopt naar +x of -x
//   'r2' rond blokje   'q1' rond plaatje   'c2' kegel   'k2' hoge kegel   'd2' bolletje   'w2x4' wielen
// extra: { p: print, f: kant van de print ('x' of 'z') }
//
// Na een wijziging: node test/check.js controleert of alles past en vastzit.
(function (root) {
  const B = (t, c, x, z, y, o) => ({ t, c, x, z, y, ...o });
  const eye = (c, x, z, y, f = 'x') => B('1x1', c, x, z, y, { p: 'oog', f });

  const SETS = [
    {
      id: 'dino', naam: 'Dino Dop', kleur: '#ff8a3d', donker: '#8a3200', yaw: 48,
      verhaal: 'Dino Dop past op een ei. Er zit een baby in!',
      klaar: 'Hoera! Dino Dop springt van blijdschap!',
      beweeg: { stappen: [2, 26], hoe: 'spring' },
      stappen: [
        ['Leg het gras neer.', B('p16x8', 'lime', 0, 0, 0)],
        ['Zet de achterpoten op het gras.', B('2x1', 'groen', 4, 2, 1), B('2x1', 'groen', 4, 5, 1)],
        ['Nu de voorpoten.', B('2x1', 'groen', 9, 2, 1), B('2x1', 'groen', 9, 5, 1)],
        ['Maak de poten hoger.', B('2x1', 'groen', 4, 2, 4), B('2x1', 'groen', 4, 5, 4), B('2x1', 'groen', 9, 2, 4), B('2x1', 'groen', 9, 5, 4)],
        ['Leg de gele buik erop.', B('p8x4', 'geel', 3, 2, 7)],
        ['Bouw de billen.', B('4x2', 'groen', 3, 2, 8), B('4x2', 'groen', 3, 4, 8)],
        ['Bouw de borst.', B('4x2', 'groen', 7, 2, 8), B('4x2', 'groen', 7, 4, 8)],
        ['Hier begint de staart.', B('4x2', 'groen', 1, 3, 11)],
        ['Zet een blokje aan elke kant.', B('2x1', 'groen', 3, 2, 11), B('2x1', 'groen', 3, 5, 11)],
        ['Maak de rug.', B('2x4', 'groen', 5, 2, 11)],
        ['De rug wordt langer.', B('2x4', 'groen', 7, 2, 11), B('2x4', 'groen', 9, 2, 11)],
        ['De staart gaat omhoog.', B('2x2', 'groen', 0, 3, 14)],
        ['Zet het puntje op de staart.', B('1x2', 'oranje', 0, 3, 17)],
        ['Zet een stekel op de rug.', B('c2', 'oranje', 3, 3, 14)],
        ['Nog een stekel!', B('c2', 'oranje', 6, 3, 14)],
        ['Begin met de nek.', B('2x2', 'groen', 9, 3, 14)],
        ['Maak de nek langer.', B('2x2', 'groen', 9, 3, 17)],
        ['Leg een rode plaat voor de mond.', B('p6x4', 'rood', 8, 2, 20)],
        ['Bouw het hoofd.', B('2x4', 'groen', 8, 2, 21), B('2x4', 'groen', 10, 2, 21)],
        ['Zet de neus vooraan.', B('2x4', 'lime', 12, 2, 21)],
        ['Kijk! De ogen.', eye('groen', 11, 2, 24), eye('groen', 11, 5, 24)],
        ['Zet een blokje tussen de ogen.', B('1x2', 'groen', 11, 3, 24)],
        ['Maak het hoofd vol.', B('2x4', 'groen', 9, 2, 24)],
        ['Doe het hoofd dicht.', B('p4x4', 'groen', 8, 2, 27)],
        ['Twee neusgaatjes. Snuf snuf!', B('q1', 'donkergroen', 13, 3, 24), B('q1', 'donkergroen', 13, 4, 24)],
        ['Zet een stekel op het hoofd.', B('c2', 'oranje', 9, 3, 28)],
        ['Zet een halve eierschaal op het gras.', B('r2', 'wit', 12, 6, 1)],
        ['Wie zit daar? De baby!', eye('lime', 13, 6, 4), eye('lime', 13, 7, 4)],
        ['Geef de baby een ruggetje.', B('1x2', 'lime', 12, 6, 4)],
        ['Geef de baby een mutsje van eierschaal.', B('d2', 'wit', 12, 6, 7)],
        ['Zet een steeltje in het gras.', B('r1', 'donkergroen', 1, 6, 1)],
        ['Zet er een roze bloem op.', B('q1', 'roze', 1, 6, 4)],
      ],
    },
    {
      id: 'raket', naam: 'Raket Zoef', kleur: '#5b4be0', donker: '#241a78', yaw: 24,
      verhaal: 'Raket Zoef is op de maan geland. Wie woont daar?',
      klaar: 'Vijf, vier, drie, twee, één... Zoef!',
      beweeg: { stappen: [3, 22], hoe: 'vlieg' },
      stappen: [
        ['Leg de maan neer.', B('p16x8', 'grijs', 0, 0, 0)],
        ['Leg twee maanstenen neer.', B('q2', 'donkergrijs', 1, 0, 1), B('q2', 'donkergrijs', 13, 5, 1)],
        ['Zet de motor in het midden.', B('r2', 'donkergrijs', 7, 3, 1)],
        ['Zet twee rode poten ernaast.', B('2x2', 'rood', 4, 3, 1), B('2x2', 'rood', 10, 3, 1)],
        ['Leg er een grote plaat op.', B('p8x4', 'donkergrijs', 4, 2, 4)],
        ['Begin met de raket.', B('4x2', 'wit', 6, 2, 5), B('4x2', 'wit', 6, 4, 5)],
        ['Zet de vleugels aan de zijkant.', B('s2x2-x', 'rood', 4, 3, 5), B('s2x2+x', 'rood', 10, 3, 5)],
        ['Maak de raket hoger.', B('2x4', 'wit', 6, 2, 8), B('2x4', 'wit', 8, 2, 8)],
        ['Zet een blokje achteraan.', B('4x2', 'wit', 6, 2, 11)],
        ['Kijk! Een rond raam.', B('2x2', 'blauw', 7, 4, 11, { p: 'raam', f: 'z' })],
        ['Zet een blokje aan elke kant.', B('1x2', 'wit', 6, 4, 11), B('1x2', 'wit', 9, 4, 11)],
        ['Maak een rode streep.', B('2x4', 'rood', 6, 2, 14), B('2x4', 'rood', 8, 2, 14)],
        ['Zet een wit blokje achteraan.', B('4x2', 'wit', 6, 2, 17)],
        ['Zet de ster vooraan.', B('4x2', 'wit', 6, 4, 17, { p: 'ster', f: 'z' })],
        ['Nog een beetje hoger.', B('2x4', 'wit', 6, 2, 20), B('2x4', 'wit', 8, 2, 20)],
        ['Leg er een gele plaat op.', B('p4x4', 'geel', 6, 2, 23)],
        ['Zet een schuin blokje op de rand.', B('s2x4-x', 'rood', 6, 2, 24)],
        ['Nu de andere kant.', B('s2x4+x', 'rood', 8, 2, 24)],
        ['Zet een rond blokje bovenop.', B('r2', 'wit', 7, 3, 27)],
        ['Nog een rond blokje.', B('r2', 'rood', 7, 3, 30)],
        ['Zet de gele punt erop.', B('k2', 'geel', 7, 3, 33)],
        ['Zet lampjes op de grote plaat.', B('q1', 'geel', 4, 5, 5), B('q1', 'geel', 11, 5, 5)],
        ['Hé, een maanmannetje! Zet de voetjes neer.', B('2x2', 'lime', 1, 4, 1)],
        ['Zet het hoofd erop.', B('2x2', 'lime', 1, 4, 4, { p: 'gezicht', f: 'z' })],
        ['Geef hem twee voelsprieten.', B('r1', 'roze', 1, 4, 7), B('r1', 'roze', 2, 4, 7)],
        ['Zet een stok neer voor de vlag.', B('r1', 'wit', 13, 1, 1)],
        ['Maak de stok hoger.', B('r1', 'wit', 13, 1, 4)],
        ['Nog een beetje hoger.', B('r1', 'wit', 13, 1, 7)],
        ['Zet de vlag erop.', B('2x1', 'roze', 13, 1, 10, { p: 'hart', f: 'z' })],
      ],
    },
    {
      id: 'eenhoorn', naam: 'Eenhoorn Twinkel', kleur: '#ff6fae', donker: '#8d0f4c', yaw: 46,
      verhaal: 'Twinkel woont bij de regenboog en eet graag bloemen.',
      klaar: 'Wauw! Twinkel danst voor jou!',
      beweeg: { stappen: [8, 31], hoe: 'spring' },
      stappen: [
        ['Leg de wei neer.', B('p16x8', 'mint', 0, 0, 0)],
        ['We maken een regenboog. Begin met paars.', B('6x1', 'paars', 10, 0, 1)],
        ['Dan blauw.', B('6x1', 'blauw', 10, 0, 4)],
        ['Dan groen.', B('6x1', 'groen', 10, 0, 7)],
        ['Dan geel.', B('6x1', 'geel', 10, 0, 10)],
        ['Dan oranje.', B('6x1', 'oranje', 10, 0, 13)],
        ['En rood bovenop!', B('6x1', 'rood', 10, 0, 16)],
        ['Zet vier roze hoefjes neer.', B('2x1', 'roze', 4, 2, 1), B('2x1', 'roze', 4, 5, 1), B('2x1', 'roze', 9, 2, 1), B('2x1', 'roze', 9, 5, 1)],
        ['Zet de witte poten erop.', B('2x1', 'wit', 4, 2, 4), B('2x1', 'wit', 4, 5, 4), B('2x1', 'wit', 9, 2, 4), B('2x1', 'wit', 9, 5, 4)],
        ['Leg de buik erop.', B('p8x4', 'wit', 3, 2, 7)],
        ['Bouw de billen.', B('4x2', 'wit', 3, 2, 8), B('4x2', 'wit', 3, 4, 8)],
        ['Bouw de borst.', B('4x2', 'wit', 7, 2, 8), B('4x2', 'wit', 7, 4, 8)],
        ['Maak de rug.', B('2x4', 'wit', 3, 2, 11), B('2x4', 'wit', 9, 2, 11)],
        ['Leg een paars dekentje op de rug.', B('4x4', 'paars', 5, 2, 11, { p: 'hart', f: 'z' })],
        ['Nu komt de staart. Eerst roze.', B('4x2', 'roze', 1, 3, 14)],
        ['Dan een geel stukje.', B('2x2', 'geel', 0, 3, 17)],
        ['En een blauw puntje.', B('1x2', 'blauw', 0, 3, 20)],
        ['Begin met de nek.', B('2x2', 'wit', 9, 3, 14)],
        ['Maak de nek langer.', B('2x2', 'wit', 9, 3, 17)],
        ['Maak de haren. Eerst rood.', B('1x2', 'rood', 8, 3, 14)],
        ['Dan oranje.', B('1x2', 'oranje', 8, 3, 17)],
        ['Leg een plaat op de nek.', B('p4x4', 'wit', 9, 2, 20)],
        ['Meer haren! Nu geel.', B('1x2', 'geel', 8, 3, 20)],
        ['En groen.', B('1x2', 'groen', 8, 3, 23)],
        ['Bouw het hoofd.', B('2x4', 'wit', 9, 2, 21)],
        ['Zet de roze neus vooraan.', B('2x4', 'roze', 11, 2, 21)],
        ['Kijk! De ogen.', eye('wit', 11, 2, 24), eye('wit', 11, 5, 24)],
        ['Maak het hoofd vol.', B('1x2', 'wit', 11, 3, 24), B('2x4', 'wit', 9, 2, 24)],
        ['Doe het hoofd dicht.', B('p2x4', 'wit', 10, 2, 27)],
        ['Zet de oren erop.', B('c1', 'roze', 10, 2, 28), B('c1', 'roze', 10, 5, 28)],
        ['Zet de gouden hoorn erop!', B('k2', 'geel', 10, 3, 28)],
        ['Zet twee steeltjes in de wei.', B('r1', 'donkergroen', 13, 6, 1), B('r1', 'donkergroen', 2, 6, 1)],
        ['Zet er bloemen op.', B('q1', 'rood', 13, 6, 4), B('q1', 'geel', 2, 6, 4)],
      ],
    },
    {
      id: 'ijskar', naam: 'IJskar Jummie', kleur: '#17b8b0', donker: '#00504c', yaw: 28,
      verhaal: 'Tingeling! Daar komt de ijskar. Welke smaak wil jij?',
      klaar: 'Tingeling! Wie wil er een ijsje?',
      beweeg: { stappen: [2, 26], hoe: 'rij' },
      stappen: [
        ['Leg de straat neer.', B('p16x8', 'grijs', 0, 0, 0)],
        ['Zet de achterwielen neer.', B('w2x4', 'donkergrijs', 2, 2, 1)],
        ['Zet de voorwielen neer.', B('w2x4', 'donkergrijs', 9, 2, 1)],
        ['Leg de lange plaat erop.', B('p12x4', 'wit', 1, 2, 4)],
        ['Bouw de achterkant van de kar.', B('4x2', 'roze', 1, 2, 5), B('4x2', 'roze', 5, 2, 5)],
        ['Bouw de voorkant van de kar.', B('4x2', 'roze', 1, 4, 5), B('4x2', 'roze', 5, 4, 5)],
        ['Hier zit de bestuurder.', B('2x4', 'roze', 9, 2, 5)],
        ['Zet een smal blokje vooraan.', B('1x4', 'roze', 11, 2, 5)],
        ['Zet de lampen erop.', B('1x1', 'roze', 12, 2, 5, { p: 'lamp', f: 'x' }), B('1x1', 'roze', 12, 5, 5, { p: 'lamp', f: 'x' })],
        ['Zet een blokje tussen de lampen.', B('1x2', 'wit', 12, 3, 5)],
        ['Bouw de muur achteraan.', B('4x2', 'wit', 1, 2, 8), B('4x2', 'wit', 5, 2, 8)],
        ['Zet een blokje aan elke kant.', B('2x2', 'wit', 1, 4, 8), B('2x2', 'wit', 7, 4, 8)],
        ['Mmm! Zet de bakken ijs ertussen.', B('r2', 'roze', 3, 4, 8), B('r2', 'geel', 5, 4, 8)],
        ['Zet het grote raam vooraan.', B('2x4', 'lichtblauw', 9, 2, 8)],
        ['Zet de schuine neus erop.', B('s2x4+x', 'roze', 11, 2, 8)],
        ['Maak de muur hoger.', B('4x2', 'wit', 1, 2, 11), B('4x2', 'wit', 5, 2, 11)],
        ['Maak de zijkanten hoger.', B('2x2', 'wit', 1, 4, 11), B('2x2', 'wit', 7, 4, 11)],
        ['Zet een blokje op het raam.', B('2x4', 'wit', 9, 2, 11)],
        ['Leg het dak erop.', B('p10x4', 'wit', 1, 2, 14)],
        ['Maak rode strepen op het dak.', B('p2x4', 'rood', 1, 2, 15), B('p2x4', 'rood', 5, 2, 15), B('p2x4', 'rood', 9, 2, 15)],
        ['Maak witte strepen ertussen.', B('p2x4', 'wit', 3, 2, 15), B('p2x4', 'wit', 7, 2, 15)],
        ['Nu een reuzenijsje! Eerst het hoorntje.', B('r2', 'bruin', 5, 3, 16)],
        ['Leg er een plaat op.', B('p4x4', 'bruin', 4, 2, 19)],
        ['Zet er aardbeienijs op.', B('4x2', 'roze', 4, 2, 20), B('4x2', 'roze', 4, 4, 20)],
        ['Doe er slagroom op.', B('r2', 'wit', 5, 3, 23)],
        ['En een kers bovenop!', B('d2', 'rood', 5, 3, 26)],
        ['Daar komt een kindje. Zet de broek neer.', B('2x2', 'blauw', 14, 5, 1)],
        ['Doe de trui aan.', B('2x2', 'geel', 14, 5, 4)],
        ['Zet het hoofd erop.', B('2x2', 'huid', 14, 5, 7, { p: 'gezicht', f: 'z' })],
        ['Zet het haar erop.', B('p2x2', 'bruin', 14, 5, 10)],
        ['Doe er een strik in.', B('q1', 'rood', 14, 5, 11)],
      ],
    },
    {
      id: 'kasteel', naam: 'Kasteel Kiekeboe', kleur: '#3b9dff', donker: '#0a3d78', yaw: 20,
      verhaal: 'In dit kasteel wonen een prinses en haar draakje.',
      klaar: 'Hoera! Het is feest in het kasteel!',
      beweeg: { stappen: [22, 30], hoe: 'spring' },
      stappen: [
        ['Leg het gras neer.', B('p16x8', 'lime', 0, 0, 0)],
        ['Begin met de linkertoren.', B('2x4', 'lila', 1, 0, 1), B('2x4', 'lila', 3, 0, 1)],
        ['Begin met de rechtertoren.', B('2x4', 'lila', 11, 0, 1), B('2x4', 'lila', 13, 0, 1)],
        ['Zet blokjes naast de poort.', B('2x2', 'roze', 5, 1, 1), B('2x2', 'roze', 9, 1, 1)],
        ['Maak de linkertoren hoger.', B('4x2', 'lila', 1, 0, 4), B('4x2', 'lila', 1, 2, 4)],
        ['Maak de rechtertoren hoger.', B('4x2', 'lila', 11, 0, 4), B('4x2', 'lila', 11, 2, 4)],
        ['Maak de poort hoger.', B('2x2', 'roze', 5, 1, 4), B('2x2', 'roze', 9, 1, 4)],
        ['Leg een plaat boven de poort.', B('p6x2', 'wit', 5, 1, 7)],
        ['Zet het hart boven de poort.', B('6x2', 'roze', 5, 1, 8, { p: 'hart', f: 'z' })],
        ['Zet er blokjes bovenop.', B('1x2', 'roze', 5, 1, 11), B('1x2', 'roze', 10, 1, 11)],
        ['Nog een blokje in het midden.', B('2x2', 'roze', 7, 1, 11)],
        ['De linkertoren groeit!', B('2x4', 'lila', 1, 0, 7), B('2x4', 'lila', 3, 0, 7)],
        ['De rechtertoren groeit ook!', B('2x4', 'lila', 11, 0, 7), B('2x4', 'lila', 13, 0, 7)],
        ['Zet een blokje achteraan op elke toren.', B('4x2', 'lila', 1, 0, 10), B('4x2', 'lila', 11, 0, 10)],
        ['Zet de ramen vooraan.', B('4x2', 'lila', 1, 2, 10, { p: 'venster', f: 'z' }), B('4x2', 'lila', 11, 2, 10, { p: 'venster', f: 'z' })],
        ['Leg een plaat op elke toren.', B('p4x4', 'wit', 1, 0, 13), B('p4x4', 'wit', 11, 0, 13)],
        ['Zet het grote dak op de linkertoren.', B('c4', 'paars', 1, 0, 14)],
        ['Zet het grote dak op de rechtertoren.', B('c4', 'paars', 11, 0, 14)],
        ['Zet een gouden punt op elk dak.', B('k2', 'geel', 2, 1, 20), B('k2', 'geel', 12, 1, 20)],
        ['Zet twee boompjes in het gras.', B('r1', 'bruin', 1, 5, 1), B('r1', 'bruin', 9, 6, 1)],
        ['Geef de boompjes blaadjes.', B('c1', 'donkergroen', 1, 5, 4), B('c1', 'donkergroen', 9, 6, 4)],
        ['Daar is de prinses! Zet haar jurk neer.', B('2x2', 'roze', 5, 5, 1)],
        ['Zet het hoofd erop.', B('2x2', 'huid', 5, 5, 4, { p: 'gezicht', f: 'z' })],
        ['Zet het haar erop.', B('p2x2', 'oranje', 5, 5, 7)],
        ['Zet de kroon op haar hoofd.', B('c1', 'geel', 5, 5, 8), B('c1', 'geel', 6, 5, 8)],
        ['En het draakje! Zet het lijf neer.', B('4x2', 'groen', 11, 5, 1)],
        ['Zet het hoofd op het lijf.', B('2x2', 'groen', 13, 5, 4, { p: 'gezicht', f: 'z' })],
        ['Zet een staartje achteraan.', B('c1', 'oranje', 11, 5, 4)],
        ['Zet een vleugel op de rug.', B('1x2', 'oranje', 12, 5, 4)],
        ['Geef het draakje twee hoorntjes.', B('c1', 'geel', 13, 5, 7), B('c1', 'geel', 14, 5, 7)],
      ],
    },
  ];

  // Maten van een vorm: w/d in noppen, h in plaatjes.
  function maat(t) {
    let m;
    if ((m = /^p(\d+)x(\d+)$/.exec(t))) return { soort: 'blok', w: +m[1], d: +m[2], h: 1 };
    if ((m = /^s(\d+)x(\d+)([+-])x$/.exec(t))) return { soort: 'schuin', w: +m[1], d: +m[2], h: 3, kant: m[3] === '+' ? 1 : -1 };
    if ((m = /^w(\d+)x(\d+)$/.exec(t))) return { soort: 'wiel', w: +m[1], d: +m[2], h: 3 };
    if ((m = /^([rqckd])(\d)$/.exec(t))) {
      const n = +m[2];
      return { soort: { r: 'rond', q: 'rond', c: 'kegel', k: 'kegel', d: 'bol' }[m[1]], w: n, d: n, h: m[1] === 'q' ? 1 : n === 4 || m[1] === 'k' ? 6 : 3 };
    }
    if ((m = /^(\d+)x(\d+)$/.exec(t))) return { soort: 'blok', w: +m[1], d: +m[2], h: 3 };
    throw new Error('Onbekende vorm ' + t);
  }
  // Waar zitten bovenop noppen? Lijst van [x, z] binnen het blokje.
  function noppen(t) {
    const m = maat(t), uit = [];
    for (let x = 0; x < m.w; x++) for (let z = 0; z < m.d; z++) {
      if (m.soort === 'bol') continue;
      if (m.soort === 'kegel' && !(m.w === 4 && x > 0 && x < 3 && z > 0 && z < 3)) continue;
      if (m.soort === 'schuin' && x !== (m.kant > 0 ? 0 : m.w - 1)) continue;
      uit.push([x, z]);
    }
    return uit;
  }
  const api = { SETS, maat, noppen };
  if (typeof module !== 'undefined') module.exports = api; else root.BOUW = api;
})(this);
