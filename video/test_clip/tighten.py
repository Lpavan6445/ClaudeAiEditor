"""Tightens the voiceover for documentary pacing: shortens every silence longer than MAXGAP to MAXGAP,
then speeds speech up by TEMPO (pitch preserved, via ffmpeg atempo). Word timestamps are remapped to match.
Usage: python3 tighten.py in.mp3 words_raw.json out.wav words_out.json"""
import sys, json, wave, subprocess, numpy as np
src, wj, out, wout = sys.argv[1:5]
SR, MAXGAP, TEMPO, THR = 44100, 0.14, 1.07, 0.006
tmp = out + ".tmp.wav"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-ar", str(SR), "-ac", "1", tmp], check=True)
w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768; w.close()
win = int(0.01 * SR)
quiet = np.sqrt(np.convolve(x**2, np.ones(win) / win, "same")) < THR
# find quiet runs
edges = np.diff(np.concatenate([[0], quiet.astype(int), [0]]))
starts, ends = np.where(edges == 1)[0], np.where(edges == -1)[0]
keep = np.ones(len(x), bool); removed = []          # (old_time, seconds removed before it)
for s, e in zip(starts, ends):
    if s == 0: continue                              # keep the natural lead-in
    n = e - s; mx = int(MAXGAP * SR)
    if n > mx:
        cut0 = s + mx // 2; cut1 = e - mx // 2       # keep half the max gap on each side
        keep[cut0:cut1] = False; removed.append((cut1 / SR, (cut1 - cut0) / SR))
y = x[keep]
# 5 ms crossfade-ish smoothing at joins is unnecessary here because cuts land inside silence
def remap(t):
    return (t - sum(d for at, d in removed if at <= t + 1e-9)) / TEMPO
with wave.open(tmp, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", f"atempo={TEMPO}", out], check=True)
words = json.load(open(wj))
json.dump([[wd, round(remap(s), 3)] for wd, s, e in words], open(wout, "w"))
print(f"removed {sum(d for _, d in removed):.2f}s of silence; length {len(x)/SR:.2f}s -> {len(y)/SR/TEMPO:.2f}s")
import os; os.remove(tmp)
