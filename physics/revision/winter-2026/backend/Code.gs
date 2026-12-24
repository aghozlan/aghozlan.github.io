/** @OnlyCurrentDoc */
/**
 * BJSS Winter Revision 2026 — engagement backend
 * Physics with Mr. Ghozlan · paste into: Winter Revision 2026 – Engagement ▸ Extensions ▸ Apps Script
 *
 * The three revision labs on aghozlan.github.io call this web app (JSONP, no login, no token):
 *   ?api=roster&lab=g7&cls=7A        → the class list for the name picker (names live only in this private sheet)
 *   ?api=log&d=[{...events...}]      → one row per event in "Log", and the student's row in the dashboard tab
 * Nothing here can read or change your Marks Book.
 */
var LABS = {
  g7:  { tab: 'Grade 7',        classes: ['7A', '7B', '7C', '7D'], stations: ['volume', 'surface', 'density', 'gas'] },
  g9:  { tab: 'Grade 9',        classes: ['9A', '9B', '9C', '9D'], stations: ['dc', 'group', 'ac', 'mains', 'res'] },
  g12se: { tab: 'Grade 12 SE',  classes: ['ECA', 'ECB'],           stations: ['work', 'me', 'forms', 'sources'] }
};
var HEAD_ROWS = 3;                 // rows 1–3: title, help, headers; students start on row 4
var COL = { id: 1, cls: 2, no: 3, name: 4, status: 5, done: 6, xp: 7, acc: 8, min: 9, signins: 10, first: 11, last: 12, lastAct: 13, st0: 14 };
var ACCEPTING = true;              // set to false to stop recording (the labs keep working for practice)

function doGet(e) {
  var p = (e && e.parameter) || {}, out;
  try {
    if (p.api === 'roster') out = roster_(p);
    else if (p.api === 'log') out = ACCEPTING ? log_(p) : { ok: true, closed: true };
    else out = { ok: true, service: 'BJSS winter revision 2026' };
  } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  var json = JSON.stringify(out), cb = p.callback;
  if (cb && /^[A-Za-z_$][\w$]{0,60}$/.test(cb)) return ContentService.createTextOutput(cb + '(' + json + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function roster_(p) {
  var lab = LABS[p.lab]; if (!lab || lab.classes.indexOf(p.cls) < 0) return { ok: false, error: 'unknown class' };
  var sh = SpreadsheetApp.getActive().getSheetByName(lab.tab), n = sh.getLastRow() - HEAD_ROWS; if (n < 1) return { ok: true, list: [] };
  var v = sh.getRange(HEAD_ROWS + 1, 1, n, 4).getValues(), list = [];
  for (var i = 0; i < v.length; i++) if (String(v[i][1]) === p.cls) list.push([Number(v[i][2]), String(v[i][3])]);
  return { ok: true, list: list };
}

function log_(p) {
  var evs = JSON.parse(p.d || '[]'); if (!evs.length) return { ok: true, n: 0 };
  if (evs.length > 20) evs = evs.slice(0, 20);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActive(), cache = CacheService.getScriptCache(), now = new Date(), logRows = [], n = 0;
    var byLab = {};
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i] || {}, lab = LABS[ev.lab]; if (!lab || !ev.sid || !/^[A-Z0-9]{2,3}-\d{2}$/.test(ev.sid)) continue;
      if (ev.id) { var key = 'e_' + String(ev.id).slice(0, 40); if (cache.get(key)) continue; cache.put(key, '1', 21600); }
      logRows.push([now, ev.ts || '', ev.lab, ev.sid, ev.cls || '', ev.no || '', ev.t || '', ev.st || '', ev.k === undefined ? '' : ev.k, ev.ok === undefined ? '' : ev.ok, ev.tries || '', ev.xp === undefined ? '' : ev.xp, ev.max || '', ev.best === undefined ? '' : ev.best, ev.sec || '', ev.total === undefined ? '' : ev.total]);
      (byLab[ev.lab] = byLab[ev.lab] || []).push(ev); n++;
    }
    if (logRows.length) { var lg = ss.getSheetByName('Log'); lg.getRange(lg.getLastRow() + 1, 1, logRows.length, logRows[0].length).setValues(logRows); }
    for (var id in byLab) applyToDashboard_(ss, LABS[id], byLab[id], now);
    return { ok: true, n: n };
  } finally { lock.releaseLock(); }
}

