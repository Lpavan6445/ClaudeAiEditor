"""Channel signature score + sound design, synthesised in code (numpy only), timed from timeline.json.

Signature elements (keep these consistent across every video so the channel has its own sound):
  * meter: 7/8 at 112 bpm, grouped 2+2+3 (an uneven, "off-balance" pulse most stock tracks never use)
  * instrument: a synthetic thumb piano (kalimba-like tines with a soft buzz), not piano or music box
  * mode: D Lydian (the raised 4th, G#, gives the curious, slightly-off colour)
  * sonic logo: D5 - A5 - G#5 on the tines, at the open and (detuned, broken) at the close
  * texture: bowed-glass drone + the whole score run through tape wow/flutter and a little hiss
Eerie turn: hard cut, sub drone, glitch bursts, power-down, impact, the broken logo.
Writes music.wav (stereo, 44.1 kHz)."""
import json, wave
import numpy as np

SR = 44100
tl = json.load(open("timeline.json"))
C, G = tl["cues"], tl["glitches"]
N = int((C["end"] + 0.5) * SR)
L = np.zeros(N); R = np.zeros(N)
SL = np.zeros(N); SR_ = np.zeros(N)          # separate bus for sfx (no tape wobble)
rng = np.random.default_rng(23)
T = np.arange(N) / SR

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def put(bufL, bufR, sig, t0, pan, gain):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: sig, i = sig[-i:], 0
    sig = sig[: N - i] * gain
    bufL[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); bufR[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def mus(sig, t0, pan=0.0, gain=1.0): put(L, R, sig, t0, pan, gain)
def sfx(sig, t0, pan=0.0, gain=1.0): put(SL, SR_, sig, t0, pan, gain)

def tine(freq, dur=1.8, detune=0.0, buzz=0.15):
    """Thumb-piano tine: fundamental + strongly inharmonic overtones (x5.4, x11.3) that die fast, plus a soft buzz."""
    t = np.arange(int(dur * SR)) / SR; f = freq * (1 + detune)
    s = (np.sin(2*np.pi*f*t) * np.exp(-t*3.2)
         + 0.35*np.sin(2*np.pi*f*5.4*t) * np.exp(-t*22)
         + 0.12*np.sin(2*np.pi*f*11.3*t) * np.exp(-t*45))
    s += buzz * np.sign(np.sin(2*np.pi*f*t)) * np.exp(-t*30) * 0.2     # metal-on-wood buzz at the attack
    return s * np.minimum(1, t / 0.0015)

def felt_bass(freq, dur=0.32):
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2*np.pi*freq*t) + 0.25*np.sin(2*np.pi*freq*2*t)) * np.exp(-t*9) * np.minimum(1, t / 0.006)

def glass(freq, dur):
    """Bowed glass: pure partials with slow beating, long swell."""
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2*np.pi*freq*t) + 0.5*np.sin(2*np.pi*freq*2.002*t) + 0.2*np.sin(2*np.pi*freq*3.01*t)
    return s * np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 0.8)

stop_at = C["later"] - 0.02
eighth = 60 / 112 / 2
bar = eighth * 7
groups = [0, 2, 4]                                      # 2+2+3 accents inside each 7/8 bar
roots = [38, 35, 43, 40]                                # D, B, G, E (D Lydian colour)
glass_chords = [[62, 69, 68], [59, 66, 69], [55, 62, 66], [52, 59, 68]]
logo = [74, 81, 80]                                     # D5 A5 G#5
tension = lambda t: float(np.clip(t / max(1.0, stop_at), 0, 1))

# sonic logo at the open
for j, m in enumerate(logo):
    mus(tine(mtof(m), 2.2), 0.15 + j * eighth * 2, pan=-0.3 + j*0.3, gain=0.22)

