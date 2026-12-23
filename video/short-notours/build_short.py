"""Vertical Short (1080x1920) cut from "Not Ours: Mexico vs SpaceX" (case-file master).

Picture and narration come from the same master at the same times, so they stay in sync. One new p1 line
(cta.mp3) closes it and sends viewers to the full video. Captions are timed from the real word timestamps.
Run from video/short-notours:  python3 build_short.py
"""
import json, subprocess, os, re

ROOT = "../not-ours-motion"
MASTER = f"{ROOT}/out/not-ours-motion.mp4"
WORDS = json.loads(subprocess.run(["node", "-e", f"process.stdout.write(JSON.stringify(require('{ROOT}/words.js').words))"],
                                  capture_output=True, text=True, check=True).stdout)
ALL = [w for c in sorted(WORDS) for w in WORDS[c]]
CTA_WORDS = [("So", 0.0), ("who", 0.48), ("should", 0.76), ("pay?", 0.96), ("The", 1.84), ("full", 2.04), ("story", 2.24),
             ("is", 2.72), ("on", 2.88), ("the", 3.04), ("channel.", 3.32)]
CTA_LEN, TAIL = 3.71, 0.9
END_PIC = 277.5          # the master's "NOT OURS." end card sits under the closing line

# (start, end) in master time; each starts on a word and ends in the pause after a sentence
CLIPS = [
    (1.05, 16.58),    # On a beach in Mexico ... the biggest rocket ever built.
    (59.50, 63.20),   # Starship is a test programme, and tests fail.
    (77.90, 84.40),   # Then on November 13th, 2026, a booster exploded over the Gulf after it aborted its return.
    (107.10, 118.38), # Volunteers, with bags. ... dead turtles and dolphins. Here's the honest part ... Not SpaceX.
    (155.50, 161.06), # Some of the pieces have SpaceX printed on them. SpaceX says it isn't sure they're SpaceX's.
    (145.48, 150.12), # Mexico's president put it differently. There is contamination, she said.
    (199.52, 206.95), # Under the space treaties ... the country that launched it is responsible. Not the company.
    (207.02, 210.95), # So Mexico's real opponent isn't SpaceX. It's Washington.
]
XF = 0.04  # audio fades at each join


def sh(cmd):
    subprocess.run(cmd, shell=True, check=True)


# ---- the timeline ----------------------------------------------------------------------------------------
T, words, segs = 0.0, [], []
for a, b in CLIPS:
    for w, s, e in ALL:
        if a - 0.02 <= s < b:
            words.append((w, T + s - a))
    segs.append((a, b, T))
    T += b - a
t_cta = T
words += [(w, t_cta + s) for w, s in CTA_WORDS]
TOTAL = t_cta + CTA_LEN + TAIL
print(f"short {TOTAL:.2f}s, closing line at {t_cta:.2f}s, {len(words)} words")

# ---- picture + sound from the master, clip by clip ---------------------------------------------------------
os.makedirs("tmp", exist_ok=True)
with open("tmp/list.txt", "w") as f:
    for i, (a, b) in enumerate(CLIPS):
        d = b - a
        sh(f'ffmpeg -loglevel error -y -ss {a} -i "{MASTER}" -t {d:.3f} -af "afade=t=in:d={XF},afade=t=out:st={d - XF:.3f}:d={XF}" '
           f'-c:v libx264 -crf 12 -preset fast -r 30 -c:a pcm_s16le -ar 48000 -ac 2 tmp/c{i:02d}.mov')
        f.write(f"file 'c{i:02d}.mov'\n")
    # closing: the end card, with the master's music tail under the new line
    d = CTA_LEN + TAIL
    sh(f'ffmpeg -loglevel error -y -ss {END_PIC} -i "{MASTER}" -i cta.mp3 -t {d:.3f} -filter_complex '
       f'"[0:a]volume=0.7[m];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.9,apad[v];[m][v]amix=inputs=2:duration=first:normalize=0,afade=t=in:d={XF}[a]" '
       f'-map 0:v -map "[a]" -c:v libx264 -crf 12 -preset fast -r 30 -c:a pcm_s16le -ar 48000 -ac 2 tmp/c{len(CLIPS):02d}.mov')
    f.write(f"file 'c{len(CLIPS):02d}.mov'\n")
sh("ffmpeg -loglevel error -y -f concat -safe 0 -i tmp/list.txt -c copy tmp/cut.mov")

# ---- titles and word-timed captions (ASS) ---------------------------------------------------------------------
def ts(t):
    t = max(0, t); return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"

