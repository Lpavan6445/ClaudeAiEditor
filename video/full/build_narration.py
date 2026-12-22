"""Builds the full narration and the global timeline.
For each chapter: decode, shorten silences longer than MAXGAP (keeps natural speed), remap its cue times.
Chapters are joined with gaps that leave room for the chapter title cards.
Writes narration.wav (44.1k mono) and timeline.json (chapter spans, global cues, glitch schedule).
Usage: python3 build_narration.py"""
import json, random, subprocess, wave, numpy as np

SR, MAXGAP, THR = 44100, 0.30, 0.006
LEAD = 0.8                      # silence before the first word
GAP_AFTER = {"c0": 2.6,         # short main-title beat after the cold open
             "c1": 0.6, "c2": 0.6, "c3": 0.6, "c4": 0.9, "c5": 0.8, "c6": 1.0}   # a breath between chapters, no title cards
TITLE_GAP = 0.0                 # chapters flow straight on (titles are corner labels now)
TAIL = 7.0                      # ending: lone orb, black, sonic logo

chapters = json.load(open("chapters.json"))
cues_raw = json.load(open("cues_raw.json"))


def load(path):
    tmp = "/tmp/_narr.wav"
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
            c0 = s + mx // 2 if s > 0 else max(0, e - int(0.08 * SR))   # trim the lead-in to 80 ms
            c1 = e - mx // 2 if e < len(x) else e
            if c1 > c0:
                keep[c0:c1] = False
                removed.append((c1 / SR, (c1 - c0) / SR))
    y = x[keep]
    remap = lambda t: t - sum(d for at, d in removed if at <= t + 1e-9)
    return y, remap, sum(d for _, d in removed)


out = [np.zeros(int(LEAD * SR))]
t = LEAD
spans, cues = [], {}
for i, ch in enumerate(chapters):
    cid = ch["id"]
    if ch["title"] and i > 0:
        out.append(np.zeros(int(TITLE_GAP * SR)))
        t += TITLE_GAP
    x = load(f"assets/{cid}.mp3")
    y, remap, cut = tighten(x)
    # gentle 6 ms fades on each chapter edge
    f = int(0.006 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    dur = len(y) / SR
    spans.append({"id": cid, "title": ch["title"], "start": round(t, 3), "end": round(t + dur, 3),
                  "title_at": round(t - TITLE_GAP + 0.25, 3) if ch["title"] and i > 0 else None})
    for k, v in cues_raw[cid].items():
        cues[f"{cid}.{k}"] = round(t + min(remap(v), dur), 3)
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

# glitches: sparse through chapter 5's turn, dense on the shutdown in chapter 6
rng = random.Random(7)
gl = []
def sparse(a, b, gap=(0.6, 1.4), strength=(0.25, 0.55)):
    tt = a
    while tt < b:
        gl.append([round(tt, 3), round(rng.uniform(0.05, 0.12), 3), round(rng.uniform(*strength), 2)])
        tt += rng.uniform(*gap)
def dense(a, b):
    tt = a
    while tt < b:
        gl.append([round(tt, 3), round(rng.uniform(0.04, 0.1), 3), round(rng.uniform(0.6, 1.0), 2)])
        tt += rng.uniform(0.07, 0.18)
gl.append([cues["c0.shut"], 0.12, 0.9])
gl.append([cues["c0.down"] - 0.1, 0.1, 0.7])
sparse(cues["c5.changes"] - 0.2, cues["c5.changes"] + 1.2, (0.25, 0.5), (0.4, 0.7))
sparse(cues["c5.encoded"], cues["c5.intervention"] + 0.8)
sparse(cues["c5.bypassed"] - 0.1, cues["c5.bypassed"] + 1.0, (0.2, 0.4), (0.5, 0.8))
dense(cues["c6.stopped"] - 0.05, cues["c6.stopped"] + 0.6)
dense(cues["c6.shut"] - 0.05, cues["c6.shut"] + 1.1)
sparse(cues["c7.monitor"], cues["c7.quiet"], (0.4, 0.8), (0.2, 0.4))
gl.sort()

json.dump({"fps": 30, "width": 1920, "height": 1080, "end": round(t, 3), "chapters": spans,
           "cues": cues, "glitches": gl}, open("timeline.json", "w"), indent=1)
print(f"total {t:.2f}s = {t/60:.2f} min, {len(gl)} glitches")
