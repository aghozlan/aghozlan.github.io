/* Grade 7 · Winter revision: Matter Explorers (volume, free surface, mass and density, the gaseous state) */
(function () {
var U = REV.U, ri = U.ri, pick = U.pick, f = U.fmt, T = U.t, L = U.line, Rc = U.rect, C = U.circ;
var WATER = '#7cc4f0', WATER2 = '#4aa3df', GLASS = '#eef6fb';
var DEFS = '<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#e8f2f8"/><stop offset=".8" stop-color="#f6fbfe"/><stop offset="1" stop-color="#d9e8f2"/></linearGradient>' +
  '<linearGradient id="wt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fd6f7"/><stop offset="1" stop-color="#3f97d6"/></linearGradient>' +
  '<linearGradient id="met" x1="0" x2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".5" stop-color="#e9eef2"/><stop offset="1" stop-color="#8b949e"/></linearGradient>' +
  '<linearGradient id="wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#a86b36"/></linearGradient>';

/* ---- a zoomed graduated cylinder: shows ~3 major graduations around the level ---- */
function zoomCyl(vol, major, minor, unit) {
  var lo = Math.floor(vol / major) * major - major, hi = lo + 3 * major, H = 300, top = 30, k = H / (hi - lo), x0 = 90, w = 150;
  function Y(v) { return top + H - (v - lo) * k; }
  var b = '<clipPath id="cz"><circle cx="165" cy="180" r="160"/></clipPath><g clip-path="url(#cz)">' + Rc(0, 0, 340, 360, '#f4f8fb');
  b += Rc(x0, 0, w, 360, 'url(#gl)', '#9fb3c4', 0);
  var ly = Y(vol); b += '<path d="M' + x0 + ',' + (ly - 9) + ' Q' + (x0 + w / 2) + ',' + (ly + 9) + ' ' + (x0 + w) + ',' + (ly - 9) + ' L' + (x0 + w) + ',360 L' + x0 + ',360 Z" fill="url(#wt)" opacity=".85"/>';
  b += '<path d="M' + x0 + ',' + (ly - 9) + ' Q' + (x0 + w / 2) + ',' + (ly + 9) + ' ' + (x0 + w) + ',' + (ly - 9) + '" fill="none" stroke="#1f6aa5" stroke-width="2"/>';
  for (var v = lo; v <= hi + 1e-9; v += minor) { var y = Y(v), isMaj = Math.abs(v / major - Math.round(v / major)) < 1e-6;
    b += L(x0 + 4, y, x0 + (isMaj ? 62 : 32), y, '#22313f', isMaj ? 2.6 : 1.6); if (isMaj) b += T(x0 + 70, y + 7, f(v, 1), { size: 20, anchor: 'start', weight: 800 }); }
  b += '</g><circle cx="165" cy="180" r="160" fill="none" stroke="#5b6b7a" stroke-width="8"/>' + T(165, 350, unit || 'mL', { size: 17, fill: '#5b6b7a' });
  return U.svg(340, 360, b, DEFS);
}
function eyes(ok) {
  var b = Rc(40, 30, 140, 250, 'url(#gl)', '#9fb3c4', 6) + '<path d="M40,150 Q110,170 180,150 L180,280 L40,280 Z" fill="url(#wt)" opacity=".85"/>';
  for (var i = 0; i < 9; i++) b += L(42, 60 + i * 24, 70 + (i % 2 ? 0 : 18), 60 + i * 24, '#22313f', 1.6);
  var pos = [[100, '#d6453d'], [160, '#0e7c6b'], [215, '#2f6fd1']], lab = ['A', 'B', 'C'];
  for (var k = 0; k < 3; k++) { var y = pos[k][0]; b += '<ellipse cx="300" cy="' + y + '" rx="26" ry="15" fill="#fff" stroke="#16213a" stroke-width="2.5"/>' + C(290, y, 8, '#3b2a1a') + L(262, y, 190, 160, pos[k][1], 2.5, 'stroke-dasharray="7 6"') + T(345, y + 7, lab[k], { size: 22, fill: pos[k][1], weight: 900 }); }
  return U.svg(380, 300, b, DEFS);
}
function solidPic(kind, d) {
  var b = '';
  if (kind === 'box') { b = '<polygon points="60,90 220,90 270,50 110,50" fill="#f6c98c" stroke="#7a4b20" stroke-width="2.5"/><polygon points="220,90 270,50 270,160 220,200" fill="#e0a865" stroke="#7a4b20" stroke-width="2.5"/>' +
      Rc(60, 90, 160, 110, '#f3b86f', '#7a4b20') + T(140, 152, 'SWEETS', { size: 20, fill: '#7a4b20', weight: 900 }) + T(140, 225, 'L = ' + d[0] + ' cm', { size: 18 }) + T(290, 115, 'h = ' + d[2] + ' cm', { size: 18, anchor: 'start' }) + T(255, 38, 'w = ' + d[1] + ' cm', { size: 18 }); }
  if (kind === 'can') { b = '<ellipse cx="160" cy="210" rx="70" ry="18" fill="#b0b7bf" stroke="#16213a" stroke-width="2"/>' + Rc(90, 60, 140, 150, 'url(#met)', 'none') + L(90, 60, 90, 210, '#16213a', 2) + L(230, 60, 230, 210, '#16213a', 2) +
      '<ellipse cx="160" cy="60" rx="70" ry="18" fill="#d5dbe0" stroke="#16213a" stroke-width="2"/>' + Rc(90, 100, 140, 70, '#e8c547', 'none') + T(160, 143, 'CHICKPEAS', { size: 18, fill: '#6b4e00', weight: 900 }) +
      L(160, 60, 230, 60, '#d6453d', 3) + T(195, 52, 'r = ' + d[0] + ' cm', { size: 17, fill: '#d6453d' }) + T(240, 140, 'h = ' + d[1] + ' cm', { size: 18, anchor: 'start' }); }
  if (kind === 'cube') { b = '<polygon points="90,90 190,90 230,55 130,55" fill="#fafafa" stroke="#16213a" stroke-width="2.5"/><polygon points="190,90 230,55 230,155 190,190" fill="#e4e4e4" stroke="#16213a" stroke-width="2.5"/>' + Rc(90, 90, 100, 100, '#fff', '#16213a') + T(140, 215, 'a = ' + d[0] + ' cm', { size: 18 }); }
  if (kind === 'ball') { b = '<radialGradient id="bl" cx=".35" cy=".35"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#2f6fd1"/></radialGradient>' + C(160, 125, 80, 'url(#bl)', '#16213a') + L(160, 125, 240, 125, '#d6453d', 3) + T(200, 118, 'r = ' + d[0] + ' cm', { size: 17, fill: '#d6453d' }); }
  return U.svg(340, 240, b, DEFS);
}
function bottle(mode) { // free-surface pictures: tilted bottle with water at rest
  var b = '<g transform="rotate(-28 120 130)">' + Rc(70, 40, 100, 170, 'url(#gl)', '#7f95a8', 18) + Rc(100, 18, 40, 26, '#c9d8e4', '#7f95a8', 5) + '</g>';
  var surf;
  if (mode === 0) surf = 'M30,150 L215,150'; // horizontal (correct)
  if (mode === 1) surf = 'M40,190 L190,110';  // parallel to the bottom
  if (mode === 2) surf = 'M40,110 L200,175';  // tilted the other way
  if (mode === 3) surf = 'M40,150 Q120,115 205,150'; // curved
  b += '<clipPath id="bc' + mode + '"><rect x="70" y="40" width="100" height="170" rx="18" transform="rotate(-28 120 130)"/></clipPath>';
  b += '<g clip-path="url(#bc' + mode + ')"><path d="' + surf + ' L260,260 L-20,260 Z" fill="url(#wt)" opacity=".85"/></g><path d="' + surf + '" stroke="#1f6aa5" stroke-width="3" fill="none" clip-path="url(#bc' + mode + ')"/>' + L(10, 248, 240, 248, '#8b7355', 5);
  return U.svg(250, 260, b, DEFS);
}
function vessels(mode) { // communicating vessels: 3 branches joined at the bottom
  var lv = [[110, 110, 110], [70, 110, 140], [140, 110, 80], [90, 120, 150]][mode];
  var br = [[30, 34], [110, 80], [235, 20]], b = '';
  b += '<path d="M30,200 L300,200 L300,230 L30,230 Z" fill="url(#wt)" opacity=".85" stroke="#7f95a8" stroke-width="3"/>';
  for (var i = 0; i < 3; i++) { var x = br[i][0], w = br[i][1];
    b += Rc(x, 40, w, 162, 'url(#gl)', '#7f95a8', 0) + '<rect x="' + (x + 2) + '" y="' + lv[i] + '" width="' + (w - 4) + '" height="' + (202 - lv[i]) + '" fill="url(#wt)" opacity=".85"/>' + L(x, lv[i], x + w, lv[i], '#1f6aa5', 2.5); }
  b += L(20, 230, 310, 230, '#8b7355', 5);
  return U.svg(320, 240, b, DEFS);
}
function balance(masses, obj) {
  var b = L(170, 60, 170, 200, '#6b7686', 7) + Rc(110, 200, 120, 16, '#59616b', 'none', 4) + '<polygon points="160,52 180,52 170,64" fill="#59616b"/>' + Rc(40, 58, 260, 8, 'url(#met)', '#59616b', 3) +
    L(70, 66, 50, 130, '#8b949e', 2) + L(70, 66, 90, 130, '#8b949e', 2) + L(270, 66, 250, 130, '#8b949e', 2) + L(270, 66, 290, 130, '#8b949e', 2) +
    '<path d="M35,130 Q70,148 105,130 Z" fill="url(#met)" stroke="#59616b" stroke-width="2"/><path d="M235,130 Q270,148 305,130 Z" fill="url(#met)" stroke="#59616b" stroke-width="2"/>' + L(170, 50, 170, 30, '#d6453d', 3);
  b += obj;
  var x = 238; masses.forEach(function (m, i) { var h = m >= 100 ? 34 : m >= 20 ? 28 : m >= 5 ? 22 : 16, w = h * 0.75, xx = x + (i % 3) * 22 - (i >= 3 ? 0 : 0), yy = 128 - h - Math.floor(i / 3) * (h + 2);
    b += Rc(xx, yy, w, h, '#c9a24a', '#7a5a14', 3) + Rc(xx + w * 0.3, yy - 5, w * 0.4, 6, '#c9a24a', '#7a5a14', 2) + T(xx + w / 2, yy + h - 5, m, { size: 12, fill: '#3b2a00', weight: 900 }); });
  return U.svg(340, 230, b, DEFS);
}
function ballScale(g) { return U.svg(320, 200, '<radialGradient id="ballg" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d9822b"/></radialGradient>' +
  C(160, 82, 56, 'url(#ballg)', '#7a4b20') + '<path d="M110,70 Q160,100 210,70 M160,26 L160,138" stroke="#7a4b20" stroke-width="2" fill="none"/>' + Rc(70, 140, 180, 18, '#d5dbe0', '#59616b', 4) + Rc(60, 158, 200, 34, '#2b3440', 'none', 8) + Rc(110, 164, 100, 22, '#b9f5c9', 'none', 3) + T(160, 182, g + ' g', { size: 18, weight: 900 }), DEFS); }
function pump(push) { var x = 60 + push * 1.6; return U.svg(380, 150, Rc(40, 50, 260, 50, 'url(#gl)', '#5b6b7a', 10) + Rc(42, 52, x - 42, 46, '#dfe7ee', 'none', 6) + Rc(x, 46, 10, 58, '#59616b', 'none', 3) + L(x, 75, 10, 75, '#59616b', 6) + Rc(0, 55, 16, 40, '#d6453d', 'none', 5) +
  '<rect x="' + (x + 10) + '" y="52" width="' + (298 - x - 10) + '" height="46" fill="#cfe8fb" opacity=".6"/>' + Rc(300, 66, 24, 18, '#59616b', 'none', 4) + C(334, 75, 13, '#f5c6a5', '#7a4b20') + T(334, 120, 'finger', { size: 15, fill: '#7a4b20' }), DEFS); }

/* ------------------------------------------------------------------ stations */
var stations = [
{ id: 'volume', icon: '🧪', title: 'Volume Valley', sub: 'units · graduated cylinder · solids',
  take: '<div class="vis">' + zoomCyl(37, 10, 1) + '</div><ul><li>Volume = the space a body occupies. SI unit: <span class="f">m³</span></li><li><span class="f">1 L = 1 dm³ = 1000 mL</span> · <span class="f">1 mL = 1 cm³</span> · <span class="f">1 m³ = 1000 L</span></li>' +
    '<li>Cylinder: find the value of one small division, put your eye at the level of the <b>bottom of the meniscus</b>.</li><li>Irregular solid: <span class="f">V = V₂ − V₁</span> (it must sink completely).</li>' +
    '<li>Box: <span class="f">L × w × h</span> · cube: <span class="f">a³</span> · cylinder: <span class="f">π r² h</span> · sphere: <span class="f">⁴⁄₃ π r³</span> (π ≈ 3.14)</li></ul>',
  acts: [
  function () { var c = pick([['A bottle of jallab holds', 'L', 'mL', pick([1.25, 0.75, 1.5, 2.25]), 1000], ['A glass of ayran holds', 'mL', 'L', pick([250, 330, 180, 450]), 0.001], ['A cooking pot holds', 'dm³', 'cm³', pick([3.5, 4.2, 2.8]), 1000], ['A rooftop pool holds', 'm³', 'L', pick([2.4, 6.5, 12]), 1000], ['A perfume flask holds', 'cm³', 'mL', pick([45, 75, 120]), 1]]);
    var a = U.r(c[3] * c[4], 4); return { type: 'num', q: c[0] + ' ' + c[3] + ' ' + c[1] + '. Convert it to ' + c[2] + '.', ans: a, tol: Math.abs(a) * 0.001, unit: c[2], show: a + ' ' + c[2], why: c[3] + ' ' + c[1] + ' × ' + c[4] + ' = ' + a + ' ' + c[2] + '.', hint: 'Use the conversions in the takeaway: 1 L = 1000 mL, 1 dm³ = 1000 cm³, 1 m³ = 1000 L.' }; },
  function () { var s = pick([[10, 1], [10, 2], [5, 0.5], [50, 5], [20, 2]]), n = ri(3, 3 * s[0] / s[1] * 3), v = U.r(Math.floor(ri(2, 8) * s[0] / 1) + ri(1, s[0] / s[1] - 1) * s[1], 2);
    return { type: 'num', q: 'Read the volume of the liquid in this zoomed cylinder.', ctx: 'Count the small divisions between two numbers first.', vis: zoomCyl(v, s[0], s[1]), ans: v, tol: 0.001, unit: 'mL', show: v + ' mL', why: 'One small division = ' + s[0] + ' ÷ ' + (s[0] / s[1]) + ' = ' + s[1] + ' mL; read at the bottom of the meniscus: ' + v + ' mL.', hint: 'One small division = (difference between two numbers) ÷ (number of divisions between them).' }; },
  function () { return U.mcq({ q: 'Three students read the same cylinder. Which eye reads it correctly?', vis: eyes(), right: 'Eye B: level with the bottom of the meniscus', wrong: ['Eye A: from above, to see better', 'Eye C: from below, to see the bottom', 'Any eye: the reading does not change'], why: 'Eye A reads too high and eye C too low: the eye must be at the level of the bottom of the meniscus.' }); },
  function () { var v1 = ri(4, 9) * 10, d = ri(6, 28), n = pick([1, 1, 4, 5]), v2 = v1 + d * (n > 1 ? 2 : 1), item = n > 1 ? n + ' identical glass beads' : pick(['a pebble from the Litani river', 'a small brass key ring', 'a shell from Tyre beach']);
    var each1 = U.r((v2 - v1) / n, 2); return { type: 'num', q: 'Sami pours water to ' + v1 + ' mL, then lowers ' + item + ' into the cylinder: the level rises to ' + v2 + ' mL. ' + (n > 1 ? 'What is the volume of ONE bead?' : 'What is its volume?'), ans: each1, tol: 0.01, unit: 'cm³', show: each1 + ' cm³', why: 'V = V₂ − V₁ = ' + v2 + ' − ' + v1 + ' = ' + (v2 - v1) + ' mL' + (n > 1 ? ', then ÷ ' + n + ' = ' + each1 + ' cm³' : ' = ' + each1 + ' cm³') + ' (1 mL = 1 cm³).' }; },
  function () { var k = pick(['box', 'can', 'cube', 'ball']), d, v, w;
    if (k === 'box') { d = [ri(18, 30), ri(10, 18), ri(4, 9)]; v = d[0] * d[1] * d[2]; w = 'V = L × w × h = ' + d[0] + ' × ' + d[1] + ' × ' + d[2] + ' = ' + v + ' cm³'; }
    if (k === 'can') { d = [pick([3, 3.5, 4]), pick([10, 11, 12])]; v = U.r(3.14 * d[0] * d[0] * d[1], 2); w = 'V = π r² h = 3.14 × ' + d[0] + '² × ' + d[1] + ' = ' + v + ' cm³'; }
    if (k === 'cube') { d = [pick([1.5, 2, 2.5, 3])]; v = U.r(Math.pow(d[0], 3), 3); w = 'V = a³ = ' + d[0] + '³ = ' + v + ' cm³'; }
    if (k === 'ball') { d = [pick([3, 4, 5])]; v = U.r(4 / 3 * 3.14 * Math.pow(d[0], 3), 2); w = 'V = ⁴⁄₃ π r³ = ⁴⁄₃ × 3.14 × ' + d[0] + '³ ≈ ' + v + ' cm³'; }
    return { type: 'num', q: 'Calculate the volume of this ' + { box: 'box of sweets from Tripoli', can: 'can of chickpeas', cube: 'sugar cube', ball: 'beach ball (a sphere)' }[k] + ' in cm³ (π ≈ 3.14).', vis: solidPic(k, d), ans: v, tol: Math.max(0.05, v * 0.01), unit: 'cm³', show: v + ' cm³', why: w + '.', hint: 'Choose the right formula in the takeaway and keep all lengths in cm.' }; },
  function () { var all = [['olive oil', 1], ['rice', 2], ['a coin', 0], ['sand', 2], ['orange juice', 1], ['a pencil', 0], ['flour', 2], ['milk', 1], ['an ice cube', 0], ['salt', 2]], it = U.shuffle(all).slice(0, 6);
    return { type: 'sort', q: 'Sort each body: solid, liquid or powdered solid?', items: it, bins: ['solid', 'liquid', 'powdered solid'], show: it.map(function (x) { return x[0] + ': ' + ['solid', 'liquid', 'powdered solid'][x[1]]; }).join(' · '), why: 'A powdered solid is made of tiny solid grains: it takes the shape of its container but makes a heap (its surface is not horizontal).' }; }
  ] },
{ id: 'surface', icon: '🌊', title: 'Free-Surface Falls', sub: 'liquids at rest · communicating vessels',
  take: '<div class="vis">' + vessels(0) + '</div><ul><li>The free surface of a liquid at rest is <b>plane and horizontal</b>, whatever the shape or tilt of the container.</li><li>It is perpendicular to the plumb line (the vertical).</li>' +
    '<li><b>Communicating vessels</b>: branches joined at the bottom and open at the top. At rest, the same liquid reaches the <b>same level</b> in every branch, whatever their shapes.</li><li>Uses: the mason\'s water level (a transparent hose), the teapot and its spout, the water tower of a village.</li></ul>',
  acts: [
  function () { var o = U.shuffle([0, 1, 2, 3]); return { type: 'pics', q: 'Rami tilts a bottle of water and waits until the water is at rest. Which picture is correct?', opts: o.map(function (m) { return bottle(m); }), ok: o.indexOf(0), show: 'picture ' + 'ABCD'.charAt(o.indexOf(0)) + ' (the horizontal surface)', why: 'At rest, the free surface stays plane and horizontal, even if the bottle is tilted.' }; },
  function () { var o = U.shuffle([0, 1, 2, 3]); return { type: 'pics', q: 'Water is poured into these communicating vessels. Which picture shows the water at rest?', opts: o.map(function (m) { return vessels(m); }), ok: o.indexOf(0), show: 'picture ' + 'ABCD'.charAt(o.indexOf(0)) + ' (same level everywhere)', why: 'Joined at the bottom and open at the top: the same level in all branches, thin or wide.' }; },
  function () { return U.mcq({ q: 'A builder in Zahle fills a long transparent hose with water to mark two points at the same height on two walls. Why does it work?', right: 'The two ends are communicating vessels: the water stops at the same level', wrong: ['Water always goes up to the highest end', 'The hose must be kept straight and tight', 'The water level depends on the length of the hose'], why: 'The hose is a set of communicating vessels: at rest, the levels at both ends are equal.' }); },
  function () { return U.mcq({ q: 'The water tower of a village in the Chouf is on a hill. Why must it be higher than the houses?', right: 'Tower and taps act like communicating vessels: water rises toward the level of the tower', wrong: ['Water flows faster on a hill', 'The sun heats the water up there', 'A high tower holds more water'], why: 'Water tends to reach the same level in connected pipes, so it can rise to taps lower than the tower.' }); },
  function () { var s = U.shuffle([['The free surface of water at rest is horizontal.', 0], ['In a tilted glass, the free surface is parallel to the bottom of the glass.', 1], ['In communicating vessels, the level is higher in the thinnest branch.', 1], ['The free surface of a liquid at rest is perpendicular to the plumb line.', 0], ['A teapot works because its body and spout are communicating vessels.', 0], ['Sand in a bucket has a plane and horizontal surface.', 1]]).slice(0, 5);
    return { type: 'sort', q: 'True or false?', items: s, bins: ['True', 'False'], show: s.map(function (x) { return (x[1] ? 'F' : 'T'); }).join(', '), why: 'Liquids at rest: plane and horizontal surface, same level in communicating vessels. Sand is a powdered solid: it makes a heap.' }; }
  ] },
{ id: 'density', icon: '⚖️', title: 'Density Market', sub: 'mass · balance · ρ = m/V · float or sink',
  take: '<ul><li>Mass (in kg): the quantity of matter, measured with a balance. <span class="f">1 t = 1000 kg</span> · <span class="f">1 kg = 1000 g</span> · <span class="f">1 g = 1000 mg</span></li>' +
    '<li>Two-pan balance: at equilibrium, the mass of the object = the sum of the marked masses.</li><li>Density: <span class="f">ρ = m / V</span> in g/cm³ or kg/m³ · <span class="f">1 g/cm³ = 1000 kg/m³</span> · water: 1 g/cm³</li>' +
    '<li>Each pure substance has its own density: it identifies the material.</li><li>A body <b>floats</b> on a liquid if its density is <b>smaller</b> than the liquid\'s; it sinks if it is bigger.</li></ul>' +
    '<table style="width:100%;border-collapse:collapse;margin-top:6px;font-weight:700"><tr style="background:#fff3d6"><td>cork 0.24</td><td>wood 0.6</td><td>ice 0.92</td><td>oil 0.92</td><td>water 1</td></tr><tr><td>glass 2.5</td><td>aluminium 2.7</td><td>iron 7.9</td><td>copper 8.9</td><td>gold 19.3 (g/cm³)</td></tr></table>',
  acts: [
  function () { var c = pick([['A bag of za\'atar', 'g', 'kg', pick([250, 500, 750]), 0.001], ['A truck of apples from Akkar', 't', 'kg', pick([3.5, 7.2, 12]), 1000], ['A tablet of medicine', 'mg', 'g', pick([500, 250, 750]), 0.001], ['A watermelon', 'kg', 'g', pick([4.6, 7.25, 9.8]), 1000]]);
    var a = U.r(c[3] * c[4], 4); return { type: 'num', q: c[0] + ' has a mass of ' + c[3] + ' ' + c[1] + '. Convert it to ' + c[2] + '.', ans: a, tol: Math.abs(a) * 0.001, unit: c[2], show: a + ' ' + c[2], why: c[3] + ' × ' + c[4] + ' = ' + a + ' ' + c[2] + '.' }; },
  function () { var all = [100, 50, 20, 20, 10, 5, 2, 2, 1], m = U.shuffle(all).slice(0, ri(3, 5)).sort(function (a, b) { return b - a; }), s = 0; m.forEach(function (x) { s += x; });
    var obj = '<ellipse cx="70" cy="118" rx="26" ry="16" fill="#f2c14e" stroke="#8a6d00" stroke-width="2"/>' + T(70, 100, '🍋', { size: 22 });
    return { type: 'num', q: 'The balance is in equilibrium with lemons on the left pan. What is their mass?', vis: balance(m, obj), ans: s, tol: 0.001, unit: 'g', show: s + ' g', why: 'Add the marked masses: ' + m.join(' + ') + ' = ' + s + ' g.' }; },
  function () { var mats = [['aluminium', 2.7], ['iron', 7.9], ['copper', 8.9], ['glass', 2.5], ['gold', 19.3]], M = pick(mats), V = pick([4, 5, 8, 10, 12]), m = U.r(M[1] * V, 1);
    var others = mats.filter(function (x) { return x[0] !== M[0]; }).map(function (x) { return x[0]; });
    return U.mcq({ q: 'A medal found in Byblos has a mass of ' + m + ' g. Dropped into a cylinder, it raises the water from 50 mL to ' + (50 + V) + ' mL. What is it made of? (use the table in the takeaway)', right: M[0] + ' (ρ = ' + M[1] + ' g/cm³)', wrong: U.shuffle(others).slice(0, 3).map(function (x) { var d = 0; mats.forEach(function (y) { if (y[0] === x) d = y[1]; }); return x + ' (ρ = ' + d + ' g/cm³)'; }),
      why: 'V = ' + (50 + V) + ' − 50 = ' + V + ' cm³; ρ = m / V = ' + m + ' / ' + V + ' = ' + M[1] + ' g/cm³ → ' + M[0] + '.' }); },
  function () { var all = [['a cork stopper (0.24)', 0], ['an iron nail (7.9)', 1], ['a piece of pine wood (0.6)', 0], ['a glass marble (2.5)', 1], ['an ice cube (0.92)', 0], ['an aluminium spoon (2.7)', 1], ['a candle of wax (0.9)', 0], ['a copper coin (8.9)', 1]], it = U.shuffle(all).slice(0, 6);
    return { type: 'sort', q: 'In water (ρ = 1 g/cm³): does each object float or sink? Densities in g/cm³.', items: it, bins: ['floats', 'sinks'], show: it.map(function (x) { return x[0].split(' (')[0] + ': ' + (x[1] ? 'sinks' : 'floats'); }).join(' · '), why: 'Smaller than 1 g/cm³ → floats; bigger → sinks.' }; },
  function () { var c = pick([['100 mL of milk', 103, 100], ['250 mL of olive oil', 230, 250], ['50 mL of honey', 71, 50], ['200 mL of sea water', 206, 200]]), r = U.r(c[1] / c[2], 3);
    if (Math.random() < 0.5) return { type: 'num', q: c[0] + ' has a mass of ' + c[1] + ' g. Calculate its density in g/cm³.', ans: r, tol: 0.006, unit: 'g/cm³', show: r + ' g/cm³', why: 'ρ = m / V = ' + c[1] + ' / ' + c[2] + ' = ' + r + ' g/cm³ (1 mL = 1 cm³).' };
    return { type: 'num', q: c[0] + ' has a mass of ' + c[1] + ' g. Give its density in kg/m³.', ans: U.r(r * 1000, 0), tol: 3, unit: 'kg/m³', show: U.r(r * 1000, 0) + ' kg/m³', why: 'ρ = ' + c[1] + ' / ' + c[2] + ' = ' + r + ' g/cm³ = ' + U.r(r * 1000, 0) + ' kg/m³ (× 1000).' }; }
  ] },
{ id: 'gas', icon: '🎈', title: 'Gas Garage', sub: 'air exists · compressible · has a mass',
  take: '<div class="vis">' + pump(55) + '</div><ul><li>Air is a gas: invisible, but it <b>exists</b> and <b>occupies a volume</b> (an "empty" bottle is full of air).</li><li>A gas is <b>compressible</b> (its volume decreases when pushed) and <b>expandable</b> (it increases when pulled).</li>' +
    '<li>A liquid is practically <b>incompressible</b>; it has its own volume. A gas has <b>no own volume</b>: it fills all the space offered.</li><li>A gas has a <b>mass</b>: 1 L of air ≈ 1.3 g.</li><li>Liquids and gases are <b>fluids</b>: they flow and take the shape of their container.</li></ul>',
  acts: [
  function () { var t = pick([30, 25, 20]); return { type: 'slider', q: 'Ali blocks the outlet of a bicycle pump with his finger and pushes the handle. Push until the trapped air takes ' + t + ' mL (it started at 60 mL).', min: 0, max: 100, step: 1, start: 0, vis: pump(0),
      label: function (v) { return 'Air volume: ' + U.r(60 - 0.6 * v * 0.75, 0) + ' mL'; }, draw: function (v) { return pump(v); }, check: function (v) { return Math.abs((60 - 0.6 * v * 0.75) - t) <= 1; },
      show: 'push until ' + t + ' mL', why: 'The volume of the trapped air decreases: air is compressible. Let go and the handle comes back: the air pushes it.', hint: 'Watch the value above the slider: stop at ' + t + ' mL.' }; },
  function () { var m0 = U.r(pick([405.2, 412.6, 398.4, 420.1]), 1), Vair = pick([3, 4, 5, 6]), dm = U.r(1.3 * Vair, 1), m1 = U.r(m0 + dm, 1);
    return { type: 'num', q: 'Maya weighs a ball: ' + m0 + ' g. She pumps ' + Vair + ' L of air into it and weighs it again: ' + m1 + ' g. What is the mass of 1 L of air?', vis: ballScale(m1), ans: 1.3, tol: 0.06, unit: 'g', show: '1.3 g', why: 'Mass of the air = ' + m1 + ' − ' + m0 + ' = ' + dm + ' g for ' + Vair + ' L → ' + dm + ' ÷ ' + Vair + ' = 1.3 g per litre.' }; },
  function () { var it = U.shuffle([['Has its own shape', 0], ['Has its own volume', 1], ['Is compressible', 3], ['Flows (is a fluid)', 2], ['Has a mass', 4]]);
    return { type: 'sort', q: 'Which states of matter have each property?', items: it, bins: ['solid only', 'solid + liquid', 'liquid + gas', 'gas only', 'all three'], show: it.map(function (x) { return x[0] + ': ' + ['solid only', 'solid + liquid', 'liquid + gas', 'gas only', 'all three'][x[1]]; }).join(' · '), why: 'Only solids keep their shape; solids and liquids keep their volume; liquids and gases flow; only gases are compressible; everything has a mass.' }; },
  function () { return U.mcq({ q: 'Hiba squeezes a full, closed plastic bottle of water as hard as she can. The volume of the water…', right: 'stays practically the same: water is incompressible', wrong: ['decreases a lot: water is compressible', 'increases: water is expandable', 'becomes zero'], why: 'Liquids are practically incompressible; only gases can be squeezed.' }); },
  function () { return U.mcq({ q: 'Walid opens a bottle of perfume in a corner of the classroom. A few minutes later, everyone smells it. This shows that a gas…', right: 'has no own volume: it spreads into all the space offered', wrong: ['has its own shape', 'is incompressible', 'has no mass'], why: 'A gas fills the whole volume available to it.' }); }
  ] }
];

// 3D missions at three key moments
stations[0].acts[3] = SIM7.displacement;
stations[2].acts.splice(4, 0, SIM7.floatSink);
stations[3].acts[0] = SIM7.syringe;

REV.start({ id: 'g7', grade: 'Grade 7', title: 'Matter Explorers ❄️', kicker: 'Physics · Grade 7 · Winter revision 2026', tagline: 'Volume, free surface, mass and density, and the gaseous state: 4 stations + 1 boss.',
  color: '#0e7c6b', color2: '#0b5c50', soft: '#e3f4ef', classes: ['7A', '7B', '7C', '7D'], stations: stations, boss: { n: 6 } });
})();
