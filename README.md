<div align="center">

# 🌸 Ňufko: Sakura beh 🐷

**Originálna 3D bežecká hra v jedinom HTML súbore.**<br>
Prasiatko Ňufko uteká rozkvitnutou krajinou pred nahnevanou husou.

<img src="docs/sakura.jpg" width="820" alt="Ňufko beží po kamennej ceste medzi rozkvitnutými sakurami, v pozadí je zasnežená hora">

### [🎮 Hrať v prehliadači](https://bucala.github.io/prasatko_surfer/)

[▶️ Spustenie](#spustenie) · [🎮 Ovládanie](#ovladanie) · [🗺️ Krajiny](#krajiny) · [🐷 Skiny](#skiny) · [🛒 Obchod](#-obchod) · [⚙️ Pod kapotou](#pod-kapotou)

</div>

<a id="spustenie"></a>
## ▶️ Spustenie

**Online:** otvor [bucala.github.io/prasatko_surfer](https://bucala.github.io/prasatko_surfer/) v telefóne alebo počítači.

**Offline:**

1. Stiahni [`index.html`](index.html) (na stránke súboru tlačidlo **Download raw file**).
2. Otvor ho v prehliadači.
3. Bež! Netreba nič inštalovať.

<a id="ovladanie"></a>
## 🎮 Ovládanie

| Akcia | Klávesnica | Mobil |
| :-- | :-: | :-: |
| Zmena pruhu | <kbd>←</kbd> <kbd>→</kbd> alebo <kbd>A</kbd> <kbd>D</kbd> | 👈 👉 potiahnuť do strany |
| Skok | <kbd>↑</kbd>, <kbd>W</kbd> alebo <kbd>medzerník</kbd> | 👆 potiahnuť hore |
| Kĺzanie | <kbd>↓</kbd> alebo <kbd>S</kbd> | 👇 potiahnuť dole |
| Pauza | <kbd>P</kbd> alebo <kbd>Esc</kbd> | ⏸️ tlačidlo hore |
| Celá obrazovka | <kbd>F</kbd> | ⛶ tlačidlo hore |

> [!TIP]
> Na mobile jedno potiahnutie znamená jeden krok. Pred ďalším zdvihni prst.

> [!NOTE]
> Tlačidlo celej obrazovky sa zobrazí len tam, kde ju prehliadač povoľuje. Safari na iPhone ju stránkam zvyčajne nepovoľuje.

### Ako prežiť

Klikni na to, čo ťa zaujíma:

<details>
<summary><b>🚧 Prekážky</b></summary>
<br>

| Prekážka | Čo s ňou | Keď to nevyjde |
| :-- | :-- | :-- |
| Klády a ploty | preskoč | zakopnutie |
| Závesy | kĺž sa popod ne | koniec behu |
| Kotúľajúce sa bubny | preskoč alebo uhni | koniec behu |
| Vozíky | uhni, alebo na ne vybehni po rampe | zboku zakopnutie, spredu koniec behu |

</details>

<details>
<summary><b>🪿 Hus</b></summary>
<br>

Prvé zakopnutie privolá hus. Ak do 5 sekúnd zakopneš znova, chytí ťa. Záves, bubon a čelný náraz do vozíka ukončia beh hneď.

```mermaid
stateDiagram-v2
    direction LR
    state "Beh" as beh
    state "Hus je za tebou" as hus
    state "Koniec behu" as koniec
    [*] --> beh
    beh --> hus: zakopnutie
    hus --> beh: 5 s bez chyby
    hus --> koniec: ďalšie zakopnutie
    beh --> koniec: tvrdý náraz
    hus --> koniec: tvrdý náraz
```

</details>

<details>
<summary><b>🎁 Bonusy</b></summary>
<br>

| Bonus | Účinok | Trvanie |
| :-- | :-- | --: |
| 🧲 Magnet | pritiahne kvety zo všetkých pruhov | 9 s |
| 🫧 Bublina | jeden náraz zadarmo | 14 s |
| ✖️ Skóre ×2 | dvojnásobné body | 12 s |
| 🪁 Šarkan | let ponad prekážky, plný kvetov | 6 s |

</details>

<a id="krajiny"></a>
## 🗺️ Krajiny

Po každej minúte behu príde pravouhlá odbočka do ďalšej krajiny. Ňufko ju zabehne sám, po otočení hra na pol sekundy spomalí a okolo rohu nie sú žiadne prekážky.

<div align="center">
<img src="docs/odbocka.gif" width="560" alt="Animácia: Ňufko odbočí doprava zo sakurovej krajiny do jesenných javorových hôr">
</div>

```mermaid
flowchart LR
    A["🌸 Sakurová krajina"] -- "1 min, vpravo" --> B["🍁 Javorové hory"]
    B -- "1 min, vľavo" --> C["❄️ Snehové kráľovstvo"]
    C -- "1 min, vpravo" --> D["🏮 Mesto lampiónov"]
    D -- "1 min, vľavo" --> A
    A & B & C & D -. "60 000 bodov" .-> E["🚀 Vesmír"]
    E -- "90 000 bodov, pád do vody" --> F["🌴 Tropické more"]
    style A fill:#ffc9d8,stroke:#c2476f,color:#4a1736
    style B fill:#f6b04a,stroke:#a8481c,color:#4a1736
    style C fill:#dcebfa,stroke:#4f7fb5,color:#4a1736
    style D fill:#4a4478,stroke:#ffb547,color:#fff
    style E fill:#17143c,stroke:#5ff0ff,color:#fff
    style F fill:#12b0c6,stroke:#ffd166,color:#06303a
```

<table>
<tr>
<td width="50%"><img src="docs/javorove-hory.jpg" alt="Javorové hory s oranžovými stromami a veterným mlynom"><br><b>🍁 Javorové hory</b><br>javorový les, skaly, mlyny a tekvicové polia</td>
<td width="50%"><img src="docs/snehove-kralovstvo.jpg" alt="Zasnežené smreky a snehuliaci pri západe slnka"><br><b>❄️ Snehové kráľovstvo</b><br>zasnežený les, zruby, snehuliaci a ľadové jazero</td>
</tr>
<tr>
<td width="50%"><img src="docs/sakura.jpg" alt="Sakurová krajina cez deň"><br><b>🌸 Sakurová krajina</b><br>sad, lampiónové mestečko, jazerné záhrady a bambusový háj</td>
<td width="50%"><img src="docs/noc.jpg" alt="Lampiónové mestečko v noci so stánkami a lampiónmi"><br><b>🌙 Deň, západ slnka a noc</b><br>striedajú sa počas behu, v Meste lampiónov je vždy noc</td>
</tr>
<tr>
<td colspan="2"><img src="docs/mesto-lampionov.jpg" alt="Nočná ulica s rozsvietenými oknami, neónmi a lampiónmi nad cestou"><br><b>🏮 Mesto lampiónov</b><br>nočné ulice s neónmi, slávnosť svetiel so stánkami a chrám s vlastnou hudbou</td>
</tr>
<tr>
<td colspan="2"><img src="docs/vesmir.jpg" alt="Ňufko skáče na trati voľne plávajúcej vo vesmíre medzi planétami a asteroidmi"><br><b>🚀 Vesmír (od 60 000 bodov)</b><br>orbitálna stanica a pás asteroidov so slabou gravitáciou</td>
</tr>
<tr>
<td colspan="2"><img src="docs/more.jpg" alt="Ňufko na vodnom skútri mieri medzi útesmi a palmami ku skalnej bráne"><br><b>🌴 Tropické more (od 90 000 bodov)</b><br>jazda na vodnom skútri medzi palmovou plážou, chatkami na vode a koralovou lagúnou</td>
</tr>
</table>

### 🚀 Vesmírna udalosť

Pri **60 000 bodoch** v jednom behu Ňufko vzlietne a pristane na vesmírnej trati. Počas letu sa mu nič nestane. Za splnenú udalosť dostane **2 000 bodov**.

- Rýchlosť klesne na 60 % a odtiaľ znova rastie bez stropu.
- Skok je vyšší a trvá asi dvakrát dlhšie. V páse asteroidov je gravitácia ešte slabšia, takže sa dopad odhaduje inak.
- Potiahnutie nadol počas skoku stiahne Ňufka na zem, vo vesmíre o niečo pomalšie. Pomalší je vo vzduchu aj posun do strany.
- Vo vesmíre ostáva do 90 000 bodov.

### 🌴 Pád do mora

Pri **90 000 bodoch** sa vesmírna trať rozpadne, Ňufko spadne do vody a vynorí sa na vodnom skútri. Aj tu dostane **2 000 bodov**. Na mori ostáva až do konca behu.

- Je to najrýchlejšia časť hry. Začína asi na 72 m/s a ďalej zrýchľuje, prekážky majú preto väčšie rozostupy.
- Gravitácia je znova normálna.
- Nové prekážky: 🦈 žralok pláva oproti a dá sa preskočiť, 🪨 útes treba obísť a 🌊 vlna cez celú trať sa preskakuje.

<a id="skiny"></a>
## 🐷 Skiny

Za nazbierané kvety 🌼 si v menu kúpiš nový kostým. Každý si pred kúpou vyskúšaš a postup sa ukladá v prehliadači.

### ✨ Super skiny

<table>
<tr>
<td align="center" width="33%"><img src="docs/skiny/drak.jpg" width="210" alt="Ňufko v skine Drak"><br><b>Drak</b><br>🌼 4 000<br><sub>krídla a ohnivá stopa</sub></td>
<td align="center" width="33%"><img src="docs/skiny/galaxia.jpg" width="210" alt="Ňufko v skine Galaxia"><br><b>Galaxia</b><br>🌼 8 500<br><sub>svätožiara a obiehajúce hviezdy</sub></td>
<td align="center" width="33%"><img src="docs/skiny/duhovy-kral.jpg" width="210" alt="Ňufko v skine Dúhový kráľ"><br><b>Dúhový kráľ</b><br>🌼 17 000<br><sub>koruna a dúhové farby</sub></td>
</tr>
</table>

<details>
<summary><b>👘 Ukázať všetkých 9 bežných skinov</b></summary>
<br>
<table>
<tr>
<td align="center" width="20%"><img src="docs/skiny/indigo.jpg" width="130" alt="Ňufko v skine Indigo"><br><b>Indigo</b><br>zadarmo</td>
<td align="center" width="20%"><img src="docs/skiny/mata.jpg" width="130" alt="Ňufko v skine Mäta"><br><b>Mäta</b><br>🌼 50</td>
<td align="center" width="20%"><img src="docs/skiny/rumelka.jpg" width="130" alt="Ňufko v skine Rumelka"><br><b>Rumelka</b><br>🌼 150</td></tr>
<tr>
<td align="center" width="20%"><img src="docs/skiny/zlaty.jpg" width="130" alt="Ňufko v skine Zlatý"><br><b>Zlatý</b><br>🌼 300</td>
<td align="center" width="20%"><img src="docs/skiny/kuchar.jpg" width="130" alt="Ňufko v skine Kuchár"><br><b>Kuchár</b><br>🌼 500</td>
<td align="center" width="20%"><img src="docs/skiny/pirat.jpg" width="130" alt="Ňufko v skine Pirát"><br><b>Pirát</b><br>🌼 750</td></tr>
<tr>
<td align="center" width="20%"><img src="docs/skiny/carodej.jpg" width="130" alt="Ňufko v skine Čarodej"><br><b>Čarodej</b><br>🌼 1 100</td>
<td align="center" width="20%"><img src="docs/skiny/astronaut.jpg" width="130" alt="Ňufko v skine Astronaut"><br><b>Astronaut</b><br>🌼 1 500</td>
<td align="center" width="20%"><img src="docs/skiny/rytier.jpg" width="130" alt="Ňufko v skine Rytier"><br><b>Rytier</b><br>🌼 2 200</td>
</tr>
</table>
</details>

<a id="pod-kapotou"></a>
## 🛒 Obchod

Za nazbierané kvety kúpiš v menu aj toto:

| Záložka | Ponuka |
|---|---|
| 👘 Nové kostýmy | Pavučiar 🌼 5 000 · Pazúr 🌼 6 500 · Mág 🌼 10 000 (super) <br>Futbalista s loptou 🌼 6 000 · Pretekár F1 v prilbe 🌼 7 500 · Majster ninja 🌼 12 000 (super) |
| 🐵 Postavy | Lúč, opičí bojovník, 🌼 33 000. Beží po kĺboch ako šimpanz. <br>Bojová panda 🌼 40 000 · Turbo slimák 🌼 50 000. <br>Malý čarodejník s bleskom na čele 🌼 45 000 · Jašterák, obrí jašter s modrým plameňom, 🌼 50 000. <br>Všetky postavy nosia rovnaké kostýmy. |
| 🕷️ Naháňači (namiesto husi) | Pavúk 🌼 3 300 → Zajac 🌼 3 400 → Korytnačka 🌼 6 700 → Plyšový macík 🌼 9 000 → Robot Nitko 🌼 12 000, odomykajú sa postupne |
| ⚡ Vylepšenia | Magnet, Bublina, Skóre ×2 a Šarkan vydržia dlhšie (3 úrovne, cena rastie s účinkom 1× → 2× → 3×). <br>Prvá úroveň: Magnet 🌼 5 000 · Skóre ×2 🌼 6 000 · Bublina 🌼 7 000 · Šarkan 🌼 8 000. <br>Štít na štart 🌼 9 000 |

**Rýchlosť rastie stále.** Po približne 2 600 m už pomalšie, ale bez stropu. Namiesto toho sa trať zhusťuje: prekážky prichádzajú čoraz rýchlejšie po sebe, no vždy je kadiaľ prejsť.

**Život berie len čelný náraz.** Keď sa prekážky dotkneš zboku, nič sa nestane, vozík ťa len vráti do tvojho pruhu.

## 🎚️ Nastavenia

Otvoríš ich ikonou posuvníkov v menu alebo z pauzy.

| Sekcia | Čo v nej nastavíš |
|---|---|
| 🎮 Hra | citlivosť ťahu, vibrácie, odpočítavanie po pauze, pridanie na plochu |
| 🔊 Zvuky | celková hlasitosť, hudba a samostatný posuvník pre každý z 21 zvukov |
| 🖼️ Obraz | kvalita grafiky, strop FPS, počítadlo FPS, pokojný obraz bez otrasov |
| 👤 Účet | prezývka, výsledky, odhlásenie |

## 🎯 Denné úlohy

- **Denné úlohy:** každý deň tri nové, za splnenie dostaneš kvety.

## 📲 Hra na ploche

Na [webovej adrese hry](https://bucala.github.io/prasatko_surfer/) si ju v Nastaveniach pridáš na plochu. Potom ide aj bez internetu. Na iPhone to spravíš v Safari cez **Zdieľať → Pridať na plochu**; hra na ploche tam má vlastné uloženie, takže začína od nuly.

## 🛠️ Správa hry

Majiteľ hry má na adrese [`/admin/`](https://bucala.github.io/prasatko_surfer/admin/) vlastnú stránku so štatistikami, nastaveniami hry, úpravou prostredia a testovacou hrou. Prihlási sa len jeho Google účtom, všetky príkazy a návody sú v [príručke správcu](admin/README.md).

## 🏆 Online tabuľka

Hráč sa prvýkrát prihlási priamo v menu: napíše prezývku alebo ťukne na ikonu Google. Potom menu ukazuje už len stav, zmena prezývky a odhlásenie sú v **Nastaveniach → Účet**. Pod tlačidlom **Tabuľka bodov** potom uvidí najlepšie behy za celú históriu aj za tento týždeň a súčet všetkých bodov. Server a nastavenie popisuje [`server/README.md`](server/README.md). Bez spojenia so serverom ostávajú viditeľné behy v tvojom zariadení.

## ⚙️ Pod kapotou

<details>
<summary><b>⚡ Plynulosť na 30, 60, 90 a 120 Hz</b></summary>
<br>

Hra zmeria frekvenciu displeja a prispôsobí jej tempo. Keď zariadenie nestíha, najprv uberie rozlíšenie a tiene. Ak to nestačí, prejde na pravidelnú polovicu, napríklad zo 120 na 60 FPS. Rýchlosť hry aj výška skoku ostávajú rovnaké.

```mermaid
flowchart TD
    A["Zmerať displej"] --> B{"Stíha zariadenie?"}
    B -- áno --> C["Plná frekvencia a kvalita"]
    B -- nie --> D["Znížiť rozlíšenie a tiene"]
    D --> E{"Stíha teraz?"}
    E -- áno --> F["Plná frekvencia, nižšia kvalita"]
    E -- nie --> G["Pravidelná polovičná frekvencia"]
```

</details>

<details>
<summary><b>📁 Čo je v repozitári</b></summary>
<br>

| Súbor | Obsah |
| :-- | :-- |
| [`index.html`](index.html) | celá hra: grafika, logika, zvuk, knižnica aj písmo |
| [`sw.js`](sw.js), [`manifest.webmanifest`](manifest.webmanifest), [`icons/`](icons) | hra na ploche a bez internetu, na samotné hranie netreba |
| [`docs/`](docs) | obrázky pre toto README, hra ich nepotrebuje |
| [`LICENSE`](LICENSE) | licencia MIT |

</details>

<details>
<summary><b>📜 Použité diela</b></summary>
<br>

Grafika vzniká priamo v kóde. Hudbu a zvukové efekty vytvoril [ElevenLabs](https://elevenlabs.io): v každej krajine hrá iná verzia sakurového motívu. V súbore sú vložené [three.js](https://threejs.org) (MIT) a písmo Baloo 2 (SIL OFL 1.1).

</details>

<div align="center">
<br>

**Koľko metrov ubehneš, kým ťa chytí hus?** 🪿

</div>
