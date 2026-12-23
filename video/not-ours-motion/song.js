// THE SOUND: the existing narration + a score generated from score.js (pads, pulse, marimba, music box),
// with a hit on every HITS time and a soft tick on every TICKS time. The music ducks under the voice.
//   node song.js   (STEMS=1 writes stems, LUFS=-14 sets loudness)
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, chordAt, S, HITS, TICKS } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const pad = bus(), pulse = bus(), keys = bus(), hits = bus(), ticks = bus(), verb = bus();

// energy per chapter: [pad, pulse, keys]
const E = { c0: [0.7, 0, 0], c1: [0.6, 0, 0.8], c2: [0.75, 1, 0], c3: [0.6, 0, 0.7], c4: [0.75, 0.6, 0], c5: [0.7, 0.85, 0], c6: [0.8, 1, 0], c7: [0.6, 0, 0.6] };
const secAt = (t) => Object.entries(S).find(([, [a, b]]) => t >= a && t < b)?.[0] || 'c7';
const BAR = clock.BAR;
const M = (x) => (typeof x === 'number' ? x : m(x));

for (let b = 0; b * BAR < DURATION; b++) {
  const t0 = T(b), c = chordAt(t0 + 0.01), e = E[secAt(t0)];
  // pad: strings, a bar long, slow attack
  for (const n of c.notes) { const x = I.strings(M(n), BAR + 0.4, { attack: 0.8, release: 1.2, bright: 0.35 }); pad.addStereo(x.L, x.R, t0, 0.11 * e[0]); }
  const lo = I.padNote(M(c.bass) + 12, BAR + 0.5, { cutoff: 700, attack: 0.6, release: 1 }); pad.addStereo(lo.L, lo.R, t0, 0.12 * e[0]);
  // pulse: muted 8th-note bass ostinato (documentary tension)
  if (e[1] > 0) for (let i = 0; i < 8; i++) {
    const x = I.bass(M(c.bass) + 12 + (i % 4 === 3 ? 7 : 0), BEAT * 0.4, { bright: 0.25 });
    pulse.addMono(x, t0 + i * BEAT / 2, (i % 2 ? 0.16 : 0.24) * e[1]);
    if (i % 2 === 0) pulse.addMono(I.hat(false, b * 8 + i), t0 + i * BEAT / 2, 0.05 * e[1], 0.3);
  }
  // keys: marimba arpeggio (c1 neighbours) or music box (c3, c7)
  if (e[2] > 0) {
    const sec = secAt(t0), box = sec !== 'c1';
    const notes = [...c.notes.map((n) => M(n) + 12), M(c.notes[1]) + 24];
    const pat = [0, 1, 2, 3, 2, 1, 2, 3];
    for (let i = 0; i < 8; i++) {
      if (box && i % 2) continue;
      const x = box ? I.musicBox(notes[pat[i]]) : I.marimba(notes[pat[i]], { decay: 0.5 });
      keys.addMono(x, t0 + i * BEAT / 2, (box ? 0.12 : 0.14) * e[2], i % 2 ? 0.25 : -0.25);
      verb.addMono(x, t0 + i * BEAT / 2, 0.06 * e[2]);
    }
  }
}

// hits: timpani + sub boom + a short reverse-swell into it
for (const k of HITS) {
  const t = ev[k];
  hits.addMono(I.timpani(m('E2'), { decay: 1.2 }), t, 0.55);
  hits.addMono(I.subBoom(1.4, 90, 36), t, 0.5);
  hits.addMono(I.noiseSweep(0.5, 300, 4000, { q: 0.8, pink: true }), t - 0.5, 0.07);
  verb.addMono(I.timpani(m('E2'), { decay: 1.2 }), t, 0.2);
}
for (const k of TICKS) { ticks.addMono(I.pop(1500 + (k.length % 5) * 180), ev[k], 0.12, (k.length % 3 - 1) * 0.3); ticks.addMono(I.woodTick(1.1), ev[k], 0.06); }
// title and ending: a held E chord swell
for (const n of ['E2', 'B2', 'E3', 'G#3', 'B3']) { const x = I.strings(m(n), 3.2, { attack: 0.05, release: 2.2, bright: 0.5 }); hits.addStereo(x.L, x.R, ev.title, 0.09); hits.addStereo(x.L, x.R, ev.end, 0.09); }
// silence the music for a breath before the title and the final line
MIX.gate(pulse, ev.who - 0.05, ev.title);

// the voice: the narration file, unchanged
const voice = MIX.loadAudio(path.join(__dirname, 'assets', 'narration.wav'), { at: 0, length: DURATION });
MIX.duck([pad, pulse, keys], voice, { depth: 0.5 });

const room = reverb(verb, { room: 0.75, damp: 0.45 });
const stems = { pad, pulse, keys, hits, ticks, voice, verb: room };
const GAIN = { pad: 0.8, pulse: 0.4, keys: 0.65, hits: 0.3, ticks: 0.55, voice: 1.0, verb: 0.3 };
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(mix, 30);
MIX.fadeOut(mix, DURATION - 2, DURATION);
const res = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? +process.env.LUFS : -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log('out/music.wav', DURATION.toFixed(2) + 's', res && res.lufs ? `LUFS ${res.lufs.toFixed(1)}` : '');
