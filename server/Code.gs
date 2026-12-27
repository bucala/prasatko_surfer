// Server pre tabuľku hry „Ňufko: Sakura beh“ (Google Apps Script + Google Tabuľka).
// Návod na nasadenie je v server/README.md.
const CLIENT_ID = '27503217334-7phnjr0egnor0hboq403vnuljc7nr1fv.apps.googleusercontent.com';
const HEAD = ['id', 'prezyvka', 'najlepsi', 'spolu', 'behy', 'token', 'token_do', 'posledny', 'tyzden', 'tyz_bod', 'rekord'];
const SESSION_DAYS = 90;
const MAX_PLAYERS = 5000;
// Správca hry: odtlačok (SHA-256) jeho Google e-mailu. Samotný e-mail tu nie je, lebo repozitár je verejný.
const ADMIN = '1zuRKZacuknIEzSFtAfgffm2hKYetsJ69W0GWF33Hrk=';

// ==================== PRÍKAZY ====================
// Najľahšie cez menu „Ňufko“ hore v Google Tabuľke (objaví sa po jej obnovení). Dajú sa spustiť aj tu: vyber funkciu hore a stlač Run.
//   statistiky           – vytvorí alebo obnoví hárok so všetkými údajmi hry (nič nemaže)
//   kontrola             – vypíše do záznamu tabuľku bodov, ktorú vidia hráči (nič nemení)
//   zalohujTabulku       – uloží kópiu hráčov do hárku „kopia …“ (nič nemení)
//   vynulujTabulku       – POZOR: vynuluje body všetkým, pôvodné uloží do hárku „zaloha …“
//   vratBodyZoZalohy     – vráti body z posledného vynulovania
//   predvoleneNastavenia – vráti pôvodnú rýchlosť, prostredie a ostatné nastavenia hry všetkým hráčom

function statistiky() {
  locked(() => { sheet(); activeSheet(); drawStats(); });
}

function kontrola() { console.log(JSON.stringify(top())); }

function zalohujTabulku() { locked(() => copyPlayers('kopia ')); }

// Hráči ostanú prihlásení, zmažú sa len body v tabuľke. Osobný rekord sa uloží do stĺpca „rekord“ a hráčovi ostane.
function vynulujTabulku() {
  locked(() => {
    const s = sheet(), n = s.getLastRow() - 1;
    if (n < 1) return;
    copyPlayers('zaloha ');
    s.getRange(2, HEAD.indexOf('rekord') + 1, n, 1).setValues(rows().map(r => [record(r)]));
    for (const k of ['najlepsi', 'spolu', 'behy', 'tyzden', 'tyz_bod']) s.getRange(2, HEAD.indexOf(k) + 1, n, 1).setValues(Array.from({ length: n }, () => [0]));
  });
}

// Body zo zálohy sa pripočítajú k tým, ktoré hráči nahrali po vynulovaní. Použitá záloha sa premenuje, aby sa nepripočítala dvakrát.
function vratBodyZoZalohy() {
  return locked(() => {
    const z = SpreadsheetApp.getActiveSpreadsheet().getSheets().filter(s => s.getName().indexOf('zaloha ') === 0).sort((a, b) => a.getName() < b.getName() ? 1 : -1)[0];
    if (!z) return '';
    const v = z.getDataRange().getValues(), col = k => v[0].indexOf(k), num = (o, k) => col(k) < 0 ? 0 : Number(o[col(k)]) || 0, old = {};
    v.slice(1).forEach(o => { old[o[col('id')]] = o; });
    const all = rows();
    if (!all.length) return '';
    for (const r of all) {
      const o = old[r.id]; if (!o) continue;
      const w = num(o, 'tyzden'), now = Number(r.tyzden) || 0;
      r.najlepsi = Math.max(Number(r.najlepsi) || 0, num(o, 'najlepsi'));
      r.spolu = (Number(r.spolu) || 0) + num(o, 'spolu'); r.behy = (Number(r.behy) || 0) + num(o, 'behy');
      if (w === now) r.tyz_bod = Math.max(Number(r.tyz_bod) || 0, num(o, 'tyz_bod')); else if (w > now) { r.tyzden = w; r.tyz_bod = num(o, 'tyz_bod'); }
    }
    for (const k of ['najlepsi', 'spolu', 'behy', 'tyzden', 'tyz_bod']) sheet().getRange(2, HEAD.indexOf(k) + 1, all.length, 1).setValues(all.map(r => [r[k] === '' ? 0 : r[k]]));
    const name = z.getName(); z.setName('pouzita ' + name); return name;
  });
}

