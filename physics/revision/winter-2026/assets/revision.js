/* Winter Revision Labs 2026 · Physics with Mr. Ghozlan · shared engine (ES5, no libraries)
   A lab page calls REV.start({...}). Student names are never stored in this repository:
   they come at run time from the teacher's private Google Apps Script (REV_CONFIG.backend). */
(function () {
'use strict';
var W = window, D = document;
function $(id) { return D.getElementById(id); }
function each(a, f) { for (var i = 0; i < a.length; i++) f(a[i], i); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function now() { return new Date().getTime(); }
var store = { get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------------- helpers for lab authors ---------------- */
var SVGN = 0;
var U = {
  ri: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  pick: function (a) { return a[Math.floor(Math.random() * a.length)]; },
  shuffle: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
  r: function (x, d) { var p = Math.pow(10, d === undefined ? 2 : d); return Math.round(x * p) / p; },
  fmt: function (x, d) { var v = U.r(x, d); return String(v); },
  svg: function (w, h, body, defs) { var ns = '_s' + (++SVGN), s = (defs ? '<defs>' + defs + '</defs>' : '') + body;
    s = s.replace(/ id="([^"]+)"/g, ' id="$1' + ns + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + ns + ')');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial" role="img">' + s + '</svg>'; },
  t: function (x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 18) + '" fill="' + (o.fill || '#16213a') + '" text-anchor="' + (o.anchor || 'middle') + '" font-weight="' + (o.weight || 700) + '"' + (o.extra ? ' ' + o.extra : '') + '>' + s + '</text>'; },
  line: function (x1, y1, x2, y2, c, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || '#16213a') + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (extra ? ' ' + extra : '') + '/>'; },
  rect: function (x, y, w, h, fill, stroke, rx, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="2"' + (extra ? ' ' + extra : '') + '/>'; },
  circ: function (x, y, r, fill, stroke, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 2) + '"/>'; },
  arrow: function (x1, y1, x2, y2, c, w) { var a = Math.atan2(y2 - y1, x2 - x1), h = 12 + (w || 3); c = c || '#16213a';
    return U.line(x1, y1, x2 - 0.6 * h * Math.cos(a), y2 - 0.6 * h * Math.sin(a), c, w || 3) + '<polygon points="' + x2 + ',' + y2 + ' ' + (x2 - h * Math.cos(a - 0.42)) + ',' + (y2 - h * Math.sin(a - 0.42)) + ' ' + (x2 - h * Math.cos(a + 0.42)) + ',' + (y2 - h * Math.sin(a + 0.42)) + '" fill="' + c + '"/>'; }
};

