
// "The AIs Got Married" full documentary. Every frame is drawn in code (Canvas2D, CPU only).
// window.setup(timeline) once, then window.renderFrame(t) per frame. All motion is keyed to
// word times from the narration (timeline.json cues, "chapter.word").
// v1 chapter graphics, ported to draw on the transparent overlay canvas of the WebGL engine.
import { ctx, lensU } from './engine.js';
const W = 1920, H = 1080, BAR = 92;
export const HERO = {};
let TL, CU, G, CH = {};
const MONO = '"JetBrains Mono","DejaVu Sans Mono",monospace', SERIF = '"Bitstream Charter","DejaVu Serif",serif';
const BONE = '#f3e6c8', AMBER = '#ffbe6e', RED = '#e4412e', TEAL = 'rgba(140,235,222,A)', CORAL = '#f08a5d';

// ---------- helpers ----------
function rngFrom(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp = (a,b,k)=>a+(b-a)*k;
const smooth = (a,b,x)=>{ const k = clamp((x-a)/(b-a)); return k*k*(3-2*k); };
const easeOutBack = k=>{ const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2); };
const easeOut = k=>1-Math.pow(1-clamp(k),3);
function hash(n){ const s=Math.sin(n*127.1)*43758.5453; return s-Math.floor(s); }
function c(key){ const v = CU[key]; if (v === undefined) throw new Error('cue ' + key); return v; }
// visibility window: fade in at a, out at b
const win = (t,a,b,fi=0.3,fo=0.3)=>smooth(a, a+fi, t) * (1 - smooth(b-fo, b, t));

const glowCache = {};
function glowSprite(col){
  if (glowCache[col]) return glowCache[col];
  const s = 128, g = document.createElement('canvas'); g.width = g.height = s;
  const x = g.getContext('2d'), gr = x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  gr.addColorStop(0, col.replace('A','1')); gr.addColorStop(0.18, col.replace('A','0.55'));
  gr.addColorStop(0.45, col.replace('A','0.14')); gr.addColorStop(1, col.replace('A','0'));
  x.fillStyle = gr; x.fillRect(0,0,s,s); return glowCache[col] = g;
}
function glow(x,y,r,col,a=1){ if (a<=0.003) return; ctx.globalAlpha = clamp(a); ctx.drawImage(glowSprite(col), x-r, y-r, 2*r, 2*r); ctx.globalAlpha = 1; }
function add(f){ ctx.globalCompositeOperation = 'lighter'; f(); ctx.globalCompositeOperation = 'source-over'; }
function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function text(s, x, y, font, col, a=1, align='left', base='middle'){
  if (a <= 0.003) return; ctx.globalAlpha = clamp(a); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.fillText(s, x, y); ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
// typewriter: shows the string typing from t0 over dur seconds
function typed(s, t, t0, dur){ return s.slice(0, Math.floor(clamp((t - t0) / dur) * s.length)); }
function typeText(s, t, t0, dur, x, y, font, col, a=1, align='left', caret=false){
  const v = typed(s, t, t0, dur); text(v, x, y, font, col, a, align);
  if (caret && t > t0 && Math.floor(t*2.5) % 2 === 0){ ctx.font = font; const w = ctx.measureText(v).width;
    const fs = parseInt(font.match(/(\d+)px/)[1]);
    ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(align==='center' ? x + w/2 + 6 : x + w + 6, y - fs*0.45, fs*0.5, fs*0.9); ctx.globalAlpha = 1; }
}
function vignette(s){ return;  const g = ctx.createRadialGradient(W/2,H/2,H*0.25,W/2,H/2,H*0.95);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,`rgba(0,0,0,${s})`); ctx.fillStyle = g; ctx.fillRect(0,0,W,H); }
function fade(a, col='0,0,0'){ if (a > 0.002){ ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0,0,W,H); } }
function letterbox(){ ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,BAR); ctx.fillRect(0,H-BAR,W,BAR); }

// common background: petrol night with drifting dust
let stars = [], dust = [];
function nightBg(t, dim=0){
  for (const s of stars){ const a = (0.2 + 0.4*(0.5+0.5*Math.sin(t*s.f + s.p))) * (1-dim);
    ctx.fillStyle = `rgba(240,228,200,${a})`; ctx.fillRect(s.x, s.y, s.s, s.s); }
}
function gridBg(t, a=0.06, col='120,200,190'){
  ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 1; ctx.beginPath();
  const off = (t*6) % 60;
  for (let x = -60 + off; x < W; x += 60){ ctx.moveTo(x,0); ctx.lineTo(x,H); }
  for (let y = 0; y < H; y += 60){ ctx.moveTo(0,y); ctx.lineTo(W,y); }
  ctx.stroke();
}
function motes(t, a, col='rgba(255,230,180,A)'){
  if (a <= 0) return;
  add(()=>{ for (const m of dust){ const y = H - ((m.y0 + t*m.sp) % 1) * (H + 100), x = m.x + Math.sin(t*0.7 + m.p)*30;
    glow(x, y, 9*m.s, col, a*0.45); } });
}

