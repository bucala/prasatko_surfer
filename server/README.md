# Online tabuľka – nasadenie

Hra funguje aj bez servera (tabuľka potom ukazuje len behy v tomto zariadení). Pre spoločnú tabuľku:

## 1. Server (Google Apps Script)
1. Vytvor novú [Google Tabuľku](https://sheets.new).
2. **Rozšírenia → Apps Script**. Zmaž ukážkový kód a vlož obsah súboru [`Code.gs`](Code.gs). Ulož.
3. **Nasadiť → Nové nasadenie → Webová aplikácia**.
   - Spustiť ako: **Ja**
   - Prístup: **Ktokoľvek**
4. Potvrď oprávnenia a skopíruj adresu, ktorá končí na `/exec`.
5. Kontrola: otvor adresu v prehliadači, má sa zobraziť `{"best":[],"total":[],"week":[]}`.
6. V `index.html` ju vlož do riadku `const API = '';`.

## Aktualizácia servera
Vlož nový obsah [`Code.gs`](Code.gs), ulož a potom **Nasadiť → Spravovať nasadenia → ceruzka → Verzia: Nová verzia → Nasadiť**. Adresa ostane rovnaká, hráči ostanú prihlásení a skóre sa zachová. Do hárka `hraci` pribudnú dva stĺpce pre týždennú tabuľku. Kým server neaktualizuješ, hra záložku **Týždeň** neukáže.

## Štatistiky len pre teba
Hárok **statistiky** v tvojej Google Tabuľke ukazuje na jednom mieste koľkí práve hrajú a koľko je registrovaných, zoznam všetkých hráčov s bodmi, posledných 30 dní a platné nastavenia hry. Čísla v prvom bloku sa obnovujú každú minútu, ostatné pri otvorení tabuľky alebo cez menu **Ňufko → Obnoviť štatistiky**. Vidí ich len ten, kto má prístup k tabuľke, preto ju nikomu nezdieľaj.

Hárok celý prekresľuje skript, vlastné poznámky si píš do iného hárku. Hráči so staršou verziou hry ako 14 sa do práve hrajúcich nerátajú.

## Príkazy
Podrobná príručka správcu je v [admin/README.md](../admin/README.md).

Po obnovení Google Tabuľky pribudne hore menu **Ňufko**. Príkazy, ktoré niečo menia hráčom, sa najprv opýtajú. Dajú sa spustiť aj v editore Apps Script, tam sa však nepýtajú.

| Menu | Funkcia v editore | Čo spraví |
|---|---|---|
| Obnoviť štatistiky | `statistiky` | prekreslí hárok `statistiky` |
| Zálohovať hráčov | `zalohujTabulku` | kópia hráčov v hárku `kopia …` |
| Vynulovať tabuľku bodov… | `vynulujTabulku` | vynuluje body, pôvodné ostanú v `zaloha …` |
| Vrátiť body zo zálohy… | `vratBodyZoZalohy` | pripočíta body z posledného vynulovania |
| Predvolené nastavenia hry… | `predvoleneNastavenia` | vráti pôvodné nastavenia všetkým |
| – | `kontrola` | vypíše tabuľku bodov do záznamu |

## Správa hry (stránka `admin/`)
Na adrese **https://bucala.github.io/prasatko_surfer/admin/** sa majiteľ prihlási svojím Google účtom a vidí štatistiky, mení nastavenia a prostredie hry a skúša ich v testovacej hre.

- Prístup kontroluje server: overí prihlásenie u Googlu a porovná odtlačok e-mailu s `ADMIN` v [`Code.gs`](Code.gs). Prihlásenie platí najviac 6 hodín.
- Iný účet nastavíš tak, že do `ADMIN` vložíš SHA-256 odtlačok jeho e-mailu (malými písmenami) v tvare base64.
- Bez prihlásenia sa neotvorí ani testovacia hra, a to ani priamou adresou.
- Zverejnené nastavenia dostane hráč pri ďalšom otvorení hry a platia od najbližšieho behu. Server uloží len povolené hodnoty.
- Denné počty sa zbierajú v hárku `dni`.

## Vynulovanie tabuľky
V Google Tabuľke vyber **Ňufko → Vynulovať tabuľku bodov…**, alebo v editore Apps Script spusti funkciu **vynulujTabulku**. Vynuluje sa len spoločná tabuľka. Prihlásenia, prezývky aj osobné rekordy (stĺpec `rekord`) ostanú, skiny a kvety sú uložené v zariadení hráča a reset sa ich netýka. Pôvodný stav ostane v novom hárku `zaloha …`.

## Prihlásenie
Hráčovi stačí napísať prezývku, bez okna a bez účtu. Kľúč k nej ostáva v jeho prehliadači.

## 2. Prihlásenie cez Google (voliteľné, prenesie skóre medzi zariadeniami)
V [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) otvor OAuth klienta hry a do **Authorized JavaScript origins** pridaj:

```
https://bucala.github.io
```

Zmena sa môže prejaviť až po niekoľkých minútach. Ak je aplikácia v režime *Testing*, prihlásia sa len pridaní testovací používatelia; pre všetkých ju treba v **OAuth consent screen** zverejniť.

## Čo sa ukladá
Zahašované Google ID (ak sa hráč prihlási cez Google), prezývka (predvolene krstné meno, dá sa zmeniť), najlepší beh, najlepší beh týždňa, súčet bodov a počet behov. E-mail sa neukladá. Otvorená hra sa raz za minútu ozve náhodným číslom karty prehliadača, ktoré nie je spojené s hráčom a po čase sa prepíše. Prezývky a body v tabuľke vidí každý, kto hru otvorí.

Výsledky posiela prehliadač hráča, preto server odmietne len zjavne nemožné hodnoty.
