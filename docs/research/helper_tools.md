# Open-source helper libraries and AI models for a CPU-only Python + FFmpeg Reel pipeline (as of Dec 2026)

Method note: versions and licenses come from the PyPI JSON API (queried 2026-12-15). Weight hosting comes from reading each project's README and, where possible, the download code inside the released wheel. Reachability was probed from this session's proxy. That proxy blocked huggingface.co, dl.fbaipublicfiles.com, download.pytorch.org and openaipublic.azureedge.net, and allowed storage.googleapis.com, github.com release assets and media.githubusercontent.com. ai.google.dev and developers.google.com could not be resolved from this session, so the MediaPipe docs pages could not be read. MediaPipe model URLs were checked directly against the bucket instead.

## Where does each tool's model weights live, and will it work with huggingface.co blocked?

### Takeaway
Tools that work as-is: MediaPipe (Google Cloud Storage), rembg (GitHub release `v0.0.0`), RobustVideoMatting (GitHub release `v1.0.0`), OpenCV YuNet (opencv_zoo on GitHub), faster-whisper's Silero VAD (bundled in the wheel), DeepFilterNet (GitHub repo `models/`) and sherpa-onnx. Tools that break on default settings: faster-whisper and WhisperX model download, whisper.cpp's download script, Resemble Enhance and BiRefNet's main HF repos (all Hugging Face). Demucs (dl.fbaipublicfiles.com), stable-ts/openai-whisper (openaipublic.azureedge.net) and WhisperX English alignment (download.pytorch.org via torchaudio) also break, because those hosts are not on the allowed list either.

