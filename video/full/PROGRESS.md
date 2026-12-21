# Full video progress ("The AIs Got Married. Then They Had a Daughter.")
Resume from the first unchecked step. Every script is in this folder (video/full).

- [x] 1. Script: chapters.json (8 parts, about 750 words), plain documentary English, facts from OpenAI's preliminary report as covered Dec 20-21, 2026
- [x] 2. Voice: ElevenLabs voice p1 (hb0c7vrofa3fmVHc0Bjt), eleven_v4, one take per chapter, saved as assets/c0..c7.mp3. Raw cue-word times go in cues_raw.json. Done: all 8 chapters
- [x] 3. Build narration: build_narration.py (tighten each chapter, concatenate with chapter gaps) writes narration.wav and timeline.json
- [x] 4. Visuals v1: scene.html (chapter renderers driven by timeline.json)
- [x] 5. Score: synth.py writes music.wav (signature 7/8 thumb piano, cue-locked sections)
- [ ] 6. Render: node render.js silent.mp4, then ./finish.sh, which writes "The AI Wedding - full.mp4"
- [ ] 7. QA (frames at cues, loudness), commit, push, send the MP4 to the user

## v2 visual upgrade (user: v1 visuals look too basic; use the tools from reports/Open source video visual tools.md)
v1 (scene.html, Canvas2D only) was rendered as a reference. Voice, cues (timeline.json) and score (music.wav) stay.
- [x] A. engine.js: three.js on WebGL2/SwiftShader (launch Chromium with --use-angle=swiftshader --enable-unsafe-swiftshader). Half-res FBM fog, bokeh DOF particles, light filaments, 3D cards, 2D overlay canvas, bloom, lens pass (CA, barrel, rays, glitch, grain, vignette, letterbox). Pages are served over a local http server (ES modules need it).
- [x] B. scene3d.html: cold open + main title + chapter-1 card first; render 0 -> c1.start as a TEST and send it to the user before doing the rest.
- [ ] C. (WAITING for the user's verdict on deliverables/AI wedding - new visuals test.mp4; do not start until they reply) Port chapters 1-7 to the new engine (3D where it helps), keep v1 overlay logic for text/UI.
- [ ] D. Optional post: ffmpeg VHS/CCTV chain on chapters 5-6, datamosh-style transition at c5.changes.
- [ ] E. Full render (parallel chunks), ./finish.sh, QA, commit, push, send.
Speed: about 0.5 s/frame per renderer, so run 2 renderers in parallel (full video about 40 min).
Scheduled wake-up: 2026-12-22 00:03 UTC (the 22:20 one was cancelled because the session was active).
