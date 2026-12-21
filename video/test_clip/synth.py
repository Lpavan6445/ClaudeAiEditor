"""Synthesises the score and sound effects in code (numpy only), timed from timeline.json.
Cute half: a music-box lullaby, a heartbeat for the "daughter", a shimmer as the arch lights up.
Eerie half: tape-stop, a low drone, glitch bursts, a power-down sweep, an impact, one broken last note.
Writes music.wav (stereo, 44.1 kHz)."""
import json, wave
import numpy as np

SR = 44100
tl = json.load(open("timeline.json"))
C, G = tl["cues"], tl["glitches"]
N = int((C["end"] + 0.5) * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def tine(freq, dur=2.2, detune=0.0):
    """Music-box tine: slightly inharmonic partials with fast-decaying brightness."""
    t = np.arange(int(dur * SR)) / SR
    f = freq * (1 + detune)
    s = (np.sin(2*np.pi*f*t) * np.exp(-t*2.6)
         + 0.45*np.sin(2*np.pi*f*2.0*t) * np.exp(-t*5)
         + 0.22*np.sin(2*np.pi*f*4.07*t) * np.exp(-t*9)
         + 0.08*np.sin(2*np.pi*f*6.3*t) * np.exp(-t*16))
    s *= np.minimum(1, t / 0.002)  # tiny attack to avoid clicks
    return s

# ---- music-box lullaby (3/4, ~76 bpm) until the tone turns ----
beat = 60 / 76
melody = [76, 79, 81, 79, 76, 74, 72, 74, 76, 74, 72, 69,  # pentatonic-ish phrases (MIDI)
          76, 79, 84, 83, 81, 79, 76, 79, 81, 79, 76, 74]
bass = [57, 64, 60, 64, 55, 62, 57, 64]
music_end = C["later"] - 0.05
t, k = 0.6, 0
music = np.zeros(N)
while t < music_end:
    m = melody[k % len(melody)]
    lvl = 0.16 + 0.10 * np.clip((t - C["wedding"]) / 3, 0, 1)   # swells a little at the wedding
    seg = tine(mtof(m)) * lvl
    i = int(t * SR); music[i:i + len(seg)] += seg[: N - i]
    if k % 3 == 0:
        b = tine(mtof(bass[(k // 3) % len(bass)]), 3.0) * 0.10
        music[i:i + len(b)] += b[: N - i]
    t += beat * (1.0 if k % 6 != 5 else 2.0)   # breathe at phrase ends
    k += 1
# tape-stop: the lullaby slows and drops in pitch over 0.7 s, then dies
ts0, tsd = int(C["later"] * SR) - int(0.15 * SR), int(0.7 * SR)
src = music[ts0: ts0 + 2 * tsd].copy()
rate = np.linspace(1.0, 0.05, tsd)
pos = np.cumsum(rate); pos = pos[pos < len(src) - 1]
stop = np.interp(pos, np.arange(len(src)), src) * np.linspace(1, 0, len(pos))
music[ts0:] = 0; music[ts0: ts0 + len(stop)] = stop
add(music, 0.0, pan=0.0, gain=1.0)

# ---- shimmer as the arch lights up: rising high bells ----
for j, m in enumerate([88, 91, 93, 96, 98, 100, 103]):
    add(tine(mtof(m), 1.6) * 0.07, C["wedding"] + j * (C["light"] - C["wedding"]) / 8, pan=(-0.6 + j * 0.2))

# ---- heartbeat for the daughter orb (matches the visual pulse: peaks at 0.3125 + 1.25k s) ----
def thump(f0=55, dur=0.25):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2*np.pi*(f0 + 40*np.exp(-t*30))*t) * np.exp(-t*18)
kb = 0
while True:
    tb = 0.3125 + 1.25 * kb; kb += 1
    if tb > C["later"]: break
    if tb < C["wedding"] + 0.6: continue
    add(thump(), tb - 0.06, gain=0.22); add(thump(48), tb + 0.16, gain=0.14)

# ---- eerie half ----
t = np.arange(N) / SR
env = np.clip((t - C["later"]) / 1.2, 0, 1) * (1 - np.clip((t - (C["end"] - 1.2)) / 1.0, 0, 1))
drone = (np.sin(2*np.pi*41*t) + 0.6*np.sin(2*np.pi*41.7*t) + 0.25*np.sin(2*np.pi*82.3*t)) * env * 0.16
add(drone, 0.0)
# glitch bursts: bit-crushed, band-limited noise pops, one per visual glitch
for s0, d, amp in G:
    n = int(d * SR)
    burst = rng.uniform(-1, 1, n)
    burst = np.repeat(burst[::12], 12)[:n]                      # crush
    burst *= np.sin(2*np.pi*rng.uniform(300, 1800)*np.arange(n)/SR) > 0
    add(burst * np.hanning(n) * 0.22 * amp, s0, pan=rng.uniform(-0.8, 0.8))
# power-down sweep on "shut"
pd = int(1.4 * SR); tt = np.arange(pd) / SR
f = 420 * np.exp(-tt * 2.6) + 30
sweep = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * np.exp(-tt*1.6) * 0.09
add(sweep, C["shut"])
# impact on the SHUT DOWN stamp
hit = int(2.5 * SR); th = np.arange(hit) / SR
boom = (np.sin(2*np.pi*(38 + 70*np.exp(-th*12))*th) * np.exp(-th*2.2) * 0.55
        + rng.uniform(-1, 1, hit) * np.exp(-th*25) * 0.25)
add(boom, C["down"] + 0.1)
# one last, broken music-box note as the daughter orb fades
add(tine(mtof(76), 3.0, detune=-0.028) * 0.16, C["down"] + 1.7, pan=0.1)
add(tine(mtof(83), 3.0, detune=0.035) * 0.07, C["down"] + 1.74, pan=-0.2)

# ---- reverb: convolution with a decaying-noise impulse response (different per side) ----
def reverb(x, seed):
    r = np.random.default_rng(seed)
    n = int(2.6 * SR); ti = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-ti / 0.55); ir[0] = 0; ir /= np.sqrt(np.sum(ir**2))
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return x * 0.75 + y * 0.35
L, R = reverb(L, 1), reverb(R, 2)
peak = max(np.abs(L).max(), np.abs(R).max())
st = np.stack([L, R], 1) / peak * 0.7
with wave.open("music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("music.wav", round(N / SR, 2), "s")