function predvoleneNastavenia() { locked(() => setConfig({})); }

// Menu v Google Tabuľke. Pri otvorení tabuľky sa zároveň obnoví hárok „statistiky“.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Ňufko')
    .addItem('Obnoviť štatistiky', 'statistiky')
    .addItem('Zálohovať hráčov', 'menuZaloha')
    .addSeparator()
    .addItem('Vynulovať tabuľku bodov…', 'menuVynulovat')
    .addItem('Vrátiť body zo zálohy…', 'menuVratit')
    .addItem('Predvolené nastavenia hry…', 'menuPredvolene')
    .addToUi();
  try { statistiky(); } catch (e) { console.error(e); }
}
function ask(title, text) { const ui = SpreadsheetApp.getUi(); return ui.alert(title, text, ui.ButtonSet.YES_NO) === ui.Button.YES; }
const tell = t => SpreadsheetApp.getActiveSpreadsheet().toast(t, 'Ňufko', 8);
function menuZaloha() { zalohujTabulku(); tell('Hráči sú uložení v novom hárku „kopia …“.'); }
function menuVynulovat() {
  if (!ask('Vynulovať tabuľku bodov?', 'Všetkým hráčom sa v spoločnej tabuľke vynulujú body. Prihlásenie, osobné rekordy, kvety a skiny ostanú. Pôvodné body sa uložia do zálohy.')) return;
  vynulujTabulku(); statistiky(); tell('Tabuľka je vynulovaná, záloha je v hárku „zaloha …“.');
}
function menuVratit() {
  if (!ask('Vrátiť body zo zálohy?', 'Body z posledného vynulovania sa pripočítajú k terajším.')) return;
  const n = vratBodyZoZalohy(); statistiky(); tell(n ? 'Body sú späť z hárku „' + n + '“.' : 'Nenašla sa žiadna záloha z vynulovania.');
}
function menuPredvolene() {
  if (!ask('Vrátiť predvolené nastavenia?', 'Zmení sa rýchlosť, prostredie a ostatné nastavenia hry pre všetkých hráčov na pôvodné hodnoty.')) return;
  predvoleneNastavenia(); statistiky(); tell('Hra má predvolené nastavenia.');
}

function locked(f) { const lock = LockService.getScriptLock(); lock.waitLock(20000); try { return f(); } finally { lock.releaseLock(); } }
const stamp = () => new Date().toISOString().slice(0, 19).replace(/:/g, '-');
const copyPlayers = pre => sheet().copyTo(SpreadsheetApp.getActiveSpreadsheet()).setName(pre + stamp());

