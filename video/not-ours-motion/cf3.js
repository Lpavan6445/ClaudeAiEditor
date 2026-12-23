// CASE FILE scenes, part 3: chapter 5 (WASHINGTON), chapter 6 (THE BEGINNING), chapter 7 (ANSWERS) and the end card
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, KT = globalThis.KT, FOOT = globalThis.FOOT;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, R, txt } = K;
  const { C } = KT;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const SH = (globalThis.CF_SHOTS = globalThis.CF_SHOTS || []);
  const add = (at, draw, tin) => SH.push({ at, draw, in: tin });
  const ILL = 'NASA FOOTAGE · FLORIDA · ILLUSTRATIVE', ILLP = 'NASA PHOTO · FLORIDA · ILLUSTRATIVE';
  const SB = [-97.157, 25.997], MXC = [-99.13, 19.43], DC = [-77.04, 38.9];
  const fragDraw = (ctx, x, y, w, h) => { ctx.fillStyle = '#E4DED2'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 10, 0.92 * w / 980, { rot: -0.08, labelU: 1 }); };
  // a typed paper document with lines revealed as they are spoken
  function sheet(ctx, x, y, w, h, t, t0, o = {}) {
    const p = ease.outCubic(clamp((t - t0) / 0.45)); if (p <= 0) return;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2 + (1 - p) * 140); ctx.rotate(o.rot || 0); ctx.globalAlpha *= p; ctx.translate(-w / 2, -h / 2);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h); ctx.restore();
    if (o.head) { txt(ctx, o.head, 50, 70, { size: 26, w: 700, fam: 'JBM', color: C.grey, ls: 3 }); ctx.fillStyle = C.ink; ctx.fillRect(50, 90, w - 100, 3); }
    if (o.body) o.body(ctx, w, h);
    ctx.restore();
  }

  // ===== CHAPTER 5: WASHINGTON =====
  add(CH.c5.start - 0.3, (ctx, t) => {
    const t0 = CH.c5.start - 0.3;
    const cam = M.cam(t, [[t0, -89, 27, 34], [ev.federal + 0.5, -88, 28, 30]]);
    KT.mapA(ctx, cam, t, { hl: { Mexico: { color: '#C9BDA3' } } });
    KT.chapter(ctx, t, t0 + 0.1, 5, 'WASHINGTON');
    KT.pin(ctx, cam, ...MXC, 'MEXICO CITY', t, ev.seven - 0.2, { side: 'left' });
    const a = M.proj(cam, ...MXC), b = M.proj(cam, ...DC);
    KT.string(ctx, a, b, t, ev.sixteen - 0.1, { dur: 1.2 });
    KT.pin(ctx, cam, ...DC, 'FAA · WASHINGTON', t, ev.federal - 0.1, { side: 'right' });
    KT.tagR(ctx, 'DECEMBER 7', 110, 230, t, ev.dec7 - 0.1, { size: 60 });
    KT.tagR(ctx, '7 MEXICAN AGENCIES', 110, 330, t, ev.seven - 0.05, { size: 44, rot: -0.02 });
    // the document travels along the string
    const u = ease.inOutCubic(clamp((t - ev.sixteen) / 1.4));
    if (t > ev.sixteen - 0.2) { const [px, py] = K.at(K.arcPts(a, b, 40, 60), u); ctx.save(); ctx.translate(px, py - 60); ctx.rotate(-0.08); ctx.fillStyle = C.paper; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.fillRect(-55, -70, 110, 140); ctx.shadowBlur = 0; for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(17,17,17,0.5)'; ctx.fillRect(-40, -48 + i * 16, 80 - (i % 3) * 14, 5); } ctx.restore(); txt(ctx, '16 PAGES', px, py + 40, { size: 30, w: 800, fam: 'JBM', color: C.red, align: 'center', halo: 'rgba(238,231,216,0.9)' }); }
  }, 'paper');

  add(176.0, (ctx, t) => {
    const t0 = 176.0;
    KT.board(ctx, t);
    sheet(ctx, 180, 130, 1100, 860, t, t0, { rot: -0.012, head: 'MEXICO → FAA · WHAT MEXICO ASKED FOR', body: (c) => {
      const rows = [[['Make SpaceX pay to remove rocket debris', 'from Mexican waters.'], 176.3, ev.pay], [['Real-time warnings when a rocket', 'explodes or loses parts.'], 182.0, ev.realtime]];
      rows.forEach(([ls, a, hk], i) => { const y = 200 + i * 300; if (t < a - 0.1) return;
        txt(c, String(i + 1), 50, y, { size: 56, w: 800, color: C.red });
        ls.forEach((l, li) => K.rise(c, l, 120, y + li * 66, t, 0, { times: KT.wt(li ? a + 1.6 : a, l.split(' ').length), size: 44, w: 600, fam: 'serif', color: C.ink, d: 0.3 }));
        c.save(); c.globalCompositeOperation = 'multiply'; if (i) KT.highlight(c, 116, y - 46, K.tw(c, 'Real-time warnings', 44, 600, 'serif') + 8, 56, t, hk + 0.4); else KT.highlight(c, 116 + K.tw(c, 'Make ', 44, 600, 'serif'), y - 42, K.tw(c, 'SpaceX pay', 44, 600, 'serif') + 8, 56, t, hk + 0.15); c.restore(); });
    } });
    KT.stampR(ctx, 'PAY', 1520, 330, t, ev.pay - 0.03, { size: 120, rot: -0.12 });
    // the alert banner (hazard) for real-time warnings
    const al = io(t, ev.realtime - 0.1, 0.3, ease.outExpo);
    if (al > 0) { ctx.save(); ctx.translate(1530, 690); ctx.scale(al, al); ctx.fillStyle = C.yel; ctx.fillRect(-260, -150, 520, 300); KT.stripes(ctx, -260, -150, 520, 26, t); KT.warn(ctx, 0, -20, 1.1); txt(ctx, 'LIVE WARNING', 0, 110, { size: 44, w: 800, color: C.ink, align: 'center' }); ctx.restore(); }
    K.flashScreen(ctx, t, ev.explodes, 0.25, 10, '255,210,0');
  }, 'push');

  add(186.2, (ctx, t) => {
    const t0 = 186.2;
    const cam = M.cam(t, [[t0, -91, 24.8, 40], [ev.faa5, -91, 24.8, 44]]);
    KT.mapH(ctx, cam, t, {});
    KT.hazardBars(ctx, t, t0);
    KT.tagY(ctx, "MEXICO'S NAVY:", 90, 190, t, ev.navy - 0.1, { size: 50 });
    const n = Math.round(globalThis.Data ? 50 * clamp((t - ev.fifty) / 1.6) : 0);
    for (let i = 0; i < 50; i++) { const d = ev.fifty + i * 0.032; if (t < d) continue;
      const lo = -96.5 + R(i, 81) * 11, la = 20.5 + R(i, 82) * 8; const [x, y] = M.proj(cam, lo, la); const s = pop(t, d, 0.25);
      ctx.save(); ctx.translate(x, y); ctx.rotate(R(i, 83) * 6); ctx.scale(s, s); ctx.fillStyle = C.yel; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); }
    if (t > ev.fifty - 0.2) {
      ctx.fillStyle = C.yel; ctx.fillRect(1240, 300, 560, 340); KT.stripes(ctx, 1240, 300, 560, 24, t);
      txt(ctx, 'UP TO', 1290, 400, { size: 40, w: 800, color: C.ink });
      globalThis.Data.counter(ctx, { x: 1290, y: 560, from: 0, to: 50, t, t0: ev.fifty, t1: ev.fifty + 1.6, size: 170, color: C.ink, align: 'left', fam: 'Inter', weight: 800 });
      txt(ctx, 'LARGE PIECES', 1540, 470, { size: 36, w: 800, color: C.ink });
      txt(ctx, 'IN THE GULF', 1540, 515, { size: 36, w: 800, color: C.ink });
      txt(ctx, 'EVERY YEAR', 1540, 560, { size: 36, w: 800, color: C.red });
    }
    KT.cap(ctx, 'Launches could leave up to fifty large pieces of debris in the Gulf every year.', 90, 1000, t, 187.9, { size: 38 });
  }, 'whip');

  add(192.6, (ctx, t) => {
    const t0 = 192.6;
    KT.board(ctx, t);
    KT.card(ctx, 360, 240, 1200, t, t0, { head: 'THE FAA SAYS', text: "It's talking to Mexico through diplomatic channels.", size: 62, rot: -0.015 });
    KT.under(ctx, 600, 1230, 500, t, ev.diplomatic + 0.3);
    const a = io(t, ev.thatsit - 0.1, 0.2);
    if (a > 0) { ctx.save(); ctx.globalAlpha = a * 0.75; ctx.fillStyle = '#0E0C0A'; ctx.fillRect(0, 0, W, H); ctx.restore();
      KT.head(ctx, "THAT'S IT.", W / 2, 600, t, ev.thatsit, { size: 160, align: 'center' });
      KT.say(ctx, 'so far.', W / 2, 720, t, 197.3, { size: 70, w: 600, fam: 'serif', color: C.red, align: 'center' }); }
  }, 'push');

  add(198.0, (ctx, t) => {
    const t0 = 198.0;
    KT.board(ctx, t);
    KT.head(ctx, "HERE'S THE STRANGE PART.", W / 2, 560, t, 198.2, { size: 92, align: 'center', out: 199.5 });
    if (t > 199.4) {
      sheet(ctx, 260, 120, 1400, 640, t, 199.4, { rot: 0.008, head: 'THE SPACE TREATIES · 1967 & 1972 · PARAPHRASED', body: (c) => {
        const L = [['If a rocket causes damage in another country,', 201.0], ['the country that launched it', 203.5], ['is responsible.', 205.0]];
        L.forEach(([l, a], i) => K.rise(c, l, 60, 220 + i * 110, t, 0, { times: KT.wt(a, l.split(' ').length), size: 54, w: 600, fam: 'serif', color: C.ink, d: 0.3 }));
        c.save(); c.globalCompositeOperation = 'multiply'; KT.highlight(c, 54, 330 - 46, K.tw(c, L[1][0], 54, 600, 'serif') + 12, 64, t, 204.8, { dur: 0.5 }); KT.highlight(c, 54, 440 - 46, K.tw(c, L[2][0], 54, 600, 'serif') + 12, 64, t, ev.responsible + 0.5); c.restore();
      } });
      KT.card(ctx, 720, 800, 480, t, ev.notco - 0.15, { text: 'Not the company.', size: 58, rot: -0.03 });
      KT.strike(ctx, 820, 1140, 870, t, ev.notco + 0.25, { w: 10 });
    }
  }, 'paper');

  const fBoost = 'booster_night';
  add(Wt('c5', 'so', 2) - 0.2, (ctx, t) => {
    const t0 = Wt('c5', 'so', 2) - 0.2, tw = ev.washington - 0.08;
    KT.board(ctx, t);
    // MEXICO vs SPACEX ... becomes MEXICO vs WASHINGTON
    txt(ctx, 'MEXICO', W / 2, 260, { size: 120, w: 800, color: C.paper, align: 'center', alpha: io(t, t0, 0.3) });
    txt(ctx, 'vs', W / 2, 350, { size: 56, w: 600, fam: 'serif', color: C.red, align: 'center', alpha: io(t, t0 + 0.1, 0.3) });
    const sp = 1 - io(t, tw, 0.15), swd = K.tw(ctx, 'SPACEX', 120, 800, 'sans');
    if (sp > 0) { txt(ctx, 'SPACEX', W / 2, 490, { size: 120, w: 800, color: C.paper, align: 'center', alpha: io(t, t0 + 0.2, 0.3) * sp }); KT.strike(ctx, W / 2 - swd / 2 - 20, W / 2 + swd / 2 + 20, 450, t, ev.opponent + 0.4, { w: 14 }); }
    if (t > tw) { const p = ease.outExpo(clamp((t - tw) / 0.35)); ctx.save(); ctx.translate(0, (1 - p) * -60); txt(ctx, 'WASHINGTON', W / 2, 490, { size: 120, w: 800, color: C.red, align: 'center', alpha: p }); ctx.restore(); }
    K.flashScreen(ctx, t, ev.washington, 0.4, 14);
    // rules written for governments / rockets belong to companies
    if (t > ev.rules5 - 0.2) {
      KT.print(ctx, (c, x, y, w, h) => { c.fillStyle = C.paper; c.fillRect(x, y, w, h); txt(c, 'OUTER SPACE', x + w / 2, y + 120, { size: 44, w: 600, fam: 'serif', color: C.ink, align: 'center' }); txt(c, 'TREATY · 1967', x + w / 2, y + 180, { size: 34, w: 700, fam: 'JBM', color: C.grey, align: 'center' }); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(17,17,17,0.35)'; c.fillRect(x + 60, y + 230 + i * 26, w - 120 - (i % 2) * 70, 8); } }, 560, 800, 520, 420, t, ev.rules5 - 0.2, { rot: -0.04, grade: 'none', seed: 71, label: 'WRITTEN FOR GOVERNMENTS' });
      KT.print(ctx, fBoost, 1360, 800, 520, 420, t, 213.7, { rot: 0.04, grade: 'bw', seed: 72, label: 'NASA PHOTO · SPACEX BOOSTER, 2026' });
      KT.tagR(ctx, 'COMPANIES', 1360, 1030, t, ev.companies5 - 0.05, { size: 46, align: 'center' });
    }
  }, 'whip');

  // ===== CHAPTER 6: THE BEGINNING =====
  add(CH.c6.start - 0.3, (ctx, t) => {
    const t0 = CH.c6.start - 0.3;
    KT.board(ctx, t);
    KT.chapter(ctx, t, t0 + 0.1, 6, 'THE BEGINNING');
    KT.head(ctx, 'AND THIS IS JUST', W / 2, 520, t, 217.1, { size: 100, align: 'center', out: 219.0 });
    KT.head(ctx, 'THE BEGINNING.', W / 2, 640, t, 218.4, { size: 100, align: 'center', color: C.red, out: 219.0 });
    if (t > 219.0) {
      sheet(ctx, 360, 140, 1200, 760, t, 219.0, { rot: -0.01, head: 'FAA · STARBASE LAUNCH PLAN · UNDER STUDY', body: (c) => {
        txt(c, 'Starbase launches', 60, 260, { size: 64, w: 600, fam: 'serif', color: C.ink });
        txt(c, 'per year:', 60, 340, { size: 64, w: 600, fam: 'serif', color: C.ink });
        txt(c, 'Landings:', 60, 520, { size: 64, w: 600, fam: 'serif', color: C.ink, alpha: io(t, 226.4, 0.3) });
      } });
      KT.stampR(ctx, 'OCTOBER 2026', 1360, 230, t, ev.october - 0.05, { size: 52, rot: 0.08 });
    }
  }, 'paper');

  const fRl = FOOT.use('nightlaunch', 223.4, 229.2, { from: 0.2 });
  add(223.6, (ctx, t) => {
    const t0 = 223.6;
    const [sx, sy] = K.shake(t, [[ev.n456, 18, 4], [ev.n912, 22, 4]]);
    ctx.save(); ctx.translate(sx, sy);
    KT.full(ctx, fRl, t, t0, 229.1, { grade: 'hot', from: [1.1, 0.5, 0.6], to: [1.3, 0.5, 0.4] });
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
    KT.hazardBars(ctx, t, t0);
    KT.mono(ctx, 'LAUNCHES A YEAR · UP TO', 120, 250, t, t0 + 0.1, { size: 30, color: C.yel });
    globalThis.Data.counter(ctx, { x: 110, y: 560, from: 0, to: 456, t, t0: ev.n456 - 0.5, t1: ev.n456 + 0.9, size: 300, color: C.yel, align: 'left', fam: 'Inter', weight: 800 });
    if (t > 226.3) { KT.mono(ctx, 'LANDINGS · UP TO', 1080, 650, t, 226.3, { size: 30, color: '#fff' });
      globalThis.Data.counter(ctx, { x: 1070, y: 900, from: 0, to: 912, t, t0: ev.n912 - 0.4, t1: ev.n912 + 0.9, size: 240, color: '#fff', align: 'left', fam: 'Inter', weight: 800 }); }
    KT.credit(ctx, 'NASA NIGHT LAUNCH · ILLUSTRATIVE', t, t0);
    K.flashScreen(ctx, t, ev.n456, 0.35, 9, '255,210,0');
  }, 'flash');

  add(229.0, (ctx, t) => {
    const t0 = 229.0;
    const cam = M.cam(t, [[t0, -90, 22.5, 40], [237, -88, 21.5, 36]]);
    const hz = (k, a) => (t > a ? { color: '#2A2620', hatch: 'rgba(255,210,0,0.45)' } : undefined);
    KT.mapH(ctx, cam, t, { hl: { Mexico: hz('m', ev.cross), Cuba: hz('c', ev.cuba), Jamaica: hz('j', ev.jamaica) } });
    KT.hazardBars(ctx, t, t0);
    // return paths sweeping back over Mexico
    for (let i = 0; i < 5; i++) { const a = t0 + 0.2 + i * 0.18; const end = [-98 - i * 1.4, 20 + i * 1.1], st = [-87 + i * 1.5, 23.5 - i * 0.5];
      const pts = K.arcPts(M.proj(cam, ...st), M.proj(cam, ...end), 60 + i * 10, 50); K.lineP(ctx, pts, 'rgba(255,210,0,0.85)', 4, io(t, a, 1.1, ease.inOutQuad), [14, 10]); }
    KT.pin(ctx, cam, ...SB, 'STARBASE', t, t0, { color: C.yel, side: 'left', dark: true });
    const lab = (s, lo, la, a) => { if (t < a) return; const [x, y] = M.proj(cam, lo, la); KT.tagY(ctx, s, x, y, t, a, { size: 40, align: 'center' }); };
    lab('MEXICO', -102, 23.5, ev.cross + 0.2); lab('CUBA', -79, 22, ev.cuba); lab('JAMAICA', -77.3, 17.5, ev.jamaica);
    KT.tagY(ctx, 'EXPECTED TO CLOSE THEIR AIRSPACE', W / 2, 1000, t, ev.airspace - 0.6, { size: 52, align: 'center', inv: true });
    K.flashScreen(ctx, t, ev.airspace, 0.3, 10, '255,210,0');
  }, 'cut');

  const fTr = FOOT.use('trail', 237.6, 244.4, { from: 3, speed: 0.6 });
  add(ev.think - 0.2, (ctx, t) => {
    const t0 = ev.think - 0.2;
    KT.board(ctx, t);
    KT.head(ctx, 'THINK ABOUT THAT.', 90, 220, t, ev.think, { size: 84 });
    KT.print(ctx, fTr, 1300, 560, 900, 560, t, t0 + 0.4, { rot: 0.03, grade: 'bw', seed: 81, label: 'NASA · STARSHIP SEEN FROM THE SPACE STATION' });
    KT.card(ctx, 110, 380, 640, t, ev.american - 0.1, { head: 'ONE SIDE', text: 'An American company runs a test flight.', size: 46, rot: -0.03 });
    KT.card(ctx, 160, 700, 640, t, 241.3, { head: 'THE OTHER', text: 'Other countries are expected to clear their skies.', size: 46, rot: 0.02 });
    KT.under(ctx, 200, 560, 860, t, ev.clear + 0.1);
  }, 'push');

  add(ev.ask - 0.12, (ctx, t) => {
    const t0 = ev.ask - 0.12;
    KT.board(ctx, t);
    const f = io(t, t0, 0.2);
    KT.head(ctx, 'ASK IT THE OTHER WAY ROUND.', W / 2, 200, t, ev.ask, { size: 74, align: 'center' });
    KT.tagR(ctx, 'HYPOTHETICAL', 200, 330, t, ev.ask + 0.3, { size: 30 });
    KT.card(ctx, 180, 380, 700, t, ev.mexicanco - 0.15, { head: 'IF', text: 'A Mexican company dropped rocket parts…', size: 50, rot: -0.03 });
    KT.print(ctx, 'sand', 1350, 500, 700, 420, t, ev.texasbeach - 0.3, { rot: 0.03, grade: 'bw', seed: 91, label: '…ON A TEXAS BEACH' });
    KT.pinDot && t > ev.texasbeach && KT.pinDot(ctx, 1350, 500);
    // the clock: how long would Washington wait?
    const ca = io(t, 249.1, 0.3);
    if (ca > 0) { const cx = 560, cy = 890, r = 120; ctx.save(); ctx.globalAlpha = ca; K.circ(ctx, cx, cy, r, C.paper); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      const ang = -Math.PI / 2 + (t - 249.1) * 4; K.lineP(ctx, [[cx, cy], [cx + Math.cos(ang) * r * 0.8, cy + Math.sin(ang) * r * 0.8]], C.red, 8); K.circ(ctx, cx, cy, 12, C.ink); ctx.restore(); }
    KT.head(ctx, 'HOW LONG WOULD', 740, 880, t, 249.2, { size: 64 });
    KT.head(ctx, 'WASHINGTON WAIT?', 740, 960, t, 249.8, { size: 64, color: C.red });
  }, 'whip');

  // ===== CHAPTER 7: ANSWERS =====
  add(CH.c7.start - 0.3, (ctx, t) => {
    const t0 = CH.c7.start - 0.3;
    KT.board(ctx, t);
    KT.chapter(ctx, t, t0 + 0.1, 7, 'ANSWERS');
    KT.print(ctx, fragDraw, 560, 540, 760, 480, t, t0 + 0.2, { rot: -0.03, grade: 'none', seed: 101, label: 'EXHIBIT A' });
    KT.tagR(ctx, 'ORIGIN: UNPROVEN', 560, 830, t, ev.right7, { size: 46, align: 'center', rot: -0.02 });
    KT.print(ctx, 'kemps_hold', 1380, 520, 700, 460, t, 256.2, { rot: 0.04, grade: 'bw', seed: 102, z: 1.3, fx: 0.6, label: "KEMP'S RIDLEY · NASA PHOTO" });
    KT.tagR(ctx, 'CAUSE OF DEATH: ?', 1380, 800, t, ev.else7 - 0.1, { size: 46, align: 'center', rot: 0.02 });
    KT.cap(ctx, 'SpaceX may well be right that some of that debris isn\u2019t its own.', 90, 1000, t, 252.1, { size: 38, out: 256.1 });
    KT.cap(ctx, 'The dead turtles may have died of something else.', 90, 1000, t, 256.3, { size: 38 });
    const q = io(t, ev.questions - 0.4, 0.2);
    if (q > 0) { ctx.save(); ctx.globalAlpha = q * 0.85; ctx.fillStyle = '#0E0C0A'; ctx.fillRect(0, 0, W, H); ctx.restore();
      KT.head(ctx, 'REAL QUESTIONS.', W / 2, 500, t, 259.5, { size: 120, align: 'center' });
      KT.head(ctx, 'REAL ANSWERS.', W / 2, 640, t, 261.2, { size: 120, align: 'center', color: C.red }); }
  }, 'paper');

  add(ev.point - 0.6, (ctx, t) => {
    const t0 = ev.point - 0.6;
    KT.board(ctx, t);
    KT.head(ctx, "BUT THAT'S THE POINT.", W / 2, 180, t, 262.4, { size: 80, align: 'center' });
    KT.print(ctx, 'cleanup2', 560, 560, 760, 480, t, 265.4, { rot: -0.03, grade: 'bw', seed: 111, label: ILLP });
    KT.tagR(ctx, 'VOLUNTEERS WITH BAGS', 560, 860, t, ev.bags7 - 0.3, { size: 46, align: 'center' });
    // locked folder
    const p = pop(t, 267.0, 0.45);
    if (p > 0) { ctx.save(); ctx.translate(1370, 560); ctx.rotate(0.03); ctx.scale(p, p); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#D9B66E'; ctx.fillRect(-380, -280, 220, 70); ctx.fillRect(-380, -230, 760, 470); ctx.restore();
      txt(ctx, 'GOVERNMENT STUDY', -320, -120, { size: 36, w: 700, fam: 'JBM', color: '#5A4314', ls: 3 }); ctx.fillStyle = C.red; ctx.fillRect(-380, -20, 760, 60); ctx.restore(); }
    KT.stampR(ctx, 'NOBODY CAN READ IT', 1370, 760, t, ev.nobody7 - 0.05, { size: 54, rot: -0.06 });
    KT.cap(ctx, 'Right now, the answers are coming from', 90, 1010, t, 263.6, { size: 38, out: 265.5 });
  }, 'push');

  const fRel = FOOT.use('release', 268.8, 278.5, { speed: 0.6, from: 1 });
  add(ev.space7 - 0.35, (ctx, t) => {
    const t0 = ev.space7 - 0.35;
    KT.full(ctx, fRel, t, t0, 278, { grade: 'fade', from: [1.05, 0.5, 0.5], to: [1.25, 0.5, 0.55] });
    KT.scrim(ctx, 'bottom', 0.85);
    KT.say(ctx, 'Space has rules.', 110, 760, t, 269.2, { size: 72, w: 600, fam: 'serif', color: C.cream, shadow: 14, out: 272.3 });
    KT.say(ctx, 'They were written for countries.', 110, 860, t, 270.8, { size: 72, w: 600, fam: 'serif', color: C.cream, shadow: 14, out: 272.3 });
    KT.say(ctx, 'Now the rockets belong to companies,', 110, 760, t, 272.6, { size: 72, w: 600, fam: 'serif', color: C.cream, shadow: 14 });
    KT.say(ctx, 'and the beaches still belong to someone else.', 110, 860, t, 274.6, { size: 72, w: 600, fam: 'serif', color: C.cream, shadow: 14 });
    KT.under(ctx, 110 + K.tw(ctx, 'and the beaches still belong to ', 72, 600, 'serif'), 110 + K.tw(ctx, 'and the beaches still belong to someone else.', 72, 600, 'serif'), 885, t, 276.7, { w: 8 });
    KT.credit(ctx, "NASA FOOTAGE · KEMP'S RIDLEY RELEASE · ILLUSTRATIVE", t, t0);
  }, 'fade');

  // END CARD
  add(ev.end, (ctx, t) => {
    const t0 = ev.end;
    KT.board(ctx, t);
    const p = ease.outExpo(clamp((t - t0) / 0.5));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 250, W, 300); ctx.clip(); txt(ctx, 'NOT OURS.', W / 2, 500 + (1 - p) * 260, { size: 220, w: 800, color: C.paper, align: 'center', ls: -8 }); ctx.restore();
    KT.tagR(ctx, 'MEXICO vs SPACEX', W / 2, 640, t, t0 + 0.4, { size: 46, align: 'center', rot: -0.02 });
    KT.mono(ctx, 'SOURCES: UPI · KRGV · AL JAZEERA · NPR · NBC NEWS · TEXAS TRIBUNE · EXCÉLSIOR · US FEDERAL REGISTER · FAA & SPACEX STATEMENTS', W / 2, 860, t, t0 + 1.0, { size: 20, align: 'center', color: C.paper2, ls: 1, dur: 1.2 });
    KT.mono(ctx, 'NASA PHOTOS & FOOTAGE (PUBLIC DOMAIN), ILLUSTRATIVE WHERE NOTED · MAP DATA: NATURAL EARTH', W / 2, 900, t, t0 + 1.6, { size: 20, align: 'center', color: C.paper2, ls: 1, dur: 1.0 });
  }, 'paper');
})();