PAPER, YEL, RED, INK = "&H00D8E7EE", "&H0000D2FF", "&H000006E1", "&H000E1114"   # ASS colours are &HBBGGRR
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       f"Style: Cap,Inter ExtraBold,78,{PAPER},{PAPER},{INK},&H96000000,0,0,0,0,100,100,0,0,1,6,0,5,50,50,0,1",
       f"Style: Head,Inter Black,104,{PAPER},{PAPER},{INK},&H00000000,0,0,0,0,100,100,-2,0,1,0,0,5,40,40,0,1",
       f"Style: Tag,Inter ExtraBold,46,&H00FFFFFF,&H00FFFFFF,{RED},{RED},0,0,0,0,100,100,1,0,3,14,0,5,40,40,0,1",
       f"Style: Kick,JetBrains Mono,32,{PAPER},{PAPER},{INK},&H00000000,1,0,0,0,100,100,4,0,1,0,0,5,40,40,0,1",
       f"Style: Btn,Inter ExtraBold,52,{INK},{INK},{YEL},{YEL},0,0,0,0,100,100,1,0,3,22,0,5,40,40,0,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
def ev(s, e, style, text, pos, layer=0):
    ass.append(f"Dialogue: {layer},{ts(s)},{ts(e)},{style},,0,0,0,,{{\\pos({pos[0]},{pos[1]})}}{text}")

# the question stays on top the whole time; it becomes the call to action at the end
ev(0, t_cta, "Tag", "MEXICO vs SPACEX", (540, 250))
ev(0, t_cta, "Head", "WHO CLEANS", (540, 370))
ev(0, t_cta, "Head", f"{{\\c{YEL}}}THIS UP?", (540, 480))
ev(t_cta, TOTAL, "Tag", "{\\fad(150,0)}FULL STORY", (540, 250))
ev(t_cta, TOTAL, "Head", "{\\fad(150,0)}WHO SHOULD", (540, 370))
ev(t_cta, TOTAL, "Head", f"{{\\fad(150,0)\\c{YEL}}}PAY?", (540, 480))
ev(t_cta + 1.8, TOTAL, "Btn", "{\\fad(150,0)}▶  FULL VIDEO ON THE CHANNEL", (540, 1540), 2)
ev(0, t_cta, "Kick", "NASA IMAGERY · ILLUSTRATIVE WHERE NOTED", (540, 1830))

# captions: chunks of up to 3 words, the spoken word in hazard yellow
chunks, cur = [], []
for w, t in words:
    cur.append((w, t))
    if len(cur) >= 3 or w[-1] in ".,?!":
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
for ci, ch in enumerate(chunks):
    nxt = chunks[ci + 1][0][1] if ci + 1 < len(chunks) else TOTAL
    for wi, (w, t) in enumerate(ch):
        e = ch[wi + 1][1] if wi + 1 < len(ch) else min(nxt, t + 1.4)
        if t_cta - 0.05 < t and False: continue
        line = " ".join((f"{{\\c{YEL}}}{x.upper()}{{\\c{PAPER}}}" if k == wi else x.upper()) for k, (x, _) in enumerate(ch))
        ev(t, e, "Cap", line, (540, 1330))
open("tmp/caps.ass", "w").write("\n".join(ass) + "\n")

# ---- compose 1080x1920: blurred backdrop, the full 16:9 frame in the middle, hazard stripes on its edges --------
FONTS = f"{ROOT}/engine/fonts"
vf = ("[0:v]split[a][b];"
      "[a]scale=-2:1920,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.22:saturation=0.8[bg];"
      "[b]scale=1080:608[fg];"
      "color=c=black:s=1080x18:d=1,geq=r='if(lt(mod(X+Y*2\\,48)\\,24)\\,255\\,17)':g='if(lt(mod(X+Y*2\\,48)\\,24)\\,210\\,17)':b='if(lt(mod(X+Y*2\\,48)\\,24)\\,0\\,17)',loop=-1:size=1,setpts=N/30/TB[st];"
      "[st]split[s1][s2];"
      "[bg][fg]overlay=0:620[x];[x][s1]overlay=0:602:shortest=1[y];[y][s2]overlay=0:1228:shortest=1,"
      f"ass=tmp/caps.ass:fontsdir={FONTS},format=yuv420p[v];"
      "[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[au]")
sh(f'ffmpeg -loglevel error -y -i tmp/cut.mov -filter_complex "{vf}" -map "[v]" -map "[au]" '
   f'-c:v libx264 -preset slow -crf 18 -maxrate 14M -bufsize 28M -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t {TOTAL:.3f} '
   f'"Not Ours - Mexico vs SpaceX (Short).mp4"')
print("done")
