# Bouw maar!

Een bouwspel met blokjes voor kinderen vanaf 5 jaar. Kies een doos, kijk naar het plaatje in de handleiding, zoek het juiste blokje en sleep het op zijn plek.

| Set | Stappen | Blokjes |
| --- | --- | --- |
| Dino Dop | 32 | 45 |
| Raket Zoef | 29 | 39 |
| Eenhoorn Twinkel | 33 | 47 |
| IJskar Jummie | 31 | 43 |
| Kasteel Kiekeboe | 30 | 47 |
| Brandweer Tatuu | 30 | 38 |
| Piratenboot Plons | 29 | 33 |
| Poes Snor | 27 | 38 |
| Robot Bliep | 27 | 39 |
| Taart Hiep Hoi | 27 | 46 |

## Spelen

Open `index.html` in een browser. Er is geen installatie nodig.

- **Lampje**: toont met een gele vlek waar het blokje moet. Uitzetten maakt het moeilijker.
- **Luidspreker**: leest elke stap voor, als het toestel een Nederlandse stem heeft.
- **Vernieuwen** (balk bovenaan): haalt de nieuwste versie op. De voortgang blijft bewaard.
- **Boekje**: alle stappen en alle blokjes op een rij, ook om af te drukken.

## Een set toevoegen

Alle sets staan in `sets.js`, met bovenaan de uitleg. Controleer daarna:

```
node test/check.js            # past alles en zit alles vast?
node test/speel.js dino       # speelt een set helemaal uit (Playwright nodig)
node test/speel.js regels     # foute blokjes, stap terug, bewaren
```
