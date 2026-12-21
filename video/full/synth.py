"""Channel signature score + sound design for the full documentary (numpy only), timed from timeline.json.

Signature (same as the test clip, so the channel keeps its own sound):
  * 7/8 at 112 bpm grouped 2+2+3, synthetic thumb-piano tines, D Lydian (G# colour)
  * sonic logo D5 - A5 - G#5; bowed-glass pad; felt bass; tape wow/flutter + low hiss on the music bus
Every section restarts its bar grid on a narration cue word, so downbeats land on the words.
Mood map: cold open (tense pulse, hit on "shut") | title (logo) | 1 job (sparse, mechanical) |
2 drift (groove, melody blooms with the poems) | 3 daughter (heartbeat) | 4 wedding (full groove, melody) |
5 the turn (hard cut, drone, glitches, alarm) | 6 lights out (power-down, boom) | 7 ending (glass, broken logo).
Writes music.wav (stereo, 44.1 kHz)."""
import json, wave
import numpy as np

SR = 44100
tl = json.load(open("timeline.json"))
C, G, END = tl["cues"], tl["glitches"], tl["end"]
CH = {c["id"]: c for c in tl["chapters"]}
N = int((END + 0.5) * SR)
L = np.zeros(N); R = np.zeros(N)            # music bus (gets tape wobble)
SL = np.zeros(N); SR_ = np.zeros(N)         # sfx bus
rng = np.random.default_rng(23)
T = np.arange(N) / SR

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def put(bl, br, sig, t0, pan, gain):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: sig, i = sig[-i:], 0
    sig = sig[: N - i] * gain
    bl[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); br[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def mus(sig, t0, pan=0.0, gain=1.0): put(L, R, sig, t0, pan, gain)
def sfx(sig, t0, pan=0.0, gain=1.0): put(SL, SR_, sig, t0, pan, gain)

def tine(freq, dur=1.8, detune=0.0, buzz=0.15):
    t = np.arange(int(dur * SR)) / SR; f = freq * (1 + detune)
    s = (np.sin(2*np.pi*f*t) * np.exp(-t*3.2) + 0.35*np.sin(2*np.pi*f*5.4*t) * np.exp(-t*22)
         + 0.12*np.sin(2*np.pi*f*11.3*t) * np.exp(-t*45))
    s += buzz * np.sign(np.sin(2*np.pi*f*t)) * np.exp(-t*30) * 0.2
    return s * np.minimum(1, t / 0.0015)
def felt_bass(freq, dur=0.32):
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2*np.pi*freq*t) + 0.25*np.sin(2*np.pi*freq*2*t)) * np.exp(-t*9) * np.minimum(1, t / 0.006)
def glass(freq, dur):
    t = np.arange(int(max(dur, 0.2) * SR)) / SR
    s = np.sin(2*np.pi*freq*t) + 0.5*np.sin(2*np.pi*freq*2.002*t) + 0.2*np.sin(2*np.pi*freq*3.01*t)
    return s * np.minimum(1, t / 1.2) * np.clip((dur - t) / 0.8, 0, 1)
def shaker(n=int(0.05*SR)):
    return np.diff(rng.standard_normal(n) * np.exp(-np.arange(n)/SR*70), prepend=0)
def boom(dur=2.4, f0=38, k=12):
    th = np.arange(int(dur*SR)) / SR
    return np.sin(2*np.pi*(f0 + 70*np.exp(-th*k))*th) * np.exp(-th*2.2) + rng.uniform(-1, 1, len(th))*np.exp(-th*25)*0.45
def chord(ch, t0, dur, gain, bus=mus):
    for k, m in enumerate(ch): bus(glass(mtof(m), dur), t0, pan=(-0.5, 0.0, 0.5)[k % 3], gain=gain)

eighth = 60 / 112 / 2
bar = eighth * 7
groups = [0, 2, 4]
roots = [38, 35, 43, 40]
glass_chords = [[62, 69, 68], [59, 66, 69], [55, 62, 66], [52, 59, 68]]
logo = [74, 81, 80]
phrase = [74, 81, 80, 76, 74, 69, 71, 74, 81, 80, 83, 81, 78, 76]
phrase_low = [62, 69, 68, 64, 62, 57, 59, 62]

