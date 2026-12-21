# AI wedding: 29-second test clip

Everything is drawn and synthesised in code. No AI image generation was used.

**Voiceover:** ElevenLabs, voice "p1", model eleven_v4. There are three takes in `assets/`, and the clip uses take C.

## Rebuild

1. `python3 timeline.py`: turns the voice word timestamps (`words_takeC.json`) into scene cues and a glitch schedule (`timeline.json`).
2. `python3 synth.py`: synthesises the music-box score and sound effects with numpy (`music.wav`).
3. `node render.js silent.mp4`: renders `scene.html` frame by frame in headless Chromium (Canvas2D, CPU only). This takes about 70 s.
4. `./finish.sh [voice.mp3]`: mixes the voice with the score (the score ducks under the voice) and normalises loudness to -14 LUFS. It also adds grain and RGB-split glitches, then writes `AI wedding test clip.mp4`.

## Switching to another take

1. Put that take's word start times in a words JSON file.
2. Point `timeline.py` at it.
3. Rerun the four steps above, passing the take's mp3 to `finish.sh`.
