// Server pre tabuľku hry „Ňufko: Sakura beh“ (Google Apps Script + Google Tabuľka).
// Návod na nasadenie je v server/README.md.
const CLIENT_ID = '27503217334-7phnjr0egnor0hboq403vnuljc7nr1fv.apps.googleusercontent.com';
const HEAD = ['id', 'prezyvka', 'najlepsi', 'spolu', 'behy', 'token', 'token_do', 'posledny', 'tyzden', 'tyz_bod', 'rekord'];
const SESSION_DAYS = 90;
const MAX_PLAYERS = 5000;

// Na kontrolu v editore: stlač Run. V zázname sa má ukázať {"best":[...],"total":[...],"week":[...]}.
function kontrola() { console.log(JSON.stringify(top())); }

// Vynulovanie tabuľky: v editore vyber túto funkciu a stlač Run. Hráči ostanú prihlásení,
// zmažú sa len body v tabuľke. Osobný rekord sa uloží do stĺpca „rekord“ a hráčovi ostane. Pôvodné hodnoty ostanú v novom hárku „zaloha …“.
function vynulujTabulku() {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const s = sheet(), n = s.getLastRow() - 1;
    if (n < 1) return;
    s.copyTo(SpreadsheetApp.getActiveSpreadsheet()).setName('zaloha ' + new Date().toISOString().slice(0, 19).replace(/:/g, '-'));
    s.getRange(2, HEAD.indexOf('rekord') + 1, n, 1).setValues(rows().map(r => [record(r)]));
    for (const k of ['najlepsi', 'spolu', 'behy', 'tyzden', 'tyz_bod']) s.getRange(2, HEAD.indexOf(k) + 1, n, 1).setValues(Array.from({ length: n }, () => [0]));
  } finally { lock.releaseLock(); }
}

function doPost(e) {
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.a === 'top') return out(top(q.token));
    if (q.a === 'ping') return out(ping(q.id, q.play));
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (q.a === 'join') return out(join(q.name));
      if (q.a === 'login') return out(login(q.credential));
      if (q.a === 'name') return out(rename(q.token, q.name));
      if (q.a === 'run') return out(run(q.token, q.run));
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

function login(credential) {
  // Google overí podpis a platnosť tokenu; my skontrolujeme, že patrí tejto hre
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return { error: 'prihlasenie zlyhalo' };
  const info = JSON.parse(res.getContentText());
  if (info.aud !== CLIENT_ID || !info.sub || Number(info.exp) * 1000 < Date.now()) return { error: 'prihlasenie zlyhalo' };
  const id = hash(info.sub);   // e-mail ani Google ID sa neukladajú
  let r = rows().find(x => x.id === id);
  if (!r) {
    sheet().appendRow([id, clean(info.given_name), 0, 0, 0, '', 0, 0]);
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
  return x.time >= 1 && x.time < 14400 && x.dist <= x.time * 90 && x.coins <= x.dist * 2 + 60 && x.score <= x.dist * 2 + x.coins * 10 + 20;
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
  return { me: profile(r) };
}

// ---------- štatistiky len pre majiteľa tabuľky ----------
// Hárok „statistiky“ vidí len ten, komu patrí táto Google Tabuľka. Do hry sa z neho nič neposiela.
// Vytvorí sa sám po prvom hráčovi s novou verziou hry, alebo hneď po spustení tejto funkcie v editore.
function statistiky() {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { sheet(); activeSheet(); } finally { lock.releaseLock(); }
}
const ACTIVE_ROWS = 2000;
function activeSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let a = ss.getSheetByName('aktivni');
  if (!a) { a = ss.insertSheet('aktivni'); a.appendRow(['id', 'naposledy', 'hra']); a.hideSheet(); }
  if (!ss.getSheetByName('statistiky')) {
    // vzorce sa prepočítajú každú minútu, aj keď práve nikto nehrá
    const s = ss.insertSheet('statistiky', 0), live = 'aktivni!B2:B>NOW()-2/1440';
    s.getRange(1, 1, 7, 2).setValues([
      ['Ňufko – štatistiky', ''],
      ['Registrovaní hráči', '=COUNTA(hraci!A2:A)'],
      ['z toho cez Google', '=COUNTA(hraci!A2:A)-COUNTIF(hraci!A2:A;"host:*")'],
      ['Práve hrajú', '=SUMPRODUCT((' + live + ')*(aktivni!C2:C=1))'],
      ['Majú otvorenú hru', '=SUMPRODUCT((' + live + ')*1)'],
      ['Hrali tento týždeň (registrovaní)', '=SUMPRODUCT((hraci!I2:I=INT((NOW()-25566)/7))*1)'],
      ['Obnovuje sa každú minútu. Posledné zmeny môžu meškať asi 2 minúty.', '']
    ]);
    s.getRange(1, 1, 6, 2).setFontSize(16); s.getRange(1, 1, 1, 2).setFontWeight('bold'); s.getRange(4, 1, 1, 2).setFontWeight('bold').setBackground('#ffe3ec');
    s.setColumnWidth(1, 380); s.setColumnWidth(2, 120);
    ss.setRecalculationInterval(SpreadsheetApp.RecalculationInterval.MINUTE);
  }
  return a;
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
    return { ok: 1 };
  } finally { lock.releaseLock(); }
}

function top(token) {
  const all = rows(), mine = token ? hash(String(token)) : '';
  const now = week(Date.now());
  const list = (key, from) => (from || all).filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 20)
    .map(r => ({ name: r.prezyvka, score: r[key], me: r.token === mine }));
  return { best: list('najlepsi'), total: list('spolu'), week: list('tyz_bod', all.filter(r => r.tyzden === now)) };
}
