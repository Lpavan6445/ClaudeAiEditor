"""Score + sound design for "Not Ours" (Mexico vs SpaceX), numpy only, timed from timeline.json word cues.

Own motif, different from the channel's earlier film:
  * 4/4 at 92 bpm, E Phrygian dominant (E F G# A B C D): a marimba ostinato that sounds like the Gulf coast
  * a low brass drone (filtered saw) that swells under the hard facts
  * a countdown pulse (wood tick + sub thump) that speeds up as the launch numbers grow
  * sound design: launch rumbles, explosions, whooshes on whip pans, rubber-stamp hits, surf bed on the beach
Every section restarts its bar grid on the first word of its chapter. Writes music.wav (stereo, 44.1 kHz)."""
import json, re, wave
import numpy as np

SR = 44100
tl = json.load(open("timeline.json"))
END = tl["end"]
CH = {c["id"]: c for c in tl["chapters"]}
N = int((END + 0.5) * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(456)


def Wt(cid, word, occ=1):
    n = 0
    for w, a, b in tl["words"][cid]:
        if re.sub(r"[^a-z0-9'\-]", "", w.lower()).startswith(word) and (n := n + 1) == occ: return a
    raise KeyError(cid + " " + word)


def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def put(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: sig, i = sig[-i:], 0
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))
def lowpass(x, fc):        # FFT brick-ish lowpass with a soft knee
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def tt(d): return np.arange(int(d * SR)) / SR

def marimba(freq, dur=1.2, vel=1.0):
    t = tt(dur)
    s = np.sin(2*np.pi*freq*t)*np.exp(-t*(4 + freq/400)) + 0.3*np.sin(2*np.pi*freq*3.93*t)*np.exp(-t*18) + 0.08*np.sin(2*np.pi*freq*9.2*t)*np.exp(-t*40)
    return s * np.minimum(1, t/0.002) * vel
def brass(freq, dur, swell=2.0, bright=900):
    t = tt(dur); ph = 2*np.pi*freq*t
    saw = sum(np.sin(k*ph + 0.3*k*np.sin(0.7*t))/k for k in range(1, 18)) + 0.6*sum(np.sin(k*ph*1.003)/k for k in range(1, 18))
    env = np.minimum(1, t/swell) * np.clip((dur - t)/1.5, 0, 1)
    return lowpass(saw * env, bright) * 0.35
def tick(hi=1.0):
    t = tt(0.06); return (np.sin(2*np.pi*2400*hi*t)*np.exp(-t*90) + rng.uniform(-1, 1, len(t))*np.exp(-t*160)*0.3)
def thump(f0=55):
    t = tt(0.5); return np.sin(2*np.pi*(f0 + 60*np.exp(-t*30))*t)*np.exp(-t*7)
def rumble(dur=5.0, gain=1.0):
    t = tt(dur); n = lowpass(rng.standard_normal(len(t)), 120) * 6
    return n * np.minimum(1, t/0.6) * np.exp(-np.maximum(0, t - 1.5)*1.2) * gain
def boom(dur=3.0, f0=34):
    t = tt(dur)
    return np.sin(2*np.pi*(f0 + 80*np.exp(-t*10))*t)*np.exp(-t*2.0) + lowpass(rng.standard_normal(len(t)), 900)*np.exp(-t*5)*1.6
def whoosh(dur=0.8):
    t = tt(dur); n = rng.standard_normal(len(t)); env = np.sin(np.pi*t/dur)**2
    out = np.zeros_like(n); seg = len(n)//8
    for k in range(8):   # band sweep: lowpass opens then closes
        a, b = k*seg, (k + 1)*seg if k < 7 else len(n); fc = 300 + 3500*np.sin(np.pi*(k + 0.5)/8)
        out[a:b] = lowpass(n[a:b], fc)
    return out * env * 1.6
def stamp():
    t = tt(0.4); return (lowpass(rng.standard_normal(len(t)), 1800)*np.exp(-t*30)*2 + np.sin(2*np.pi*90*t)*np.exp(-t*18))
def surf(dur):
    t = tt(dur); n = lowpass(rng.standard_normal(len(t)), 1400)
    swell = 0.55 + 0.45*np.sin(2*np.pi*t/7.5)**2
    return n * swell * np.minimum(1, t/2) * np.clip((dur - t)/2, 0, 1) * 0.5
