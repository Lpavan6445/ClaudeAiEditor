"""Score for Short 1: a low drone and a ticking pulse under the voice, hits on the cut words. Writes out/music.wav
(voice included, -14 LUFS), which render.js mux uses as the soundtrack."""
import json, subprocess, re, numpy as np, wave, os
SR = 48000
W = json.loads(re.search(r"const W=(\{.*\});if", open('words.js').read()).group(1))
END = W['end']; VOICE = 'voice_yt.wav' if W.get('cut') == 'yt' else 'voice_ig.wav'; N = int(END * SR); t = np.arange(N) / SR
def wt(w, n=1):
    k = 0
    for x in W['words']['s1']:
        if re.sub('[^a-z]', '', x[0].lower()).startswith(w) and (k := k + 1) == n: return x[1]
rng = np.random.default_rng(7)
L = np.zeros(N)
# drone: E1 + B1, slow swell, darker after "But"
for f, a in [(41.2, 0.10), (61.7, 0.06), (82.4, 0.035)]:
    L += a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.11 * t))
L *= np.clip(t / 1.5, 0, 1)
# pulse: soft wood tick every beat at 100 bpm, from the first "SpaceX", louder in the last third
beat = 60 / 100
def tick(at, g, f=1800, d=0.035):
    i = int(at * SR); n = int(d * SR)
    if i + n >= N: return
    e = np.exp(-np.arange(n) / (n / 6)); L[i:i + n] += g * e * np.sin(2 * np.pi * f * np.arange(n) / SR)
b = wt('job')
while b < END - 0.6:
    tick(b, 0.05 if b < wt('but') else 0.08); b += beat
def boom(at, g=0.5, f0=70):
    i = int(at * SR); n = int(1.4 * SR); n = min(n, N - i); k = np.arange(n) / SR
    L[i:i + n] += g * np.exp(-k * 3.5) * np.sin(2 * np.pi * (f0 * np.exp(-k * 2)) * k)
    nz = rng.standard_normal(n) * np.exp(-k * 18) * 0.25 * g; L[i:i + n] += nz
def whoosh(at, g=0.18, d=0.45):
    i = int((at - d) * SR); n = int(d * SR); x = rng.standard_normal(n); k = np.linspace(0, 1, n)
    x = np.convolve(x, np.ones(30) / 30, 'same'); L[i:i + n] += g * x * k ** 2
for a in [wt('instead') - 0.0, wt('shut'), wt('but') - 0.15]:
    boom(a)
for a in [wt('their') - 0.2, wt('trained') - 0.15, wt('then') - 0.15, wt('full') - 0.12]:
    whoosh(a)
boom(wt('daughter'), 0.3, 90); boom(wt('one'), 0.25, 90); boom(wt('human'), 0.25, 90)
hb = wt('but') + 0.4
while hb < wt('full') - 0.6:
    boom(hb, 0.22, 55); boom(hb + 0.18, 0.15, 55); hb += 0.85
# silence the bed right after the shutdown, then a dip before "Full story"
g = np.ones(N); j0, j1 = int((wt('down') + 0.35) * SR), int((wt('but') - 0.1) * SR); g[j0:j1] = 0.15
i0, i1 = int((wt('full') - 0.5) * SR), int((wt('full') - 0.1) * SR); g[i0:i1] = np.linspace(1, 0.2, i1 - i0); g[i1:] = 0.6
L *= g
os.makedirs('out', exist_ok=True)
x = (np.clip(L, -1, 1) * 32767 * 0.8).astype('<i2')
with wave.open('out/bed.wav', 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
lead = W['chapters'][0]['start']
subprocess.run(f'ffmpeg -loglevel error -y -i out/bed.wav -i {VOICE} -filter_complex "[1:a]aresample={SR},adelay={int(lead*1000)}|{int(lead*1000)},aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=0.12:ratio=3:attack=5:release=120[v];[0:a]aformat=channel_layouts=stereo,volume=0.55[b];[v]asplit[v1][sc];[b][sc]sidechaincompress=threshold=0.02:ratio=6:attack=10:release=250[bd];[v1][bd]amix=inputs=2:normalize=0:duration=first,apad,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100" out/music.wav', shell=True, check=True)
print('music', END)
