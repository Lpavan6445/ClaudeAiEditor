# ClaudeAiEditor: Reel Studio

A code-driven pipeline that turns a raw talking-head video into a studio-style Instagram Reel. It does the work of a human editor's timeline, all from Python and FFmpeg, using only free and open-source tools.

| Stage | What it does | Tools |
|---|---|---|
| Transcribe | Finds speech, transcribes it | `sherpa-onnx` with the Whisper-small model and Silero voice-activity detection |
| Word timing | Word-level timestamps for synced captions | `sherpa-onnx` Zipformer (GigaSpeech) + `difflib` alignment |
| Edit | Cuts pauses over 0.3s (jump cuts), sets clip zoom levels | FFmpeg `silencedetect`, `edl.py` |
| Grade | Cinematic black and white: contrast curve, face spotlight, highlight glow, grain, vignette | NumPy + OpenCV (`neon.mono`) |
| Captions | Bold white sans line, big italic red keyword with gradient and light sweep, deep shadows, motion-blur word entrances | Pillow + OpenCV (`caps.py`) |
| Graphics | Counters, stamps, checklist, terminal, quote strike-through, comparison tiles, P2P network, call-to-action | Pillow drawing toolkit (`gfx.py`, `render.py`) |
| Finishing | Glow, light leaks, whip-pan and zoom transitions, glitch reveal, zoom punches, camera shake | `neon.py`, `render.py` |
| Sound | Synthesized music bed (sections, ducking, drops) and about 50 SFX (whooshes, booms, stamps, typing) | NumPy + SciPy (`audio.py`) |
| Mix | Voice EQ, noise reduction and compression; music ducked under voice; loudness -14 LUFS | FFmpeg (`voice.py`, `mix.sh`) |

The music and sound effects are generated in code, so the output is free of copyright claims.

## Requirements
- Python 3.10+
- FFmpeg
- About 1.5 GB of disk space for the speech models

```bash
./setup.sh            # installs pip packages, downloads models (GitHub) and fonts (Google Fonts, OFL)
```

## Usage
```bash
./run.sh transcribe my_video.mp4   # 1. transcript + word timings, writes work/script.json
#    2. open work/script.json and correct names, numbers and misheard words
./run.sh preview 1.5,9.8,20        # 3. optional: still frames at those output times (work/prev_*.jpg)
./run.sh build                     # 4. output/reel.mp4 and output/reel_no_music.mp4
```
A full 70-second render takes about 10 minutes on 4 CPU cores.

## Adapting to a new video
The general-purpose parts are the transcription, alignment, cutting, grade, caption system, glow and finishing effects, transitions, music and mixing.

The **story layer is specific to each video**. In `pipeline/render.py`:
- `T = dict(...)`: named moments, each pinned to a spoken word (`w("pirates")`).
- `CARDS`: full-screen title screens and their transitions.
- `OVERLAYS`: `ov_*` functions, the top-of-frame graphics.
- `KEY`: which words become big red italic keywords in the captions.
- `BUMPS` / `SHAKES` / `LEAKS`: zoom punches, camera shakes and light leaks.

`examples/skydive-voiceos/` is a second story layer, with screen-recording B-roll, a tweet card and a glitch hook (see its README).

`examples/hugging-bay/script.json` is the corrected script from the first video edited with this pipeline. The story layer in `render.py` currently matches that video. Rewrite those sections for a new one.

## Look and colors
- Accent color: change `ACC` in `pipeline/gfx.py` and the three `BLUE_*` gradient stops in `pipeline/caps.py`. The names say blue, but they currently hold the red.
- Footage grade: `_lut` (contrast curve) and `RELIGHT` (face spotlight) in `pipeline/neon.py`.
- Captions: sizes `S1, S2, S3`, `MAXW` and placement `cy` in `pipeline/caps.py`.

## Layout
```
pipeline/   all code (config.py holds paths; override with REEL_WORK, REEL_VIDEO, REEL_OUT)
examples/   example corrected script
assets/     models + fonts (downloaded by setup.sh, not committed)
work/       intermediate files (git-ignored)
output/     finished videos (git-ignored)
```

## Licenses of downloaded assets
- Fonts: Inter, Instrument Serif, Playfair Display, Anton, JetBrains Mono and Unbounded, all SIL Open Font License.
- Models: from the k2-fsa/sherpa-onnx releases. Whisper is MIT-licensed; check each model's own licence before commercial use.
