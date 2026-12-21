"""Builds timeline.json: scene cues (from the voiceover's word timestamps) and the glitch schedule.
Both the visual renderer and the sound synth read it, so picture and sound stay in sync.
Usage: python3 timeline.py [words.json] [voice_seconds]"""
import json, random, re, sys
wfile = sys.argv[1] if len(sys.argv) > 1 else "words_v3.json"
voice_len = float(sys.argv[2]) if len(sys.argv) > 2 else 20.08
LEAD, TAIL = 0.6, 2.6
words = {}
for w, t in json.load(open(wfile)):
    words.setdefault(re.sub(r"[^\w]", "", w), t + LEAD)     # first occurrence wins
cue_words = {"intro": "The", "werent": "werent", "build": "built", "glow": "village", "tiny": "visit", "wedding": "wedding",
             "dozens": "dozens", "arch": "arch", "light": "Then", "chills": "Then",
             "invited": "invited", "human": "employee", "later": "Two", "openai": "started",
             "shut": "switched", "down": "off"}
cues = {k: round(words[v], 3) for k, v in cue_words.items()}
cues["end"] = round(voice_len + LEAD + TAIL, 3)
rng = random.Random(7)
glitches = []
t = cues["later"] - 0.25                       # sparse glitches as the tone turns...
while t < cues["shut"]:
    glitches.append([round(t, 3), round(rng.uniform(0.05, 0.14), 3), round(rng.uniform(0.3, 0.7), 2)])
    t += rng.uniform(0.3, 0.6)
t = cues["shut"]                               # ...then a dense burst on "shut everything down"
while t < cues["down"] + 0.55:
    glitches.append([round(t, 3), round(rng.uniform(0.04, 0.1), 3), round(rng.uniform(0.6, 1.0), 2)])
    t += rng.uniform(0.07, 0.18)
json.dump({"fps": 30, "width": 1920, "height": 1080, "lead": LEAD, "cues": cues, "glitches": glitches},
          open("timeline.json", "w"), indent=1)
print(cues, len(glitches))
