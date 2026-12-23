// CASE FILE + HAZARD design kit.
// CASE FILE (the investigation): a dark board, black-and-white prints taped down, red marker circles, strings,
//   stamps and highlights, cream paper cards with serif type, typewriter-mono tags.
// HAZARD (the danger beats): full-colour footage, yellow/black stripes, black-on-yellow plates, flashes and shakes.
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, FOOT = globalThis.FOOT;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, hit, R, txt } = K;
  const C = { board: '#14110E', board2: '#1E1915', paper: '#EEE7D8', paper2: '#D9D0BD', red: '#E10600', redD: '#A80400', yel: '#FFD200', ink: '#111111', grey: '#8B8375', cream: '#F4EDE0' };
  const GR = { bw: 'grayscale(1) contrast(1.35) brightness(0.96)', bwd: 'grayscale(1) contrast(1.3) brightness(0.62)', fade: 'saturate(0.5) contrast(1.12) brightness(0.95)', color: 'contrast(1.12) saturate(1.08)', dim: 'saturate(0.6) contrast(1.1) brightness(0.5)', hot: 'contrast(1.25) saturate(1.25) brightness(0.9)' };
  const IMG = {};
  const PHOTOS = ['bag2', 'bags', 'booster_night', 'booster_side', 'booster_up', 'cleanup', 'cleanup2', 'glint', 'kemps_hold', 'kemps_release', 'kemps_swim', 'padre', 'padre2', 'picker', 'plume', 'sand', 'sand_blur', 'texas_night'];

  // ---- word clock: the times of the n spoken words starting at time a (for text that appears as it is said) ----
  const ALL = Object.values(globalThis.WORDS.words).flat().sort((p, q) => p[1] - q[1]);
  function wt(a, n) { let i = ALL.findIndex((w) => w[1] >= a - 0.06); if (i < 0) i = ALL.length - 1; const out = []; for (let k = 0; k < n; k++) out.push(ALL[Math.min(ALL.length - 1, i + k)][1] - 0.04); return out; }
  // text that rises word by word exactly as the narrator says it
  function say(ctx, s, x, y, t, a, o = {}) { const n = s.split(' ').length; return K.rise(ctx, s, x, y, t, a, { ...o, times: o.times || wt(a, n), d: o.d ?? 0.35 }); }

  // ---- the board ----
  let grainC = null;
  function board(ctx, t, o = {}) {
    ctx.fillStyle = o.color || C.board; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (!grainC) { grainC = document.createElement('canvas'); grainC.width = 960; grainC.height = 540; const g = grainC.getContext('2d');
      for (let i = 0; i < 2600; i++) { const x = U.hash(i * 3.1) * 960, y = U.hash(i * 7.7) * 540, l = 20 + U.hash(i * 1.3) * 120; g.strokeStyle = `rgba(255,240,220,${0.012 + U.hash(i * 9.1) * 0.02})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (U.hash(i) - 0.5) * 6); g.stroke(); }
      for (let i = 0; i < 40; i++) { const x = U.hash(i * 5.3) * 960, y = U.hash(i * 2.9) * 540; g.fillStyle = `rgba(0,0,0,${0.08 + U.hash(i) * 0.1})`; g.beginPath(); g.ellipse(x, y, 40 + U.hash(i * 4) * 120, 20 + U.hash(i * 6) * 60, U.hash(i * 8) * 3, 0, 7); g.fill(); } }
    ctx.drawImage(grainC, 0, 0, W, H);
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // ---- images and footage ----
  // src is a photo name, an Image, or a footage handle (number from FOOT.use)
  function source(src, t) { if (typeof src === 'number') return FOOT.get(src, t); if (typeof src === 'string') return IMG[src]; return src; }
  // cover-fit an image into a box, zoomed about (fx, fy) in 0..1 of the image
  function cover(ctx, im, x, y, w, h, z = 1, fx = 0.5, fy = 0.5) {
    if (!im) { ctx.fillStyle = '#222'; ctx.fillRect(x, y, w, h); return; }
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
    const dx = x + (w - dw) * fx, dy = y + (h - dh) * fy;
    ctx.drawImage(im, dx, dy, dw, dh);
  }
  // a full-frame shot with a slow camera move: from/to = [zoom, fx, fy]
  function full(ctx, src, t, t0, t1, o = {}) {
    const { from = [1.04, 0.5, 0.5], to = [1.14, 0.5, 0.45], grade = 'color', alpha = 1 } = o;
    const u = ease.inOutQuad(clamp((t - t0) / Math.max(0.01, t1 - t0)));
    ctx.save(); ctx.globalAlpha *= alpha; ctx.filter = GR[grade] || grade;
    cover(ctx, source(src, t), -4, -4, W + 8, H + 8, lerp(from[0], to[0], u), lerp(from[1], to[1], u), lerp(from[2], to[2], u));
    ctx.restore();
  }
  // a taped print on the board; it drops in at t0 (scale + settle), optionally slowly drifting
  function print(ctx, src, cx, cy, w, h, t, t0, o = {}) {
    const { rot = 0, grade = 'bw', border = 14, tape = 2, z = 1.06, fx = 0.5, fy = 0.5, drift = 0.012, out = 1e9, seed = 1, kb = 0.04 } = o;
    if (t < t0 - 0.02) return;
    const p = ease.outCubic(clamp((t - t0) / 0.38)), fo = clamp((out - t) / 0.25);
    if (fo <= 0) return;
    const sc = lerp(1.18, 1, p), r = rot + (1 - p) * (R(seed, 3) - 0.5) * 0.25 + Math.sin(t * 0.4 + seed) * drift * 0.2;
    ctx.save(); ctx.globalAlpha *= clamp(p * 3) * fo; ctx.translate(cx, cy); ctx.rotate(r); ctx.scale(sc, sc);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = lerp(60, 34, p); ctx.shadowOffsetY = lerp(40, 16, p);
    ctx.fillStyle = C.paper; ctx.fillRect(-w / 2 - border, -h / 2 - border, w + 2 * border, h + 2 * border); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.filter = GR[grade] || grade;
    if (typeof src === 'function') src(ctx, -w / 2, -h / 2, w, h, t); else cover(ctx, source(src, t), -w / 2, -h / 2, w, h, z + kb * clamp((t - t0) / 6), fx, fy); ctx.restore();
    if (tape >= 1) tapeAt(ctx, -w / 2 + 10, -h / 2 - 6, -0.5 + R(seed, 4) * 0.2);
    if (tape >= 2) tapeAt(ctx, w / 2 - 10, h / 2 + 6, -0.5 + R(seed, 5) * 0.2);
    if (o.label) { ctx.save(); txt(ctx, o.label, -w / 2, h / 2 + border + 34, { size: 22, w: 700, fam: 'JBM', color: C.paper2, ls: 2 }); ctx.restore(); }
    ctx.restore();
  }
  function tapeAt(ctx, x, y, r) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = 'rgba(232,222,196,0.82)'; ctx.fillRect(-70, -18, 140, 36); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-70, -18, 140, 8); ctx.restore(); }

  // ---- type ----
  function mono(ctx, s, x, y, t, t0, o = {}) { // typewriter reveal
    const n = Math.floor(clamp((t - t0) / (o.dur ?? Math.min(0.9, s.length * 0.03))) * s.length);
    if (t < t0) return; const fo = clamp(((o.out ?? 1e9) - t) / 0.25); if (fo <= 0) return;
    if (o.plate) { const sz = o.size || 24, wd = K.tw(ctx, s, sz, o.w || 700, 'JBM', o.ls ?? 3); ctx.save(); ctx.globalAlpha *= fo; ctx.fillStyle = 'rgba(17,17,17,0.88)'; ctx.fillRect(x - 16, y - sz - 12, wd + 32 + sz, sz + 26); ctx.restore(); }
    txt(ctx, s.slice(0, n), x, y, { size: o.size || 24, w: o.w || 700, fam: 'JBM', color: o.color || C.paper, ls: o.ls ?? 3, align: o.align || 'left', alpha: fo * (o.alpha ?? 1) });
    if (n < s.length && Math.floor(t * 6) % 2 === 0) { const wdt = K.tw(ctx, s.slice(0, n), o.size || 24, o.w || 700, 'JBM', o.ls ?? 3); ctx.fillStyle = o.color || C.paper; ctx.fillRect(x + (o.align === 'center' ? wdt / 2 : wdt) + 4, y - (o.size || 24) * 0.8, (o.size || 24) * 0.55, (o.size || 24) * 0.95); }
  }
  // a spoken caption on a dark plate (for text over maps and bright pictures)
  function cap(ctx, s, x, y, t, a, o = {}) {
    const size = o.size || 48, fam = o.fam || 'serif', w = o.w || 600, wd = K.tw(ctx, s, size, w, fam);
    const fo = clamp(((o.out ?? 1e9) + 0.3 - t) / 0.3), p = ease.outExpo(clamp((t - a + 0.12) / 0.35)); if (p <= 0 || fo <= 0) return;
    ctx.save(); ctx.globalAlpha *= fo; ctx.fillStyle = 'rgba(17,15,13,0.9)'; ctx.fillRect(x - 26, y - size * 1.05, (wd + 52) * p, size * 1.55); ctx.fillStyle = C.red; ctx.fillRect(x - 26, y - size * 1.05, 8, size * 1.55); ctx.restore();
    say(ctx, s, x, y, t, a, { size, w, fam, color: o.color || C.cream, out: o.out });
  }
  // big headline: Inter 800 caps, rising word by word on the spoken words (or a stagger)
  function head(ctx, s, x, y, t, t0, o = {}) { const f = { size: o.size || 110, w: 800, color: o.color || C.paper, align: o.align || 'left', ls: o.ls ?? -2, out: o.out, shadow: o.shadow, alpha: o.alpha }; return o.spoken === false ? K.rise(ctx, s, x, y, t, t0, { ...f, stagger: o.stagger ?? 0.06 }) : say(ctx, s, x, y, t, t0, f); }
  // red marker strip with white bold text, stamped in
  function tagR(ctx, s, x, y, t, t0, o = {}) {
    if (t < t0) return; const fo = clamp(((o.out ?? 1e9) - t) / 0.2); if (fo <= 0) return;
    const size = o.size || 40, w = K.tw(ctx, s, size, 800, 'sans', o.ls ?? 0), k = 1 + 0.5 * (1 - ease.outCubic(clamp((t - t0) / 0.15)));
    ctx.save(); ctx.globalAlpha *= clamp((t - t0) / 0.05) * fo; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); ctx.scale(k, k);
    const al = o.align || 'left', x0 = al === 'center' ? -w / 2 : al === 'right' ? -w : 0;
    ctx.fillStyle = o.bg || C.red; ctx.fillRect(x0 - size * 0.35, -size * 0.95, w + size * 0.7, size * 1.3);
    txt(ctx, s, x0, 0, { size, w: 800, color: o.fg || '#fff', ls: o.ls ?? 0 });
    ctx.restore();
  }
  // a rubber stamp: red outlined box text, rotated, slightly rough
  function stampR(ctx, s, x, y, t, t0, o = {}) {
    if (t < t0) return; const size = o.size || 64, w = K.tw(ctx, s, size, 800, 'sans', 4), k = 1 + 0.9 * (1 - ease.outCubic(clamp((t - t0) / 0.14)));
    ctx.save(); ctx.globalAlpha *= clamp((t - t0) / 0.05) * (o.alpha ?? 0.92); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(k, k);
    ctx.strokeStyle = o.color || C.red; ctx.lineWidth = size * 0.09; ctx.strokeRect(-w / 2 - size * 0.4, -size * 0.9, w + size * 0.8, size * 1.35);
    txt(ctx, s, 0, size * 0.05, { size, w: 800, color: o.color || C.red, align: 'center', base: 'middle', ls: 4 });
    ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(0,0,0,${0.3 + R(i, 77) * 0.5})`; ctx.fillRect((R(i, 71) - 0.5) * (w + size), (R(i, 72) - 0.5) * size * 1.3, 2 + R(i, 73) * 6, 2 + R(i, 74) * 4); }
    ctx.restore();
  }
  // a cream paper card with serif text (wrapped), dropping in
  function card(ctx, x, y, w, t, t0, o = {}) {
    if (t < t0) return; const fo = clamp(((o.out ?? 1e9) - t) / 0.25); if (fo <= 0) return;
    const p = ease.outCubic(clamp((t - t0) / 0.35)), size = o.size || 38, lh = size * 1.25;
    const lines = []; for (const para of (o.text || '').split('\n')) { let cur = ''; for (const wd of para.split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (K.tw(ctx, tr, size, 600, 'serif') > w - 60 && cur) { lines.push(cur); cur = wd; } else cur = tr; } lines.push(cur); }
    const hh = (o.head ? 50 : 0) + lines.length * lh + 50;
    ctx.save(); ctx.globalAlpha *= clamp(p * 2) * fo; ctx.translate(x + (1 - p) * (o.dx ?? 0), y + (1 - p) * (o.dy ?? 60)); ctx.rotate(o.rot ?? 0.02);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = o.bg || C.paper; ctx.fillRect(0, 0, w, hh); ctx.restore();
    let yy = 52; if (o.head) { txt(ctx, o.head, 30, 50, { size: 22, w: 800, color: o.headColor || C.red, ls: 3 }); yy += 50; }
    lines.forEach((ln, i) => { const a = o.spoken ? clamp((t - (o.spoken[i] ?? t0)) / 0.2) : 1; txt(ctx, ln, 30, yy + i * lh, { size, w: 600, fam: 'serif', color: o.color || C.ink, alpha: a }); });
    ctx.restore();
    return hh;
  }

  // ---- red marker ----
  function wobblePts(cx, cy, rx, ry, seed, laps = 1.15) { const pts = []; const n = 90; for (let i = 0; i <= n; i++) { const a = -2.2 + (i / n) * Math.PI * 2 * laps, k = 1 + 0.05 * Math.sin(i * 0.3 + seed) + 0.04 * (i / n); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return pts; }
  function circle(ctx, cx, cy, rx, ry, t, t0, o = {}) {
    if (t < t0) return; const u = ease.inOutQuad(clamp((t - t0) / (o.dur ?? 0.45))), fo = clamp(((o.out ?? 1e9) - t) / 0.25); if (fo <= 0) return;
    ctx.save(); ctx.globalAlpha *= fo * 0.95; K.lineP(ctx, wobblePts(cx, cy, rx, ry, o.seed || 1), o.color || C.red, o.w || 7, u); ctx.restore();
  }
  function arrow(ctx, x0, y0, x1, y1, t, t0, o = {}) {
    if (t < t0) return; const u = ease.outCubic(clamp((t - t0) / (o.dur ?? 0.35))), col = o.color || C.red, lw = o.w || 7;
    const mx = (x0 + x1) / 2 + (y1 - y0) * (o.bend ?? 0.15), my = (y0 + y1) / 2 - (x1 - x0) * (o.bend ?? 0.15);
    const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push([(1 - s) ** 2 * x0 + 2 * (1 - s) * s * mx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * my + s * s * y1]); }
    K.lineP(ctx, pts, col, lw, u);
    if (u > 0.95) { const a = Math.atan2(y1 - pts[27][1], x1 - pts[27][0]); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1 - Math.cos(a - 0.5) * 34, y1 - Math.sin(a - 0.5) * 34); ctx.lineTo(x1, y1); ctx.lineTo(x1 - Math.cos(a + 0.5) * 34, y1 - Math.sin(a + 0.5) * 34); ctx.stroke(); ctx.restore(); }
  }
  function under(ctx, x0, x1, y, t, t0, o = {}) { if (t < t0) return; const u = ease.outCubic(clamp((t - t0) / (o.dur ?? 0.3))); K.lineP(ctx, [[x0, y + 3], [lerp(x0, x1, 0.5), y - 2], [x1, y + 4]], o.color || C.red, o.w || 7, u); }
  function strike(ctx, x0, x1, y, t, t0, o = {}) { if (t < t0) return; const u = ease.outCubic(clamp((t - t0) / (o.dur ?? 0.25))); K.lineP(ctx, [[x0 - 10, y + 6], [x1 + 10, y - 6]], o.color || C.red, o.w || 9, u); }
  function highlight(ctx, x, y, w, h, t, t0, o = {}) { if (t < t0) return; const u = ease.outCubic(clamp((t - t0) / (o.dur ?? 0.35))); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.color || 'rgba(225,6,0,0.32)'; ctx.fillRect(x, y, w * u, h); ctx.restore(); }
  function pinDot(ctx, x, y) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; K.circ(ctx, x, y, 11, C.red); ctx.restore(); K.circ(ctx, x - 3, y - 3, 3.5, 'rgba(255,255,255,0.6)'); }
  function string(ctx, a, b, t, t0, o = {}) { if (t < t0) return; const u = ease.inOutQuad(clamp((t - t0) / (o.dur ?? 0.5))); const sag = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.06; const pts = []; for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s) + Math.sin(s * Math.PI) * sag]); } K.lineP(ctx, pts, C.red, 3, u); pinDot(ctx, a[0], a[1]); if (u > 0.98) pinDot(ctx, b[0], b[1]); }

  // ---- hazard ----
  function stripes(ctx, x, y, w, h, t, o = {}) { const p = o.period || 70; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = o.bg || C.ink; ctx.fillRect(x, y, w, h); ctx.fillStyle = o.color || C.yel; const off = ((t * (o.speed ?? 60)) % p); for (let k = -h - p; k < w + h + p; k += p) { ctx.beginPath(); ctx.moveTo(x + k + off, y + h); ctx.lineTo(x + k + off + p / 2, y + h); ctx.lineTo(x + k + off + p / 2 + h, y); ctx.lineTo(x + k + off + h, y); ctx.fill(); } ctx.restore(); }
  function hazardBars(ctx, t, t0, o = {}) { const p = ease.outExpo(clamp((t - t0) / 0.4)), h = o.h || 34, fo = clamp(((o.out ?? 1e9) - t) / 0.3); if (fo <= 0) return; ctx.save(); ctx.globalAlpha *= fo; stripes(ctx, 0, -h + h * p, W, h, t); stripes(ctx, 0, H - h * p, W, h, -t); ctx.restore(); }
  function tagY(ctx, s, x, y, t, t0, o = {}) {
    if (t < t0) return; const fo = clamp(((o.out ?? 1e9) - t) / 0.2); if (fo <= 0) return;
    const size = o.size || 44, w = K.tw(ctx, s, size, 800, 'sans', o.ls ?? 1), p = ease.outExpo(clamp((t - t0) / 0.3));
    const al = o.align || 'left', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, padX = size * 0.4;
    ctx.save(); ctx.globalAlpha *= fo; ctx.beginPath(); ctx.rect(x0 - padX, y - size * 1.0, (w + 2 * padX) * p, size * 1.4); ctx.clip();
    ctx.fillStyle = o.inv ? C.ink : C.yel; ctx.fillRect(x0 - padX, y - size * 1.0, w + 2 * padX, size * 1.4);
    txt(ctx, s, x0, y, { size, w: 800, color: o.inv ? C.yel : C.ink, ls: o.ls ?? 1 }); ctx.restore();
  }
  function warn(ctx, x, y, s, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(56, 46); ctx.lineTo(-56, 46); ctx.closePath(); ctx.fillStyle = C.yel; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillRect(-5, -18, 10, 38); ctx.fillRect(-5, 28, 10, 10); ctx.restore(); }

  // ---- small things ----
  function credit(ctx, s, t, t0, o = {}) { const a = io(t, t0 + 0.2, 0.4) * clamp(((o.out ?? 1e9) - t) / 0.2); if (a <= 0) return; txt(ctx, s, W - 48, H - 36, { size: 17, w: 700, fam: 'JBM', color: 'rgba(244,237,224,0.62)', align: 'right', ls: 1.5, alpha: a, shadow: 6 }); }
  function scrim(ctx, side = 'left', k = 0.75) { const g = side === 'left' ? ctx.createLinearGradient(0, 0, W * 0.7, 0) : side === 'bottom' ? ctx.createLinearGradient(0, H, 0, H * 0.45) : ctx.createLinearGradient(0, 0, 0, H * 0.5); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

  // ---- themed maps ----
  const MAPA = { sea: '#1C1916', land: '#D6CCB6', halo: 'rgba(214,204,182,0.10)', coast: 'rgba(30,25,20,0.7)', stateC: '60,50,40', riverC: '28,25,22', gratC: 'rgba(238,231,216,0.06)', borderColor: C.red, borderW: 5 };
  const MAPH = { sea: '#0D0D0C', land: '#2E2C28', halo: 'rgba(255,210,0,0.06)', coast: 'rgba(255,210,0,0.35)', stateC: '255,255,255', riverC: '13,13,12', gratC: 'rgba(255,210,0,0.07)', borderColor: C.yel, borderW: 4 };
  function mapA(ctx, cam, t, o = {}) { M.draw(ctx, cam, { ...MAPA, t, ...o }); }
  function mapH(ctx, cam, t, o = {}) { M.draw(ctx, cam, { ...MAPH, t, ...o }); }
  function pin(ctx, cam, lon, lat, s, t, t0, o = {}) {
    const [x, y] = M.proj(cam, lon, lat); if (t < t0) return [x, y];
    const col = o.color || C.red, a = clamp(((o.out ?? 1e9) - t) / 0.3); if (a <= 0) return [x, y];
    ctx.save(); ctx.globalAlpha *= a;
    const pr = ((t - t0) % 1.4) / 1.4; K.circ(ctx, x, y, 10 + 46 * pr, null, col, 4 * (1 - pr));
    K.circ(ctx, x, y, 11 * K.pop(t, t0, 0.4), col); K.circ(ctx, x, y, 4, o.dark ? C.ink : '#fff');
    if (s) { const side = o.side || 'right', size = o.size || 26, lx = side === 'right' ? x + 30 : x - 30, al = side === 'right' ? 'left' : 'right', w = K.tw(ctx, s, size, 700, 'JBM', 2), p = ease.outExpo(clamp((t - t0 - 0.1) / 0.35));
      const bx = al === 'left' ? lx - 12 : lx - w - 12; ctx.save(); ctx.beginPath(); ctx.rect(bx, y - size - 8, (w + 24) * p, size + 22); ctx.clip(); ctx.fillStyle = o.plate || 'rgba(17,17,17,0.88)'; ctx.fillRect(bx, y - size - 8, w + 24, size + 22); txt(ctx, s, lx, y + 4, { size, w: 700, fam: 'JBM', color: o.fg || (col === C.yel ? C.yel : C.paper), align: al, ls: 2 }); ctx.restore();
      if (o.sub) txt(ctx, o.sub, lx, y + size + 16, { size: size * 0.72, w: 700, fam: 'JBM', color: o.subColor || C.paper2, align: al, ls: 1.5, alpha: p, shadow: 6 }); }
    ctx.restore(); return [x, y];
  }
  function route(ctx, cam, path, u, o = {}) { const pts = []; for (let i = 0; i <= 90; i++) { const v = i / 90 * (path.length - 1), k = Math.min(path.length - 2, Math.floor(v)), f = v - k; pts.push(M.proj(cam, lerp(path[k][0], path[k + 1][0], f), lerp(path[k][1], path[k + 1][1], f))); } if (o.glow !== false) K.lineP(ctx, pts, o.glowC || 'rgba(255,210,0,0.25)', 16, u); K.lineP(ctx, pts, o.color || C.yel, o.w || 5, u, o.dash); return K.at(pts, u); }
  function burst(ctx, x, y, t, t0, o = {}) { // a hazard-yellow breakup: flash ring + sparks
    if (t < t0) return; const d = t - t0, col = o.color || C.yel;
    const r = ease.outCubic(clamp(d / 0.6)) * (o.r || 120); ctx.save(); ctx.globalAlpha = clamp(1 - d / 1.2); K.circ(ctx, x, y, r, null, col, 6); K.circ(ctx, x, y, r * 0.55, null, '#fff', 3); ctx.restore();
    K.circ(ctx, x, y, 18 * Math.exp(-d * 3) + 6, '#fff');
    for (let i = 0; i < (o.n || 26); i++) { const a = R(i, o.seed || 5) * 6.283, v = (o.r || 120) * (0.6 + R(i, 9) * 1.4), u = ease.outCubic(clamp(d / 1.8)); const ex = x + Math.cos(a) * v * u, ey = y + Math.sin(a) * v * u + 60 * u * u; ctx.save(); ctx.globalAlpha = clamp(1.4 - d / 2.2); K.lineP(ctx, [[x + Math.cos(a) * v * u * 0.6, y + Math.sin(a) * v * u * 0.6 + 30 * u * u], [ex, ey]], col, 3); K.circ(ctx, ex, ey, 4, i % 3 ? col : '#fff'); ctx.restore(); }
  }

  async function init() {
    await Studio.loadFont('JBM', 'engine/fonts/JetBrainsMono-Bold.ttf', '700');
    await Promise.all(PHOTOS.map(async (n) => { IMG[n] = await Studio.loadImage('assets/photos/' + n + '.jpg'); }));
  }
  globalThis.KT = { cap, C, GR, IMG, init, wt, say, board, source, cover, full, print, tapeAt, mono, head, tagR, stampR, card, circle, arrow, under, strike, highlight, pinDot, string, stripes, hazardBars, tagY, warn, credit, scrim, mapA, mapH, pin, route, burst };
})();
