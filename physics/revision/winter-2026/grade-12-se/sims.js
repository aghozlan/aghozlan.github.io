/* Grade 12 SE · 3D missions: an energy roller coaster with live energy bars, and "power the town" with renewable sources */
(function () {
var U = REV.U, TL = THREELITE;
function btn(lab, cls) { return '<button class="btn small ' + (cls || '') + '">' + lab + '</button>'; }

/* ---------------- 1. Energy coaster: lowest release height to clear the hill ---------------- */
function coaster() {
  var H = U.pick([4.5, 5, 5.5, 6, 6.5]), m = 400;
  return { type: 'sim', full: true, q: 'The hill is ' + H + ' m high (friction neglected). Choose the LOWEST release height (at most 0.5 m above the minimum) that still takes the cart over the hill, release it, and watch it pass.',
    ctx: 'A 400 kg cart at an amusement park in Jounieh. Watch KE, GPE and ME change while it moves.', show: 'a height a little above ' + H + ' m (between ' + (H + 0.1) + ' and ' + (H + 0.5) + ' m)',
    why: 'ME is conserved: m g h_A = KE + m g y. The cart passes the top only if m g h_A > m g H, so h_A must be just above ' + H + ' m.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 440, dist: 26, ty: 2.2, yaw: -0.25, pitch: 0.28, bg: ['#bfe1fb', '#f3faff'] }), hA = 8, x = 1, dir = 1, running = false, passed = false, released = false;
      function y(xx) { if (xx < 2) return hA; if (xx < 10) return hA * (1 + Math.cos(Math.PI * (xx - 2) / 8)) / 2; if (xx < 14) return 0; if (xx <= 30) return H * (1 + Math.cos(Math.PI * (xx - 22) / 8)) / 2; return 0; }
      env.ui.innerHTML = '<div class="mission">🎯 Mission: the lowest release height that clears the ' + H + ' m hill.</div><div class="row"><label>Release height h_A: <span id="cha">8</span> m</label><input type="range" min="3" max="10" step="0.1" value="8"></div>' +
        '<div class="row">' + btn('▶ Release', 'gold') + btn('↺ Back to the start') + ' <span class="read" id="cst">ready</span></div>';
      var r = env.ui.querySelector('input'), B = env.ui.querySelectorAll('button');
      r.oninput = function () { if (running) return; hA = +r.value; document.getElementById('cha').textContent = hA.toFixed(1); x = 1; passed = false; released = false; document.getElementById('cst').textContent = 'ready'; };
      B[0].onclick = function () { if (running) return; x = 2.05; dir = 1; running = true; released = true; passed = false; };
      B[1].onclick = function () { running = false; x = 1; passed = false; released = false; document.getElementById('cst').textContent = 'ready'; };
      function W(xx) { return (xx - 20) * 0.55; }
      var stop = TL.loop(function (dt) {
        if (running) { for (var s = 0; s < 8; s++) { var e = hA - y(x); if (e <= 0.0005) { dir = -dir; x += dir * 0.02; } var v = Math.sqrt(2 * 10 * Math.max(0.0005, hA - y(x))), slope = (y(x + 0.01) - y(x - 0.01)) / 0.02;
            x += dir * v / Math.sqrt(1 + slope * slope) * dt * 1.6 / 8; if (x > 30.5 && !passed) { passed = true; } if (x >= 39) { x = 39; running = false; } if (x < 2.05 && dir < 0) { x = 2.05; running = false; } }
          document.getElementById('cst').textContent = passed ? '🎉 Over the hill!' : (dir < 0 ? '↩ It turned back: not enough energy' : 'moving…'); }
        else if (released && !passed) document.getElementById('cst').textContent = '↩ Back at A: it could not climb the hill';
        var yy = y(x), v2 = Math.max(0, 2 * 10 * (hA - yy)), KE = 0.5 * m * v2, GPE = m * 10 * yy, ME = m * 10 * hA;
        sc.clear();
        sc.box(-13, -0.4, -4, 26, 0.4, 8, '#8fcf7a', { bias: 80 });
        for (var xi = 0; xi < 40; xi += 0.5) { var a = [W(xi), y(xi) * 0.55, -0.7], b = [W(xi + 0.5), y(xi + 0.5) * 0.55, -0.7];
          sc.line(a, b, '#d6453d', 4); sc.line([a[0], a[1], 0.7], [b[0], b[1], 0.7], '#d6453d', 4); if (Math.round(xi * 2) % 4 === 0) { sc.line([a[0], a[1], -0.8], [a[0], a[1], 0.8], '#7a4f2a', 3); if (a[1] > 0.1) sc.line([a[0], 0, 0], [a[0], a[1], 0], '#9aa8b8', 2); } }
        sc.label(W(22), H * 0.55 + 1.2, 0, 'hill ' + H + ' m', { size: 14, bg: 'rgba(255,255,255,.85)' }); sc.label(W(1), hA * 0.55 + 1.4, 0, 'A: ' + hA.toFixed(1) + ' m', { size: 14, bg: 'rgba(255,255,255,.85)' });
        var cx = W(x), cy = yy * 0.55; sc.box(cx - 0.6, cy + 0.05, -0.75, 1.2, 0.7, 1.5, '#2f6fd1', { bias: -1 }); sc.sphere(cx, cy + 1.05, 0, 0.32, '#f5cba7', { bias: -1.2 });
        sc.draw();
        var mx = m * 10 * 10; sc.bar(18, 60, 26, 130, KE / mx, '#1e9e6a', 'KE', Math.round(KE / 1000) + ' kJ'); sc.bar(56, 60, 26, 130, GPE / mx, '#2f6fd1', 'GPE', Math.round(GPE / 1000) + ' kJ'); sc.bar(94, 60, 26, 130, ME / mx, '#7d3c98', 'ME', Math.round(ME / 1000) + ' kJ');
      });
      return { stop: function () { stop(); sc.detach(); }, check: function () { if (!released) return null; if (running) return null; return passed && hA > H && hA - H <= 0.5 + 1e-9; },
        need: function () { return !released ? 'Set the height and press ▶ Release.' : 'Wait until the cart stops.'; } };
    } };
}

/* ---------------- 2. Power the town at night without diesel ---------------- */
function powerTown() {
  var need = U.pick([80, 90, 100]);
  return { type: 'sim', full: true, q: 'It is 9 pm in Zahle and the town needs ' + need + ' MW. Light every house WITHOUT any diesel generator. Press Check when the town is fully lit.',
    ctx: 'Solar panels give 10 MW each but only by day · wind turbines 10 MW · the hydroelectric dam 25 MW per unit (max 2) · diesel generators 15 MW and lots of smoke.', show: 'dam 2 × 25 MW + wind turbines (at least ' + Math.ceil((need - 50) / 10) + ')',
    why: 'At night solar gives nothing; renewable sources that work at night here are wind and the dam: 2 × 25 + ' + Math.ceil((need - 50) / 10) + ' × 10 ≥ ' + need + ' MW, with no smoke.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 440, dist: 30, ty: 1.5, yaw: -0.6, pitch: 0.42, bg: ['#0b1530', '#25365e'] }), n = { solar: 3, wind: 1, dam: 0, diesel: 2 }, night = true, t = 0, smoke = [];
      var MAX = { solar: 6, wind: 6, dam: 2, diesel: 4 };
      var h = '<div class="mission">🎯 Mission: ' + need + ' MW at night, zero diesel.</div><div class="row">';
      [['solar', '☀️ Solar'], ['wind', '🌬️ Wind'], ['dam', '💧 Dam'], ['diesel', '🛢️ Diesel']].forEach(function (k) { h += '<span style="display:inline-block;margin:3px 10px 3px 0"><b>' + k[1] + '</b> ' + btn('−') + '<span class="read" id="pt_' + k[0] + '"></span>' + btn('+') + '</span>'; });
      env.ui.innerHTML = h + '</div><div class="row">' + btn('🌙 Night', 'on') + btn('☀️ Day') + ' <span class="read" id="ptS"></span><span class="read" id="ptC"></span></div>';
      var keys = ['solar', 'wind', 'dam', 'diesel'], B = env.ui.querySelectorAll('button');
      keys.forEach(function (k, i) { B[2 * i].onclick = function () { n[k] = Math.max(0, n[k] - 1); }; B[2 * i + 1].onclick = function () { n[k] = Math.min(MAX[k], n[k] + 1); }; });
      B[8].onclick = function () { night = true; B[8].className = 'btn small on'; B[9].className = 'btn small'; sc.bg = ['#0b1530', '#25365e']; };
      B[9].onclick = function () { night = false; B[9].className = 'btn small on'; B[8].className = 'btn small'; sc.bg = ['#9fd3fb', '#eaf6ff']; };
      function supply() { return (night ? 0 : 10 * n.solar) + 10 * n.wind + 25 * n.dam + 15 * n.diesel; }
      var blds = []; for (var i = 0; i < 9; i++) blds.push([-4 + (i % 3) * 3.2, -6 + Math.floor(i / 3) * 3.2, 1.6 + ((i * 37) % 5) * 0.6]);
      var stop = TL.loop(function (dt) {
        t += dt; keys.forEach(function (k) { document.getElementById('pt_' + k).textContent = n[k]; });
        var S = supply(), frac = Math.min(1, S / need); document.getElementById('ptS').textContent = '⚡ ' + S + ' / ' + need + ' MW'; document.getElementById('ptC').textContent = n.diesel ? '💨 smoke: ' + new Array(n.diesel + 1).join('▮▮') : '🌿 no smoke';
        sc.clear(); sc.box(-14, -0.4, -10, 28, 0.4, 20, night ? '#2f4a2c' : '#7fbf6a', { bias: 90 });
        var lit = Math.round(frac * 9 * 6), c = 0;
        blds.forEach(function (b) { sc.box(b[0], 0, b[1], 2.2, b[2], 2.2, night ? '#3b4766' : '#d9dde6');
          for (var r = 0; r < 3; r++) for (var q = 0; q < 2; q++) { var on = c++ < lit, yy = 0.4 + r * (b[2] - 0.6) / 3; sc.poly([[b[0] + 0.35 + q * 0.95, yy, b[1] - 0.01], [b[0] + 0.85 + q * 0.95, yy, b[1] - 0.01], [b[0] + 0.85 + q * 0.95, yy + 0.4, b[1] - 0.01], [b[0] + 0.35 + q * 0.95, yy + 0.4, b[1] - 0.01]], on ? (night ? '#ffd166' : '#fff3c4') : '#1c2438', null, 1, -0.2); } });
        for (i = 0; i < n.solar; i++) sc.poly([[-12 + i * 1.6, 0.3, 3], [-10.7 + i * 1.6, 0.3, 3], [-10.7 + i * 1.6, 1.1, 4.2], [-12 + i * 1.6, 1.1, 4.2]], night ? '#1e2f55' : '#2f6fd1', '#9fb6d8', 1);
        for (i = 0; i < n.wind; i++) { var wx = 6 + (i % 3) * 2.6, wz = 3 + Math.floor(i / 3) * 3; sc.cyl(wx, wz, 0.12, 0, 4.2, '#eef2f7', { n: 10 }); for (var bl = 0; bl < 3; bl++) { var a = t * 2.4 + bl * 2.094; sc.line([wx, 4.2, wz - 0.2], [wx + 1.4 * Math.cos(a), 4.2 + 1.4 * Math.sin(a), wz - 0.2], '#f7f9fc', 4, { bias: -0.5 }); } }
        for (i = 0; i < n.dam; i++) { sc.box(-12 + i * 3.4, 0, -8, 3, 2.2, 1.2, '#a3a9b3'); sc.box(-12 + i * 3.4, 0, -9.6, 3, 1.9, 1.6, '#3f97d6', { alpha: 0.75 }); }
        for (i = 0; i < n.diesel; i++) { var dx = 8 + i * 1.7; sc.box(dx, 0, -8, 1.3, 1, 1, '#4d5561'); sc.cyl(dx + 1, -7.5, 0.15, 1, 2.2, '#2b3440', { n: 8 }); if (Math.random() < dt * 6) smoke.push([dx + 1, 2.3, -7.5, 0]); }
        smoke = smoke.filter(function (p) { p[1] += dt * 1.2; p[0] += dt * 0.5; p[3] += dt; return p[3] < 3; });
        smoke.forEach(function (p) { sc.sphere(p[0], p[1], p[2], 0.25 + p[3] * 0.25, '#8a8f99', { alpha: Math.max(0, 0.6 - p[3] * 0.2) }); });
        sc.draw();
      });
      return { stop: function () { stop(); sc.detach(); }, check: function () { var ok = night && n.diesel === 0 && supply() >= need; if (!night) return null; return ok; },
        need: function () { return 'Switch to 🌙 Night: the mission is at 9 pm.'; } };
    } };
}
window.SIM12 = { coaster: U.sim(coaster), powerTown: U.sim(powerTown) };
})();