// ==================== SERVER HRY ====================
function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.a === 'top') return out(top(q.token));
    if (q.a === 'cfg') return out({ cfg: config() });
    if (q.a === 'admin') return out(adminLogin(q.credential));
    if (q.a === 'over') return out(isAdmin(q.adm) ? { ok: 1 } : NO);
    if (q.a === 'prehlad') return out(isAdmin(q.adm) ? overview() : NO);
    if (q.a === 'ping') return out(ping(q.id, q.play));
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (q.a === 'join') return out(join(q.name));
      if (q.a === 'login') return out(login(q.credential));
      if (q.a === 'name') return out(rename(q.token, q.name));
      if (q.a === 'run') return out(run(q.token, q.run));
      if (q.a === 'nastav') return out(isAdmin(q.adm) ? setConfig(q.cfg) : NO);
      return out({ error: 'neznama poziadavka' });
    } finally { lock.releaseLock(); }
  } catch (err) { console.error(err); return out({ error: 'chyba servera' }); }
}
function doGet() { return out(top()); }
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('hraci');
  if (!s) { s = ss.insertSheet('hraci'); s.appendRow(HEAD); }
  // staršia tabuľka: doplnia sa len názvy nových stĺpcov, údaje ostanú
  else if (s.getLastColumn() < HEAD.length) s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]);
  return s;
}
// poradové číslo týždňa, začína sa v pondelok (UTC)
const week = t => Math.floor((t / 864e5 + 3) / 7);
const rows = () => sheet().getDataRange().getValues().slice(1).map((v, i) => {
  const r = { row: i + 2 };
  HEAD.forEach((k, j) => r[k] = v[j]);
  return r;
});
const write = r => sheet().getRange(r.row, 1, 1, HEAD.length).setValues([HEAD.map(k => r[k] === undefined ? '' : r[k])]);
const hash = t => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t));
// prezývka: bez riadiacich znakov a bez začiatku, ktorý by tabuľka brala ako vzorec
const clean = n => String(n || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/^[\s=+\-@']+/, '').trim().slice(0, 16) || 'Hráč';
const me = token => token ? rows().find(r => r.token === hash(String(token)) && r.token_do > Date.now()) : null;
const record = r => Math.max(Number(r.rekord) || 0, Number(r.najlepsi) || 0);   // osobný rekord, prežije vynulovanie tabuľky
const profile = r => ({ name: r.prezyvka, best: r.najlepsi, total: r.spolu, runs: r.behy, rec: record(r) });

// Google overí podpis a platnosť tokenu; my skontrolujeme, že patrí tejto hre
function verify(credential) {
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  const info = JSON.parse(res.getContentText());
  if (info.aud !== CLIENT_ID || !info.sub || Number(info.exp) * 1000 < Date.now()) return null;
  return info;
}
function login(credential) {
  const info = verify(credential);
  if (!info) return { error: 'prihlasenie zlyhalo' };
  const id = hash(info.sub);   // e-mail ani Google ID sa neukladajú
  let r = rows().find(x => x.id === id);
  if (!r) {
    sheet().appendRow([id, clean(info.given_name), 0, 0, 0, '', 0, 0]);
    day({ novi: 1 });
    r = rows().find(x => x.id === id);
  }
  return session(r, SESSION_DAYS);
}
function session(r, days) {
  const token = Utilities.getUuid() + Utilities.getUuid();
  r.token = hash(token);
  r.token_do = Date.now() + days * 864e5;
  write(r);
  return { token: token, me: profile(r) };
}
const taken = (name, row) => rows().some(r => r.row !== row && String(r.prezyvka).toLowerCase() === name.toLowerCase());

// Prihlásenie len prezývkou. Kľúč ostáva v prehliadači hráča, preto platí dlho.
function join(name) {
  if (!String(name || '').trim()) return { error: 'prazdna prezyvka' };
  const n = clean(name), all = rows();
  if (taken(n, 0)) return { error: 'obsadena prezyvka' };
  if (all.length >= MAX_PLAYERS) return { error: 'tabulka je plna' };
  const id = 'host:' + Utilities.getUuid();
  sheet().appendRow([id, n, 0, 0, 0, '', 0, 0]);
  day({ novi: 1 });
  return session(rows().find(r => r.id === id), 3650);
}

function rename(token, name) {
  const r = me(token);
  if (!r) return { error: 'neprihlaseny' };
  const n = clean(name);
  if (taken(n, r.row)) return { error: 'obsadena prezyvka' };
  r.prezyvka = n;
  write(r);
  return { me: profile(r) };
}

// Hra beží v prehliadači, takže podvádzanie sa nedá úplne vylúčiť. Odmietnu sa zjavne nemožné behy.
function plausible(x) {
  const n = [x.score, x.dist, x.coins, x.time];
  if (!n.every(v => Number.isFinite(v) && v >= 0)) return false;
  return x.time >= 1 && x.time < 14400 && x.dist <= x.time * 160 && x.coins <= x.dist * 2 + 60 && x.score <= x.dist * 2 + x.coins * 10 + 10020;   // rezerva na body za udalosti
}

function run(token, x) {
  const r = me(token);
  if (!r) return { error: 'neprihlaseny' };
  if (!x || !plausible(x)) return { error: 'neplatny beh' };
  // ten istý beh poslaný dvakrát sa nezapočíta
  const at = Math.floor(Number(x.at) || 0);
  if (at && at === r.posledny) return { me: profile(r) };
  const s = Math.floor(x.score);
  r.najlepsi = Math.max(r.najlepsi, s);
  r.spolu += s;
  r.behy += 1;
  r.posledny = Math.min(at, Date.now() + 60000);
  // beh bez signálu môže prísť neskôr, ráta sa do týždňa, keď sa hral
  const w = week(Math.min(at || Date.now(), Date.now()));
  if (w === r.tyzden) r.tyz_bod = Math.max(r.tyz_bod, s);
  else if (w > (r.tyzden || 0)) { r.tyzden = w; r.tyz_bod = s; }
  write(r);
  day({ behy: 1 });
  return { me: profile(r) };
}

// ---------- štatistiky len pre majiteľa tabuľky ----------
// Hárok „statistiky“ vidí len ten, komu patrí táto Google Tabuľka. Do hry sa z neho nič neposiela.
// Celý ho kreslí skript, vlastné poznámky si píš do iného hárku.
const ACTIVE_ROWS = 2000;
function activeSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let a = ss.getSheetByName('aktivni');
  if (!a) { a = ss.insertSheet('aktivni'); a.appendRow(['id', 'naposledy', 'hra']); a.hideSheet(); }
  if (!ss.getSheetByName('statistiky')) drawStats();
  return a;
}
const LABELS = { speed: 'Rýchlosť hry', dens: 'Hustota prekážok', coins: 'Kvety za beh (násobok)', ev1: 'Vesmír od bodov', ev2: 'More od bodov', prize: 'Body za event', slow: 'Rýchlosť po zákrute', turn: 'Zákruta každých (s)', world: 'Začiatočná krajina', time: 'Denná doba', petals: 'Lietajúce lupienky', light: 'Jas', tone: 'Nádych oblohy' };
const NAMES = { world: ['Sakurová krajina', 'Javorové hory', 'Snehové kráľovstvo', 'Mesto lampiónov'], time: ['Strieda sa', 'Deň', 'Západ slnka', 'Noc'], tone: ['Pôvodný', 'Ružový', 'Zlatý', 'Modrý', 'Zelený', 'Fialový'] };
function drawStats() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName('statistiky') || ss.insertSheet('statistiky', 0);
  const all = rows(), now = week(Date.now()), cfg = config(), live = 'aktivni!B2:B>NOW()-2/1440';
  s.clear();
  if (s.getMaxRows() < all.length + 3) s.insertRowsAfter(s.getMaxRows(), all.length + 3 - s.getMaxRows());
  if (s.getMaxColumns() < 20) s.insertColumnsAfter(s.getMaxColumns(), 20 - s.getMaxColumns());
  const block = (col, title, head, list) => {
    const w = head.length;
    s.getRange(1, col, 1, 1).setValues([[title]]).setFontSize(14).setFontWeight('bold');
    s.getRange(2, col, 1, w).setValues([head]).setFontWeight('bold').setBackground('#ffe3ec');
    if (list.length) s.getRange(3, col, list.length, w).setValues(list);
  };
  // prvý blok sú vzorce, prepočítajú sa každú minútu, aj keď práve nikto nehrá
  block(1, 'Ňufko – teraz a spolu', ['Údaj', 'Hodnota'], [
    ['Registrovaní hráči', '=COUNTA(hraci!A2:A)'],
    ['z toho cez Google', '=COUNTA(hraci!A2:A)-COUNTIF(hraci!A2:A;"host:*")'],
    ['Práve hrajú', '=SUMPRODUCT((' + live + ')*(aktivni!C2:C=1))'],
    ['Majú otvorenú hru', '=SUMPRODUCT((' + live + ')*1)'],
    ['Hrali tento týždeň (registrovaní)', '=SUMPRODUCT((hraci!I2:I=INT((NOW()-25566)/7))*1)'],
    ['Odohrané behy', '=SUM(hraci!E2:E)'],
    ['Body spolu', '=SUM(hraci!D2:D)'],
    ['Najlepší beh v tabuľke', '=MAX(hraci!C2:C)'],
    ['Ostatné stĺpce sú z', new Date()]
  ]);
  block(4, 'Všetci hráči', ['Poradie', 'Prezývka', 'Najlepší beh', 'Spolu bodov', 'Behy', 'Tento týždeň', 'Osobný rekord', 'Naposledy hral', 'Prihlásenie'],
    all.sort((a, b) => b.najlepsi - a.najlepsi || record(b) - record(a)).map((r, i) => [i + 1, r.prezyvka, r.najlepsi, r.spolu, r.behy, r.tyzden === now ? r.tyz_bod : 0, record(r), r.posledny > 0 ? new Date(Number(r.posledny)) : '', String(r.id).startsWith('host:') ? 'prezývka' : 'Google']));
  block(14, 'Posledných 30 dní', ['Deň', 'Behy', 'Noví hráči', 'Najviac naraz'],
    daySheet().getDataRange().getValues().slice(1).slice(-30).reverse().map(r => { const d = String(r[0]); return [d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6), r[1], r[2], r[3]]; }));
  block(19, 'Nastavenia hry', ['Nastavenie', 'Hodnota'], Object.keys(RULES).map(k => {
    const v = typeof cfg[k] === 'number' ? cfg[k] : RULES[k][0];
    return [LABELS[k], NAMES[k] ? NAMES[k][v - RULES[k][1]] : v];
  }));
  s.getRange(5, 1, 1, 2).setFontWeight('bold');
  s.getRange(11, 2, 1, 1).setNumberFormat('d.m.yyyy h:mm'); s.getRange(3, 11, Math.max(1, all.length), 1).setNumberFormat('d.m.yyyy h:mm');
  [[1, 250], [2, 130], [5, 150], [11, 130], [19, 190], [20, 140]].forEach(c => s.setColumnWidth(c[0], c[1]));
  s.setFrozenRows(2);
  ss.setRecalculationInterval(SpreadsheetApp.RecalculationInterval.MINUTE);
}
// Otvorená hra sa raz za minútu ozve náhodným číslom, ktoré nie je spojené s hráčom.
function ping(id, play) {
  if (!/^[a-z0-9]{8,24}$/.test(String(id || ''))) return { error: 'neplatne cislo' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(3000)) return { ok: 0 };   // skóre má prednosť, ozve sa o minútu
  try {
    const a = activeSheet(), all = a.getDataRange().getValues().slice(1), old = Date.now() - 36e5;
    let i = all.findIndex(r => r[0] === id);
    if (i < 0) i = all.findIndex(r => new Date(r[1]).getTime() < old);   // staré riadky sa použijú znova
    if (i < 0 && all.length >= ACTIVE_ROWS) return { ok: 0 };
    const row = [id, new Date(), play ? 1 : 0];
    if (i < 0) a.appendRow(row); else a.getRange(i + 2, 1, 1, 3).setValues([row]);
    day({ max: live(all.filter(r => r[0] !== id)).length + 1 });
    return { ok: 1 };
  } finally { lock.releaseLock(); }
}

