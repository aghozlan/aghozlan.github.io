/* Grade 7 · 3D missions: displacement cylinder, float-or-sink tank, syringe with air particles */
(function () {
var U = REV.U, TL = THREELITE;
function btn(lab, cls) { return '<button class="btn small ' + (cls || '') + '">' + lab + '</button>'; }

/* ---------------- 1. Displacement in a 3D graduated cylinder ---------------- */
function displacement() {
  var Vs = U.pick([12, 14, 16, 18, 22, 24, 26]), V1 = U.pick([40, 44, 46, 50, 54, 58]), V2 = V1 + Vs;
  return { type: 'sim', full: true, q: 'Lower the stone into the cylinder, read the two levels at eye height, then find the volume of the stone.',
    ctx: 'A real lab bench in 3D: turn it, then use 🔍 Eye level to read the meniscus like a scientist.', show: Vs + ' cm³', why: 'V = V₂ − V₁ = ' + V2 + ' − ' + V1 + ' = ' + Vs + ' mL = ' + Vs + ' cm³.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 440, dist: 16, ty: 3.1, yaw: -0.45, pitch: 0.28, bg: ['#dcecfb', '#f7fbff'] }), K = 5.2 / 100, base = 0.25;
      var stoneY = 9.5, lowered = false, anim = null, eye = false, level = V1;
      env.ui.innerHTML = '<div class="mission">🎯 Mission: find the volume of the stone (in cm³).</div><div class="row">' + btn('⬇ Lower the stone', 'gold') + btn('🔍 Eye level') + btn('↺ Normal view') + '</div>' +
        '<div class="row"><label>Volume of the stone:</label><input class="txt" style="max-width:140px" inputmode="decimal" placeholder="?"> cm³</div>';
      var B = env.ui.querySelectorAll('button'), inp = env.ui.querySelector('input');
      B[0].onclick = function () { if (lowered) return; lowered = true; anim = 0; };
      B[1].onclick = function () { eye = true; sc.cam.pitch = 0; sc.cam.yaw = 0; sc.cam.dist = 6.5; sc.cam.ty = base + level * K; };
      B[2].onclick = function () { eye = false; sc.cam.pitch = 0.28; sc.cam.yaw = -0.45; sc.cam.dist = 16; sc.cam.ty = 3.1; };
      inp.onkeydown = function (e) { if (e.keyCode === 13) document.getElementById('chk').onclick(); };
      var stop = TL.loop(function (dt) {
        if (anim !== null) { stoneY = Math.max(0.75, stoneY - dt * 4.2); if (stoneY <= 0.75) anim = null; }
        var waterTop = base + level * K; var sub = Math.max(0, Math.min(1, (waterTop + 0.55 - stoneY) / 1.1));
        level = V1 + Vs * sub; if (eye) sc.cam.ty = base + level * K;
        sc.clear();
        sc.box(-4, -0.6, -3, 8, 0.6, 6, '#b5803f', { bias: 60 });                                   // bench
        sc.cyl(0, 0, 1.25, 0, base, '#c9d7e3', { alpha: 0.9 });                      // glass foot
        sc.cyl(0, 0, 1.0, base, base + level * K, '#3f97d6', { alpha: 0.55, topCol: '#9fd6f7', topAlpha: 0.75, topStroke: '#1f6aa5', noBottom: true });
        sc.cyl(0, 0, 1.03, base, base + 5.6, '#d8ecf8', { alpha: 0.16, noTop: true, noBottom: true, stroke: 'rgba(120,150,175,.25)' });
        // graduations facing the camera
        var yaw = sc.cam.yaw, fx = -Math.sin(yaw) * 1.04, fz = -Math.cos(yaw) * 1.04, tx = Math.cos(yaw), tz = -Math.sin(yaw);
        for (var v = 0; v <= 100; v += 2) { var y = base + v * K, maj = v % 10 === 0, L = maj ? 0.42 : 0.22;
          sc.line([fx - tx * 0.05, y, fz - tz * 0.05], [fx + tx * L, y, fz + tz * L], '#1f2d3a', maj ? 1.8 : 1, { bias: -50 });
          if (maj && v > 0) sc.label(fx + tx * 0.62, y, fz + tz * 0.62, String(v), { size: eye ? 15 : 12, col: '#1f2d3a', align: 'left' }); }
        sc.label(fx + tx * 0.62, base + 5.85, fz + tz * 0.62, 'mL', { size: 12, col: '#56627a', align: 'left' });
        // stone on a thread
        sc.line([0, stoneY + 0.5, 0], [0, 9.8, 0], '#8b7355', 1.5);
        sc.sphere(0, stoneY, 0, 0.5, '#7d7468'); sc.sphere(0.18, stoneY + 0.12, 0.1, 0.34, '#8f857a', { bias: -0.01 });
        sc.draw();
        if (eye) sc.hud(function (c, W, H) { c.strokeStyle = 'rgba(214,69,61,.7)'; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(0, H * 0.56); c.lineTo(W, H * 0.56); c.stroke(); c.setLineDash([]); c.fillStyle = '#d6453d'; c.font = '800 14px Segoe UI'; c.fillText('👁 eye level', 70, H * 0.56 - 8); });
      });
      return { stop: function () { stop(); sc.detach(); },
        check: function () { var v = parseFloat(String(inp.value).replace(',', '.')); if (!lowered || isNaN(v)) return null; return Math.abs(v - Vs) <= 1; },
        need: function () { return lowered ? 'Type the volume of the stone first.' : 'First lower the stone into the water (⬇), then read V₁ and V₂.'; },
        reveal: function () { inp.value = Vs; } };
    } };
}

/* ---------------- 2. Float or sink: choose the liquid ---------------- */
var LIQ = [['alcohol', 0.79, '#d9f0ff'], ['olive oil', 0.92, '#e9c94f'], ['water', 1.00, '#6fb6e8'], ['salty water', 1.20, '#3f8fca']];
function floatSink() {
  var M = U.pick([['egg', 1.03, 'float', 'sphere', '#f1dfbf'], ['grape', 1.08, 'float', 'sphere', '#7b3f8c'], ['wax candle', 0.90, 'sink', 'cyl', '#f4f0e6'], ['wax candle', 0.90, 'float', 'cyl', '#f4f0e6']]);
  var okLiq = LIQ.filter(function (l) { return M[2] === 'float' ? M[1] < l[1] : M[1] > l[1]; }).map(function (l) { return l[0]; });
  return { type: 'sim', full: true, q: 'Make the ' + M[0] + ' (ρ = ' + M[1] + ' g/cm³) ' + M[2].toUpperCase() + '. Choose a liquid, drop it in, then press Check.',
    ctx: 'Compare the densities: a body floats if it is less dense than the liquid.', show: okLiq.join(' or '), why: 'The ' + M[0] + ' ' + M[2] + 's in a liquid ' + (M[2] === 'float' ? 'denser' : 'less dense') + ' than ' + M[1] + ' g/cm³: ' + okLiq.join(', ') + '.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 440, dist: 17, ty: 2.2, yaw: -0.5, pitch: 0.3, bg: ['#e8f3fb', '#ffffff'] }), liq = 2, y = 7, vy = 0, dropped = false, result = null, t = 0;
      var h = '<div class="mission">🎯 Mission: make the ' + M[0] + ' <b>' + M[2] + '</b>.</div><div class="row">';
      LIQ.forEach(function (l, i) { h += '<button class="btn small' + (i === liq ? ' on' : '') + '" data-l="' + i + '">' + l[0] + ' (' + l[1] + ')</button>'; });
      env.ui.innerHTML = h + '</div><div class="row">' + btn('⤵ Drop it', 'gold') + btn('↺ Take it out') + ' <span class="read" id="fsr">ρ(' + M[0] + ') = ' + M[1] + ' g/cm³</span></div>';
      var lb = env.ui.querySelectorAll('[data-l]'), B = env.ui.querySelectorAll('.row')[1].querySelectorAll('button');
      for (var i = 0; i < lb.length; i++) lb[i].onclick = function () { if (dropped) { y = 7; vy = 0; dropped = false; result = null; } liq = +this.getAttribute('data-l'); for (var j = 0; j < lb.length; j++) lb[j].className = 'btn small' + (j === liq ? ' on' : ''); };
      B[0].onclick = function () { if (!dropped) { dropped = true; vy = 0; } };
      B[1].onclick = function () { dropped = false; y = 7; vy = 0; result = null; document.getElementById('fsr').textContent = 'ρ(' + M[0] + ') = ' + M[1] + ' g/cm³'; };
      var R0 = 0.55, surf = 3;
      var stop = TL.loop(function (dt) {
        t += dt; var L = LIQ[liq];
        if (dropped) { var floats = M[1] < L[1], eq = floats ? surf + R0 - 2 * R0 * M[1] / L[1] : R0 + 0.02, inLiq = y - R0 < surf;
          if (!inLiq) { vy -= 9.8 * dt; y += vy * dt; }
          else if (floats) { y += (eq - y) * Math.min(1, dt * 3); vy = 0; if (!result && Math.abs(y - eq) < 0.02) result = 'float'; }
          else { y = Math.max(R0 + 0.02, y - 1.6 * dt); if (!result && y <= R0 + 0.021) result = 'sink'; }
          if (result) document.getElementById('fsr').textContent = 'It ' + (result === 'float' ? 'FLOATS 🛟' : 'SINKS ⬇') + ' in ' + L[0] + ' (' + L[1] + ' g/cm³)'; }
        sc.clear();
        sc.box(-4.5, -0.5, -3, 9, 0.5, 6, '#c9a26b', { bias: 60 });
        sc.box(-3, 0, -2, 6, surf, 4, L[2], { alpha: 0.45, bias: 0.3 });
        sc.box(-3.05, 0, -2.05, 6.1, 4.2, 4.1, '#e6f2fa', { alpha: 0.12, noTop: true, stroke: 'rgba(110,140,170,.35)' });
        var bob = dropped && result === 'float' ? Math.sin(t * 2) * 0.03 : 0;
        if (M[3] === 'sphere') sc.sphere(0, y + bob, 0, R0, M[4], { bias: -0.2 }); else sc.cyl(0, 0, 0.35, y - R0 + bob, y + R0 + bob, M[4], { bias: -0.2 });
        sc.label(-2.6, surf + 0.25, -2, L[0] + ' · ' + L[1] + ' g/cm³', { size: 14, col: '#16213a', bg: 'rgba(255,255,255,.8)', align: 'left' });
        sc.draw();
      });
      return { stop: function () { stop(); sc.detach(); }, check: function () { if (!result) return null; return result === M[2]; },
        need: function () { return 'Choose a liquid and drop the ' + M[0] + ' first (⤵), then press Check.'; } };
    } };
}