def pad(ms, dur, gain=1.0):
    t = tt(dur); s = sum(np.sin(2*np.pi*mtof(m)*t + 0.2*np.sin(2*np.pi*0.2*t + m)) + 0.3*np.sin(2*np.pi*mtof(m)*2.003*t) for m in ms)
    return s * np.minimum(1, t/2.5) * np.clip((dur - t)/2.5, 0, 1) * gain / len(ms)

BEAT = 60 / 92
E2 = 40
# ostinato in E Phrygian dominant, 8 eighths per bar, two-bar phrase
OST = [[64, 71, 68, 71, 64, 72, 71, 68], [64, 71, 68, 71, 65, 72, 71, 69]]
MOTIF = [64, 68, 71, 72]                    # E G# B C: the film's signature


def ostinato(t0, t1, gain=0.12, sparse=False, oct=0):
    t, bar = t0, 0
    while t < t1:
        for k, m in enumerate(OST[bar % 2]):
            tk = t + k*BEAT/2
            if tk >= t1: break
            if sparse and k % 2: continue
            put(marimba(mtof(m + oct), 1.0, 0.9 if k in (0, 4) else 0.6), tk + rng.uniform(-0.004, 0.004), pan=(-0.35, 0.35)[k % 2], gain=gain)
        t += 4*BEAT; bar += 1
def pulse(t0, t1, gain=0.25, every=1.0, accel=0.0, sub=True):
    t, i = t0, 0
    while t < t1:
        put(tick(1.0 if i % 4 else 1.3), t, pan=0.15, gain=gain*0.5)
        if sub and i % 2 == 0: put(thump(), t, gain=gain)
        step = every*BEAT*(1 - accel*(t - t0)/max(1e-3, t1 - t0)); t += max(step, BEAT/4); i += 1
def drone(t0, t1, root=E2, gain=0.22, bright=600, swell=3.0):
    put(brass(mtof(root), t1 - t0, swell, bright), t0, -0.2, gain); put(brass(mtof(root + 7), t1 - t0, swell*1.3, bright*0.8), t0, 0.2, gain*0.6)
def motif(t0, gain=0.3, step=0.42, oct=0):
    for k, m in enumerate(MOTIF): put(marimba(mtof(m + 12 + oct), 2.2, 1.0), t0 + k*step, pan=-0.3 + 0.2*k, gain=gain)


c = CH
# ---- cold open: surf, a slow clock, the drone arrives with the rocket ----
put(surf(c["c0"]["end"] + 1), 0.0, gain=0.5)
tTh = Wt("c0", "that", 2); tL = Wt("c0", "launched"); tWho = Wt("c0", "who", 2)
pulse(1.0, tTh, gain=0.16, every=2.0, sub=False)
put(whoosh(0.9), tTh - 0.6, gain=0.5)
drone(tTh - 0.3, c["c0"]["end"] + 1.5, gain=0.18, swell=2.5)
put(rumble(5.0), tL - 0.4, gain=0.35)
pulse(tTh, tWho - 0.3, gain=0.22, every=1.0)
put(boom(3.5), tWho - 0.05, gain=0.55)
# ---- title: the motif, first time ----
motif(c["c0"]["end"] + 0.4, gain=0.34)
put(pad([52, 59, 64, 68], 4.5, 0.5), c["c0"]["end"] + 0.2, gain=0.6)

# ---- part 1: neighbours. marimba ostinato, light ----
s1 = c["c1"]["start"]; e1 = c["c1"]["end"]
ostinato(s1, e1 + 0.5, gain=0.09, sparse=True)
put(pad([52, 59, 64], e1 - s1, 0.35), s1, gain=0.5)
tOne = Wt("c1", "one", 1); put(rumble(4.0), tOne - 0.2, gain=0.35); put(whoosh(0.8), Wt("c1", "playa") - 0.6, gain=0.35)

# ---- part 2: what goes up. pulse, drone, explosions ----
s2 = c["c2"]["start"]; e2 = c["c2"]["end"]
pulse(s2, e2 + 0.5, gain=0.24, every=1.0)
ostinato(s2, Wt("c2", "then"), gain=0.08)
drone(s2, e2 + 1.0, root=E2 - 2, gain=0.15, bright=500)
put(boom(3.0), Wt("c2", "broke") + 0.2, gain=0.45); put(boom(2.5), Wt("c2", "happened") + 0.6, gain=0.35)
put(whoosh(0.9), Wt("c2", "booster") - 0.9, gain=0.5); put(boom(4.0, 30), Wt("c2", "exploded"), gain=0.7)
put(surf(5), Wt("c2", "four"), gain=0.4)

