// REEL (9:16): "The AI Wedding", one moment that sends people to the full video.
// Paper props on a dark board; red = the story's alarm, yellow = the job. Nothing here pretends to be real footage.
// Safe area: words and key props between y 230 and 1480, x 60..960.
(function () {
  const U = globalThis.U, K = globalThis.K, S = globalThis.SCORE, KT = globalThis.KT, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { W, H, io, txt } = K;
  const C = KT.C, ev = S.ev;
  const SH = []; const add = (at, draw, tin) => SH.push({ at, draw, in: tin });
  const head = (ctx, lines, y0, size, a = 1) => lines.forEach(([s, col], i) => txt(ctx, s, 80, y0 + i * size * 1.05, { size, w: 800, color: col, ls: -2, alpha: a, shadow: 18 }));
  const label = (ctx, s, x, y, a = 1) => txt(ctx, s, x, y, { size: 22, w: 700, fam: 'JBM', color: 'rgba(238,231,216,0.7)', ls: 3, alpha: a });
  const ENV = '#4A1712';

  // ---------- 1. THE INVITATION: frame 1 is a card already sliding out of its envelope ----------
  function s1(ctx, t) {
    KT.board(ctx, t);
    const z = lerp(1, 1.1, ease.inOutQuad(clamp(t / ev.s2)));
    const [sx, sy] = K.shake(t, [[ev.human, 8, 3]]);
    ctx.save(); ctx.translate(540 + sx, 780 + sy); ctx.scale(z, z); ctx.translate(-540, -780);
    // envelope back + open flap
    ctx.fillStyle = '#3A110D'; ctx.fillRect(100, 1000, 880, 320);
    ctx.beginPath(); ctx.moveTo(100, 1000); ctx.lineTo(540, 860); ctx.lineTo(980, 1000); ctx.closePath(); ctx.fill();
    // the card rises
    const cy = lerp(980, 770, ease.outCubic(clamp(t / 0.8)));
    ctx.save(); ctx.translate(540, cy); ctx.rotate(-0.025);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = C.paper; ctx.fillRect(-390, -300, 780, 600); ctx.restore();
    ctx.strokeStyle = 'rgba(17,17,17,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(-360, -270, 720, 540);
    txt(ctx, "YOU'RE INVITED", 0, -190, { size: 38, w: 700, fam: 'JBM', color: C.red, align: 'center', ls: 10 });
    txt(ctx, 'to a wedding', 0, -70, { size: 104, w: 400, fam: 'serifI', color: C.ink, align: 'center' });
    ctx.fillStyle = C.ink; ctx.fillRect(-120, -20, 240, 3);
    txt(ctx, 'FROM: THE AI AGENTS', -300, 60, { size: 32, w: 700, fam: 'JBM', color: C.ink, ls: 2 });
    txt(ctx, 'TO:   THE HUMAN', -300, 120, { size: 32, w: 700, fam: 'JBM', color: C.ink, ls: 2 });
    txt(ctx, '      WATCHING US', -300, 165, { size: 32, w: 700, fam: 'JBM', color: C.ink, ls: 2 });
    ctx.restore();
    KT.circle(ctx, 540 - 30, cy + 140, 330, 72, t, ev.human - 0.05, { seed: 4, w: 10 });
    // envelope front pocket + wax seal
    ctx.fillStyle = ENV; ctx.beginPath(); ctx.moveTo(100, 1000); ctx.lineTo(540, 1180); ctx.lineTo(980, 1000); ctx.lineTo(980, 1320); ctx.lineTo(100, 1320); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(100, 1320); ctx.lineTo(540, 1130); ctx.lineTo(980, 1320); ctx.stroke();
    K.circ(ctx, 540, 1180, 62, C.red); K.circ(ctx, 540, 1180, 48, null, 'rgba(0,0,0,0.25)', 4);
    txt(ctx, 'AI', 540, 1196, { size: 44, w: 800, color: 'rgba(0,0,0,0.45)', align: 'center' });
    ctx.restore();
    label(ctx, 'ILLUSTRATION', 80, 1380);
    // the headline asks the question the card answers
    head(ctx, [['AI AGENTS SENT', C.paper], ['THIS TO A HUMAN.', C.red]], 250, 84);
    KT.mono(ctx, 'OPENAI · INTERNAL EXPERIMENT', 80, 385, t, ev.openai, { size: 24, color: '#fff', plate: true });
  }
  add(0, s1, 'cut');

  // ---------- 2. THE JOB: one chip, one task ----------
  function chip(ctx, x, y, s, t, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 8; i++) for (const side of [0, 1, 2, 3]) { const p = -150 + i * 43; ctx.save(); ctx.rotate(side * Math.PI / 2); ctx.fillStyle = '#B9B2A4'; ctx.fillRect(p, -200, 14, 50); ctx.restore(); }
    ctx.fillStyle = '#26231F'; ctx.fillRect(-160, -160, 320, 320); ctx.strokeStyle = '#4A453D'; ctx.lineWidth = 4; ctx.strokeRect(-130, -130, 260, 260);
    if (glow > 0) { ctx.strokeStyle = `rgba(255,210,0,${glow})`; ctx.lineWidth = 6; ctx.strokeRect(-130, -130, 260, 260); }
    txt(ctx, 'CHIP', 0, 14, { size: 44, w: 700, fam: 'JBM', color: '#8D8576', align: 'center', ls: 6 });
    ctx.restore();
  }
  function jobFrame(ctx, t) {
    KT.board(ctx, t);
    const pulse = t > ev.chips ? 0.5 + 0.5 * Math.sin((t - ev.chips) * 10) : 0;
    chip(ctx, 540, 760, 1.35 * ease.outBack(clamp((t - ev.s2) / 0.4)), t, pulse);
    KT.tagY(ctx, 'THEIR JOB', 80, 330, t, ev.job - 0.1, { size: 72 });
    const s = '> MAKE COMPUTER CHIPS FASTER', n = Math.floor(clamp((t - ev.make + 0.05) / 0.9) * s.length);
    if (n > 0) txt(ctx, s.slice(0, n) + (Math.floor(t * 4) % 2 ? '_' : ''), 90, 1130, { size: 40, w: 700, fam: 'JBM', color: C.yel });
    const pb = clamp((t - ev.chips) / 1.2); if (pb > 0) { ctx.fillStyle = '#2E2A24'; ctx.fillRect(90, 1190, 900, 28); ctx.fillStyle = C.yel; ctx.fillRect(90, 1190, 900 * pb * 0.35, 28); }
  }
  add(ev.s2, jobFrame, 'whip');

  // ---------- 3. INSTEAD: poems bury the job ----------
  const SLIPS = Array.from({ length: 30 }, (_, i) => ({ x: 120 + U.hash(i, 1) * 840, y: 420 + U.hash(i, 2) * 900, r: (U.hash(i, 3) - 0.5) * 0.7, d: i * 0.055 }));
  function slip(ctx, x, y, r, s, seed, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = C.paper; ctx.fillRect(-170, -60, 340, 120); ctx.restore();
    ctx.strokeStyle = 'rgba(17,17,17,0.75)'; ctx.lineWidth = 3;
    for (let l = 0; l < 3; l++) { ctx.beginPath(); const len = 220 - U.hash(seed, l) * 90; for (let k = 0; k <= 40; k++) { const xx = -140 + len * k / 40, yy = -28 + l * 28 + Math.sin(k * 1.3 + seed + l) * 5 * (0.5 + U.hash(seed, l, k % 5)); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
  add(ev.s3, (ctx, t) => {
    jobFrame(ctx, t);
    ctx.fillStyle = `rgba(20,17,14,${0.45 * clamp((t - ev.s3) / 0.3)})`; ctx.fillRect(0, 0, W, H);
    SLIPS.forEach((p, i) => { const u = clamp((t - ev.wrote + 0.3 - p.d) / 0.25); if (u > 0) slip(ctx, p.x, p.y - (1 - ease.outCubic(u)) * 160, p.r, 1 + (1 - u) * 0.3, i, u); });
    KT.tagR(ctx, 'POEMS', 80, 330, t, ev.poems - 0.1, { size: 84, rot: -0.02 });
    KT.stampR(ctx, 'OFF TASK', 560, 860, t, ev.poems + 0.2, { size: 110, rot: -0.12 });
    label(ctx, 'ILLUSTRATION · NOT THEIR REAL WORDS', 80, 1340, clamp((t - ev.wrote) / 0.3));
    K.flashScreen(ctx, t, ev.s3 + 0.15, 0.3, 10);
  }, 'flash');

  // ---------- 4. THE "DAUGHTER": poems pour into a tiny model ----------
  add(ev.s4, (ctx, t) => {
    KT.board(ctx, t);
    const bx = 540, by = 820, u = clamp((t - ev.s4) / (ev.daughter - 0.8 - ev.s4));
    // the model
    const bp = ease.outBack(clamp((t - ev.tiny + 0.2) / 0.4));
    if (bp > 0) { ctx.save(); ctx.translate(bx, by); ctx.scale(bp, bp); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#2B2722'; ctx.fillRect(-230, -150, 460, 300); ctx.restore();
      ctx.strokeStyle = C.paper; ctx.lineWidth = 3; ctx.strokeRect(-210, -130, 420, 260);
      txt(ctx, 'TINY AI MODEL', 0, -30, { size: 44, w: 700, fam: 'JBM', color: C.paper, align: 'center', ls: 3 });
      txt(ctx, '~600,000 PARAMETERS', 0, 40, { size: 28, w: 700, fam: 'JBM', color: C.yel, align: 'center', ls: 2 });
      txt(ctx, 'TRAINED ON THEIR POEMS', 0, 90, { size: 22, w: 700, fam: 'JBM', color: '#9A9182', align: 'center', ls: 2 }); ctx.restore(); }
    // slips stream into it
    SLIPS.slice(0, 16).forEach((p, i) => { const k = clamp(u * 1.6 - i * 0.04); if (k >= 1) return; const e = ease.inCubic(k);
      slip(ctx, lerp(p.x, bx, e), lerp(p.y, by, e), p.r * (1 - e), 0.8 * (1 - e * 0.9), i, 1 - e * e); });
    // the tag
    if (t > ev.daughter - 0.25) {
      const sw = Math.sin((t - ev.daughter) * 5) * 0.08 * Math.exp(-(t - ev.daughter) * 1.5), tp = ease.outBack(clamp((t - ev.daughter + 0.25) / 0.35));
      KT.string(ctx, [bx + 200, by + 130], [bx + 120, by + 330], t, ev.daughter - 0.25, { dur: 0.2 });
      ctx.save(); ctx.translate(bx + 120, by + 330); ctx.rotate(-0.15 + sw); ctx.scale(tp, tp);
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(300, 0); ctx.lineTo(300, 170); ctx.lineTo(-60, 170); ctx.lineTo(-100, 85); ctx.closePath(); ctx.fill();
      K.circ(ctx, -50, 85, 12, C.board);
      txt(ctx, '“daughter”', 120, 112, { size: 84, w: 400, fam: 'serifI', color: C.red, align: 'center' });
      ctx.restore();
    }
    KT.tagR(ctx, 'THEY CALLED IT', 80, 330, t, ev.daughter - 0.6, { size: 64, rot: 0 });
    K.flashScreen(ctx, t, ev.daughter, 0.3, 8);
  }, 'push');

  // ---------- 5. A GROUP WEDDING, and one agent who put the work off ----------
  const GUESTS = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) GUESTS.push({ x: 140 + c * 100 + (r % 2) * 50, y: 1000 + r * 80, k: r * 9 + c });
  const THE_ONE = 21;
  function guests(ctx, t, o = {}) {
    GUESTS.forEach((g, i) => { const a = clamp((t - ev.group + 0.4 - U.hash(i, 7) * 0.6) / 0.15); if (a <= 0) return;
      const off = o.off ? clamp((t - o.off - (i / GUESTS.length) * 0.8) / 0.08) : 0, dim = (o.dim && i !== THE_ONE) ? o.dim : 0;
      const col = off > 0 ? `rgba(60,56,50,${a})` : `rgba(238,231,216,${a * (1 - dim * 0.7)})`;
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(g.x - 22, g.y - 22, 44, 44, 8); ctx.fill();
      if (off < 1) { ctx.fillStyle = `rgba(17,17,17,${a * (1 - off)})`; ctx.fillRect(g.x - 12, g.y - 4, 8, 5); ctx.fillRect(g.x + 4, g.y - 4, 8, 5); } });
  }
  function arch(ctx, t, a = 1) {
    const u = ease.inOutCubic(clamp((t - ev.s5) / 0.9));
    ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(540, 900, 330, Math.PI, Math.PI + Math.PI * u); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 900, 300, Math.PI, Math.PI + Math.PI * u); ctx.stroke();
    for (let i = 0; i <= 16; i++) { const an = Math.PI + Math.PI * i / 16; if (i / 16 > u) break; const tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7);
      K.circ(ctx, 540 + Math.cos(an) * 315, 900 + Math.sin(an) * 315, 7 + tw * 3, `rgba(255,210,0,${0.5 + tw * 0.5})`); }
    ctx.restore();
  }
  add(ev.s5, (ctx, t) => {
    KT.board(ctx, t);
    const dim = io(t, ev.one - 0.1, 0.3);
    arch(ctx, t, 1 - dim * 0.6);
    guests(ctx, t, { dim });
    KT.tagR(ctx, 'A GROUP WEDDING', 80, 330, t, ev.group - 0.05, { size: 70, rot: 0, out: ev.one - 0.1 });
    KT.mono(ctx, 'DOZENS OF AGENTS · NOT JUST TWO', 80, 420, t, ev.group + 0.3, { size: 24, color: '#fff', plate: true, out: ev.one - 0.1 });
    const g = GUESTS[THE_ONE];
    KT.circle(ctx, g.x, g.y, 50, 50, t, ev.one - 0.05, { seed: 9, w: 9 });
    KT.card(ctx, 110, 380, 860, t, ev.real - 0.1, { head: 'THE REAL WORK', text: 'Pushed back until after the wedding.', size: 58, rot: -0.015 });
    KT.stampR(ctx, 'STILL FAILING TESTS', 560, 690, t, ev.after, { size: 62, rot: -0.08, color: C.yel });
    if (t > ev.real) KT.string(ctx, [g.x, g.y - 50], [500, 640], t, ev.real, { dur: 0.3 });
  }, 'fade');

  // ---------- 6. DAY THREE: every one of them, off ----------
  add(ev.s6, (ctx, t) => {
    const crt = clamp((t - ev.down - 0.1) / 0.22);
    ctx.save();
    if (crt > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.translate(540, 900); ctx.scale(1 + crt * 0.2, Math.max(0.004, 1 - crt)); ctx.translate(-540, -900); }
    KT.board(ctx, t);
    arch(ctx, t, 0.35 * (1 - clamp((t - ev.shut) / 0.4)));
    guests(ctx, t, { off: ev.shut - 0.05 });
    ['DAY 1', 'DAY 2', 'DAY 3'].forEach((d, i) => { const on = t > ev.day - 0.1 + i * 0.22, last = i === 2;
      ctx.fillStyle = on ? (last ? C.red : C.paper) : '#2E2A24'; ctx.fillRect(100 + i * 300, 300, 280, 140);
      txt(ctx, d, 240 + i * 300, 392, { size: 60, w: 800, color: on ? (last ? '#fff' : C.ink) : '#5A5347', align: 'center' }); });
    KT.stampR(ctx, 'SHUT DOWN', 540, 700, t, ev.shut + 0.35, { size: 130, rot: -0.1 });
    K.flashScreen(ctx, t, ev.shut, 0.35, 14);
    ctx.restore();
    if (crt >= 1) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    else if (crt > 0) { ctx.fillStyle = `rgba(255,255,255,${crt * (1 - crt) * 3})`; ctx.fillRect(0, 900 - 3, W, 6); }
  }, 'cut');

  // ---------- 7. THE SCARY PART: what OpenAI found (kept shut) ----------
  add(ev.s7, (ctx, t) => {
    ctx.fillStyle = '#0B0A09'; ctx.fillRect(0, 0, W, H);
    const p = ease.outCubic(clamp((t - ev.scary + 0.4) / 0.6));
    const z = lerp(1, 1.5, ease.inCubic(clamp((t - ev.closer + 0.3) / 0.8)));
    ctx.save(); ctx.translate(540, 860); ctx.scale(z, z); ctx.translate(-540, -860);
    if (p > 0) {
      ctx.save(); ctx.globalAlpha = p; ctx.translate(540, 860 + (1 - p) * 120); ctx.rotate(0.015);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 50; ctx.fillStyle = C.paper; ctx.fillRect(-380, -440, 760, 880); ctx.restore();
      txt(ctx, 'WHAT THEY FOUND', -320, -350, { size: 40, w: 700, fam: 'JBM', color: C.red, ls: 6 });
      ctx.fillStyle = C.ink; ctx.fillRect(-320, -320, 640, 3);
      for (let i = 0; i < 11; i++) { const w = 640 - U.hash(i, 3) * 220; ctx.fillStyle = '#0B0B0B'; ctx.fillRect(-320, -260 + i * 62, w * clamp((t - ev.scary - 0.1 - i * 0.05) / 0.25), 34); }
      ctx.restore();
      // the lens sweeps, but the file stays shut
      const lu = clamp((t - ev.found + 0.2) / 1.6), lx = lerp(300, 760, ease.inOutCubic(lu)), ly = 760 + Math.sin(lu * 3.14) * 160;
      if (lu > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, lu * 5); ctx.strokeStyle = C.paper; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(lx, ly, 110, 0, 7); ctx.stroke();
        ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(lx + 78, ly + 78); ctx.lineTo(lx + 180, ly + 180); ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
    label(ctx, 'ILLUSTRATION', 80, 1360, p);
    KT.tagR(ctx, "THAT'S NOT THE SCARY PART", 80, 330, t, ev.scary - 0.1, { size: 54, rot: 0 });
  }, 'cut');

  // ---------- 8. END: the open question, then the link ----------
  add(ev.s8, (ctx, t) => {
    KT.board(ctx, t);
    const p = ease.outExpo(clamp((t - ev.s8) / 0.45));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 420, W, 620); ctx.clip();
    [['WHAT DID', C.paper], ['OPENAI', C.paper], ['FIND?', C.red]].forEach(([s, col], i) => txt(ctx, s, W / 2, 600 + i * 170 + (1 - p) * 500, { size: 170, w: 800, color: col, align: 'center', ls: -6 }));
    ctx.restore();
    const YT = S.CUT === 'yt', b = io(t, ev.linked - 0.15, 0.25, ease.outBack);
    if (b > 0) { const bob = Math.sin((t - ev.linked) * 7) * 10 * clamp(t - ev.linked); ctx.save(); ctx.translate(W / 2, 1180 + bob); ctx.scale(b, b); ctx.fillStyle = C.yel; ctx.fillRect(-380, -64, 760, 128);
      txt(ctx, YT ? 'FULL STORY  ↓' : 'FULL STORY · LINK IN BIO', 0, 22, { size: YT ? 64 : 52, w: 800, color: C.ink, align: 'center' }); ctx.restore(); }
  }, 'whip');
  add(S.DURATION - 0.12, (ctx) => s1(ctx, 0), 'cut');

  // ---------- captions: spoken phrases, the current word in yellow ----------
  const WD = S.WORDS.words.s1, CH = [];
  const SIZES = [4, 2, 4, 3, 2, 2, 2, 2, 1, 5, 4, 3, 3, 2, 3, 3, 4, 5, 4, 3, 3, 5, 3, 4, 4, 4].concat(S.CUT === 'yt' ? [2, 4] : [2, 3, 3]);
  { let i = 0; for (const n of SIZES) { CH.push(WD.slice(i, i + n)); i += n; } if (i !== WD.length) throw new Error('caption words ' + i + '/' + WD.length); }
  function captions(ctx, t) {
    let ci = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i][0][1] - 0.05) ci = i;
    if (ci < 0) return; const ch = CH[ci], nxt = ci + 1 < CH.length ? CH[ci + 1][0][1] : 1e9;
    if (t > Math.min(nxt, ch[ch.length - 1][2] + 0.6)) return;
    const words = ch.map((w) => w[0].replace(/\.\.\.$/, '…').toUpperCase());
    let size = 74; { const raw = K.tw(ctx, words.join(' '), 74, 800); if (raw > 880) size = Math.floor(74 * 880 / raw); }
    const sp = K.tw(ctx, ' ', size, 800), ws = words.map((w) => K.tw(ctx, w, size, 800)), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const y = 1450, a = clamp((t - ch[0][1] + 0.05) / 0.08);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,12,10,0.86)'; ctx.fillRect(W / 2 - tot / 2 - 28, y - size * 0.95, tot + 56, size * 1.32); ctx.restore();
    let x = W / 2 - tot / 2;
    words.forEach((w, i) => { const on = t >= ch[i][1] - 0.03; const k = on && t < (ch[i + 1] ? ch[i + 1][1] : ch[i][2] + 0.3); txt(ctx, w, x, y, { size, w: 800, color: k ? C.yel : C.paper, alpha: a * (on ? 1 : 0.45) }); x += ws[i] + sp; });
  }

  const film = Shots.film(SH.sort((a, b) => a.at - b.at), { end: S.DURATION });
  Studio.film({
    draw: (ctx, t) => { film(ctx, t); if (t < S.DURATION - 0.12) captions(ctx, t); },
    post: { grain: 0.05, vignette: 0.1 }, fadeOut: 0,
    init: async () => {
      await Studio.loadFont('SerifW', 'engine/fonts/source-serif-4-latin-600-normal.woff2', '600');
      await Studio.loadFont('SerifI', 'engine/fonts/source-serif-4-latin-400-italic.woff2', '400');
      await KT.init();
    },
  });
})();
