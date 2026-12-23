// Scenes: chapters 4 (NOT OURS), 5 (THE BILL), 6 (456) and 7 (the ending)
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, SC = globalThis.SCN;
  const { clamp, lerp, ease } = U;
  const { P, W, H, io, vis, pop, hit, R, txt, rise, stamp, label, chip, rr, circ, poly, lineP, arcPts, at } = K;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const MORE = (globalThis.SHOTS_MORE = globalThis.SHOTS_MORE || []);
  const D = globalThis.Data;
  const SB = [-97.157, 25.997], MXC = [-99.13, 19.43], DC = [-77.04, 38.9];

  // a statement board: header + rows that appear on their words; the illustration area (left) shows the active row
  function board(ctx, t, rows, o = {}) {
    const { x = 1020, y = 250, head, headColor = P.orange, w = 800 } = o;
    if (head) label(ctx, head, x, y - 40, t, rows[0][1] - 0.6, { color: headColor, size: 30 });
    let active = -1;
    rows.forEach(([s, a], i) => {
      const p = io(t, a - 0.1, 0.45, ease.outExpo); if (p <= 0) return; active = i;
      const yy = y + 30 + i * 150;
      ctx.save(); ctx.translate((1 - p) * 120, 0); ctx.globalAlpha *= p;
      rr(ctx, x, yy, w, 124, 18, 'rgba(255,255,255,0.97)');
      rr(ctx, x, yy, 10, 124, 4, headColor);
      txt(ctx, String(i + 1), x + 50, yy + 80, { size: 48, w: 800, color: headColor, align: 'center' });
      txt(ctx, s, x + 100, yy + 78, { size: 38, w: 700, color: P.ink, maxW: w - 130 });
      ctx.restore();
    });
    // dim older rows
    rows.forEach(([, a], i) => { if (i < active) { ctx.fillStyle = 'rgba(240,234,222,0.45)'; ctx.fillRect(x, y + 30 + i * 150, w, 124); } });
    return active;
  }

  // ================= CHAPTER 4: NOT OURS =================
  SC.say4 = (ctx, t) => {
    const t0 = CH.c4.start - 0.3;
    K.bgGrad(ctx, '#2A3D5C', '#1E2C46');
    const b = pop(t, t0 + 0.2, 0.5);
    ctx.save(); ctx.translate(960, 520); ctx.scale(b, b);
    rr(ctx, -380, -170, 760, 300, 40, '#fff'); poly(ctx, [[-180, 120], [-240, 230], [-90, 128]], '#fff');
    txt(ctx, 'SPACEX', 0, -40, { size: 92, w: 800, ls: 10, color: P.ink, align: 'center' });
    for (let i = 0; i < 3; i++) circ(ctx, -50 + i * 50, 60, 14 * (0.6 + 0.4 * Math.max(0, Math.sin(t * 8 - i))), P.grey);
    ctx.restore();
    SC.chapterCard(ctx, t, t0 + 0.1, 4, 'NOT OURS');
    rise(ctx, 'So what does SpaceX say?', W / 2, 930, t, t0 + 0.3, { size: 60, w: 600, fam: 'serif', color: '#fff', align: 'center' });
  };
  MORE.push((sh) => sh(CH.c4.start - 0.3, SC.say4, 'whip'));

  SC.claims4 = (ctx, t) => {
    K.bgGrad(ctx, '#F1EBDF', '#E2D7C2');
    const rows = [['Not conclusively shown the debris is ours', ev.conclusively], ['No chemical or toxic risk', ev.chemical], ['Recovery slowed by trespassers', ev.trespassing1 - 0.8], ['Ready to help, if Mexico asks', ev.ready]];
    const a = board(ctx, t, rows, { head: 'SPACEX SAYS', headColor: P.slate });
    // illustration area
    const cx = 500, cy = 560;
    const tr = (i) => io(t, rows[i][1] - 0.15, 0.4) * (i + 1 < rows.length ? 1 - io(t, rows[i + 1][1] - 0.35, 0.25) : 1);
    let k = tr(0);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; K.fragment(ctx, cx - 160, cy + 120, 0.32, { rot: -0.2 }); K.starship(ctx, cx + 210, cy + 250, 0.6, {});
      lineP(ctx, [[cx - 40, cy + 80], [cx + 150, cy - 40]], P.ink2, 6, io(t, rows[0][1] + 0.2, 0.5), [14, 12]);
      const q = pop(t, rows[0][1] + 0.7, 0.4); ctx.save(); ctx.translate(cx + 50, cy + 10); ctx.scale(q, q); circ(ctx, 0, 0, 54, P.slate); txt(ctx, '?', 0, 26, { size: 76, w: 800, color: '#fff', align: 'center' }); ctx.restore(); ctx.restore(); }
    k = tr(1);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; K.iconFlask(ctx, cx, cy + 30, 2.2, P.teal); K.check(ctx, cx + 170, cy - 140, 1.4, io(t, rows[1][1] + 0.4, 0.4)); ctx.restore(); }
    k = tr(2);
    if (k > 0) {
      ctx.save(); ctx.globalAlpha = k;
      rr(ctx, 80, cy + 180, 840, 30, 6, '#B9AE97');
      const slow = (t - rows[2][1]) * 60 * (1 - io(t, ev.trespassing1, 0.6));
      K.truck(ctx, cx - 200 + slow, cy + 180, 1.3, t);
      for (let i = 0; i < 4; i++) K.person(ctx, cx + 120 + i * 60, cy + 180, 1.0, { color: '#7A8696' });
      const sg = pop(t, ev.trespassing1, 0.4); ctx.save(); ctx.translate(cx + 200, cy - 110); ctx.scale(sg, sg); rr(ctx, -170, -50, 340, 100, 12, P.gold, P.ink, 6); txt(ctx, 'NO TRESPASSING', 0, 14, { size: 38, w: 800, color: P.ink, align: 'center' }); ctx.restore();
      ctx.restore();
    }
    k = tr(3);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; rr(ctx, cx - 140, cy - 230, 280, 500, 40, P.ink); rr(ctx, cx - 120, cy - 190, 240, 400, 16, '#EAF2F7');
      const r = pop(t, ev.ready + 0.3, 0.4); ctx.save(); ctx.translate(cx, cy - 40); ctx.scale(r, r); rr(ctx, -100, -50, 200, 100, 18, P.teal); txt(ctx, 'Help', 0, 16, { size: 44, w: 800, color: '#fff', align: 'center' }); ctx.restore();
      txt(ctx, 'if asked', cx, cy + 120, { size: 34, w: 700, color: P.ink2, align: 'center' }); ctx.restore(); }
  };
  MORE.push((sh) => sh(ev.conclusively - 0.5, SC.claims4, 'push'));

  SC.president4 = (ctx, t) => {
    const t0 = ev.president - 0.6;
    K.bgGrad(ctx, '#7A1E2A', '#4E1420');
    // the press-conference lectern: flag, seal, a cluster of microphones and camera flashes. No face drawn.
    ctx.save(); ctx.globalAlpha = 0.5; K.flagMX(ctx, 1120, 120, 620, 10, t); ctx.restore();
    const f = io(t, t0, 0.8, ease.outCubic);
    ctx.save(); ctx.translate(1430, 1080 + (1 - f) * 260);
    poly(ctx, [[-250, -430], [250, -430], [210, 0], [-210, 0]], '#3A2A2E');
    rr(ctx, -270, -460, 540, 50, 8, '#2A1E21');
    circ(ctx, 0, -250, 78, '#B9873C'); circ(ctx, 0, -250, 60, null, '#7A5512', 5);
    txt(ctx, 'GOBIERNO DE MÉXICO', 0, -120, { size: 28, w: 800, ls: 4, color: '#E9D6AE', align: 'center' });
    for (let i = 0; i < 5; i++) { const x = -90 + i * 45, top = -600 - (i % 2) * 40; lineP(ctx, [[x * 0.6, -460], [x, top]], '#111', 8); rr(ctx, x - 16, top - 40, 32, 52, 14, ['#111', '#B23', '#222', '#1D5', '#333'][i]); }
    ctx.restore();
    for (let i = 0; i < 6; i++) { const ft = ev.president + 0.3 + i * 0.55 + R(i, 7) * 0.3, k = hit(t, ft, 14); if (k > 0.02) { circ(ctx, 1000 + R(i, 8) * 860, 700 + R(i, 9) * 300, 140 * k, `rgba(255,255,255,${0.7 * k})`); } }
    const q = io(t, ev.contamination1 - 0.25, 0.45, ease.outExpo);
    label(ctx, "MEXICO'S PRESIDENT", 120, 300, t, ev.president - 0.1, { fg: '#fff', color: P.gold });
    txt(ctx, 'Claudia Sheinbaum', 120, 362, { size: 40, w: 700, color: '#F3D9CF', alpha: io(t, ev.president, 0.4) });
    if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.translate((1 - q) * -60, 0); txt(ctx, '\u201c', 100, 560, { size: 200, w: 600, fam: 'serif', color: P.gold }); ctx.restore(); }
    rise(ctx, 'There is', 160, 620, t, ev.contamination1 - 0.2, { size: 120, w: 600, fam: 'serif', color: '#fff' });
    rise(ctx, 'contamination.', 160, 760, t, ev.contamination1, { size: 120, w: 600, fam: 'serif', color: '#fff' });
  };
  MORE.push((sh) => sh(ev.president - 0.65, SC.president4, 'whip'));

  SC.split4 = (ctx, t) => {
    const t0 = Wt('c4', 'so', 2) - 0.3;
    const o = io(t, t0, 0.5, ease.outExpo);
    ctx.fillStyle = '#0E6B45'; ctx.fillRect(0, 0, W / 2 * o, H);
    ctx.fillStyle = '#26467E'; ctx.fillRect(W - W / 2 * o, 0, W / 2 + 2, H);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 30; i++) ctx.fillRect(i * 70 - (t * 20 % 70), 0, 30, H);
    lineP(ctx, [[W / 2, 0], [W / 2, H]], P.red, 10, o, [30, 18]);
    K.flagMX(ctx, 380, 170, 180, 4, t); K.flagUS(ctx, 1360, 170, 180);
    txt(ctx, 'MEXICO', 470, 340, { size: 44, w: 800, ls: 8, color: '#D9F2E4', align: 'center', alpha: o });
    txt(ctx, 'UNITED STATES', 1450, 340, { size: 44, w: 800, ls: 8, color: '#DCE6F7', align: 'center', alpha: o });
    const [sx, sy] = K.shake(t, [[ev.contamination2, 14, 7], [ev.trespassing2, 14, 7]]);
    ctx.save(); ctx.translate(sx, sy);
    stamp(ctx, 'CONTAMINATION', 480, 620, t, ev.contamination2, { size: 96, w: 800, color: '#fff' });
    stamp(ctx, 'TRESPASSING', 1440, 620, t, ev.trespassing2, { size: 104, w: 800, color: '#fff' });
    ctx.restore();
    txt(ctx, 'the word on this side', 480, 720, { size: 32, w: 700, color: '#BFE5CF', align: 'center', alpha: io(t, ev.contamination2 + 0.3, 0.4) });
    txt(ctx, 'the word on that side', 1440, 720, { size: 32, w: 700, color: '#C8D6F0', align: 'center', alpha: io(t, ev.trespassing2 + 0.3, 0.4) });
    K.flashScreen(ctx, t, ev.contamination2, 0.35, 12); K.flashScreen(ctx, t, ev.trespassing2, 0.35, 12);
  };
  MORE.push((sh) => sh(Wt('c4', 'so', 2) - 0.35, SC.split4, 'zoom'));

  SC.printed4 = (ctx, t) => {
    const t0 = ev.printed - 0.7;
    K.bgGrad(ctx, '#E9D3A6', '#D9BC86');
    K.fragment(ctx, 900, 560, 0.9, { rot: 0.05 + Math.sin(t * 0.6) * 0.02, labelU: io(t, ev.printed + 0.2, 0.5) });
    const q = pop(t, ev.sure - 0.05, 0.5);
    if (q > 0) { ctx.save(); ctx.translate(1500, 330); ctx.rotate(0.12); ctx.scale(q, q); circ(ctx, 0, 0, 140, P.slate); txt(ctx, '?', 0, 70, { size: 200, w: 800, color: '#fff', align: 'center' }); ctx.restore(); }
    rise(ctx, 'Some of the pieces have SpaceX printed on them.', 120, 160, t, t0 + 0.2, { size: 46, w: 800, out: ev.sure - 0.4 });
    label(ctx, 'SPACEX SAYS', 120, 140, t, ev.sure - 0.4, { color: P.slate });
    rise(ctx, "It isn't sure they're SpaceX's.", 120, 220, t, ev.sure - 0.25, { size: 64, w: 600, fam: 'serif' });
  };
  MORE.push((sh) => sh(ev.printed - 0.75, SC.printed4, 'whip'));

  SC.study4 = (ctx, t) => {
    const t0 = Wt('c4', 'and', 2) - 0.3;
    K.bgGrad(ctx, '#24344F', '#1B2840');
    // folder
    const f = pop(t, t0 + 0.2, 0.5);
    ctx.save(); ctx.translate(760, 560); ctx.scale(f, f);
    rr(ctx, -330, -250, 260, 70, 16, '#E0B45A'); rr(ctx, -330, -210, 660, 450, 20, '#F0C66A');
    txt(ctx, "MEXICO'S GOVERNMENT", 0, -110, { size: 34, w: 800, ls: 4, color: '#7A5512', align: 'center' });
    txt(ctx, 'Debris study', 0, -30, { size: 78, w: 600, fam: 'serif', color: P.ink, align: 'center' });
    const fin = pop(t, ev.july - 0.05, 0.4); ctx.save(); ctx.translate(0, 90); ctx.rotate(-0.06); ctx.scale(fin, fin); rr(ctx, -210, -46, 420, 92, 10, null, P.ink, 8); txt(ctx, 'FINISHED · JULY 2025', 0, 14, { size: 34, w: 800, color: P.ink, align: 'center' }); ctx.restore();
    ctx.restore();
    // chains + lock
    const L = io(t, ev.public4 - 0.6, 0.5, ease.outBack);
    if (L > 0) { lineP(ctx, [[400, 330], [1120, 800]], '#8A939C', 18, L); lineP(ctx, [[1120, 330], [400, 800]], '#8A939C', 18, L); K.lock(ctx, 760, 620, 1.6 * L, io(t, ev.public4, 0.25), '#C8CED5'); }
    stamp(ctx, 'NOT PUBLIC', 1460, 420, t, ev.public4 + 0.05, { size: 92, w: 800, color: P.red, rot: -0.08 });
    // time since: months ticking
    const m = Math.floor(clamp((t - ev.public4 - 0.4) / 1.4) * 17);
    if (t > ev.public4 + 0.3) { txt(ctx, String(m), 1460, 640, { size: 140, w: 800, color: '#fff', align: 'center' }); txt(ctx, 'months and counting', 1460, 700, { size: 36, w: 700, color: '#B8C4D6', align: 'center' }); }
  };
  MORE.push((sh) => sh(Wt('c4', 'and', 2) - 0.35, SC.study4, 'push'));

  // ================= CHAPTER 5: THE BILL =================
  SC.send5 = (ctx, t) => {
    const t0 = CH.c5.start - 0.3;
    const cam = M.cam(t, [[t0, -97, 22.5, 36], [ev.sixteen, -95, 24, 30], [ev.federal + 0.4, -88.5, 29, 21], [ev.federal + 3, -88.5, 29.2, 20.5]]);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: P.mxLand } } });
    M.place(ctx, cam, -104.5, 27.5, 'MEXICO', t, t0, { size: 40 });
    M.place(ctx, cam, -95, 36, 'UNITED STATES', t, t0, { size: 40 });
    const mc = M.pin(ctx, cam, ...MXC, 'Mexico City', t, t0 + 0.3, { color: P.mx, side: 'right', size: 30 });
    // seven agencies around Mexico City
    // seven agencies: a panel in the Pacific, linked to Mexico City
    const pn = io(t, ev.seven - 0.25, 0.4, ease.outExpo) * (1 - io(t, ev.federal + 0.6, 0.4));
    if (pn > 0) {
      ctx.save(); ctx.globalAlpha *= pn; ctx.translate(-(1 - pn) * 200, 0);
      rr(ctx, 110, 640, 620, 330, 22, 'rgba(246,240,228,0.96)');
      lineP(ctx, [[730, 800], [mc[0] - 14, mc[1] - 20]], P.ink2, 3, 1, [8, 8]);
      D.counter(ctx, { x: 160, y: 760, from: 0, to: 7, t, t0: ev.seven, t1: ev.seven + 0.6, size: 96, color: P.mx, align: 'left', fam: 'Inter', weight: 800 });
      txt(ctx, 'Mexican government agencies', 240, 748, { size: 32, w: 800, color: P.ink });
      for (let i = 0; i < 7; i++) { const p = pop(t, ev.seven + 0.15 + i * 0.08, 0.4); if (p > 0) { ctx.save(); ctx.translate(190 + i * 80, 915); ctx.scale(p * 0.36, p * 0.36); K.building(ctx, 0, 0, 1, { color: '#fff', ink: P.mx }); ctx.restore(); } }
      ctx.restore();
    }
    // 16 pages fly to Washington
    const dc = M.proj(cam, ...DC);
    const path = arcPts([mc[0] + 40, mc[1] - 40], [dc[0], dc[1] - 30], 260, 60);
    const fly = io(t, ev.federal - 0.6, 1.6, ease.inOutCubic);
    lineP(ctx, path, 'rgba(255,255,255,0.85)', 5, fly, [14, 12]);
    const arrived = io(t, ev.federal + 1.0, 0.3);
    for (let i = 0; i < 16; i++) { const st = io(t, ev.sixteen - 0.2 + i * 0.04, 0.3); if (st <= 0 || arrived >= 1) continue; const u = clamp(fly - i * 0.012); const [px, py] = u > 0 ? at(path, u) : [mc[0] + 60, mc[1] - 60 - i * 5]; ctx.save(); ctx.globalAlpha *= st * (1 - arrived); K.doc(ctx, px + i * 1.5, py - i * 4, 70, 92, { lines: 5, rot: -0.1 + i * 0.01 }); ctx.restore(); }
    if (arrived > 0) { const s = pop(t, ev.federal + 1.0, 0.4); ctx.save(); ctx.translate(dc[0] - 70, dc[1] - 70); ctx.scale(s, s); rr(ctx, -46, -30, 92, 60, 6, '#fff', P.ink2, 4); lineP(ctx, [[-46, -30], [0, 6], [46, -30]], P.ink2, 4); ctx.restore(); }
    if (t > ev.sixteen - 0.1) txt(ctx, '16 pages', mc[0] + 150, mc[1] - 150, { size: 42, w: 800, color: P.ink, alpha: io(t, ev.sixteen, 0.3) * (1 - io(t, ev.federal - 0.6, 0.3)), halo: 'rgba(255,250,240,0.8)' });
    M.pin(ctx, cam, ...DC, 'U.S. Federal Aviation Administration', t, ev.federal - 0.1, { color: P.us, side: 'right', size: 32, sub: 'Washington' });
    SC.chapterCard(ctx, t, t0 + 0.1, 5, 'THE BILL');
    chip(ctx, 'DECEMBER 7, 2026', 1640, 1010, t, ev.dec7, { bg: P.ink, size: 30 });
  };
  MORE.push((sh) => sh(CH.c5.start - 0.3, SC.send5, 'zoom'));

  SC.asks5 = (ctx, t) => {
    K.bgGrad(ctx, '#F1EBDF', '#E2D7C2');
    const rows = [['SpaceX pays for the cleanup', ev.pay - 0.3], ['Real-time alerts when rockets explode', ev.realtime - 0.1]];
    board(ctx, t, rows, { head: 'MEXICO ASKS', headColor: P.mx, y: 330 });
    const cx = 500, cy = 560;
    const k1 = io(t, rows[0][1] - 0.2, 0.4) * (1 - io(t, rows[1][1] - 0.35, 0.25));
    if (k1 > 0) {
      ctx.save(); ctx.globalAlpha = k1;
      rr(ctx, 120, cy - 40, 760, 380, 30, P.sea); K.seaBand(ctx, cy - 40, t, { x0: 120, x1: 880 });
      ctx.save(); ctx.beginPath(); ctx.roundRect(120, cy - 40, 760, 380, 30); ctx.clip();
      for (let i = 0; i < 9; i++) { const u = io(t, ev.pay + 0.2 + i * 0.12, 0.8, ease.inOutQuad); K.debrisPiece(ctx, lerp(200 + R(i, 3) * 600, 820, u), lerp(cy + 120 + R(i, 4) * 160, cy - 90, u), 0.5, i + t * 0.3, i % 4); }
      ctx.restore();
      // invoice
      const iv = pop(t, ev.pay + 0.1, 0.5); ctx.save(); ctx.translate(cx + 220, cy - 210); ctx.rotate(0.06); ctx.scale(iv, iv);
      rr(ctx, -150, -120, 300, 240, 12, '#fff'); txt(ctx, 'BILL TO:', -110, -60, { size: 26, w: 800, ls: 3, color: P.ink2 }); txt(ctx, 'SpaceX', -110, -10, { size: 52, w: 800, color: P.ink });
      for (let i = 0; i < 3; i++) rr(ctx, -110, 30 + i * 26, 220 - i * 40, 10, 5, '#D5D9DE'); ctx.restore();
      ctx.restore();
    }
    const k2 = io(t, rows[1][1] - 0.2, 0.4);
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha = k2;
      rr(ctx, cx - 170, cy - 300, 340, 640, 46, P.ink); rr(ctx, cx - 150, cy - 270, 300, 580, 20, '#DCE8F0');
      // radar sweep
      const rc = [cx, cy + 120]; circ(ctx, ...rc, 120, '#1E3A55'); for (let r = 40; r <= 120; r += 40) circ(ctx, ...rc, r, null, 'rgba(120,220,180,0.4)', 2);
      const a = t * 3; ctx.save(); ctx.beginPath(); ctx.moveTo(...rc); ctx.arc(...rc, 120, a, a + 0.6); ctx.closePath(); ctx.fillStyle = 'rgba(120,220,180,0.35)'; ctx.fill(); ctx.restore();
      const n = pop(t, ev.explodes - 0.05, 0.4); ctx.save(); ctx.translate(cx, cy - 150); ctx.scale(n, n);
      rr(ctx, -135, -70, 270, 140, 20, '#fff'); circ(ctx, -90, -20, 24, P.red); txt(ctx, '!', -90, -8, { size: 36, w: 800, color: '#fff', align: 'center' });
      txt(ctx, 'ROCKET BREAKUP', -55, -10, { size: 24, w: 800, color: P.ink }); txt(ctx, 'Debris warning · now', -55, 24, { size: 20, w: 700, color: P.ink2 }); ctx.restore();
      ctx.restore();
    }
  };
  MORE.push((sh) => sh(ev.pay - 1.2, SC.asks5, 'push'));

  SC.navy5 = (ctx, t) => {
    const t0 = ev.navy - 0.6;
    const cam = M.cam(t, [[t0, -91, 25, 60], [ev.fifty + 2, -91, 25, 66]]);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: P.mxLand } } });
    M.place(ctx, cam, -90.5, 26.6, 'GULF OF MEXICO', t, t0, { italic: true, size: 44, color: '#E4F2F7', halo: 'rgba(0,0,0,0)' });
    for (let i = 0; i < 50; i++) {
      const a = ev.fifty + i * 0.05, p = io(t, a, 0.5, ease.outBounce); if (p <= 0) continue;
      const [x, y] = M.proj(cam, -96 + R(i, 101) * 10, 21.5 + R(i, 102) * 6);
      ctx.save(); ctx.globalAlpha = p; circ(ctx, x, y, 18 * (1 + 0.5 * hit(t, a + 0.3, 3)), null, 'rgba(255,255,255,0.5)', 3); K.debrisPiece(ctx, x, y - (1 - p) * 120, 0.28, R(i, 103) * 6, i % 4); ctx.restore();
    }
    const pa = io(t, ev.fifty - 0.2, 0.4, ease.outExpo);
    if (pa > 0) { ctx.save(); ctx.translate((1 - pa) * 500, 0); rr(ctx, 1260, 640, 560, 300, 26, 'rgba(250,247,240,0.96)');
      txt(ctx, 'UP TO', 1310, 720, { size: 32, w: 800, ls: 4, color: P.ink2 });
      D.counter(ctx, { x: 1310, y: 840, from: 0, to: 50, t, t0: ev.fifty, t1: ev.fifty + 2.4, size: 130, color: P.orange, align: 'left', fam: 'Inter', weight: 800 });
      txt(ctx, 'large pieces a year', 1500, 830, { size: 34, w: 800, color: P.ink }); txt(ctx, "Mexican Navy's warning", 1310, 900, { size: 28, w: 700, color: P.ink2 }); ctx.restore(); }
    rr(ctx, 100, 100, 600, 90, 14, `rgba(250,246,238,${0.95 * io(t, ev.navy - 0.2, 0.3)})`); label(ctx, "MEXICO'S NAVY WARNED", 130, 158, t, ev.navy - 0.1, { color: P.red });
  };
  MORE.push((sh) => sh(ev.navy - 0.65, SC.navy5, 'zoom'));

  SC.faa5 = (ctx, t) => {
    const t0 = ev.faa5 - 0.4;
    K.bgGrad(ctx, '#E9EEF2', '#D3DDE5');
    K.building(ctx, 1460, 760, 1.4, { color: '#fff', ink: P.us, label: 'FAA · WASHINGTON', labelColor: P.us });
    K.building(ctx, 460, 760, 1.4, { color: '#fff', ink: P.mx, label: 'MEXICO', labelColor: P.mx });
    const path = arcPts([620, 520], [1300, 520], 120, 50);
    lineP(ctx, path, P.ink2, 5, io(t, t0 + 0.3, 1), [12, 14]);
    // the envelope crawls along the "diplomatic channel"
    const u = clamp((t - ev.diplomatic) / 30);
    if (t > ev.diplomatic - 0.3) { const [x, y] = at(path, 0.08 + u); ctx.save(); ctx.translate(x, y); rr(ctx, -50, -32, 100, 64, 6, '#fff', P.ink2, 4); lineP(ctx, [[-50, -32], [0, 4], [50, -32]], P.ink2, 4); ctx.restore(); }
    txt(ctx, 'diplomatic channels', 960, 400, { size: 40, w: 600, fam: 'serifI', color: P.ink2, align: 'center', alpha: io(t, ev.diplomatic, 0.4) });
    label(ctx, 'THE FAA SAYS', 120, 160, t, t0 + 0.1, { color: P.us });
    rise(ctx, 'It is talking to Mexico.', 120, 236, t, t0 + 0.3, { size: 58, w: 600, fam: 'serif', out: ev.thatsit - 0.15 });
    const h = pop(t, ev.thatsit - 0.1, 0.4);
    if (h > 0) { ctx.save(); ctx.translate(960, 230); ctx.scale(h * 0.8, h * 0.8); K.hourglass(ctx, 0, 0, 1, clamp((t - ev.thatsit) / 4)); ctx.restore(); }
    rise(ctx, "That's it, so far.", 120, 236, t, ev.thatsit, { size: 58, w: 600, fam: 'serif', color: P.red });
  };
  MORE.push((sh) => sh(ev.faa5 - 0.45, SC.faa5, 'whip'));

  SC.treaty5 = (ctx, t) => {
    const t0 = ev.strange - 0.4;
    K.bgGrad(ctx, '#F3ECDF', '#E4D9C5');
    rise(ctx, "Here's the strange part.", W / 2, 540, t, ev.strange, { size: 96, w: 600, fam: 'serifI', align: 'center', out: ev.treaties - 0.3 });
    const a = io(t, ev.treaties - 0.3, 0.5);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    K.doc(ctx, 300, 330, 300, 380, { title: 'SPACE TREATIES', lines: 8, rot: -0.05 });
    txt(ctx, '1967 · 1972', 300, 570, { size: 34, w: 800, color: P.ink2, align: 'center' });
    // diagram: launching country -> rocket -> damage abroad -> responsibility comes back
    K.flagUS(ctx, 760, 700, 200); txt(ctx, 'Launching country', 860, 860, { size: 32, w: 800, color: P.ink, align: 'center' });
    K.flagMX(ctx, 1460, 700, 200, 3, t); txt(ctx, 'Another country', 1560, 860, { size: 32, w: 800, color: P.ink, align: 'center' });
    const arc = arcPts([880, 680], [1550, 680], 380, 60), u = io(t, Wt('c5', 'rocket', 3) - 0.2, 1.1, ease.inOutQuad);
    lineP(ctx, arc, P.ink2, 5, u, [14, 12]);
    if (u > 0 && u < 1) { const [x, y] = at(arc, u); K.starship(ctx, x, y + 40, 0.12, { flame: 0.8, t }); }
    K.boom(ctx, 1550, 660, t, Wt('c5', 'damage') - 0.05, 0.3, 13);
    chip(ctx, 'DAMAGE', 1560, 560, t, Wt('c5', 'damage') + 0.1, { bg: P.red, size: 28 });
    const back = arcPts([1500, 900], [880, 900], -160, 50), ub = io(t, ev.responsible - 0.4, 0.8, ease.inOutCubic);
    lineP(ctx, back, P.orange, 10, ub);
    if (ub > 0.98) poly(ctx, [[880, 900], [915, 880], [912, 925]], P.orange);
    stamp(ctx, 'RESPONSIBLE', 860, 630, t, ev.responsible + 0.1, { size: 60, w: 800, color: P.orange, rot: -0.05 });
    // not the company
    const c = pop(t, ev.notco - 0.1, 0.4);
    if (c > 0) { ctx.save(); ctx.translate(1580, 260); ctx.scale(c, c); rr(ctx, -200, -70, 400, 140, 20, P.ink); txt(ctx, 'THE COMPANY', 0, 14, { size: 40, w: 800, ls: 4, color: '#fff', align: 'center' }); K.cross(ctx, 0, 0, 1.6, io(t, ev.notco + 0.15, 0.35)); ctx.restore(); }
    ctx.restore();
  };
  MORE.push((sh) => sh(ev.strange - 0.45, SC.treaty5, 'wipe'));

  SC.versus5 = (ctx, t) => {
    const t0 = Wt('c5', 'so', 2) - 0.3;
    K.bgGrad(ctx, '#1F2C46', '#2B3F62');
    const o = io(t, t0, 0.4, ease.outExpo);
    // Mexico card
    ctx.save(); ctx.translate(-(1 - o) * 600, 0); rr(ctx, 160, 300, 560, 420, 30, '#0E6B45'); K.flagMX(ctx, 340, 380, 200, 3, t); txt(ctx, 'MEXICO', 440, 640, { size: 76, w: 800, color: '#fff', align: 'center' }); ctx.restore();
    txt(ctx, 'vs', 960, 545, { size: 90, w: 600, fam: 'serifI', color: '#fff', align: 'center', alpha: o });
    // SpaceX card slides out on "opponent", Washington slams in
    const out = io(t, ev.opponent + 0.1, 0.5, ease.inBack);
    ctx.save(); ctx.translate(out * 900, 0); ctx.globalAlpha = 1 - out * 0.6; rr(ctx, 1200, 300, 560, 420, 30, '#fff'); txt(ctx, 'SPACEX', 1480, 540, { size: 84, w: 800, ls: 6, color: P.ink, align: 'center' }); ctx.restore();
    const w = pop(t, ev.washington, 0.35);
    if (w > 0) { ctx.save(); ctx.translate(1480, 510); ctx.scale(w, w); rr(ctx, -280, -210, 560, 420, 30, '#26467E'); K.building(ctx, 0, 70, 0.75, { color: '#fff', ink: '#9DB2D6', dome: true }); txt(ctx, 'WASHINGTON', 0, 170, { size: 62, w: 800, color: '#fff', align: 'center' }); ctx.restore(); }
    K.flashScreen(ctx, t, ev.washington, 0.5, 10);
    rise(ctx, "Mexico's real opponent isn't SpaceX.", W / 2, 180, t, t0 + 0.2, { size: 54, w: 600, fam: 'serif', color: '#fff', align: 'center', out: ev.washington - 0.1 });
    rise(ctx, "It's Washington.", W / 2, 180, t, ev.washington - 0.15, { size: 70, w: 600, fam: 'serif', color: P.gold, align: 'center', out: ev.rules5 - 0.25 });
    // rules written for governments
    const r = io(t, ev.rules5 - 0.2, 0.5);
    if (r > 0) {
      ctx.fillStyle = `rgba(20,30,48,${0.9 * r})`; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = r;
      K.doc(ctx, 560, 560, 340, 440, { title: 'OUTER SPACE TREATY', lines: 9, rot: -0.04 });
      txt(ctx, '1967', 560, 850, { size: 54, w: 800, color: '#fff', align: 'center' });
      for (let i = 0; i < 5; i++) { const p = pop(t, ev.companies5 - 0.3 + i * 0.12, 0.4); ctx.save(); ctx.translate(1120 + i * 150, 760); ctx.scale(p, p); K.starship(ctx, 0, 0, 0.5, {}); rr(ctx, -60, 10, 120, 40, 20, P.orange); txt(ctx, 'COMPANY', 0, 38, { size: 18, w: 800, ls: 2, color: '#fff', align: 'center' }); ctx.restore(); }
      txt(ctx, '2026', 1420, 850, { size: 54, w: 800, color: '#fff', align: 'center', alpha: io(t, ev.companies5, 0.4) });
      ctx.restore();
      rise(ctx, 'Rules written for governments.', W / 2, 180, t, ev.rules5, { size: 56, w: 600, fam: 'serif', color: '#fff', align: 'center', out: ev.companies5 - 0.5 });
      rise(ctx, 'Rockets that belong to companies.', W / 2, 180, t, ev.companies5 - 0.45, { size: 56, w: 600, fam: 'serif', color: P.gold, align: 'center' });
    }
  };
  MORE.push((sh) => sh(Wt('c5', 'so', 2) - 0.35, SC.versus5, 'push'));

  // ================= CHAPTER 6: 456 =================
  SC.count6 = (ctx, t) => {
    const t0 = CH.c6.start - 0.3;
    K.bgGrad(ctx, '#1E2B45', '#2A3D60');
    rise(ctx, 'And this is just the beginning.', W / 2, 540, t, t0 + 0.4, { size: 80, w: 600, fam: 'serifI', color: '#fff', align: 'center', out: ev.october - 0.2 });
    const d = pop(t, ev.october - 0.05, 0.45) * (1 - io(t, ev.n456 - 0.2, 0.3));
    if (d > 0) { ctx.save(); ctx.translate(960, 560); ctx.scale(d, d); K.doc(ctx, 0, 0, 380, 480, { title: 'FAA STUDY', lines: 9 }); chip(ctx, 'OCTOBER 2026', 0, -280, t, ev.october, { bg: P.us, size: 30 }); txt(ctx, 'Starbase launch plan', 0, 200, { size: 30, w: 800, color: P.ink, align: 'center' }); ctx.restore(); }
    // 456 rockets
    if (t > ev.n456 - 0.3) {
      const cols = 38, N = 456, fill = io(t, ev.n456 - 0.1, 2.2, ease.inOutQuad);
      for (let i = 0; i < N; i++) { if (i / N > fill) break; const c = i % cols, r = Math.floor(i / cols); ctx.save(); ctx.translate(250 + c * 38, 380 + r * 46); poly(ctx, [[0, -16], [7, -4], [7, 14], [-7, 14], [-7, -4]], i % 19 === 0 ? P.orange : '#E8ECF0'); ctx.restore(); }
      D.counter(ctx, { x: 960, y: 290, from: 0, to: 456, t, t0: ev.n456 - 0.1, t1: ev.n456 + 2.1, size: 150, color: '#fff', align: 'center', fam: 'Inter', weight: 800 });
      txt(ctx, 'LAUNCHES A YEAR · UP TO', 960, 345, { size: 30, w: 800, ls: 5, color: P.gold, align: 'center', alpha: io(t, ev.n456 + 0.4, 0.4) });
      K.flashScreen(ctx, t, ev.n456, 0.25, 10);
    }
    SC.chapterCard(ctx, t, t0 + 0.1, 6, '456');
  };
  MORE.push((sh) => sh(CH.c6.start - 0.3, SC.count6, 'irisIn'));

  SC.land6 = (ctx, t) => {
    const t0 = ev.n912 - 0.5;
    K.bgGrad(ctx, '#1E2B45', '#2A3D60');
    const cols = 48, N = 912, fill = io(t, ev.n912 - 0.1, 1.6, ease.inOutQuad);
    for (let i = 0; i < N; i++) { if (i / N > fill) break; const c = i % cols, r = Math.floor(i / cols); const x = 200 + c * 32, y = 380 + r * 34; poly(ctx, [[x - 6, y - 8], [x + 6, y - 8], [x, y + 8]], '#9ED0E8'); }
    D.counter(ctx, { x: 960, y: 290, from: 456, to: 912, t, t0: ev.n912 - 0.1, t1: ev.n912 + 1.5, size: 150, color: '#9ED0E8', align: 'center', fam: 'Inter', weight: 800 });
    txt(ctx, 'LANDINGS · UP TO', 960, 345, { size: 30, w: 800, ls: 5, color: P.gold, align: 'center', alpha: io(t, ev.n912, 0.4) });
  };
  MORE.push((sh) => sh(ev.n912 - 0.55, SC.land6, 'push'));

  SC.paths6 = (ctx, t) => {
    const t0 = ev.cross - 0.9;
    const cam = M.cam(t, [[t0, -88, 23, 46], [ev.airspace + 1, -86, 22.5, 52]]);
    const mx = io(t, Wt('c6', 'mexico', 1) - 0.1, 0.4), cu = io(t, ev.cuba - 0.1, 0.4), ja = io(t, ev.jamaica - 0.1, 0.4);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: '#F3B57A', a: 0.4 + 0.6 * mx, hatch: mx > 0.5 ? 'rgba(200,60,40,0.35)' : null }, Cuba: { color: '#F3B57A', a: cu, hatch: cu > 0.5 ? 'rgba(200,60,40,0.35)' : null }, Jamaica: { color: '#F3B57A', a: ja } } });
    // return paths from the east, some over Mexico
    for (let i = 0; i < 14; i++) {
      const st = [-60 + R(i, 111) * 4, 14 + R(i, 112) * 8], mid = [-86 + R(i, 113) * 6, 16 + R(i, 114) * 6];
      const a = M.proj(cam, ...st), b = M.proj(cam, ...SB), m = M.proj(cam, ...mid);
      const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push([(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]]); }
      lineP(ctx, pts, i % 3 ? 'rgba(255,255,255,0.75)' : P.orange, 3, io(t, t0 + i * 0.12, 1.6, ease.inOutQuad));
    }
    M.pin(ctx, cam, ...SB, 'Starbase', t, t0, { color: P.ink, side: 'left', size: 30 });
    const tag = (lon, lat, s, a0) => { const [x, y] = M.proj(cam, lon, lat); chip(ctx, s, x, y, t, a0, { bg: P.red, size: 24 }); };
    tag(-101, 22.5, 'MEXICO · CLOSE AIRSPACE', Wt('c6', 'mexico', 1));
    tag(-79, 21.6, 'CUBA', ev.cuba);
    tag(-77.3, 17.4, 'JAMAICA', ev.jamaica);
    label(ctx, 'THE FAA SAYS', 130, 158, t, t0 + 0.4, { color: P.red, plate: true });
    K.cap(ctx, 'Other countries would be expected to close their airspace.', 120, 1000, t, ev.airspace - 1.6, { size: 42 });
  };
  MORE.push((sh) => sh(ev.cross - 0.95, SC.paths6, 'zoom'));

  SC.think6 = (ctx, t) => {
    const t0 = ev.think - 0.3;
    K.bgGrad(ctx, '#8DC2DD', '#EAF1EE');
    const a = io(t, ev.american - 0.2, 0.5);
    // left: an American rocket goes up
    ctx.save(); ctx.globalAlpha = a;
    rr(ctx, -10, 900, W + 20, 200, 0, '#CDBA8E');
    const up = Math.max(0, t - ev.american - 0.6);
    K.flagUS(ctx, 120, 760, 110);
    K.starship(ctx, 380, 900 - 80 * up * up, 0.6, { flame: clamp(up * 3), t });
    // right: other skies are cleared
    for (let i = 0; i < 12; i++) { const x = 820 + (i % 6) * 180, y = 360 + Math.floor(i / 6) * 200; const gone = io(t, ev.clear - 0.3 + i * 0.05, 0.4); K.plane(ctx, x + gone * 300, y - gone * 80, 1.2, -0.2, '#fff', 1 - gone); }
    chip(ctx, 'SKIES CLEARED', 1340, 760, t, ev.clear, { bg: P.red, size: 34 });
    ctx.restore();
    ctx.fillStyle = `rgba(16,24,38,${0.85 * (1 - a)})`; ctx.fillRect(0, 0, W, H);
    rise(ctx, 'Think about that.', W / 2, 560, t, ev.think, { size: 110, w: 600, fam: 'serifI', color: '#fff', align: 'center', out: ev.american - 0.1 });
    rise(ctx, 'An American company runs a test flight…', 760, 150, t, ev.american, { size: 46, w: 800, color: P.ink });
    rise(ctx, '…and other countries clear their skies.', 760, 215, t, Wt('c6', 'and', 5), { size: 46, w: 800, color: P.red });
  };
  MORE.push((sh) => sh(ev.think - 0.35, SC.think6, 'fade'));

  SC.flip6 = (ctx, t) => {
    const t0 = ev.ask - 0.3;
    const f = io(t, ev.ask, 0.7, ease.inOutCubic);
    const sx = Math.cos(f * Math.PI);
    K.bgGrad(ctx, '#F3ECDF', '#E3D8C4');
    ctx.save(); ctx.translate(W / 2, 0); ctx.scale(Math.max(0.02, Math.abs(sx)), 1); ctx.translate(-W / 2, 0);
    if (sx > 0) { K.flagUS(ctx, 300, 400, 300); K.flagMX(ctx, 1320, 400, 300, 4, t); txt(ctx, 'launches', 960, 500, { size: 48, w: 600, fam: 'serifI', color: P.ink, align: 'center' }); }
    else {
      // the other way round: a Mexican company's rocket parts on a Texas beach
      ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); ctx.restore();
      K.sky(ctx, '#8DC2DD', '#F2E8D2'); K.beach(ctx, t, { horizon: 460, shore: 620 });
      K.flagMX(ctx, 140, 140, 150, 4, t); txt(ctx, 'A Mexican company', 320, 200, { size: 46, w: 800, color: P.ink, alpha: io(t, ev.mexicanco, 0.4) });
      for (let i = 0; i < 8; i++) { const p = io(t, ev.mexicanco + 0.6 + i * 0.12, 0.6, ease.outBounce); K.debrisPiece(ctx, 500 + i * 150, lerp(-100, 820 + (i % 3) * 40, p), 0.9, i * 0.7, i % 4); }
      const tb = pop(t, ev.texasbeach - 0.1, 0.4); ctx.save(); ctx.translate(1520, 220); ctx.scale(tb, tb); K.flagUS(ctx, -110, -100, 160); rr(ctx, -150, 0, 300, 70, 12, P.ink); txt(ctx, 'TEXAS BEACH', 0, 48, { size: 32, w: 800, ls: 3, color: '#fff', align: 'center' }); ctx.restore();
      const c = pop(t, ev.wait - 1.2, 0.5); if (c > 0) { ctx.save(); ctx.translate(960, 420); ctx.scale(c, c); K.clockFace(ctx, 0, 0, 120, t * 3, 2); ctx.restore(); }
    }
    ctx.restore();
    rise(ctx, 'Ask it the other way round.', W / 2, 860, t, ev.ask, { size: 72, w: 600, fam: 'serifI', align: 'center', out: ev.mexicanco - 0.2 });
    rise(ctx, 'How long would Washington wait?', W / 2, 1000, t, ev.wait - 1.4, { size: 66, w: 600, fam: 'serif', align: 'center', color: P.ink });
  };
  MORE.push((sh) => sh(ev.ask - 0.35, SC.flip6, 'whip'));

  // ================= CHAPTER 7: THE ENDING =================
  SC.fair7 = (ctx, t) => {
    const t0 = CH.c7.start - 0.3;
    K.bgGrad(ctx, '#F3ECDF', '#E4D9C5');
    for (let i = 0; i < 14; i++) {
      const x = 260 + (i % 7) * 200, y = 420 + Math.floor(i / 7) * 220;
      const unk = R(i, 121) < 0.45, g = unk ? io(t, ev.right7 + 0.2 + i * 0.05, 0.5) : 0;
      ctx.save(); ctx.globalAlpha = 1 - (ev.else7 < t ? io(t, ev.else7 - 0.3, 0.4) * 0.85 : 0);
      K.debrisPiece(ctx, x, y, 1.2, R(i, 122) * 2, i % 4, g > 0.5 ? '#B5B0A8' : undefined);
      if (g > 0) { ctx.globalAlpha *= g; chip(ctx, '?', x + 60, y - 50, t, ev.right7 + 0.2 + i * 0.05, { bg: P.grey, size: 28 }); }
      ctx.restore();
    }
    const tu = io(t, ev.else7 - 0.3, 0.6);
    if (tu > 0) { K.turtle(ctx, 960, 620, 1.8, { rot: -Math.PI / 2, mono: '#8C8F94', alpha: tu, swim: 0 }); ['Disease?', 'Fishing nets?', 'Pollution?'].forEach((s, i) => chip(ctx, s, 600 + i * 360, 900, t, ev.else7 + 0.2 + i * 0.2, { bg: P.slate, size: 30 })); }
    rise(ctx, 'SpaceX may well be right that some of it isn\u2019t its own.', 120, 200, t, t0 + 0.3, { size: 46, w: 600, fam: 'serif', out: ev.else7 - 0.4 });
    rise(ctx, 'The turtles may have died of something else.', 120, 200, t, ev.else7 - 0.35, { size: 46, w: 600, fam: 'serif' });
  };
  MORE.push((sh) => sh(CH.c7.start - 0.3, SC.fair7, 'fade'));

  SC.questions7 = (ctx, t) => {
    const t0 = ev.questions - 0.9;
    K.bgGrad(ctx, '#1E2B45', '#2B3F62');
    const qs = ['Whose debris is it?', 'What killed the turtles?', 'Who cleans it up?'];
    qs.forEach((s, i) => { const a = t0 + 0.4 + i * 0.4; const p = io(t, a, 0.5, ease.outExpo); const fo = i === 2 ? 1 : 1 - io(t, ev.point - 0.1, 0.4) * 0.7;
      ctx.save(); ctx.globalAlpha = p * fo; ctx.translate((1 - p) * 80, 0); txt(ctx, s, 200, 380 + i * 160, { size: i === 2 ? 96 * (1 + 0.15 * io(t, ev.point, 0.4)) : 84, w: 600, fam: 'serif', color: i === 2 && t > ev.point ? P.gold : '#fff' }); ctx.restore(); });
    label(ctx, 'REAL QUESTIONS', 200, 230, t, t0 + 0.2, { fg: '#fff', color: P.gold });
  };
  MORE.push((sh) => sh(ev.questions - 0.95, SC.questions7, 'push'));

  SC.answers7 = (ctx, t) => {
    const t0 = Wt('c7', 'right', 2) - 0.3;
    ctx.fillStyle = '#E9D6AE'; ctx.fillRect(0, 0, W / 2, H); ctx.fillStyle = '#22314C'; ctx.fillRect(W / 2, 0, W / 2, H);
    const v = io(t, ev.bags7 - 0.8, 0.8, ease.outCubic);
    for (let i = 0; i < 5; i++) K.person(ctx, 160 + i * 140, 880 + (1 - v) * 300, 1.6, { color: ['#2F8F6B', '#2F6F9F', '#C9573B', '#7A5BA6', '#2F8F6B'][i], bag: '#111' });
    txt(ctx, 'Volunteers with bags', W / 4, 300, { size: 54, w: 600, fam: 'serif', color: P.ink, align: 'center', alpha: io(t, ev.bags7 - 0.3, 0.4) });
    const s = pop(t, ev.nobody7 - 0.5, 0.5);
    if (s > 0) { ctx.save(); ctx.translate(W * 0.75, 620); ctx.scale(s, s); rr(ctx, -220, -170, 180, 50, 12, '#E0B45A'); rr(ctx, -220, -140, 440, 300, 16, '#F0C66A'); txt(ctx, 'Debris study', 0, 10, { size: 52, w: 600, fam: 'serif', color: P.ink, align: 'center' }); K.lock(ctx, 0, 110, 0.9, 1, P.ink); ctx.restore(); }
    txt(ctx, 'A study nobody can read', W * 0.75, 300, { size: 54, w: 600, fam: 'serif', color: '#fff', align: 'center', alpha: io(t, ev.nobody7 - 0.4, 0.4) });
    label(ctx, 'RIGHT NOW, THE ANSWERS COME FROM', W / 2, 150, t, t0 + 0.3, { fg: '#fff', align: 'center', color: P.orange });
    ctx.save(); ctx.globalAlpha = io(t, t0 + 0.3, 0.4); rr(ctx, W / 2 - 360, 100, 720, 70, 14, 'rgba(22,32,46,0.85)'); ctx.restore();
    label(ctx, 'RIGHT NOW, THE ANSWERS COME FROM', W / 2, 150, t, t0 + 0.3, { fg: '#fff', align: 'center', color: P.orange });
  };
  MORE.push((sh) => sh(Wt('c7', 'right', 2) - 0.35, SC.answers7, 'wipe'));

  SC.final7 = (ctx, t) => {
    const t0 = ev.space7 - 0.4;
    // sunset beach; a hatchling reaches the sea while the camera pulls back
    const z = lerp(1.35, 1, io(t, ev.companies7 - 0.5, 4, ease.inOutCubic));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    K.sky(ctx, '#E9956B', '#F6D7A8'); K.sun(ctx, 960, 420, 110, t);
    K.beach(ctx, t, { horizon: 470, shore: 640 });
    const u = io(t, ev.someone - 1.5, 4, ease.inOutQuad);
    K.hatchling(ctx, 960, lerp(980, 650, u), 0.5, -Math.PI / 2, t * 2, 1);
    ctx.restore();
    ctx.fillStyle = 'rgba(30,20,20,0.34)'; ctx.fillRect(0, 0, W, H);
    rise(ctx, 'Space has rules.', W / 2, 220, t, ev.space7, { size: 84, w: 600, fam: 'serif', color: '#fff', align: 'center', out: ev.companies7 - 0.6 });
    rise(ctx, 'They were written for countries.', W / 2, 320, t, ev.countries7 - 0.5, { size: 56, w: 600, fam: 'serifI', color: '#FFF3E0', align: 'center', out: ev.companies7 - 0.6, shadow: 14 });
    rise(ctx, 'Now the rockets belong to companies,', W / 2, 220, t, ev.companies7 - 0.5, { size: 64, w: 600, fam: 'serif', color: '#fff', align: 'center' });
    rise(ctx, 'and the beaches still belong to someone else.', W / 2, 310, t, ev.someone - 0.9, { size: 64, w: 600, fam: 'serif', color: '#FFE3B8', align: 'center', shadow: 14 });
  };
  MORE.push((sh) => sh(ev.space7 - 0.45, SC.final7, 'fade'));

  SC.end = (ctx, t) => {
    const t0 = ev.end;
    K.bgGrad(ctx, '#F5EFE3', '#EADFCB');
    const p = io(t, t0, 0.7, ease.outExpo);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 260, W, 330); ctx.clip();
    txt(ctx, 'Not Ours.', W / 2, 520 + (1 - p) * 300, { size: 200, w: 600, fam: 'serif', color: P.ink, align: 'center' }); ctx.restore();
    rr(ctx, W / 2 - 260 * io(t, t0 + 0.3, 0.6), 580, 520 * io(t, t0 + 0.3, 0.6), 8, 4, P.orange);
    const a = io(t, t0 + 0.8, 0.6);
    txt(ctx, 'Sources: UPI · KRGV · Al Jazeera · NPR · NBC News · The Texas Tribune · Excélsior · US Federal Register · FAA and SpaceX statements', W / 2, 720, { size: 24, w: 700, color: P.ink2, align: 'center', alpha: a });
    txt(ctx, 'Map data: Natural Earth · Illustrations are explanatory, not to scale', W / 2, 765, { size: 24, w: 700, color: P.ink2, align: 'center', alpha: a });
  };
  MORE.push((sh) => sh(ev.end, SC.end, 'fade'));
})();
