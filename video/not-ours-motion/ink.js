// Print-ink colour layer. Every colour the film sets on a canvas (fills, strokes, gradient stops,
// shadows) is re-inked into one limited printing palette, so all scenes, maps and icons share one
// identity: warm newsprint, carbon ink, vermilion, ochre, Gulf teal and a single agave green.
// Lightness is kept, so contrast and layout are unchanged; only hue and saturation are restricted.
(function () {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const gam = (c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255); };
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), fi = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  function toLab(r, g, b) { r = lin(r); g = lin(g); b = lin(b);
    const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]; }
  function toRgb(L, a, b) { const fy = (L + 16) / 116, x = fi(fy + a / 500) * 0.95047, y = fi(fy), z = fi(fy - b / 200) * 1.08883;
    return [gam(x * 3.2406 - y * 1.5372 - z * 0.4986), gam(-x * 0.9689 + y * 1.8758 + z * 0.0415), gam(x * 0.0557 - y * 0.204 + z * 1.057)]; }
  // ink families: hue angle (deg), max chroma
  const FAM = [
    { h: 36, c: 56 },   // vermilion
    { h: 78, c: 50 },   // ochre / sand
    { h: 148, c: 26 },  // agave green
    { h: 212, c: 22 },  // Gulf teal
  ];
  const WARM = [1.5, 7]; // tint of the neutrals: newsprint and carbon ink lean warm
  function ink(r, g, b) {
    let [L, A, B] = toLab(r, g, b);
    const C = Math.hypot(A, B);
    let h = (Math.atan2(B, A) * 180) / Math.PI; if (h < 0) h += 360;
    let a2, b2;
    if (C < 9) { const k = C / 9; a2 = WARM[0] * (1 - k); b2 = WARM[1] * (1 - k); }
    else {
      let best = FAM[0], bd = 1e9;
      for (const fm of FAM) { const d = Math.min(Math.abs(h - fm.h), 360 - Math.abs(h - fm.h)); if (d < bd) { bd = d; best = fm; } }
      const c2 = Math.min(C * 0.82, best.c), rad = (best.h * Math.PI) / 180;
      a2 = Math.cos(rad) * c2; b2 = Math.sin(rad) * c2;
      if (C < 18) { const k = (C - 9) / 9; a2 = a2 * k + WARM[0] * (1 - k); b2 = b2 * k + WARM[1] * (1 - k); }
    }
    // darks become warm carbon, not navy
    if (L < 34) { const k = 1 - L / 34; a2 = a2 * (1 - k) + 1 * k; b2 = b2 * (1 - k) + 3 * k; }
    // paper never goes pure white
    L = Math.min(L, 96.5) ; if (L > 90) b2 = Math.max(b2, 5.5);
    return toRgb(L, a2, b2);
  }
  const NAMED = { white: [255, 255, 255], black: [0, 0, 0] };
  function parse(s) {
    s = s.trim();
    if (s[0] === '#') { let h = s.slice(1); if (h.length <= 4) h = h.split('').map((c) => c + c).join('');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; }
    const m = s.match(/^rgba?\(([^)]+)\)$/i); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    if (NAMED[s.toLowerCase()]) return [...NAMED[s.toLowerCase()], 1];
    return null;
  }
  const cache = new Map();
  function remap(s) {
    if (typeof s !== 'string' || globalThis.INK_OFF) return s;
    let o = cache.get(s); if (o) return o;
    const p = parse(s); if (!p || p.some((v) => Number.isNaN(v))) { cache.set(s, s); return s; }
    const [r, g, b] = ink(p[0], p[1], p[2]);
    o = p[3] >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${p[3]})`;
    cache.set(s, o); return o;
  }
  globalThis.INK = { remap, parse, ink };
  for (const proto of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D].filter(Boolean).map((c) => c.prototype)) {
    for (const k of ['fillStyle', 'strokeStyle', 'shadowColor']) {
      const d = Object.getOwnPropertyDescriptor(proto, k); if (!d) continue;
      Object.defineProperty(proto, k, { get: d.get, set(v) { d.set.call(this, remap(v)); }, configurable: true });
    }
  }
  if (globalThis.CanvasGradient) { const add = CanvasGradient.prototype.addColorStop; CanvasGradient.prototype.addColorStop = function (o, c) { return add.call(this, o, remap(c)); }; }
})();
