# Next steps: picking up on the laptop

Status as of 2026-12-15. Hand this file to a new Claude Code session on the laptop so it can pick up from here.

## Where things stand
- `pipeline/` is the working reel pipeline: transcribe, word timings, jump cuts, B&W grade, red shiny captions, story layer, synthesized audio and mix. It has been run only on a 4-core cloud container with no GPU.
- `examples/hugging-bay/` holds the first reel's script. `examples/skydive-voiceos/` holds the second reel's story layer: B-roll window, tweet card, glitch hook and chunked render.
- `docs/research/` contains the research on Remotion, the alternatives and the helper tools. Start with `Video editing tools and Remotion.md`.
- `experiments/remotion-caption-test/` is the Remotion test used for the speed numbers in the report. Run `npm i` first; it was tested with remotion 4.0.540.

## Decisions so far
- Keep the Python + FFmpeg compositor. Don't move the pipeline to Remotion. It's free for an individual creator, but it's slow on CPU for our grade and effects, and needs Node plus Chromium.
- Remotion or HyperFrames might be worth trying for the caption/graphics layer only, rendered as a transparent overlay. That decision should wait for a GPU test.

## Laptop
| | |
|---|---|
| OS | Windows 64-bit |
| CPU | AMD Ryzen 5 7235HS, 4 cores / 8 threads |
| RAM | 24 GB |
| GPU | NVIDIA RTX 3050 Laptop, 6 GB |

Hugging Face is not blocked here, unlike in the cloud container.

## To do, in order
1. **Set up on Windows.** Install Python 3.11+, FFmpeg (a build with NVENC, e.g. gyan.dev "full"), the NVIDIA driver and Git. `setup.sh` is bash, so use Git Bash or WSL2. WSL2 with CUDA is the smoothest option.
2. **Baseline.** Time one full 60s reel with the current CPU pipeline. Nothing has a measured baseline yet.
3. **GPU encode.** Switch the FFmpeg output in `render.py` / `mix.sh` from `libx264` to `h264_nvenc -preset p5 -cq 19`. Fall back to libx264 when no GPU is present.
4. **Text behind subject.** Use the MediaPipe selfie / multiclass segmenter, with models on storage.googleapis.com. Composite the keyword between the background and the person mask. If the mask edges flicker, try RobustVideoMatting.
5. **Studio voice.** Use DeepFilterNet before the existing loudnorm. Keep -14 LUFS.
6. **Face-centred zooms.** Use YuNet or MediaPipe BlazeFace to set the zoom-punch centre per clip.
7. **Sharper captions.** Render caption sprites with skia-python instead of Pillow.
8. **Optional.** With the GPU, faster-whisper or WhisperX could replace sherpa-onnx for transcription.

## Licence notes
- rembg's default model (bria-rmbg) needs a paid licence for commercial use. Always pass an explicit model name.
- Use `rlottie-python` (LGPL), not `lottie` (AGPL).
