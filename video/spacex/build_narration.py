"""Builds narration.wav and timeline.json for the Mexico vs SpaceX video.
Each chapter: decode, shorten silences longer than MAXGAP, remap every word time from words.json
(ElevenLabs word timestamps) onto the global timeline.
Usage: python3 build_narration.py"""
import json, subprocess, wave, numpy as np

SR, MAXGAP, THR = 44100, 0.32, 0.006
LEAD = 1.0
GAP_AFTER = {"c0": 3.4, "c1": 0.9, "c2": 0.9, "c3": 0.9, "c4": 0.9, "c5": 1.0, "c6": 1.2}   # c0: main title beat
TAIL = 6.5

chapters = json.load(open("chapters.json"))
words_raw = json.load(open("words.json"))


def load(path):
    tmp = "/tmp/_narr_sx.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-ar", str(SR), "-ac", "1", tmp], check=True)
    w = wave.open(tmp)
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
    w.close()
    return x


def tighten(x):
    win = int(0.01 * SR)
    quiet = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, "same")) < THR
    edges = np.diff(np.concatenate([[0], quiet.astype(int), [0]]))
    starts, ends = np.where(edges == 1)[0], np.where(edges == -1)[0]
    keep = np.ones(len(x), bool)
    removed = []
    mx = int(MAXGAP * SR)
    for s, e in zip(starts, ends):
        if e - s > mx:
            c0 = s + mx // 2 if s > 0 else max(0, e - int(0.08 * SR))
            c1 = e - mx // 2 if e < len(x) else e
            if c1 > c0:
                keep[c0:c1] = False
                removed.append((c0 / SR, c1 / SR))
    y = x[keep]
    def remap(t):
        d = 0.0
        for a, b in removed:
            if t >= b: d += b - a
            elif t > a: d += t - a
        return t - d
    return y, remap, sum(b - a for a, b in removed)


out = [np.zeros(int(LEAD * SR))]
t = LEAD
spans, words = [], {}
for i, ch in enumerate(chapters):
    cid = ch["id"]
    x = load(f"assets/{cid}.mp3")
    y, remap, cut = tighten(x)
    f = int(0.006 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    dur = len(y) / SR
    spans.append({"id": cid, "n": i, "title": ch["title"], "start": round(t, 3), "end": round(t + dur, 3)})
    words[cid] = [[w, round(t + min(remap(a), dur), 3), round(t + min(remap(b), dur), 3)] for w, a, b in words_raw[cid]]
    print(f"{cid}: {len(x)/SR:.2f}s -> {dur:.2f}s (cut {cut:.2f}s), starts {t:.2f}")
    out.append(y)
    t += dur
    g = GAP_AFTER.get(cid, 0)
    out.append(np.zeros(int(g * SR)))
    t += g
out.append(np.zeros(int(TAIL * SR)))
t += TAIL
y = np.concatenate(out)
with wave.open("narration.wav", "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())

json.dump({"fps": 30, "width": 1920, "height": 1080, "end": round(t, 3), "chapters": spans, "words": words},
          open("timeline.json", "w"), indent=0)
print(f"total {t:.2f}s = {t/60:.2f} min")
