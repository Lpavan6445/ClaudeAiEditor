# Full video progress ("The AIs Got Married. Then They Had a Daughter.")
Resume from the first unchecked step. Every script is in this folder (video/full).

- [x] 1. Script: chapters.json (8 parts, about 750 words), plain documentary English, facts from OpenAI's preliminary report as covered Dec 20-21, 2026
- [x] 2. Voice: ElevenLabs voice p1 (hb0c7vrofa3fmVHc0Bjt), eleven_v4, one take per chapter, saved as assets/c0..c7.mp3. Raw cue-word times go in cues_raw.json. Done: all 8 chapters
- [x] 3. Build narration: build_narration.py (tighten each chapter, concatenate with chapter gaps) writes narration.wav and timeline.json
- [ ] 4. Visuals: scene.html (chapter renderers driven by timeline.json)
- [ ] 5. Score: synth.py writes music.wav (signature 7/8 thumb piano, cue-locked sections)
- [ ] 6. Render: node render.js silent.mp4, then ./finish.sh, which writes "The AI Wedding - full.mp4"
- [ ] 7. QA (frames at cues, loudness), commit, push, send the MP4 to the user
