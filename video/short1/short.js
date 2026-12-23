// SHORT 1 v1.1 (9:16): the fragment. Case file (black/red) for evidence, hazard (yellow) for the rocket.
// Safe area: keep words and faces between y 230 and 1480 and x 60..960 (Shorts UI covers the rest).
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, KT = globalThis.KT, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, R, txt } = K;
  const C = KT.C, ev = S.ev, Wt = S.Wt;
  const SB = [-97.157, 25.997], BAG = [-97.15, 25.935];
  const NOTCH = [[560, 528, 34], [618, 512, 30], [672, 498, 26], [715, 487, 22]];

  // the fragment on sand; on "marks" each bite notch gets a red marker ring
  function fragOnSand(ctx, x, y, w, h, t) {
    KT.cover(ctx, KT.IMG.sand, x, y, w, h, 1.25, 0.5, 0.5); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y, w, h);
    const s = 0.98 * w / 980, fx = x + w / 2, fy = y + h / 2 + 20;
    K.fragment(ctx, fx, fy, s, { rot: -0.1 });
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.1); ctx.scale(s, s);
    NOTCH.forEach(([a, b, r], k) => { const p = ease.outBack(clamp((t - ev.marks - k * 0.09) / 0.3)); if (p <= 0) return;
      ctx.beginPath(); ctx.arc(a - 450, b - 300, (r + 18) * p, 0, 7); ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.stroke(); });
    const u = clamp((t - ev.says) / (ev.spacex0 - ev.says + 0.05));
    if (u < 1) for (let g = 0; g < 30; g++) { const ph = (t * (0.35 + U.hash(g, 8) * 0.4) + U.hash(g, 9)) % 1;
      ctx.fillStyle = `rgba(215,200,170,${0.8 * Math.sin(ph * Math.PI) * (1 - u)})`; ctx.fillRect(-420 + ph * 840, -120 + U.hash(g, 10) * 260 + Math.sin(ph * 9 + g) * 12, 6, 4); }
    if (u < 1) {
      ctx.save(); ctx.beginPath(); let any = false;
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
        const cxp = -330 + i * 80 + (U.hash(i, j, 4) - 0.5) * 30, cyp = -40 + j * 75 + (U.hash(i, j, 5) - 0.5) * 30;
        const k = clamp(((cxp + 360) / 720 - u * 1.25 + 0.25) / 0.25), rr = (78 + U.hash(i, j, 6) * 22) * k;
        if (rr > 2) { ctx.moveTo(cxp + rr, cyp); ctx.arc(cxp, cyp, rr, 0, 7); any = true; }
      }
      if (any) { ctx.clip(); KT.cover(ctx, KT.IMG.sand, -460, -200, 920, 420, 1.6, 0.3, 0.6); ctx.fillStyle = 'rgba(60,45,25,0.10)'; ctx.fillRect(-460, -200, 920, 420); }
      ctx.restore();
      // grains flicked away by the brush
      if (u > 0) for (let g = 0; g < 40; g++) { const gu = clamp(u * 1.2 - U.hash(g, 1) * 0.3); if (gu <= 0 || gu >= 1) continue;
        const gx = -330 + 720 * U.hash(g, 2) + gu * 260, gy = -40 + 150 * U.hash(g, 3) - Math.sin(gu * 3.1) * 120; ctx.fillStyle = `rgba(200,185,155,${1 - gu})`; ctx.fillRect(gx, gy, 7, 7); }
    }
    ctx.restore();
  }
  const fragPlain = (ctx, x, y, w, h) => { ctx.fillStyle = '#E4DED2'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 10, 0.95 * w / 980, { rot: -0.08 }); };
  const SH = [];
  const add = (at, draw, tin) => SH.push({ at, draw, in: tin });
  // camera keys: [time, zoom, world x, world y]; world (cx, cy) lands on screen (540, 800)
  function cam(t, keys) {
    let k = keys[0]; if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 1; i < keys.length; i++) { const a = keys[i - 1], b = keys[i]; if (t < b[0]) { const u = ease.inOutCubic(clamp((t - a[0]) / (b[0] - a[0]))); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } k = b; }
    return k.slice(1);
  }
  function head(ctx, lines, y0, size, a) { lines.forEach(([s, col], i) => txt(ctx, s, 80, y0 + i * size * 1.05, { size, w: 800, color: col, ls: -2, alpha: a, shadow: 18 })); }

  // ---------- 1. THE FRAGMENT: frame 1 is already the evidence ----------
  function s1(ctx, t) {
    KT.board(ctx, t);
    const [z, cx, cy] = cam(t, [[0, 1.0, 540, 820], [ev.look - 0.1, 1.14, 540, 815], [ev.closely + 0.4, 1.4, 540, 815], [ev.spacex0 - 0.1, 1.45, 540, 815], [ev.spacex0 + 0.3, 1.15, 540, 800],
      [ev.marks - 0.15, 1.15, 540, 800], [ev.marks + 0.4, 1.95, 720, 990], [ev.people - 0.2, 2.0, 725, 995], [ev.people + 0.45, 0.78, 600, 900]]);
    const [sx, sy] = K.shake(t, [[ev.spacex0, 16, 4], [ev.bite, 10, 3]]);
    const slam = 1 + 0.14 * (1 - ease.outExpo(clamp(t / 0.35)));
    ctx.save(); ctx.translate(540 + sx, 800 + sy); ctx.scale(z * slam, z * slam); ctx.rotate(0.03 * (slam - 1) / 0.14); ctx.translate(-cx, -cy);
    KT.print(ctx, fragOnSand, W / 2, 820, 940, 680, t, -1, { rot: -0.035, grade: 'none', seed: 3, label: 'ILLUSTRATION' });
    KT.circle(ctx, W / 2 - 10, 812, 300, 120, t, ev.spacex0 - 0.05, { seed: 2, w: 12 });
    ctx.restore();
    // bites, said out loud: a tag while we are close
    KT.tagR(ctx, 'TURTLE BITES?', 540, 1260, t, ev.edge - 0.05, { size: 70, align: 'center', rot: -0.03, out: ev.people - 0.1 });
    // the turtle joins the board
    KT.print(ctx, 'kemps_hold', 360, 1110, 560, 340, t, ev.turtle - 0.3, { rot: 0.05, grade: 'bw', seed: 7, z: 1.45, fx: 0.6, fy: 0.55, label: "KEMP'S RIDLEY · NASA PHOTO" });
    if (t > ev.turtle - 0.1) KT.string(ctx, [650, 890], [470, 990], t, ev.turtle - 0.1);
    // the headline: where it was found, then why it matters
    const swap = ev.turtle - 0.1, a1 = clamp((swap - t) / 0.15) * (1 - io(t, ev.closely + 0.2, 0.25)), a2 = clamp((t - swap) / 0.15);
    if (a1 > 0) head(ctx, [['WHOSE', C.paper], ['IS THIS?', C.red]], 250, 112, a1);
    if (a2 > 0) { const p = ease.outExpo(clamp((t - swap) / 0.35)); ctx.save(); ctx.translate((1 - p) * -120, 0); head(ctx, [["THE WORLD'S MOST", C.paper], ['ENDANGERED SEA TURTLE', C.red]], 300, 70, a2); ctx.restore(); }
    K.flashScreen(ctx, t, ev.spacex0, 0.45, 10); K.flashScreen(ctx, t, ev.bite, 0.2, 8);
  }
  add(0, s1, 'cut');

  // ---------- 2. THE ROCKET (hazard, a full-height booster) then THE BORDER (archive map) ----------
  add(ev.s2, (ctx, t) => {
    const t0 = ev.s2, tm = ev.right - 0.2;
    if (t < tm + 0.3) {
      ctx.save(); if (t > tm) ctx.globalAlpha = 1 - clamp((t - tm) / 0.3);
      KT.full(ctx, 'booster_night', t, t0 - 0.6, tm, { grade: 'color', from: [1.45, 0.47, 0.92], to: [1.3, 0.47, 0.18] });
      const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 700);
      KT.hazardBars(ctx, t, t0, { h: 40 });
      KT.tagY(ctx, 'STARSHIP', 80, 340, t, ev.starship - 0.05, { size: 96 });
      KT.tagY(ctx, 'THE BIGGEST ROCKET EVER BUILT', 80, 440, t, ev.starship + 0.3, { size: 40, inv: true });
      KT.mono(ctx, 'NASA PHOTO · SPACEX BOOSTER IN FLORIDA', 80, 520, t, t0 + 0.2, { size: 22, color: '#fff', plate: true });
      // "Here's the thing": hazard doors hold the frame shut until SpaceX
      const d = 1 - ease.inOutCubic(clamp((t - ev.s2 - 0.3) / 0.35));
      if (d > 0) { const hh = H / 2 * d; ctx.fillStyle = C.board; ctx.fillRect(0, 0, W, hh); ctx.fillRect(0, H - hh, W, hh);
        ctx.fillStyle = C.yel; ctx.fillRect(0, hh - 40, W, 40); ctx.fillRect(0, H - hh, W, 40); KT.stripes(ctx, 0, hh - 40, W, 40, t); KT.stripes(ctx, 0, H - hh, W, 40, t); }
      ctx.restore();
    }
    if (t > tm) {
      ctx.save(); ctx.globalAlpha = clamp((t - tm) / 0.3);
      const cm = M.cam(t, [[tm, -97.6, 26.25, 300], [ev.texas + 0.2, -97.26, 25.966, 1500], [ev.s3, -97.26, 25.966, 1560]]);
      KT.mapA(ctx, cm, t, { hl: { Mexico: { color: '#C9BDA3' } } });
      const lab = (s, lon, lat, a) => { const [x, y] = M.proj(cm, lon, lat); txt(ctx, s, x, y, { size: 64, w: 800, color: 'rgba(17,17,17,0.55)', align: 'center', ls: 6, alpha: io(t, a, 0.3) }); };
      lab('MEXICO', -97.42, 25.80, ev.right); lab('TEXAS', -97.36, 26.06, ev.texas - 0.1);
      KT.pin(ctx, cm, ...SB, 'STARSHIP LAUNCH SITE', t, ev.texas - 0.05, { side: 'left', size: 36 });
      KT.pin(ctx, cm, ...BAG, 'THIS BEACH', t, ev.right, { side: 'left', size: 36 });
      KT.tagR(ctx, 'RIGHT NEXT DOOR', 80, 340, t, ev.next - 0.05, { size: 60, rot: 0 });
      ctx.restore();
    }
  }, 'whip');

  // ---------- 3. TWO SIDES: Mexico (case file, top) vs SpaceX (hazard, bottom) ----------
  add(ev.s3, (ctx, t) => {
    const t0 = ev.s3, mid = 860;
    KT.board(ctx, t);
    KT.tagR(ctx, 'MEXICO', 80, 330, t, t0 + 0.05, { size: 64, rot: 0 });
    KT.print(ctx, 'cleanup', 560, 610, 820, 400, t, t0 + 0.1, { rot: -0.03, grade: 'bw', seed: 11, label: 'BEACH CLEAN-UP · NASA PHOTO · ILLUSTRATIVE' });
    KT.stampR(ctx, 'POLLUTION', 560, 630, t, ev.polluting - 0.03, { size: 96, rot: -0.12 });
    const dw = W * ease.outExpo(clamp((t - ev.spacex3 + 0.4) / 0.4));
    ctx.fillStyle = C.yel; ctx.fillRect(0, mid - 22, dw, 44); KT.stripes(ctx, 0, mid - 22, dw, 44, t);
    if (t > ev.spacex3 - 0.3) {
      KT.tagY(ctx, 'SPACEX', 80, 990, t, ev.spacex3 - 0.05, { size: 64 });
      KT.print(ctx, fragPlain, 540, 1175, 600, 240, t, ev.spacex3 - 0.1, { rot: 0.03, grade: 'none', seed: 12, label: 'ILLUSTRATION' });
      KT.tagY(ctx, 'NOT PROVEN', 540, 1300, t, ev.proven - 0.03, { size: 66, inv: true, align: 'center' });
    }
    K.flashScreen(ctx, t, ev.polluting, 0.25, 10);
    K.flashScreen(ctx, t, ev.proven, 0.25, 10, '255,210,0');
  }, 'flash');

  // ---------- 4. SOMEONE ELSE IN THIS FIGHT: a file with the name blacked out ----------
  add(ev.s4, (ctx, t) => {
    const t0 = ev.s4, ts = ev.someone - 0.05;
    KT.board(ctx, t);
    const z = lerp(1, 1.16, ease.inOutQuad(clamp((t - ev.someone) / 3.6))), beat = Math.max(0, Math.sin((t - ts) * Math.PI / 0.85)) ** 12 * (t > ts ? 0.012 : 0);
    ctx.save(); ctx.translate(W / 2, 950); ctx.scale(z + beat, z + beat); ctx.translate(-W / 2, -950);
    const dim = 1 - 0.55 * io(t, ev.almost, 0.6);
    ctx.save(); ctx.globalAlpha *= dim;
    KT.card(ctx, 90, 430, 400, t, t0, { head: 'SAYS: POLLUTION', text: 'Mexico', size: 64, rot: -0.04 });
    KT.card(ctx, 590, 430, 400, t, t0 + 0.12, { head: 'SAYS: NOT PROVEN', text: 'SpaceX', size: 64, rot: 0.04 });
    ctx.restore();
    // the file
    const p = ease.outCubic(clamp((t - ts) / 0.4));
    if (p > 0) {
      KT.string(ctx, [290, 600], [400, 760], t, ts + 0.2, { dur: 0.35 });
      KT.string(ctx, [790, 600], [680, 760], t, ts + 0.28, { dur: 0.35 });
      ctx.save(); ctx.translate(W / 2, 1010 + (1 - p) * 220); ctx.rotate(-0.02); ctx.globalAlpha *= p;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 20; ctx.fillStyle = C.paper; ctx.fillRect(-400, -250, 800, 500); ctx.restore();
      txt(ctx, 'THE THIRD SIDE', -350, -180, { size: 34, w: 700, fam: 'JBM', color: C.red, ls: 5 });
      ctx.fillStyle = C.ink; ctx.fillRect(-350, -158, 700, 3);
            const rb = ease.outCubic(clamp((t - ev.someone - 0.25) / 0.4)); ctx.fillStyle = '#0B0B0B'; ctx.fillRect(-350, -122, 700 * rb, 60);
      for (let i = 0; i < 5; i++) { const ww = 700 - (i % 3) * 120; ctx.fillStyle = 'rgba(17,17,17,0.28)'; ctx.fillRect(-350, -10 + i * 44, ww, 14);
        if (i === 1 || i === 3) { const rr = ease.outCubic(clamp((t - ev.fight - i * 0.08) / 0.3)); ctx.fillStyle = '#0B0B0B'; ctx.fillRect(-350 + 120, -20 + i * 44, (ww - 240) * rr, 32); } }
      ctx.restore();
      KT.stampR(ctx, 'REDACTED', W / 2 + 20, 1150, t, ev.fight + 0.15, { size: 100, rot: -0.14 });
    }
    ctx.restore();
    KT.tagR(ctx, 'A THIRD SIDE', 80, 330, t, ev.someone - 0.03, { size: 60, rot: 0 });
    K.flashScreen(ctx, t, ev.someone, 0.35, 12);
  }, 'push');

  // ---------- 5. WHO IS SIDE 3? then straight back to frame 1 (loop) ----------
  add(ev.s5, (ctx, t) => {
    const t0 = ev.s5;
    KT.board(ctx, t);
    KT.hazardBars(ctx, t, t0, { h: 40 });
    const p = ease.outExpo(clamp((t - t0) / 0.4));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 480, W, 500); ctx.clip();
    const IG = S.CUT === 'ig';
    txt(ctx, IG ? 'WHO SHOULD' : 'WHO ELSE', W / 2, 700 + (1 - p) * 320, { size: IG ? 150 : 170, w: 800, color: C.paper, align: 'center', ls: -6 });
    txt(ctx, IG ? 'CLEAN IT UP?' : 'IS IN THIS?', W / 2, 900 + (1 - p) * 320, { size: IG ? 136 : 150, w: 800, color: C.red, align: 'center', ls: -6 });
    ctx.restore();
    // the plate points down, to the Related-video link under the Short
    const b = io(t, ev.linked - 0.15, 0.25, ease.outBack);
    if (b > 0) { const bob = Math.sin((t - ev.linked) * 7) * 10 * clamp(t - ev.linked); ctx.save(); ctx.translate(W / 2, 1140 + bob); ctx.scale(b, b); ctx.fillStyle = C.yel; ctx.fillRect(-340, -64, 680, 128); txt(ctx, S.CUT === 'ig' ? 'LINK IN BIO' : 'FULL STORY  ↓', 0, 24, { size: 64, w: 800, color: C.ink, align: 'center' }); ctx.restore(); }
    if (S.CUT === 'ig') KT.tagR(ctx, 'COMMENT YOUR ANSWER', 540, 1290, t, t0 + 0.5, { size: 46, align: 'center', rot: -0.02 });
  }, 'whip');
  add(S.DURATION - 0.12, (ctx) => s1(ctx, 0), 'cut');

  // ---------- captions: up to 3 words, the spoken word in yellow, on a dark plate ----------
  // captions follow spoken phrases, never cut mid-thought
  const WD = S.WORDS.words.s1, CH = [], SIZES = [3, 5, 2, 2, 1, 4, 3, 2, 3, 6, 3, 2, 4, 3, 2, 2, 4, 2, 1, 2, 4, 5, 3, 4, 3].concat(S.CUT === 'ig' ? [2, 3, 3] : [2, 2]);
  { let i = 0; for (const n of SIZES) { CH.push(WD.slice(i, i + n)); i += n; } if (i !== WD.length) throw new Error('caption words ' + i + '/' + WD.length); }
  function captions(ctx, t) {
    let ci = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i][0][1] - 0.05) ci = i;
    if (ci < 0) return; const ch = CH[ci], nxt = ci + 1 < CH.length ? CH[ci + 1][0][1] : 1e9;
    if (t > Math.min(nxt, ch[ch.length - 1][2] + 0.6)) return;
    const words = ch.map((w) => w[0].replace(/\.\.\.$/, '…').toUpperCase());
    let size = 74; { const raw = K.tw(ctx, words.join(' '), 74, 800); if (raw > 880) size = Math.floor(74 * 880 / raw); }
    const sp = K.tw(ctx, ' ', size, 800), ws = words.map((w) => K.tw(ctx, w, size, 800)), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const y = 1420, a = clamp((t - ch[0][1] + 0.05) / 0.08);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,12,10,0.86)'; ctx.fillRect(W / 2 - tot / 2 - 28, y - size * 0.95, tot + 56, size * 1.32); ctx.restore();
    let x = W / 2 - tot / 2;
    words.forEach((w, i) => { const on = t >= ch[i][1] - 0.03; const k = on && t < (ch[i + 1] ? ch[i + 1][1] : ch[i][2] + 0.3); txt(ctx, w, x, y, { size, w: 800, color: k ? C.yel : C.paper, alpha: a * (on ? 1 : 0.45) }); x += ws[i] + sp; });
  }

  const film = Shots.film(SH.sort((a, b) => a.at - b.at), { end: S.DURATION });
  Studio.film({
    draw: (ctx, t) => { film(ctx, t); if (t < S.DURATION - 0.12) captions(ctx, t); },
    post: { grain: 0.05, vignette: 0.1 }, fadeOut: 0,
    init: async () => { await M.init(); await KT.init(); },
  });
})();
