# Bouw maar!

Een bouwspel met blokjes voor kinderen vanaf 5 jaar. Kies een doos, kijk naar het plaatje in de handleiding, zoek het juiste blokje en sleep het op zijn plek.

| Set | Stappen | Blokjes |
| --- | --- | --- |
| Dino Dop | 42 | 57 |
| Raket Zoef | 41 | 54 |
| Eenhoorn Twinkel | 41 | 56 |
| IJskar Jummie | 40 | 55 |
| Kasteel Kiekeboe | 40 | 61 |
| Brandweer Tatuu | 40 | 49 |
| Piratenboot Plons | 41 | 46 |
| Poes Snor | 40 | 52 |
| Robot Bliep | 40 | 53 |
| Taart Hiep Hoi | 40 | 68 |
| Trein Tsjoek | 41 | 52 |
| Olifant Toeter | 42 | 61 |
| Boerderij Boe | 44 | 55 |
| Zeemeermin Bubbel | 40 | 53 |
| Speeltuin Joepie | 43 | 60 |
| Helikopter Wiek | 42 | 55 |
| Draak Vonk | 42 | 61 |
| Pinguïn Pim | 41 | 52 |
| Racewagen Vroem | 41 | 55 |
| Graafmachine Schep | 41 | 50 |
| Sneeuwpop Flok | 41 | 46 |
| Giraf Gerda | 42 | 65 |
| Kabouterhuis | 42 | 55 |
| Vuurtoren Flits | 41 | 45 |
| Uil Oehoe | 41 | 62 |
| Ziekenwagen Hartje | 42 | 57 |
| Koets van Roos | 41 | 58 |
| Duikboot Blub | 41 | 62 |
| Schildpad Sloom | 42 | 59 |
| Camper Karel | 43 | 55 |
| Leeuw Leo | 41 | 60 |
| Kikker Kwaak | 41 | 63 |
| Vliegtuig Zweef | 41 | 52 |
| Poppenhuis Pip | 43 | 60 |
| Krokodil Knap | 41 | 63 |
| Tractor Tuf | 41 | 54 |
| Hond Boef | 41 | 55 |
| Flamingo Fien | 41 | 50 |
| Walvis Wally | 41 | 52 |
| Spookhuis Hoehoe | 41 | 54 |
| Vuilniswagen Veeg | 42 | 52 |
| Ufo Bliebel | 41 | 63 |
| Pizzeria Pepe | 41 | 61 |
| Kameel Bult | 41 | 59 |
| Bijenkorf Bzzz | 41 | 53 |
| Windmolen Zwier | 41 | 52 |
| Boomhut Krak | 43 | 54 |
| School Slimpie | 41 | 57 |
| Heks Hokus | 41 | 53 |
| Fee Fonkel | 41 | 57 |
| Ridder Roderik | 42 | 56 |
| Paashaas Hop | 41 | 59 |
| Maanbasis Luna | 42 | 53 |
| Luchtballon Zon | 42 | 62 |
| Vlinder Fladder | 41 | 61 |

## Spelen

Open `index.html` in een browser. Er is geen installatie nodig. Online kan je het spel ook op het beginscherm van een tablet of telefoon zetten: dan werkt het zonder internet. De uitleg staat in het spel bij **Voor ouders**.

- **Lampje**: toont met een gele vlek waar het blokje moet. Uitzetten maakt het moeilijker.
- **Luidspreker**: leest elke stap voor, als het toestel een Nederlandse stem heeft.
- **Vernieuwen** (balk bovenaan): haalt de nieuwste versie op. De voortgang blijft bewaard.
- **Boekje**: alle stappen en alle blokjes op een rij, ook om af te drukken.

## Oude en nieuwe toestellen

Het spel mikt op iOS 12 (iPad Air, mini 2, iPhone 5s) en Chrome 64 of nieuwer. `toestel.js` laadt als eerste, vult ontbrekende functies aan en kiest de beeldkwaliteit. Gaat het tekenen te traag, dan zakt de kwaliteit vanzelf: eerst minder scherp, dan zonder schaduw. Gebruik in de code geen `?.`, `??` of `.at()`; `test/check.js` controleert dat.

## Verzamelen

- **Stickerboek**: elke afgewerkte set geeft een sticker, en na elke 5 sets komt er een speciale bij.
- **Mijn dorp**: elke afgewerkte set krijgt een plek in het dorp. De speciale stickers staan op het plein.

- **Muntjes**: 10 per nieuwe set, 5 voor een set die ze helemaal opnieuw bouwt. Daarmee koopt ze lichtjes en versiering. Die mogen overal in het dorp staan, behalve op een bouwwerk en waar auto's rijden. Weghalen geeft de muntjes terug.
- **Dag en nacht**: met de maan in het dorp.

De verzameling wordt op het toestel zelf bewaard. Opnieuw bouwen neemt niets weg. Onderaan het beginscherm maakt **Voor ouders** een QR-code en link om alles naar een ander toestel over te zetten.

Voeg nieuwe sets en versiering altijd achteraan toe: de bewaarcode gebruikt hun volgnummer.

## Een set toevoegen

Alle sets staan in `sets.js`, met bovenaan de uitleg. Zet een nieuwe set ook in een groep bij `GROEPEN`. Controleer daarna:

```
node test/check.js            # past alles en zit alles vast?
node test/speel.js dino       # speelt een set helemaal uit (Playwright nodig)
node test/speel.js regels     # foute blokjes, stap terug, bewaren
node test/speel.js groepen    # groepen op het beginscherm
node test/speel.js verzamel   # stickerboek en dorp
node test/speel.js versier    # muntjes, versieren en nacht
node test/speel.js lichtjes   # veel lichtjes overal in het dorp
./bouw-site.sh /tmp/site proef123 && MAP=/tmp/site node test/speel.js offline   # zonder internet
node test/speel.js oud        # nagebootste iPad met iOS 12
node test/speel.js kwaliteit  # past zich aan trage toestellen aan
node test/speel.js overzet    # bewaarcode
node test/speel.js zoom       # pagina zoomt niet in, winkel met de vinger
```
