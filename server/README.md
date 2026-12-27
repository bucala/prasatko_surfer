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
Hárok **statistiky** v tvojej Google Tabuľke ukazuje počet registrovaných hráčov, koľkí práve hrajú, koľkí majú hru otvorenú a koľkí registrovaní hrali tento týždeň. Čísla sa obnovujú každú minútu. Vidí ich len ten, kto má prístup k tabuľke, hra ich nikde nezobrazuje, preto tabuľku nikomu nezdieľaj.

Hárok sa vytvorí sám po aktualizácii servera, keď niekto otvorí hru vo verzii 14 alebo novšej. Hneď ho vytvoríš tak, že v editore vyberieš funkciu **statistiky** a stlačíš **Spustiť**. Hráči so staršou verziou hry sa do práve hrajúcich nerátajú.

## Správa hry (stránka `admin/`)
Na adrese **https://bucala.github.io/prasatko_surfer/admin/** sa majiteľ prihlási svojím Google účtom a vidí štatistiky, mení nastavenia a prostredie hry a skúša ich v testovacej hre.

- Prístup kontroluje server: overí prihlásenie u Googlu a porovná odtlačok e-mailu s `ADMIN` v [`Code.gs`](Code.gs). Prihlásenie platí najviac 6 hodín.
- Iný účet nastavíš tak, že do `ADMIN` vložíš SHA-256 odtlačok jeho e-mailu (malými písmenami) v tvare base64.
- Bez prihlásenia sa neotvorí ani testovacia hra, a to ani priamou adresou.
- Zverejnené nastavenia dostane hráč pri ďalšom otvorení hry a platia od najbližšieho behu. Server uloží len povolené hodnoty.
- Denné počty sa zbierajú v hárku `dni`.

## Vynulovanie tabuľky
V editore Apps Script vyber hore funkciu **vynulujTabulku** a stlač **Spustiť**. Vynuluje sa len spoločná tabuľka. Prihlásenia, prezývky aj osobné rekordy (stĺpec `rekord`) ostanú, skiny a kvety sú uložené v zariadení hráča a reset sa ich netýka. Pôvodný stav ostane v novom hárku `zaloha …`.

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