/* ---------------- 3. Syringe: air particles vs water ---------------- */
function syringe() {
  return { type: 'sim', full: true, q: 'Close the nozzle, then squeeze the AIR to 30 mL. Then fill the syringe with WATER and try again. Press Check when you have done both.',
    ctx: 'Watch the molecules: in a gas they are far apart, so they can be pushed closer.', show: 'air → 30 mL (compressible); water does not move (practically incompressible)', why: 'Gas molecules are far apart: air is compressible. In a liquid they already touch: water is practically incompressible.',
    build: function (env) {
      var sc = new TL.Scene(env.cv, { h: 400, dist: 15, ty: 0.6, tx: 1, yaw: -0.35, pitch: 0.38, bg: ['#11203a', '#26406b'] }), mode = 'air', p = 0, reached = false, triedWater = false, msg = '', parts = [];
      function fill() { parts = []; var n = mode === 'air' ? 46 : 150; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 0.82; parts.push([p + 0.2 + Math.random() * (7.8 - p), r * Math.cos(a), r * Math.sin(a), (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5]); } }
      fill();
      env.ui.innerHTML = '<div class="mission">🎯 Mission: air to 30 mL, then test water.</div><div class="row">' + btn('💨 Air', 'on') + btn('💧 Water') + ' <span class="read" id="syv">60 mL</span><span class="read" id="syp">push back: ▮</span></div>' +
        '<div class="row"><label>Push the piston:</label><input type="range" min="0" max="100" value="0" step="1"></div><div class="row" id="sym" style="font-weight:800;color:#a0441b"></div>';
      var B = env.ui.querySelectorAll('button'), r = env.ui.querySelector('input[type=range]');
      function vol() { return 60 * (8 - p) / 8; }
      B[0].onclick = function () { mode = 'air'; B[0].className = 'btn small on'; B[1].className = 'btn small'; p = 0; r.value = 0; fill(); };
      B[1].onclick = function () { mode = 'water'; triedWater = false; B[1].className = 'btn small on'; B[0].className = 'btn small'; p = 0; r.value = 0; fill(); };
      r.oninput = function () { var want = +r.value / 100 * 6;
        if (mode === 'water') { if (want > 0.05) { triedWater = true; msg = '💧 The piston will not move: water is practically incompressible!'; } r.value = 0; p = 0; }
        else { p = want; msg = ''; if (Math.abs(vol() - 30) <= 1) { reached = true; msg = '✅ 30 mL reached: the air was squeezed into half the space.'; } }
        document.getElementById('sym').textContent = msg; };
      var stop = TL.loop(function (dt) {
        var V = vol(); document.getElementById('syv').textContent = Math.round(V) + ' mL'; document.getElementById('syp').textContent = 'push back: ' + new Array(Math.min(12, Math.round(4 * 60 / V)) + 1).join('▮');
        parts.forEach(function (q) { var sp = mode === 'air' ? 1 : 0.15; q[0] += q[3] * dt * sp; q[1] += q[4] * dt * sp; q[2] += q[5] * dt * sp;
          if (q[0] < p + 0.15) { q[0] = p + 0.15; q[3] = Math.abs(q[3]); } if (q[0] > 7.85) { q[0] = 7.85; q[3] = -Math.abs(q[3]); }
          var rr = Math.sqrt(q[1] * q[1] + q[2] * q[2]); if (rr > 0.84) { q[1] *= 0.84 / rr; q[2] *= 0.84 / rr; q[4] = -q[4]; q[5] = -q[5]; } });
        sc.clear();
        sc.hcyl(p - 4, p - 0.25, 0, 0, 0.12, '#c8cdd3');                                  // rod
        sc.hcyl(p - 4.4, p - 4, 0, 0, 0.6, '#59616b', { caps: true });
        sc.hcyl(p - 0.25, p, 0, 0, 0.92, '#2b3440', { caps: true });                       // plunger
        sc.hcyl(8, 8.6, 0, 0, 0.3, '#d6453d', { caps: true });                              // closed nozzle
        if (mode === 'water') sc.hcyl(p, 8, 0, 0, 0.9, '#3f97d6', { alpha: 0.35, caps: true, bias: 0.4 });
        parts.forEach(function (q) { sc.sphere(q[0], q[1], q[2], mode === 'air' ? 0.13 : 0.11, mode === 'air' ? '#ffffff' : '#7cc4f0', { alpha: 0.95 }); });
        sc.hcyl(0, 8, 0, 0, 1.0, '#cfe8fb', { alpha: 0.14, stroke: 'rgba(160,200,230,.25)', bias: -0.5 });
        for (var m = 0; m <= 6; m++) { var x = 8 - m * 8 / 6; sc.line([x, 1.0, -0.05], [x, 1.0, 0.35], '#e8f0f7', 1.5, { bias: -60 }); sc.label(x, 1.35, 0, String(m * 10), { size: 12, col: '#e8f0f7' }); }
        sc.draw();
      });
      return { stop: function () { stop(); sc.detach(); }, check: function () { if (!reached || !triedWater) return null; return true; },
        need: function () { return !reached ? 'Squeeze the AIR until it takes 30 mL.' : 'Now choose 💧 Water and try to push the piston.'; } };
    } };
}
window.SIM7 = { displacement: U.sim(displacement), floatSink: U.sim(floatSink), syringe: U.sim(syringe) };
})();
