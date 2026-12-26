# Pravidlá pre zmeny hry

- **Pri každej zmene `index.html` zvýš číslo `data-v` v značke `<html>`.** Podľa neho hra ponúkne tlačidlo „Aktualizovať“. Zmeny mimo `index.html` ho nezvyšujú.
- **Aktualizácia nesmie odhlásiť hráča ani zmazať postup.** Nemeň kľúč `nufko` v localStorage ani význam uložených polí (`auth`, `coins`, `own`, `queue`…). Nové polia dostanú predvolenú hodnotu.
- **Stránka sa nikdy neobnovuje sama.** Novú verziu oznamuje len malé tlačidlo v menu pred postavičkou. Kontroluje sa iba pri otvorení stránky a po aktualizácii tlačidlo zmizne.
- **Server (`server/Code.gs`):** staré prihlásenia musia ostať platné (stĺpce `token`, `token_do`). Nasadzuje sa cez *Manage deployments → New version*, aby adresa ostala rovnaká. Staršia verzia hry musí so serverom ďalej fungovať.
