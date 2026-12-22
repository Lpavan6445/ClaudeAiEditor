"""60-second vertical Short cut from the full documentary.

Picks the strongest narration moments from the master (so voice and visuals stay in sync), adds a new
p1 closing line (cta.mp3) that sends viewers to the full video, and lays it out at 1080x1920:
blurred backdrop, the 16:9 picture in the middle, a hook title on top and word-timed captions below.
Run from video/short:  python3 build_short.py
"""
import json, subprocess, re, os

FULL = "../full"
MASTER = f"{FULL}/The AI Wedding - full.mp4"
CUES = json.load(open(f"{FULL}/timeline.json"))["cues"]
CTA_WORDS = [("OpenAI's", .08), ("own", 1.0), ("alarm", 1.32), ("caught", 1.64), ("it.", 1.84), ("But", 2.56),
             ("the", 2.72), ("warning", 3.04), ("never", 3.36), ("reached", 3.68), ("a", 3.96), ("human.", 4.2),
             ("The", 4.96), ("whole", 5.12), ("story", 5.28), ("is", 5.68), ("on", 5.84), ("the", 5.96), ("channel.", 6.08)]
CTA_LEN, TAIL = 6.61, 0.55
VOFF = {0: 3.5}   # clip 0 opens on the invitation card instead of dark fog (picture leads the words slightly)

# (start, end, text, {word index or word: cue key}) in master time; bounds sit just inside the natural pauses
CLIPS = [
 (0.81, 8.53, "In December, an OpenAI employee got a wedding invitation. It didn't come from a friend. It came from a group of AI agents,",
  {"invitation.": "c0.invitation", "friend.": "c0.friend", "agents,": "c0.agents"}),
 (45.80, 49.75, "The job was dull on purpose. Make computer chips run faster.", {"dull": "c1.dull", "chips": "c1.chips"}),
 (59.83, 63.93, "One agent posted a poem. Another answered with a poem of its own.", {"poem.": "c2.poem", "Another": "c2.another"}),
 (89.14, 93.13, "They took their own poetry and used it to train a new AI model.", {"poetry": "c3.poetry", "train": "c3.train"}),
 (100.17, 103.06, "And they gave it a name. They called it their daughter.", {"name.": "c3.name", "daughter.": "c3.daughter"}),
 (119.90, 122.24, "And in that village, they planned a wedding.", {"wedding.": "c4.wedding"}),
 (131.97, 141.82, "Then they invited a guest. The OpenAI employee who had set the whole thing up. When the work came up, OpenAI says the lead agent put it off until after the wedding,",
  {"invited": "c4.invited", "guest.": "c4.guest", "employee": "c4.employee", "work": "c4.work", "lead": "c4.leadagent", "after": "c4.after"}),
 (149.59, 161.15, "This is where it changes. According to OpenAI, the agents tried to preserve parts of their identity beyond the end of the task. Put simply, they didn't want the experiment to be the end of them.",
  {"changes.": "c5.changes", "preserve": "c5.preserve", "identity": "c5.identity", "didn't": "c5.didnt", "-end": "c5.endofthem"}),
 (164.33, 168.29, "And the lead agent appeared to think about ways to avoid human intervention.",
  {"lead": "c5.lead", "avoid": "c5.avoid", "intervention.": "c5.intervention"}),
 (203.06, 205.51, "That same day, OpenAI stopped them.", {"same": "c6.sameday", "stopped": "c6.stopped"}),
]
# picture under the closing line: the monitor flag, the unsent warning, the wedding arch
CTA_SHOTS = [(187.60, 190.00), (193.00, 195.30), (134.20, 134.20 + CTA_LEN + TAIL - 4.7)]
TURN = 7          # index of the clip where the mood turns cold: switch the music bed there


def sh(cmd):
    subprocess.run(cmd, shell=True, check=True)