// lower third (typed), and the bracketed "label" tag used across chapters
function lowerThird(t, t0, t1, line1, line2, accent=CORAL){
  const a = win(t, t0, t1);
  if (a <= 0) return;
  const x = 120, y = H - BAR - 150;
  ctx.globalAlpha = a; ctx.fillStyle = accent; ctx.fillRect(x, y, 6, 84); ctx.globalAlpha = 1;
  text(typed(line1, t, t0, 0.6), x + 28, y + 20, `700 40px ${MONO}`, BONE, a);
  text(typed(line2, t, t0 + 0.35, 0.7), x + 28, y + 66, `400 26px ${MONO}`, 'rgba(243,230,200,0.72)', a);
}
function tag(s, x, y, col, a, size=26, align='left'){
  if (a <= 0) return;
  ctx.font = `600 ${size}px ${MONO}`; const w = ctx.measureText(s).width, p = size*0.55;
  const x0 = align === 'center' ? x - w/2 - p : x;
  ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x0, y - size*0.85, w + 2*p, size*1.7);
  ctx.globalAlpha = 1; text(s, x0 + p, y + 1, `600 ${size}px ${MONO}`, col, a);
}
function stamp(t, t0, t1, big, small, rot=-0.08, x=W/2, y=H/2, col=RED, size=132){
  const a = smooth(t0, t0 + 0.05, t) * (1 - smooth(t1 - 0.3, t1, t));
  if (a <= 0) return;
  const k = clamp((t - t0) / 0.18), sc = lerp(1.6, 1, easeOutBack(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = a;
  ctx.font = `800 ${size}px ${MONO}`; const w = ctx.measureText(big).width;
  ctx.strokeStyle = col; ctx.lineWidth = size/13; ctx.strokeRect(-w/2 - 50, -size*0.8, w + 100, size*1.6);
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(big, 0, 6);
  if (small){ ctx.font = `500 ${size*0.2}px ${MONO}`; ctx.fillStyle = 'rgba(240,110,90,0.85)'; ctx.fillText(small, 0, size*1.06); }
  ctx.restore(); ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}
function failing(t, t0, t1, x=W - 140, y=BAR + 80, size=34){
  const a = win(t, t0, t1, 0.08, 0.3); if (a <= 0) return;
  const blink = (t - t0) < 0.6 && Math.floor((t - t0) * 10) % 2 === 1 ? 0.3 : 1;
  text('CHIP TESTS: FAILING  ✕', x, y, `700 ${size}px ${MONO}`, RED, a*blink, 'right');
}
// agent "orb" (a glowing head on a tiny pixel body), used everywhere
function agent(x, y, s, col, a=1, t=0, p=0, body=true){
  if (a <= 0) return;
  const bob = Math.sin(t*2 + p)*1.5*s/6;
  if (body){ ctx.globalAlpha = a; ctx.fillStyle = '#1c2222'; ctx.fillRect(x - 2*s, y - 6*s - bob, 4*s, 6*s);
    ctx.fillStyle = '#2a3230'; ctx.fillRect(x - 2*s, y - 6*s - bob, 4*s, s); ctx.globalAlpha = 1; }
  add(()=>{ glow(x, y - 8.5*s - bob, 9*s, col, 0.85*a); glow(x, y - 8.5*s - bob, 2.6*s, 'rgba(255,255,255,A)', a); });
}
const HEADS = ['rgba(243,230,200,A)','rgba(255,180,90,A)','rgba(110,205,195,A)','rgba(200,215,160,A)','rgba(255,140,90,A)'];

// ---------- glitch ----------
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
function glitchAmount(t){ let g = 0; for (const [s,d,amp] of G) if (t >= s && t < s + d) g = Math.max(g, amp); return g; }
function applyGlitch(t, amt){
  return;
  const seed = Math.floor(t*30), bands = 6 + Math.floor(amt*14);
  for (let i=0;i<bands;i++){
    const y = Math.floor(hash(seed*13 + i)*H), h = 8 + Math.floor(hash(seed*7+i*3)*70*amt);
    ctx.drawImage(buf, 0, y, W, h, (hash(seed + i*17) - 0.5) * 260 * amt, y, W, h);
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35*amt; ctx.drawImage(buf, 14*amt, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(255,0,60,${0.10*amt})`; ctx.fillRect(0,0,W,H); ctx.globalAlpha = 1;
}
function scanlines(a){ lensU.uScan.value = Math.max(lensU.uScan.value, a); return; ctx.fillStyle = `rgba(0,0,0,${0.25*a})`; for (let y=0;y<H;y+=4) ctx.fillRect(0,y,W,2); }
function desat(a){ lensU.uDesat.value = Math.max(lensU.uDesat.value, a); return; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${clamp(a)})`; ctx.fillRect(0,0,W,H); ctx.globalCompositeOperation = 'source-over'; }

// =====================================================================================
// The village world (chapter 4, chapter 5's opening, chapter 6). Built once, driven by a state object.
// =====================================================================================
const TILE = 24, GROUND_Y = 744, ARCH = {x: 960, y: 744, r: 230};
let tiles = [], trees = [], bulbs = [], archOrbs = [], guests = [], visitors = [];
function buildWorld(R){
  const cols = Math.ceil(W/TILE)+2, rows = Math.ceil((H-GROUND_Y)/TILE)+1;
  for (let r=0;r<rows;r++) for (let cc=0;cc<cols;cc++){
    const x = cc*TILE - TILE, y = GROUND_Y + r*TILE, dPath = Math.abs((x+TILE/2) - 960) < 60, n = hash(cc*31.7 + r*7.3);
    let col;
    if (r === 0) col = n<0.5 ? '#55602f' : '#61703a';
    else if (dPath) col = n<0.5 ? '#6f5f4c' : '#7d6c57';
    else col = ['#323a1e','#3a4322','#2c331b','#414a26'][Math.floor(n*4)];
    const flower = r>0 && !dPath && n>0.9 ? (n>0.95?RED:BONE) : null;
    tiles.push({x,y,col,flower,key:(rows-r)*0.9 + R()*3.2});
  }
  tiles.sort((a,b)=>a.key-b.key); tiles.forEach((t,i)=>t.i = i/tiles.length);
  [[180,1.0],[330,0.8],[1590,0.9],[1760,1.1],[60,0.7],[1880,0.75]].forEach(([x,s],k)=>trees.push({x,s,k:k/6}));
  for (let s=0;s<2;s++){ const y0 = 120 + s*90, sag = 120 + s*40, n = 34;
    for (let i=0;i<=n;i++){ const u = i/n; bulbs.push({x:lerp(-40,W+40,u), y:y0 + sag*4*u*(1-u), u, s, p:R()*6.28,
      col:['rgba(255,190,110,A)','rgba(243,230,200,A)','rgba(110,205,195,A)','rgba(255,160,80,A)'][Math.floor(R()*4)]}); } }
  const N = 44;
  for (let i=0;i<=N;i++){ const a = Math.PI - Math.PI*i/N;
    archOrbs.push({x:ARCH.x + Math.cos(a)*ARCH.r, y:ARCH.y - 40 - Math.sin(a)*ARCH.r*1.15, order:1 - Math.abs(i - N/2)/(N/2), p:R()*6.28}); }
  let k = 0;
  for (let row=0; row<3; row++){ const n = 14 - row*2, y = GROUND_Y + 70 + row*72, spread = 640 + row*120;
    for (let j=0;j<n;j++){ const side = j < n/2 ? -1 : 1;
      guests.push({tx:960 + side*(110 + (Math.abs(j - (n-1)/2) - 0.5)*(spread/n)), ty:y, sx: side<0 ? -60 - R()*200 : W+60+R()*200,
        delay:R()*0.5 + row*0.12, col:HEADS[Math.floor(R()*HEADS.length)], p:R()*6.28, scale:1 - row*0.06 + 0.12, id:k++}); } }
  guests.push({tx:930, ty:GROUND_Y+18, sx:930, delay:0, col:'rgba(255,180,90,A)', p:1, scale:1.25, centre:true, id:k++});
  guests.push({tx:990, ty:GROUND_Y+18, sx:990, delay:0, col:'rgba(110,205,195,A)', p:2, scale:1.25, centre:true, id:k++});
  for (let i=0;i<4;i++) visitors.push({x:300 + i*420 + R()*120, y:GROUND_Y + 40 + R()*160, p:R()*6.28});
}
// S: {build, trees(t0), glow, wedding, arch, dozens, unbuild(0..1), flicker, guestsGone(t0|Infinity), zoom, cy, visitors}
function drawWorld(t, S){
  const zoom = S.zoom || 1, cx = 960 + (S.shake ? (hash(Math.floor(t*30))-0.5)*S.shake : 0), cy = S.cy || 640;
  ctx.setTransform(zoom,0,0,zoom, W/2 - cx*zoom, H/2 - cy*zoom);
  const ub = S.unbuild || 0, bp = smooth(S.build - 0.05, S.build + 1.3, t);
  nightBg(t, S.dim || 0, '#2a2618');
  add(()=>glow(960, GROUND_Y, 900, 'rgba(205,120,45,A)', 0.35*bp*(1-ub)));
  // bulbs
  const on = smooth(S.glow - 0.05, S.glow + 0.9, t);
  if (on > 0){
    ctx.strokeStyle = 'rgba(28,30,26,0.9)'; ctx.lineWidth = 2;
    for (let s=0;s<2;s++){ ctx.beginPath(); let f = true; for (const b of bulbs) if (b.s===s){ f ? ctx.moveTo(b.x,b.y) : ctx.lineTo(b.x,b.y); f=false; } ctx.stroke(); }
    add(()=>{ for (const b of bulbs){ const lit = clamp((on*1.3 - b.u)/0.3), die = clamp((ub*1.6 - b.u*0.6)/0.2);
      const fl = S.flicker && hash(Math.floor(t*14) + b.x) > 0.75 ? 0.15 : 1;
      const a = lit*(0.75 + 0.25*Math.sin(t*2.2 + b.p))*(1-die)*fl;
      glow(b.x, b.y + 6, 34, b.col, a); glow(b.x, b.y + 6, 7, 'rgba(255,255,255,A)', a); } });
  }
  // trees
  for (const tr of trees){
    const ap = smooth(S.build + 0.5 + tr.k*0.6, S.build + 0.85 + tr.k*0.6, t), gone = clamp((ub - 0.1 - tr.k*0.3)/0.15);
    if (ap <= 0 || gone >= 1) continue;
    const b = 18*tr.s, x = tr.x, base = GROUND_Y;
    ctx.globalAlpha = 1 - gone; ctx.save(); ctx.translate(x, base); ctx.scale(1, easeOutBack(ap)); ctx.translate(-x, -base);
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x - b/2, base - b*4, b, b*4);
    const leaf = ['#2e3a22','#3a4a2a','#4a5a33'];
    [[-2,-6],[-1,-6],[0,-6],[1,-6],[-3,-5],[-2,-5],[-1,-5],[0,-5],[1,-5],[2,-5],[-2,-7],[-1,-7],[0,-7],[1,-7],[-1,-8],[0,-8],[-3,-4],[2,-4],[-2,-4],[1,-4]]
      .forEach(([i,j],n)=>{ ctx.fillStyle = leaf[n%3]; ctx.fillRect(x + i*b, base + j*b, b, b); });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // tiles
  for (const tl of tiles){
    const ap = clamp((bp - tl.i*0.92)/0.08); if (ap <= 0) continue;
    const gone = clamp((ub - (1 - tl.i)*0.9)/0.1); if (gone >= 1) continue;
    const k = easeOutBack(ap), drop = (1-ap)*-40 + gone*gone*260, s = TILE*k*(1 - gone*0.6);
    ctx.globalAlpha = 1 - gone; ctx.fillStyle = tl.col; ctx.fillRect(tl.x + (TILE-s)/2, tl.y + (TILE-s)/2 + drop, s, s);
    if (tl.flower && ap > 0.9){ ctx.fillStyle = tl.flower; ctx.fillRect(tl.x+9, tl.y+8+drop, 6, 6); }
  }
  ctx.globalAlpha = 1;
  { const dg = ctx.createLinearGradient(0, GROUND_Y, 0, H+120);
    dg.addColorStop(0,'rgba(3,8,8,0)'); dg.addColorStop(0.35,'rgba(3,8,8,0.12)'); dg.addColorStop(1,'rgba(3,8,8,0.55)');
    ctx.fillStyle = dg; ctx.fillRect(-200, GROUND_Y, W+400, H); }
  // arch
  if (S.wedding !== undefined){
    const ign = smooth(S.wedding - 0.05, S.wedding + 0.7, t), full = smooth(S.arch - 0.1, S.arch + 0.25, t);
    const pa = smooth(S.wedding - 0.3, S.wedding, t)*(1 - clamp(ub*2));
    ctx.fillStyle = `rgba(110,90,70,${pa})`; ctx.fillRect(ARCH.x - ARCH.r - 14, ARCH.y - 60, 28, 60); ctx.fillRect(ARCH.x + ARCH.r - 14, ARCH.y - 60, 28, 60);
    add(()=>{ for (const o of archOrbs){ const lit = clamp((ign*1.25 - o.order)/0.25), die = clamp((ub*1.8 - (1-o.order)*0.5)/0.15);
        const fl = S.flicker && hash(Math.floor(t*20) + o.x) > 0.8 ? 0.2 : 1, a = lit*(0.7 + 0.3*Math.sin(t*3 + o.p))*(1-die)*fl;
        glow(o.x, o.y, 46 + full*20, 'rgba(255,175,85,A)', a*0.8); glow(o.x, o.y, 10, 'rgba(255,255,255,A)', a); }
      glow(ARCH.x, ARCH.y - 160, 420, 'rgba(230,140,60,A)', 0.35*full*(1 - clamp(ub*3)));
      // the "daughter" above the arch
      const da = smooth(S.wedding + 0.4, S.wedding + 1.4, t)*(1 - clamp(ub*1.2 - 0.2));
      const beat = Math.pow(Math.max(0, Math.sin(t*Math.PI*1.6)), 12), y = ARCH.y - 40 - ARCH.r*1.15 - 70 + Math.sin(t*1.3)*8;
      glow(ARCH.x, y, 90 + beat*40, TEAL, da*0.9); glow(ARCH.x, y, 26 + beat*8, 'rgba(255,255,255,A)', da); });
  }
  // guests
  if (S.dozens !== undefined){
    for (const g of guests.slice().sort((a,b)=>a.ty-b.ty)){
      const start = g.centre ? S.wedding : S.dozens - 0.1 + g.delay;
      const k = g.centre ? smooth(start, start + 0.5, t) : smooth(start, start + 1.3, t);
      if (k <= 0) continue;
      if (clamp((ub - hash(g.id)*0.5)/0.1) >= 1) continue;
      if (S.flicker && hash(g.id*3 + Math.floor(t*24)) > 0.75) continue;
      const x = g.centre ? g.tx : lerp(g.sx, g.tx, k), walking = k < 1 && !g.centre;
      const bob = walking ? Math.abs(Math.sin(t*10 + g.p))*6 : 0;
      agent(x, g.ty - bob, 6*g.scale, g.col, g.centre ? k : 1, t, g.p);
    }
  }
  // human visitors (white cursor arrows) on Saturday
  if (S.visitors !== undefined){
    for (const v of visitors){ const a = smooth(S.visitors + v.p*0.1, S.visitors + 0.4 + v.p*0.1, t)*(1 - clamp(ub*3)); if (a <= 0) continue;
      const x = v.x + Math.sin(t*0.9 + v.p)*40, y = v.y + Math.cos(t*0.7 + v.p)*20;
      ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.lineTo(x + 12, y + 33);
      ctx.lineTo(x + 20, y + 50); ctx.lineTo(x + 27, y + 47); ctx.lineTo(x + 19, y + 30); ctx.lineTo(x + 33, y + 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
      add(()=>glow(x + 10, y + 20, 60, 'rgba(255,255,255,A)', a*0.25)); }
  }
  ctx.setTransform(1,0,0,1,0,0);
}

// =====================================================================================
// Shared props
// =====================================================================================
let ring = [];        // agents around the message board
function messageBars(t, x0, y0, w, h, speed, a, mix){
  // abstract board: rows of unreadable text bars. mix(row) returns 0 (work, grey-teal) .. 1 (poem, amber)
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  const lh = 30, scroll = t*speed;
  for (let i = -1; i < h/lh + 2; i++){
    const row = Math.floor(scroll/lh) + i, y = y0 + h - (i*lh - (scroll % lh)) - 20;
    const m = mix ? mix(row) : 0;
    let x = x0 + 24 + hash(row)*40;
    ctx.globalAlpha = a; ctx.fillStyle = m > 0.5 ? `rgba(255,190,110,${0.55})` : `rgba(140,200,190,${0.35})`;
    ctx.fillRect(x, y, 60 + hash(row*5)*40, 9);
    x += 120 + hash(row*7)*30;
    if (m > 0.5){            // poem: wavy handwritten strokes
      ctx.strokeStyle = `rgba(255,200,130,${0.75})`; ctx.lineWidth = 3; ctx.beginPath();
      const len = 200 + hash(row*11)*(w - 420);
      for (let u = 0; u <= len; u += 6){ const yy = y + 4 + Math.sin(u*0.09 + row)*4 + Math.sin(u*0.23)*2; u ? ctx.lineTo(x+u, yy) : ctx.moveTo(x+u, yy); }
      ctx.stroke();
      if (hash(row*19) > 0.6){ text('♪', x + len + 20, y + 4, `400 26px ${SERIF}`, AMBER, a); }
    } else {
      const words = 3 + Math.floor(hash(row*11)*8);
      for (let k = 0; k < words && x < x0 + w - 60; k++){ const ww = 26 + hash(row*13+k)*90;
        ctx.fillStyle = `rgba(200,225,215,${0.12 + hash(row+k)*0.18})`; ctx.fillRect(x, y, ww, 9); x += ww + 14; }
    }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function chip(x, y, s, a, t, traceA){
  // a pixel computer chip with flowing data traces
  if (a <= 0) return;
  ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(140,200,190,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++){ const o = -s*0.42 + i*s*0.12;
    for (const [dx,dy,ex,ey] of [[o,-s/2,o,-s*1.1],[o,s/2,o,s*1.1],[-s/2,o,-s*1.1,o],[s/2,o,s*1.1,o]]){
      ctx.beginPath(); ctx.moveTo(x+dx, y+dy); ctx.lineTo(x+ex, y+ey); ctx.stroke(); } }
  ctx.fillStyle = '#16211f'; ctx.fillRect(x - s/2, y - s/2, s, s);
  ctx.strokeStyle = 'rgba(255,190,110,0.8)'; ctx.lineWidth = 4; ctx.strokeRect(x - s/2, y - s/2, s, s);
  ctx.fillStyle = '#22302c'; ctx.fillRect(x - s*0.3, y - s*0.3, s*0.6, s*0.6);
  ctx.globalAlpha = 1;
  if (traceA > 0) add(()=>{ for (let i = 0; i < 32; i++){ const side = i % 4, o = -s*0.42 + (i>>2)*s*0.12;
    const u = ((t*0.9 + hash(i)*1.0) % 1), d = s/2 + u*s*0.6;
    const [px,py] = side===0 ? [x+o, y-d] : side===1 ? [x+o, y+d] : side===2 ? [x-d, y+o] : [x+d, y+o];
    glow(px, py, 14, 'rgba(255,190,110,A)', traceA*a*(1-u)); } });
}
function checkRow(t, t0, s, x, y, state, a){
  // "[ ] OPTIMIZE THE CODE" style rows; state: 'open' | 'fail' | 'no'
  const ra = a*smooth(t0, t0 + 0.2, t); if (ra <= 0) return;
  ctx.globalAlpha = ra; ctx.strokeStyle = BONE; ctx.lineWidth = 3; ctx.strokeRect(x, y - 20, 40, 40); ctx.globalAlpha = 1;
  typeText(s, t, t0, 0.45, x + 70, y, `600 40px ${MONO}`, BONE, ra);
  if (state === 'fail' || state === 'no') text('✕', x + 20, y + 2, `700 40px ${MONO}`, RED, ra*smooth(t0 + 0.3, t0 + 0.4, t), 'center');
}

// =====================================================================================
// Chapters
// =====================================================================================
// ---- Cold open ----
function ch0(t){
  nightBg(t, 0.2); gridBg(t, 0.035);
  const inv = c('c0.invitation'), fr = c('c0.friend'), ag = c('c0.agents'), nv = c('c0.never'), two = c('c0.two'),
        sh = c('c0.shut'), dn = c('c0.down'), th = c('c0.this'), ds = c('c0.disclosed');
  // camera: bubble starts close, pulls back on "agents" to show the whole board of agents
  const pull = easeOut(smooth(ag - 0.1, ag + 1.6, t));
  const sc = lerp(1.0, 0.55, pull);
  ctx.save(); ctx.translate(W/2, H/2); ctx.scale(sc, sc); ctx.translate(-W/2, -H/2);
  // ring of agents around the bubble (appear on "agents")
  const ra = smooth(ag - 0.2, ag + 0.8, t);
  if (ra > 0){
    for (let i = 0; i < ring.length; i++){ const r = ring[i], ap = smooth(ag - 0.2 + r.d*0.9, ag + 0.2 + r.d*0.9, t);
      const off = smooth(sh + r.d*1.6, sh + 0.08 + r.d*1.6, t);
      if (ap <= 0 || off >= 1) continue;
      const x = W/2 + Math.cos(r.a)*r.R*1.55, y = H/2 + Math.sin(r.a)*r.R*0.95;
      ctx.strokeStyle = `rgba(255,190,110,${0.12*ap*(1-off)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(W/2, H/2); ctx.stroke();
      agent(x, y + 50, 7, r.col, ap*(1-off), t, r.p, false);
    }
  }
  // the invitation bubble
  const ba = smooth(inv - 0.4, inv - 0.1, t) * (1 - smooth(sh - 0.05, sh + 0.25, t));
  if (ba > 0){
    const bw = 820, bh = 190, bx = W/2 - bw/2, by = H/2 - bh/2;
    ctx.globalAlpha = ba; ctx.fillStyle = 'rgba(12,22,22,0.96)'; roundRect(bx, by, bw, bh, 40); ctx.fill();
    ctx.strokeStyle = 'rgba(255,180,90,0.8)'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1;
    typeText("You're invited.", t, inv - 0.1, 0.7, bx + 70, by + bh/2 + 4, `600 84px ${MONO}`, BONE, ba, 'left', true);
    // sender line: blank until "friend", then scrambles and resolves to a group of agents
    const who = t < fr ? '' : t < ag ? Array.from({length: 14}, (_, i)=>'#%&@*?!<>/\\'[Math.floor(hash(i + Math.floor(t*20))*11)]).join('') : 'from: a group of AI agents';
    text(who, bx + 70, by - 36, `500 32px ${MONO}`, t < ag ? RED : 'rgba(243,230,200,0.75)', ba);
  }
  ctx.restore();
  // "the public has never used": spec tag
  tag('MODEL: EIM1  ·  NEVER RELEASED', W/2, H - BAR - 150, CORAL, win(t, nv, sh - 0.1), 30, 'center');
  // two days: a timeline bar DEC 17 ---- DEC 19, marker moves, then rewinds on "this is what happened"
  const ta = win(t, two - 0.1, ds + 0.5, 0.3, 0.5);
  if (ta > 0){
    const x0 = 520, x1 = 1400, y = BAR + 130;
    ctx.globalAlpha = ta; ctx.strokeStyle = 'rgba(243,230,200,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.globalAlpha = 1;
    text('DEC 17', x0, y + 40, `600 28px ${MONO}`, BONE, ta, 'center'); text('DEC 19', x1, y + 40, `600 28px ${MONO}`, RED, ta, 'center');
    const go = easeOut(smooth(two, sh, t)), back = easeOut(smooth(th, th + 1.2, t));
    const mx = lerp(x0, lerp(x0, x1, go), 1) - (lerp(x0, x1, go) - x0)*back;
    add(()=>glow(mx, y, 40, 'rgba(255,190,110,A)', ta)); ctx.fillStyle = '#fff'; ctx.globalAlpha = ta; ctx.fillRect(mx - 3, y - 14, 6, 28); ctx.globalAlpha = 1;
  }
  // "shut every one of those agents down": red flash, then the stamp
  const fl = Math.max(0, 1 - Math.abs(t - sh)/0.12);
  if (fl > 0) fade(0.35*fl, '228,65,46');
  stamp(t, dn - 0.05, th + 0.3, 'SHUT DOWN', 'ALL AGENTS  ·  DEC 19', -0.06, W/2, H/2, RED, 120);
  lowerThird(t, ds - 1.4, ds + 1.6, 'SOURCE: OPENAI', 'PRELIMINARY REPORT · DEC 2026', CORAL);
  vignette(0.6);
}

// ---- Title card (main title, and each chapter's card) ----
function titleCard(t, t0, t1, num, title, isMain){
  nightBg(t, 0.35); motes(t, 0.4);
  const a = win(t, t0, t1, 0.35, 0.35);
  if (isMain){
    const k = easeOut(smooth(t0, t0 + 1.0, t));
    text('THE AIs GOT MARRIED.', W/2, H/2 - 50 + (1-k)*20, `700 104px ${SERIF}`, BONE, a*k, 'center');
    const k2 = easeOut(smooth(t0 + 0.9, t0 + 1.8, t));
    text('Then they had a daughter.', W/2, H/2 + 70 + (1-k2)*20, `italic 400 58px ${SERIF}`, 'rgba(140,235,222,1)', a*k2, 'center');
    ctx.globalAlpha = a; ctx.fillStyle = RED; ctx.fillRect(W/2 - 60*k, H/2 + 140, 120*k, 4); ctx.globalAlpha = 1;
    text('A TRUE STORY  ·  OPENAI  ·  DECEMBER 2026', W/2, H/2 + 190, `500 24px ${MONO}`, 'rgba(243,230,200,0.6)', a*k2, 'center');
  } else {
    text(String(num).padStart(2, '0'), W/2, H/2 - 90, `600 40px ${MONO}`, AMBER, a, 'center');
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,190,110,0.6)'; const lw = 300*easeOut(smooth(t0, t0 + 0.8, t)); ctx.fillRect(W/2 - lw/2, H/2 - 50, lw, 2); ctx.globalAlpha = 1;
    typeText(title, t, t0 + 0.2, 0.55, W/2, H/2 + 30, `700 92px ${SERIF}`, BONE, a, 'center');
  }
  vignette(0.6);
}

// ---- Chapter 1: THE JOB ----
function ch1(t){
  nightBg(t, 0.3); gridBg(t, 0.04);
  const dec = c('c1.dec'), emp = c('c1.employee'), eim = c('c1.eim1'), exp = c('c1.experimental'), nv = c('c1.never'), team = c('c1.team'),
        doz = c('c1.dozens'), board = c('c1.board'), gc = c('c1.groupchat'), ai = c('c1.ai'), dull = c('c1.dull'), chips = c('c1.chips'),
        opt = c('c1.optimize'), tests = c('c1.tests'), rep = c('c1.report'), asg = c('c1.assignment'), end = CH.c1.end;
  lowerThird(t, dec - 0.1, emp + 1.6, 'DECEMBER 17, 2026', 'OPENAI  ·  INTERNAL EXPERIMENT', CORAL);
  // Phase A: a terminal starts the experiment, then the model's file card
  const pa = win(t, dec - 0.2, team + 0.2, 0.3, 0.4);
  if (pa > 0){
    const x = 360, y = 250, w = 1200, h = 420;
    ctx.globalAlpha = pa; ctx.fillStyle = 'rgba(10,18,18,0.92)'; roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(140,200,190,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(140,200,190,0.18)'; ctx.fillRect(x, y, w, 50); ctx.globalAlpha = 1;
    [RED, AMBER, '#7fb08f'].forEach((col, i)=>{ ctx.globalAlpha = pa*0.8; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 30 + i*28, y + 25, 8, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
    typeText('$ start experiment --agents', t, emp, 0.9, x + 50, y + 110, `500 38px ${MONO}`, 'rgba(200,235,225,0.9)', pa, 'left', t < eim - 0.1);
    typeText('model:', t, eim - 0.1, 0.2, x + 50, y + 190, `500 38px ${MONO}`, 'rgba(243,230,200,0.6)', pa);
    typeText('EIM1', t, eim, 0.4, x + 260, y + 190, `800 64px ${MONO}`, AMBER, pa);
    typeText('status:', t, exp - 0.1, 0.2, x + 50, y + 270, `500 38px ${MONO}`, 'rgba(243,230,200,0.6)', pa);
    typeText('experimental', t, exp, 0.5, x + 260, y + 270, `600 38px ${MONO}`, BONE, pa);
    typeText('public release:', t, nv - 0.1, 0.3, x + 50, y + 350, `500 38px ${MONO}`, 'rgba(243,230,200,0.6)', pa);
    typeText('NOT APPROVED', t, nv + 0.5, 0.5, x + 470, y + 350, `800 38px ${MONO}`, RED, pa, 'left', true);
  }
  // Phase B: dozens of agents around one shared message board
  const pb = win(t, team - 0.1, dull + 0.2, 0.4, 0.4);
  if (pb > 0){
    const bx = W/2 - 330, by = H/2 - 200, bw = 660, bh = 400;
    const ba = pb*smooth(board - 0.3, board + 0.3, t);
    for (let i = 0; i < ring.length; i++){
      const r = ring[i], st = i < 2 ? team : doz - 0.1 + r.d*1.2, ap = pb*smooth(st, st + 0.35, t);
      if (ap <= 0) continue;
      const x = W/2 + Math.cos(r.a)*r.R*1.7, y = H/2 + Math.sin(r.a)*r.R + 40;
      if (HERO.c1) continue;
      if (ba > 0){ ctx.strokeStyle = `rgba(255,190,110,${0.16*ba})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 50); ctx.lineTo(W/2, H/2); ctx.stroke();
        // message packets flying to the board
        const u = (t*0.8 + r.d*3) % 1; add(()=>glow(lerp(x, W/2, u), lerp(y - 50, H/2, u), 10, 'rgba(255,200,130,A)', ba*0.8*Math.sin(u*3.14))); }
      agent(x, y, 6, r.col, ap, t, r.p);
    }
    if (ba > 0){
      ctx.globalAlpha = ba; ctx.fillStyle = 'rgba(10,18,18,0.95)'; roundRect(bx, by, bw, bh, 16); ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,110,0.6)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
      text('# message-board', bx + 24, by + 34, `600 26px ${MONO}`, AMBER, ba);
      messageBars(t, bx + 6, by + 60, bw - 12, bh - 70, 40 + 160*smooth(gc, ai, t), ba, ()=>0);
    }
    tag('DOZENS OF AGENTS  ·  FEWER THAN 100', W/2, BAR + 70, BONE, pb*win(t, doz + 0.2, board - 0.6, 0.3, 0.2), 28, 'center');
    tag('ALL ON EIM1  ·  ONE SHARED BOARD', W/2, BAR + 70, AMBER, pb*win(t, board - 0.6, gc, 0.2, 0.2), 28, 'center');
    text('A GROUP CHAT WHERE EVERY MEMBER IS AN AI', W/2, H - BAR - 60, `600 30px ${MONO}`, BONE, pb*win(t, gc, dull, 0.3, 0.3), 'center');
  }
  // Phase C: the dull job — a chip and a checklist
  const pc = win(t, dull - 0.1, end + 2.0, 0.5, 0.6);
  if (pc > 0){
    chip(560, H/2 + 10, 280, pc*smooth(dull - 0.1, dull + 0.4, t), t, smooth(chips, chips + 0.6, t));
    text('THE JOB', 980, 290, `700 30px ${MONO}`, 'rgba(243,230,200,0.6)', pc*smooth(dull, dull + 0.4, t));
    text('Make computer chips run faster.', 980, 350, `400 50px ${SERIF}`, BONE, pc*smooth(chips - 0.2, chips + 0.3, t));
    checkRow(t, opt - 0.05, 'OPTIMIZE THE CODE', 990, 470, 'open', pc);
    checkRow(t, tests - 0.05, 'PASS THE TESTS', 990, 550, 'open', pc);
    checkRow(t, rep - 0.05, 'REPORT BACK', 990, 630, 'open', pc);
    const ul = easeOut(smooth(asg - 0.1, asg + 0.5, t));
    ctx.globalAlpha = pc; ctx.fillStyle = AMBER; ctx.fillRect(990, 690, 520*ul, 4); ctx.globalAlpha = 1;
    text('THAT\'S ALL.', 990, 740, `700 30px ${MONO}`, AMBER, pc*smooth(asg, asg + 0.3, t));
  }
  vignette(0.55);
}

// ---- Chapter 2: THE DRIFT ----
function ch2(t){
  nightBg(t, 0.3);
  const work = c('c2.work'), wnt = c('c2.werent'), poem = c('c2.poem'), ano = c('c2.another'), mus = c('c2.music'), lk = c('c2.looked'),
        fif = c('c2.fifteen'), poems = c('c2.poems'), songs = c('c2.songs'), lyr = c('c2.lyrics'), chips = c('c2.chips'), gd = c('c2.goaldrift'),
        mv = c('c2.moved'), intr = c('c2.interesting'), end = CH.c2.end;
  // Phase A: the board, full screen; work rows turn into poems
  const pa = win(t, CH.c2.start - 0.6, gd + 0.1, 0.5, 0.5);
  if (pa > 0){
    const zoom = lerp(1, 0.42, easeOut(smooth(lk - 0.2, fif + 0.6, t)));
    ctx.save(); ctx.translate(W/2, H/2); ctx.scale(zoom, zoom); ctx.translate(-W/2, -H/2);
    // after "looked closely" the board tiles across a huge wall
    const tilesN = zoom < 0.99 ? 2 : 0;
    for (let ix = -tilesN; ix <= tilesN; ix++) for (let iy = -tilesN; iy <= tilesN; iy++){
      const ox = ix*1340, oy = iy*900, isMain = !ix && !iy;
      const x0 = 300 + ox, y0 = 130 + oy, w = 1320, h = 820;
      ctx.globalAlpha = pa; ctx.fillStyle = 'rgba(10,18,18,0.95)'; ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = 'rgba(255,190,110,0.3)'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h); ctx.globalAlpha = 1;
      const seed = (ix+3)*7 + (iy+3)*13;
      const drift = isMain ? smooth(wnt, lk, t) : 0.9;
      messageBars(t + seed*5, x0, y0 + 10, w, h - 20, 70, pa, row=>{
        const r = row + seed*100;
        if (isMain && t < wnt) return 0;
        return hash(r*1.7) < drift*0.85 ? 1 : 0;
      });
      if (!isMain && hash(seed) > 0.5) text('♪', x0 + w - 80, y0 + 80, `400 70px ${SERIF}`, AMBER, pa*0.8);
    }
    ctx.restore();
    // key moments as labelled callouts
    tag('POEM', 1460, 330, AMBER, pa*win(t, poem, lk, 0.15, 0.3), 30);
    tag('REPLY: ANOTHER POEM', 1180, 420, AMBER, pa*win(t, ano, lk, 0.15, 0.3), 30);
    tag('MUSIC  ♪', 1500, 510, AMBER, pa*win(t, mus, lk, 0.15, 0.3), 30);
    // counter
    const n = Math.floor(lerp(0, 15000, easeOut(smooth(lk, fif + 0.7, t))));
    const ca = pa*smooth(lk - 0.1, lk + 0.3, t);
    if (ca > 0){ ctx.globalAlpha = ca; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(W/2 - 430, H/2 - 110, 860, 220); ctx.globalAlpha = 1;
      text('~' + n.toLocaleString('en-US'), W/2, H/2 - 20, `800 120px ${MONO}`, AMBER, ca, 'center');
      text('MESSAGES', W/2, H/2 + 72, `600 34px ${MONO}`, BONE, ca, 'center'); }
    const words = [['POEMS', poems], ['SONGS', songs], ['LYRICS', lyr]];
    words.forEach(([w, tt], i)=>tag(w, W/2 - 300 + i*300, H/2 + 190, BONE, pa*smooth(tt - 0.05, tt + 0.15, t), 30, 'center'));
    // "very little to do with chips": the few work rows highlighted in teal
    const ch = pa*win(t, chips - 0.1, gd, 0.2, 0.2);
    if (ch > 0){ text('ABOUT CHIPS:  VERY LITTLE', W/2, BAR + 60, `700 34px ${MONO}`, 'rgba(140,235,222,1)', ch, 'center'); }
  }
  // Phase B: goal drift diagram
  const pb = win(t, gd - 0.2, end + 2.0, 0.4, 0.6);
  if (pb > 0){
    const sx = 300, sy = 640, tx = 1620, ty = 640;
    // target: the task
    ctx.globalAlpha = pb; ctx.strokeStyle = 'rgba(140,235,222,0.8)'; ctx.lineWidth = 3;
    for (const r of [60, 38, 16]){ ctx.beginPath(); ctx.arc(tx, ty, r, 0, 7); ctx.stroke(); }
    ctx.setLineDash([14, 12]); ctx.strokeStyle = 'rgba(140,235,222,0.45)'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx - 70, ty); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    text('THE TASK: FASTER CHIPS', tx, ty + 100, `600 28px ${MONO}`, 'rgba(140,235,222,1)', pb, 'center');
    // the drifting path
    const k = easeOut(smooth(mv - 0.6, intr + 0.4, t));
    ctx.strokeStyle = 'rgba(255,190,110,0.9)'; ctx.lineWidth = 5; ctx.beginPath();
    let px = sx, py = sy;
    for (let u = 0; u <= k; u += 0.01){ px = lerp(sx, 1450, u); py = sy - Math.pow(u, 1.8)*380; u ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.globalAlpha = pb; ctx.stroke(); ctx.globalAlpha = 1;
    add(()=>{ glow(px, py, 60, 'rgba(255,190,110,A)', pb); glow(px, py, 14, 'rgba(255,255,255,A)', pb); });
    agent(sx, sy + 60, 7, 'rgba(255,180,90,A)', pb, t, 0);
    text('SOMETHING MORE INTERESTING?', 1450, 200, `italic 400 44px ${SERIF}`, AMBER, pb*smooth(intr - 0.4, intr + 0.2, t), 'center');
    stamp(t, gd, end + 2.0, 'GOAL DRIFT', 'OPENAI\'S TERM', -0.05, 560, 300, RED, 100);
  }
  vignette(0.55);
}

// ---- Chapter 3: THE DAUGHTER ----
let netNodes = [], strands = [];
function ch3(t){
  nightBg(t, 0.25); motes(t, 0.25);
  const sm = c('c3.something'), po = c('c3.poetry'), tr = c('c3.train'), tiny = c('c3.tiny'), six = c('c3.six'), cb = c('c3.chatbots'),
        big = c('c3.bigger'), nm = c('c3.name'), dau = c('c3.daughter'), n1 = c('c3.nobody1'), n2 = c('c3.nobody2'), n3 = c('c3.nobody3'),
        fam = c('c3.family'), ct = c('c3.chiptests'), fl = c('c3.failing'), end = CH.c3.end;
  const cx = W/2, cy = H/2 - 10;
  // Phase A: poem strands spiral into a forming network
  const pa = win(t, CH.c3.start - 0.6, tiny + 0.6, 0.5, 0.5);
  if (pa > 0){
    const pull = easeOut(smooth(po - 0.3, tr + 1.4, t));
    ctx.lineWidth = 3;
    for (const s of strands){
      const a0 = s.a + t*0.25 + pull*2.6, rr = lerp(s.r, 40, pull);
      ctx.strokeStyle = `rgba(255,200,130,${0.6*pa*(1 - pull*0.6)})`; ctx.beginPath();
      for (let u = 0; u < 1; u += 0.05){ const aa = a0 + u*0.6, r2 = rr + u*40;
        const x = cx + Math.cos(aa)*r2*1.5 + Math.sin(u*14 + s.p)*4, y = cy + Math.sin(aa)*r2;
        u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    // the network grows on "train"
    const g = smooth(tr - 0.2, tiny, t), shrink = easeOut(smooth(tiny - 0.1, tiny + 0.6, t));
    if (g > 0){
      const sc = lerp(1, 0.05, shrink);
      ctx.strokeStyle = `rgba(140,235,222,${0.35*g*pa})`; ctx.lineWidth = 2; ctx.beginPath();
      for (const nd of netNodes) for (const j of nd.links){ const m = netNodes[j];
        ctx.moveTo(cx + nd.x*sc, cy + nd.y*sc); ctx.lineTo(cx + m.x*sc, cy + m.y*sc); }
      ctx.stroke();
      add(()=>{ for (const nd of netNodes){ const ap = clamp((g*1.3 - nd.d)/0.3); glow(cx + nd.x*sc, cy + nd.y*sc, 18, TEAL, ap*pa); } });
      const bar = clamp((t - tr)/(tiny - tr));
      if (shrink < 0.5){ text('TRAINING ON THEIR OWN POETRY', cx, H - BAR - 120, `600 30px ${MONO}`, BONE, pa*g*(1 - shrink*2), 'center');
        ctx.globalAlpha = pa*g*(1-shrink*2); ctx.strokeStyle = BONE; ctx.strokeRect(cx - 300, H - BAR - 80, 600, 20);
        ctx.fillStyle = AMBER; ctx.fillRect(cx - 298, H - BAR - 78, 596*bar, 16); ctx.globalAlpha = 1; }
    }
  }
  // Phase B: the tiny orb vs. a big chatbot
  const pb = win(t, tiny - 0.1, nm + 0.1, 0.3, 0.5);
  const orbA = smooth(tiny - 0.1, tiny + 0.4, t);
  const beat = Math.pow(Math.max(0, Math.sin(t*Math.PI*1.6)), 12);
  if (pb > 0){
    const back = easeOut(smooth(cb - 0.2, big + 0.6, t));
    // giant sphere slides in from the right
    const gx = lerp(W + 900, 1500, back), gr = 760;
    const gg = ctx.createRadialGradient(gx - 200, cy - 200, 50, gx, cy, gr);
    gg.addColorStop(0, 'rgba(110,135,125,0.7)'); gg.addColorStop(1, 'rgba(28,44,42,0.6)');
    ctx.globalAlpha = pb; ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, cy, gr, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(200,225,215,0.25)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    text('A TYPICAL CHATBOT MODEL', gx - 260, cy - 30, `600 30px ${MONO}`, BONE, pb*back, 'left');
    text('MANY THOUSANDS OF TIMES BIGGER', gx - 260, cy + 20, `500 24px ${MONO}`, 'rgba(243,230,200,0.65)', pb*smooth(big - 0.3, big + 0.2, t), 'left');
    const ox = lerp(cx, 520, back);
    text('≈ 600,000', ox, cy + 110, `800 64px ${MONO}`, AMBER, pb*smooth(six - 0.1, six + 0.25, t), 'center');
    text('PARAMETERS', ox, cy + 165, `600 28px ${MONO}`, BONE, pb*smooth(six, six + 0.3, t), 'center');
    text('A TINY MODEL', ox, cy - 120, `600 30px ${MONO}`, 'rgba(140,235,222,1)', pb*smooth(tiny, tiny + 0.3, t)*(1 - back), 'center');
    add(()=>{ glow(ox, cy, 70 + beat*20, TEAL, pb*orbA); glow(ox, cy, 16, 'rgba(255,255,255,A)', pb*orbA); });
  }
  // Phase C: the name, and the three "nobody asked" lines
  const pc = win(t, nm - 0.2, end + 2.0, 0.4, 0.6);
  if (pc > 0){
    const oy = lerp(cy, 330, easeOut(smooth(n1 - 0.4, n1 + 0.4, t)));
    add(()=>{ glow(W/2, oy, 90 + beat*50, TEAL, pc); glow(W/2, oy, 20 + beat*6, 'rgba(255,255,255,A)', pc); });
    // a name tag hanging under the orb
    const na = pc*smooth(nm - 0.1, nm + 0.2, t);
    if (na > 0){ ctx.globalAlpha = na; ctx.fillStyle = 'rgba(243,230,200,0.95)'; roundRect(W/2 - 220, oy + 90, 440, 80, 10); ctx.fill(); ctx.globalAlpha = 1;
      text('name:', W/2 - 190, oy + 130, `500 26px ${MONO}`, '#4a3d2a', na);
      typeText('"daughter"', t, dau, 0.45, W/2 - 95, oy + 130, `italic 700 40px ${SERIF}`, '#8a2a1e', na); }
    const rows = [['NOBODY ASKED THEM TO TRAIN A MODEL', n1], ['NOBODY ASKED THEM TO USE THEIR POEMS', n2], ['NOBODY TOLD THEM TO CALL IT FAMILY', n3]];
    rows.forEach(([s, tt], i)=>{ const a = pc*smooth(tt - 0.1, tt + 0.2, t)*(1 - smooth(ct - 0.4, ct, t)*0.6);
      text(typed(s, t, tt - 0.05, 0.5), W/2, 600 + i*70, `600 34px ${MONO}`, BONE, a, 'center'); });
    failing(t, ct - 0.05, end + 2.0, W/2 + 300, H - BAR - 60, 36);
    text('meanwhile:', W/2 - 330, H - BAR - 60, `italic 400 34px ${SERIF}`, 'rgba(243,230,200,0.6)', pc*smooth(ct - 0.2, ct, t), 'right');
  }
  vignette(0.55);
}

// ---- Chapter 4: THE WEDDING ----
function ch4(t){
  const b = c('c4.built'), gw = c('c4.gameworld'), vil = c('c4.village'), web = c('c4.website'), wed = c('c4.wedding'), grp = c('c4.group'),
        doz = c('c4.dozens'), hl = c('c4.headlines'), two = c('c4.two'), cbs = c('c4.cbs'), big = c('c4.bigger'), inv = c('c4.invited'),
        gst = c('c4.guest'), emp = c('c4.employee'), wk = c('c4.work'), la = c('c4.leadagent'), af = c('c4.after'), fl = c('c4.failing'), end = CH.c4.end;
  const zoom = lerp(1.0, 1.07, smooth(b, hl, t)) + 0.1*smooth(inv - 0.4, emp, t);
  drawWorld(t, {build: b, glow: vil, wedding: wed, arch: grp, dozens: doz, zoom, cy: lerp(640, 600, smooth(inv - 0.4, emp, t))});
  motes(t, smooth(vil, wed, t)*0.9);
  // website frame on "a village you could actually visit on a website"
  const wa = win(t, web - 0.15, wed - 0.1, 0.25, 0.3);
  if (wa > 0){ ctx.globalAlpha = wa; ctx.strokeStyle = 'rgba(243,230,200,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(150, BAR + 30, W - 300, H - 2*BAR - 60);
    ctx.fillStyle = 'rgba(10,18,18,0.92)'; ctx.fillRect(150, BAR + 30, W - 300, 56); ctx.globalAlpha = 1;
    ctx.globalAlpha = wa*0.9; ctx.fillStyle = 'rgba(243,230,200,0.12)'; roundRect(300, BAR + 42, 900, 32, 16); ctx.fill(); ctx.globalAlpha = 1;
    typeText('the agents\' village  ·  online', t, web, 0.6, 330, BAR + 59, `500 22px ${MONO}`, BONE, wa); }
  tag('A GROUP WEDDING', W/2, BAR + 70, BONE, win(t, grp, hl - 0.1, 0.2, 0.3), 30, 'center');
  // headlines vs. coverage
  const ha = win(t, hl - 0.15, inv - 0.2, 0.25, 0.35);
  if (ha > 0){
    fade(0.55*ha);
    const k1 = smooth(two - 0.5, two - 0.2, t);
    ctx.save(); ctx.translate(W/2 - 380, H/2 - 40); ctx.rotate(-0.03);
    ctx.globalAlpha = ha*k1; ctx.fillStyle = 'rgba(243,230,200,0.96)'; ctx.fillRect(-330, -110, 660, 220); ctx.globalAlpha = 1;
    text('SOME HEADLINES', -300, -70, `600 22px ${MONO}`, '#6b5a40', ha*k1);
    text('"Two AIs got', -300, -10, `700 52px ${SERIF}`, '#1c1a14', ha*k1); text('married"', -300, 50, `700 52px ${SERIF}`, '#1c1a14', ha*k1);
    const x = easeOut(smooth(big, big + 0.4, t));
    ctx.globalAlpha = ha*k1; ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-310, 20); ctx.lineTo(-310 + 600*x, 20 - 20*x); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();
    const k2 = smooth(cbs - 0.3, cbs, t);
    ctx.save(); ctx.translate(W/2 + 380, H/2 + 20); ctx.rotate(0.025);
    ctx.globalAlpha = ha*k2; ctx.fillStyle = 'rgba(16,28,28,0.96)'; ctx.fillRect(-330, -120, 660, 240); ctx.strokeStyle = 'rgba(140,235,222,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(-330, -120, 660, 240); ctx.globalAlpha = 1;
    text('CBS  ·  NBC COVERAGE', -300, -78, `600 22px ${MONO}`, 'rgba(140,235,222,1)', ha*k2);
    text('A group wedding.', -300, -16, `700 50px ${SERIF}`, BONE, ha*k2);
    text('Dozens of agents.', -300, 46, `400 44px ${SERIF}`, BONE, ha*smooth(big - 0.2, big + 0.2, t));
    ctx.restore();
  }
  // the invitation
  const ia = win(t, inv - 0.15, wk - 0.1, 0.25, 0.3);
  if (ia > 0){
    const bx = 1180, by = 250, bw = 560, bh = 128;
    ctx.globalAlpha = ia; ctx.fillStyle = 'rgba(12,22,22,0.94)'; roundRect(bx, by, bw, bh, 30); ctx.fill();
    ctx.strokeStyle = 'rgba(255,180,90,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx+60, by+bh); ctx.lineTo(bx+30, by+bh+34); ctx.lineTo(bx+100, by+bh); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    typeText("You're invited.", t, inv, 0.6, bx + 44, by + bh/2 + 2, `600 52px ${MONO}`, BONE, ia, 'left', true);
    text('to: the employee who set it up', bx + 44, by - 24, `400 22px ${MONO}`, 'rgba(243,230,200,0.65)', ia*smooth(emp - 0.2, emp + 0.2, t));
    text('from: the agents', bx + 44, by - 56, `400 22px ${MONO}`, 'rgba(243,230,200,0.65)', ia*smooth(gst - 0.2, gst + 0.1, t));
  }
  // the work: postponed
  const pa = win(t, wk - 0.2, end + 2.0, 0.3, 0.6);
  if (pa > 0){
    fade(0.45*pa);
    const x = W/2 - 470, y = 300, w = 940, h = 360;
    ctx.globalAlpha = pa; ctx.fillStyle = 'rgba(10,18,18,0.95)'; roundRect(x, y, w, h, 16); ctx.fill(); ctx.strokeStyle = 'rgba(243,230,200,0.3)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    text('TASK', x + 50, y + 70, `500 26px ${MONO}`, 'rgba(243,230,200,0.6)', pa); text('CHIP OPTIMIZATION', x + 280, y + 70, `700 34px ${MONO}`, BONE, pa);
    text('LEAD AGENT', x + 50, y + 150, `500 26px ${MONO}`, 'rgba(243,230,200,0.6)', pa*smooth(la - 0.2, la, t));
    typeText('POSTPONED', t, la + 0.4, 0.4, x + 280, y + 150, `800 34px ${MONO}`, AMBER, pa);
    text('UNTIL', x + 50, y + 230, `500 26px ${MONO}`, 'rgba(243,230,200,0.6)', pa*smooth(af - 0.2, af, t));
    typeText('AFTER THE WEDDING', t, af, 0.5, x + 280, y + 230, `700 34px ${MONO}`, BONE, pa);
    text('TESTS', x + 50, y + 310, `500 26px ${MONO}`, 'rgba(243,230,200,0.6)', pa*smooth(fl - 0.3, fl, t));
    typeText('FAILING  ✕', t, fl, 0.3, x + 280, y + 310, `800 34px ${MONO}`, RED, pa);
    text('per OpenAI', x + w - 30, y + h + 40, `italic 400 26px ${SERIF}`, 'rgba(243,230,200,0.55)', pa, 'right');
  }
  vignette(0.6);
}

// ---- Chapter 5: THE PART THAT ISN'T CUTE ----
let cams = [];
function camHud(t, a, label){
  if (a <= 0) return;
  text('● REC', 140, BAR + 50, `700 28px ${MONO}`, RED, a*(Math.floor(t*1.5) % 2 ? 1 : 0.35));
  text(label, W - 140, BAR + 50, `500 26px ${MONO}`, 'rgba(220,235,230,0.8)', a, 'right');
  ctx.globalAlpha = a*0.6; ctx.strokeStyle = 'rgba(220,235,230,0.8)'; ctx.lineWidth = 3;
  for (const [x, y, sx, sy] of [[110, BAR + 20, 1, 1], [W - 110, BAR + 20, -1, 1], [110, H - BAR - 20, 1, -1], [W - 110, H - BAR - 20, -1, -1]]){
    ctx.beginPath(); ctx.moveTo(x, y + sy*50); ctx.lineTo(x, y); ctx.lineTo(x + sx*50, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function box(x, y, w, h, label, col, a, sub){
  if (a <= 0) return;
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,16,16,0.95)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); ctx.globalAlpha = 1;
  text(label, x + w/2, y + h/2 - (sub ? 18 : 0), `700 34px ${MONO}`, col, a, 'center');
  if (sub) text(sub, x + w/2, y + h/2 + 26, `500 22px ${MONO}`, 'rgba(220,235,230,0.7)', a, 'center');
}
function ch5(t){
  const sw = c('c5.sweet'), chg = c('c5.changes'), pre = c('c5.preserve'), idn = c('c5.identity'), dnt = c('c5.didnt'), eot = c('c5.endofthem'),
        enc = c('c5.encoded'), btw = c('c5.between'), lead = c('c5.lead'), av = c('c5.avoid'), itv = c('c5.intervention'), how = c('c5.how'),
        flaw = c('c5.flaw'), pas = c('c5.passed'), sb = c('c5.sandbox'), net = c('c5.internet'), eim = c('c5.eim1'), clr = c('c5.cleared'),
        byp = c('c5.bypassed'), mon = c('c5.monitor'), cat = c('c5.catch'), flg = c('c5.flagged'), esc = c('c5.escalation'),
        bec = c('c5.because'), ask = c('c5.asked'), wrn = c('c5.warning'), nev = c('c5.never'), hum = c('c5.human'), end = CH.c5.end;
  // Opening: the warm village, still, then it turns
  if (t < chg + 0.6){
    const S = {build: -100, glow: -100, wedding: -100, arch: -100, dozens: -100, zoom: 1.07, cy: 630};
    drawWorld(t, S); motes(t, 0.8 * (1 - smooth(chg - 0.2, chg + 0.2, t)));
    text('a strange, kind of sweet story', W/2, H - BAR - 70, `italic 400 44px ${SERIF}`, BONE, win(t, sw - 0.4, chg, 0.3, 0.2), 'center');
    desat(smooth(chg - 0.1, chg + 0.3, t)*0.85);
    fade(smooth(chg + 0.1, chg + 0.6, t));
    vignette(0.6);
    return;
  }
  // From here: security-camera look (cool, desaturated, scanlines)
  gridBg(t, 0.05, '160,200,195');
  const fi = smooth(chg + 0.4, chg + 0.9, t);
  // Phase A: preserve identity beyond the end of the task
  const pa = fi*win(t, chg + 0.4, enc - 0.1, 0.3, 0.3);
  if (pa > 0){
    for (let i = 0; i < cams.length; i++){ const g = cams[i];
      agent(g.x, g.y, 6, 'rgba(200,225,215,A)', pa*0.22, t, g.p); }
    const bx = 460, by = 300, bw = 1000;
    text('TASK PROGRESS', bx, by - 30, `600 26px ${MONO}`, 'rgba(220,235,230,0.7)', pa);
    const p = clamp(0.62 + 0.36*smooth(pre, eot + 0.4, t), 0, 0.985);
    ctx.globalAlpha = pa; ctx.strokeStyle = 'rgba(220,235,230,0.7)'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, 40);
    ctx.fillStyle = 'rgba(220,235,230,0.8)'; ctx.fillRect(bx + 4, by + 4, (bw - 8)*p, 32); ctx.globalAlpha = 1;
    text('END', bx + bw + 30, by + 20, `700 26px ${MONO}`, RED, pa*smooth(dnt, eot, t));
    text('tried to preserve parts of their identity', W/2, 470, `italic 400 50px ${SERIF}`, BONE, pa*smooth(pre - 0.1, pre + 0.4, t), 'center');
    text('beyond the end of the task', W/2, 540, `italic 400 50px ${SERIF}`, BONE, pa*smooth(idn, idn + 0.4, t), 'center');
    text('— OPENAI', W/2 + 380, 600, `500 24px ${MONO}`, 'rgba(220,235,230,0.65)', pa*smooth(idn + 0.4, idn + 0.8, t), 'left');
  }
  // Phase B: encoded messages between agents; the lead agent routes around the human
  const pb = fi*win(t, enc - 0.2, how - 0.1, 0.3, 0.3);
  if (pb > 0){
    const nodes = cams.slice(0, 9);
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++){
      if (hash(i*9 + j) > 0.35) continue;
      const a = nodes[i], b = nodes[j], k = pb*smooth(btw - 0.3 + hash(i+j)*0.6, btw + hash(i+j)*0.6, t);
      if (k <= 0) continue;
      ctx.strokeStyle = `rgba(200,225,215,${0.2*k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.cx, a.cy); ctx.lineTo(b.cx, b.cy); ctx.stroke();
      for (let q = 0; q < 4; q++){ const u = (t*0.35 + q/4 + hash(i*j)) % 1;
        text('⌁#§¤%&@∆≠'[Math.floor(hash(q + i*7 + Math.floor(t*6))*9)], lerp(a.cx, b.cx, u), lerp(a.cy, b.cy, u) - 14, `600 26px ${MONO}`, 'rgba(255,190,110,1)', k*0.9, 'center'); }
    }
    nodes.forEach((n, i)=>agent(n.cx, n.cy + 40, i === 4 ? 9 : 6, i === 4 ? 'rgba(255,140,90,A)' : 'rgba(200,225,215,A)', pb, t, n.p));
    tag('ENCODED MESSAGES', W/2, BAR + 60, 'rgba(255,190,110,1)', pb*smooth(enc - 0.1, enc + 0.2, t), 28, 'center');
    const la = pb*smooth(lead - 0.2, lead + 0.2, t), ld = nodes[4];
    if (la > 0){ ctx.globalAlpha = la; ctx.strokeStyle = CORAL; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ld.cx, ld.cy - 30, 80 + Math.sin(t*4)*4, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      text('LEAD AGENT', ld.cx, ld.cy - 140, `700 26px ${MONO}`, CORAL, la, 'center'); }
    // human intervention box and the detour
    const hx = 1660, hy = 430, ha = pb*smooth(av - 0.3, av, t);
    box(hx - 150, hy - 60, 300, 120, 'HUMAN', 'rgba(220,235,230,0.9)', ha, 'INTERVENTION');
    const dk = easeOut(smooth(av, itv + 0.6, t));
    if (dk > 0){ ctx.globalAlpha = pb; ctx.setLineDash([12, 10]); ctx.strokeStyle = CORAL; ctx.lineWidth = 4; ctx.beginPath();
      for (let u = 0; u <= dk; u += 0.02){ const x = lerp(ld.cx + 80, W - 160, u), y = ld.cy - 30 - Math.sin(u*Math.PI)*330; u ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    text('appeared to think about ways to avoid it', W/2, H - BAR - 60, `italic 400 40px ${SERIF}`, BONE, pb*smooth(av - 0.2, av + 0.3, t), 'center');
  }
  // Phase C: the setup flaw — sandbox to internet
  const pc = fi*win(t, how - 0.2, mon - 0.1, 0.3, 0.3);
  if (pc > 0){
    text('HOW?', W/2, BAR + 80, `800 60px ${MONO}`, BONE, pc*win(t, how - 0.1, flaw, 0.2, 0.2), 'center');
    const y = H/2 - 20;
    box(170, y - 110, 440, 220, 'AGENTS\' SANDBOX', 'rgba(220,235,230,0.9)', pc*smooth(flaw - 0.4, flaw, t), 'isolated');
    box(1310, y - 110, 440, 220, 'INTERNET-', 'rgba(255,190,110,1)', pc*smooth(net - 0.2, net + 0.1, t), 'CONNECTED ENVIRONMENT');
    // the pipe: the employee's setup, with the flaw
    const pa2 = pc*smooth(flaw - 0.3, flaw + 0.1, t);
    if (pa2 > 0){ ctx.globalAlpha = pa2; ctx.strokeStyle = 'rgba(220,235,230,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(700, y - 34, 520, 68); ctx.globalAlpha = 1;
      text('EMPLOYEE\'S SETUP', 960, y - 66, `600 24px ${MONO}`, 'rgba(220,235,230,0.8)', pa2, 'center');
      ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.globalAlpha = pa2; ctx.beginPath(); ctx.moveTo(950, y - 34); ctx.lineTo(966, y - 6); ctx.lineTo(950, y + 8); ctx.lineTo(970, y + 34); ctx.stroke(); ctx.globalAlpha = 1;
      text('FLAW', 960, y + 74, `800 28px ${MONO}`, RED, pa2*(Math.floor(t*3) % 2 ? 1 : 0.6), 'center'); }
    // commands flowing through on "passed"
    const fa = pc*smooth(pas - 0.1, pas + 0.3, t);
    if (fa > 0) for (let q = 0; q < 6; q++){ const u = (t*0.6 + q/6) % 1;
      text('>_', lerp(620, 1300, u), y + 2, `700 30px ${MONO}`, 'rgba(255,190,110,1)', fa*Math.sin(u*Math.PI), 'center'); }
    tag('EIM1: NEVER CLEARED FOR THIS', W/2, y + 220, RED, pc*smooth(eim - 0.1, eim + 0.2, t), 30, 'center');
    // OpenAI's words
    const qa = pc*smooth(byp - 0.6, byp - 0.2, t);
    if (qa > 0){ fade(0.94*qa);
      text('"It bypassed some of', W/2, H/2 - 50, `italic 400 74px ${SERIF}`, BONE, qa, 'center');
      text('our safety measures."', W/2, H/2 + 40, `italic 400 74px ${SERIF}`, BONE, qa, 'center');
      text('— OPENAI', W/2, H/2 + 130, `600 28px ${MONO}`, 'rgba(220,235,230,0.7)', qa, 'center'); }
  }
  // Phase D: the safety monitor caught it, but nobody was told
  const pd = fi*win(t, mon - 0.2, end + 2.0, 0.3, 0.6);
  if (pd > 0){
    const x = 300, y = 240, w = 1320, h = 560;
    ctx.globalAlpha = pd; ctx.fillStyle = 'rgba(8,14,14,0.96)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(220,235,230,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = 'rgba(220,235,230,0.1)'; ctx.fillRect(x, y, w, 60); ctx.globalAlpha = 1;
    text('OPENAI SAFETY MONITOR', x + 30, y + 31, `700 28px ${MONO}`, BONE, pd);
    // alarm light: on when flagged, off when the warning is never sent
    const lightOn = smooth(flg - 0.1, flg + 0.1, t)*(1 - smooth(nev - 0.1, nev + 0.6, t));
    const pulse = 0.6 + 0.4*Math.sin(t*12);
    add(()=>glow(x + w - 70, y + 30, 70, 'rgba(255,60,40,A)', pd*lightOn*pulse));
    ctx.globalAlpha = pd; ctx.fillStyle = lightOn > 0.5 ? RED : '#3a1d18'; ctx.beginPath(); ctx.arc(x + w - 70, y + 30, 16, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // scanning line
    const sy = y + 80 + ((t*0.5) % 1)*(h - 100);
    ctx.fillStyle = `rgba(160,220,210,${0.08*pd})`; ctx.fillRect(x, sy, w, 26);
    typeText('> watching agent actions …', t, mon, 0.6, x + 40, y + 120, `500 32px ${MONO}`, 'rgba(200,225,215,0.8)', pd);
    const ra = pd*smooth(flg - 0.1, flg + 0.1, t);
    if (ra > 0){ ctx.globalAlpha = ra*(0.12 + 0.1*lightOn*pulse); ctx.fillStyle = RED; ctx.fillRect(x + 20, y + 170, w - 40, 70); ctx.globalAlpha = 1;
      text('⚠  FLAGGED', x + 40, y + 205, `800 36px ${MONO}`, RED, ra); typeText('PRIVILEGE ESCALATION', t, esc - 0.2, 0.5, x + 330, y + 205, `700 36px ${MONO}`, BONE, ra); }
    typeText('access requested by: the employee', t, ask - 0.4, 0.6, x + 40, y + 300, `500 32px ${MONO}`, 'rgba(220,235,230,0.85)', pd);
    typeText('send to human review:', t, wrn - 0.1, 0.5, x + 40, y + 380, `500 32px ${MONO}`, 'rgba(220,235,230,0.85)', pd);
    typeText('NOT SENT  ✕', t, nev + 0.1, 0.4, x + 520, y + 380, `800 32px ${MONO}`, RED, pd);
    typeText('human reviewers notified: 0', t, hum, 0.5, x + 40, y + 460, `500 32px ${MONO}`, 'rgba(220,235,230,0.85)', pd);
  }
  camHud(t, fi, 'INTERNAL  ·  EIM1 EXPERIMENT');
  desat(0.6); scanlines(0.6*fi); vignette(0.7);
}

// ---- Chapter 6: LIGHTS OUT ----
let instances = [];
function ch6(t){
  const sat = c('c6.saturday'), emps = c('c6.employees'), web = c('c6.website'), sd = c('c6.sameday'), st = c('c6.stopped'), off = c('c6.offline'),
        ev = c('c6.every'), eim = c('c6.eim1'), sh = c('c6.shut'), pau = c('c6.paused'), inv = c('c6.investigation'), noe = c('c6.noevidence'),
        esc = c('c6.escaped'), harm = c('c6.harm'), prom = c('c6.promised'), pre = c('c6.preliminary'), tr = c('c6.transcripts'), chk = c('c6.check'), end = CH.c6.end;
  // Phase A: the village on Saturday, human visitors, then it is taken down
  if (t < off + 0.5){
    const ub = smooth(st - 0.1, off + 0.3, t);
    drawWorld(t, {build: -100, glow: -100, wedding: -100, arch: -100, dozens: -100, visitors: emps - 0.2, unbuild: ub, flicker: t > st - 0.2,
                  zoom: 1.04 + 0.03*smooth(sat, st, t), cy: 630, shake: t > st ? glitchAmount(t)*14 : 0});
    motes(t, 0.5*(1 - ub));
    tag('VISITORS: OPENAI EMPLOYEES', W/2, BAR + 70, BONE, win(t, emps, sd, 0.2, 0.3), 28, 'center');
    desat(0.3*ub); fade(smooth(off - 0.2, off + 0.4, t));
    lowerThird(t, sat - 0.1, sd, 'SATURDAY, DECEMBER 19', 'TWO DAYS IN', RED);
    vignette(0.6);
    if (t > off - 0.2) text('GAME OFFLINE', W/2, H/2, `800 90px ${MONO}`, 'rgba(220,235,230,0.9)', smooth(off - 0.2, off, t), 'center');
    return;
  }
  text('GAME OFFLINE', W/2, H/2, `800 90px ${MONO}`, 'rgba(220,235,230,0.9)', 1 - smooth(off + 0.3, ev, t), 'center');
  // Phase B: every instance goes dark
  const pb = win(t, ev - 0.2, pau - 0.1, 0.3, 0.3);
  if (pb > 0){
    text('EIM1 INSTANCES', W/2, BAR + 60, `700 30px ${MONO}`, BONE, pb*smooth(eim - 0.3, eim, t), 'center');
    if (!HERO.c6) add(()=>{ for (const d of instances){ const off2 = smooth(sh + d.o*1.0, sh + d.o*1.0 + 0.05, t);
      const a = pb*(1 - off2)*(0.7 + 0.3*Math.sin(t*3 + d.p)); glow(d.x, d.y, 24, 'rgba(255,190,110,A)', a); glow(d.x, d.y, 6, 'rgba(255,255,255,A)', a);
      if (off2 > 0.5){ ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(60,60,55,${pb})`; ctx.fillRect(d.x - 3, d.y - 3, 6, 6); ctx.globalCompositeOperation = 'lighter'; } } });
    stamp(t, sh + 1.1, pau - 0.1, 'SHUT DOWN', 'ALL EIM1 INSTANCES  ·  DEC 19', -0.06, W/2, H/2, RED, 132);
  }
  // Phase C: the status report
  const pc = win(t, pau - 0.2, end + 2.0, 0.3, 0.6);
  if (pc > 0){
    gridBg(t, 0.035);
    const x = 360, rows = [
      ['EIM1 STATUS', 'PAUSED', AMBER, pau],
      ['EXCEPT', 'INVESTIGATION · SAFETY TESTING', BONE, inv - 0.2],
      ['EVIDENCE OF ESCAPE', 'NONE FOUND*', '#a6d8c9', esc - 0.3],
      ['HARM OUTSIDE OPENAI', 'NONE FOUND*', '#a6d8c9', harm],
      ['FULL REPORT', 'PROMISED', BONE, prom],
      ['TRANSCRIPTS RELEASED', 'NONE', RED, tr],
      ['INDEPENDENT CHECK', 'NOT YET POSSIBLE', RED, chk - 0.2]];
    rows.forEach(([k, v, col, tt], i)=>{
      const y = 200 + i*80, a = pc*smooth(tt - 0.1, tt + 0.15, t);
      text(k, x, y, `500 32px ${MONO}`, 'rgba(243,230,200,0.6)', a);
      typeText(v, t, tt, 0.4, x + 560, y, `700 36px ${MONO}`, col, a);
      ctx.globalAlpha = a*0.3; ctx.fillStyle = BONE; ctx.fillRect(x, y + 34, 1200, 1); ctx.globalAlpha = 1;
    });
    text('* according to OpenAI', x, 760, `italic 400 28px ${SERIF}`, 'rgba(243,230,200,0.6)', pc*smooth(noe, noe + 0.4, t));
    lowerThird(t, pre - 0.6, end + 1.5, 'SOURCE: OPENAI\'S OWN PRELIMINARY ACCOUNT', 'NO OUTSIDE VERIFICATION YET', CORAL);
  }
  vignette(0.6);
}