# ---- part 3: the beach. surf, soft marimba; silence for the dead animals; warmth for the hatchlings ----
s3 = c["c3"]["start"]; e3 = c["c3"]["end"]; tDead = Wt("c3", "dead"); tBut = Wt("c3", "but")
put(surf(e3 - s3 + 1.5), s3 - 0.5, gain=0.55)
ostinato(s3, tDead - 0.4, gain=0.08, sparse=True)
put(pad([52, 56, 59, 64], tDead - s3, 0.4), s3, gain=0.4)
put(pad([40, 47, 52], tBut - tDead + 1.0, 0.6), tDead - 0.2, gain=0.6)         # low, hollow
for k, w in enumerate(["not", "not", "not"]): put(tick(0.7), Wt("c3", "not", k + 1), gain=0.18)
put(pad([64, 68, 71, 76], e3 - tBut + 1.5, 0.45), tBut, gain=0.5); motif(Wt("c3", "baby"), gain=0.2, step=0.55)

# ---- part 4: not ours. tense ticks, drone, hits on the two words, a stamp ----
s4 = c["c4"]["start"]; e4 = c["c4"]["end"]
drone(s4, e4 + 1, root=E2 + 1, gain=0.16, bright=450, swell=4)     # F over E: the Phrygian rub
pulse(s4, e4, gain=0.15, every=2.0, sub=False)
put(boom(2.0, 40), Wt("c4", "contamination", 2) - 0.03, gain=0.35); put(boom(2.0, 36), Wt("c4", "trespassing", 2) - 0.03, gain=0.35)
put(whoosh(0.6), Wt("c4", "side") - 0.4, gain=0.3)
put(stamp(), Wt("c4", "public") - 0.15, gain=0.5)

# ---- part 5: the bill. steady pulse + ostinato; low brass at "strange"; hit on Washington ----
s5 = c["c5"]["start"]; e5 = c["c5"]["end"]; tStr = Wt("c5", "strange")
pulse(s5, tStr, gain=0.18, every=1.0); ostinato(s5, tStr, gain=0.075)
put(whoosh(0.8), Wt("c5", "navy") - 0.6, gain=0.35)
drone(tStr - 0.2, e5 + 1.0, root=E2 - 5, gain=0.24, bright=700, swell=2)
put(stamp(), Wt("c5", "not") + 0.1, gain=0.35)
put(boom(3.5, 32), Wt("c5", "washington") - 0.05, gain=0.6)

# ---- part 6: 456. accelerating countdown, brass climbs, whip to the hypothetical, near-silence on the question ----
s6 = c["c6"]["start"]; e6 = c["c6"]["end"]; tAsk = Wt("c6", "ask"); tHow = Wt("c6", "how")
pulse(s6, tAsk - 0.2, gain=0.26, every=1.0, accel=0.6)
ostinato(Wt("c6", "four"), tAsk - 0.2, gain=0.08)
drone(s6, tAsk + 0.3, root=E2, gain=0.2, bright=800, swell=6)
drone(Wt("c6", "think") - 0.3, tAsk + 0.3, root=E2 + 1, gain=0.14, bright=900, swell=2)
put(whoosh(1.0), tAsk - 0.4, gain=0.55)
pulse(tAsk + 0.5, tHow, gain=0.12, every=2.0, sub=False)
put(pad([52, 55, 59], e6 - tAsk + 1, 0.4), tAsk + 0.3, gain=0.45)

# ---- ending: dusk surf, the motif slow, then the full motif over the end card ----
s7 = c["c7"]["start"]; tSp = Wt("c7", "space", 2); tElse = Wt("c7", "else", 2)
put(surf(END - s7 + 0.5), s7 - 0.5, gain=0.5)
put(pad([52, 59, 64, 68], tSp - s7 + 1, 0.4), s7, gain=0.5)
ostinato(s7 + 0.3, tSp, gain=0.06, sparse=True)
drone(tSp - 0.3, END, root=E2, gain=0.16, bright=600, swell=3)
put(pad([52, 59, 64, 68, 71], END - tSp, 0.5), tSp, gain=0.55)
motif(tElse + 1.2, gain=0.36, step=0.5); put(boom(3.5, 30), tElse + 1.6, gain=0.35)

# master: gentle saturation, fade tail
m = np.stack([L, R]); m = np.tanh(m*1.2)/1.2
fade = np.clip((END - np.arange(N)/SR)/2.0, 0, 1); m *= fade
m /= np.max(np.abs(m)) / 0.89
with wave.open("music.wav", "wb") as o:
    o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((m.T*32767).astype("<i2").tobytes())
print("music.wav", N/SR)