// ---------- správca (stránka admin/) ----------
const NO = { error: 'bez pristupu' };
function adminLogin(credential) {
  const info = verify(credential);
  if (!info || String(info.email_verified) !== 'true' || hash(String(info.email || '').toLowerCase()) !== ADMIN) return NO;
  const token = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('adm:' + hash(token), '1', 21600);   // prihlásenie platí 6 hodín
  return { adm: token };
}
const isAdmin = t => !!t && CacheService.getScriptCache().get('adm:' + hash(String(t))) === '1';

// Nastavenia hry pre všetkých: [predvolené, najmenej, najviac], rovnaké medze má index.html
const RULES = { speed: [1, .7, 1.3], dens: [1, .6, 1.2], coins: [1, 1, 3], ev1: [60000, 20000, 200000], ev2: [90000, 30000, 400000], prize: [2000, 0, 5000], slow: [.68, .4, 1], turn: [60, 30, 180], world: [0, 0, 3], time: [-1, -1, 2], petals: [1, 0, 1], light: [1, .7, 1.4], tone: [0, 0, 5] };
const config = () => { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('cfg') || '{}'); } catch (e) { return {}; } };
function setConfig(c) {
  const o = {};
  // uložia sa len hodnoty, ktoré sa líšia od predvolených
  for (const k in RULES) { const d = RULES[k], v = c && c[k]; if (typeof v === 'number' && isFinite(v) && v !== d[0]) o[k] = Math.min(d[2], Math.max(d[1], v)); }
  PropertiesService.getScriptProperties().setProperty('cfg', JSON.stringify(o));
  return { cfg: o };
}

