// Real footage inside the canvas. Clips are JPEG frame sequences in assets/foot/<id>/0001.jpg… (30 fps),
// made by tools_extract.sh. Scenes register each use up front (FOOT.use) so the renderer can load exactly the
// frames a given time needs before drawing it: window.renderAt is wrapped to await FOOT.prepare(t).
(function () {
  const N = { surf: 180, release: 210, boxes: 180, wade: 180, walk: 180, crate: 150, hatch: 210, hatchsand: 150, trail: 270, coast: 180,
    rs25: 180, slsfire: 180, rlab: 240, nightlaunch: 180, nightplume: 150, padnight: 180, barge: 180, crew: 180, gulf1: 210, gulf2: 210, milton: 180, kscwater: 150 };
  const uses = [], cache = new Map(), MAX = 260;
  const F = {
    N,
    // a clip shown from t0 to t1 (global seconds); from = seconds into the clip at t0; speed < 1 is slow motion;
    // freeze = a time after which the picture holds still (a freeze frame)
    use(id, t0, t1, o = {}) { if (!N[id]) throw new Error('unknown clip ' + id); uses.push({ id, t0, t1, from: o.from || 0, speed: o.speed ?? 1, freeze: o.freeze ?? 1e9 }); return uses.length - 1; },
    index(h, t) {
      const u = uses[h], n = N[u.id];
      const tt = Math.min(Math.max(t, u.t0), Math.min(u.freeze, u.t1 + 1));
      let f = Math.floor(((tt - u.t0) * u.speed + u.from) * 30);
      const p = 2 * (n - 1); f = ((f % p) + p) % p; if (f >= n) f = p - f; // ping-pong instead of running out
      return Math.max(0, Math.min(n - 1, f));
    },
    key(h, t) { const u = uses[h]; return u.id + '/' + String(F.index(h, t) + 1).padStart(4, '0'); },
    get(h, t) { const im = cache.get(F.key(h, t)); return im && im.complete && im.naturalWidth ? im : F.near(h, t); },
    near(h, t) { // a neighbouring frame already in memory (only used if a load failed)
      const u = uses[h]; for (let d = 1; d < 15; d++) for (const s of [-1, 1]) { const im = cache.get(u.id + '/' + String(F.index(h, t) + 1 + s * d).padStart(4, '0')); if (im) return im; }
      return null;
    },
    async prepare(t) {
      const need = [];
      uses.forEach((u, h) => { if (t >= u.t0 - 1 && t <= u.t1 + 1) need.push(F.key(h, t)); });
      await Promise.all(need.map((k) => {
        if (cache.has(k)) { const im = cache.get(k); cache.delete(k); cache.set(k, im); return im._p; }
        const im = new Image(); im.src = 'assets/foot/' + k + '.jpg';
        im._p = im.decode().catch(() => console.error('missing frame ' + k));
        cache.set(k, im);
        while (cache.size > MAX) cache.delete(cache.keys().next().value);
        return im._p;
      }));
    },
  };
  globalThis.FOOT = F;
  // wrap the renderer's entry points so every frame waits for its footage
  for (const name of ['renderAt', 'probeAt']) {
    let fn = null;
    Object.defineProperty(window, name, {
      configurable: true,
      get() { return fn && (async (t, ...a) => { await F.prepare(t); return fn(t, ...a); }); },
      set(v) { fn = v; },
    });
  }
})();
