# Label dance montage

A 14-second, beat-synced 9:16 recreation: four label hits, an arm-swing dance through the drop with two inserts, and a hands-on-face ending.

These are the scripts as run for this edit, with the timings and frame ranges specific to its footage. Run them from one work folder.

| Input in the work folder | What it is |
|---|---|
| `ref.mp4` / `raw.mp4` | reference video (music, insert clip) / own footage |
| `src/%05d.jpg` | `raw.mp4` at 30 fps, numbered from 1 |
| `rf/%04d.png` | `ref.mp4` frames, numbered from 0 |
| `dl/rvm.onnx` | RobustVideoMatting v1.0.0 `rvm_mobilenetv3_fp32.onnx` |
| `dl/esr.pth` | Real-ESRGAN v0.2.5.0 `realesr-general-x4v3.pth` |
| `fonts/IS-I.ttf` | Instrument Serif Italic (OFL) |

1. `convert_upscaler.py`: builds the ONNX upscaler without needing PyTorch.
2. `prep_footage.py mat`, then `prep_footage.py hi`: person mattes, then 2x upscale. Run again with `R=[(32.4,34.75)]` for the arm-swing dance and `R=[(31.25,32.70),(21.95,23.95)]` for the extended ending.
3. `prep_insert.py`, then `prep_insert.py esr`: undoes the insert's baked-in fades, removes its old text, adds mattes, then upscales.
4. `fix_ending_matte.py`: extra matte passes for the ending. For this edit they were merged with the first pass (per-pixel maximum), and the insert mattes were limited to the main person.
5. `render.py still 0.8,5.4 out.jpg` for test frames. `render.py final K N` renders chunk K of N.
   Add a start and end frame to re-render only that range.
6. `extend_music.py`: loops the last four kicks of `r48.wav` (the reference audio as 48 kHz WAV) and lets the final hit ring out, writing `music.wav`.
7. `mux.sh final N out.mp4`: joins the chunks with the original audio (10.27 s cut). For the extended ending, mux `music.wav` instead.

In `render.py`, `K` holds the kick times and `SEG` holds the edit: cut times, source timings, labels and accent colors. `snap=1` eases a clip so each pose holds on the kick.
