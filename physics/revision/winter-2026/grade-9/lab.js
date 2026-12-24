/* Grade 9 · Winter revision: Circuit City (DC voltage, grouping, AC voltage, mains and safety, resistors) */
(function () {
var U = REV.U, ri = U.ri, pick = U.pick, f = U.fmt, T = U.t, L = U.line, Rc = U.rect, C = U.circ, A = U.arrow;
var DEFS = '<linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a22"/><stop offset="1" stop-color="#071a15"/></linearGradient>' +
  '<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd54a"/><stop offset="1" stop-color="#f0b400"/></linearGradient>' +
  '<filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="380" height="340"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';

/* ---- oscilloscope screen: 10 x 8 divisions, subdivisions of 0.2 div ---- */
function scope(trace, sv, sh) {
  var x0 = 30, y0 = 30, d = 32, b = Rc(10, 10, 360, 300, '#3a4450', 'none', 16) + Rc(x0 - 4, y0 - 4, 10 * d + 8, 8 * d + 8, 'url(#scr)', '#1d2730', 8);
  for (var i = 0; i <= 10; i++) b += L(x0 + i * d, y0, x0 + i * d, y0 + 8 * d, '#2f6b58', 1);
  for (var j = 0; j <= 8; j++) b += L(x0, y0 + j * d, x0 + 10 * d, y0 + j * d, '#2f6b58', 1);
  for (var k = 1; k < 50; k++) { b += L(x0 + k * d / 5, y0 + 4 * d - 4, x0 + k * d / 5, y0 + 4 * d + 4, '#4d9a80', 1); }
  for (k = 1; k < 40; k++) { b += L(x0 + 5 * d - 4, y0 + k * d / 5, x0 + 5 * d + 4, y0 + k * d / 5, '#4d9a80', 1); }
  b += '<g filter="url(#glow)">' + trace(x0, y0, d) + '</g>';
  b += T(190, 328, 'Sv = ' + sv + (sh ? '   ·   Sh = ' + sh : ''), { size: 17, weight: 800 });
  return U.svg(380, 340, b, DEFS);
}
function hline(y) { return function (x0, y0, d) { var yy = y0 + 4 * d - y * d; return L(x0, yy, x0 + 10 * d, yy, '#7dffb0', 3); }; }
function sine(ym, xT, phase) { return function (x0, y0, d) { var p = 'M' + x0 + ',' + (y0 + 4 * d); for (var i = 0; i <= 200; i++) { var x = i / 20, y = ym * Math.sin(2 * Math.PI * x / xT + (phase || 0)); p += ' L' + (x0 + x * d).toFixed(1) + ',' + (y0 + 4 * d - y * d).toFixed(1); } return '<path d="' + p + '" fill="none" stroke="#7dffb0" stroke-width="3"/>'; }; }
function square(ym, xT) { return function (x0, y0, d) { var p = '', s = 1; for (var x = 0; x < 10; x += xT / 2) { var y = y0 + 4 * d - s * ym * d; p += (p ? ' L' : 'M') + (x0 + x * d) + ',' + y + ' L' + (x0 + Math.min(10, x + xT / 2) * d) + ',' + y; s = -s; } return '<path d="' + p + '" fill="none" stroke="#7dffb0" stroke-width="3"/>'; }; }
function tri(ym, xT) { return function (x0, y0, d) { var p = 'M' + x0 + ',' + (y0 + 4 * d); for (var x = 0; x <= 10; x += xT / 4) { var ph = Math.round(x / (xT / 4)) % 4, y = [0, ym, 0, -ym][ph]; p += ' L' + (x0 + x * d) + ',' + (y0 + 4 * d - y * d); } return '<path d="' + p + '" fill="none" stroke="#7dffb0" stroke-width="3"/>'; }; }
function mini(trace) { var x0 = 6, y0 = 6, d = 9, b = Rc(2, 2, 98, 80, '#0d2a22', '#1d2730', 6); for (var i = 0; i <= 10; i++) b += L(x0 + i * d, y0, x0 + i * d, y0 + 8 * d, '#24503f', 0.8); b += trace(x0, y0, d).replace(/stroke-width="3"/g, 'stroke-width="2"');
  return '<svg viewBox="0 0 102 84" width="102" height="84" xmlns="http://www.w3.org/2000/svg">' + b + '</svg>'; }

/* ---- a yellow multimeter ---- */
function meter(disp, mode, leads) {
  var b = Rc(90, 10, 200, 300, 'url(#body)', '#8a6d00', 26) + Rc(110, 30, 160, 70, '#c9d8c0', '#4b5a45', 8) + T(190, 80, disp, { size: 38, weight: 800, fill: '#1a2416', extra: 'font-family="Consolas, monospace"' }) +
    C(190, 170, 46, '#2b3440', '#16213a') + L(190, 170, 190 + 38 * Math.cos(mode), 170 - 38 * Math.sin(mode), '#ffd54a', 6) + T(190, 112, 'V⎓  V~  A  Ω', { size: 15, weight: 800, fill: '#5a4500' });
  [['COM', 140, '#16213a'], ['V Ω', 240, '#d6453d']].forEach(function (s) { b += C(s[1], 265, 14, '#16213a', '#fff') + T(s[1], 300, s[0], { size: 15, fill: '#3b2a00' }); });
  if (leads) b += '<path d="M140,265 C140,330 40,320 30,250" fill="none" stroke="#16213a" stroke-width="6"/><path d="M240,265 C240,330 350,320 352,250" fill="none" stroke="#d6453d" stroke-width="6"/>' + T(28, 238, leads[0], { size: 22, weight: 900 }) + T(352, 238, leads[1], { size: 22, weight: 900, fill: '#d6453d' });
  return U.svg(380, 330, b, DEFS);
}
/* ---- circuits ---- */
function cell(x, y, U0) { return L(x - 22, y, x - 6, y, '#16213a', 3) + L(x - 6, y - 18, x - 6, y + 18, '#16213a', 3) + L(x + 6, y - 10, x + 6, y + 10, '#16213a', 6) + L(x + 6, y, x + 22, y, '#16213a', 3) + T(x - 14, y - 22, 'P', { size: 16, fill: '#d6453d' }) + T(x + 16, y - 22, 'N', { size: 16, fill: '#2f6fd1' }) + (U0 ? T(x, y + 40, U0, { size: 17 }) : ''); }
function lamp(x, y, lab) { return C(x, y, 17, '#fff', '#16213a', 2.5) + L(x - 12, y - 12, x + 12, y + 12, '#16213a', 2.4) + L(x - 12, y + 12, x + 12, y - 12, '#16213a', 2.4) + (lab ? T(x, y - 24, lab, { size: 17 }) : ''); }
function series(lab1, lab2, open) { var b = cell(70, 60, lab1) + L(92, 60, 300, 60, '#16213a', 3) + L(300, 60, 300, 200, '#16213a', 3) + L(300, 200, 40, 200, '#16213a', 3) + L(40, 200, 40, 60, '#16213a', 3) + L(40, 60, 48, 60, '#16213a', 3);
  b += Rc(130, 186, 50, 28, '#fff', 'none') + lamp(130, 200, 'L₁') + lamp(220, 200, 'L₂');
  if (open !== undefined) b += Rc(276, 110, 48, 50, '#fff', 'none') + L(300, 110, 300, 118, '#16213a', 3) + L(300, 152, 300, 160, '#16213a', 3) + L(300, 152, 318, 122, '#16213a', 3) + C(300, 152, 3.5, '#16213a') + T(334, 140, 'K', { size: 17, anchor: 'start' });
  if (lab2) b += T(175, 250, lab2, { size: 17 });
  return U.svg(380, 270, b); }
function parallel(i1, i2, I) { var b = cell(70, 40, '') + L(92, 40, 320, 40, '#16213a', 3) + L(48, 40, 30, 40, '#16213a', 3) + L(30, 40, 30, 220, '#16213a', 3) + L(30, 220, 320, 220, '#16213a', 3) + L(320, 40, 320, 220, '#16213a', 3);
  b += L(140, 40, 140, 220, '#16213a', 3) + L(230, 40, 230, 220, '#16213a', 3) + Rc(124, 112, 32, 34, '#fff', 'none') + Rc(214, 112, 32, 34, '#fff', 'none') + lamp(140, 130, '') + lamp(230, 130, '') + T(112, 135, 'L₁', { size: 16, anchor: 'end' }) + T(258, 135, 'L₂', { size: 16, anchor: 'start' });
  b += A(140, 175, 140, 195, '#d6453d', 3) + T(150, 192, i1, { size: 16, anchor: 'start', fill: '#d6453d' }) + A(230, 175, 230, 195, '#d6453d', 3) + T(240, 192, i2, { size: 16, anchor: 'start', fill: '#d6453d' }) + A(300, 240 - 20, 280, 220, '#d6453d', 3) + T(300, 250, I, { size: 16, fill: '#d6453d' });
  return U.svg(360, 260, b); }
function uiGraph(R, Upt) { var x0 = 50, y0 = 230, w = 280, h = 200, Imax = Math.ceil((Upt / R * 1000 * 1.3) / 10) * 10, Umax = Math.ceil(Upt * 1.3);
  var b = ''; for (var i = 0; i <= 10; i++) { b += L(x0 + i * w / 10, y0, x0 + i * w / 10, y0 - h, '#e3e9f2', 1); b += L(x0, y0 - i * h / 10, x0 + w, y0 - i * h / 10, '#e3e9f2', 1); }
  b += A(x0, y0, x0 + w + 16, y0, '#16213a', 2) + A(x0, y0, x0, y0 - h - 16, '#16213a', 2) + T(x0 + w + 10, y0 + 22, 'I (mA)', { size: 15 }) + T(x0 + 4, y0 - h - 20, 'U (V)', { size: 15, anchor: 'start' });
  for (i = 0; i <= 10; i += 2) { b += T(x0 + i * w / 10, y0 + 18, f(Imax * i / 10, 1), { size: 13 }); b += T(x0 - 6, y0 - i * h / 10 + 5, f(Umax * i / 10, 1), { size: 13, anchor: 'end' }); }
  var Ipt = Upt / R * 1000, px = x0 + Ipt / Imax * w, py = y0 - Upt / Umax * h, ex = x0 + w, ey = y0 - (Imax / 1000 * R) / Umax * h;
  if (ey < y0 - h) { ex = x0 + (Umax / R * 1000) / Imax * w; ey = y0 - h; }
  b += L(x0, y0, ex, ey, '#2f6fd1', 3) + C(px, py, 6, '#d6453d') + L(px, py, px, y0, '#d6453d', 1.5, 'stroke-dasharray="5 4"') + L(px, py, x0, py, '#d6453d', 1.5, 'stroke-dasharray="5 4"') + T(px + 8, py - 8, '(' + f(Ipt, 1) + ' mA ; ' + Upt + ' V)', { size: 14, anchor: 'start', fill: '#d6453d' });
  return U.svg(370, 260, b); }
function rCircuit(R, Ug) { var I = Ug / R * 1000, b = cell(70, 50, Ug + ' V') + L(92, 50, 320, 50, '#16213a', 3) + L(48, 50, 30, 50, '#16213a', 3) + L(30, 50, 30, 210, '#16213a', 3) + L(30, 210, 320, 210, '#16213a', 3) + L(320, 50, 320, 210, '#16213a', 3);
  b += Rc(150, 196, 80, 28, '#d9b48a', '#16213a', 4) + T(190, 250, 'R = ' + R + ' Ω', { size: 17 }) + C(320, 130, 30, '#fff', '#16213a', 3) + T(320, 138, 'A', { size: 22, weight: 900 });
  b += Rc(196, 96, 100, 40, '#1a2416', '#16213a', 6) + T(246, 124, f(I, 1) + ' mA', { size: 19, fill: '#9dffb0', extra: 'font-family="Consolas, monospace"' });
  return U.svg(360, 270, b); }
function plug() { var b = Rc(60, 20, 260, 220, '#f4f6f8', '#7a8597', 26) + C(130, 150, 26, '#fff', '#7a8597') + C(250, 150, 26, '#fff', '#7a8597') + Rc(174, 50, 32, 60, '#fff', '#7a8597', 6) + T(130, 200, '1', { size: 22, weight: 900 }) + T(250, 200, '2', { size: 22, weight: 900 }) + T(216, 88, '3', { size: 22, weight: 900, anchor: 'start' });
  return U.svg(380, 260, b); }
function kite() { return U.svg(380, 250, L(0, 50, 380, 40, '#16213a', 3) + L(0, 70, 380, 62, '#16213a', 3) + Rc(330, 20, 12, 230, '#8d6e63', 'none') + '<polygon points="200,58 230,100 200,150 170,100" fill="#e74c3c" stroke="#16213a" stroke-width="2"/>' + L(200, 150, 80, 230, '#7a8597', 2) + C(80, 222, 12, '#f5c6a5', '#16213a') + L(80, 234, 80, 248, '#16213a', 4) + T(270, 120, 'wet string touching the line', { size: 15 }) + T(190, 30, '20 kV overhead line', { size: 15, fill: '#d6453d' })); }

/* ------------------------------------------------------------------ stations */
var stations = [
{ id: 'dc', icon: '🔋', title: 'DC Lab', sub: 'voltmeter · oscilloscope · signs',
  take: '<div class="vis">' + scope(hline(2.4), '2 V/div') + '</div><ul><li>A voltmeter is connected <b>in parallel</b>: V terminal to the first point, COM to the second. It shows <span class="f">U_PN</span> when V is on P and COM on N.</li>' +
    '<li><span class="f">U_NP = − U_PN</span>: a negative reading means you swapped the points.</li><li>Oscilloscope (DC): <span class="f">U = Sv × y</span>, y = number of divisions the line moves (up +, down −). Sweep OFF: a spot instead of a line.</li>' +
    '<li>Best sensitivity: the one that gives the <b>biggest number of divisions</b> while staying on the screen (at most 4 above or below).</li></ul>',
  acts: [
  function () { var v = U.r(pick([4.52, 5.84, 8.97, 11.6, 3.27]), 2); var sw = Math.random() < 0.5;
    return { type: 'num', q: 'The V terminal is on ' + (sw ? 'N' : 'P') + ' and COM on ' + (sw ? 'P' : 'N') + '. The meter shows ' + (sw ? '−' : '') + v + ' V. What is the voltage U_NP?', vis: meter((sw ? '−' : '') + v.toFixed(2), 0.5, sw ? ['P', 'N'] : ['N', 'P']), ans: -v, tol: 0.006, unit: 'V', show: '−' + v + ' V', why: 'The meter gives U_PN = ' + v + ' V here (or U_NP directly when V is on N); U_NP = − U_PN = −' + v + ' V.', hint: 'Which point is on V? The reading is U(V-point, COM-point).' }; },
  function () { var y = pick([1.4, 2.6, 3, -1.8, -2.4, 3.6, -3.2]), sv = pick([1, 2, 5]), u = U.r(y * sv, 2);
    return { type: 'num', q: 'The oscilloscope (sweep ON) is connected to a battery. What is the voltage measured?', vis: scope(hline(y), sv + ' V/div'), ans: u, tol: 0.05, unit: 'V', show: u + ' V', why: 'The line moved ' + y + ' div' + (y < 0 ? ' (down: negative)' : '') + '; U = Sv × y = ' + sv + ' × ' + y + ' = ' + u + ' V.', hint: 'Count the divisions from the middle line (each small mark is 0.2 div).' }; },
  function () { var u = pick([7.5, 6.4, 15, 3.6]), opts = [1, 2, 5, 10], best = 0; opts.forEach(function (s) { if (!best && u / s <= 4) best = s; });
    return U.mcq({ q: 'Rami wants to display a ' + u + ' V solar-panel voltage as big as possible on the screen (4 div above the middle at most). Which sensitivity?', right: best + ' V/div (' + f(u / best, 2) + ' div)', wrong: opts.filter(function (s) { return s !== best; }).map(function (s) { return s + ' V/div (' + f(u / s, 2) + ' div)'; }), why: 'Choose the biggest deflection that still fits in 4 div.' }); },
  function () { return U.mcq({ q: 'The sweep is OFF and a 6 V DC voltage is applied with Sv = 2 V/div. What do you see?', right: 'a bright spot 3 div above the centre', wrong: ['a horizontal line 3 div above the centre', 'a vertical segment of 6 div', 'a sine curve'], why: 'Sweep OFF: the spot does not move sideways; DC moves it up by U/Sv = 3 div.' }); }
  ] },
{ id: 'group', icon: '🔀', title: 'Grouping Garage', sub: 'series · parallel · switches',
  take: '<ul><li><b>Series</b> (one single path): the <b>same current</b> everywhere; voltages <b>add up</b>: <span class="f">U_PN = U₁ + U₂</span>.</li><li><b>Parallel</b> (branches between the same two junctions): <span class="f">I = I₁ + I₂</span> (junction law); the <b>same voltage</b> across each branch.</li>' +
    '<li>Closed switch: <span class="f">U_K = 0</span>. Open switch in series: no current, the lamps get 0 V and <span class="f">U_K = U_PN</span>.</li><li>Identical lamps in series share the voltage equally.</li></ul>',
  acts: [
  function () { var Ug = pick([6, 9, 12, 4.5]), u1 = U.r(Ug * pick([0.3, 0.4, 0.55, 0.65]), 1), u2 = U.r(Ug - u1, 1);
    return { type: 'num', q: 'Two different lamps in series on a ' + Ug + ' V battery. The voltage across L₁ is ' + u1 + ' V. Find the voltage across L₂.', vis: series(Ug + ' V', 'U₁ = ' + u1 + ' V, U₂ = ?'), ans: u2, tol: 0.05, unit: 'V', show: u2 + ' V', why: 'Series: U_PN = U₁ + U₂ → U₂ = ' + Ug + ' − ' + u1 + ' = ' + u2 + ' V.' }; },
  function () { var I = U.r(pick([0.9, 1.2, 0.75, 1.5]), 2), i1 = U.r(I * pick([0.3, 0.4, 0.45, 0.6]), 2), i2 = U.r(I - i1, 2);
    return { type: 'num', q: 'Two lamps in parallel. The main current is ' + I + ' A and the current in L₁ is ' + i1 + ' A. What is the current in L₂?', vis: parallel('I₁ = ' + i1 + ' A', 'I₂ = ?', 'I = ' + I + ' A'), ans: i2, tol: 0.006, unit: 'A', show: i2 + ' A', why: 'Junction law: I = I₁ + I₂ → I₂ = ' + I + ' − ' + i1 + ' = ' + i2 + ' A.' }; },
  function () { var Ug = pick([4.5, 6, 9, 12]); return { type: 'num', q: 'The switch K is OPEN in this series circuit (' + Ug + ' V battery). What is the voltage across K?', vis: series(Ug + ' V', 'U_K = ?', true), ans: Ug, tol: 0.01, unit: 'V', show: Ug + ' V', why: 'No current: each lamp gets 0 V, so all the voltage is across the open switch: U_K = ' + Ug + ' V.' }; },
  function () { var s = U.shuffle([['In series, the current is the same everywhere.', 0], ['In parallel, the voltage is the same across each branch.', 0], ['In series, the voltages across the lamps add up to the battery voltage.', 0], ['In parallel, the main current is smaller than the current in one branch.', 1], ['A closed switch has a voltage equal to the battery voltage.', 1], ['Two identical lamps in series on 12 V each get 6 V.', 0]]).slice(0, 5);
    return { type: 'sort', q: 'True or false?', items: s, bins: ['True', 'False'], show: s.map(function (x) { return x[1] ? 'F' : 'T'; }).join(', '), why: 'Main current = sum of the branch currents; a closed switch has 0 V across it.' }; }
  ] },
{ id: 'ac', icon: '〰️', title: 'AC Wave Watch', sub: 'oscillograms · Um · T · f · Ueff',
  take: '<div class="vis">' + scope(sine(3, 4), '5 V/div', '5 ms/div') + '</div><ul><li>An alternating voltage changes sign; a <b>sinusoidal</b> one has the shape of a sine curve.</li><li><span class="f">U_m = Sv × y_m</span> (y_m: divisions from the middle to the top).</li>' +
    '<li><span class="f">T = Sh × x</span> (x: divisions of one complete pattern) · <span class="f">f = 1 / T</span> (T in s, f in Hz).</li><li>An AC voltmeter reads the effective value: <span class="f">U_eff = U_m / √2</span>.</li></ul>',
  acts: [
  function () { var it = U.shuffle([[mini(hline(2)), 0], [mini(sine(3, 4)), 1], [mini(square(2, 4)), 2], [mini(hline(-2.6)), 0], [mini(tri(3, 5)), 2], [mini(sine(2, 2.5)), 1]]).slice(0, 5);
    return { type: 'sort', q: 'Classify each oscillogram.', items: it, bins: ['DC', 'AC sinusoidal', 'AC not sinusoidal'], show: 'flat line → DC · sine → AC sinusoidal · square or triangle → AC not sinusoidal', why: 'DC keeps the same sign and value; AC changes sign; only the sine shape is sinusoidal.' }; },
  function () { var ym = pick([2, 2.6, 3, 3.4, 1.8]), sv = pick([2, 5, 10]), um = U.r(ym * sv, 2);
    return { type: 'num', q: 'Find the maximum voltage U_m.', vis: scope(sine(ym, 4), sv + ' V/div', '2 ms/div'), ans: um, tol: 0.05 * sv, unit: 'V', show: um + ' V', why: 'y_m = ' + ym + ' div → U_m = ' + sv + ' × ' + ym + ' = ' + um + ' V.' }; },
  function () { var x = pick([4, 5, 2.5, 8]), sh = pick([2, 5, 1, 0.5]), Tms = U.r(x * sh, 3), F = U.r(1000 / Tms, 1);
    return { type: 'num', q: 'Find the frequency f of this voltage.', vis: scope(sine(2.4, x), '2 V/div', sh + ' ms/div'), ans: F, tol: Math.max(0.5, F * 0.02), unit: 'Hz', show: F + ' Hz', why: 'One period = ' + x + ' div → T = ' + sh + ' × ' + x + ' = ' + Tms + ' ms = ' + (Tms / 1000) + ' s; f = 1 / T = ' + F + ' Hz.', hint: 'Count the divisions of ONE complete pattern, convert ms to s, then f = 1/T.' }; },
  function () { var um = pick([17, 24, 34, 12.7, 8.5]), ue = U.r(um / Math.SQRT2, 1);
    return { type: 'num', q: 'A low-frequency generator gives U_m = ' + um + ' V. What does an AC voltmeter show?', ans: ue, tol: 0.15, unit: 'V', show: ue + ' V', why: 'U_eff = U_m / √2 = ' + um + ' / 1.414 = ' + ue + ' V.' }; }
  ] },
{ id: 'mains', icon: '🏠', title: 'Safe Home', sub: 'wiring · fuses · dangers',
  take: '<ul><li>Mains: alternating sinusoidal, <span class="f">220 V ~ 50 Hz</span> (U_eff = 220 V, U_m ≈ 311 V).</li><li>Wires: live <b>L brown</b>, neutral <b>N blue</b>, earth <b>E green-yellow</b>. Appliances in parallel between L and N.</li>' +
    '<li>Fuses, breakers and switches go on the <b>live wire</b>. Choose the smallest fuse rating that is larger than the normal current.</li><li>Danger: a current through the body (touching L and the earth, or L and N). The earth wire + the <b>30 mA differential breaker</b> protect people; fuses and breakers protect wires against overload and short circuits.</li></ul>',
  acts: [
  function () { var it = U.shuffle([['brown wire', 0], ['blue wire', 1], ['green-yellow wire', 2]]);
    return { type: 'sort', q: 'Sami is fitting a new plug on a heater cable. Which terminal for each wire? (the middle pin is the earth)', vis: plug(), items: it, bins: ['L (pin 1)', 'N (pin 2)', 'E (pin 3)'], show: 'brown → L, blue → N, green-yellow → E', why: 'Brown = live, blue = neutral, green-yellow = earth (the long middle pin).' }; },
  function () { return U.mcq({ q: 'A boy flies a kite near the Akkar plain; the wet string touches an overhead line. Why is it very dangerous?', vis: kite(), right: 'A current can pass through the wet string and his body to the earth', wrong: ['The kite will melt the line', 'Only birds are in danger near lines', 'There is no danger if he wears shoes'], why: 'A wet string conducts: the body joins the line to the earth. Never fly kites near power lines.' }); },
  function () { var fuse = pick([16, 20, 25]), I = pick([4.5, 5.5, 6, 7]), n = Math.floor(fuse / I);
    return { type: 'num', q: 'A line in a Bekaa farmhouse has a ' + fuse + ' A fuse. Each electric heater draws ' + I + ' A. How many heaters can work together without the fuse melting?', ans: n, tol: 0, unit: 'heaters', show: String(n), why: n + ' × ' + I + ' = ' + U.r(n * I, 1) + ' A < ' + fuse + ' A, but ' + (n + 1) + ' × ' + I + ' = ' + U.r((n + 1) * I, 1) + ' A > ' + fuse + ' A.' }; },
  function () { var it = U.shuffle([['too many appliances on one line (overload)', 0], ['L and N touch inside a cable (short circuit)', 0], ['a current leaks through a person to the earth', 1], ['the live wire touches the metal case of a washing machine', 2]]);
    return { type: 'sort', q: 'Which protection acts first in each case?', items: it, bins: ['fuse / breaker', '30 mA differential', 'earth wire'], show: it.map(function (x) { return ['fuse/breaker', 'differential', 'earth wire'][x[1]]; }).join(', '), why: 'Fuses and breakers react to large currents; the differential sees small leaks (> 30 mA); the earth wire takes the leak from a metal case.' }; }
  ] },
{ id: 'res', icon: '🟫', title: 'Resistor Rally', sub: "Ohm's law · U–I graph · equivalent R",
  take: '<ul><li>Ohm\'s law: <span class="f">U = R × I</span> (U in V, I in A, R in Ω). Convert mA to A first: <span class="f">1 mA = 0.001 A</span>.</li><li>The U–I graph of a resistor is a straight line through the origin; its slope is R.</li>' +
    '<li>Series: <span class="f">R = R₁ + R₂</span> · parallel: <span class="f">1/R = 1/R₁ + 1/R₂</span> (or R = R₁R₂ / (R₁ + R₂)); two identical in parallel: R/2.</li><li>The ohmmeter measures R only when the resistor is disconnected.</li></ul>',
  acts: [
  function () { var R = pick([47, 100, 150, 220, 330, 470]), I = pick([10, 20, 25, 30, 40]), Uv = U.r(R * I / 1000, 3), m = ri(0, 2);
    if (m === 0) return { type: 'num', q: 'A ' + R + ' Ω resistor carries ' + I + ' mA. Calculate the voltage across it.', ans: Uv, tol: Uv * 0.01, unit: 'V', show: Uv + ' V', why: 'U = R × I = ' + R + ' × ' + (I / 1000) + ' = ' + Uv + ' V.' };
    if (m === 1) return { type: 'num', q: 'A resistor has ' + Uv + ' V across it and carries ' + I + ' mA. Calculate R.', ans: R, tol: R * 0.01, unit: 'Ω', show: R + ' Ω', why: 'R = U / I = ' + Uv + ' / ' + (I / 1000) + ' = ' + R + ' Ω.' };
    return { type: 'num', q: 'A ' + R + ' Ω resistor has ' + Uv + ' V across it. Calculate the current in mA.', ans: I, tol: I * 0.01, unit: 'mA', show: I + ' mA', why: 'I = U / R = ' + Uv + ' / ' + R + ' = ' + (I / 1000) + ' A = ' + I + ' mA.' }; },
  function () { var R = pick([50, 80, 120, 200]), Up = pick([4, 6, 8]); return { type: 'num', q: 'Use the marked point of this U–I graph to find the resistance.', vis: uiGraph(R, Up), ans: R, tol: R * 0.02, unit: 'Ω', show: R + ' Ω', why: 'Slope = U / I = ' + Up + ' / ' + U.r(Up / R, 4) + ' = ' + R + ' Ω (I in A).' }; },
  function () { var a = pick([47, 68, 100, 150, 220]), b = pick([33, 82, 120, 270, 330]); return { type: 'num', q: 'R₁ = ' + a + ' Ω and R₂ = ' + b + ' Ω are in series. Equivalent resistance?', ans: a + b, tol: 0.5, unit: 'Ω', show: (a + b) + ' Ω', why: 'Series: R = R₁ + R₂ = ' + (a + b) + ' Ω.' }; },
  function () { var p = pick([[60, 30], [40, 60], [100, 100], [120, 60], [30, 15], [200, 50]]), r = U.r(p[0] * p[1] / (p[0] + p[1]), 2);
    return { type: 'num', q: 'R₁ = ' + p[0] + ' Ω and R₂ = ' + p[1] + ' Ω are in parallel. Equivalent resistance?', ans: r, tol: 0.2, unit: 'Ω', show: r + ' Ω', why: 'R = R₁R₂ / (R₁ + R₂) = ' + (p[0] * p[1]) + ' / ' + (p[0] + p[1]) + ' = ' + r + ' Ω (smaller than each one).' }; },
  function () { var Ug = pick([6, 9, 12]), target = pick([20, 30, 40, 60]), R = U.r(Ug / target * 1000, 0);
    return { type: 'slider', q: 'Choose the resistance so that the ammeter shows ' + target + ' mA with this ' + Ug + ' V battery.', vis: rCircuit(100, Ug), min: 50, max: 700, step: 5, start: 100, label: function (v) { return 'R = ' + v + ' Ω'; }, draw: function (v) { return rCircuit(v, Ug); },
      check: function (v) { return Math.abs(Ug / v * 1000 - target) <= target * 0.02; }, show: 'R = ' + R + ' Ω', why: 'R = U / I = ' + Ug + ' / ' + (target / 1000) + ' = ' + R + ' Ω.', hint: 'Calculate R = U / I first, then set the slider.' }; }
  ] }
];

// 3D missions at two key moments
stations[1].acts.splice(3, 0, SIM9.lampBoard);
stations[2].acts.splice(3, 0, SIM9.scope3d);

REV.start({ id: 'g9', grade: 'Grade 9', title: 'Circuit City ⚡', kicker: 'Physics · Grade 9 · Winter revision 2026', tagline: 'DC voltage, grouping laws, AC voltage, the mains and safety, and resistors: 5 stations + 1 boss.',
  color: '#1f6fb2', color2: '#174f80', soft: '#e3eefa', classes: ['9A', '9B', '9C', '9D'], stations: stations, boss: { n: 7 } });
})();
