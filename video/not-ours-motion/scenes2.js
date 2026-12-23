// Scenes: chapter 2 (WHAT GOES UP) and chapter 3 (THE BEACH)
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, SC = globalThis.SCN;
  const { clamp, lerp, ease } = U;
  const { P, W, H, io, vis, pop, hit, R, txt, rise, stamp, label, chip, rr, circ, poly, lineP, arcPts, at } = K;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const MORE = (globalThis.SHOTS_MORE = globalThis.SHOTS_MORE || []);
  const SB = [-97.157, 25.997], BAG = [-97.15, 25.935];

  // ================= CHAPTER 2: WHAT GOES UP =================
  SC.test2 = (ctx, t) => {
    const t0 = CH.c2.start - 0.3;
    K.bgGrad(ctx, '#EEF3F6', '#D5E1E9');
    const [sx, sy] = K.shake(t, [[ev.fail, 22, 4]]);
    ctx.save(); ctx.translate(sx, sy);
    // clipboard checklist
    const cb = pop(t, t0 + 0.3, 0.5);
    ctx.save(); ctx.translate(560, 600); ctx.rotate(-0.04); ctx.scale(cb, cb);
    rr(ctx, -230, -300, 460, 600, 22, '#fff', '#C9D3DB', 4); rr(ctx, -80, -320, 160, 44, 10, P.ink2);
    txt(ctx, 'TEST FLIGHT', -170, -210, { size: 40, w: 800, ls: 3, color: P.ink });
    const items = ['Liftoff', 'Stage separation', 'Engines relight', 'Re-entry'];
    items.forEach((s, i) => { const a = io(t, t0 + 0.7 + i * 0.35, 0.3); rr(ctx, -170, -150 + i * 100, 44, 44, 8, null, P.ink2, 4); txt(ctx, s, -100, -116 + i * 100, { size: 34, w: 700, color: P.ink, alpha: a }); if (i < 2) K.check(ctx, -148, -128 + i * 100, 0.5, io(t, t0 + 0.9 + i * 0.35, 0.3)); else K.cross(ctx, -148, -128 + i * 100, 0.45, io(t, ev.fail + 0.05 * i, 0.25)); });
    ctx.restore();
    // a rocket rises and breaks apart on "fail"
    const up = clamp((t - t0) / (ev.fail - t0));
    if (t < ev.fail) K.starship(ctx, 1320, 980 - ease.inQuad(up) * 360, 0.75, { flame: 1, t });
    K.boom(ctx, 1320, 520, t, ev.fail, 1.1, 5);
    ctx.restore();
    K.flashScreen(ctx, t, ev.fail, 0.7, 9);
    SC.chapterCard(ctx, t, t0 + 0.1, 2, 'WHAT GOES UP');
    rise(ctx, 'Starship is a test programme,', 120, 240, t, Wt('c2', 'starship'), { size: 50, w: 800, color: P.ink });
    stamp(ctx, 'and tests fail.', 470, 330, t, ev.fail, { size: 80, w: 600, fam: 'serif', color: P.red });
  };
  MORE.push((sh) => sh(CH.c2.start - 0.3, SC.test2, 'whip'));

  const F7 = [[-97.157, 25.997], [-90, 25.4], [-83, 24.6], [-77.5, 23.6], [-72.6, 22.4]];
  const F8 = [[-97.157, 25.997], [-90, 25.6], [-84, 25.6], [-79.6, 25.9]];
  function trail(ctx, cam, path, u, color = '#fff') {
    const pts = []; for (let i = 0; i <= 80; i++) { const v = i / 80 * (path.length - 1), k = Math.min(path.length - 2, Math.floor(v)), f = v - k; pts.push(M.proj(cam, lerp(path[k][0], path[k + 1][0], f), lerp(path[k][1], path[k + 1][1], f))); }
    lineP(ctx, pts, 'rgba(255,255,255,0.35)', 12, u); lineP(ctx, pts, color, 5, u);
    return at(pts, u);
  }
  function debrisFan(ctx, x, y, t, t0, seed, n = 30, len = 220, dir = 0.35) {
    if (t < t0) return;
    const d = t - t0;
    for (let i = 0; i < n; i++) {
      const a = dir + (R(i, seed) - 0.5) * 0.9, v = len * (0.4 + R(i, seed + 1)), u = ease.outCubic(clamp(d / 2.2));
      const ex = x + Math.cos(a) * v * u, ey = y + Math.sin(a) * v * u + 40 * u * u;
      lineP(ctx, [[x + Math.cos(a) * v * u * 0.5, y + Math.sin(a) * v * u * 0.5], [ex, ey]], `rgba(255,190,120,${0.5 * (1 - u * 0.6)})`, 2);
      circ(ctx, ex, ey, 3.5, i % 3 ? '#FFE2B8' : '#FFFFFF');
    }
  }
  SC.flight7 = (ctx, t) => {
    const t0 = ev.january - 0.3;
    const cam = M.cam(t, [[t0, -88, 24.5, 46], [ev.broke, -84, 23.6, 52], [ev.planes + 0.3, -77, 23.2, 70], [ev.turks + 1.6, -74, 22.6, 92]]);
    M.draw(ctx, cam, { t, hl: { Cuba: { color: '#EAD7AE' } } });
    M.place(ctx, cam, -87.2, 25.6, 'GULF OF MEXICO', t, t0, { italic: true, size: 40, color: '#E4F2F7', halo: 'rgba(0,0,0,0)' });
    M.place(ctx, cam, -78.8, 21.9, 'CUBA', t, t0, { size: 30 });
    M.place(ctx, cam, -81.5, 29.5, 'FLORIDA', t, t0, { size: 30 });
    const u = io(t, t0 + 0.2, ev.broke - t0 - 0.2, ease.inOutQuad);
    const [hx, hy] = trail(ctx, cam, F7, u);
    if (t < ev.broke) { circ(ctx, hx, hy, 12, '#fff'); circ(ctx, hx, hy, 24, 'rgba(255,255,255,0.3)'); }
    const [bx, by] = M.proj(cam, ...F7[4]);
    K.boom(ctx, bx, by, t, ev.broke, 0.22, 7);
    debrisFan(ctx, bx, by, t, ev.broke, 21, 36, 320, 0.2);
    // planes turning around
    const pl = [[-75.5, 26.2, 0.3], [-73.5, 25.0, 0.6], [-77.8, 21.2, -0.4], [-71.5, 24.2, 2.6], [-79.5, 23.0, 0.1]];
    pl.forEach(([lo, la, h], i) => {
      const a0 = ev.planes - 0.5 + i * 0.15; if (t < a0 - 0.4) return;
      const turn = io(t, a0 + 0.4, 0.9, ease.inOutCubic), [px, py] = M.proj(cam, lo, la);
      const fwd = (t - a0) * 30 * (1 - turn) - turn * (t - a0 - 0.4) * 30;
      const head = h + turn * Math.PI;
      K.plane(ctx, px + Math.cos(h) * fwd, py + Math.sin(h) * fwd, 0.8, head, '#fff', io(t, a0 - 0.4, 0.4));
      if (turn > 0.05 && turn < 0.98) { ctx.save(); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(px + Math.cos(h) * 16, py + Math.sin(h) * 16, 26, h - Math.PI / 2, h - Math.PI / 2 + Math.PI * turn); ctx.strokeStyle = P.gold; ctx.lineWidth = 4; ctx.setLineDash([8, 8]); ctx.stroke(); ctx.restore(); }
    });
    const tk = M.pin(ctx, cam, -71.8, 21.75, 'Turks and Caicos', t, ev.turks, { color: P.orange, side: 'right', size: 36 });
    for (let i = 0; i < 10; i++) { const a = io(t, ev.turks + 0.3 + i * 0.07, 0.6, ease.inQuad); if (a > 0 && a < 1) circ(ctx, tk[0] + (R(i, 31) - 0.5) * 120, lerp(tk[1] - 260, tk[1] + (R(i, 32) - 0.5) * 40, a), 4, '#FFE2B8'); }
    chip(ctx, 'JANUARY 2025', 260, 140, t, ev.january, { bg: P.ink, size: 30 });
    K.cap(ctx, 'Broke apart over the Caribbean.', 120, 990, t, ev.broke - 0.2, { size: 46, out: ev.planes - 0.2 });
    K.cap(ctx, 'Air traffic controllers turned planes around.', 120, 990, t, ev.planes - 0.4, { size: 46, out: ev.turks - 0.2 });
    K.cap(ctx, 'Debris landed on Turks and Caicos.', 120, 990, t, ev.turks - 0.1, { size: 46 });
  };
  MORE.push((sh) => sh(ev.january - 0.35, SC.flight7, 'zoom'));

  SC.march2 = (ctx, t) => {
    const t0 = ev.march - 0.3;
    const cam = M.cam(t, [[t0, -86, 25.3, 52], [ev.happened + 1, -84, 25.4, 56]]);
    M.draw(ctx, cam, { t });
    M.place(ctx, cam, -81.5, 29.5, 'FLORIDA', t, t0, { size: 30 });
    M.place(ctx, cam, -88.5, 24.0, 'GULF OF MEXICO', t, t0, { italic: true, size: 40, color: '#E4F2F7', halo: 'rgba(0,0,0,0)' });
    ctx.save(); ctx.globalAlpha = 0.45; trail(ctx, cam, F7.slice(0, 4), 1, '#BFD8E6'); ctx.restore();
    const u = io(t, t0 + 0.1, ev.happened - t0 - 0.1, ease.inOutQuad);
    const [hx, hy] = trail(ctx, cam, F8, u);
    if (t < ev.happened) circ(ctx, hx, hy, 12, '#fff');
    const [bx, by] = M.proj(cam, ...F8[3]);
    K.boom(ctx, bx, by, t, ev.happened, 0.22, 9);
    debrisFan(ctx, bx, by, t, ev.happened, 41, 36, 260, 0.6);
    chip(ctx, 'MARCH 2025', 230, 140, t, ev.march, { bg: P.ink, size: 30 });
    // the numbers panel
    const pa = io(t, ev.twenty - 0.3, 0.45, ease.outExpo);
    if (pa > 0) {
      ctx.save(); ctx.translate((1 - pa) * 700, 0);
      rr(ctx, 1180, 300, 640, 560, 28, 'rgba(250,247,240,0.96)');
      globalThis.Data.counter(ctx, { x: 1250, y: 450, from: 0, to: 28, t, t0: ev.twenty, t1: ev.twenty + 0.9, size: 130, color: P.orange, align: 'left', fam: 'Inter', weight: 800 });
      txt(ctx, 'flights diverted', 1450, 440, { size: 40, w: 800, color: P.ink });
      for (let i = 0; i < 28; i++) { const a = io(t, ev.twenty + i * 0.03, 0.4); K.plane(ctx, 1260 + (i % 14) * 38, 500 + Math.floor(i / 14) * 40 - a * 0, 0.45, -Math.PI / 2 + a * 1.2, P.orange, a); }
      if (t > ev.forty - 0.2) {
        globalThis.Data.counter(ctx, { x: 1250, y: 720, from: 0, to: 40, t, t0: ev.forty, t1: ev.forty + 0.9, size: 130, color: P.slate, align: 'left', fam: 'Inter', weight: 800 });
        txt(ctx, 'more held in the air', 1450, 710, { size: 40, w: 800, color: P.ink });
        for (let i = 0; i < 40; i++) { const a = io(t, ev.forty + i * 0.02, 0.3); const ang = t * 1.5 + i; K.plane(ctx, 1290 + (i % 20) * 26 + Math.cos(ang) * 5, 780 + Math.floor(i / 20) * 34 + Math.sin(ang) * 5, 0.32, ang + Math.PI / 2, P.slate, a); }
      }
      ctx.restore();
    }
    K.cap(ctx, 'It happened again.', 120, 990, t, ev.happened - 0.2, { size: 50 });
  };
  MORE.push((sh) => sh(ev.march - 0.35, SC.march2, 'whip'));

  SC.nov2 = (ctx, t) => {
    const t0 = ev.nov13 - 0.3;
    const cam = M.cam(t, [[t0, -96.2, 26.2, 160], [ev.exploded + 0.2, -96.6, 26.05, 230], [ev.four - 0.2, -96.9, 25.95, 300]]);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: P.mxLand } } });
    M.pin(ctx, cam, ...SB, 'Starbase', t, t0, { color: P.ink, side: 'left', size: 30 });
    M.place(ctx, cam, -97.9, 25.3, 'MEXICO', t, t0, { size: 34 });
    // the booster coming home
    const ret = [[-94.4, 26.6], [-95.6, 26.3], [-96.55, 26.08]];
    const u = io(t, t0, ev.exploded - t0, ease.outQuad);
    const pts = ret.map((p) => M.proj(cam, ...p));
    const pos = at(arcPts(pts[0], pts[2], 30, 40), u);
    if (t < ev.exploded) { lineP(ctx, arcPts(pts[0], pts[2], 30, 40), 'rgba(255,255,255,0.5)', 4, u, [10, 10]); K.starship(ctx, pos[0], pos[1], 0.18, { ship: false, flame: 0.6, t, rot: -2.0 }); }
    const [ex, ey] = pts[2];
    K.boom(ctx, ex, ey, t, ev.exploded, 0.35, 11);
    chip(ctx, 'RETURN ABORTED', ex, ey - 120, t, ev.aborted, { bg: P.red, size: 28 });
    // debris drifting south with the current to the Mexican beach
    const bg = M.proj(cam, ...BAG);
    for (let i = 0; i < 26; i++) {
      const a = io(t, ev.exploded + 0.8 + R(i, 51) * 1.4, 2.6, ease.inOutQuad);
      if (a <= 0) continue;
      const x = lerp(ex + (R(i, 52) - 0.5) * 140, bg[0] + 14 + R(i, 53) * 30, a), y = lerp(ey + (R(i, 54) - 0.5) * 80, bg[1] - 60 + R(i, 55) * 160, a);
      K.debrisPiece(ctx, x, y, 0.16, R(i, 56) * 6 + t * 0.5, i % 4);
    }
    const ar = io(t, ev.exploded + 0.8, 1.4);
    if (ar > 0) { lineP(ctx, arcPts([ex + 40, ey + 40], [bg[0] + 70, bg[1] - 30], -60, 30), P.gold, 6, ar, [16, 12]); }
    M.pin(ctx, cam, ...BAG, 'Playa Bagdad', t, ev.exploded + 1.6, { color: P.orange, side: 'left', size: 34 });
    chip(ctx, 'NOVEMBER 13, 2026', 300, 140, t, ev.nov13, { bg: P.ink, size: 30 });
    K.cap(ctx, 'A booster exploded over the Gulf.', 120, 990, t, ev.exploded - 0.3, { size: 48 });
    K.flashScreen(ctx, t, ev.exploded, 0.5, 10);
  };
  MORE.push((sh) => sh(ev.nov13 - 0.35, SC.nov2, 'zoom'));

  SC.profepa2 = (ctx, t) => {
    const t0 = ev.four - 0.3;
    K.sky(ctx, '#90C7E0', '#F1EAD8'); K.beach(ctx, t, { horizon: 470, shore: 630 });
    // calendar 13 -> 17
    const flip = clamp((t - t0 - 0.3) / 0.9), day = 13 + Math.min(4, Math.floor(flip * 5));
    const cp = pop(t, t0, 0.5) * (1 - io(t, ev.prosecutor + 0.4, 0.4));
    ctx.save(); ctx.translate(960, 480); ctx.scale(cp, cp); K.calendar(ctx, 0, 0, 1.3, 'NOV 2026', String(day), day === 17 ? '4 days later' : '', { color: P.red }); ctx.restore();
    const g = io(t, ev.prosecutor + 0.3, 0.6);
    if (g > 0) {
      const pick = (t - ev.collecting) % 1.6, bend = t > ev.collecting - 0.3 ? Math.sin(clamp(pick / 1.2) * Math.PI) : 0;
      ctx.save(); ctx.globalAlpha = g;
      SC.figure(ctx, 1000, 900, 1.1, { bend, arm: 0.2 + bend * 0.6, shirt: '#5C6B3C', cap: '#2D3A22', bag: '#1E2328', facing: -1 });
      for (let i = 0; i < 5; i++) K.debrisPiece(ctx, 700 + i * 70 - (i > 2 ? 400 : 0), 930 + (i % 2) * 40, 0.4, i, i % 4);
      ctx.restore();
      label(ctx, 'PROFEPA', 120, 180, t, ev.prosecutor);
      rise(ctx, "Mexico's environmental prosecutor", 120, 250, t, ev.prosecutor + 0.1, { size: 48, w: 800 });
      chip(ctx, 'PLAYA BAGDAD', 1600, 200, t, Wt('c2', 'bagdad') - 0.1, { bg: P.orange, size: 30 });
    }
    rise(ctx, 'Four days later…', 120, 250, t, ev.four, { size: 60, w: 600, fam: 'serif', out: ev.prosecutor - 0.1 });
  };
  MORE.push((sh) => sh(ev.four - 0.35, SC.profepa2, 'whip'));

  // ================= CHAPTER 3: THE BEACH =================
  SC.group3 = (ctx, t) => {
    const t0 = CH.c3.start - 0.3;
    K.sky(ctx, '#8DC4DE', '#F2EAD6'); K.beach(ctx, t, { horizon: 450, shore: 610 });
    // footprints already there
    for (let i = 0; i < 22; i++) { const a = io(t, ev.weren - 0.2 + i * 0.05, 0.2); if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.6; ctx.beginPath(); ctx.ellipse(200 + i * 72, 900 + (i % 2) * 36 - i * 6, 14, 22, 1.4, 0, 7); ctx.fillStyle = '#C8A363'; ctx.fill(); ctx.restore(); } }
    const g = io(t, ev.conibio - 0.8, 1.6, ease.outCubic);
    for (let i = 0; i < 4; i++) {
      const x = lerp(-300 - i * 220, 620 + i * 260, g), walk = t * 6 + i;
      SC.figure(ctx, x, 880 + (i % 2) * 40, 0.95, { walk: g < 1 ? walk : 0, arm: 0.2, shirt: ['#2F8F6B', '#2F6F9F', '#C9573B', '#7A5BA6'][i], cap: ['#F2B84B', '#fff', '#22303F', '#F2B84B'][i], bag: '#262B31', facing: 1 });
    }
    const c = io(t, ev.conibio, 0.5, ease.outExpo);
    if (c > 0) {
      ctx.save(); ctx.translate(0, (1 - c) * 40); ctx.globalAlpha = c;
      rr(ctx, 1080, 150, 720, 230, 24, 'rgba(250,247,240,0.95)');
      txt(ctx, 'Conibio Global', 1130, 245, { size: 64, w: 600, fam: 'serif', color: P.ink });
      txt(ctx, 'Local conservation group', 1132, 300, { size: 32, w: 700, color: P.ink2 });
      txt(ctx, 'Cleaning Playa Bagdad since late 2024', 1132, 344, { size: 32, w: 700, color: P.orange });
      ctx.restore();
    }
    SC.chapterCard(ctx, t, t0 + 0.1, 3, 'THE BEACH');
    rise(ctx, "They weren't the first ones there.", 120, 260, t, ev.weren, { size: 54, w: 800, out: ev.conibio - 0.2 });
  };
  MORE.push((sh) => sh(CH.c3.start - 0.3, SC.group3, 'whip'));

  SC.ton3 = (ctx, t) => {
    const t0 = Wt('c3', 'they', 2) - 0.3;
    K.bgGrad(ctx, '#F4EEE2', '#E7DDC9');
    // a scale with a growing pile
    const pile = io(t, t0 + 0.2, ev.ton - t0, ease.outCubic);
    rr(ctx, 240, 760, 520, 40, 10, P.ink2); rr(ctx, 470, 800, 60, 120, 8, P.ink2); rr(ctx, 330, 920, 340, 30, 10, P.ink2);
    for (let i = 0; i < 60 * pile; i++) K.debrisPiece(ctx, 500 + (R(i, 61) - 0.5) * 380 * (1 - i / 80), 740 - (i / 60) * 220 * R(i, 62) - 10, 0.5, R(i, 63) * 6, i % 4, ['#D7DCE1', '#20262D', '#B9C0C8', '#E9EDF0', '#3C7FB0', '#E7C24A'][i % 6]);
    if (t > ev.ton - 0.1) { globalThis.Data.counter(ctx, { x: 500, y: 330, from: 0, to: 1, t, t0: ev.ton - 0.1, t1: ev.ton + 0.3, size: 170, color: P.orange, align: 'center', fam: 'Inter', weight: 800, suffix: ' ton+' }); }
    txt(ctx, 'of debris', 500, 400, { size: 40, w: 700, color: P.ink2, align: 'center', alpha: io(t, ev.ton, 0.4) });
    // 500 m ruler
    const r = io(t, ev.five - 0.2, 0.8, ease.inOutCubic);
    if (r > 0) {
      rr(ctx, 1000, 600, 760 * r, 90, 10, P.sand);
      lineP(ctx, [[1000, 720], [1000 + 760 * r, 720]], P.ink, 6);
      for (let i = 0; i <= 10; i++) if (i / 10 <= r) lineP(ctx, [[1000 + i * 76, 708], [1000 + i * 76, 732]], P.ink, 4);
      txt(ctx, '500 m', 1380, 790, { size: 60, w: 800, color: P.ink, align: 'center', alpha: clamp(r * 2 - 1) });
      txt(ctx, 'of sand', 1380, 840, { size: 34, w: 700, color: P.ink2, align: 'center', alpha: clamp(r * 2 - 1) });
    }
    // plastic / rubber / adhesive
    const kinds = [['Plastic', ev.plastic, '#3C7FB0'], ['Rubber', ev.rubber, '#2A2F36'], ['Adhesive', ev.adhesive, '#E7C24A']];
    kinds.forEach(([s, a, c], i) => {
      const p = pop(t, a, 0.4); if (p <= 0) return;
      ctx.save(); ctx.translate(1080 + i * 250, 340); ctx.scale(p, p);
      circ(ctx, 0, 0, 80, '#fff');
      if (i === 0) { rr(ctx, -22, -50, 44, 100, 14, c); rr(ctx, -12, -64, 24, 18, 4, c); }
      if (i === 1) { circ(ctx, 0, 0, 52, c); circ(ctx, 0, 0, 22, '#fff'); }
      if (i === 2) { circ(ctx, 0, 0, 48, c); circ(ctx, 0, 0, 22, '#fff'); poly(ctx, [[30, 34], [80, 40], [70, 62], [24, 50]], c); }
      txt(ctx, s, 0, 130, { size: 36, w: 800, color: P.ink, align: 'center' });
      ctx.restore();
    });
    rise(ctx, 'From just five hundred metres of beach.', 120, 1000, t, ev.five - 0.3, { size: 40, w: 700, color: P.ink2 });
  };
  MORE.push((sh) => sh(Wt('c3', 'they', 2) - 0.35, SC.ton3, 'push'));

  SC.pieces3 = (ctx, t) => {
    const t0 = Wt('c3', 'more', 2) - 0.3;
    K.bgGrad(ctx, '#21314C', '#2C4467');
    const cols = 60, rows = 25, N = 1500, fill = io(t, ev.fifteen - 0.1, 1.5, ease.inOutQuad);
    for (let i = 0; i < N; i++) { const c = i % cols, r = Math.floor(i / cols); const on = i / N < fill; circ(ctx, 300 + c * 22, 260 + r * 22, on ? 7 : 3, on ? (R(i, 71) < 0.5 ? '#F4EFE6' : R(i, 72) < 0.5 ? P.orange : '#8FC3E0') : 'rgba(255,255,255,0.12)'); }
    globalThis.Data.counter(ctx, { x: 960, y: 200, from: 0, to: 1500, t, t0: ev.fifteen - 0.1, t1: ev.fifteen + 1.4, size: 110, color: '#fff', align: 'center', fam: 'Inter', weight: 800, suffix: '+' });
    txt(ctx, 'PIECES', 1250, 190, { size: 34, w: 800, ls: 5, color: P.orange, alpha: io(t, ev.fifteen, 0.4) });
    // volunteers with bags
    const v = io(t, ev.volunteers - 0.2, 0.6, ease.outBack);
    if (v > 0) { ctx.save(); ctx.translate(0, (1 - v) * 300); for (let i = 0; i < 9; i++) K.person(ctx, 520 + i * 110, 1000, 1.1, { color: ['#2F8F6B', '#2F6F9F', '#C9573B'][i % 3], bag: '#111' }); ctx.restore(); }
    rise(ctx, 'Volunteers, with bags.', W / 2, 860, t, ev.volunteers, { size: 54, w: 600, fam: 'serif', color: '#fff', align: 'center' });
  };
  MORE.push((sh) => sh(Wt('c3', 'more', 2) - 0.35, SC.pieces3, 'zoom'));

  SC.dead3 = (ctx, t) => {
    const t0 = ev.dead - 1.1;
    K.sky(ctx, '#8C98A6', '#D9D2C6'); K.beach(ctx, t, { horizon: 430, shore: 600 });
    ctx.fillStyle = 'rgba(60,66,80,0.25)'; ctx.fillRect(0, 0, W, H);
    const s1 = io(t, t0 + 0.2, 0.8);
    K.turtle(ctx, 640, 860, 1.3, { rot: 0.4, mono: '#6E737B', alpha: s1, swim: 0 });
    K.dolphin(ctx, 1280, 880, 1.2, '#6E737B', 0.08);
    const dim = io(t, ev.honest - 0.2, 0.5);
    ctx.fillStyle = `rgba(16,22,34,${0.55 * dim})`; ctx.fillRect(0, 0, W, H);
    rise(ctx, 'Dead turtles. Dead dolphins.', 120, 220, t, ev.dead - 0.1, { size: 60, w: 600, fam: 'serif', color: '#fff', out: ev.honest - 0.1 });
    rise(ctx, "Here's the honest part.", W / 2, 260, t, ev.honest, { size: 64, w: 600, fam: 'serifI', color: '#fff', align: 'center', out: ev.nobody - 0.1 });
    // cause of death: not proven
    const q = io(t, ev.nobody - 0.1, 0.4);
    if (q > 0) {
      rr(ctx, 560, 140, 800, 160, 20, `rgba(250,247,240,${0.96 * q})`);
      txt(ctx, 'CAUSE OF DEATH', 960, 205, { size: 34, w: 800, ls: 6, color: P.ink2, align: 'center', alpha: q });
      stamp(ctx, 'NOT PROVEN', 960, 262, t, ev.nobody + 0.25, { size: 64, w: 800, color: P.red });
    }
    // three suspects, none has proven it
    const who = [['The volunteers', ev.notV, 'v'], ['The government', ev.notG, 'g'], ['SpaceX', ev.notS, 's']];
    who.forEach(([s, a, k], i) => {
      const p = pop(t, a - 0.05, 0.4); if (p <= 0) return;
      const x = 480 + i * 480, y = 560;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
      rr(ctx, -190, -150, 380, 330, 24, 'rgba(250,247,240,0.97)');
      if (k === 'v') { K.person(ctx, -40, 20, 1.2, { color: '#2F8F6B', bag: '#111' }); K.person(ctx, 50, 20, 1.2, { color: '#C9573B' }); }
      if (k === 'g') K.building(ctx, 0, 30, 0.6, { color: '#D9D3C6', ink: '#6B7480' });
      if (k === 's') K.starship(ctx, 0, 40, 0.24, {});
      txt(ctx, s, 0, 105, { size: 36, w: 800, color: P.ink, align: 'center' });
      txt(ctx, 'has not proven it', 0, 150, { size: 26, w: 700, color: P.red, align: 'center', alpha: io(t, a + 0.2, 0.3) });
      ctx.restore();
    });
  };
  MORE.push((sh) => sh(ev.dead - 1.15, SC.dead3, 'fade'));

  SC.hatch3 = (ctx, t) => {
    const t0 = ev.every - 0.3;
    K.bgGrad(ctx, '#1F2C4A', '#3B4E74');
    circ(ctx, 1500, 200, 70, '#F4EFDC'); circ(ctx, 1500, 200, 130, 'rgba(244,239,220,0.12)');
    for (let i = 0; i < 60; i++) circ(ctx, R(i, 81) * W, R(i, 82) * 380, 1.6 + R(i, 83) * 1.5, 'rgba(255,255,255,0.7)');
    K.beach(ctx, t, { horizon: 430, shore: 560, night: true });
    // moon path on the sea
    ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 9; i++) rr(ctx, 1460 - i * 6 + Math.sin(t * 2 + i) * 10, 450 + i * 12, 80 + i * 10, 4, 2, '#F4EFDC'); ctx.restore();
    // nests
    const nests = [[400, 990], [760, 1010], [1180, 1000]];
    nests.forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 70, 22, 0, 0, 7); ctx.fillStyle = '#7A7062'; ctx.fill(); });
    // rocket parts on the beach after "past"
    const parts = [[620, 760, 0], [980, 820, 1], [1320, 770, 3], [860, 700, 2]];
    parts.forEach(([x, y, k], i) => { const p = pop(t, ev.past + i * 0.15, 0.4); if (p > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(p, p); K.debrisPiece(ctx, 0, 0, 0.9, R(i, 91) * 2 - 1, k); ctx.restore(); } });
    const weave = io(t, ev.past - 0.2, 0.6);
    // hatchlings: streams from the nests to the sea
    for (let i = 0; i < 36; i++) {
      const n = nests[i % 3], st = t0 + R(i, 92) * 3.5, u = clamp((t - st) / 5.5);
      if (u <= 0 || u >= 1) continue;
      const x0 = n[0] + (R(i, 93) - 0.5) * 60, y0 = n[1] - 10, x1 = x0 + (R(i, 94) - 0.3) * 300, y1 = 560;
      let x = lerp(x0, x1, u), y = lerp(y0, y1, u);
      // step around rocket parts
      for (const [px, py] of parts) { const d = Math.hypot(x - px, y - py); if (d < 110) x += weave * (x < px ? -1 : 1) * (110 - d) * 0.9; }
      K.hatchling(ctx, x, y, 0.22, -Math.PI / 2 + (x1 - x0) / 900, t * 2, i);
    }
    rise(ctx, 'Every year, baby turtles crawl to the sea.', 120, 200, t, ev.every, { size: 50, w: 600, fam: 'serif', color: '#fff', out: ev.past - 0.6 });
    rise(ctx, 'Now some crawl past rocket parts.', 120, 200, t, ev.past - 0.5, { size: 56, w: 600, fam: 'serif', color: '#fff' });
  };
  MORE.push((sh) => sh(ev.every - 0.35, SC.hatch3, 'fade'));
})();
