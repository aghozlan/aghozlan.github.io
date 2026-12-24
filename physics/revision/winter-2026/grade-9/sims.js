/* Grade 9 · 3D missions: an oscilloscope with real knobs, a lamp board (series / parallel) with moving electrons */
(function () {
var U = REV.U, TL = THREELITE;
function btn(lab, cls) { return '<button class="btn small ' + (cls || '') + '">' + lab + '</button>'; }

/* ---------------- 1. Tune the oscilloscope ---------------- */
var SV = [0.5, 1, 2, 5, 10, 20], SH = [0.5, 1, 2, 5, 10];
function scope3d() {
  var Um = U.pick([6, 8, 12, 15, 16]), F = U.pick([50, 100, 125, 200, 250]), T = 1000 / F; // T in ms
  return { type: 'sim', full: true, q: 'Turn the two knobs so the wave is as big as possible without leaving the screen (peaks between 2 and 4 div) and you see 1 to 4 complete periods. Then calculate its frequency.',
    ctx: 'A low-frequency generator is connected to the oscilloscope. Drag to look around the instrument.', show: F + ' Hz', why: 'With good settings, count the divisions of one period: T = Sh × x = ' + T + ' ms → f = 1 / T = ' + F + ' Hz.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 440, dist: 17, ty: 3, tx: 0.6, yaw: -0.18, pitch: 0.12, minPitch: -0.2, maxPitch: 0.6, bg: ['#1b2436', '#2d3a55'] }), iv = 5, ih = 4, t = 0;
      env.ui.innerHTML = '<div class="mission">🎯 Mission: frame the wave well, then find f.</div><div class="row"><label>VOLTS/DIV</label>' + btn('◀') + '<span class="read" id="svv"></span>' + btn('▶') +
        ' &nbsp; <label>TIME/DIV</label>' + btn('◀') + '<span class="read" id="shv"></span>' + btn('▶') + '</div><div class="row" id="scs" style="font-weight:800"></div>' +
        '<div class="row"><label>Frequency f =</label><input class="txt" style="max-width:140px" inputmode="decimal" placeholder="?"> Hz</div>';
      var B = env.ui.querySelectorAll('button'), inp = env.ui.querySelector('input');
      B[0].onclick = function () { iv = Math.max(0, iv - 1); }; B[1].onclick = function () { iv = Math.min(SV.length - 1, iv + 1); };
      B[2].onclick = function () { ih = Math.max(0, ih - 1); }; B[3].onclick = function () { ih = Math.min(SH.length - 1, ih + 1); };
      function good() { var y = Um / SV[iv], n = 10 * SH[ih] / T; return { y: y, n: n, ok: y >= 2 && y <= 4 && n >= 1 && n <= 4 }; }
      var X0 = -4.6, Y0 = 0.9, D = 0.6, Z = -2.52;
      var stop = TL.loop(function (dt) {
        t += dt; var g = good();
        document.getElementById('svv').textContent = SV[iv] + ' V/div'; document.getElementById('shv').textContent = SH[ih] + ' ms/div';
        document.getElementById('scs').textContent = (g.y > 4.2 ? '⚠️ The wave goes off the screen: increase VOLTS/DIV. ' : g.y < 2 ? '🔎 The wave is too small: decrease VOLTS/DIV. ' : '✅ Height OK. ') + (g.n > 4 ? '⚠️ Too many periods: decrease TIME/DIV.' : g.n < 1 ? '🔎 Less than one period: increase TIME/DIV.' : '✅ Periods OK.');
        sc.clear();
        sc.box(-5.4, 0, -2.5, 10.8, 6.4, 5, '#3a4450', { stroke: 'rgba(0,0,0,.25)' });
        sc.box(-5.6, -0.25, -2.7, 11.2, 0.25, 5.4, '#2b323b', { bias: 60 });
        sc.poly([[X0 - 0.15, Y0 - 0.15, Z], [X0 + 6.15, Y0 - 0.15, Z], [X0 + 6.15, Y0 + 4.95, Z], [X0 - 0.15, Y0 + 4.95, Z]], '#0b241d', '#111', 2, -5);
        for (var i = 0; i <= 10; i++) sc.line([X0 + i * D, Y0, Z - 0.01], [X0 + i * D, Y0 + 8 * D, Z - 0.01], 'rgba(90,170,140,.45)', 1, { bias: -6 });
        for (var j = 0; j <= 8; j++) sc.line([X0, Y0 + j * D, Z - 0.01], [X0 + 10 * D, Y0 + j * D, Z - 0.01], 'rgba(90,170,140,.45)', 1, { bias: -6 });
        var prev = null; for (var k = 0; k <= 160; k++) { var xd = k / 16, yd = Math.max(-4, Math.min(4, (Um / SV[iv]) * Math.sin(2 * Math.PI * xd * SH[ih] / T)));
          var P = [X0 + xd * D, Y0 + 4 * D + yd * D, Z - 0.02]; if (prev) sc.line(prev, P, '#7dffb0', 3, { bias: -7 }); prev = P; }
        // knobs
        [[3.4, 4.4, iv / (SV.length - 1), 'VOLTS/DIV'], [3.4, 2.0, ih / (SH.length - 1), 'TIME/DIV']].forEach(function (kb) {
          sc.sphere(kb[0], kb[1], Z - 0.25, 0.6, '#c9ced6', { bias: -5 }); var a = -2.3 + kb[2] * 4.6;
          sc.line([kb[0], kb[1], Z - 0.8], [kb[0] + 0.55 * Math.sin(a), kb[1] + 0.55 * Math.cos(a), Z - 0.8], '#d6453d', 4, { bias: -9 });
          sc.label(kb[0], kb[1] - 0.95, Z - 0.1, kb[3], { size: 12, col: '#e6ebf2' }); });
        sc.label(-1.6, 5.95, Z - 0.05, 'OSCILLOSCOPE', { size: 13, col: '#9fb1c6' });
        sc.box(-7.6, 0, -1.2, 1.8, 1.4, 2.4, '#d6453d'); sc.label(-6.7, 1.75, 0, 'LFG ~', { size: 13, col: '#fff', bg: 'rgba(22,33,58,.7)' });
        sc.line([-5.8, 0.7, 0], [-5.4, 0.7, 0], '#e9c46a', 3);
        sc.draw();
      });
      return { stop: function () { stop(); sc.detach(); },
        check: function () { var v = parseFloat(String(inp.value).replace(',', '.')); if (isNaN(v)) return null; if (!good().ok) return false; return Math.abs(v - F) <= Math.max(1, 0.02 * F); },
        need: function () { return 'Type the frequency you found (in Hz).'; }, reveal: function () { inp.value = F; } };
    } };
}

/* ---------------- 2. Lamp board: series or parallel, with electrons ---------------- */
function lampBoard() {
  return { type: 'sim', full: true, q: 'Find the connection in which BOTH lamps shine at full brightness AND L₂ stays on when you unscrew L₁. Test it, then press Check.',
    ctx: 'A 12 V battery and two identical lamps (24 Ω each). Watch the electrons and the ammeter readings.', show: 'parallel (and test by unscrewing L₁)', why: 'In parallel each lamp gets the full 12 V and has its own path: removing L₁ does not open L₂\'s branch. In series both share 6 V each and one missing lamp opens the whole circuit.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 420, dist: 19, ty: 0.4, yaw: -0.5, pitch: 0.75, maxPitch: 1.25, bg: ['#203047', '#3b5476'] }), mode = 'series', out1 = false, tested = false, t = 0, dots = [];
      env.ui.innerHTML = '<div class="mission">🎯 Mission: full brightness for both + L₂ survives without L₁.</div><div class="row">' + btn('Series', 'on') + btn('Parallel') + btn('🔧 Unscrew / screw L₁', 'gold') + '</div>' +
        '<div class="row"><span class="read" id="lbI"></span><span class="read" id="lb1"></span><span class="read" id="lb2"></span></div>';
      var B = env.ui.querySelectorAll('button');
      B[0].onclick = function () { mode = 'series'; B[0].className = 'btn small on'; B[1].className = 'btn small'; };
      B[1].onclick = function () { mode = 'parallel'; B[1].className = 'btn small on'; B[0].className = 'btn small'; };
      B[2].onclick = function () { out1 = !out1; if (out1 && mode === 'parallel') tested = true; };
      function state() { var R = 24, E = 12;
        if (mode === 'series') { var I = out1 ? 0 : E / (2 * R); return { I: I, i1: I, i2: I, u1: out1 ? 0 : 6, u2: out1 ? 0 : 6 }; }
        var i1 = out1 ? 0 : E / R, i2 = E / R; return { I: i1 + i2, i1: i1, i2: i2, u1: out1 ? 0 : 12, u2: 12 }; }
      function paths() { // wire loops on the board (y = 0.08); each loop has its own current
        var y = 0.08;
        if (mode === 'series') return [[[[-4, y, 0], [-4, y, -3], [0, y, -3], [4, y, -3], [4, y, 3], [-4, y, 3], [-4, y, 0]], 'I']];
        var viaL2 = [[-4, y, 0], [-4, y, -3], [1.5, y, -3], [4.5, y, -3], [4.5, y, 3], [1.5, y, 3], [-4, y, 3], [-4, y, 0]];
        if (out1) return [[viaL2, 'i2']];
        return [[[[-4, y, 0], [-4, y, -3], [1.5, y, -3], [1.5, y, 3], [-4, y, 3], [-4, y, 0]], 'i1'], [viaL2, 'i2']]; }
      function lampPos() { return mode === 'series' ? [[0, -3], [4, 0]] : [[1.5, 0], [4.5, 0]]; }
      var stop = TL.loop(function (dt) {
        t += dt; var s = state();
        document.getElementById('lbI').textContent = 'I = ' + s.I.toFixed(2) + ' A'; document.getElementById('lb1').textContent = 'L₁: ' + s.u1 + ' V, ' + s.i1.toFixed(2) + ' A'; document.getElementById('lb2').textContent = 'L₂: ' + s.u2 + ' V, ' + s.i2.toFixed(2) + ' A';
        sc.clear();
        sc.box(-6.5, -0.4, -4.5, 13, 0.4, 9, '#c79a5e', { bias: 60 });
        sc.box(-5.4, 0, -1.2, 2, 1.2, 2.4, '#16213a'); sc.box(-5.4, 1.2, -1.2, 2, 0.12, 2.4, '#e9c46a'); sc.label(-4.4, 1.9, 0, '12 V  P+  N−', { size: 13, col: '#fff', bg: 'rgba(22,33,58,.75)' });
        var P = paths(), L = lampPos();
        P.forEach(function (pq) { var pp = pq[0]; for (var i = 0; i < pp.length - 1; i++) sc.line(pp[i], pp[i + 1], '#c96f2b', 4, { bias: 0.5 });
          // electrons
          var len = 0, seg = []; for (i = 0; i < pp.length - 1; i++) { var dl = Math.hypot(pp[i + 1][0] - pp[i][0], pp[i + 1][2] - pp[i][2]); seg.push(dl); len += dl; }
          var I = s[pq[1]];
          var n = 14; for (var k = 0; k < n; k++) { var d = ((k / n) * len + t * I * 6) % len, j = 0; while (d > seg[j] && j < seg.length - 1) { d -= seg[j]; j++; } var f = seg[j] ? d / seg[j] : 0, a = pp[j], b = pp[j + 1];
            if (I > 0) sc.sphere(a[0] + (b[0] - a[0]) * f, 0.2, a[2] + (b[2] - a[2]) * f, 0.12, '#7fd3ff', { bias: -0.5 }); } });
        L.forEach(function (lp, li) { var on = li === 0 ? !out1 : true, u = li === 0 ? s.u1 : s.u2, br = u / 12;
          sc.cyl(lp[0], lp[1], 0.45, 0, 0.5, '#59616b');
          if (on) { sc.sphere(lp[0], 1.15, lp[1], 0.62, br > 0.6 ? '#fff3b0' : br > 0 ? '#e7c873' : '#cfd6de', { glow: br * br, alpha: 0.95 }); }
          else sc.sphere(lp[0] + 1.2, 0.5, lp[1] + 1.3, 0.55, '#cfd6de', { alpha: 0.9 });
          sc.label(lp[0], 2.2, lp[1], 'L' + (li === 0 ? '₁' : '₂') + (on ? '' : ' (out)'), { size: 14, col: '#fff', bg: 'rgba(22,33,58,.6)' }); });
        sc.draw();
      });
      return { stop: function () { stop(); sc.detach(); }, check: function () { if (mode !== 'parallel' || !tested) return mode === 'series' && out1 ? false : null; return true; },
        need: function () { return mode !== 'parallel' ? 'Try both connections: which one gives full brightness to each lamp?' : 'Now unscrew L₁ (🔧) to test whether L₂ stays on.'; } };
    } };
}
window.SIM9 = { scope3d: U.sim(scope3d), lampBoard: U.sim(lampBoard) };
})();
