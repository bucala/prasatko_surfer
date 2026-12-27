# 🛠️ Príručka správcu hry Ňufko: Sakura beh

Všetko dôležité na jednom mieste: príkazy, nastavenia, zálohy, aktualizácie a riešenie problémov.

> [!IMPORTANT]
> Tento súbor je verejný. Nepíš sem e-mail, heslá ani prihlasovacie kľúče.

## Obsah
1. [Rýchle odkazy](#1-rýchle-odkazy)
2. [Príkazy](#2-príkazy)
3. [Admin stránka](#3-admin-stránka)
4. [Nastavenia hry](#4-nastavenia-hry)
5. [Hárky v Google Tabuľke](#5-hárky-v-google-tabuľke)
6. [Časté úlohy krok za krokom](#6-časté-úlohy-krok-za-krokom)
7. [Aktualizácia servera a hry](#7-aktualizácia-servera-a-hry)
8. [Riešenie problémov](#8-riešenie-problémov)
9. [Bezpečnosť](#9-bezpečnosť)

## 1. Rýchle odkazy

| Čo | Kde |
|---|---|
| Hra | https://bucala.github.io/prasatko_surfer/ |
| Admin stránka | https://bucala.github.io/prasatko_surfer/admin/ |
| Kód servera na skopírovanie | [`server/Code.gs`](../server/Code.gs) |
| Prvé nasadenie servera | [`server/README.md`](../server/README.md) |
| Editor servera | Google Tabuľka → **Rozšírenia → Apps Script** |
| Prihlásenie cez Google | [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) |

## 2. Príkazy

Najbezpečnejšie je menu **Ňufko** hore v Google Tabuľke. Príkazy s tromi bodkami sa najprv opýtajú „Áno/Nie“.

| | Menu Ňufko | Funkcia v Apps Scripte | Čo spraví | Vplyv na hráčov |
|---|---|---|---|---|
| 🟢 | Obnoviť štatistiky | `statistiky` | Prekreslí hárok `statistiky` podľa aktuálnych údajov. | Žiadny |
| 🟢 | Zálohovať hráčov | `zalohujTabulku` | Uloží kópiu hráčov do hárku `kopia …`. | Žiadny |
| 🟢 | – | `kontrola` | Vypíše do záznamu tabuľku bodov, ktorú vidia hráči. | Žiadny |
| 🔴 | Vynulovať tabuľku bodov… | `vynulujTabulku` | Vynuluje body všetkým. Pôvodné uloží do hárku `zaloha …`. | Tabuľka bodov začne od nuly |
| 🟠 | Vrátiť body zo zálohy… | `vratBodyZoZalohy` | Pripočíta body z posledného vynulovania k bodom nahraným po ňom. | Body sa vrátia |
| 🟠 | Predvolené nastavenia hry… | `predvoleneNastavenia` | Zruší všetky zverejnené úpravy hry. | Hra bude ako pôvodne |

🟢 nič nemení · 🟠 mení hru alebo body · 🔴 nuluje body

> [!WARNING]
> V editore Apps Script sa príkazy **nepýtajú** a spustia sa hneď. Pred stlačením **Spustiť** skontroluj, ktorá funkcia je vybraná hore.

**Čo ostane hráčom po vynulovaní:** prihlásenie, prezývka, osobný rekord, kvety, skiny, postavy aj naháňači.

## 3. Admin stránka

Prihlási sa len Google účet správcu. Overuje ho server a prihlásenie platí najviac 6 hodín.

| Záložka | Na čo je |
|---|---|
| **Prehľad** | Koľkí práve hrajú, registrovaní hráči, behy po dňoch, kto hral naposledy. |
| **Hra** | Rýchlosť, prekážky, kvety, eventy a zákruty. |
| **Prostredie** | Začiatočná krajina, denná doba, farba oblohy, jas, lupienky. |
| **Test** | Hra s tvojimi úpravami. Všetko je odomknuté, dá sa začať tesne pred vesmírom alebo morom a zapnúť nezraniteľnosť. |

**Tlačidlá dole:**
- **Zahodiť** vráti úpravy na to, čo majú hráči teraz.
- **Predvolené** nastaví pôvodné hodnoty, zatiaľ len u teba.
- **Zverejniť hráčom** pošle úpravy všetkým. Treba ťuknúť dvakrát.

Kým nezverejníš, úpravy vidíš len ty v teste. Test neposiela skóre a nemení tvoj postup v hre.

## 4. Nastavenia hry

Hráč dostane zverejnené nastavenia pri ďalšom otvorení hry. Hodnoty mimo rozsahu server upraví na najbližšiu povolenú.

| Nastavenie | Predvolené | Rozsah | Poznámka |
|---|---|---|---|
| Rýchlosť hry | 100 % | 70 – 130 % | Platí vo všetkých krajinách. |
| Hustota prekážok | 100 % | 60 – 120 % | Viac percent = prekážky bližšie pri sebe. |
| Kvety za beh | 1× | 1 – 3× | Vhodné na víkendovú akciu. |
| Vesmír od | 60 000 b. | 20 000 – 200 000 | |
| More od | 90 000 b. | 30 000 – 400 000 | Vždy aspoň o 5 000 viac ako vesmír. |
| Body za splnený event | 2 000 | 0 – 5 000 | |
| Rýchlosť po zákrute | 68 % | 40 – 100 % | Trvá pol sekundy, 100 % = bez spomalenia. |
| Zákruta každých | 60 s | 30 – 180 s | |
| Začiatočná krajina | Sakurová krajina | 4 krajiny | Ďalej Javorové hory, Snehové kráľovstvo, Mesto lampiónov. |
| Denná doba | Strieda sa | 4 možnosti | Strieda sa, deň, západ slnka, noc. |
| Nádych oblohy | Pôvodný | 6 možností | Pôvodný, ružový, zlatý, modrý, zelený, fialový. |
| Jas | 100 % | 70 – 140 % | |
| Lietajúce lupienky | 100 % | 0 – 100 % | |

## 5. Hárky v Google Tabuľke

| Hárok | Čo v ňom je | Môžem ho upraviť? |
|---|---|---|
| `hraci` | Hráči, body a prihlásenia. **Najdôležitejší hárok.** | Len opatrne, pozri nižšie |
| `statistiky` | Prehľad všetkých údajov. | Nie, skript ho prekresľuje |
| `aktivni` | Otvorené hry (skrytý hárok). | Nie |
| `dni` | Počet behov a nových hráčov za každý deň. | Nie |
| `zaloha …` | Body pred vynulovaním. | Nie, slúži na vrátenie bodov |
| `pouzita zaloha …` | Záloha, z ktorej sa už body vrátili. | Dá sa zmazať |
| `kopia …` | Ručná záloha hráčov. | Dá sa zmazať |

V hárku `hraci` nemeň názvy, poradie ani počet stĺpcov, hárok nepremenúvaj a stĺpce `id`, `token` a `token_do` neprepisuj. Prepísaný `token` hráča odhlási.

## 6. Časté úlohy krok za krokom

### Začať novú sezónu
1. **Ňufko → Zálohovať hráčov**.
2. **Ňufko → Vynulovať tabuľku bodov…** a potvrď.

Ak si to rozmyslíš: **Ňufko → Vrátiť body zo zálohy…**

### Spraviť víkendovú akciu
1. Na admin stránke v záložke **Hra** nastav napríklad **Kvety za beh** na 2×.
2. Vyskúšaj to v záložke **Test**.
3. Ťukni dvakrát na **Zverejniť hráčom**.
4. Po akcii ťukni na **Predvolené** a znova **Zverejniť hráčom**. Tým sa zrušia všetky úpravy, nielen kvety.

### Zmeniť nevhodnú prezývku
V hárku `hraci` prepíš bunku v stĺpci `prezyvka`, najviac 16 znakov. Body aj prihlásenie ostanú. Hráč si prezývku môže zmeniť znova.

### Odstrániť hráča
1. **Ňufko → Zálohovať hráčov**.
2. V hárku `hraci` klikni pravým na číslo riadku a zvoľ **Odstrániť riadok**. Nestačí vymazať obsah buniek.

Hráč sa odhlási a jeho body sa stratia. Kvety a skiny mu v zariadení ostanú a môže sa prihlásiť znova.

### Pravidelne zálohovať
Raz za čas sprav **Súbor → Vytvoriť kópiu** celej Google Tabuľky. Kópiu nikomu nezdieľaj.

## 7. Aktualizácia servera a hry

### Server (`Code.gs`)
1. Skopíruj celý obsah [`server/Code.gs`](../server/Code.gs).
2. Google Tabuľka → **Rozšírenia → Apps Script**, zmaž starý kód, vlož nový a **ulož**.
3. Vyber funkciu **statistiky**, stlač **Spustiť** a potvrď povolenia, ak si ich Google vypýta.
4. **Nasadiť → Spravovať nasadenia → ceruzka → Verzia: Nová verzia → Nasadiť**.
5. Obnov Google Tabuľku.

> [!CAUTION]
> Nepoužívaj **Nové nasadenie**. Vznikla by iná adresa a hra by server nenašla.

**Návrat k staršej verzii:** v **Spravovať nasadenia → ceruzka** vyber staršie číslo verzie a daj **Nasadiť**. Body ostanú.

### Hra (`index.html`)
Po zlúčení zmien do `main` sa web aktualizuje sám, zvyčajne do niekoľkých minút. Hráč uvidí v menu malé tlačidlo **Aktualizovať**. Prihlásenie, kvety ani skiny sa tým nestratia. Pravidlá pre úpravy kódu sú v [`CLAUDE.md`](../CLAUDE.md).

## 8. Riešenie problémov

| Problém | Riešenie |
|---|---|
| „Tento účet nemá prístup“ | Prihlás sa Google účtom správcu. |
| „Prihlásenie vypršalo“ | Prešlo 6 hodín, prihlás sa znova. |
| „Server hry ešte nemá novú verziu“ | Nasaď nový `Code.gs` podľa [časti 7](#server-codegs). |
| Tlačidlo Google sa neukáže | Skontroluj internet, vypni blokovanie reklám a obnov stránku. |
| Google píše chybu `origin` | V Google Cloud Console pridaj do **Authorized JavaScript origins** adresu `https://bucala.github.io`. |
| V tabuľke nie je menu Ňufko | Obnov stránku tabuľky a počkaj pár sekúnd. Skontroluj, či je nový kód uložený. |
| Google píše, že aplikácia nie je overená | Je to tvoj vlastný skript. Zvoľ **Rozšírené → Prejsť na projekt** a potvrď. |
| Prehľad ukazuje málo hrajúcich hráčov | Rátajú sa len hráči s hrou vo verzii 14 a novšou. |
| Zverejnená zmena sa hráčovi neukázala | Musí hru zavrieť a znova otvoriť. |
| Tabuľka bodov sa nenačíta | V Apps Scripte spusti `kontrola`. Chyby nájdeš v časti **Spustenia** (Executions). |

## 9. Bezpečnosť

- **Google Tabuľku nikomu nezdieľaj.** Kto ju môže upravovať, môže meniť body aj skript.
- **Zabezpeč svoj Google účet** dvojstupňovým overením. Kto sa doň dostane, ovláda aj hru.
- **V kóde nie je tvoj e-mail**, len jeho odtlačok v riadku `ADMIN` v `Code.gs`.
- **Zmena správcu:** odtlačok nového e-mailu (malými písmenami) získaš príkazom nižšie. Vlož ho do `ADMIN` a nasaď novú verziu servera. E-mail do repozitára nepíš.
  ```
  printf '%s' 'novy@email' | openssl dgst -sha256 -binary | base64
  ```
- **Podvádzanie sa nedá úplne vylúčiť.** Hra beží v zariadení hráča a server odmietne len zjavne nemožné behy. Podozrivé body skontroluj v hárku `statistiky`.
- **O hráčoch sa ukladá** prezývka, body, počet behov, čas posledného behu a pri prihlásení cez Google odtlačok Google ID. E-maily hráčov sa neukladajú.
