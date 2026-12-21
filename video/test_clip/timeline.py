"""Builds timeline.json: scene cues (from the voiceover's word timestamps) and the glitch schedule.
Both the visual renderer and the sound synth read it, so picture and sound stay in sync."""
import json, random
LEAD, TAIL = 1.0, 2.6
words = dict((w, t + LEAD) for w, t in json.load(open("words_takeC.json")))
VOICE_END = 25.39 + LEAD
cues = {
    "build": words["built"], "tiny": words["little"], "glow": words["glowing"],
    "wedding": words["wedding"], "dozens": words["Dozens"], "arch": words["arch"],
    "light": words["light"], "chills": words["chills"], "invited": words["invited"],
    "human": words["human"], "later": words["Two"], "openai": words["OpenAI"],
    "shut": words["shut"], "down": words["down"], "end": VOICE_END + TAIL,
}
rng = random.Random(7)
glitches = []
# sparse glitches as the tone turns, then a dense burst on "shut it all down"
t = cues["later"] - 0.25
while t < cues["shut"]:
    glitches.append([round(t, 3), round(rng.uniform(0.05, 0.14), 3), round(rng.uniform(0.3, 0.7), 2)])
    t += rng.uniform(0.35, 0.8)
t = cues["shut"]
while t < cues["down"] + 0.55:
    glitches.append([round(t, 3), round(rng.uniform(0.04, 0.1), 3), round(rng.uniform(0.6, 1.0), 2)])
    t += rng.uniform(0.07, 0.18)
json.dump({"fps": 30, "width": 1920, "height": 1080, "lead": LEAD, "cues": cues, "glitches": glitches},
          open("timeline.json", "w"), indent=1)
print(cues, len(glitches))