/* ---------------- backend (JSONP, so it works from GitHub Pages and old phones) ---------------- */
var CFG = W.REV_CONFIG || {}, BACK = CFG.backend || '';
var jn = 0;
function jsonp(params, cb, ms) {
  if (!BACK) { cb(null); return; }
  var name = '__rev' + (++jn) + '_' + now(), done = false, s = D.createElement('script'), q = [];
  for (var k in params) q.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
  q.push('callback=' + name);
  W[name] = function (data) { if (done) return; done = true; cleanup(); cb(data); };
  function cleanup() { try { delete W[name]; } catch (e) { W[name] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
  s.onerror = function () { if (done) return; done = true; cleanup(); cb(null); };
  setTimeout(function () { if (done) return; done = true; cleanup(); cb(null); }, ms || 9000);
  s.src = BACK + (BACK.indexOf('?') < 0 ? '?' : '&') + q.join('&'); D.body.appendChild(s);
}

var LAB = null, P = null, PR = null, QK = '', sending = false, active = 0, lastAct = now(), visible = true;
function queue(ev) {
  if (!P || P.guest) return;
  ev.id = now().toString(36) + Math.random().toString(36).slice(2, 7); ev.lab = LAB.id; ev.sid = P.sid; ev.cls = P.cls; ev.no = P.no; ev.ts = new Date().toISOString();
  var q = store.get(QK, []); q.push(ev); if (q.length > 300) q = q.slice(-300); store.set(QK, q); flush();
}
function flush() {
  if (sending || !BACK) { net(); return; }
  var q = store.get(QK, []); if (!q.length) { net(); return; }
  var batch = q.slice(0, 6); sending = true;
  jsonp({ api: 'log', d: JSON.stringify(batch) }, function (r) {
    sending = false;
    if (r && r.ok) { var q2 = store.get(QK, []); store.set(QK, q2.slice(batch.length)); if (q2.length > batch.length) setTimeout(flush, 300); }
    net(r && r.ok);
  });
}
function net(ok) {
  var e = $('net'); if (!e) return;
  if (!P || P.guest) { e.style.display = 'none'; return; }
  var n = store.get(QK, []).length; e.style.display = 'block';
  e.textContent = !BACK ? '💾 Saved on this device' : n ? '⏳ ' + n + ' update(s) waiting to send' : ok === false ? '⚠️ Offline: saved, will send later' : '✅ Synced with Mr. Ghozlan';
}
// active time: counted only while the page is visible and the student touched it in the last 90 s
setInterval(function () { if (visible && P && now() - lastAct < 90000) active++; }, 1000);
setInterval(function () { if (P && !P.guest && active >= 30) { queue({ t: 'ping', sec: active }); active = 0; } }, 60000);
each(['click', 'keydown', 'touchstart', 'input', 'scroll'], function (ev) { D.addEventListener(ev, function () { lastAct = now(); }, true); });
D.addEventListener('visibilitychange', function () { visible = !D.hidden; if (D.hidden && P && !P.guest && active > 3) { queue({ t: 'ping', sec: active }); active = 0; } });

/* ---------------- sound and effects ---------------- */
var ac = null;
function beep(f, d, type, v) { try { if (!ac) { var A = W.AudioContext || W.webkitAudioContext; if (!A) return; ac = new A(); } var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = v || 0.06; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
function yes() { beep(660, 0.1); setTimeout(function () { beep(990, 0.16); }, 110); }
function no() { beep(200, 0.25, 'square', 0.04); }
function tada() { beep(523, 0.12); setTimeout(function () { beep(659, 0.12); }, 130); setTimeout(function () { beep(784, 0.3); }, 260); }
function fly(txt) { var e = D.createElement('div'); e.className = 'xpfly'; e.textContent = txt; D.body.appendChild(e); setTimeout(function () { D.body.removeChild(e); }, 1200); }
var fxc, fx, parts = [];
function confetti(n) { fxc = fxc || $('fx'); if (!fxc || !fxc.getContext) return; fx = fx || fxc.getContext('2d'); fxc.width = W.innerWidth; fxc.height = W.innerHeight; var st = parts.length, cols = ['#0e7c6b', '#f4a52a', '#d6453d', '#2f6fd1', '#8e44ad'];
  for (var k = 0; k < n; k++) parts.push({ x: fxc.width / 2 + (Math.random() - 0.5) * 260, y: fxc.height * 0.3, vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 13 - 4, s: 6 + Math.random() * 7, c: cols[k % 5], a: Math.random() * 6, life: 80 });
  if (!st) loop(); }
function loop() { fx.clearRect(0, 0, fxc.width, fxc.height); each(parts, function (p) { p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.a += 0.2; p.life--; fx.save(); fx.translate(p.x, p.y); fx.rotate(p.a); fx.fillStyle = p.c; fx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fx.restore(); });
  parts = parts.filter(function (p) { return p.life > 0; }); if (parts.length) (W.requestAnimationFrame || function (f) { setTimeout(f, 16); })(loop); else fx.clearRect(0, 0, fxc.width, fxc.height); }

/* ---------------- screens ---------------- */
function show(id) { each(D.querySelectorAll('.screen'), function (e) { e.className = 'screen'; }); $(id).className = 'screen on'; W.scrollTo(0, 0); }
function shell() {
  D.title = LAB.title + ' · Physics with Mr. Ghozlan';
  if (LAB.color) { D.documentElement.style.setProperty('--c', LAB.color); D.documentElement.style.setProperty('--c2', LAB.color2 || LAB.color); D.documentElement.style.setProperty('--soft', LAB.soft || '#e6f4f1'); }
  D.body.innerHTML =
    '<header class="hero"><div class="in"><div class="who" id="who" style="display:none"></div><div class="kick">' + esc(LAB.kicker) + '</div><h1>' + LAB.title + '</h1><p>' + LAB.tagline + '</p></div></header>' +
    '<main><section class="screen" id="sIn"></section><section class="screen" id="sMap"></section><section class="screen" id="sSt"></section><section class="screen" id="sCert"></section></main>' +
    '<div class="foot">Physics with Mr. Ghozlan · BJSS · Winter revision 2026 · <a href="../../../">all sheets</a> · <a href="../">all revision labs</a></div>' +
    '<div class="net" id="net" style="display:none"></div><canvas id="fx"></canvas>';
}
function whoBox() { var w = $('who'); if (!P) { w.style.display = 'none'; return; } w.style.display = 'block';
  w.innerHTML = (P.guest ? 'Guest' : '<span dir="auto">' + esc(P.name || ('Student ' + P.no)) + '</span>') + '<small>' + (P.guest ? 'practice mode' : P.cls + ' · No ' + P.no) + ' · <a href="#" id="swap" style="color:#fff">change</a></small>';
  $('swap').onclick = function (e) { e.preventDefault(); if (confirm('Sign out on this device? Your progress stays saved.')) { store.set('rev26.who.' + LAB.id, null); P = null; whoBox(); signIn(); } }; }

/* ---------------- sign in ---------------- */
function signIn() {
  var el = $('sIn'), h = '<div class="card"><h2>👋 Welcome! Who are you?</h2><p>Choose your class, then your name. Your progress is saved and Mr. Ghozlan can follow your work during the holiday.</p><div class="classes">';
  each(LAB.classes, function (c) { h += '<button class="btn" data-c="' + c + '">' + c + '</button>'; });
  h += '</div><div id="pick"></div><p style="margin-top:14px"><a href="#" id="guest">Just practise without my name →</a></p></div>';
  el.innerHTML = h; show('sIn');
  each(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { pickName(b.getAttribute('data-c')); }; });
  $('guest').onclick = function (e) { e.preventDefault(); P = { guest: true, sid: 'guest', cls: '', no: 0 }; store.set('rev26.who.' + LAB.id, P); begin(); };
}
var rosterCache = {};
function pickName(cls) {
  var box = $('pick'); box.innerHTML = '<p>⏳ Loading the ' + cls + ' list…</p>';
  function render(list) {
    if (!list || !list.length) {
      box.innerHTML = '<p><b>' + cls + '</b>: type your number in the class list.</p><input class="txt" id="noIn" inputmode="numeric" placeholder="Your number, e.g. 7"> <button class="btn" id="noGo">Start ▶</button>';
      $('noGo').onclick = function () { var n = parseInt($('noIn').value, 10); if (!(n > 0 && n < 80)) { alert('Type your number in the class list.'); return; } login({ cls: cls, no: n, name: '' }); };
      return;
    }
    var h = '<p><b>' + cls + '</b>: tap your name.</p><input class="txt" id="find" placeholder="🔎 search your name"><div class="names" id="nl">';
    each(list, function (s) { h += '<button data-n="' + s[0] + '"><span class="n">' + s[0] + '</span>' + esc(s[1]) + '</button>'; });
    box.innerHTML = h + '</div>';
    each(box.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-n'), nm = ''; each(list, function (s) { if (s[0] === n) nm = s[1]; });
      if (confirm('Are you ' + nm + ' (' + cls + ', No ' + n + ')?')) login({ cls: cls, no: n, name: nm }); }; });
    $('find').oninput = function () { var v = this.value.trim(); each(box.querySelectorAll('[data-n]'), function (b) { b.style.display = !v || b.textContent.indexOf(v) >= 0 ? 'block' : 'none'; }); };
  }
  if (rosterCache[cls]) { render(rosterCache[cls]); return; }
  jsonp({ api: 'roster', lab: LAB.id, cls: cls }, function (r) { var list = r && r.ok ? r.list : null; if (list) rosterCache[cls] = list; render(list); }, 8000);
}
function login(o) {
  P = { cls: o.cls, no: o.no, name: o.name, sid: o.cls + '-' + pad2(o.no) };
  store.set('rev26.who.' + LAB.id, P); loadProgress(); queue({ t: 'signin', ua: (navigator.userAgent || '').slice(0, 60) }); begin();
}

/* ---------------- progress ---------------- */
function pkey() { return 'rev26.prog.' + LAB.id + '.' + (P ? P.sid : 'none'); }
function loadProgress() { PR = store.get(pkey(), null) || { st: {}, xp: 0, started: new Date().toISOString() }; QK = 'rev26.queue.' + LAB.id + '.' + (P ? P.sid : 'none'); }
function saveProgress() { store.set(pkey(), PR); }
function stInfo(id) { if (!PR.st[id]) PR.st[id] = { best: 0, max: 0, done: 0, runs: 0 }; return PR.st[id]; }
function totalXP() { var s = 0; for (var k in PR.st) s += PR.st[k].best || 0; return s; }
function maxXP() { var s = 0; each(LAB.stations, function (st) { s += 10 * st.acts.length; }); s += 10 * LAB.boss.n; return s; }
function stars(info) { if (!info || !info.done) return 0; var p = info.best / Math.max(1, info.max); return p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1; }
function doneCount() { var n = 0; each(LAB.stations, function (s) { if (PR.st[s.id] && PR.st[s.id].done) n++; }); return n; }
function badges() { var b = [], n = doneCount(), all = LAB.stations.length, three = 0;
  each(LAB.stations, function (s) { if (stars(PR.st[s.id]) === 3) three++; });
  if (n >= 1) b.push('🚀 First station'); if (n >= Math.ceil(all / 2)) b.push('🔥 Halfway hero'); if (n === all) b.push('🗺️ Explorer: all stations');
  if (three >= 2) b.push('⭐ Star collector'); if (PR.st.boss && PR.st.boss.done) b.push('🏆 Boss beaten'); if (PR.st.boss && stars(PR.st.boss) === 3) b.push('👑 Physics champion'); return b; }

/* ---------------- map ---------------- */
function map() {
  stopSim();
  whoBox(); var xp = totalXP(), mx = maxXP(), n = doneCount(), all = LAB.stations.length, bossOpen = n === all;
  var h = '<div class="card"><div class="stats"><div class="stat"><b>' + xp + '</b><span>XP of ' + mx + '</span></div><div class="stat"><b>' + n + ' / ' + all + '</b><span>stations done</span></div>' +
    '<div class="stat"><b>' + badges().length + '</b><span>badges</span></div></div><div class="xpbar"><i id="xpb"></i></div>' +
    '<div class="badges">' + (badges().length ? badges().map(function (x) { return '<span>' + x + '</span>'; }).join('') : '<span>Finish a station to earn your first badge</span>') + '</div></div>' +
    '<h2>🗺️ Your stations</h2><p class="ctx">Each station starts with a short <b>takeaway</b> card, then ' + 'short activities. You can replay any station to improve your stars.</p><div class="map">';
  each(LAB.stations, function (s, i) { var inf = PR.st[s.id], st = stars(inf), pc = inf && inf.max ? Math.round(100 * inf.best / inf.max) : 0;
    h += '<div class="st' + (inf && inf.done ? ' done' : '') + '" data-i="' + i + '"><span class="stars">' + (st ? new Array(st + 1).join('⭐') : '') + '</span><div class="ic">' + s.icon + '</div>' + (s.acts.some(function (g) { return g.isSim; }) ? '<span class="b3d">🎮 3D lab</span>' : '') + '<b>' + (i + 1) + '. ' + s.title + '</b><div class="sub">' + s.sub + '</div><div class="prog"><i style="width:' + pc + '%"></i></div></div>'; });
  var bi = PR.st.boss, bst = stars(bi);
  h += '<div class="st boss' + (bossOpen ? '' : ' locked') + '" data-i="boss"><span class="stars">' + (bst ? new Array(bst + 1).join('⭐') : '') + '</span><div class="ic">🏆</div><b>Boss challenge</b><div class="sub">' + (bossOpen ? LAB.boss.n + ' mixed questions from every station. Are you ready?' : 'Opens when all stations are done') + '</div></div></div>';
  if (bi && bi.done) h += '<p><button class="btn gold" id="toCert">🎓 My certificate</button></p>';
  $('sMap').innerHTML = h; show('sMap'); setTimeout(function () { var e = $('xpb'); if (e) e.style.width = Math.round(100 * xp / mx) + '%'; }, 60);
  each($('sMap').querySelectorAll('.st'), function (c) { c.onclick = function () { var i = c.getAttribute('data-i'); if (i === 'boss') { if (bossOpen) startBoss(); else alert('Finish all the stations first: the boss uses all of them!'); } else openStation(+i); }; });
  if ($('toCert')) $('toCert').onclick = cert;
}

/* ---------------- station ---------------- */
var RUN = null;
function stopSim() { if (RUN && RUN.cur && RUN.cur.inst) { try { if (RUN.cur.inst.stop) RUN.cur.inst.stop(); } catch (e) {} RUN.cur.inst = null; } }
function openStation(i) {
  var s = LAB.stations[i];
  $('sSt').innerHTML = '<div class="card"><h2>' + s.icon + ' ' + s.title + '</h2><div class="take"><h3>📌 Takeaway: what you need</h3>' + s.take + '<div style="clear:both"></div></div>' +
    '<p><button class="btn" id="go">Start the activities ▶</button><button class="btn ghost" id="back">← Stations</button></p></div>';
  show('sSt'); $('back').onclick = map; $('go').onclick = function () { run(s.id, s.acts.map(function (g) { return g; }), s); };
}
function startBoss() {
  var pool = []; each(LAB.stations, function (s) { each(s.acts, function (g) { if (!g.isSim) pool.push({ g: g, s: s }); }); });
  var picks = U.shuffle(pool).slice(0, LAB.boss.n);
  run('boss', picks.map(function (p) { return p.g; }), { id: 'boss', icon: '🏆', title: 'Boss challenge', take: LAB.boss.take || '' }, picks.map(function (p) { return p.s; }));
}
function run(id, gens, s, srcs) {
  RUN = { id: id, gens: gens, s: s, srcs: srcs, k: 0, xp: 0, res: [], t0: now() };
  stInfo(id).runs++; saveProgress(); queue({ t: 'start', st: id }); act();
}
function act() {
  stopSim();
  var R = RUN, g = R.gens[R.k], A = g(), s = R.srcs ? R.srcs[R.k] : R.s; R.cur = A; R.tries = 0;
  var dots = ''; for (var i = 0; i < R.gens.length; i++) dots += '<i class="' + (i < R.res.length ? (R.res[i] ? 'ok' : 'no') : i === R.k ? 'on' : '') + '"></i>';
  var h = '<div class="card"><div class="acthead"><span class="dots">' + dots + '</span><span class="pill">' + s.icon + ' ' + s.title + '</span><span class="pill">Activity ' + (R.k + 1) + ' / ' + R.gens.length + '</span>' + (A.type === 'sim' ? '<span class="pill" style="background:#16213a;color:#fff">🎮 3D mission</span>' : '') +
    (s.take ? '<a href="#" id="tk" class="pill" style="background:#fff3d6;color:#7a4b00;text-decoration:none">📌 Takeaway</a>' : '') + '</div>' +
    (s.take ? '<div class="drawer take" id="tkb">' + s.take + '<div style="clear:both"></div></div>' : '') +
    (A.ctx ? '<p class="ctx">' + A.ctx + '</p>' : '') + '<div class="q">' + A.q + '</div>';
  var wide = A.vis && !A.full && (A.type === 'num' || A.type === 'mcq' || A.type === 'slider');
  if (wide) h += '<div class="split"><div class="l"><div class="vis" id="vis">' + A.vis + '</div></div><div class="r" id="ans"></div></div>';
  else h += (A.vis ? '<div class="vis" id="vis"' + (A.full ? '' : ' style="max-width:460px;margin-left:auto;margin-right:auto"') + '>' + A.vis + '</div>' : '') + '<div id="ans"></div>';
  h += '<div class="fb" id="fb"></div><p><button class="btn" id="chk">Check ✔</button><button class="btn gold" id="nx" style="display:none">Next ▶</button><button class="btn ghost small" id="skip">Skip ⏭</button><button class="btn ghost small" id="quit">Stations</button></p></div>';
  $('sSt').innerHTML = h; show('sSt');
  if ($('tk')) $('tk').onclick = function (e) { e.preventDefault(); var b = $('tkb'); b.className = b.className.indexOf(' on') >= 0 ? 'drawer take' : 'drawer take on'; };
  $('quit').onclick = function () { if (confirm('Leave this station? Your best score is kept.')) map(); };
  TYPES[A.type].render($('ans'), A);
  $('chk').onclick = check; $('nx').onclick = next; $('skip').onclick = skip;
}
function skip() {
  var R = RUN, A = R.cur, fb = $('fb'); R.res.push(0);
  fb.className = 'fb no'; fb.innerHTML = '⏭ Skipped (0 XP). The answer: <b>' + A.show + '</b>' + (A.why ? '<br>' + A.why : '');
  if (TYPES[A.type].reveal) { try { TYPES[A.type].reveal($('ans'), A); } catch (e) {} }
  $('chk').style.display = 'none'; $('skip').style.display = 'none'; $('nx').style.display = 'inline-block'; $('nx').textContent = R.k + 1 < R.gens.length ? 'Next ▶' : 'Finish 🎉';
  queue({ t: 'act', st: R.id, k: R.k, ok: 0, tries: R.tries, skip: 1 });
}
function check() {
  var R = RUN, A = R.cur, r = TYPES[A.type].grade($('ans'), A);
  if (r === null) return;
  R.tries++; var fb = $('fb');
  if (r) { var xp = R.tries === 1 ? 10 : 5; R.xp += xp; R.res.push(1); fb.className = 'fb ok'; fb.innerHTML = '✅ ' + (R.tries === 1 ? 'Excellent! +10 XP' : 'Correct on the second try: +5 XP') + (A.why ? '<br>' + A.why : ''); yes(); fly('+' + xp + ' XP'); if (R.tries === 1) confetti(25); done(); }
  else if (R.tries < 2) { fb.className = 'fb try'; fb.innerHTML = '🤔 Not yet. ' + (A.hint || 'Open the 📌 Takeaway and try once more.'); no(); TYPES[A.type].retry && TYPES[A.type].retry($('ans'), A); }
  else { R.res.push(0); fb.className = 'fb no'; fb.innerHTML = '❌ The answer: <b>' + A.show + '</b>' + (A.why ? '<br>' + A.why : ''); no(); TYPES[A.type].reveal && TYPES[A.type].reveal($('ans'), A); done(); }
  function done() { $('chk').style.display = 'none'; $('skip').style.display = 'none'; $('nx').style.display = 'inline-block'; $('nx').textContent = R.k + 1 < R.gens.length ? 'Next ▶' : 'Finish 🎉';
    queue({ t: 'act', st: R.id, k: R.k, ok: R.res[R.res.length - 1], tries: R.tries }); }
}
function next() { var R = RUN; R.k++; if (R.k < R.gens.length) { act(); return; } finish(); }
function finish() {
  stopSim();
  var R = RUN, inf = stInfo(R.id), mx = 10 * R.gens.length, first = !inf.done;
  inf.max = mx; inf.best = Math.max(inf.best || 0, R.xp); inf.done = 1; inf.last = R.xp; saveProgress();
  queue({ t: 'station', st: R.id, xp: R.xp, max: mx, best: inf.best, sec: Math.round((now() - R.t0) / 1000), total: totalXP(), stDone: doneCount() });
  var st = stars(inf), right = 0; each(R.res, function (x) { right += x; });
  $('sSt').innerHTML = '<div class="card" style="text-align:center"><div style="font-size:60px">' + (R.xp >= 0.9 * mx ? '🏅' : R.xp >= 0.6 * mx ? '👏' : '💪') + '</div><h2>' + R.s.title + ': ' + R.xp + ' / ' + mx + ' XP</h2>' +
    '<p style="font-size:20px">' + right + ' of ' + R.gens.length + ' correct · best ' + inf.best + ' XP · ' + new Array(st + 1).join('⭐') + '</p>' +
    (R.xp < 0.9 * mx ? '<p>Replay it later: new numbers every time, and only your best score counts.</p>' : '<p>Perfect station! 🎉</p>') +
    '<p><button class="btn" id="m">🗺️ Back to the stations</button><button class="btn ghost" id="again">↺ Replay</button></p></div>';
  show('sSt'); tada(); confetti(R.xp >= 0.9 * mx ? 120 : 50);
  $('m').onclick = function () { if (R.id === 'boss') cert(); else map(); };
  $('again').onclick = function () { if (R.id === 'boss') startBoss(); else { var i = 0; each(LAB.stations, function (s, j) { if (s.id === R.id) i = j; }); openStation(i); } };
  if (first && doneCount() === LAB.stations.length && R.id !== 'boss') setTimeout(function () { alert('🏆 All stations done! The Boss challenge is now open.'); }, 400);
}
function cert() {
  var xp = totalXP(), mx = maxXP(), d = new Date();
  $('sCert').innerHTML = '<div class="card cert"><div style="font-size:54px">🎓</div><div class="big">Winter Revision Certificate</div><p>This certifies that</p><div class="name">' + esc(P && !P.guest ? (P.name || P.sid) : 'a brilliant guest') + '</div>' +
    '<p>' + (P && !P.guest ? P.cls + ' · ' : '') + LAB.grade + '</p><p style="font-size:22px">completed the <b>' + LAB.title + '</b> with <b>' + xp + ' / ' + mx + ' XP</b></p>' +
    '<div class="badges">' + badges().map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><p>' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' · Physics with Mr. Ghozlan · BJSS</p>' +
    '<p><button class="btn" id="cm">🗺️ Stations</button></p></div>';
  show('sCert'); confetti(140); tada(); $('cm').onclick = map;
  queue({ t: 'cert', total: xp });
}

/* ---------------- activity types ---------------- */
function norm(v) { v = String(v).replace(/[\u2212\u2013\u2014]/g, '-').replace(',', '.').replace(/\s/g, ''); var neg = (v.match(/-/g) || []).length % 2 === 1; v = v.replace(/-/g, ''); if (!/^(\d+\.?\d*|\.\d+)(e[+]?\d+)?$/i.test(v)) return NaN; var x = parseFloat(v); return neg ? -x : x; }
var TYPES = {
  num: { render: function (el, A) {
      el.innerHTML = '<div class="numrow"><button type="button" class="pm" id="pmB" title="Make the number negative or positive">±</button><input id="numIn" inputmode="decimal" autocomplete="off" placeholder="?"><span class="u">' + (A.unit || '') + '</span></div>' + (A.note ? '<p class="ctx" style="margin-top:8px">' + A.note + '</p>' : '');
      var i = $('numIn'); $('pmB').onclick = function () { var v = i.value.replace(/^\s+/, ''); i.value = /^[-\u2212]/.test(v) ? v.replace(/^[-\u2212]/, '') : '-' + v; };
      i.onkeydown = function (e) { if (e.keyCode === 13) $('chk').onclick(); }; },
    grade: function (el, A) { var v = norm($('numIn').value); if (isNaN(v)) { $('numIn').focus(); return null; } var tol = A.tol !== undefined ? A.tol : Math.max(0.01, Math.abs(A.ans) * 0.02); return Math.abs(v - A.ans) <= tol + 1e-9; },
    retry: function () { $('numIn').select(); } },
  mcq: { render: function (el, A) { var h = ''; each(A.opts, function (o, j) { h += '<button class="opt" data-j="' + j + '"><span class="L">' + 'ABCDE'.charAt(j) + '</span>' + o + '</button>'; }); el.innerHTML = h; A.sel = -1;
      each(el.querySelectorAll('.opt'), function (b) { b.onclick = function () { if (A.lock) return; each(el.querySelectorAll('.opt'), function (x) { x.className = 'opt'; }); b.className = 'opt sel'; A.sel = +b.getAttribute('data-j'); }; }); },
    grade: function (el, A) { if (A.sel < 0) { alert('Choose an answer first.'); return null; } var ok = A.sel === A.ok; var b = el.querySelectorAll('.opt'); b[A.sel].className = 'opt ' + (ok ? 'ok' : 'no'); if (ok) A.lock = true; return ok; },
    reveal: function (el, A) { A.lock = true; el.querySelectorAll('.opt')[A.ok].className = 'opt ok'; } },
  pics: { render: function (el, A) { var h = '<div class="pics">'; each(A.opts, function (o, j) { h += '<div class="pic" data-j="' + j + '">' + o + '<div>' + 'ABCD'.charAt(j) + '</div></div>'; }); el.innerHTML = h + '</div>'; A.sel = -1;
      each(el.querySelectorAll('.pic'), function (b) { b.onclick = function () { if (A.lock) return; each(el.querySelectorAll('.pic'), function (x) { x.className = 'pic'; }); b.className = 'pic sel'; A.sel = +b.getAttribute('data-j'); }; }); },
    grade: function (el, A) { if (A.sel < 0) { alert('Choose a picture first.'); return null; } var ok = A.sel === A.ok; el.querySelectorAll('.pic')[A.sel].className = 'pic ' + (ok ? 'ok' : 'no'); if (ok) A.lock = true; return ok; },
    reveal: function (el, A) { A.lock = true; el.querySelectorAll('.pic')[A.ok].className = 'pic ok'; } },
  sort: { render: function (el, A) { var h = '<div class="sort">'; A.pick = [];
      each(A.items, function (it, i) { A.pick.push(-1); h += '<div class="it" data-i="' + i + '"><span class="lab">' + it[0] + '</span><span class="bins">'; each(A.bins, function (b, j) { h += '<button data-i="' + i + '" data-j="' + j + '">' + b + '</button>'; }); h += '</span></div>'; });
      el.innerHTML = h + '</div>';
      each(el.querySelectorAll('.bins button'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'), j = +b.getAttribute('data-j'); if (A.lockItem && A.lockItem[i]) return; A.pick[i] = j;
        each(el.querySelectorAll('.bins button[data-i="' + i + '"]'), function (x) { x.className = ''; }); b.className = 'sel'; }; }); },
    grade: function (el, A) { var miss = 0; each(A.pick, function (p) { if (p < 0) miss++; }); if (miss) { alert('Choose for every line first (' + miss + ' left).'); return null; }
      var all = true; A.lockItem = A.lockItem || [];
      each(A.items, function (it, i) { var ok = A.pick[i] === it[1]; if (!ok) all = false; else A.lockItem[i] = 1; el.querySelectorAll('.it')[i].className = 'it ' + (ok ? 'ok' : 'no'); });
      return all; },
    reveal: function (el, A) { each(A.items, function (it, i) { each(el.querySelectorAll('.bins button[data-i="' + i + '"]'), function (x, j) { x.className = j === it[1] ? 'sel' : ''; }); el.querySelectorAll('.it')[i].className = 'it ok'; }); } },
  sim: { render: function (el, A) {
      el.innerHTML = '<div class="sim3d"><span class="hint3d">🖐️ Drag to turn the 3D view</span><canvas class="cv3"></canvas></div><div class="simui"></div>';
      A.inst = A.build({ cv: el.querySelector('.cv3'), ui: el.querySelector('.simui'), U: U }); },
    grade: function (el, A) { var r = A.inst && A.inst.check ? A.inst.check() : null; if (r === null || r === undefined) { if (A.inst && A.inst.need) alert(A.inst.need()); return null; } return !!r; },
    reveal: function (el, A) { if (A.inst && A.inst.reveal) A.inst.reveal(); } },
  slider: { render: function (el, A) { el.innerHTML = '<div class="slider"><div class="val" id="sv"></div><input type="range" id="sr" min="' + A.min + '" max="' + A.max + '" step="' + A.step + '" value="' + A.start + '"></div>' + (A.note ? '<p class="ctx">' + A.note + '</p>' : '');
      var r = $('sr'); r.oninput = function () { var v = +r.value; $('sv').innerHTML = A.label(v); $('vis').innerHTML = A.draw(v); }; r.oninput(); },
    grade: function (el, A) { return !!A.check(+$('sr').value); } }
};
/* An activity generator returns one of:
   {type:'num', q, vis, ans, tol, unit, show, why, hint}
   {type:'mcq'|'pics', q, vis, opts:[...], ok, show, why}   (use U.mcq to build and shuffle)
   {type:'sort', q, items:[[label, binIndex]], bins:[...], show, why}
   {type:'slider', q, min, max, step, start, label(v), draw(v), check(v), show, why} */
U.sim = function (fn) { fn.isSim = true; return fn; };
U.mcq = function (o) { var all = U.shuffle([o.right].concat(o.wrong)); o.opts = all; o.ok = all.indexOf(o.right); o.type = o.type || 'mcq'; if (!o.show) o.show = o.right; return o; };

/* ---------------- start ---------------- */
function begin() { loadProgress(); whoBox(); map(); flush(); }
W.REV = {
  U: U,
  start: function (lab) {
    LAB = lab; shell();
    P = store.get('rev26.who.' + LAB.id, null);
    if (P) { loadProgress(); begin(); } else signIn();
    setInterval(flush, 45000);
  },
  _test: { lab: function () { return LAB; }, types: TYPES, state: function () { return { P: P, PR: PR, RUN: RUN, q: store.get(QK, []) }; }, flush: flush }
};
})();
