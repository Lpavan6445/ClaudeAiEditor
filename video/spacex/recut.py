"""Re-cut of "Not Ours": real NASA footage as the backbone, the rendered map film only where geography matters.

Each entry: (start, kind, ...). It runs until the next entry's start.
  ('M',)                                  -> take this time range from the rendered graphics master
  ('F', clip, src_in, credit, texts, mv)  -> footage from footage/raw/<clip>.mp4 starting at src_in
texts: list of (style, text, t0, t1) in global seconds. Styles: label, line, big, bigsub, stack.
mv: camera drift: 'in' (slow push), 'out', 'l', 'r', 'u', 'd'.

python3 recut.py check   -> contact sheet of footage shots
python3 recut.py build   -> recut/seg_*.mp4, then the final film
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
MASTER = os.path.join(HERE, 'Not Ours - Mexico vs SpaceX.mp4')   # graphics render (picture + final mix)
END = json.load(open(os.path.join(HERE, 'timeline.json')))['end']
OUTD = os.path.join(HERE, 'recut')
FPS = 30
ILL = ' (illustrative)'
C_ISS = 'Starship Flight 6, seen from the International Space Station, Nov 2024 · NASA'
C_BEACH = 'A beach in Florida, 2021 · NASA' + ILL
C_TURTLE = "Kemp's ridley sea turtles returned to the sea, Florida, 2021 · NASA"
C_HATCH = 'Sea turtle hatchlings, Florida · NASA'
C_BOOST = 'SpaceX Super Heavy booster arrives at Kennedy Space Center, Dec 2026 · NASA'
C_NIGHT = 'SpaceX Falcon 9 launch and landing, Florida, 2024 · NASA' + ILL
C_CARIB = 'The Caribbean, from the International Space Station · NASA'
C_ORBIT = 'The Gulf region, from the International Space Station · NASA'

EDL = [
 (0.00,  'F', 'turtles_release', 105.5, C_BEACH, [], 'in'),
 (4.90,  'F', 'hatchlings', 84.5, 'Sand at a sea turtle nesting beach · NASA', [('big', '\u201cSpaceX\u201d', 6.45, 9.0)], 'in'),
 (9.00,  'F', 'turtles_release', 167.5, C_TURTLE, [], 'r'),
 (13.30, 'F', 'starship6_iss', 66.5, C_ISS, [], 'in'),
 (16.45, 'F', 'starship6_iss', 97.0, C_ISS, [], 'out'),
 (18.15, 'M'),
 (34.55, 'F', 'booster_arrival', 165.5, C_BOOST, [], 'r'),
 (38.20, 'F', 'rs25', 13.5, 'Rocket engine test, NASA Stennis Space Center' + ILL, [], 'in'),
 (40.30, 'M'),
 (49.75, 'F', 'turtles_release', 122.0, C_TURTLE, [('label', "KEMP'S RIDLEY", 51.2, 55.5), ('line', 'The most endangered sea turtle on Earth', 51.2, 55.5)], 'in'),
 (55.60, 'M'),
 (56.65, 'F', 'rocketlab', 13.5, 'Rocket Lab launch, New Zealand, 2023 · NASA' + ILL, [], 'u'),
 (59.40, 'F', 'sls_booster', 1301.0, 'Booster test firing, Utah, 2020 · NASA' + ILL, [], 'in'),
 (63.05, 'M'),
 (69.95, 'F', 'gulf_laura', 298.5, C_CARIB, [('label', 'JANUARY 2025', 70.1, 72.1), ('line', 'Debris reported on Turks and Caicos', 70.1, 72.1)], 'in'),
 (72.20, 'M'),
 (77.70, 'F', 'falcon_land', 300.0, C_NIGHT, [('label', 'NOVEMBER 13, 2026', 77.9, 80.3), ('line', 'A booster explodes over the Gulf', 77.9, 80.3)], 'in'),
 (80.40, 'M'),
 (84.30, 'F', 'turtles_release', 113.5, C_BEACH, [('label', 'NOVEMBER 17, 2026', 84.6, 90.7), ('line', "Mexico's environmental prosecutor, Playa Bagdad", 84.6, 90.7)], 'l'),
 (88.30, 'F', 'turtles_release', 188.0, C_BEACH, [('label', 'NOVEMBER 17, 2026', 84.6, 90.7), ('line', "Mexico's environmental prosecutor, Playa Bagdad", 84.6, 90.7)], 'r'),
 (90.90, 'M'),
 (109.00, 'F', 'gulf_laura', 470.0, C_ORBIT, [('line', 'Dead turtles. Dead dolphins.', 109.3, 111.2)], 'in'),
 (111.30, 'F', 'turtles_release', 178.0, C_BEACH, [('bigsub', 'Nobody has proven what killed them.', 112.5, 118.25),
            ('stack', 'Not the volunteers.\nNot the government.\nNot SpaceX.', 114.65, 118.25)], 'in'),
 (118.30, 'F', 'hatchlings', 124.5, C_HATCH, [], 'in'),
 (122.05, 'F', 'hatchlings', 131.5, C_HATCH, [], 'r'),
 (126.40, 'F', 'falcon_land', 10.0, C_NIGHT, [('label', 'SPACEX SAYS', 128.3, 134.15), ('line', '\u201cNot conclusively shown\u201d the debris is ours', 128.3, 134.15)], 'in'),
 (134.20, 'F', 'booster_arrival', 108.0, C_BOOST, [('label', 'SPACEX SAYS', 134.25, 137.85), ('line', 'No chemical or toxic risk', 134.25, 137.85)], 'r'),
 (137.90, 'F', 'booster_arrival', 180.0, C_BOOST, [('label', 'SPACEX SAYS', 137.95, 142.15), ('line', 'Recovery was slowed by trespassers', 137.95, 142.15)], 'in'),
 (142.20, 'F', 'booster_arrival', 136.0, C_BOOST, [('label', 'SPACEX SAYS', 142.25, 145.4), ('line', 'Ready to help, if Mexico asks', 142.25, 145.4)], 'l'),
 (145.45, 'F', 'turtles_release', 152.0, C_BEACH, [('label', "MEXICO'S PRESIDENT", 147.6, 150.0), ('line', '\u201cThere is contamination.\u201d', 147.6, 150.0)], 'in'),
 (150.05, 'F', 'turtles_release', 140.0, C_TURTLE, [('big', 'CONTAMINATION', 150.3, 153.15)], 'in'),
 (153.20, 'F', 'booster_arrival', 210.0, C_BOOST, [('big', 'TRESPASSING', 153.4, 155.4)], 'in'),
 (155.45, 'F', 'starship6_iss', 120.0, C_ISS, [('line', 'Printed on some pieces: \u201cSpaceX\u201d', 155.6, 158.0), ('label', 'SPACEX SAYS', 158.1, 160.9), ('line', "Not sure they're SpaceX's", 158.1, 160.9)], 'in'),
 (161.00, 'F', 'gulf_laura', 480.0, C_ORBIT, [('label', "MEXICO'S GOVERNMENT DEBRIS STUDY", 161.9, 168.0), ('line', 'Finished July 2025. Still not public.', 161.9, 168.0)], 'in'),
 (168.10, 'M'),
 (176.20, 'F', 'turtles_release', 129.0, C_TURTLE, [('label', 'MEXICO ASKS', 176.4, 181.9), ('line', 'Make SpaceX pay to clear debris from Mexican waters', 176.4, 181.9)], 'in'),
 (181.95, 'F', 'falcon_land', 428.0, C_NIGHT, [('label', 'MEXICO ASKS', 182.0, 186.2), ('line', 'Real-time warnings when a rocket explodes', 182.0, 186.2)], 'in'),
 (186.30, 'F', 'gulf_laura', 492.0, C_ORBIT, [('big', 'Up to 50', 187.6, 192.5), ('bigsub', 'large pieces of debris in the Gulf every year  \u00b7  Mexican Navy', 187.9, 192.5)], 'in'),
 (192.60, 'F', 'booster_arrival', 10.0, 'Kennedy Space Center, Florida · NASA', [('label', 'THE FAA', 192.7, 196.45), ('line', '\u201cEngaged with Mexico through diplomatic channels.\u201d', 192.7, 196.45), ('line', "That's it, so far.", 196.55, 197.9)], 'r'),
 (197.95, 'M'),
 (211.05, 'F', 'rocketlab', 19.0, 'Rocket Lab launch, New Zealand, 2023 · NASA' + ILL, [], 'u'),
 (216.85, 'F', 'falcon_land', 550.0, C_NIGHT, [], 'in'),
 (219.00, 'M'),
 (237.90, 'F', 'starship6_iss', 110.0, C_ISS, [], 'in'),
 (244.10, 'M'),
 (251.90, 'F', 'booster_arrival', 146.0, C_BOOST, [], 'r'),
 (256.20, 'F', 'turtles_release', 147.0, C_TURTLE, [], 'in'),
 (258.80, 'F', 'turtles_release', 160.0, C_TURTLE, [], 'in'),
 (263.50, 'F', 'turtles_release', 97.0, C_BEACH, [], 'l'),
 (269.10, 'F', 'starship6_iss', 130.0, C_ISS, [], 'in'),
 (272.45, 'F', 'turtles_release', 190.0, C_BEACH, [], 'out'),
 (277.50, 'M'),
]

# Transition INTO the segment that starts at this time: (xfade type, seconds). Default: blur whip.
TRANS = {
 4.90: ('pixelize', .35), 9.00: ('hblur', .3), 13.30: ('fadewhite', .45), 16.45: ('zoomin', .35), 18.15: ('zoomin', .4),
 34.55: ('smoothleft', .3), 38.20: ('fadewhite', .3), 40.30: ('zoomin', .35), 49.75: ('circleopen', .5), 55.60: ('smoothright', .3),
 56.65: ('fadewhite', .3), 59.40: ('fadewhite', .35), 63.05: ('zoomin', .35), 69.95: ('pixelize', .3), 72.20: ('zoomin', .3),
 77.70: ('fadewhite', .25), 80.40: ('fadeblack', .4), 84.30: ('smoothleft', .3), 88.30: ('hblur', .3), 90.90: ('circleopen', .45),
 109.00: ('fadeblack', .6), 111.30: ('fade', .6), 118.30: ('fade', .6), 122.05: ('fade', .5), 126.40: ('fadeblack', .4),
 134.20: ('pixelize', .3), 137.90: ('smoothleft', .3), 142.20: ('smoothright', .3), 145.45: ('fadewhite', .3),
 150.05: ('hblur', .25), 153.20: ('hblur', .25), 155.45: ('pixelize', .35), 161.00: ('fade', .5), 168.10: ('zoomin', .4),
 176.20: ('smoothleft', .3), 181.95: ('fadewhite', .3), 186.30: ('zoomin', .3), 192.60: ('smoothright', .35), 197.95: ('zoomin', .35),
 211.05: ('fadewhite', .35), 216.85: ('fadewhite', .3), 219.00: ('zoomin', .4), 237.90: ('pixelize', .3), 244.10: ('zoomin', .35),
 251.90: ('fadeblack', .6), 256.20: ('fade', .6), 258.80: ('fade', .5), 263.50: ('fade', .5), 269.10: ('fadewhite', .4),
 272.45: ('fade', .6), 277.50: ('fadeblack', .6),
}
SHAKE = {'rs25', 'rocketlab', 'sls_booster', 'falcon_land'}

FONT = {k: os.path.join(HERE, 'fonts', v) for k, v in {
    'sans': 'inter-latin-500-normal.ttf', 'sansb': 'inter-latin-700-normal.ttf',
    'serif': 'source-serif-4-latin-600-normal.ttf', 'serifi': 'source-serif-4-latin-400-italic.ttf'}.items()}
STYLE = {  # font, size, color, x, y, shadow
 'label':  ('sansb', 26, '0xff7a33', '120', 'h-262'),
 'line':   ('serifi', 52, 'white', '120', 'h-222'),
 'big':    ('serif', 150, 'white', '(w-text_w)/2', '(h-text_h)/2-30'),
 'bigsub': ('serifi', 46, 'white', '(w-text_w)/2', 'h/2+90'),
 'stack':  ('serifi', 48, '0xf2e6cc', '120', 'h-262'),
}


def tail_of(i):
    return TRANS.get(EDL[i + 1][0], ('hblur', .3))[1] if i + 1 < len(EDL) else 0


def segs():
    out = []
    for i, e in enumerate(EDL):
        t0 = e[0]; t1 = EDL[i + 1][0] if i + 1 < len(EDL) else END
        out.append((i, t0, t1, e))
    return out


def slide(y, a, px=36, f=0.45):
    # eases in from below over f seconds
    return f"{y}+{px}*pow(1-min(1,max(0,(t-{a:.3f})/{f})),3)"


def fade(a, b, f=0.35):
    return f"if(lt(t,{a:.3f}),0,if(lt(t,{a+f:.3f}),(t-{a:.3f})/{f},if(lt(t,{b-f:.3f}),1,if(lt(t,{b:.3f}),({b:.3f}-t)/{f},0))))"


def dtext(txt, font, size, color, x, y, a, b, idx, extra=''):
    tf = os.path.join(OUTD, f'txt_{idx}.txt')
    open(tf, 'w').write(txt)
    y = slide(y, a, 60 if size > 100 else 30) if a > 0 else y
    return (f"drawtext=fontfile='{FONT[font]}':textfile='{tf}':fontsize={size}:fontcolor={color}:x={x}:y='{y}':"
            f"shadowcolor=black@0.55:shadowx=0:shadowy=3:line_spacing=14:alpha='{fade(a, b)}'{extra}")


def footage_cmd(i, t0, t1, e, out):
    _, _, clip, sin, credit, texts, mv = e
    d = t1 - t0
    tail = tail_of(i)
    src = os.path.join(HERE, 'footage', 'raw', clip + '.mp4')
    z = 1.10  # overscan for drift
    W, H = int(1920 * z) // 2 * 2, int(1080 * z) // 2 * 2
    p = f"(t/{d:.3f})"
    x0, y0 = (W - 1920) / 2, (H - 1080) / 2
    if mv == 'in':
        zoom = f"scale=w='trunc(1920*(1.0+0.07*{p})/2)*2':h='trunc(1080*(1.0+0.07*{p})/2)*2':eval=frame,crop=1920:1080"
    elif mv == 'out':
        zoom = f"scale=w='trunc(1920*(1.07-0.07*{p})/2)*2':h='trunc(1080*(1.07-0.07*{p})/2)*2':eval=frame,crop=1920:1080"
    else:
        dx = {'l': f"{W-1920}*(1-{p})", 'r': f"{W-1920}*{p}", 'u': f"{x0}", 'd': f"{x0}"}[mv]
        dy = {'u': f"{H-1080}*(1-{p})", 'd': f"{H-1080}*{p}", 'l': f"{y0}", 'r': f"{y0}"}[mv]
        zoom = f"scale={W}:{H},crop=1920:1080:x='{dx}':y='{dy}'"
    if clip in SHAKE:
        zoom += ",scale=2016:1134,crop=1920:1080:x='48+10*sin(t*31)+6*sin(t*53)':y='27+7*sin(t*37)+4*sin(t*61)'"
    grade = ("eq=contrast=1.05:saturation=0.88:gamma=0.98,"
             "colorbalance=rs=-0.02:bs=0.03:rh=0.03:bh=-0.03,"
             "noise=alls=4:allf=t")
    pre = {'hatchlings': 'crop=600:338:100:56,'}.get(clip, '')
    f = [f"[0:v]{pre}fps={FPS},scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1,{zoom},{grade}[b]",
         "[b][1:v]overlay=0:0:format=auto[s]"]
    chain = []
    for k, (st, txt, a, b) in enumerate(texts):
        font, size, col, x, y = STYLE[st]
        a, b = max(a, t0) - t0, min(b, t1) - t0
        chain.append(dtext(txt, font, size, col, x, y, a, b, f'{i}_{k}'))
        if st == 'label':   # orange accent bar that draws itself
            chain.append(f"drawbox=x=120:y=ih-282:w='min(1,max(0,(t-{a:.3f})/0.4))*90':h=5:color=0xff6a1a@0.95:t=fill:enable='between(t,{a:.3f},{b:.3f})'")
        if st == 'big':     # colour-split glitch hit as the word lands
            chain.append(f"rgbashift=rh=-14:bh=14:gv=4:enable='between(t,{a:.3f},{a+0.18:.3f})'")
    chain.append(dtext(credit, 'sans', 19, 'white@0.78', '60', 'h-58', 0, d + 1, f'{i}_c'))
    f.append('[s]' + ','.join(chain) + ',format=yuv420p[v]')
    open(out + '.fg', 'w').write(';\n'.join(f))
    return ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{sin:.3f}', '-t', f'{d + tail + 0.3:.3f}', '-i', src,
            '-loop', '1', '-i', os.path.join(HERE, 'footage', 'shade.png'),
            '-filter_complex_script', out + '.fg', '-map', '[v]', '-frames:v', str(round(t1 * FPS) - round(t0 * FPS) + round(tail * FPS)),
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-r', str(FPS), '-an', out]


def master_cmd(i, t0, t1, out):
    n = round(t1 * FPS) - round(t0 * FPS) + round(tail_of(i) * FPS)
    return ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{round(t0 * FPS) / FPS:.4f}', '-i', MASTER,
            '-frames:v', str(n), '-vf', 'setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-an', out]


def build():
    os.makedirs(OUTD, exist_ok=True)
    jobs = []
    for i, t0, t1, e in segs():
        out = os.path.join(OUTD, f'seg_{i:03d}.mp4')
        if os.path.exists(out) and '--fresh' not in sys.argv: continue
        jobs.append(master_cmd(i, t0, t1, out) if e[1] == 'M' else footage_cmd(i, t0, t1, e, out))
    def run(c):
        r = subprocess.run(c, capture_output=True, text=True)
        if r.returncode: print('FAIL', c[-1], r.stderr[-800:])
        return r.returncode
    with ThreadPoolExecutor(4) as ex:
        assert sum(ex.map(run, jobs)) == 0
    S = segs(); ins = []; fg = []
    for i, *_ in S: ins += ['-i', f'{OUTD}/seg_{i:03d}.mp4']
    for i, *_ in S: fg.append(f'[{i}:v]settb=AVTB,fps={FPS},setpts=PTS-STARTPTS[s{i}]')
    prev, off = 's0', 0
    for i, t0, t1, e in S[1:]:
        off += (round(t0 * FPS) - round(S[i - 1][1] * FPS)) / FPS
        typ, dur = TRANS.get(t0, ('hblur', .3))
        fg.append(f'[{prev}][s{i}]xfade=transition={typ}:duration={dur}:offset={off:.4f}[x{i}]'); prev = f'x{i}'
    fg.append(f'[{prev}]noise=alls=2:allf=t,format=yuv420p[vout]')
    open(os.path.join(OUTD, 'join.fg'), 'w').write(';\n'.join(fg))
    n = len(S)
    open(os.path.join(OUTD, 'join.fg') + '.all', 'w').write(';\n'.join(fg) + f";\n[{n + 1}:a]volume=0.55[fx];[{n}:a][fx]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[aout]")
    sfx()
    final = os.path.join(HERE, 'Not Ours - Mexico vs SpaceX (recut).mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-i', MASTER, '-i', os.path.join(OUTD, 'sfx.wav'),
                    '-filter_complex_script', os.path.join(OUTD, 'join.fg') + '.all',
                    '-map', '[vout]', '-map', '[aout]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-maxrate', '14M',
                    '-bufsize', '28M', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{END:.3f}', final], check=True)
    print('done', final)


def sfx():
    """Whooshes, impacts and risers on the transitions, synthesized (no samples)."""
    import numpy as np, wave
    sr = 44100; n = int((END + 1) * sr); out = np.zeros((n, 2))
    rng = np.random.default_rng(7)
    def lp(x, fc):
        X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr); X[f > fc] = 0; return np.fft.irfft(X, len(x))
    def bp_sweep(L, f0, f1):
        x = rng.standard_normal(L); seg = 256; y = np.zeros(L)
        for k in range(0, L, seg):
            fc = f0 * (f1 / f0) ** (k / L); y[k:k + seg] = lp(x[max(0, k - 512):k + seg], fc)[-len(y[k:k + seg]):]
        return y
    for t0, (typ, dur) in TRANS.items():
        if typ in ('fade', 'fadeblack'): continue
        L = int(0.55 * sr); s0 = int((t0 - 0.38) * sr)
        env = np.sin(np.linspace(0, np.pi, L)) ** 2.5
        w = bp_sweep(L, 300, 5000 if typ != 'fadewhite' else 9000) * env
        w /= np.abs(w).max() + 1e-9
        pan = np.linspace(-0.6, 0.6, L) * (1 if typ != 'smoothright' else -1)
        g = 0.16 if typ in ('hblur', 'smoothleft', 'smoothright', 'zoomin') else 0.11
        out[s0:s0 + L, 0] += w * g * (1 - pan) / 2 * 2; out[s0:s0 + L, 1] += w * g * (1 + pan) / 2 * 2
        if typ in ('zoomin', 'fadewhite', 'pixelize'):   # low impact on the cut
            Lk = int(0.5 * sr); tt = np.arange(Lk) / sr; s1 = int(t0 * sr)
            k = np.sin(2 * np.pi * (48 + 60 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 7) * 0.22
            out[s1:s1 + Lk] += k[:, None]
    for st, txt, a, b in [t for e in EDL if e[1] == 'F' for t in e[5] if t[0] == 'big']:   # hit when a big word lands
        Lk = int(0.35 * sr); tt = np.arange(Lk) / sr; s1 = int(a * sr)
        out[s1:s1 + Lk] += (np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 9) * 0.25 + lp(rng.standard_normal(Lk), 2500) * np.exp(-tt * 25) * 0.08)[:, None]
    pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
    with wave.open(os.path.join(OUTD, 'sfx.wav'), 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(sr); f.writeframes(pcm.tobytes())


def check():
    d = '/tmp/claude-0/s/968890084363/scratchpad/chk'; os.makedirs(d, exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d, f))
    for i, t0, t1, e in segs():
        if e[1] != 'F': continue
        for j, frac in enumerate((0.05, 0.95)):
            s = e[3] + (t1 - t0) * frac
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{s:.2f}', '-i', os.path.join(HERE, 'footage', 'raw', e[2] + '.mp4'),
                            '-frames:v', '1', '-vf', f"scale=384:216,drawtext=fontfile={FONT['sansb']}:text='{t0:.1f}':fontsize=22:fontcolor=yellow:box=1:boxcolor=black",
                            f'{d}/{i:03d}_{j}.jpg'])
    subprocess.run(f"ffmpeg -loglevel error -y -pattern_type glob -i '{d}/*.jpg' -vf tile=10x10:padding=2 -frames:v 1 {d}/../chk.jpg", shell=True)


if __name__ == '__main__':
    {'check': check, 'build': build}[sys.argv[1]]()