### Cited Findings
- **MediaPipe Tasks models are on storage.googleapis.com.** HEAD/range requests returned 200/206 from this session for:
  - `https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite`
  - `.../image_segmenter/selfie_segmenter_landscape/float16/latest/selfie_segmenter_landscape.tflite`
  - `.../image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite` (multiclass: hair, body-skin, face-skin, clothes, others)
  - `.../image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite`
  - `.../image_segmenter/deeplab_v3/float32/latest/deeplab_v3.tflite`
  - `.../interactive_segmenter/magic_touch/float32/latest/magic_touch.tflite`
  - `.../face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite`
  - `.../face_landmarker/face_landmarker/float16/latest/face_landmarker.task`

  (direct probe; the multiclass URL also appears in an [OpenVINO tutorial](https://docs.openvino.ai/2025/notebooks/tflite-selfie-segmentation-with-output.html)). Mirrors on Hugging Face (Qualcomm AI Hub) exist but are not needed — [HF qualcomm/MediaPipe-Selfie-Segmentation](https://huggingface.co/qualcomm/MediaPipe-Selfie-Segmentation)
- mediapipe on PyPI: v1.4.0 (2026-12-11), Apache-2.0 — [PyPI](https://pypi.org/project/mediapipe/)
- **rembg** downloads weights automatically to `~/.rembg/models/` (override with `REMBG_HOME`). "Unless noted, weights come from GitHub releases under danielgatis/rembg (tag v0.0.0)". This covers u2net, u2netp, u2net_human_seg, u2net_cloth_seg, silueta, isnet-general-use, isnet-anime, sam, and the birefnet-general/-lite/-portrait/-dis/-hrsod/-cod/-massive/-dynamic models. ben3 and bria-rmbg are GitHub-release mirrors of Hugging Face exports — [rembg README](https://github.com/danielgatis/rembg)
  - Probe: `github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_human_seg.onnx` returned 206. A guessed filename `birefnet-general-lite.onnx` returned 404, so the exact release asset names must be taken from rembg's session code (direct probe).
- **RobustVideoMatting** weights (PyTorch, TorchScript, ONNX fp32/fp16 for MobileNetV3 and ResNet50, TF, TF.js, CoreML) are on GitHub Releases tag v1.0.0, with mirrors on Google Drive and Baidu — [RVM README](https://github.com/PeterL1n/RobustVideoMatting). Probe: `releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx` returned 206.
- **OpenCV YuNet** lives in opencv_zoo as Git-LFS files. `media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx` returned 206. The `github.com/.../raw/...` form returned 403 from this proxy (direct probe). The README now lists a `face_detection_yunet_2026may.onnx` with dynamic input shape for OpenCV 5.x ORT engine (`OPENCV_FORCE_DNN_ENGINE=4`), plus the fixed-shape `2023mar` file. All files are under the MIT License — [opencv_zoo YuNet README](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)
- **DeepFilterNet**: the pip wheel (deepfilternet 0.5.6, 2023-08-31, MIT) contains no weights. `df/enhance.py` downloads from `https://github.com/Rikorose/DeepFilterNet/raw/main/models/{name}` (e.g. DeepFilterNet3.zip). That URL redirects to raw.githubusercontent.com, and from this session `github.com/.../raw/...` returned 403 (direct probe of wheel and URL). A pre-compiled `deep-filter` binary is on the GitHub release page — [DeepFilterNet README](https://github.com/Rikorose/DeepFilterNet)
- **faster-whisper** (1.2.1, 2025-10-31, MIT): `utils.py` maps model sizes to HF repos (`Systran/faster-whisper-*`; `turbo` maps to `mobiuslabsgmbh/faster-whisper-large-v3-turbo`) and calls `huggingface_hub.snapshot_download` — [faster-whisper README](https://github.com/SYSTRAN/faster-whisper). Silero VAD is bundled in the wheel as `faster_whisper/assets/silero_vad_v6.onnx` (1.2 MB) (direct wheel inspection). Local CTranslate2 directories load via `WhisperModel("path")` — [README](https://github.com/SYSTRAN/faster-whisper)
- **WhisperX** (3.8.6, 2026-05-25, BSD-2-Clause per PyPI) uses faster-whisper as its backend. Alignment models for en/fr/de/es/it come from torchaudio pipelines; other languages use HF models (`DEFAULT_ALIGN_MODELS_HF`). Diarization needs an HF token and the gated pyannote `speaker-diarization-community-1` model (CC-BY-4.0) — [WhisperX README](https://github.com/m-bain/whisperX)
- **whisper.cpp**: `models/download-ggml-model.sh` uses `src="https://huggingface.co/ggerganov/whisper.cpp"`. The old `ggml.ggerganov.com` source is commented out — [download script](https://github.com/ggml-org/whisper.cpp/blob/master/models/download-ggml-model.sh)
- **Demucs** (4.1.0, 2026-07-11, code MIT): `pretrained.py` in the 4.1.0 wheel sets `ROOT_URL = "https://dl.fbaipublicfiles.com/demucs/"` (direct wheel inspection). The README says release notes mention HF hosting, so the two disagree; the shipped code uses fbaipublicfiles. That host was proxy-rejected here — [Demucs README](https://github.com/adefossez/demucs)
- **Resemble Enhance** (PyPI 0.0.1, 2023-12-14): `enhancer/download.py` runs `git clone https://huggingface.co/ResembleAI/resemble-enhance` plus `git lfs pull`. It will not work with HF blocked (direct wheel inspection; [repo](https://github.com/resemble-ai/resemble-enhance))
- **BiRefNet** weights are on Google Drive (`.pth`), GitHub Releases (ONNX files in release v1) and Hugging Face (`ZhengPeng7/BiRefNet`, `_lite`, `_HR`, `-matting`, `_HR-matting`, `_dynamic`, `_lite-2K`) — [BiRefNet README](https://github.com/ZhengPeng7/BiRefNet). rembg also re-hosts several BiRefNet ONNX exports on GitHub — [rembg README](https://github.com/danielgatis/rembg)
- **MODNet**: the README does not state where pretrained weights are hosted (I did not verify this further). Code, models and demos are Apache-2.0 — [MODNet README](https://github.com/ZHKKKe/MODNet)
- **SAM 2**: Meta's checkpoint URLs are on dl.fbaipublicfiles.com (`segment_anything_2/092824/sam2.1_hiera_tiny.pt`), which the proxy rejected (direct probe). PyPI `sam2` 1.1.0 (2024-12-21) is Apache-2.0 — [PyPI](https://pypi.org/project/sam2/). rembg's `sam` model (encoder plus decoder ONNX) is on its GitHub release — [rembg README](https://github.com/danielgatis/rembg)

### Inferences
- Blocked-host workarounds:
  - Download HF-hosted CTranslate2 Whisper models on another machine and copy them in as a local directory, or keep using sherpa-onnx (Whisper/Paraformer/etc. ONNX models on GitHub releases).
  - For Demucs, fetch the `.th` files elsewhere and use `--repo` with a local folder.
- The allow-list names github.com and objects.githubusercontent.com. Two GitHub paths depend on hosts not named in that list, so they may need those hosts added:
  - Git-LFS files (YuNet) are served from media.githubusercontent.com. This worked here.
  - `github.com/.../raw/...` redirects (DeepFilterNet) go to raw.githubusercontent.com. This failed here with 403.

### Gaps
- Could not read ai.google.dev / developers.google.com (DNS-blocked here), so I have no official MediaPipe latency table or model-card license text. Google's model cards have historically been Apache-2.0, but that is not verified here.
- Did not confirm where MODNet's pretrained `.ckpt` files are hosted (believed to be Google Drive, unverified).
- Did not verify the stable-ts download path. It wraps openai-whisper by default (openaipublic.azureedge.net, blocked here) and can optionally use faster-whisper/HF backends.

## What does each tool add, what license does it carry, how do you install it, and how fast is it on CPU?

### Takeaway
On CPU, the matting/segmentation options split into two groups. Real-time-class options are MediaPipe selfie segmenter and RVM MobileNetV3 at downsample 0.25. Slow, high-quality per-frame options are BiRefNet and bria-rmbg, at roughly seconds per frame at 1024². SAM 2 is impractical for whole-video CPU work. Audio "studio voice" is cheapest with DeepFilterNet (MIT/Apache). Demucs is ~1.5x realtime on CPU, and its weights have unclear or non-commercial terms. License red flags: pedalboard (GPLv3), the python `lottie` package (AGPLv3+), RVM (GPL-3.0), bria-rmbg (commercial use needs a paid agreement) and Demucs weights (unclear, possibly CC-BY-NC).

### Cited Findings
**Segmentation / matting (text-behind-subject, background blur/replace, subject glow/outline)**
- MediaPipe Image Segmenter: selfie (square/landscape), multiclass (hair/skin/clothes), hair and DeepLab-v3 models, all reachable on GCS (probe above). Install with `pip install mediapipe`; Apache-2.0 — [PyPI](https://pypi.org/project/mediapipe/)
- RVM: GPL-3.0 code ("re-released under GPL-3.0 license", Sep 2021). It ships four ONNX files (fp32/fp16 × MobileNetV3/ResNet50), "Tested on ONNX Runtime with CPU and CUDA backends", opset 12. It is recurrent, so the temporal state gives stable, non-flickery mattes. There are no CPU benchmarks; GPU speeds are 104 FPS at HD on a GTX 1080 Ti (downsample_ratio 0.25), tensor throughput only — [RVM README](https://github.com/PeterL1n/RobustVideoMatting)
- rembg 2.0.92 (2026-12-11), MIT code. Install with `pip install "rembg[cpu]"`. Models carry their own licenses:
  - bria-rmbg is the **default model**: "BRIA license; paid agreement for commercial use", ~1.02 GB, slower than u2net.
  - ben3 is "MIT (Prama LLC), plus the DINOv3 License" and faster/lighter than birefnet-general.
  - birefnet-fp16 is usually slower on CPU.
  - There is no CPU timing table. Video is frame-by-frame via `ffmpeg ... -f rawvideo -pix_fmt rgb24 pipe:1 | rembg b W H -o out-%03u.png`.

  — [rembg README](https://github.com/danielgatis/rembg), [PyPI](https://pypi.org/project/rembg/)
- BiRefNet: MIT code badge; weight license not stated. GPU figures are ~86.8 ms per 1024² frame FP32 on A100 and 384 ms on V100. ONNX is ~75–90% slower than PyTorch. V2 lite runs 34.1 FPS on an RTX 5090. There are no CPU numbers — [BiRefNet README](https://github.com/ZhengPeng7/BiRefNet)
- MODNet: Apache-2.0 (code, models and demos), with an ONNX conversion folder and an offline video demo. The README gives no FPS figures — [MODNet README](https://github.com/ZHKKKe/MODNet)
- transparent-background (InSPyReNet) 1.3.4, MIT classifier on PyPI — [PyPI](https://pypi.org/project/transparent-background/) (weight hosting not checked)

**Face detection for auto-reframe / punch-in zoom centering**
- MediaPipe BlazeFace short-range detector and Face Landmarker `.task` are on GCS (probe above).
- OpenCV YuNet is MIT. It has a new dynamic-shape 2026may model for OpenCV 5.x, and `opencv-python` 5.1.0.95 (2026-11-17, Apache-2.0) uses `cv2.FaceDetectorYN` with no extra deps — [opencv_zoo](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet), [PyPI](https://pypi.org/project/opencv-python/)

**Audio**
- DeepFilterNet: MIT or Apache-2.0 for code *and* weights. Full-band 48 kHz; the `deep-filter` binary accepts only 48 kHz WAV. Install with `pip install deepfilternet` (PyTorch first) or use the static Rust binary. The README gives no RTF — [README](https://github.com/Rikorose/DeepFilterNet)
- Demucs:
  - Models: htdemucs (default), htdemucs_ft (~4x slower), htdemucs_6s, mdx, mdx_extra and the quantized models.
  - CPU takes "roughly 1.5 times the track's duration".
  - The maintainer has left Meta, so there will be no new features.
  - Weight licensing is unclear: MusDB is research-only, and htdemucs_6s is likely CC-BY-NC.

  — [Demucs README](https://github.com/adefossez/demucs)
- Resemble Enhance: a denoiser plus an enhancer that restores distortion and extends bandwidth (`--denoise_only` runs the denoiser alone). The only PyPI release is 0.0.1 from Dec 2023, and weights come from HF via git-LFS — [repo](https://github.com/resemble-ai/resemble-enhance), [PyPI](https://pypi.org/project/resemble-enhance/)
- pyloudnorm 0.2.0 (2026-01-04, MIT) — [PyPI](https://pypi.org/project/pyloudnorm/). librosa 1.1.0 (2026-12-14, ISC) — [PyPI](https://pypi.org/project/librosa/). pedalboard 0.9.26 (2026-10-07) is **GPLv3** — [PyPI](https://pypi.org/project/pedalboard/)

**Transcription / word timing**
- faster-whisper CPU benchmark: the small model on 13 min of audio, int8, beam 5, 8 threads on an i7-12700K takes ~1m42s (1477 MB). Batched (batch_size 8) it takes ~51s (3608 MB). `word_timestamps=True` gives per-word start/end — [README](https://github.com/SYSTRAN/faster-whisper)
- WhisperX adds wav2vec2 forced alignment for tighter word boundaries. It runs on CPU with `--device cpu --compute_type int8` — [README](https://github.com/m-bain/whisperX)
- stable-ts 2.19.1 (2025-08-16, MIT) — [PyPI](https://pypi.org/project/stable-ts/). pywhispercpp 1.5.1 (MIT) — [PyPI](https://pypi.org/project/pywhispercpp/). sherpa-onnx 2.0.4 (2026-12-09, Apache) — [PyPI](https://pypi.org/project/sherpa-onnx/)

**Editing helpers**
- PySceneDetect (`scenedetect` 0.7.4, 2026-12-05, BSD-3-Clause) — [PyPI](https://pypi.org/project/scenedetect/)
- auto-editor 31.12.0 (2026-12-07, Unlicense / public domain) — [PyPI](https://pypi.org/project/auto-editor/)

**Graphics**
- skia-python 144.1 (2026-10-20, BSD) — [PyPI](https://pypi.org/project/skia-python/)
- pycairo 1.29.2 (LGPL-2.1-only OR MPL-1.1) — [PyPI](https://pypi.org/project/pycairo/)
- rlottie-python 1.3.8 (LGPL) — [PyPI](https://pypi.org/project/rlottie-python/)
- `lottie` (python-lottie) 0.7.2 is **AGPLv3+** — [PyPI](https://pypi.org/project/lottie/)

### Inferences
- Effects each tool unlocks:
  - MediaPipe/RVM/rembg: text-behind-subject, background blur/darken, color-pop (desaturated background), subject outline/glow, and background swap.
  - YuNet/BlazeFace: 16:9 to 9:16 auto-reframe and face-centred punch-in zooms on emphasis words.
  - DeepFilterNet + pyloudnorm (-14 LUFS for IG) + pedalboard (EQ/compressor/de-esser/reverb): "studio voice".
  - Demucs: music ducking or remix from existing tracks.
  - faster-whisper/WhisperX/stable-ts: word-pop karaoke captions.
  - librosa beat tracking: cuts and zooms on the beat.
  - auto-editor: silence/jump cuts.
  - PySceneDetect: scene-aware b-roll cuts.
  - skia: anti-aliased text with gradients, shadows, blur and stroke for title cards.
  - lut3d: cinematic grades.
- GPL/AGPL notes for a creator:
  - Using GPL tools (pedalboard, RVM) inside a private pipeline to make videos imposes no obligation on the *output videos*. Copyleft matters only if the pipeline software itself is distributed.
  - AGPL (`lottie`) additionally triggers if it is offered as a network service. rlottie-python (LGPL) is the safer Lottie renderer.
  - Model *output* licensing matters for bria-rmbg (commercial use needs a license) and possibly for Demucs weights.
- CPU speed rough guess (not benchmarked; use with caution): MediaPipe selfie segmenter at 256×256 is typically single-digit ms per frame on a modern CPU, so it is fine for 1080p30 by running the mask at low-res and upscaling. RVM MobileNetV3 on CPU at downsample 0.25 is plausibly several FPS at 1080p. BiRefNet at 1024² on CPU is likely ≥1–3 s per frame, so ~30–90 min per minute of 30 fps video. That only makes sense on keyframes or short hero shots.
- A 60–90 s Reel with faster-whisper small int8 on 8 threads should transcribe in roughly 10–15 s, extrapolating from the 13-min benchmark.

### Gaps
- No primary-source CPU benchmarks found for MediaPipe segmenter, RVM, rembg models, BiRefNet, MODNet or SAM 2 per minute of 1080p video. These need local benchmarking.
- DeepFilterNet CPU real-time factor is not stated in the README. Its paper claims real-time on a single CPU core, but that is not verified here.
- SAM 2 CPU feasibility: no primary source checked. My expectation is that the Hiera-tiny video predictor on CPU is far too slow for full-video tracking, but this is unverified.
- skia-python vs Pillow speed/quality: no benchmark source found in this pass.
- Free animated-icon sources and their licenses were not researched in this pass. Candidates: LottieFiles free assets under the Lottie Simple License, Google Fonts' animated Noto emoji, and Lordicon free tier with attribution. All are unverified here.
- Free .cube LUT sources were not researched. FFmpeg `lut3d=file.cube` is a standard filter, but no source was fetched in this pass.
- I believe sherpa-onnx also ships speech-enhancement (GTCRN) and source-separation ONNX models on GitHub releases. That would be a GitHub-hosted alternative to DeepFilterNet and Demucs, but it is not verified here.

## Which 3–5 give the biggest quality jump for the least effort?

### Takeaway
1. MediaPipe selfie/multiclass segmenter, for text-behind-subject and background effects (GCS-hosted, Apache, fast on CPU).
2. DeepFilterNet + pyloudnorm, for studio voice at -14 LUFS (MIT/Apache, GitHub-hosted weights).
3. Word-level karaoke captions via sherpa-onnx or faster-whisper with locally copied models.
4. Face-centred auto-reframe/zoom with YuNet or BlazeFace.
5. auto-editor silence cuts.

RVM is the upgrade path if MediaPipe masks flicker. Its GPL is fine for private use.

### Cited Findings
- MediaPipe segmenter and face models download from storage.googleapis.com (probe, see section 1); Apache-2.0 — [PyPI](https://pypi.org/project/mediapipe/)
- DeepFilterNet: MIT/Apache-2.0 code and weights, 48 kHz full-band — [README](https://github.com/Rikorose/DeepFilterNet)
- faster-whisper word timestamps and CPU benchmark — [README](https://github.com/SYSTRAN/faster-whisper)
- YuNet is MIT and supports dynamic input on OpenCV 5.x — [opencv_zoo](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)
- auto-editor is Unlicense; scenedetect is BSD-3 — [PyPI auto-editor](https://pypi.org/project/auto-editor/), [PyPI scenedetect](https://pypi.org/project/scenedetect/)
- RVM ONNX is on GitHub releases and tested on CPU ONNX Runtime; the license is GPL-3.0 — [RVM README](https://github.com/PeterL1n/RobustVideoMatting)

### Inferences
- These are low effort for three reasons: all five are pip-installable, have permissive licenses (except RVM), and have weights on allowed hosts.
- The effects are the most visible "premium" signals in Reels: text-behind-subject, clean voice, animated captions, and dynamic zoom.
- Avoid as defaults:
  - bria-rmbg (rembg's default model): commercial license needed. Pass an explicit model such as `u2net_human_seg`, `birefnet-portrait` or `ben3`.
  - Resemble Enhance: HF-only, stale since 2023.
  - Demucs: blocked host, unclear weight license, ~1.5x realtime on CPU.
  - SAM 2: blocked host, CPU-heavy.

### Gaps
- Ranking is judgment-based. No head-to-head CPU quality/speed benchmarks were run in this pass.
