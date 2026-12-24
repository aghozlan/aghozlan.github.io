/* Winter Revision Labs 2026 · "three-lite": a tiny 3D renderer on a 2D canvas (ES5, no libraries).
   Shaded boxes, cylinders, spheres, lines and labels, sorted back-to-front; drag (or swipe) to rotate the view. */
(function () {
'use strict';
function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function shade(hex, k, a) { var c = hexRgb(hex); return 'rgba(' + Math.min(255, Math.round(c[0] * k)) + ',' + Math.min(255, Math.round(c[1] * k)) + ',' + Math.min(255, Math.round(c[2] * k)) + ',' + (a === undefined ? 1 : a) + ')'; }
var LIGHT = (function () { var v = [0.45, 0.85, 0.55], l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
function lit(n) { var d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]; return 0.58 + 0.5 * Math.max(0, d); }

function Scene(cv, opt) {
  opt = opt || {};
  var S = this, W = opt.w || 720, H = opt.h || 440;
  S.cv = cv; S.ctx = cv.getContext('2d'); S.W = W; S.H = H; S.items = [];
  S.cam = { yaw: opt.yaw === undefined ? -0.55 : opt.yaw, pitch: opt.pitch === undefined ? 0.32 : opt.pitch, dist: opt.dist || 22, f: opt.f || 640, tx: opt.tx || 0, ty: opt.ty || 0, tz: opt.tz || 0, cx: W / 2, cy: opt.cy || H * 0.56 };
  S.minPitch = opt.minPitch === undefined ? -0.05 : opt.minPitch; S.maxPitch = opt.maxPitch === undefined ? 1.1 : opt.maxPitch;
  S.bg = opt.bg || null;
  function fit() { var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(320, r.width || W); cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr); S.k = cv.width / W; }
  fit(); S.fit = fit;
  // drag to rotate
  var drag = null;
  function pt(e) { var t = e.touches ? e.touches[0] : e; return [t.clientX, t.clientY]; }
  function down(e) { if (opt.noDrag) return; drag = pt(e); }
  function move(e) { if (!drag) return; var p = pt(e); S.cam.yaw += (p[0] - drag[0]) * 0.008; S.cam.pitch = Math.max(S.minPitch, Math.min(S.maxPitch, S.cam.pitch + (p[1] - drag[1]) * 0.006)); drag = p; if (e.cancelable) e.preventDefault(); S.dirty = true; }
  function up() { drag = null; }
  cv.addEventListener('mousedown', down); window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
  cv.addEventListener('touchstart', down, { passive: true }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up);
  S.detach = function () { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
}
Scene.prototype.proj = function (x, y, z) {
  var c = this.cam, X = x - c.tx, Y = y - c.ty, Z = z - c.tz, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  var x1 = X * cy - Z * sy, z1 = X * sy + Z * cy, y2 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp, d = z2 + c.dist, s = c.f / Math.max(0.5, d);
  return [c.cx + x1 * s, c.cy - y2 * s, d, s];
};
Scene.prototype.clear = function () { this.items = []; };
Scene.prototype.poly = function (pts, fill, stroke, lw, depthBias) {
  var P = [], dz = 0, S = this; pts.forEach(function (p) { var q = S.proj(p[0], p[1], p[2]); P.push(q); dz += q[2]; });
  this.items.push({ t: 'p', P: P, d: dz / P.length + (depthBias || 0), fill: fill, stroke: stroke, lw: lw || 1 });
};
Scene.prototype.box = function (x, y, z, w, h, d, col, o) {
  o = o || {}; var a = o.alpha === undefined ? 1 : o.alpha, x1 = x + w, y1 = y + h, z1 = z + d, st = o.stroke || null;
  var F = [[[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1], [0, 0, 1]], [[x1, y, z], [x, y, z], [x, y1, z], [x1, y1, z], [0, 0, -1]],
    [[x, y, z], [x, y, z1], [x, y1, z1], [x, y1, z], [-1, 0, 0]], [[x1, y, z1], [x1, y, z], [x1, y1, z], [x1, y1, z1], [1, 0, 0]],
    [[x, y1, z1], [x1, y1, z1], [x1, y1, z], [x, y1, z], [0, 1, 0]], [[x, y, z], [x1, y, z], [x1, y, z1], [x, y, z1], [0, -1, 0]]];
  var S = this; F.forEach(function (f) { if (o.noTop && f[4][1] === 1) return; S.poly(f.slice(0, 4), shade(col, lit(f[4]) * (o.k || 1), a), st, 1, o.bias); });
};
Scene.prototype.cyl = function (x, z, r, y0, y1, col, o) {
  o = o || {}; var n = o.n || 28, a = o.alpha === undefined ? 1 : o.alpha, S = this;
  for (var i = 0; i < n; i++) { var t0 = 2 * Math.PI * i / n, t1 = 2 * Math.PI * (i + 1) / n, tm = (t0 + t1) / 2;
    S.poly([[x + r * Math.cos(t0), y0, z + r * Math.sin(t0)], [x + r * Math.cos(t1), y0, z + r * Math.sin(t1)], [x + r * Math.cos(t1), y1, z + r * Math.sin(t1)], [x + r * Math.cos(t0), y1, z + r * Math.sin(t0)]],
      shade(col, lit([Math.cos(tm), 0, Math.sin(tm)]) * (o.k || 1), a), o.stroke || null, 1, o.bias); }
  if (!o.noTop) { var top = []; for (i = 0; i < n; i++) top.push([x + r * Math.cos(2 * Math.PI * i / n), y1, z + r * Math.sin(2 * Math.PI * i / n)]); S.poly(top, shade(o.topCol || col, lit([0, 1, 0]) * (o.k || 1), o.topAlpha === undefined ? a : o.topAlpha), o.topStroke || null, 1.5, (o.bias || 0) + (o.topBias || 0)); }
  if (!o.noBottom) { var bot = []; for (i = 0; i < n; i++) bot.push([x + r * Math.cos(2 * Math.PI * i / n), y0, z + r * Math.sin(2 * Math.PI * i / n)]); S.poly(bot, shade(col, 0.55, a), null, 1, o.bias); }
};
Scene.prototype.hcyl = function (x0, x1, y, z, r, col, o) { // a cylinder lying along x
  o = o || {}; var n = o.n || 24, a = o.alpha === undefined ? 1 : o.alpha, S = this;
  for (var i = 0; i < n; i++) { var t0 = 2 * Math.PI * i / n, t1 = 2 * Math.PI * (i + 1) / n, tm = (t0 + t1) / 2;
    S.poly([[x0, y + r * Math.cos(t0), z + r * Math.sin(t0)], [x1, y + r * Math.cos(t0), z + r * Math.sin(t0)], [x1, y + r * Math.cos(t1), z + r * Math.sin(t1)], [x0, y + r * Math.cos(t1), z + r * Math.sin(t1)]],
      shade(col, lit([0, Math.cos(tm), Math.sin(tm)]), a), o.stroke || null, 1, o.bias); }
  if (o.caps) [x0, x1].forEach(function (xx) { var c = []; for (var j = 0; j < n; j++) c.push([xx, y + r * Math.cos(2 * Math.PI * j / n), z + r * Math.sin(2 * Math.PI * j / n)]); S.poly(c, shade(o.capCol || col, 0.9, o.capAlpha === undefined ? a : o.capAlpha), null, 1, o.bias); });
};
Scene.prototype.sphere = function (x, y, z, r, col, o) { o = o || {}; var q = this.proj(x, y, z); this.items.push({ t: 's', q: q, d: q[2] + (o.bias || 0), r: r * q[3], col: col, glow: o.glow || 0, alpha: o.alpha === undefined ? 1 : o.alpha }); };
Scene.prototype.line = function (a, b, col, w, o) { o = o || {}; var p = this.proj(a[0], a[1], a[2]), q = this.proj(b[0], b[1], b[2]); this.items.push({ t: 'l', p: p, q: q, d: (p[2] + q[2]) / 2 + (o.bias || 0), col: col, w: w || 2, dash: o.dash }); };
Scene.prototype.label = function (x, y, z, txt, o) { o = o || {}; var q = this.proj(x, y, z); this.items.push({ t: 't', q: q, d: -1e9 + (o.bias || 0), txt: txt, size: o.size || 16, col: o.col || '#16213a', bg: o.bg, align: o.align || 'center' }); };
Scene.prototype.draw = function () {
  var c = this.ctx, k = this.k; c.setTransform(k, 0, 0, k, 0, 0);
  if (this.bg) { var g = c.createLinearGradient(0, 0, 0, this.H); g.addColorStop(0, this.bg[0]); g.addColorStop(1, this.bg[1]); c.fillStyle = g; c.fillRect(0, 0, this.W, this.H); } else c.clearRect(0, 0, this.W, this.H);
  this.items.sort(function (a, b) { return b.d - a.d; });
  this.items.forEach(function (it) {
    if (it.t === 'p') { c.beginPath(); c.moveTo(it.P[0][0], it.P[0][1]); for (var i = 1; i < it.P.length; i++) c.lineTo(it.P[i][0], it.P[i][1]); c.closePath(); if (it.fill) { c.fillStyle = it.fill; c.fill(); } if (it.stroke) { c.strokeStyle = it.stroke; c.lineWidth = it.lw; c.stroke(); } }
    else if (it.t === 's') { var rgb = hexRgb(it.col), gr = c.createRadialGradient(it.q[0] - it.r * 0.35, it.q[1] - it.r * 0.35, it.r * 0.1, it.q[0], it.q[1], it.r);
      gr.addColorStop(0, 'rgba(255,255,255,' + it.alpha + ')'); gr.addColorStop(0.35, 'rgba(' + rgb.join(',') + ',' + it.alpha + ')'); gr.addColorStop(1, 'rgba(' + Math.round(rgb[0] * 0.45) + ',' + Math.round(rgb[1] * 0.45) + ',' + Math.round(rgb[2] * 0.45) + ',' + it.alpha + ')');
      if (it.glow) { var gg = c.createRadialGradient(it.q[0], it.q[1], it.r * 0.5, it.q[0], it.q[1], it.r * (1 + 2.2 * it.glow)); gg.addColorStop(0, 'rgba(255,220,120,' + (0.55 * it.glow) + ')'); gg.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gg; c.beginPath(); c.arc(it.q[0], it.q[1], it.r * (1 + 2.2 * it.glow), 0, 7); c.fill(); }
      c.fillStyle = gr; c.beginPath(); c.arc(it.q[0], it.q[1], Math.max(1, it.r), 0, 7); c.fill(); }
    else if (it.t === 'l') { c.strokeStyle = it.col; c.lineWidth = it.w; c.setLineDash(it.dash || []); c.beginPath(); c.moveTo(it.p[0], it.p[1]); c.lineTo(it.q[0], it.q[1]); c.stroke(); c.setLineDash([]); }
    else if (it.t === 't') { c.font = '700 ' + it.size + 'px Segoe UI, Arial'; c.textAlign = it.align; c.textBaseline = 'middle';
      if (it.bg) { var w = c.measureText(it.txt).width + 12; c.fillStyle = it.bg; var x0 = it.align === 'center' ? it.q[0] - w / 2 : it.align === 'right' ? it.q[0] - w : it.q[0]; c.fillRect(x0, it.q[1] - it.size * 0.7, w, it.size * 1.4); }
      c.fillStyle = it.col; c.fillText(it.txt, it.q[0] + (it.bg && it.align === 'left' ? 6 : it.bg && it.align === 'right' ? -6 : 0), it.q[1]); }
  });
};
/* HUD helpers drawn in screen space after the scene */
Scene.prototype.hud = function (fn) { var c = this.ctx; c.setTransform(this.k, 0, 0, this.k, 0, 0); fn(c, this.W, this.H); };
Scene.prototype.bar = function (x, y, w, h, frac, col, label, val) { var c = this.ctx; this.hud(function () {
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x - 4, y - 4, w + 8, h + 30); c.fillStyle = '#e3e9f2'; c.fillRect(x, y, w, h); c.fillStyle = col; var fh = Math.max(0, Math.min(1, frac)) * h; c.fillRect(x, y + h - fh, w, fh);
  c.fillStyle = '#16213a'; c.font = '800 13px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText(label, x + w / 2, y + h + 12); if (val !== undefined) { c.font = '700 12px Segoe UI, Arial'; c.fillText(val, x + w / 2, y + h + 24); } }); };

/* run a scene with a draw callback until stop() */
function loop(fn) { var on = true, last = Date.now(), raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  (function tick() { if (!on) return; var now = Date.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; try { fn(dt); } catch (e) { on = false; if (window.console) console.error(e); } raf(tick); })();
  return function () { on = false; }; }
window.THREELITE = { Scene: Scene, shade: shade, loop: loop };
})();
