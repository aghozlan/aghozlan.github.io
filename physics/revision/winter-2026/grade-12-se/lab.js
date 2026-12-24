/* Grade 12 SE (ECA, ECB) · Winter revision: Energy Quest (work and mechanical energy, forms of energy, sources of energy and pollution) */
(function () {
var U = REV.U, ri = U.ri, pick = U.pick, f = U.fmt, T = U.t, L = U.line, Rc = U.rect, C = U.circ, A = U.arrow;

function energyGraph(map) { // free fall: GPE falls, KE rises, ME constant. map = colours/labels order
  var x0 = 60, y0 = 230, w = 290, h = 180, b = '';
  for (var i = 0; i <= 10; i++) { b += L(x0 + i * w / 10, y0, x0 + i * w / 10, y0 - h, '#eef2f7', 1); b += L(x0, y0 - i * h / 10, x0 + w, y0 - i * h / 10, '#eef2f7', 1); }
  b += A(x0, y0, x0 + w + 18, y0, '#16213a', 2) + A(x0, y0, x0, y0 - h - 18, '#16213a', 2) + T(x0 + w + 4, y0 + 24, 'distance fallen', { size: 14, anchor: 'end' }) + T(x0 - 6, y0 - h - 22, 'E (J)', { size: 14, anchor: 'start' });
  var lines = { ME: [x0, y0 - h * 0.85, x0 + w, y0 - h * 0.85], GPE: [x0, y0 - h * 0.85, x0 + w, y0], KE: [x0, y0, x0 + w, y0 - h * 0.85] };
  map.forEach(function (m) { var l = lines[m[0]]; b += L(l[0], l[1], l[2], l[3], m[1], 5); var lx = m[0] === 'ME' ? x0 + w * 0.5 : m[0] === 'GPE' ? x0 + w * 0.25 : x0 + w * 0.75, ly = m[0] === 'ME' ? y0 - h * 0.85 - 10 : m[0] === 'GPE' ? y0 - h * 0.85 * 0.75 - 12 : y0 - h * 0.85 * 0.75 - 12;
    b += C(lx, ly - 6, 15, '#fff', m[1], 3) + T(lx, ly, m[2], { size: 17, fill: m[1], weight: 900 }); });
  return U.svg(380, 260, b);
}
function paths(h) { // stairs and ramp to the same height
  var b = Rc(0, 210, 380, 30, '#cfd6de') + '<polygon points="30,210 170,210 170,70" fill="#e9d8bd" stroke="#7a5a2a" stroke-width="2"/>';
  for (var i = 0; i < 6; i++) b += Rc(210 + i * 22, 210 - (i + 1) * 23.3, 150 - i * 22, 23.3, '#d9e2ee', '#59616b', 0);
  b += C(30, 200, 9, '#d6453d') + C(205, 200, 9, '#2f6fd1') + T(95, 240, 'ramp (path 1)', { size: 15 }) + T(290, 240, 'stairs (path 2)', { size: 15 }) + L(176, 70, 376, 70, '#7a8597', 1.5, 'stroke-dasharray="6 5"') + T(372, 62, 'h = ' + h + ' m', { size: 16, anchor: 'end' });
  return U.svg(380, 250, b);
}
function slope(h, d, m) { return U.svg(380, 230, '<polygon points="20,200 360,200 20,50" fill="#cfe3c4" stroke="#4b7a3a" stroke-width="2"/>' + '<g transform="rotate(23.8 70 72)">' + Rc(52, 50, 44, 24, '#e74c3c', '#16213a', 5) + '</g>' +
  T(190, 222, 'd = ' + d + ' m along the slope', { size: 15 }) + L(10, 50, 10, 200, '#16213a', 2) + T(14, 130, 'h = ' + h + ' m', { size: 15, anchor: 'start' }) + C(28, 46, 6, '#16213a') + T(36, 40, 'A', { size: 16, anchor: 'start' }) + T(356, 192, 'B', { size: 16, anchor: 'end' }) + T(300, 70, m + ' kg sled', { size: 15 })); }

var stations = [
{ id: 'work', icon: '⚒️', title: 'Work Workshop', sub: 'W = F × d · work of the weight · motive or resistive',
  take: '<ul><li>A force does work only if its point of application moves and it acts (totally or partly) along the motion.</li><li>Same direction as the motion: <span class="f">W = F × d</span> (J = N × m).</li>' +
    '<li>Work of the weight: <span class="f">W = m g h</span>: positive (motive) going <b>down</b>, negative (resistive) going <b>up</b>. It depends only on the change of height, not on the path.</li>' +
    '<li>Motive work: force helps the motion (W &gt; 0). Resistive work: force opposes it (W &lt; 0), e.g. friction. A force perpendicular to the motion does no work.</li></ul>',
  acts: [
  function () { var F = pick([150, 220, 300, 480]), d = pick([12, 25, 40, 8]); return { type: 'num', q: 'A porter in the Saida souk pushes a cart with a horizontal force of ' + F + ' N over ' + d + ' m, in the direction of motion. Calculate the work of this force.', ans: F * d, tol: 1, unit: 'J', show: (F * d) + ' J', why: 'W = F × d = ' + F + ' × ' + d + ' = ' + (F * d) + ' J (motive).' }; },
  function () { var m = pick([5, 8, 12, 20]), h = pick([6, 10, 15, 25]), up = Math.random() < 0.5, W = (up ? -1 : 1) * m * 10 * h;
    return { type: 'num', q: (up ? 'A ' + m + ' kg bucket of water is pulled UP ' + h + ' m from a well in a Chouf village.' : 'A ' + m + ' kg box of apples falls DOWN ' + h + ' m from a truck ramp to a valley road.') + ' Calculate the work done by its weight (with its sign). g = 10 N/kg', ans: W, tol: 1, unit: 'J', show: W + ' J', why: (up ? 'Going up, the weight is resistive: W = − m g h = −' : 'Going down, the weight is motive: W = m g h = ') + m + ' × 10 × ' + h + ' = ' + W + ' J.', hint: 'Up → negative (resistive), down → positive (motive).' }; },
  function () { var it = U.shuffle([['the weight of a falling pine cone', 0], ['friction on a sliding box', 1], ['the normal reaction on a car moving on a flat road', 2], ['the weight of a hiker climbing Qornet es-Sawda', 1], ['the pull of a tow truck on a broken car', 0], ['a man pushing a wall that does not move', 2]]).slice(0, 5);
    return { type: 'sort', q: 'Is the work motive, resistive or zero?', items: it, bins: ['motive', 'resistive', 'zero'], show: it.map(function (x) { return ['motive', 'resistive', 'zero'][x[1]]; }).join(', '), why: 'Motive: helps the motion · resistive: opposes it · zero: no displacement, or force perpendicular to the motion.' }; },
  function () { var h = pick([3, 4, 5]); return U.mcq({ q: 'Maya (50 kg) reaches the same height h = ' + h + ' m once by the ramp and once by the stairs. Compare the work of her weight.', vis: paths(h), right: 'The same: −' + (50 * 10 * h) + ' J on both paths', wrong: ['Bigger on the ramp: the path is longer', 'Bigger on the stairs: they are steeper', 'Zero on the ramp, because it is smooth'], why: 'The work of the weight depends only on the change in height: W = −mgh = −50 × 10 × ' + h + ' = −' + (500 * h) + ' J.' }); }
  ] },
{ id: 'me', icon: '🎢', title: 'Energy Coaster', sub: 'KE · GPE · ME · conservation · friction',
  take: '<ul><li><span class="f">KE = ½ m v²</span> (v in m/s; 36 km/h = 10 m/s) · <span class="f">GPE = m g h</span>, h measured from the <b>reference level</b> (negative below it).</li><li><span class="f">ME = KE + GPE</span>.</li>' +
    '<li>No friction (air resistance neglected): ME is <b>conserved</b>: <span class="f">ME_A = ME_B</span>. Free fall from rest: <span class="f">v = √(2 g h)</span>.</li><li>With friction, ME decreases: <span class="f">ΔME = ME_B − ME_A = − f × d</span>; the lost energy becomes <b>thermal energy</b>.</li>' +
    '<li>Graph of a free fall: GPE decreases, KE increases, ME stays horizontal.</li></ul>',
  acts: [
  function () { var m = pick([60, 70, 80, 90]), kmh = pick([18, 36, 54, 72]), v = kmh / 3.6, KE = U.r(0.5 * m * v * v, 1);
    return { type: 'num', q: 'A cyclist and his bike (' + m + ' kg) ride at ' + kmh + ' km/h on the Batroun road. Calculate their kinetic energy.', ans: KE, tol: Math.max(1, KE * 0.01), unit: 'J', show: KE + ' J', why: kmh + ' km/h = ' + U.r(v, 2) + ' m/s; KE = ½ × ' + m + ' × ' + U.r(v, 2) + '² = ' + KE + ' J.', hint: 'Convert km/h to m/s first: divide by 3.6.' }; },
  function () { var m = pick([2, 4, 5, 10]), h = pick([3, 6, 8, 12]), below = Math.random() < 0.4, G = (below ? -1 : 1) * m * 10 * h;
    return { type: 'num', q: 'Take the street as the reference level. A ' + m + ' kg pot of flowers is ' + (below ? h + ' m BELOW the street, in a basement' : 'on a balcony ' + h + ' m ABOVE the street') + '. Calculate its GPE.', ans: G, tol: 0.5, unit: 'J', show: G + ' J', why: 'GPE = m g h = ' + m + ' × 10 × ' + (below ? '(−' + h + ')' : h) + ' = ' + G + ' J' + (below ? ': negative below the reference level.' : '.') }; },
  function () { var h = pick([5, 20, 45, 80, 3.2]), v = U.r(Math.sqrt(20 * h), 2);
    return { type: 'num', q: 'A ripe pomegranate falls from rest from a branch ' + h + ' m high (air resistance neglected). With what speed does it reach the ground?', ans: v, tol: 0.05, unit: 'm/s', show: v + ' m/s', why: 'ME conserved: m g h = ½ m v² → v = √(2 g h) = √(2 × 10 × ' + h + ') = ' + v + ' m/s.' }; },
  function () { var m = pick([20, 30, 40]), h = pick([5, 8, 10]), d = pick([20, 25, 40]), vB = pick([6, 8, 9]), MEA = m * 10 * h, MEB = U.r(0.5 * m * vB * vB, 1), loss = U.r(MEA - MEB, 1);
    if (loss <= 0) { vB = 4; MEB = 0.5 * m * 16; loss = MEA - MEB; }
    var fr = U.r(loss / d, 2);
    return { type: 'num', q: 'A ' + m + ' kg sled starts from rest at A, ' + h + ' m high, and slides down ' + d + ' m to B (reference at B), where its speed is ' + vB + ' m/s. Find the friction force f (constant).', vis: slope(h, d, m), ans: fr, tol: Math.max(0.05, fr * 0.01), unit: 'N', show: fr + ' N',
      why: 'ME_A = m g h = ' + MEA + ' J; ME_B = ½ m v² = ' + MEB + ' J; ΔME = ' + U.r(MEB - MEA, 1) + ' J = − f × d → f = ' + loss + ' / ' + d + ' = ' + fr + ' N.', hint: 'ME_A − ME_B is the energy turned into heat, and it equals f × d.' }; },
  function () { var cols = U.shuffle(['#d6453d', '#2f6fd1', '#1e9e6a']), labs = U.shuffle(['a', 'b', 'c']), kinds = ['ME', 'GPE', 'KE'], map = kinds.map(function (k, i) { return [k, cols[i], labs[i]]; });
    var it = U.shuffle(map.map(function (m) { return ['curve (' + m[2] + ')', ['KE', 'GPE', 'ME'].indexOf(m[0])]; }));
    return { type: 'sort', q: 'A stone falls freely (air resistance neglected). Which energy does each curve show?', vis: energyGraph(map), items: it, bins: ['KE', 'GPE', 'ME'], show: map.map(function (m) { return '(' + m[2] + ') ' + m[0]; }).join(' · '), why: 'Going down, GPE decreases, KE increases by the same amount, and ME = KE + GPE stays constant (horizontal line).' }; }
  ] },
{ id: 'forms', icon: '🔥', title: 'Forms of Energy Lab', sub: 'thermal · chemical · electrical · E = mc²',
  take: '<ul><li>Thermal energy: gaining it raises the temperature or changes the state. <span class="f">T(K) = t(°C) + 273</span>.</li><li>Chemical energy: <b>exothermic</b> reactions release heat (combustion, respiration, rusting = slow oxidation); <b>endothermic</b> ones absorb it.</li>' +
    '<li>Electrical energy: <span class="f">W = V × Q</span> (J = V × C).</li><li>Mass–energy equivalence: <span class="f">E = m c²</span>, c = 3 × 10⁸ m/s, m in kg.</li><li>Energy is never created or destroyed: it is transformed, and part of it is always dissipated as heat.</li></ul>',
  acts: [
  function () { if (Math.random() < 0.5) { var t = pick([37, 100, -18, 25, 0, -40]); return { type: 'num', q: 'Convert ' + t + ' °C to kelvin.', ans: t + 273, tol: 0, unit: 'K', show: (t + 273) + ' K', why: 'T = t + 273 = ' + t + ' + 273 = ' + (t + 273) + ' K.' }; }
    var K = pick([300, 250, 373, 77, 310]); return { type: 'num', q: 'A thermometer in a lab shows ' + K + ' K. What is this temperature in °C?', ans: K - 273, tol: 0, unit: '°C', show: (K - 273) + ' °C', why: 't = T − 273 = ' + (K - 273) + ' °C.' }; },
  function () { var V = pick([3.7, 12, 9, 1.5]), Q = pick([1200, 3600, 18000, 500]), W = U.r(V * Q, 1);
    return { type: 'num', q: 'A ' + V + ' V battery moves a charge of ' + Q + ' C through a circuit. How much electrical energy does it give?', ans: W, tol: Math.max(1, W * 0.005), unit: 'J', show: W + ' J', why: 'W = V × Q = ' + V + ' × ' + Q + ' = ' + W + ' J.' }; },
  function () { var m = pick([1, 2, 0.5, 4, 3]); return { type: 'num', q: 'What energy is equivalent to a mass of ' + m + ' g? Give the number in front of 10¹³ J.', ans: U.r(9 * m, 2), tol: 0.05, unit: '× 10¹³ J', show: U.r(9 * m, 2) + ' × 10¹³ J', why: 'E = m c² = ' + (m / 1000) + ' kg × (3 × 10⁸)² = ' + U.r(9 * m, 2) + ' × 10¹³ J.', hint: 'Convert g to kg (÷ 1000), and (3 × 10⁸)² = 9 × 10¹⁶.' }; },
  function () { var it = U.shuffle([['burning gas in a kitchen stove', 0], ['photosynthesis in a vine leaf', 1], ['an iron gate slowly rusting', 0], ['breathing (cell respiration)', 0], ['heating limestone in a kiln to make lime', 1], ['cooking an egg', 1]]).slice(0, 5);
    return { type: 'sort', q: 'Exothermic or endothermic?', items: it, bins: ['exothermic', 'endothermic'], show: it.map(function (x) { return x[1] ? 'endo' : 'exo'; }).join(', '), why: 'Combustion, rusting and respiration release heat; photosynthesis, decomposition by heat and cooking absorb it.' }; },
  function () { var c = pick([['the Qaraoun dam power station', 'mechanical energy of water → electrical energy', ['chemical energy → electrical energy', 'thermal energy → chemical energy', 'nuclear energy → electrical energy']], ['a solar panel on a roof in Zahle', 'radiant (light) energy → electrical energy', ['thermal energy → chemical energy', 'electrical energy → radiant energy', 'mechanical energy → electrical energy']], ['a car engine', 'chemical energy → thermal → mechanical energy', ['electrical energy → chemical energy', 'radiant energy → mechanical energy', 'nuclear energy → thermal energy']], ['a phone charging', 'electrical energy → chemical energy', ['chemical energy → electrical energy', 'thermal energy → electrical energy', 'radiant energy → chemical energy']]]);
    return U.mcq({ q: 'What is the main energy transformation in ' + c[0] + '?', right: c[1], wrong: c[2], why: 'Part of the energy is always dissipated as heat, but the useful transformation is: ' + c[1] + '.' }); }
  ] },
{ id: 'sources', icon: '🌍', title: 'Green Lebanon', sub: 'renewable or not · pollution · solutions',
  take: '<ul><li><b>Renewable</b> sources are replenished by nature: solar, wind, hydraulic (rivers, dams), biomass, geothermal.</li><li><b>Non-renewable</b> sources are limited and run out: petroleum, natural gas, coal, uranium.</li>' +
    '<li>Biodegradable materials are broken down by living organisms (food, paper, wood); non-biodegradable ones stay for centuries (plastic, glass, metals).</li>' +
    '<li>Pollution of air (smoke of generators and cars), water (sewage, oil spills) and soil (pesticides, landfills) harms health and the environment.</li><li>Solutions: renewable energy, sorting and recycling, treating wastewater, less fuel and fewer pesticides.</li></ul>',
  acts: [
  function () { var it = U.shuffle([['solar energy', 0], ['wind', 0], ['coal', 1], ['natural gas', 1], ['the Litani river (hydraulic)', 0], ['uranium', 1], ['olive-pit biomass', 0], ['petroleum', 1]]).slice(0, 6);
    return { type: 'sort', q: 'Renewable or non-renewable source of energy?', items: it, bins: ['renewable', 'non-renewable'], show: it.map(function (x) { return x[1] ? 'non-renewable' : 'renewable'; }).join(', '), why: 'Fossil fuels and uranium are limited; sun, wind, water and biomass are renewed by nature.' }; },
  function () { var it = U.shuffle([['orange peels', 0], ['a plastic water bottle', 1], ['a newspaper', 0], ['a glass jar', 1], ['an aluminium can', 1], ['food leftovers', 0], ['a plastic bag', 1], ['dry leaves', 0]]).slice(0, 6);
    return { type: 'sort', q: 'Biodegradable or non-biodegradable?', items: it, bins: ['biodegradable', 'non-biodegradable'], show: it.map(function (x) { return x[1] ? 'non' : 'bio'; }).join(', '), why: 'Natural materials are broken down by microorganisms; plastic, glass and metals are not.' }; },
  function () { var it = U.shuffle([['smoke from neighbourhood diesel generators', 0], ['sewage pipes ending in the sea', 1], ['pesticides sprayed on fields', 2], ['burning garbage in the open', 0], ['an oil spill on the coast', 1], ['liquid leaking from a landfill', 2]]).slice(0, 5);
    return { type: 'sort', q: 'Which part of the environment does each activity mainly pollute?', items: it, bins: ['air', 'water', 'soil'], show: it.map(function (x) { return ['air', 'water', 'soil'][x[1]]; }).join(', '), why: 'Smoke → air; sewage and oil → water; pesticides and landfills → soil (and later groundwater).' }; },
  function () { return U.mcq({ q: 'Which measure best reduces the air pollution caused by diesel generators in a Lebanese town?', right: 'Solar panels with batteries on the roofs', wrong: ['Taller chimneys for the generators', 'Running the generators only at night', 'Painting the generators white'], why: 'Solar panels replace the fuel that is burned, so the smoke (CO₂, particles) is not produced at all.' }); },
  function () { return U.mcq({ q: 'Why is petroleum called a non-renewable source?', right: 'It took millions of years to form, so we use it much faster than nature makes it', wrong: ['It pollutes the air', 'It cannot produce electricity', 'It is found only under the sea'], why: 'Non-renewable = its reserves are limited and are not replenished on a human time scale.' }); }
  ] }
];

// 3D missions at two key moments
stations[1].acts.splice(4, 0, SIM12.coaster);
stations[3].acts.splice(3, 0, SIM12.powerTown);

REV.start({ id: 'g12se', grade: 'Grade 12 SE (ECA · ECB)', title: 'Energy Quest 🌍', kicker: 'Physics · Grade 12 SE · Winter revision 2026', tagline: 'Work and mechanical energy, forms of energy, sources of energy and pollution: 4 stations + 1 boss.',
  color: '#7d3c98', color2: '#5b2a70', soft: '#f3e9f7', classes: ['ECA', 'ECB'], stations: stations, boss: { n: 6 } });
})();