// Denný súčet v hárku „dni“: odohrané behy, noví hráči, najviac naraz otvorených hier
const DAY = ['den', 'behy', 'novi', 'max'];
function daySheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName('dni');
  if (!s) { s = ss.insertSheet('dni'); s.appendRow(DAY); }
  return s;
}
const today = () => Number(Utilities.formatDate(new Date(), 'Europe/Bratislava', 'yyyyMMdd'));
function day(add) {
  const s = daySheet(), n = s.getLastRow(), d = today(), last = n > 1 ? s.getRange(n, 1, 1, 4).getValues()[0] : null;
  const same = last && Number(last[0]) === d, r = same ? last.map(Number) : [d, 0, 0, 0], was = r.join();
  r[1] += add.behy || 0; r[2] += add.novi || 0; r[3] = Math.max(r[3], add.max || 0);
  if (!same) s.appendRow(r); else if (r.join() !== was) s.getRange(n, 1, 1, 4).setValues([r]);
}
const live = list => list.filter(r => new Date(r[1]).getTime() > Date.now() - 12e4);
function overview() {
  const all = rows(), now = week(Date.now()), a = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('aktivni');
  const on = a ? live(a.getDataRange().getValues().slice(1)) : [], sum = k => all.reduce((n, r) => n + (Number(r[k]) || 0), 0);
  return {
    reg: all.length, google: all.filter(r => !String(r.id).startsWith('host:')).length,
    play: on.filter(r => Number(r[2]) === 1).length, open: on.length,
    week: all.filter(r => r.tyzden === now).length, runs: sum('behy'), points: sum('spolu'),
    days: daySheet().getDataRange().getValues().slice(1).slice(-14).map(r => r.map(Number)),
    last: all.filter(r => r.posledny > 0).sort((x, y) => y.posledny - x.posledny).slice(0, 10).map(r => ({ name: r.prezyvka, best: record(r), runs: r.behy, at: r.posledny })),
    cfg: config()
  };
}

function top(token) {
  const all = rows(), mine = token ? hash(String(token)) : '';
  const now = week(Date.now());
  const list = (key, from) => (from || all).filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 20)
    .map(r => ({ name: r.prezyvka, score: r[key], me: r.token === mine }));
  return { best: list('najlepsi'), total: list('spolu'), week: list('tyz_bod', all.filter(r => r.tyzden === now)) };
}
