# Pravidlá pre zmeny hry

- **Pri každej zmene `index.html` zvýš číslo `data-v` v značke `<html>`.** Podľa neho hra ponúkne tlačidlo „Aktualizovať“. Zmeny mimo `index.html` ho nezvyšujú. Bez zvýšenia sa zmena k hráčom nedostane, lebo `sw.js` otvára verziu uloženú v zariadení.
- **Aktualizácia nesmie odhlásiť hráča ani zmazať postup.** Nemeň kľúč `nufko` v localStorage ani význam uložených polí (`auth`, `coins`, `own`, `queue`…). Nové polia dostanú predvolenú hodnotu.
- **Stránka sa neobnovuje sama** (jediná výnimka je vynútená aktualizácia nižšie). Novú verziu oznamuje len malé tlačidlo v menu pred postavičkou. Kontroluje sa iba pri otvorení stránky a po aktualizácii tlačidlo zmizne. Service worker (`sw.js`) smie uloženú hru vymeniť iba pri adrese s `?v=`, teda po ťuknutí na tlačidlo.
- **Vynútená aktualizácia len na výslovnú žiadosť používateľa:** nastav na nové číslo `data-v` aj `data-min` v značke `<html>` a `MIN` v `sw.js`. Staršia verzia sa potom vymení sama, ale len v menu, nikdy počas behu. Pri bežných zmenách ich nemeň.
- **Server (`server/Code.gs`):** staré prihlásenia musia ostať platné (stĺpce `token`, `token_do`). Nasadzuje sa cez *Manage deployments → New version*, aby adresa ostala rovnaká. Staršia verzia hry musí so serverom ďalej fungovať.