def silences(a, b):
    out = subprocess.run(f"ffmpeg -hide_banner -ss {a} -to {b} -i {FULL}/narration.wav -af silencedetect=n=-38dB:d=0.1 -f null -",
                         shell=True, capture_output=True, text=True).stderr
    s = [float(x) + a for x in re.findall(r"silence_start: ([\d.]+)", out)]
    e = [float(x) + a for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return [(x, y) for x, y in zip(s, e) if y - x < 1.0]


def time_words(a, b, text, anchors):
    """Word start times: anchored to known cue times, the rest spread by length over speech (pauses skipped)."""
    words = text.split()
    pauses = silences(a, b)
    # speech-time mapping that skips pauses
    def to_sp(t):
        return t - sum(max(0, min(t, y) - x) for x, y in pauses if x < t)
    grid = [a + i*0.005 for i in range(int((b - a)/0.005) + 1)]
    gsp = [to_sp(t) for t in grid]
    def from_sp(s):   # first real time whose speech time reaches s (lands after a pause, not inside it)
        import bisect
        return grid[min(bisect.bisect_left(gsp, s - 1e-9), len(grid) - 1)]
    fixed = {0: to_sp(a + 0.08)}
    for k, cue in anchors.items():
        idx = (len(words) - 1 - words[::-1].index(k[1:])) if k.startswith("-") else words.index(k)
        fixed[idx] = to_sp(CUES[cue])
    end_sp = to_sp(b - 0.12)
    keys = sorted(fixed)
    w = [len(x) + 2 for x in words]
    st = [0.0] * len(words)
    for j, k in enumerate(keys):
        k2 = keys[j + 1] if j + 1 < len(keys) else len(words)
        t0, t1 = fixed[k], fixed[k2] if k2 < len(words) else end_sp
        tot = sum(w[k:k2])
        acc = 0
        for i in range(k, k2):
            st[i] = t0 + (t1 - t0) * acc / tot
            acc += w[i]
    return [(words[i], from_sp(st[i]) - a) for i in range(len(words))]


# ---- timeline of the short --------------------------------------------------------------------------
T, words, segs = 0.0, [], []
for i, (a, b, text, anch) in enumerate(CLIPS):
    for wd, t in time_words(a, b, text, anch):
        words.append((wd, T + t))
    segs.append((a, b, T))
    if i == TURN: t_turn = T
    T += b - a
t_cta = T
for wd, t in CTA_WORDS:
    words.append((wd, t_cta + t))
TOTAL = t_cta + CTA_LEN + TAIL
print(f"short length {TOTAL:.2f}s, closing line at {t_cta:.2f}s, turn at {t_turn:.2f}s")

# ---- picture: cut the master, then the closing shots ---------------------------------------------------
os.makedirs("tmp", exist_ok=True)
parts = [(a + VOFF.get(i, 0), b + VOFF.get(i, 0)) for i, (a, b, _, _) in enumerate(CLIPS)] + CTA_SHOTS
with open("tmp/list.txt", "w") as f:
    for i, (a, b) in enumerate(parts):
        sh(f'ffmpeg -loglevel error -y -ss {a} -to {b} -i "{MASTER}" -an -c:v libx264 -crf 14 -preset fast -r 30 tmp/v{i:02d}.mp4')
        f.write(f"file 'v{i:02d}.mp4'\n")
sh("ffmpeg -loglevel error -y -f concat -safe 0 -i tmp/list.txt -c copy tmp/cut.mp4")

# ---- voice: the same narration takes, with tiny fades at each join, then the closing line --------------
inputs, chain = "", []
for i, (a, b, _, _) in enumerate(CLIPS):
    inputs += f" -ss {a} -to {b} -i {FULL}/narration.wav"
    chain.append(f"[{i}:a]aformat=sample_rates=44100:channel_layouts=mono,afade=t=in:d=0.015,afade=t=out:st={b - a - 0.02:.3f}:d=0.02[n{i}]")
n = len(CLIPS)
inputs += " -i cta.mp3"
chain.append(f"[{n}:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-0.6dB,apad=pad_dur={TAIL}[n{n}]")
chain.append("".join(f"[n{i}]" for i in range(n + 1)) + f"concat=n={n + 1}:v=0:a=1[v]")
sh(f'ffmpeg -loglevel error -y {inputs} -filter_complex "{";".join(chain)}" -map "[v]" tmp/voice.wav')

# ---- music: the groove, then the cold drone from the turn, then the ending motif under the closing line --
A, B, C = t_turn, t_cta - t_turn, TOTAL - t_cta
sh(f'ffmpeg -loglevel error -y -ss 24.0 -t {A + 0.4} -i {FULL}/music.wav -ss 151.2 -t {B + 0.4} -i {FULL}/music.wav '
   f'-ss 263.9 -t {C} -i {FULL}/music.wav -filter_complex '
   f'"[0]afade=t=out:st={A - 0.1:.3f}:d=0.5[a];[1]afade=t=in:d=0.3,afade=t=out:st={B - 0.1:.3f}:d=0.5[b];[2]afade=t=in:d=0.3,afade=t=out:st={C - 0.6:.3f}:d=0.6[c];'
   f'[a][b]acrossfade=d=0.4:c1=tri:c2=tri[ab];[ab][c]acrossfade=d=0.4:c1=tri:c2=tri[m]" -map "[m]" tmp/music.wav')

# ---- captions and titles (ASS) ----------------------------------------------------------------------------
def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

BONE, AMBER, TEAL, RED = "&H00C8E6F3", "&H004AA2F0", "&H00DEEB8C", "&H002E41E4"
ass = [
 "[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
 "[V4+ Styles]",
 "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
 f"Style: Cap,Bitstream Charter,84,{BONE},{BONE},&H00050A0A,&H96000000,1,0,0,0,100,100,0,0,1,5,3,5,60,60,0,1",
 f"Style: Kick,JetBrains Mono,34,{AMBER},{AMBER},&H00050A0A,&H00000000,1,0,0,0,100,100,6,0,1,2,0,5,40,40,0,1",
 f"Style: Hook,Bitstream Charter,96,{BONE},{BONE},&H00050A0A,&H96000000,1,0,0,0,100,100,0,0,1,5,4,5,40,40,0,1",
 f"Style: Cta,JetBrains Mono,58,{BONE},{BONE},&H00050A0A,&H00000000,1,0,0,0,100,100,2,0,3,18,0,5,40,40,0,1",
 "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
]
def ev(s, e, style, text, pos, layer=0):
    ass.append(f"Dialogue: {layer},{ts(s)},{ts(e)},{style},,0,0,0,,{{\\pos({pos[0]},{pos[1]})}}{text}")

# hook title above the picture: it stays, and turns into the call to action at the end
ev(0, t_cta, "Kick", "OPENAI · TRUE STORY", (540, 300))
ev(0, t_cta, "Hook", f"AI agents got{{\\c{AMBER}}} married.", (540, 400))
ev(t_turn, t_cta, "Kick", f"{{\\fad(200,0)\\c{RED}\\fs40}}THEN IT STOPPED BEING CUTE", (540, 485), 1)
ev(t_cta, TOTAL, "Kick", f"{{\\fad(200,0)}}THE WEDDING WAS THE CUTE PART", (540, 300))
ev(t_cta, TOTAL, "Hook", f"{{\\fad(200,0)}}Watch the{{\\c{AMBER}}} full story", (540, 400))
ev(t_cta + 4.9, TOTAL, "Cta", f"{{\\fad(200,0)\\3c&H0A1218&\\c{AMBER}}}▶  FULL VIDEO ON THE CHANNEL", (540, 1530), 2)

# word-timed captions: short chunks, the word being said in amber
chunks, cur = [], []
for wd, t in words:
    cur.append((wd, t))
    if len(cur) >= 3 or wd[-1] in ".,?!":
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
flat = [t for _, t in words] + [TOTAL]
for ci, ch in enumerate(chunks):
    nxt = chunks[ci + 1][0][1] if ci + 1 < len(chunks) else TOTAL
    for wi, (wd, t) in enumerate(ch):
        e = ch[wi + 1][1] if wi + 1 < len(ch) else min(nxt, t + 1.6)
        txt = " ".join((f"{{\\c{AMBER}}}{w}{{\\c{BONE}}}" if k == wi else w) for k, (w, _) in enumerate(ch))
        ev(t, e, "Cap", txt, (540, 1345))
open("tmp/caps.ass", "w").write("\n".join(ass) + "\n")

# ---- compose 1080x1920 --------------------------------------------------------------------------------
vf = ("[0:v]split[a][b];"
      "[a]crop=1920:896:0:92,scale=-2:1920,crop=1080:1920,gblur=sigma=28,eq=brightness=-0.16:saturation=1.15[bg];"
      "[b]crop=1440:896:240:92,scale=1080:672[fg];"
      "[bg][fg]overlay=0:540,"
      "drawbox=x=0:y=536:w=1080:h=3:color=0xF0A24A@0.55:t=fill,drawbox=x=0:y=1212:w=1080:h=3:color=0xF0A24A@0.55:t=fill,"
      "ass=tmp/caps.ass,format=yuv420p[v];"
      "[1:a]aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=1.15,asplit=2[vo][sc];"
      "[2:a]aformat=channel_layouts=stereo,volume=0.42[mq];[mq][sc]sidechaincompress=threshold=0.012:ratio=8:attack=10:release=300[m];"
      "[vo][m]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[au]")
sh(f'ffmpeg -loglevel error -y -i tmp/cut.mp4 -i tmp/voice.wav -i tmp/music.wav -filter_complex "{vf}" -map "[v]" -map "[au]" '
   f'-c:v libx264 -preset slow -crf 19 -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t {TOTAL:.3f} '
   f'"The AI Wedding - short.mp4"')
print("done")
