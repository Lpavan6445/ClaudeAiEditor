// Drawing kit for "Not Ours": flat editorial motion graphics. Every function is a pure function of its args and t.
(function () {
  const U = globalThis.U, G = globalThis.G;
  const { clamp, lerp, ease } = U;
  const W = 1920, H = 1080;

  const P = {
    ink: '#16202E', ink2: '#3B4757', paper: '#F3ECDF', cream: '#FBF7EE', sand: '#EED6A4', sand2: '#E2C383', wet: '#C9A86B',
    sea: '#2F86AE', sea2: '#1E6A91', seaDeep: '#174F72', sky: '#8FCBE6', sky2: '#DDEFF3', foam: '#F4FBFB',
    orange: '#CF4E1C', red: '#B8382A', teal: '#14A39A', gold: '#F5B83D', navy: '#1C2C4C', slate: '#2C4467', mid: '#3A587F',
    steel: '#C9CFD6', steel2: '#9AA3AD', steel3: '#E9ECEF', grey: '#8B95A1', mx: '#0E7C4A', us: '#2B4C8C', night: '#1A2742', night2: '#2A3D62',
    land: '#EFE2C4', land2: '#D9C59A', mxLand: '#F7C792',
  };

  // ---------- timing ----------
  const io = (t, a, d = 0.45, e = ease.outCubic) => e(clamp((t - a) / d));
  const vis = (t, a, b, fi = 0.35, fo = 0.35) => Math.min(clamp((t - a) / fi), clamp((b - t) / fo));
  const pop = (t, a, d = 0.42) => (t < a ? 0 : ease.outBack(clamp((t - a) / d), 2.2));
  const hit = (t, a, k = 9) => (t < a ? 0 : Math.exp(-(t - a) * k));
  const R = (i, s = 1) => U.hash(i * 13.37 + s * 101.1);

  // ---------- text ----------
  const FAM = { sans: 'Inter', serif: 'SerifW', serifI: 'SerifI' };
  function txt(ctx, s, x, y, o = {}) {
    const { size = 48, w = 700, fam = 'sans', color = P.ink, align = 'left', base = 'alphabetic', alpha = 1, ls = 0, shadow = 0, maxW, halo } = o;
    if (alpha <= 0.002) return 0;
    ctx.save();
    ctx.globalAlpha *= alpha;
    let sz = size;
    ctx.font = `${w} ${sz}px "${FAM[fam] || fam}"`;
    if (ls) ctx.letterSpacing = `${ls}px`;
    if (maxW) { const mw = ctx.measureText(s).width; if (mw > maxW) { sz = size * maxW / mw; ctx.font = `${w} ${sz}px "${FAM[fam] || fam}"`; } }
    ctx.textAlign = align; ctx.textBaseline = base; ctx.fillStyle = color;
    if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = shadow; ctx.shadowOffsetY = shadow / 4; }
    if (halo) { ctx.save(); ctx.strokeStyle = halo; ctx.lineWidth = sz * 0.22; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.restore(); }
    ctx.fillText(s, x, y);
    const mw = ctx.measureText(s).width;
    ctx.restore();
    return mw;
  }
  function tw(ctx, s, size, w = 700, fam = 'sans', ls = 0) { ctx.save(); ctx.font = `${w} ${size}px "${FAM[fam] || fam}"`; if (ls) ctx.letterSpacing = `${ls}px`; const r = ctx.measureText(s).width; ctx.restore(); return r; }
  // a line that rises out of a mask, word by word (times = one per word, or a start + stagger)
  function rise(ctx, s, x, y, t, t0, o = {}) {
    const { size = 64, stagger = 0.07, d = 0.5, align = 'left', out = 1e9, times } = o;
    const words = s.split(' ');
    const sp = tw(ctx, ' ', size, o.w, o.fam);
    const ws = words.map((q) => tw(ctx, q, size, o.w, o.fam, o.ls));
    const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const fo = clamp((out - t) / 0.3);
    words.forEach((q, i) => {
      const a = times ? times[i] : t0 + i * stagger;
      const p = io(t, a, d, ease.outExpo);
      if (p > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(cx - 20, y - size * 1.15, ws[i] + 40, size * 1.5); ctx.clip();
        txt(ctx, q, cx, y + (1 - p) * size * 1.1, { ...o, size, align: 'left', alpha: (o.alpha ?? 1) * fo });
        ctx.restore();
      }
      cx += ws[i] + sp;
    });
    return total;
  }
  // a word that slams in (scale 1.7 -> 1) with a shake-free punch
  function stamp(ctx, s, x, y, t, t0, o = {}) {
    if (t < t0) return;
    const k = 1 + 0.7 * (1 - ease.outCubic(clamp((t - t0) / 0.16)));
    const a = clamp((t - t0) / 0.06) * (o.alpha ?? 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k);
    txt(ctx, s, 0, 0, { ...o, align: 'center', base: 'middle', alpha: a });
    ctx.restore();
  }
  // label: small caps + accent bar
  function label(ctx, s, x, y, t, t0, o = {}) {
    const { color = P.orange, size = 26, out = 1e9, align = 'left', plate = false } = o;
    let fg = o.fg || P.ink;
    const a = io(t, t0, 0.35) * clamp((out - t) / 0.3);
    if (a <= 0) return;
    const w = tw(ctx, s, size, 800, 'sans', 3);
    const x0 = align === 'center' ? x - w / 2 : x;
    ctx.save(); ctx.globalAlpha *= a;
    if (plate) { fg = P.ink; ctx.fillStyle = 'rgba(246,240,228,0.94)'; ctx.beginPath(); ctx.roundRect(x0 - 24, y - size - 34, w + 48, size + 54, 10); ctx.fill(); }
    ctx.fillStyle = color; ctx.fillRect(x0, y - size - 14, 70 * io(t, t0, 0.5), 5);
    ctx.restore();
    txt(ctx, s, x0 + (1 - a) * 20, y, { size, w: 800, ls: 3, color: fg, alpha: a });
  }
  function chip(ctx, s, x, y, t, t0, o = {}) {
    const { bg = P.ink, fg = '#fff', size = 30, out = 1e9, align = 'center' } = o;
    const p = pop(t, t0) * 1, a = clamp((t - t0) / 0.1) * clamp((out - t) / 0.25);
    if (a <= 0) return;
    const w = tw(ctx, s, size, 800, 'sans', 2) + size * 1.2, h = size * 1.9;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(align === 'center' ? x : x + w / 2, y); ctx.scale(p, p);
    rr(ctx, -w / 2, -h / 2, w, h, h / 2, bg);
    txt(ctx, s, 0, size * 0.36, { size, w: 800, ls: 2, color: fg, align: 'center' });
    ctx.restore();
  }

  // ---------- shapes ----------
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 4) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function circ(ctx, x, y, r, fill, stroke, lw = 4) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function poly(ctx, pts, fill, stroke, lw = 4, closed = true) {
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (closed) ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  function lineP(ctx, pts, color, lw = 4, u = 1, dash) {
    if (u <= 0 || pts.length < 2) return;
    // draw the first fraction u of the polyline
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let left = L * clamp(u);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const f = Math.min(1, left / seg[i - 1]);
      ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= seg[i - 1];
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.stroke(); ctx.setLineDash([]);
  }
  // a quadratic arc as points
  function arcPts(a, b, lift, n = 60) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - lift;
    return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * my + u * u * b[1]]; });
  }
  function at(pts, u) { const i = clamp(u) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(i)), f = i - k; return [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]; }
  function grad(ctx, y0, y1, c0, c1, x0 = 0, x1 = 0) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
  // flat print backgrounds: no glossy gradients, just the mid tone of the two given colours
  function mix(c0, c1, k) { const a = globalThis.INK.parse(c0), b = globalThis.INK.parse(c1); if (!a || !b) return c0; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).slice(0, 3).join(',')})`; }
  function bgGrad(ctx, c0, c1) { ctx.fillStyle = mix(c0, c1, 0.45); ctx.fillRect(-400, -400, W + 800, H + 800); }

  // ---------- scenery ----------
  function sky(ctx, top = P.sky, bot = P.sky2) { bgGrad(ctx, top, bot); }
  function sun(ctx, x, y, r, t) { circ(ctx, x, y, r * 1.8, 'rgba(255,240,200,0.25)'); circ(ctx, x, y, r, '#FFE6A8'); }
  function cloud(ctx, x, y, s, a = 0.9) {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(x, y, 90 * s, 28 * s, 0, 0, 7); ctx.ellipse(x - 40 * s, y - 14 * s, 44 * s, 30 * s, 0, 0, 7); ctx.ellipse(x + 30 * s, y - 22 * s, 54 * s, 38 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  function seaBand(ctx, y, t, o = {}) {
    const { c1 = P.sea, c2 = P.sea2, x0 = -200, x1 = W + 200, amp = 8 } = o;
    ctx.fillStyle = grad(ctx, y, y + 260, c1, c2); ctx.fillRect(x0, y, x1 - x0, 1400);
    // glints
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff';
    for (let i = 0; i < 26; i++) { const gx = x0 + ((R(i, 3) * (x1 - x0) + t * 30 * (0.5 + R(i, 4))) % (x1 - x0)); const gy = y + 20 + R(i, 5) * 220; ctx.fillRect(gx, gy, 30 + R(i, 6) * 60, 3); }
    ctx.restore();
  }
  // beach seen from the side: sand + rolling surf line
  function beach(ctx, t, o = {}) {
    const { horizon = 560, shore = 720, x0 = -300, x1 = W + 300, night = false } = o;
    seaBand(ctx, horizon, t, night ? { c1: '#22446A', c2: '#1A3556' } : {});
    // surf: three wave crests moving in
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.28 + k / 3) % 1);
      const y = lerp(horizon + 40, shore - 6, ease.inQuad(ph));
      const a = Math.sin(ph * Math.PI) * 0.9;
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
      for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + t * 1.5 + k) * 6);
      ctx.strokeStyle = night ? 'rgba(220,235,255,0.6)' : P.foam; ctx.lineWidth = 5 + 6 * ph; ctx.stroke(); ctx.restore();
    }
    // wet sand + sand
    const sw = Math.sin(t * 1.1) * 10;
    ctx.beginPath(); ctx.moveTo(x0, shore + sw);
    for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, shore + sw + Math.sin(x * 0.006 + t * 0.8) * 10);
    ctx.lineTo(x1, H + 400); ctx.lineTo(x0, H + 400); ctx.closePath();
    ctx.fillStyle = night ? '#7E7568' : P.wet; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, shore + 40);
    for (let x = x0; x <= x1; x += 40) ctx.lineTo(x, shore + 40 + Math.sin(x * 0.004 + 1) * 14);
    ctx.lineTo(x1, H + 400); ctx.lineTo(x0, H + 400); ctx.closePath();
    ctx.fillStyle = night ? '#9C917F' : P.sand; ctx.fill();
    // grain dots
    ctx.fillStyle = night ? 'rgba(0,0,0,0.12)' : 'rgba(150,110,50,0.18)';
    for (let i = 0; i < 140; i++) ctx.fillRect(x0 + R(i, 7) * (x1 - x0), shore + 60 + R(i, 8) * (H - shore), 4, 3);
  }

  // ---------- objects ----------
  // Starship + Super Heavy (full stack), base at (x, y), height ~ 620*s. flame: 0..1
  function starship(ctx, x, y, s, o = {}) {
    const { flame = 0, t = 0, ship = true, booster = true, tiles = true } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    const w = 60;
    if (flame > 0) plume(ctx, 0, 0, flame, t, w);
    const body = (y0, y1) => { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#9AA3AD'); g.addColorStop(0.35, '#F1F3F5'); g.addColorStop(0.6, '#D3D8DE'); g.addColorStop(1, '#8D96A1'); ctx.fillStyle = g; ctx.fillRect(-w / 2, y0, w, y1 - y0); };
    if (booster) {
      body(-330, -6);
      ctx.fillStyle = '#5E6873'; ctx.fillRect(-w / 2 - 2, -14, w + 4, 14); // engines skirt
      for (let i = -2; i <= 2; i++) circ(ctx, i * 11, 2, 5, '#3B434C');
      // grid fins
      ctx.fillStyle = '#6B7580'; ctx.fillRect(-w / 2 - 16, -318, 16, 22); ctx.fillRect(w / 2, -318, 16, 22);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.moveTo(-w / 2, -330 + k * 46); ctx.lineTo(w / 2, -330 + k * 46); ctx.stroke(); }
      ctx.fillStyle = '#3B434C'; ctx.fillRect(-w / 2, -338, w, 8); // hot-stage ring
    }
    if (ship) {
      const b = booster ? -338 : 0;
      body(b - 250, b);
      if (tiles) { ctx.fillStyle = '#20262D'; ctx.fillRect(-w / 2, b - 250, w * 0.38, 250); }
      // nose
      ctx.beginPath(); ctx.moveTo(-w / 2, b - 250); ctx.quadraticCurveTo(-w / 2, b - 330, 0, b - 345); ctx.quadraticCurveTo(w / 2, b - 330, w / 2, b - 250); ctx.closePath();
      const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#9AA3AD'); g.addColorStop(0.4, '#F1F3F5'); g.addColorStop(1, '#8D96A1'); ctx.fillStyle = g; ctx.fill();
      // flaps
      poly(ctx, [[-w / 2, b - 300], [-w / 2 - 18, b - 285], [-w / 2 - 18, b - 262], [-w / 2, b - 270]], '#2A3038');
      poly(ctx, [[w / 2, b - 300], [w / 2 + 18, b - 285], [w / 2 + 18, b - 262], [w / 2, b - 270]], '#2A3038');
      poly(ctx, [[-w / 2, b - 60], [-w / 2 - 26, b - 30], [-w / 2 - 26, b], [-w / 2, b - 10]], '#2A3038');
      poly(ctx, [[w / 2, b - 60], [w / 2 + 26, b - 30], [w / 2 + 26, b], [w / 2, b - 10]], '#2A3038');
    }
    ctx.restore();
  }
  function plume(ctx, x, y, k, t, w = 60) {
    const L = 260 * k;
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 4; i++) {
      const f = 1 - i * 0.22, fl = 1 + 0.08 * U.noise1(t * 20 + i, 9);
      const g = ctx.createLinearGradient(0, 0, 0, L * f * fl);
      g.addColorStop(0, ['#FFFFFF', '#FFF4C2', '#FFC14D', '#FF7A1A'][i]); g.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.45 * (1 - i * 0.12), 0);
      ctx.quadraticCurveTo(-w * 0.7 * f, L * f * 0.5, 0, L * f * fl); ctx.quadraticCurveTo(w * 0.7 * f, L * f * 0.5, w * 0.45 * (1 - i * 0.12), 0); ctx.fill();
    }
    ctx.restore();
  }
  function smoke(ctx, x, y, t, t0, o = {}) {
    const { n = 18, spread = 380, rise = 60, color = '#F2EFEA', seed = 1, life = 3 } = o;
    if (t < t0) return;
    const u = clamp((t - t0) / life);
    for (let i = 0; i < n; i++) {
      const dir = (R(i, seed) - 0.5) * 2, r = (60 + 80 * R(i, seed + 1)) * (0.4 + u * 1.2);
      const px = x + dir * spread * ease.outCubic(u) * (0.4 + R(i, seed + 2)), py = y - rise * u * R(i, seed + 3) - Math.abs(dir) * 20;
      circ(ctx, px, py, r, color);
      ctx.save(); ctx.globalAlpha = 0.25; circ(ctx, px + r * 0.2, py + r * 0.25, r * 0.8, '#B9B3AA'); ctx.restore();
    }
  }
  // explosion: flash, fireball, flying shards
  function boom(ctx, x, y, t, t0, s = 1, seed = 3) {
    if (t < t0) return;
    const d = t - t0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const fl = Math.exp(-d * 6);
    circ(ctx, 0, 0, 40 + 600 * ease.outCubic(clamp(d / 0.35)), `rgba(255,250,230,${0.85 * fl})`);
    const fb = ease.outCubic(clamp(d / 0.5)), fa = clamp(1.4 - d * 0.6);
    if (fa > 0) {
      ctx.globalAlpha = fa;
      circ(ctx, 0, -d * 20, 150 * fb, '#FF7A1A'); circ(ctx, 10, -10 - d * 25, 110 * fb, '#FFB23D'); circ(ctx, -12, -6 - d * 25, 60 * fb, '#FFF0B8');
      for (let i = 0; i < 9; i++) { const a = R(i, seed) * 7, r = 140 + 60 * R(i, seed + 1); circ(ctx, Math.cos(a) * r * fb, Math.sin(a) * r * fb * 0.7 - d * 30, 70 * fb * (0.6 + R(i, seed + 2) * 0.6), `rgba(70,70,78,${0.55 * fa})`); }
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 26; i++) {
      const a = R(i, seed + 5) * Math.PI * 2, v = 380 + 520 * R(i, seed + 6);
      const px = Math.cos(a) * v * d, py = Math.sin(a) * v * d + 260 * d * d;
      ctx.save(); ctx.translate(px, py); ctx.rotate(d * 8 * (R(i, seed + 7) - 0.5));
      ctx.fillStyle = i % 3 ? '#D7DCE1' : '#3A424B'; ctx.globalAlpha = clamp(2 - d * 0.7);
      ctx.fillRect(-8, -4, 16 + 10 * R(i, seed + 8), 8); ctx.restore();
    }
    ctx.restore();
  }
  // a broken plastic piece with optional "SpaceX" print and bite notches (bites: 0..1 highlight)
  const fragCache = {};
  function fragment(ctx, x, y, s, o = {}) {
    const { rot = 0, label: lab = 'SpaceX', labelU = 1, bites = 0, color = '#EDEFF0', shade = '#C8CDD2' } = o;
    const key = `${lab}|${color}`;
    if (!fragCache[key]) {
      const c = document.createElement('canvas'); c.width = 900; c.height = 600; const g = c.getContext('2d');
      const pts = [[60, 210], [180, 90], [420, 70], [600, 120], [820, 100], [860, 300], [790, 470], [520, 520], [300, 500], [110, 430]];
      g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
      const gr = g.createLinearGradient(0, 60, 0, 520); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, shade); g.fillStyle = gr; g.fill();
      g.strokeStyle = '#9EA6AE'; g.lineWidth = 6; g.stroke();
      // scuffs
      g.strokeStyle = 'rgba(110,100,80,0.25)'; g.lineWidth = 3;
      for (let i = 0; i < 30; i++) { const a = 120 + R(i, 40) * 660, b = 120 + R(i, 41) * 360; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 20 + R(i, 42) * 50, b + (R(i, 43) - 0.5) * 12); g.stroke(); }
      // bite notches along the bottom edge (cut out)
      g.globalCompositeOperation = 'destination-out';
      for (const [a, b, r] of [[560, 528, 34], [618, 512, 30], [672, 498, 26], [715, 487, 22]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      c.pts = pts; fragCache[key] = c;
    }
    const c = fragCache[key];
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.drawImage(c, -450, -300); ctx.restore();
    if (lab && labelU > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -150, 600 * labelU, 220); ctx.clip();
      txt(ctx, lab, -2, 40, { size: 150, w: 800, color: '#1B2633', align: 'center', ls: -2 });
      ctx.restore();
    }
    if (bites > 0) {
      for (const [k, [a, b, r]] of [[560, 528, 34], [618, 512, 30], [672, 498, 26], [715, 487, 22]].entries()) {
        const p = io(bites * 4, k, 1);
        if (p > 0) { ctx.beginPath(); ctx.arc(a - 450, b - 300, (r + 16) * ease.outBack(p), 0, 7); ctx.strokeStyle = P.orange; ctx.lineWidth = 7; ctx.stroke(); }
      }
    }
    ctx.restore();
  }
  // top view sea turtle, heading = rot (0 = facing right)
  function turtle(ctx, x, y, s, o = {}) {
    const { rot = 0, t = 0, shell = '#6E7B4A', skin = '#B7B48A', swim = 1, alpha = 1, mono } = o;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const f = Math.sin(t * 4 * swim) * 0.45;
    const sk = mono || skin, sh = mono || shell;
    const flip = (px, py, a, L, wd) => { ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(L / 2, 0, L / 2, wd, 0, 0, 7); ctx.fillStyle = sk; ctx.fill(); ctx.restore(); };
    flip(30, -42, -1.2 - f, 110, 22); flip(30, 42, 1.2 + f, 110, 22); flip(-55, -34, -2.4 + f * 0.6, 60, 16); flip(-55, 34, 2.4 - f * 0.6, 60, 16);
    ctx.beginPath(); ctx.ellipse(95, 0, 34, 26, 0, 0, 7); ctx.fillStyle = sk; ctx.fill();
    if (!mono) { circ(ctx, 110, -12, 5, '#1B1B1B'); circ(ctx, 110, 12, 5, '#1B1B1B'); }
    ctx.beginPath(); ctx.ellipse(0, 0, 84, 70, 0, 0, 7); ctx.fillStyle = sh; ctx.fill();
    if (!mono) {
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4;
      for (const [a, b] of [[-30, 0], [20, 0], [-5, -38], [-5, 38]]) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; ctx.lineTo(a + Math.cos(an) * 26, b + Math.sin(an) * 22); } ctx.closePath(); ctx.stroke(); }
    }
    ctx.restore();
  }
  function dolphin(ctx, x, y, s, color = '#6D7C8A', rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(-170, 4); ctx.quadraticCurveTo(-60, -52, 70, -44); // back
    ctx.quadraticCurveTo(130, -42, 150, -14); // melon (rounded forehead)
    ctx.lineTo(225, -4); ctx.quadraticCurveTo(232, 2, 222, 6); // beak
    ctx.lineTo(150, 10); ctx.quadraticCurveTo(40, 44, -170, 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, -44); ctx.quadraticCurveTo(10, -92, 52, -98); ctx.quadraticCurveTo(28, -70, 40, -42); ctx.fill(); // curved dorsal fin
    ctx.beginPath(); ctx.moveTo(-160, 6); ctx.quadraticCurveTo(-200, -30, -235, -26); ctx.quadraticCurveTo(-205, 6, -235, 38); ctx.quadraticCurveTo(-200, 40, -160, 8); ctx.fill(); // flukes
    ctx.beginPath(); ctx.moveTo(70, 22); ctx.quadraticCurveTo(50, 60, 20, 66); ctx.quadraticCurveTo(40, 40, 40, 20); ctx.fill();
    circ(ctx, 152, -10, 5, 'rgba(0,0,0,0.45)');
    ctx.restore();
  }
  function plane(ctx, x, y, s, rot = 0, color = '#FFFFFF', alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 34, 6, 0, 0, 7); ctx.fill();
    poly(ctx, [[6, 0], [-10, -34], [-18, -34], [-6, 0], [-18, 34], [-10, 34]], color);
    poly(ctx, [[-26, 0], [-34, -13], [-38, -13], [-33, 0], [-38, 13], [-34, 13]], color);
    ctx.restore();
  }
  function person(ctx, x, y, s, o = {}) { // simple flat figure (for crowds, voters)
    const { color = P.ink2, head = '#E0B48C', alpha = 1, bag } = o;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -22, -70, 44, 70, 18, color); circ(ctx, 0, -92, 18, head);
    if (bag) { rr(ctx, 18, -40, 26, 36, 8, bag); }
    ctx.restore();
  }
  function flagMX(ctx, x, y, w, wave = 0, t = 0) {
    const h = w * 0.57, c = ['#0E7C4A', '#FFFFFF', '#CE2B37'];
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x + w / 3 * i + (w / 3) * k / 10; ctx.lineTo(xx, y + Math.sin(xx * 0.03 + t * 4) * wave); } for (let k = 10; k >= 0; k--) { const xx = x + w / 3 * i + (w / 3) * k / 10; ctx.lineTo(xx, y + h + Math.sin(xx * 0.03 + t * 4) * wave); } ctx.closePath(); ctx.fillStyle = c[i]; ctx.fill(); }
    circ(ctx, x + w / 2, y + h / 2, h * 0.16, '#B9873C');
  }
  function flagUS(ctx, x, y, w) {
    const h = w * 0.53;
    for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : '#C8323E'; ctx.fillRect(x, y + h * i / 13, w, h / 13 + 0.5); }
    ctx.fillStyle = '#2B3F7E'; ctx.fillRect(x, y, w * 0.4, h * 7 / 13);
    ctx.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) circ(ctx, x + w * 0.05 + c * w * 0.075, y + h * 0.07 + r * h * 0.12, w * 0.012, '#fff');
  }
  function doc(ctx, x, y, w, h, o = {}) { // a paper page with text lines
    const { rot = 0, lines = 9, title, stamp: st, color = '#FFFFFF', alpha = 1 } = o;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rr(ctx, -w / 2, -h / 2, w, h, 6, color); ctx.restore();
    if (title) txt(ctx, title, -w / 2 + w * 0.1, -h / 2 + h * 0.13, { size: w * 0.075, w: 800, color: P.ink });
    for (let i = 0; i < lines; i++) { ctx.fillStyle = '#D5D9DE'; ctx.fillRect(-w / 2 + w * 0.1, -h / 2 + h * 0.22 + i * h * 0.075, w * (0.8 - (i % 3 === 2 ? 0.25 : 0)), h * 0.025); }
    ctx.restore();
  }
  function building(ctx, x, y, s, o = {}) { // neoclassical government building
    const { color = '#E9E4D8', ink = '#5D6670', label: lab, dome } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -150, -24, 300, 24, 2, ink);
    for (let i = 0; i < 6; i++) rr(ctx, -125 + i * 50, -150, 24, 126, 3, color);
    rr(ctx, -140, -170, 280, 22, 2, color);
    poly(ctx, [[-150, -170], [0, -240], [150, -170]], color);
    if (dome) { ctx.beginPath(); ctx.arc(0, -240, 70, Math.PI, 0); ctx.fillStyle = color; ctx.fill(); rr(ctx, -10, -350, 20, 44, 6, color); }
    if (lab) txt(ctx, lab, 0, 46, { size: 30, w: 800, color: o.labelColor || '#fff', align: 'center', ls: 2 });
    ctx.restore();
  }
  function tower(ctx, x, y, s, o = {}) { // launch tower with "chopsticks"
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const c = o.color || '#3E4650';
    ctx.fillStyle = c; ctx.fillRect(-28, -720, 56, 720);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.moveTo(-28, -k * 40); ctx.lineTo(28, -k * 40 - 40); ctx.moveTo(28, -k * 40); ctx.lineTo(-28, -k * 40 - 40); ctx.stroke(); }
    ctx.fillStyle = c; ctx.fillRect(28, -470, 130, 16); ctx.fillRect(28, -430, 130, 16);
    rr(ctx, -110, -14, 220, 14, 3, '#2B3138');
    ctx.restore();
  }
  function lock(ctx, x, y, s, closed = 1, color = P.ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, -40 - (1 - closed) * 26, 34, Math.PI, 0); ctx.lineWidth = 16; ctx.strokeStyle = color; ctx.stroke();
    if (closed < 1) { ctx.beginPath(); ctx.moveTo(34, -40 - (1 - closed) * 26); ctx.lineTo(34, -40); ctx.stroke(); }
    rr(ctx, -52, -40, 104, 80, 12, color); circ(ctx, 0, -2, 10, '#fff');
    ctx.restore();
  }
  function calendar(ctx, x, y, s, top, big, sub, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rr(ctx, -130, -150, 260, 300, 18, '#fff'); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-130, -150, 260, 80, [18, 18, 0, 0]); ctx.fillStyle = o.color || P.red; ctx.fill();
    txt(ctx, top, 0, -96, { size: 38, w: 800, color: '#fff', align: 'center', ls: 3 });
    txt(ctx, big, 0, 50, { size: 130, w: 800, color: P.ink, align: 'center' });
    if (sub) txt(ctx, sub, 0, 115, { size: 34, w: 700, color: P.grey, align: 'center' });
    ctx.restore();
  }
  function iconFlask(ctx, x, y, s, color = P.teal) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    poly(ctx, [[-22, -90], [22, -90], [22, -30], [70, 60], [-70, 60], [-22, -30]], null, color, 12);
    poly(ctx, [[-44, 10], [44, 10], [70, 60], [-70, 60]], color);
    ctx.restore();
  }
  function check(ctx, x, y, s, u, color = P.teal) { if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineP(ctx, [[-40, 0], [-10, 30], [45, -35]], color, 16, u); ctx.restore(); }
  function cross(ctx, x, y, s, u, color = P.red, lw = 16) { if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineP(ctx, [[-40, -40], [40, 40]], color, lw, u * 2); lineP(ctx, [[40, -40], [-40, 40]], color, lw, u * 2 - 1); ctx.restore(); }
  function boat(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.rotate(Math.sin(t * 1.6) * 0.04); ctx.scale(s, s);
    poly(ctx, [[-120, -30], [130, -30], [100, 20], [-95, 20]], '#D9573B'); rr(ctx, -120, -38, 250, 12, 3, '#F4EFE6');
    rr(ctx, -40, -100, 70, 62, 6, '#F4EFE6'); rr(ctx, -30, -90, 20, 18, 3, '#7CB7D3');
    lineP(ctx, [[60, -38], [60, -130]], '#5A4A3A', 6); lineP(ctx, [[60, -130], [170, 40]], '#5A4A3A', 3);
    ctx.restore();
  }
  function truck(ctx, x, y, s, t, color = '#F4EFE6') {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -150, -110, 190, 100, 8, color); rr(ctx, 40, -80, 80, 70, 10, P.slate); rr(ctx, 62, -72, 44, 26, 4, '#9FD0E8');
    for (const wx of [-100, 80]) { circ(ctx, wx, -6, 26, '#22282F'); circ(ctx, wx, -6, 10, '#9AA3AD'); }
    ctx.restore();
  }
  function hourglass(ctx, x, y, s, u) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -70, -110, 140, 14, 4, P.ink); rr(ctx, -70, 96, 140, 14, 4, P.ink);
    poly(ctx, [[-55, -96], [55, -96], [8, 0], [55, 96], [-55, 96], [-8, 0]], 'rgba(255,255,255,0.6)', P.ink, 6);
    poly(ctx, [[-50 * (1 - u), -90 + 80 * u], [50 * (1 - u), -90 + 80 * u], [6, 0], [-6, 0]], P.gold);
    poly(ctx, [[-50, 90], [50, 90], [50 * (1 - u * 0.6) * u, 90 - 70 * u], [-50 * (1 - u * 0.6) * u, 90 - 70 * u]], P.gold);
    ctx.restore();
  }
  function clockFace(ctx, x, y, r, t, speed = 1) {
    circ(ctx, x, y, r, '#fff', P.ink, 10);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; lineP(ctx, [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], P.ink, 6); }
    const a1 = t * speed * 2 - Math.PI / 2, a2 = t * speed / 6 - Math.PI / 2;
    lineP(ctx, [[x, y], [x + Math.cos(a1) * r * 0.72, y + Math.sin(a1) * r * 0.72]], P.red, 8);
    lineP(ctx, [[x, y], [x + Math.cos(a2) * r * 0.5, y + Math.sin(a2) * r * 0.5]], P.ink, 12);
    circ(ctx, x, y, 12, P.ink);
  }
  function hatchling(ctx, x, y, s, rot, t, seed) { turtle(ctx, x, y, s, { rot, t: t + seed, swim: 2.2, shell: '#4F4A3A', skin: '#6F6852' }); }
  function debrisPiece(ctx, x, y, s, rot, kind, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (kind === 0) { rr(ctx, -60, -18, 120, 36, 6, color || '#D7DCE1'); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(-60, 6, 120, 12); }
    else if (kind === 1) { poly(ctx, [[-40, -30], [45, -24], [30, 30], [-50, 22]], color || '#20262D'); }
    else if (kind === 2) { ctx.beginPath(); ctx.arc(0, 0, 46, 0.2, Math.PI - 0.2); ctx.lineWidth = 18; ctx.strokeStyle = color || '#B9C0C8'; ctx.stroke(); }
    else { poly(ctx, [[-30, -40], [35, -30], [44, 30], [-36, 38]], color || '#E9EDF0'); lineP(ctx, [[-20, -10], [25, -6]], 'rgba(0,0,0,0.25)', 4); }
    ctx.restore();
  }
  function vignette(ctx, a = 0.35) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function flashScreen(ctx, t, t0, a = 0.8, k = 10, color = '255,255,255') { const v = hit(t, t0, k) * a; if (v > 0.003) { ctx.fillStyle = `rgba(${color},${v})`; ctx.fillRect(-500, -500, W + 1000, H + 1000); } }
  function shake(t, list) { let x = 0, y = 0; for (const [t0, amp, dec = 6] of list) { if (t >= t0) { const a = amp * Math.exp(-(t - t0) * dec); x += U.noise1(t * 30, 11 + t0) * a; y += U.noise1(t * 30, 23 + t0) * a; } } return [x, y]; }

  // generic camera: keys [[t, x, y, zoom]] -> the point (x, y) is centred on screen at that zoom
  function camKeys(t, keys) {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = ease.inOutCubic(clamp((t - a[0]) / (b[0] - a[0]))); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
    return keys[keys.length - 1].slice(1);
  }
  function applyCam(ctx, [x, y, z]) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y); }
  // a lower-third caption on an ink plate, for text over maps and busy pictures
  function cap(ctx, s, x, y, t, t0, o = {}) {
    const { size = 46, out = 1e9 } = o;
    const a = io(t, t0 - 0.1, 0.3) * clamp((out + 0.25 - t) / 0.3);
    if (a <= 0) return;
    const w = tw(ctx, s, size, 800, 'sans', 0);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(26,24,21,0.86)'; ctx.beginPath(); ctx.roundRect(x - 30, y - size - 24, w + 60, size + 50, 10); ctx.fill(); ctx.restore();
    rise(ctx, s, x, y, t, t0, { size, w: 800, color: '#F6F0E4', out });
  }
  globalThis.K = { cap, camKeys, applyCam, P, W, H, io, vis, pop, hit, R, txt, tw, rise, stamp, label, chip, rr, circ, poly, lineP, arcPts, at, grad, bgGrad, sky, sun, cloud, seaBand, beach,
    starship, plume, smoke, boom, fragment, turtle, dolphin, plane, person, flagMX, flagUS, doc, building, tower, lock, calendar, iconFlask, check, cross, boat, truck,
    hourglass, clockFace, hatchling, debrisPiece, vignette, flashScreen, shake };
})();