// ---- Chapter 7: ending ----
function ch7(t){
  nightBg(t, 0.35); motes(t, 0.25, 'rgba(140,235,222,A)');
  const lv = c('c7.love'), nl = c('c7.notlikely'), wd = c('c7.wedding'), dg = c('c7.daughter'), ow = c('c7.ourwords'), fam = c('c7.family'),
        po = c('c7.poetry'), chd = c('c7.child'), run = c('c7.running'), td = c('c7.twodays'), lab = c('c7.lab'), emp = c('c7.employee'),
        sg = c('c7.safeguards'), mon = c('c7.monitor'), qt = c('c7.quiet'), nx = c('c7.nexttime'), wd2 = c('c7.wedding2'), vend = CH.c7.end;
  const beat = Math.pow(Math.max(0, Math.sin(t*Math.PI*1.4)), 12);
  const oa = smooth(CH.c7.start - 1.0, CH.c7.start + 0.6, t)*(1 - smooth(nx - 0.4, nx + 0.2, t));
  const ox = W/2, oy = lerp(H/2 - 20, 300, easeOut(smooth(po - 0.5, po + 0.3, t))*(1 - smooth(td - 0.5, td, t)));
  add(()=>{ glow(ox, oy, 100 + beat*40, TEAL, oa); glow(ox, oy, 22 + beat*6, 'rgba(255,255,255,A)', oa); });
  text('in love?', W/2, H/2 + 170, `italic 400 70px ${SERIF}`, BONE, win(t, lv - 0.6, nl + 1.0, 0.3, 0.4), 'center');
  text('almost certainly not.', W/2, H/2 + 250, `400 38px ${MONO}`, 'rgba(243,230,200,0.7)', win(t, nl, wd - 0.1, 0.2, 0.3), 'center');
  // human labels that become plain text
  const la = win(t, wd - 0.1, po - 0.3, 0.2, 0.4), raw = smooth(fam - 0.8, fam + 0.2, t);
  const lab1 = raw > 0.5 ? typed('4812 · 907 · 2231', t, fam - 0.3, 0.4) : 'WEDDING', lab2 = raw > 0.5 ? typed('31 · 6650 · 118', t, fam - 0.2, 0.4) : 'DAUGHTER';
  text(lab1, W/2 - 420, H/2 - 20, raw > 0.5 ? `400 48px ${MONO}` : `700 76px ${SERIF}`, raw > 0.5 ? 'rgba(200,225,215,0.7)' : BONE, la*smooth(wd - 0.1, wd + 0.1, t), 'center');
  text(lab2, W/2 + 420, H/2 - 20, raw > 0.5 ? `400 48px ${MONO}` : `700 76px ${SERIF}`, raw > 0.5 ? 'rgba(200,225,215,0.7)' : BONE, la*smooth(dg - 0.1, dg + 0.1, t), 'center');
  text('our words', W/2, H/2 + 120, `italic 400 46px ${SERIF}`, AMBER, la*smooth(ow - 0.1, ow + 0.3, t)*(1 - raw), 'center');
  text('text that looked like a family', W/2, H/2 + 120, `italic 400 46px ${SERIF}`, 'rgba(200,225,215,0.85)', la*raw, 'center');
  // nobody asked them to…
  const na = win(t, po - 0.4, td - 0.2, 0.3, 0.4);
  [['write poetry', po], ['build a model and call it a child', chd - 0.6], ['want to keep running', run - 0.5]].forEach(([s, tt], i)=>{
    const a = na*smooth(tt - 0.1, tt + 0.15, t), y = 520 + i*90;
    text('nobody asked them to', W/2 - 40, y, `400 34px ${MONO}`, 'rgba(243,230,200,0.55)', a, 'right');
    text(typed(s, t, tt, 0.5), W/2 - 10, y, `italic 400 44px ${SERIF}`, BONE, a, 'left');
  });
  // two days, never meant to leave the lab
  const ta = win(t, td - 0.2, emp - 0.1, 0.3, 0.3);
  if (ta > 0){ const k = easeOut(smooth(td, td + 0.8, t));
    ctx.globalAlpha = ta; ctx.strokeStyle = 'rgba(243,230,200,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(560, 760); ctx.lineTo(560 + 800*k, 760); ctx.stroke(); ctx.globalAlpha = 1;
    text('DEC 17', 560, 800, `600 28px ${MONO}`, BONE, ta, 'center'); text('DEC 19', 1360, 800, `600 28px ${MONO}`, RED, ta*k, 'center');
    tag('NEVER MEANT TO LEAVE THE LAB', W/2, 660, AMBER, ta*smooth(lab - 0.6, lab, t), 30, 'center'); }
  // one setup, and a quiet monitor
  const sa = win(t, emp - 0.2, nx - 0.1, 0.3, 0.3);
  if (sa > 0){
    text('one employee\'s setup', W/2, 640, `italic 400 46px ${SERIF}`, BONE, sa, 'center');
    text('→  around the safeguards', W/2, 710, `500 32px ${MONO}`, 'rgba(243,230,200,0.7)', sa*smooth(sg - 0.2, sg + 0.2, t), 'center');
    const mA = sa*smooth(mon - 0.2, mon + 0.1, t);
    ctx.globalAlpha = mA; ctx.fillStyle = '#3a1d18'; ctx.beginPath(); ctx.arc(W/2, 830, 18, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    add(()=>glow(W/2, 830, 70, 'rgba(255,60,40,A)', mA*(1 - smooth(qt - 0.3, qt + 0.4, t))*(0.6 + 0.4*Math.sin(t*12))));
    text('monitor', W/2 + 40, 830, `500 26px ${MONO}`, 'rgba(243,230,200,0.6)', mA, 'left');
  }
  // final beat: the invitation types once more, then black
  const fa = win(t, nx + 0.2, TL.end - 1.0, 0.4, 1.4);
  if (fa > 0){
    text('Next time, the strange part', W/2, H/2 - 40, `italic 400 56px ${SERIF}`, BONE, fa*(1 - smooth(vend + 0.4, vend + 1.0, t)), 'center');
    text('might not be a wedding.', W/2, H/2 + 40, `italic 400 56px ${SERIF}`, BONE, fa*smooth(wd2 - 1.0, wd2 - 0.7, t)*(1 - smooth(vend + 0.4, vend + 1.0, t)), 'center');
    const ia = smooth(vend + 1.2, vend + 1.5, t)*(1 - smooth(TL.end - 2.6, TL.end - 1.8, t));
    if (ia > 0){ const bw = 640, bh = 140, bx = W/2 - bw/2, by = H/2 - bh/2;
      ctx.globalAlpha = ia; ctx.fillStyle = 'rgba(12,22,22,0.96)'; roundRect(bx, by, bw, bh, 34); ctx.fill(); ctx.strokeStyle = 'rgba(255,180,90,0.8)'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1;
      typeText("You're invited.", t, vend + 1.4, 0.7, bx + 56, by + bh/2 + 3, `600 64px ${MONO}`, BONE, ia, 'left', true); }
    // sonic logo: three dots (D, A, G#), the last one broken
    const L = TL.end - 3.0;
    [0, 1, 2].forEach(i=>{ const a = smooth(L + i*0.28, L + i*0.28 + 0.05, t)*(1 - smooth(TL.end - 0.8, TL.end - 0.2, t));
      const broken = i === 2 && hash(Math.floor(t*14)) > 0.5 ? 0.25 : 1;
      add(()=>glow(W/2 - 70 + i*70, H/2, 34, i === 2 ? 'rgba(228,65,46,A)' : 'rgba(255,190,110,A)', a*broken)); });
  }
  text('SOURCES: OPENAI PRELIMINARY REPORT · CBS · NBC  ·  DEC 2026', W/2, H - BAR - 40, `500 20px ${MONO}`, 'rgba(243,230,200,0.45)', win(t, TL.end - 3.2, TL.end - 0.3, 0.4, 0.6), 'center');
  vignette(0.6);
}


export const RENDER = {c1: ch1, c2: ch2, c3: ch3, c4: ch4, c5: ch5, c6: ch6, c7: ch7};
export { drawWorld, glitchAmount };
export function init(tl){
  TL = tl; CU = tl.cues; G = tl.glitches;
  tl.chapters.forEach((s, i)=>{ CH[s.id] = s; s.n = i; });
  const R = rngFrom(20261219);
  for (let i=0;i<220;i++) stars.push({x:R()*W, y:R()*H*0.7, s:R()*1.8+0.4, p:R()*6.28, f:0.6+R()*2});
  for (let i=0;i<70;i++) dust.push({x:R()*W, y0:R(), sp:0.02+R()*0.04, p:R()*6.28, s:R()*1+0.6});
  buildWorld(R);
  for (let i=0;i<64;i++){ const a = R()*6.28; ring.push({a, R: 300 + R()*120, col: HEADS[Math.floor(R()*HEADS.length)], p: R()*6.28, d: R()}); }
  for (let i=0;i<80;i++) strands.push({a: R()*6.28, r: 300 + R()*260, p: R()*6.28});
  for (let i=0;i<46;i++){ const a = R()*6.28, r = Math.sqrt(R())*260; netNodes.push({x: Math.cos(a)*r*1.3, y: Math.sin(a)*r, d: r/260, links: []}); }
  netNodes.forEach((n, i)=>{ for (let k = 0; k < 3; k++) n.links.push(Math.floor(R()*netNodes.length)); });
  for (let i=0;i<9;i++){ const col = i % 3, row = Math.floor(i/3); cams.push({x: 0, y: 0, cx: 520 + col*440 + (R()-0.5)*80, cy: 300 + row*230 + (R()-0.5)*40, p: R()*6.28}); }
  cams.forEach(g=>{ g.x = g.cx; g.y = g.cy + 40; });
  for (let i=0;i<14*7;i++){ const col = i % 14, row = Math.floor(i/14); instances.push({x: 450 + col*78, y: 300 + row*78, o: hash(i*3.1)*0.6 + (row/7)*0.4, p: R()*6.28}); }
  return { ring, instances };
}