# Cue-locked sections: the 7/8 bar grid restarts on each key word, so downbeats land on the narration.
#   intro (logo + glass)  |  "built": groove  |  "wedding": groove + tine melody  |  "invited": pulse only + riser  |  "Two": cut
def section(s0, s1, melody=False, sparse=False, ri0=0):
    t = s0; b = 0
    while t < s1 - 0.05:
        ri = (ri0 + b // 2) % 4
        for e in range(7):
            te = t + e * eighth
            if te >= s1: break
            if e in groups and (not sparse or e == 0):
                mus(felt_bass(mtof(roots[ri])), te, gain=(0.30 if e == 0 else 0.2) * (0.7 + 0.5*tension(te)))
            if not sparse:
                n = int(0.05 * SR); sh = np.diff(rng.standard_normal(n) * np.exp(-np.arange(n)/SR*70), prepend=0)
                sfx(sh, te, pan=0.35 if e % 2 else -0.35, gain=(0.05 if e in groups else 0.025) * (0.4 + tension(te)))
            if melody and e in (0, 2, 4, 6):
                mus(tine(mtof(phrase[(b*4 + e//2) % len(phrase)])), te, pan=0.2*np.sin(b+e), gain=0.12)
        if b % 2 == 0:
            for k, m in enumerate(glass_chords[ri]):
                mus(glass(mtof(m), min(2*bar, s1 - t) + 0.6), t, pan=(-0.5, 0.0, 0.5)[k], gain=0.022 + 0.02*tension(t))
        t += bar; b += 1

phrase = [74, 81, 80, 76, 74, 69, 71, 74, 81, 80, 83, 81, 78, 76]
# intro: glass chord under the logo until "built"
for k, m in enumerate(glass_chords[0]):
    mus(glass(mtof(m), C["build"] + 0.4), 0.0, pan=(-0.5, 0.0, 0.5)[k], gain=0.02)
# "They weren't.": a low, slightly sour tine
mus(tine(mtof(50), 1.6, detune=-0.02), C["werent"], gain=0.18)
section(C["build"], C["wedding"], ri0=0)
section(C["wedding"], C["invited"], melody=True, ri0=2)
section(C["invited"], stop_at, sparse=True, ri0=1)
# accents on the visual hits
mus(tine(mtof(86), 1.4), C["glow"], pan=0.4, gain=0.08)          # lights come on
mus(tine(mtof(93), 2.0), C["arch"], pan=0.0, gain=0.10)          # arch flares

# arch ignition: fast ascending tines in the signature mode
for j, m in enumerate([86, 88, 90, 92, 93, 95, 97]):
    mus(tine(mtof(m), 1.2), C["wedding"] + j * 0.1, pan=-0.6 + j*0.2, gain=0.07)

# riser into the hard cut
rs = C["invited"]; rd = stop_at - rs
if rd > 0.3:
    n = int(rd * SR); tt = np.arange(n) / SR; up = (tt / rd) ** 2
    noise = rng.standard_normal(n); noise -= np.convolve(noise, np.ones(25)/25, 'same')
    sfx((noise*0.25 + 0.3*np.sin(2*np.pi*np.cumsum(180 + 540*up)/SR)) * up, rs, gain=0.3)

# ---- tape wow/flutter on the music bus (the "archival" signature) ----
d = 0.004 + 0.0018*np.sin(2*np.pi*0.45*T) + 0.0004*np.sin(2*np.pi*6.3*T + 1)
idx = np.clip(T - d, 0, None) * SR
L = np.interp(idx, np.arange(N), L); R = np.interp(idx, np.arange(N), R)
L[int(stop_at*SR):] = 0; R[int(stop_at*SR):] = 0        # hard cut on "Two days..."

# ---- eerie half (sfx bus) ----
hit = int(2.4 * SR); th = np.arange(hit) / SR
sfx(np.sin(2*np.pi*(36 + 60*np.exp(-th*10))*th) * np.exp(-th*2.0), stop_at, gain=0.55)
env = np.clip((T - stop_at) / 0.6, 0, 1) * (1 - np.clip((T - (C["end"] - 1.2)) / 1.0, 0, 1))
sfx((np.sin(2*np.pi*36.7*T) + 0.6*np.sin(2*np.pi*37.3*T) + 0.3*np.sin(2*np.pi*73.4*T)) * env, 0, gain=0.15)
for s0, dd, amp in G:
    n = int(dd * SR)
    bz = np.repeat(rng.uniform(-1, 1, n)[::10], 10)[:n]
    bz *= np.sin(2*np.pi*rng.uniform(250, 1600)*np.arange(n)/SR) > 0
    sfx(bz * np.hanning(n) * amp, s0, pan=rng.uniform(-0.8, 0.8), gain=0.2)
pd = int(1.4 * SR); tt = np.arange(pd) / SR
f = 420 * np.exp(-tt * 2.6) + 30
sfx(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * np.exp(-tt*1.6), C["shut"], gain=0.08)
sfx(np.sin(2*np.pi*(38 + 70*np.exp(-th*12))*th) * np.exp(-th*2.2) + rng.uniform(-1, 1, hit)*np.exp(-th*25)*0.45,
    C["down"] + 0.1, gain=0.6)
# the broken logo as the last light fades
for j, (m, dt) in enumerate(zip(logo, (-0.03, 0.025, -0.045))):
    sfx(tine(mtof(m), 2.6, detune=dt), C["down"] + 1.3 + j * eighth * 3, pan=-0.2 + j*0.2, gain=0.14 - j*0.03)

# hiss (very low) across the whole piece, part of the archival texture
hiss = rng.standard_normal(N); hiss -= np.convolve(hiss, np.ones(8)/8, 'same')
L += hiss * 0.004; R += rng.standard_normal(N) * 0.003

def reverb(x, seed):
    r = np.random.default_rng(seed); n = int(2.0 * SR); ti = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-ti / 0.4); ir[0] = 0; ir /= np.sqrt(np.sum(ir**2))
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    return x * 0.8 + np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)] * 0.25
outL, outR = reverb(L + SL, 1), reverb(R + SR_, 2)
st = np.stack([outL, outR], 1); st = st / np.abs(st).max() * 0.7
with wave.open("music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("music.wav", round(N / SR, 2), "s")