function applyToDashboard_(ss, lab, evs, now) {
  var sh = ss.getSheetByName(lab.tab), rows = sh.getLastRow() - HEAD_ROWS, width = COL.st0 + lab.stations.length + 3; // stations + boss + answered + right
  var data = sh.getRange(HEAD_ROWS + 1, 1, rows, width).getValues(), index = {};
  for (var r = 0; r < data.length; r++) index[String(data[r][0])] = r;
  var touched = {};
  evs.forEach(function (ev) {
    var r = index[ev.sid]; if (r === undefined) return; var row = data[r]; touched[r] = 1;
    if (!row[COL.first - 1]) row[COL.first - 1] = now;
    row[COL.last - 1] = now;
    var stCol = function (st) { var k = lab.stations.indexOf(st); return st === 'boss' ? COL.st0 - 1 + lab.stations.length : k >= 0 ? COL.st0 - 1 + k : -1; };
    var ansCol = COL.st0 + lab.stations.length, rightCol = ansCol + 1;
    if (ev.t === 'signin') { row[COL.signins - 1] = (Number(row[COL.signins - 1]) || 0) + 1; row[COL.lastAct - 1] = 'signed in'; }
    if (ev.t === 'ping') { row[COL.min - 1] = Math.round(((Number(row[COL.min - 1]) || 0) + (Number(ev.sec) || 0) / 60) * 10) / 10; }
    if (ev.t === 'start') row[COL.lastAct - 1] = 'started ' + ev.st;
    if (ev.t === 'act') { row[ansCol] = (Number(row[ansCol]) || 0) + 1; if (Number(ev.ok) === 1 && Number(ev.tries) === 1) row[rightCol] = (Number(row[rightCol]) || 0) + 1; row[COL.lastAct - 1] = ev.st + ' · activity ' + (Number(ev.k) + 1); }
    if (ev.t === 'station') { var c = stCol(ev.st); if (c >= 0) { var prev = parseInt(String(row[c]).split('/')[0], 10) || 0, best = Math.max(prev, Number(ev.best) || 0, Number(ev.xp) || 0); row[c] = best + '/' + ev.max; }
      row[COL.lastAct - 1] = 'finished ' + ev.st + ' (' + ev.xp + '/' + ev.max + ')'; }
    if (ev.t === 'cert') row[COL.lastAct - 1] = '🎓 certificate';
    // totals
    var done = 0, xp = 0; for (var k = 0; k < lab.stations.length; k++) { var s = String(row[COL.st0 - 1 + k]); if (s) { done++; xp += parseInt(s, 10) || 0; } }
    var boss = String(row[COL.st0 - 1 + lab.stations.length]); if (boss) xp += parseInt(boss, 10) || 0;
    row[COL.done - 1] = done + '/' + lab.stations.length; row[COL.xp - 1] = xp;
    row[COL.acc - 1] = row[ansCol] ? Math.round(100 * (Number(row[rightCol]) || 0) / Number(row[ansCol])) / 100 : '';
    row[COL.status - 1] = boss ? '🏆 Finished' : done === lab.stations.length ? '🟢 All stations' : '🟡 In progress';
  });
  for (var rr in touched) sh.getRange(HEAD_ROWS + 1 + Number(rr), 1, 1, width).setValues([data[rr]]);
}

/** Run once from the editor (▶ Run → setup) only if you want to check the connection; not needed otherwise. */
function setup() { Logger.log(JSON.stringify(roster_({ lab: 'g7', cls: '7A' })).slice(0, 200)); }
