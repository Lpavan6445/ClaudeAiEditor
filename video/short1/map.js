// Map: Natural Earth (assets/geo.json) as Path2Ds in degree space, drawn with a camera {lon, lat, z (px per degree)}.
(function () {
  const U = globalThis.U, K = globalThis.K;
  const { clamp, lerp, ease } = U;
  const { P, W, H } = K;
  const LON0 = -90, LAT0 = 24, KX = Math.cos(24 * Math.PI / 180);
  const M = { ready: false };
  const X = (lon) => (lon - LON0) * KX, Y = (lat) => -(lat - LAT0);

  function rings(list, closed) { const p = new Path2D(); for (const r of list) { r.forEach(([lo, la], i) => (i ? p.lineTo(X(lo), Y(la)) : p.moveTo(X(lo), Y(la)))); if (closed) p.closePath(); } return p; }
  M.init = async () => {
    const g = await globalThis.Studio.loadJSON('assets/geo.json');
    M.g = g;
    M.hi = { land: rings(g.hi.land, true), border: rings(g.hi.border), states: rings(g.hi.states), rivers: rings(g.hi.rivers) };
    M.lo = { land: rings(g.lo.land, true), border: rings(g.lo.border), states: rings(g.lo.states), rivers: rings(g.lo.rivers) };
    M.country = {}; for (const [k, v] of Object.entries(g.countries)) M.country[k] = rings(v, true);
    M.ready = true;
  };
  // camera keyframes: [[t, lon, lat, z], ...] (zoom eased in log space)
  M.cam = (t, keys) => {
    if (t <= keys[0][0]) return { lon: keys[0][1], lat: keys[0][2], z: keys[0][3] };
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const a = keys[i - 1], b = keys[i], u = ease.inOutCubic(clamp((t - a[0]) / (b[0] - a[0])));
        return { lon: lerp(a[1], b[1], u), lat: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) };
      }
    }
    const l = keys[keys.length - 1]; return { lon: l[1], lat: l[2], z: l[3] };
  };
  M.proj = (cam, lon, lat) => [W / 2 + (X(lon) - X(cam.lon)) * cam.z, H / 2 + (Y(lat) - Y(cam.lat)) * cam.z];
  M.draw = (ctx, cam, o = {}) => {
    if (!M.ready) return;
    const { hl = {}, sea = '#3C86B0', land = P.land, borderU = 1, states = 0.5, rivers = 1, borderColor = P.red, t = 0, graticule = true, halo = 'rgba(160,215,230,0.35)', coast = 'rgba(90,70,40,0.55)', stateC = '120,95,60', riverC = '60,134,176', gratC = 'rgba(255,255,255,0.10)', borderW = 4 } = o;
    ctx.fillStyle = sea; ctx.fillRect(-500, -500, W + 1000, H + 1000);
    const z = cam.z, D = z > 60 ? M.hi : M.lo;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-X(cam.lon), -Y(cam.lat));
    // shallow-water halo
    ctx.lineJoin = 'round'; ctx.strokeStyle = halo; ctx.lineWidth = 22 / z; ctx.stroke(D.land);
    ctx.fillStyle = land; ctx.fill(D.land);
    for (const [name, c] of Object.entries(hl)) { if (!M.country[name] || !c) continue; ctx.save(); ctx.globalAlpha = c.a ?? 1; ctx.fillStyle = c.color; ctx.fill(M.country[name]); if (c.hatch) { ctx.clip(M.country[name]); ctx.strokeStyle = c.hatch; ctx.lineWidth = 3 / z; for (let k = -200; k < 200; k += 14 / z * 3) { ctx.beginPath(); ctx.moveTo(X(-120) + k, Y(50)); ctx.lineTo(X(-120) + k + 60, Y(-10)); ctx.stroke(); } } ctx.restore(); }
    if (states > 0) { ctx.strokeStyle = `rgba(${stateC},${0.35 * states})`; ctx.lineWidth = 1.4 / z; ctx.stroke(D.states); }
    if (rivers > 0) { ctx.strokeStyle = `rgba(${riverC},${0.9 * rivers})`; ctx.lineWidth = 2.6 / z; ctx.stroke(D.rivers); }
    ctx.strokeStyle = coast; ctx.lineWidth = 1.6 / z; ctx.stroke(D.land);
    if (borderU > 0) { ctx.save(); ctx.globalAlpha = borderU; ctx.strokeStyle = borderColor; ctx.lineWidth = borderW / z; ctx.setLineDash([12 / z, 8 / z]); ctx.lineDashOffset = -t * 20 / z; ctx.stroke(D.border); ctx.restore(); }
    if (graticule) { ctx.strokeStyle = gratC; ctx.lineWidth = 1.2 / z; ctx.beginPath(); for (let lo = -110; lo <= -50; lo += 5) { ctx.moveTo(X(lo), Y(5)); ctx.lineTo(X(lo), Y(45)); } for (let la = 5; la <= 45; la += 5) { ctx.moveTo(X(-110), Y(la)); ctx.lineTo(X(-50), Y(la)); } ctx.stroke(); }
    ctx.restore();
  };
  // a place label in map space
  M.place = (ctx, cam, lon, lat, s, t, t0, o = {}) => {
    const [x, y] = M.proj(cam, lon, lat);
    const { size = 30, color = P.ink, italic, dx = 0, dy = 0, out = 1e9, ls = 4 } = o;
    K.txt(ctx, s, x + dx, y + dy, { size, w: italic ? 400 : 800, fam: italic ? 'serifI' : 'sans', color, align: 'center', ls: italic ? 1 : ls, halo: o.halo ?? 'rgba(255,250,240,0.75)', alpha: K.io(t, t0, 0.5) * clamp((out - t) / 0.3) });
  };
  M.pin = (ctx, cam, lon, lat, s, t, t0, o = {}) => {
    const [x, y] = M.proj(cam, lon, lat);
    const { color = P.orange, out = 1e9, side = 'right', size = 34, sub } = o;
    const a = clamp((out - t) / 0.3); if (t < t0 || a <= 0) return [x, y];
    const p = K.pop(t, t0, 0.5);
    ctx.save(); ctx.globalAlpha *= a;
    const pr = ((t - t0) % 1.6) / 1.6; K.circ(ctx, x, y, 10 + 40 * pr, null, color, 4 * (1 - pr));
    ctx.translate(x, y); ctx.scale(p, p);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-24, -30, -24, -62, 0, -62); ctx.bezierCurveTo(24, -62, 24, -30, 0, 0); ctx.fillStyle = color; ctx.fill();
    K.circ(ctx, 0, -42, 9, '#fff');
    ctx.restore();
    if (s) {
      const lx = side === 'right' ? x + 34 : side === 'left' ? x - 34 : x, al = side === 'right' ? 'left' : side === 'left' ? 'right' : 'center';
      const ly = side === 'below' ? y + 56 : y - 26;
      K.txt(ctx, s, lx, ly, { size, w: 800, color: P.ink, align: al, alpha: K.io(t, t0 + 0.1, 0.4) * a, halo: 'rgba(255,250,240,0.85)' });
      if (sub) K.txt(ctx, sub, lx, ly + size * 0.95, { size: size * 0.62, w: 700, color: P.ink2, align: al, alpha: K.io(t, t0 + 0.2, 0.4) * a, halo: 'rgba(255,250,240,0.85)' });
    }
    return [x, y];
  };
  globalThis.MAP = M;
})();
