/* Grade 10 (ECA, ECB) · Winter revision: Motion & Forces Garage (rectilinear motion, forces and the resultant) */
(function () {
var U = REV.U, ri = U.ri, pick = U.pick, f = U.fmt, T = U.t, L = U.line, Rc = U.rect, C = U.circ, A = U.arrow;

/* ---- a paper tape with dots M0..Mn (origin at M0), abscissas in cm ---- */
function tape(xs, tauMs, lab) {
  var w = 760, x0 = 40, k = (w - 80) / xs[xs.length - 1], b = '<filter id="sh"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".18"/></filter>';
  b += Rc(10, 40, w - 20, 96, '#fffdf3', '#e2d6b0', 4, 'filter="url(#sh)"');
  b += A(x0, 160, w - 16, 160, '#16213a', 2.5) + T(w - 22, 186, 'x', { size: 22, extra: 'font-style="italic"' }) + T(x0, 186, 'O', { size: 20 });
  xs.forEach(function (x, i) { var px = x0 + x * k; b += C(px, 80, 7, '#16213a') + T(px, 64, 'M' + '₀₁₂₃₄₅₆₇₈'.charAt(i), { size: 22 }) + L(px, 154, px, 166, '#16213a', 2.5) + T(px, 120, f(x, 2), { size: 19, fill: '#7a5a14', weight: 800 }); });
  b += T(w / 2, 26, lab || ('τ = ' + tauMs + ' ms · abscissas in cm'), { size: 20, fill: '#56627a' });
  return U.svg(w, 196, b);
}
function vtPics(kind) { // V(t) graphs
  var b = A(20, 130, 190, 130, '#16213a', 2) + A(20, 130, 20, 10, '#16213a', 2) + T(186, 148, 't', { size: 14 }) + T(30, 16, 'V', { size: 14, anchor: 'start' });
  var p = { up: 'M20,110 L180,30', down: 'M20,30 L180,110', flat: 'M20,70 L180,70', curve: 'M20,120 Q120,110 180,20' }[kind];
  return U.svg(200, 150, b + '<path d="' + p + '" stroke="#2f6fd1" stroke-width="4" fill="none"/>');
}
function forceGrid(F, ang, scale) { // a force drawn on a 1 cm grid (40 px per cm)
  var s = 40, b = '', W = 360, H = 260; for (var i = 0; i <= W / s * 2; i++) b += L(i * s / 2, 0, i * s / 2, H, i % 2 ? '#eef2f7' : '#d9e2ee', 1);
  for (i = 0; i <= H / s * 2; i++) b += L(0, i * s / 2, W, i * s / 2, i % 2 ? '#eef2f7' : '#d9e2ee', 1);
  var len = F / scale * s, x0 = 80, y0 = 200, a = ang * Math.PI / 180;
  b += Rc(30, 200, 110, 50, '#cfd6de', '#59616b', 6) + T(85, 232, 'crate', { size: 15 }) + C(x0, y0, 5, '#16213a') + A(x0, y0, x0 + len * Math.cos(a), y0 - len * Math.sin(a), '#d6453d', 4) + T(x0 + len * Math.cos(a) / 2 - 12, y0 - len * Math.sin(a) / 2 - 10, 'F', { size: 18, fill: '#d6453d' }) +
    Rc(220, 8, 132, 30, '#fff', '#d9e2ee', 6) + T(286, 29, '1 cm ↔ ' + scale + ' N', { size: 15 });
  return U.svg(W, H, b);
}
function twoForces(F1, F2, th) { var O = [200, 170], k = 95 / Math.max(F1, F2), a = th * Math.PI / 180, x1 = O[0] + F1 * k, y1 = O[1], x2 = O[0] + F2 * k * Math.cos(a), y2 = O[1] - F2 * k * Math.sin(a), rx = x1 + (x2 - O[0]), ry = y1 + (y2 - O[1]);
  var b = Rc(0, 0, 420, 290, '#f8fbff') + Rc(170, 160, 60, 26, '#c8a27a', '#7a4f2a', 6) + L(x1, y1, rx, ry, '#9aa8b8', 1.5, 'stroke-dasharray="6 5"') + L(x2, y2, rx, ry, '#9aa8b8', 1.5, 'stroke-dasharray="6 5"') + A(O[0], O[1], x1, y1, '#2f6fd1', 4) + A(O[0], O[1], x2, y2, '#d6453d', 4) + (Math.abs(rx - O[0]) + Math.abs(ry - O[1]) > 6 ? A(O[0], O[1], rx, ry, '#7d3c98', 5) : '') + C(O[0], O[1], 8, '#16213a') +
    T(x1 + 6, y1 + 26, 'F₁', { size: 20, fill: '#2f6fd1' }) + T(x2 - 12, y2 - 10, 'F₂', { size: 20, fill: '#d6453d' }) + T(rx + 10, ry - 4, 'R', { size: 22, fill: '#7d3c98', anchor: 'start' }) + T(200, 220, 'sled (top view)', { size: 16, fill: '#7a4f2a' });
  return U.svg(420, 240, b); }
function cable(alpha) { return U.svg(380, 230, Rc(0, 0, 380, 230, '#eaf4fd') + '<path d="M0,180 L120,120 L210,150 L380,70 L380,230 L0,230 Z" fill="#9ccf87"/>' + L(10, 40, 370, 40 + 360 * Math.tan(alpha * Math.PI / 180) * 0.25, '#4b5563', 3) +
  Rc(160, 78, 60, 46, '#d6453d', '#16213a', 8) + L(190, 50, 190, 78, '#16213a', 3) + Rc(168, 86, 18, 16, '#cfe8fb', 'none', 3) + Rc(194, 86, 18, 16, '#cfe8fb', 'none', 3) + T(190, 160, 'cable car', { size: 15 })); }

/* ------------------------------------------------------------------ stations */
var SUB = '₀₁₂₃₄₅₆₇₈';
var stations = [
{ id: 'print', icon: '🎞️', title: 'Dot-Print Detective', sub: 'velocity · acceleration · nature',
  take: '<ul><li>Positions recorded every τ; origin at M₀, axis (O, i). Velocity at Mₙ: <span class="f">Vₙ = Mₙ₋₁Mₙ₊₁ / 2τ</span></li>' +
    '<li>Acceleration at Mₙ: <span class="f">aₙ = (Vₙ₊₁ − Vₙ₋₁) / 2τ</span>. Convert cm → m and ms → s first!</li><li>Equal distances in equal times → <b>uniform</b> (a = 0). Distances growing → accelerated; shrinking → decelerated.</li>' +
    '<li>Nature (Mr. Ghozlan\'s rule): <b>a constant</b> and <span class="f">a·V &gt; 0</span> → uniformly accelerated; <span class="f">a·V &lt; 0</span> → uniformly decelerated; a = 0 → uniform.</li></ul>',
  acts: [
  function () { var tau = pick([20, 40, 50]), a = pick([2, 2.5, 4, 5]), v0 = pick([0.2, 0.4, 0.5, 0.6]), xs = [], t;
    for (var i = 0; i < 7; i++) { t = i * tau / 1000; xs.push(U.r((0.5 * a * t * t + v0 * t) * 100, 2)); }
    var n = ri(1, 4), V = U.r((xs[n + 1] - xs[n - 1]) / 100 / (2 * tau / 1000), 3);
    return { type: 'num', q: 'Rana\'s remote-control car crosses the school lab. Calculate V' + SUB.charAt(n) + ' (in m/s).', vis: tape(xs, tau), full: true, ans: V, tol: Math.max(0.006, V * 0.02), unit: 'm/s', show: V + ' m/s',
      why: 'V' + SUB.charAt(n) + ' = M' + SUB.charAt(n - 1) + 'M' + SUB.charAt(n + 1) + ' / 2τ = (' + xs[n + 1] + ' − ' + xs[n - 1] + ') cm / (2 × ' + tau + ' ms) = ' + U.r((xs[n + 1] - xs[n - 1]) / 100, 4) + ' m / ' + (2 * tau / 1000) + ' s = ' + V + ' m/s.', hint: 'Take the distance between the dot BEFORE and the dot AFTER, in metres, divided by 2τ in seconds.' }; },
  function () { var tau = pick([40, 50]), v1 = U.r(pick([0.8, 1.2, 1.5, 2]), 2), a = pick([-3, -2.5, 2, 3, 4]), v3 = U.r(v1 + a * 2 * tau / 1000, 3);
    return { type: 'num', q: 'On a dot print with τ = ' + tau + ' ms: V₁ = ' + v1 + ' m/s and V₃ = ' + v3 + ' m/s. Calculate the acceleration a₂.', ans: a, tol: 0.06, unit: 'm/s²', show: a + ' m/s²', why: 'a₂ = (V₃ − V₁) / 2τ = (' + v3 + ' − ' + v1 + ') / ' + (2 * tau / 1000) + ' = ' + a + ' m/s².' }; },
  function () { function seq(kind) { var d = pick([1.2, 1.5, 2]), s = []; for (var i = 0; i < 5; i++) s.push(U.r(kind === 0 ? d : kind === 1 ? d + 0.4 * i : d + 1.6 - 0.4 * i, 1)); return s.join(', '); }
    var it = U.shuffle([['tractor in the Bekaa: ' + seq(0) + ' cm', 0], ['go-kart leaving the start: ' + seq(1) + ' cm', 1], ['bike braking before a speed bump: ' + seq(2) + ' cm', 2], ['train on a straight track: ' + seq(0) + ' cm', 0]]);
    return { type: 'sort', q: 'Successive distances between dots (same τ). What is the nature of each motion?', items: it, bins: ['uniform', 'uniformly accelerated', 'uniformly decelerated'], show: 'equal → uniform; growing by the same amount → accelerated; shrinking → decelerated', why: 'Look at how the distances change from one interval to the next.' }; },
  function () { var c = pick([[2, 3, 'uniformly accelerated'], [-1.5, 4, 'uniformly decelerated'], [0, 5, 'uniform'], [-2, 6, 'uniformly decelerated'], [1.2, 0.5, 'uniformly accelerated']]);
    return U.mcq({ q: 'A moving body has a constant acceleration a = ' + c[0] + ' m/s² and, at this moment, V = ' + c[1] + ' m/s. Its motion is…', right: c[2], wrong: ['uniformly accelerated', 'uniformly decelerated', 'uniform', 'not rectilinear'].filter(function (x) { return x !== c[2]; }).slice(0, 3), why: c[0] === 0 ? 'a = 0 → uniform.' : 'a·V = ' + U.r(c[0] * c[1], 2) + (c[0] * c[1] > 0 ? ' > 0 → accelerated.' : ' < 0 → decelerated.') }); }
  ] },
{ id: 'eq', icon: '📈', title: 'Equations Express', sub: 'x(t) · V(t) · graphs · braking',
  take: '<ul><li>Uniform: <span class="f">x = V t + x₀</span> · uniformly varied: <span class="f">x = ½ a t² + V₀ t + x₀</span> and <span class="f">V = a t + V₀</span></li><li>Without time: <span class="f">V² − V₀² = 2 a (x − x₀)</span></li>' +
    '<li>V(t) graph: horizontal line → uniform; straight line rising → accelerated; falling → decelerated. Its slope is a.</li><li>x(t) graph: straight line (uniform) or parabola (uniformly varied).</li></ul>',
  acts: [
  function () { var a = pick([1, 2, 3, 4]), v0 = pick([2, 3, 5]), x0 = pick([0, 1, 2, 5]), t = pick([2, 3, 4]); var x = 0.5 * a * t * t + v0 * t + x0;
    return { type: 'num', q: 'A scooter on the Sidon seafront moves with x = ' + (a / 2) + 't² + ' + v0 + 't' + (x0 ? ' + ' + x0 : '') + ' (SI). Where is it at t = ' + t + ' s?', ans: x, tol: 0.05, unit: 'm', show: x + ' m', why: 'x = ' + (a / 2) + ' × ' + t + '² + ' + v0 + ' × ' + t + (x0 ? ' + ' + x0 : '') + ' = ' + x + ' m.' }; },
  function () { var a = pick([1.5, 2, 2.5, 3]), v0 = pick([2, 4, 5]), v = v0 + a * pick([2, 4, 6]), t = U.r((v - v0) / a, 2);
    return { type: 'num', q: 'A motorbike starts at V₀ = ' + v0 + ' m/s with a = ' + a + ' m/s². When does it reach ' + v + ' m/s?', ans: t, tol: 0.02, unit: 's', show: t + ' s', why: 'V = a t + V₀ → t = (' + v + ' − ' + v0 + ') / ' + a + ' = ' + t + ' s.' }; },
  function () { var v0 = pick([10, 12, 15, 20]), a = pick([-4, -5, -2.5]), d = U.r(-v0 * v0 / (2 * a), 2);
    return { type: 'num', q: 'A bus on the Chekka road brakes from ' + v0 + ' m/s to a stop with a = ' + a + ' m/s². What braking distance does it need?', ans: d, tol: 0.1, unit: 'm', show: d + ' m', why: 'V² − V₀² = 2a(x − x₀): 0 − ' + v0 + '² = 2 × (' + a + ') × d → d = ' + d + ' m.' }; },
  function () { var k = pick([['up', 'uniformly accelerated (V > 0)'], ['down', 'uniformly decelerated (V > 0)'], ['flat', 'uniform']]), o = U.shuffle(['up', 'down', 'flat', 'curve']);
    return { type: 'pics', q: 'Which V(t) graph shows a ' + k[1] + ' motion?', opts: o.map(vtPics), ok: o.indexOf(k[0]), show: 'picture ' + 'ABCD'.charAt(o.indexOf(k[0])), why: 'The slope of V(t) is a: positive and constant → accelerated; negative → decelerated; zero → uniform.' }; },
  function () { var V = pick([8, 10, 12.5, 15]), x0 = pick([0, 20, 50]), X = x0 + V * pick([6, 8, 10]), t = U.r((X - x0) / V, 2);
    return { type: 'num', q: 'A cyclist rides at a constant ' + V + ' m/s on the Batroun coastal road, x = ' + V + 't' + (x0 ? ' + ' + x0 : '') + ' (SI). When does she reach x = ' + X + ' m?', ans: t, tol: 0.02, unit: 's', show: t + ' s', why: X + ' = ' + V + 't' + (x0 ? ' + ' + x0 : '') + ' → t = ' + t + ' s.' }; }
  ] },
{ id: 'forces', icon: '🧲', title: 'Force Finder', sub: 'types · W = mg · reading a vector',
  take: '<ul><li>A force has 4 characteristics: <b>point of application, line of action, direction, magnitude (N)</b>. It is drawn as a vector to scale.</li><li>Contact forces: normal reaction <span class="f">N</span>, tension <span class="f">T</span>, friction <span class="f">f</span>, push. At a distance: weight, magnetic, electric.</li>' +
    '<li>Weight: vertical, downward, at the centre of gravity: <span class="f">W = m g</span>, g = 10 N/kg.</li><li>Reading a vector: magnitude = length (cm) × scale.</li></ul>',
  acts: [
  function () { var it = U.shuffle([['weight of a falling pine cone', 1], ['tension of the rope of a well bucket', 0], ['a magnet pulling a paper clip', 1], ['friction of the road on a tyre', 0], ['normal reaction of a table on a laptop', 0], ['a rubbed ruler attracting paper bits', 1]]).slice(0, 5);
    return { type: 'sort', q: 'Contact force or force at a distance?', items: it, bins: ['contact', 'at a distance'], show: it.map(function (x) { return x[1] ? 'distance' : 'contact'; }).join(', '), why: 'Weight, magnetic and electric forces act without touching; the others need contact.' }; },
  function () { var m = pick([3.5, 12, 45, 0.25, 68]), w = U.r(m * 10, 2); if (Math.random() < 0.5) return { type: 'num', q: 'What is the weight of a ' + m + ' kg sack of Bekaa potatoes?', ans: w, tol: 0.01, unit: 'N', show: w + ' N', why: 'W = m g = ' + m + ' × 10 = ' + w + ' N.' };
    return { type: 'num', q: 'A dynamometer shows the weight of a bag of almonds: ' + w + ' N. What is its mass?', ans: m, tol: 0.01, unit: 'kg', show: m + ' kg', why: 'm = W / g = ' + w + ' / 10 = ' + m + ' kg.' }; },
  function () { var sc = pick([10, 20, 25, 50]), len = pick([2, 2.5, 3, 4, 3.5]), ang = pick([0, 30, 45, 60]), F = U.r(len * sc, 1);
    return { type: 'num', q: 'Read the magnitude of the force F pulling the crate (grid squares of 1 cm).', vis: forceGrid(F, ang, sc), ans: F, tol: sc * 0.15, unit: 'N', show: F + ' N', why: 'The arrow measures ' + len + ' cm → F = ' + len + ' × ' + sc + ' = ' + F + ' N.', hint: 'Count the length of the arrow in cm (use the grid), then multiply by the scale.' }; },
  function () { return U.mcq({ q: 'A fisherman in Tyre pulls his boat with a horizontal rope. Which characteristic tells WHERE the rope acts on the boat?', right: 'the point of application', wrong: ['the line of action', 'the direction', 'the magnitude'], why: 'The point of application is where the force acts; the line of action is the line along the rope.' }); }
  ] },
{ id: 'resultant', icon: '➕', title: 'Resultant Racetrack', sub: 'same line · right angle · projections · equilibrium',
  take: '<ul><li>Same direction: <span class="f">R = F₁ + F₂</span>. Opposite: <span class="f">R = F₁ − F₂</span>, in the direction of the bigger force.</li><li>Perpendicular: <span class="f">R = √(F₁² + F₂²)</span>.</li>' +
    '<li>Projections: <span class="f">Fx = F cos α</span>, <span class="f">Fy = F sin α</span>; <span class="f">Rx = ΣFx</span>, <span class="f">Ry = ΣFy</span>, <span class="f">R = √(Rx² + Ry²)</span>.</li><li>A body at rest (or moving uniformly in a straight line) has <span class="f">R = 0</span>: equilibrium.</li></ul>',
  acts: [
  function () { var a = pick([120, 150, 180]), b = pick([90, 100, 140]), c = pick([60, 80, 110]), R = a + b - c;
    return { type: 'num', q: 'Two students push a broken-down car along a Tripoli street forward with ' + a + ' N and ' + b + ' N; friction acts backward with ' + c + ' N. Resultant?', ans: Math.abs(R), tol: 0.5, unit: 'N', show: Math.abs(R) + ' N ' + (R >= 0 ? 'forward' : 'backward'), why: 'Same line: R = ' + a + ' + ' + b + ' − ' + c + ' = ' + R + ' N, forward.' }; },
  function () { var p = pick([[30, 40], [60, 80], [90, 120], [50, 120], [16, 30]]), R = U.r(Math.sqrt(p[0] * p[0] + p[1] * p[1]), 2);
    return { type: 'num', q: 'Two tugboats pull a ship at Beirut port with ' + p[0] + ' kN and ' + p[1] + ' kN at a right angle. Magnitude of the resultant?', ans: R, tol: 0.1, unit: 'kN', show: R + ' kN', why: 'R = √(' + p[0] + '² + ' + p[1] + '²) = ' + R + ' kN.' }; },
  function () { var F = pick([40, 60, 80, 120]), a = pick([30, 45, 60]), fx = U.r(F * Math.cos(a * Math.PI / 180), 1), fy = U.r(F * Math.sin(a * Math.PI / 180), 1), m = Math.random() < 0.5;
    return { type: 'num', q: 'A cable pulls a cable car at Harissa with F = ' + F + ' N at ' + a + '° above the horizontal. Calculate ' + (m ? 'its horizontal projection Fx' : 'its vertical projection Fy') + '.', vis: cable(a), ans: m ? fx : fy, tol: 0.15, unit: 'N', show: (m ? fx : fy) + ' N', why: (m ? 'Fx = F cos α = ' + F + ' × cos' + a + '° = ' + fx : 'Fy = F sin α = ' + F + ' × sin' + a + '° = ' + fy) + ' N.' }; },
  function () { var m = pick([2, 5, 8, 12]), W = m * 10, T1 = pick([0.3, 0.4, 0.6]) * W, need = U.r(W - T1, 1);
    return { type: 'num', q: 'A ' + m + ' kg flower basket hangs at rest from two vertical ropes. One rope pulls up with ' + U.r(T1, 1) + ' N. What force does the other rope exert?', ans: need, tol: 0.1, unit: 'N', show: need + ' N', why: 'At rest: R = 0 → T₁ + T₂ = W = ' + W + ' N → T₂ = ' + need + ' N.' }; },
  function () { var F = pick([40, 50, 60]), target = pick([[F, 120], [Math.round(F * Math.SQRT2), 90], [0, 180]]);
    return { type: 'slider', q: 'Two ropes pull a sled with ' + F + ' N each. Change the angle between them until the resultant is ' + target[0] + ' N.', vis: twoForces(F, F, 60), min: 0, max: 180, step: 5, start: 60,
      label: function (v) { return 'angle = ' + v + '° → R = ' + U.r(2 * F * Math.cos(v * Math.PI / 360), 1) + ' N'; }, draw: function (v) { return twoForces(F, F, v); }, check: function (v) { return v === target[1]; },
      show: target[1] + '°', why: target[1] === 120 ? 'At 120°, two equal forces give a resultant equal to each of them.' : target[1] === 90 ? 'At 90°: R = √(F² + F²) = F√2.' : 'At 180° the forces are opposite: R = 0 (equilibrium).', hint: 'Watch R above the slider; the bigger the angle, the smaller R.' }; }
  ] }
];

REV.start({ id: 'g10', grade: 'Grade 10 (ECA · ECB)', title: 'Motion & Forces Garage 🏁', kicker: 'Physics · Grade 10 · Winter revision 2026', tagline: 'Dot prints, time equations, forces and the resultant: 4 stations + 1 boss.',
  color: '#d35400', color2: '#a04000', soft: '#fdeee3', classes: ['ECA', 'ECB'], stations: stations, boss: { n: 6 } });
})();
