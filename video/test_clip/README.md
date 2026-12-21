# AI wedding: 29-second test clip

Everything is drawn and synthesised in code. No AI image generation was used.

**Voiceover:** ElevenLabs, voice "p1", model eleven_v4, in a plain documentary script.
`tighten.py` cuts pauses over 0.24 s and keeps the natural speaking speed. It also remaps the word timestamps to match.

**Versions:**
- v1: the conversational read.
- v2: the first documentary cut.
- v3: plain-English documentary script, signature look and sound.
- v4 (current): natural speaking speed, visuals and music beats locked to key words, music sitting well under the voice.

**Signature look:** a petrol-teal night with warm amber light and olive ground. Text is bone white and alerts use a single signal red. The "daughter" orb is teal. There is no neon purple.

**Signature sound:** see the docstring in `synth.py`. It has a 7/8 groove, a synthetic thumb piano in D Lydian, a D-A-G# sonic logo, bowed glass, and tape wow and flutter.

## Rebuild

1. `python3 tighten.py assets/v3_take_C.mp3 words_v3_raw.json assets/voice_v3_tight.wav words_v3.json`, then `python3 timeline.py words_v3.json <voice seconds>`: turns the voice word timestamps into scene cues and a glitch schedule (`timeline.json`).
2. `python3 synth.py`: synthesises the music-box score and sound effects with numpy (`music.wav`).
3. `node render.js silent.mp4`: renders `scene.html` frame by frame in headless Chromium (Canvas2D, CPU only). This takes about 70 s.
4. `./finish.sh [voice.mp3]`: mixes the voice with the score (the score ducks under the voice) and normalises loudness to -14 LUFS. It also adds grain and RGB-split glitches, then writes `AI wedding test clip.mp4`.

## Switching to another take

1. Put that take's word start times in a words JSON file.
2. Point `timeline.py` at it.
3. Rerun the four steps above, passing the take's mp3 to `finish.sh`.
