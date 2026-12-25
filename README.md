# Ňufko: Sakura beh

Originálna 3D bežecká hra v prehliadači. Prasiatko Ňufko uteká sakurovou krajinou pred nahnevanou husou.

**Spustenie:** otvor `index.html` v prehliadači. Celá hra je v tomto jednom súbore, netreba nič inštalovať a funguje aj offline.

| Akcia | Klávesnica | Mobil |
| --- | --- | --- |
| Zmena pruhu | ← → / A D | potiahnuť do strany |
| Skok | ↑ / W / medzerník | potiahnuť hore |
| Kĺzanie | ↓ / S | potiahnuť dole |
| Pauza | P / Esc | tlačidlo hore |

Na mobile jedno potiahnutie znamená jeden krok. Pred ďalším zdvihni prst.

- Klády a ploty preskoč, pod závesmi sa kĺž, bubny preskoč, na vozíky vybehni po rampe.
- Prvé zakopnutie privolá hus. Ak zakopneš znova do 5 sekúnd, chytí ťa.
- Bonusy: magnet, bublina (jeden náraz zadarmo), skóre ×2 a šarkan (let).
- Za kvety si v menu kúpiš skiny: 9 bežných (do 6 500) a 3 super skiny – Drak (12 000), Galaxia (25 000) a Dúhový kráľ (50 000). Každý si pred kúpou vyskúšaš. Postup sa ukladá v prehliadači.
- Po každej minúte behu príde pravouhlá odbočka do ďalšej krajiny. Ňufko ju zabehne sám, okolo rohu nie sú žiadne prekážky.
- Krajiny sa striedajú: sakurová (sad, mestečko, jazerá, bambusový háj) → javorové hory (les, tekvicové polia) → snehové kráľovstvo (les, ľadové jazero) → znova sakurová. Mení sa aj deň, západ slnka a noc.
- Hra sa prispôsobí displeju s 30, 60, 90 aj 120 Hz. Keď zariadenie nestíha, najprv zníži rozlíšenie a tiene, potom prejde na pravidelnú polovičnú frekvenciu (napríklad zo 120 na 60 FPS).

Grafika, hudba aj zvuky vznikajú priamo v kóde.
Používa [three.js](https://threejs.org) (MIT) a písmo Baloo 2 (SIL OFL 1.1), obe sú vložené v súbore.