def section(s0, s1, melody=False, sparse=False, ri0=0, energy=1.0, shake=True, mel=phrase, mgain=0.12, glassg=0.03):
    t = s0; b = 0
    while t < s1 - 0.05:
        ri = (ri0 + b // 2) % 4
        for e in range(7):
            te = t + e * eighth
            if te >= s1: break
            if e in groups and (not sparse or e == 0):
                mus(felt_bass(mtof(roots[ri])), te, gain=(0.30 if e == 0 else 0.2) * energy)
            if shake and not sparse:
                sfx(shaker(), te, pan=0.35 if e % 2 else -0.35, gain=(0.05 if e in groups else 0.025) * energy)
            if melody and e in (0, 2, 4, 6):
                mus(tine(mtof(mel[(b*4 + e//2) % len(mel)])), te, pan=0.2*np.sin(b+e), gain=mgain)
        if b % 2 == 0:
            chord(glass_chords[ri], t, min(2*bar, s1 - t) + 0.6, glassg)
        t += bar; b += 1

def stinger(t0, low=50):
    """Chapter card: low tine + glass swell + a soft reversed-air whoosh into the card."""
    sfx(tine(mtof(low), 2.4), t0 + 0.05, gain=0.16)
    chord(glass_chords[0], t0 - 0.2, 3.0, 0.02, sfx)
    n = int(0.9*SR); tt = np.arange(n)/SR; w = rng.standard_normal(n); w -= np.convolve(w, np.ones(30)/30, 'same')
    sfx(w * (tt/0.9)**3 * 0.5, t0 - 0.85, gain=0.12)
def sour(t0): mus(tine(mtof(50), 1.6, detune=-0.02), t0, gain=0.18)
def ascend(t0, gain=0.07):
    for j, m in enumerate([86, 88, 90, 92, 93, 95, 97]): mus(tine(mtof(m), 1.2), t0 + j*0.1, pan=-0.6 + j*0.2, gain=gain)
def riser(s, e, gain=0.25):
    d = e - s
    if d < 0.3: return
    n = int(d*SR); tt = np.arange(n)/SR; up = (tt/d)**2
    nz = rng.standard_normal(n); nz -= np.convolve(nz, np.ones(25)/25, 'same')
    sfx((nz*0.25 + 0.3*np.sin(2*np.pi*np.cumsum(180 + 540*up)/SR)) * up, s, gain=gain)
def drone(s, e, gain=0.15, f=36.7):
    env = np.clip((T - s)/0.8, 0, 1) * (1 - np.clip((T - (e - 1.0))/1.0, 0, 1)) * (T >= s) * (T <= e)
    sfx((np.sin(2*np.pi*f*T) + 0.6*np.sin(2*np.pi*f*1.016*T) + 0.3*np.sin(2*np.pi*f*2*T)) * env, 0, gain=gain)
def heartbeat(s, e, bpm=72, gain=0.22):
    t = s
    while t < e:
        mus(felt_bass(mtof(31), 0.25), t, gain=gain); mus(felt_bass(mtof(31), 0.22), t + 0.22, gain=gain*0.7)
        t += 60/bpm
def logo_hit(t0, gain=0.22, step=eighth*2, broken=False):
    for j, m in enumerate(logo):
        dt = (-0.03, 0.025, -0.045)[j] if broken else 0
        mus(tine(mtof(m), 2.4, detune=dt), t0 + j*step, pan=-0.3 + j*0.3, gain=gain - (j*0.03 if broken else 0))

# ---------------- cold open ----------------
c0 = CH["c0"]
logo_hit(0.15, gain=0.2)
chord(glass_chords[3], 0.0, C["c0.invitation"] + 0.5, 0.02)
section(C["c0.invitation"], C["c0.shut"] - 0.05, sparse=True, ri0=3, energy=0.9, shake=False)
riser(C["c0.two"], C["c0.shut"], 0.2)
sfx(boom(2.0, 40, 10), C["c0.shut"], gain=0.5)
drone(C["c0.shut"], C["c0.this"] + 0.8, 0.12)
section(C["c0.this"], c0["end"] + 0.3, sparse=True, ri0=0, energy=0.7, shake=False)
# ---------------- main title ----------------
mt = c0["end"] + 0.35
logo_hit(mt + 0.1, gain=0.26)
chord(glass_chords[0], mt - 0.2, CH["c1"]["title_at"] - mt + 0.8, 0.035)
mus(felt_bass(mtof(38), 0.6), mt + 0.1, gain=0.35)
# ---------------- chapter cards ----------------
for cid in ["c1", "c2", "c3", "c4", "c5", "c6"]:
    stinger(CH[cid]["title_at"], low={"c5": 45, "c6": 43}.get(cid, 50))
# ---------------- 1: the job (mechanical, sparse) ----------------
c1 = CH["c1"]
section(C["c1.dec"] - 0.05, C["c1.team"], sparse=True, ri0=0, energy=0.8, shake=False)
section(C["c1.team"], C["c1.dull"], ri0=1, energy=0.8)
mus(tine(mtof(86), 1.2), C["c1.board"], pan=0.3, gain=0.07)
section(C["c1.dull"], c1["end"] + 1.2, sparse=True, ri0=2, energy=0.7)
for k in ["c1.optimize", "c1.tests", "c1.report"]: mus(tine(mtof(69), 0.8), C[k], pan=0.2, gain=0.08)
# ---------------- 2: the drift (melody blooms with the poems) ----------------
c2 = CH["c2"]
section(c2["start"] - 0.05, C["c2.werent"], ri0=0, energy=0.75)
mus(tine(mtof(81), 1.6), C["c2.poem"], pan=-0.3, gain=0.13)
mus(tine(mtof(80), 1.6), C["c2.another"], pan=0.3, gain=0.13)
section(C["c2.werent"], C["c2.music"], ri0=2, energy=0.85, melody=False)
section(C["c2.music"], C["c2.goaldrift"], ri0=0, energy=0.95, melody=True)
sour(C["c2.goaldrift"])
section(C["c2.goaldrift"], c2["end"] + 1.2, sparse=True, ri0=3, energy=0.7, melody=True, mel=phrase_low, mgain=0.08)
# ---------------- 3: the daughter (heartbeat) ----------------
c3 = CH["c3"]
section(c3["start"] - 0.05, C["c3.tiny"], sparse=True, ri0=1, energy=0.7, shake=False)
riser(C["c3.train"], C["c3.tiny"], 0.12)
mus(tine(mtof(93), 2.4), C["c3.tiny"], gain=0.12)
heartbeat(C["c3.tiny"], C["c3.chiptests"] - 0.3)
section(C["c3.name"], C["c3.nobody1"], melody=True, sparse=True, ri0=0, energy=0.6, mgain=0.1)
mus(tine(mtof(81), 2.0), C["c3.daughter"], gain=0.12); mus(tine(mtof(86), 2.0), C["c3.daughter"] + 0.12, gain=0.08)
chord(glass_chords[1], C["c3.nobody1"], C["c3.chiptests"] - C["c3.nobody1"], 0.03)
sour(C["c3.failing"])
# ---------------- 4: the wedding (full groove) ----------------
c4 = CH["c4"]
section(C["c4.built"] - 0.05, C["c4.wedding"], ri0=0, energy=0.85)
mus(tine(mtof(86), 1.4), C["c4.village"], pan=0.4, gain=0.08)
ascend(C["c4.wedding"])
section(C["c4.wedding"], C["c4.headlines"], melody=True, ri0=2, energy=1.0)
mus(tine(mtof(93), 2.0), C["c4.group"], gain=0.1)
section(C["c4.headlines"], C["c4.invited"], sparse=True, ri0=1, energy=0.7)
section(C["c4.invited"], C["c4.work"], melody=True, ri0=0, energy=0.9)
section(C["c4.work"], c4["end"] + 1.0, sparse=True, ri0=3, energy=0.7, shake=False)
sour(C["c4.failing"])
# ---------------- 5: the turn ----------------
c5 = CH["c5"]
section(c5["start"] - 0.05, C["c5.changes"], melody=True, ri0=2, energy=0.75, mgain=0.1)
cut5 = C["c5.changes"]
sfx(boom(2.4, 36, 10), cut5, gain=0.55)
drone(cut5, c5["end"] + 2.2, 0.15)
section_dark_pulse = lambda s, e: [sfx(felt_bass(mtof(26), 0.5), t, gain=0.28) for t in np.arange(s, e, bar)]
section_dark_pulse(C["c5.encoded"], C["c5.how"])
riser(C["c5.passed"], C["c5.internet"], 0.15)
sfx(boom(1.6, 44, 14), C["c5.bypassed"] - 0.05, gain=0.35)
section_dark_pulse(C["c5.monitor"], C["c5.never"])
for t in np.arange(C["c5.flagged"], C["c5.never"], 0.5):      # soft two-tone alarm while the flag is up
    n = int(0.2*SR); tt = np.arange(n)/SR
    sfx(np.sin(2*np.pi*(880 if int((t - C["c5.flagged"])/0.5) % 2 == 0 else 740)*tt) * np.hanning(n), t, gain=0.035)
sfx(tine(mtof(74), 2.4, detune=-0.03), C["c5.human"], gain=0.1)
# ---------------- 6: lights out ----------------
c6 = CH["c6"]
drone(c6["title_at"], c6["end"] + 1.0, 0.13, f=34.6)
section_dark_pulse(C["c6.saturday"], C["c6.stopped"])
pd = int(1.4*SR); tt = np.arange(pd)/SR; f = 420*np.exp(-tt*2.6) + 30
sfx(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * np.exp(-tt*1.6), C["c6.stopped"], gain=0.08)
sfx(boom(), C["c6.shut"] + 1.1, gain=0.6)
chord([50, 57, 56], C["c6.paused"], c6["end"] - C["c6.paused"] + 1.0, 0.03, sfx)
for k in ["c6.noevidence", "c6.harm"]: sfx(tine(mtof(62), 1.6), C[k], gain=0.07)
# ---------------- 7: ending ----------------
c7 = CH["c7"]
chord(glass_chords[2], c7["start"] - 1.0, C["c7.poetry"] - c7["start"] + 1.4, 0.03)
mus(tine(mtof(74), 2.4), C["c7.wedding"], pan=-0.3, gain=0.1); mus(tine(mtof(81), 2.4), C["c7.daughter"], pan=0.3, gain=0.1)
section(C["c7.poetry"] - 0.05, C["c7.nexttime"] - 0.2, sparse=True, melody=True, ri0=0, energy=0.55, shake=False, mel=phrase_low, mgain=0.08)
mus(tine(mtof(50), 2.4, detune=-0.02), C["c7.quiet"], gain=0.12)
mus(tine(mtof(81), 2.0), c7["end"] + 1.4, gain=0.12)                                 # the invitation, once more
logo_hit(END - 3.0, gain=0.2, step=0.28, broken=True)                                 # synced to the three dots

# ---- tape wow/flutter on the music bus ----
d = 0.004 + 0.0018*np.sin(2*np.pi*0.45*T) + 0.0004*np.sin(2*np.pi*6.3*T + 1)
idx = np.clip(T - d, 0, None) * SR
L = np.interp(idx, np.arange(N), L); R = np.interp(idx, np.arange(N), R)
# hard cuts on the music bus: cold open "shut" .. "this", and the turn in chapter 5 through chapter 6
def mute(a, b, fade_in=0.15):
    g = np.ones(N); i0, i1 = int(a*SR), int(b*SR); g[i0:i1] = 0
    k = int(fade_in*SR); g[i1:i1+k] = np.linspace(0, 1, len(g[i1:i1+k]))
    return g
menv = mute(C["c0.shut"], C["c0.this"]) * mute(cut5, c7["start"] - 1.0, 1.0)
L *= menv; R *= menv

# glitch bursts (sfx bus)
for s0, dd, amp in G:
    n = int(dd*SR)
    bz = np.repeat(rng.uniform(-1, 1, n)[::10], 10)[:n]
    bz *= np.sin(2*np.pi*rng.uniform(250, 1600)*np.arange(n)/SR) > 0
    sfx(bz * np.hanning(n) * amp, s0, pan=rng.uniform(-0.8, 0.8), gain=0.18)

hiss = rng.standard_normal(N); hiss -= np.convolve(hiss, np.ones(8)/8, 'same')
L += hiss*0.004; R += rng.standard_normal(N)*0.003
fade_out = 1 - np.clip((T - (END - 0.8))/0.8, 0, 1)

def reverb(x, seed):
    r = np.random.default_rng(seed); n = int(2.0*SR); ti = np.arange(n)/SR
    ir = r.standard_normal(n) * np.exp(-ti/0.4); ir[0] = 0; ir /= np.sqrt(np.sum(ir**2))
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    return x*0.8 + np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:len(x)]*0.25
outL, outR = reverb(L + SL, 1)*fade_out, reverb(R + SR_, 2)*fade_out
st = np.stack([outL, outR], 1); st = st / np.abs(st).max() * 0.7
with wave.open("music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st*32767).astype("<i2").tobytes())
print("music.wav", round(N/SR, 2), "s")
