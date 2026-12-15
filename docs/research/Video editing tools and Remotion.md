# Keep Python, borrow models, skip Remotion

**Verdict: keep the Python + numpy/OpenCV/Pillow compositor that pipes frames to FFmpeg. Don't replace it with Remotion or any other framework. Spend your effort on a handful of permissively licensed Python helpers that make the reels visibly better.** Licensing is not what rules Remotion out. As an individual you are explicitly allowed to use it free, commercially, with unlimited automated renders ([License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)). The real reason is engineering fit. Remotion adds a second runtime (Node plus headless Chromium), and its default browser download comes from a host this container blocks. On a CPU-only machine it is slowest at exactly the work our reels need most: decoding a full-frame talking head and applying grades, glows and shadows. In a test inside this container, captions alone rendered at about real time. Adding a graded background video dropped the speed to about 9 fps, or roughly 3.3 minutes per 60-second reel. The alternatives are mostly worse fits. Motion Canvas and Editly are effectively unmaintained. MoviePy is slower than what we already have. Revideo depends on a one-person company. HyperFrames is the only serious newcomer, and it has the same Chromium cost as Remotion. The biggest quality gains for the least effort come from five sources: MediaPipe segmentation (text-behind-subject, background effects), DeepFilterNet plus pyloudnorm (studio voice at -14 LUFS), face-centred auto-zoom with YuNet, skia-python for better caption typography, and PyAV for in-process encoding. All five install with pip, have permissive licenses, and download their weights from hosts we can reach.

## Remotion is free for you, but costly to run here

**The licence is not the blocker.** Remotion is "source-available", not OSI open source. Its licence lists four groups who may use it free: "an individual; a for-profit organization with up to 3 employees; a non-profit…; [or anyone] evaluating" it ([LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)). The FAQ adds three points that matter for you. Free use covers "personal or commercial use". "Under the Free License, you can automate any number of renders locally or in the cloud." Free users need no account and send no telemetry ([License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)).

The situation changes only if a company with **4 or more people** runs the pipeline. Under the upcoming Remotion 5.0 licence, that headcount will include contractors and founders. Such a company pays $25/month per creator seat, or $0.01 per automated render with a **$100/month minimum** ([License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx); [5.0 changes](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/5-0-changes.mdx)). Anyone who does not accept the 5.0 terms can stay on 4.x. If you hire a team or sell the pipeline as a service, re-read the licence first.

**The engineering cost is the real problem.** Remotion needs Node, npm packages and a Chrome Headless Shell that is "not part of `npm install`". The default build downloads from `remotion.media`, and only stock Chrome builds come from `storage.googleapis.com` ([Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)). In this container, `remotion.media` is blocked, and the default download crashed in a way that could not be caught. Pinning stock Chrome 158 from googleapis worked. That workaround gives up Remotion's own shared-memory frame-capture optimisation. The newest release, 4.0.550, also failed to install because of a transitive-dependency error, while 4.0.540 installed cleanly. Pin exact versions if you ever adopt it.

Headless Chromium disables the GPU. The docs warn that `text-shadow`, `box-shadow`, gradients, blur filters, WebGL and canvas operations "may take a long time to render" on cloud CPUs ([Performance](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/performance.mdx); [GPU](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/gpu.mdx)). A red, glowing, shiny caption over a B&W-graded face uses exactly those features.

| Remotion render in this container (4 vCPU, no GPU, 1080x1920, 30 fps) | Speed | Time for a 60 s reel |
|---|---|---|
| Captions only, opaque H.264 | ~30 fps | ~55 s |
| Captions as a transparent overlay, ProRes 4444 | ~14 fps | ~2.2 min (and ~390 MB intermediate file) |
| Captions as a transparent overlay, VP8 alpha WebM | ~8.5 fps | ~3.5 min |
| Captions + background video with CSS grayscale/contrast | ~9 fps | ~3.3 min |

These figures come from single runs in this container (Remotion 4.0.540, stock Chrome 158). They are not published benchmarks. The pattern is still clear. Remotion handles text and motion cheaply. It is several times slower than real time once it has to move full-resolution video pixels, and that is the job our numpy/FFmpeg path was built for. We have not measured the current pipeline's own speed, so a head-to-head comparison is still open.

**When would Remotion be right?** It is worth it in three situations. First, if you want to design captions, lower thirds and animated overlays live in a browser preview (Remotion Studio), using CSS fonts and spring animations. Second, if you want to start from ready-made TikTok-style caption tooling: `createTikTokStyleCaptions()` groups word timestamps into "pages" ([captions docs](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/create-tiktok-style-captions.mdx)). Third, if you move rendering to AWS Lambda, where Remotion documents about **$0.02 per one-minute video** ([Lambda cost](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/lambda/cost-example.mdx)). Even then, the sensible design is a hybrid. Python keeps the decode, grade, B-roll, audio and final encode. Remotion renders only a transparent caption and graphics layer, using word timings passed in as JSON, and FFmpeg's `overlay` filter composites it. We proved this works in the container. It roughly triples render time and adds hundreds of MB of Node and Chromium, so treat it as an option for later, not a first step. Remotion's Cloud Run integration is "in Alpha status and not actively being developed", so don't plan on it ([Cloud Run](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/cloudrun.mdx)).

## The alternatives fall into three camps, and none replaces numpy

The open-source field splits by rendering engine, and the engine decides the fit. One camp renders in a headless browser: Remotion, HyperFrames, Revideo, Motion Canvas and Twick. These give rich typography but share Remotion's Chromium cost. A second camp, Editly and FFCreator, uses Node with headless-gl. These need software OpenGL (and FFCreator needs Xvfb) on a headless server ([Editly](https://github.com/mifi/editly); [FFCreator](https://github.com/tnfe/FFCreator)). The third camp is pure-Python CPU tools: MoviePy, Manim, PyAV and VidGear. Etro and Diffusion Studio have no real server-side rendering path, so they drop out immediately ([Etro](https://github.com/etro-js/etro); [Diffusion Studio](https://github.com/diffusionstudio/core)).

| Tool | Licence (plain English) | Engine | Last package release | Fit for our reels |
|---|---|---|---|---|
| Remotion | Free for individuals and teams of up to 3; paid above that | React to headless Chrome | 4.0.550, Dec 2026 | Works with a host workaround; slow on video pixels; optional overlay layer |
| HyperFrames (HeyGen) | Apache-2.0, fully free | HTML/CSS to headless Chrome | 0.10.46, Dec 2026 | Best open-licence alternative for a caption layer; same Chromium cost |
| Revideo | MIT | Motion Canvas fork, headless browser | 0.11.0, Jul 2026 | Viable but now the engine of a one-person startup |
| Motion Canvas | MIT | Canvas2D in a browser editor | 3.17.2, Dec 2024 | Stale; editor-centric |
| MoviePy v2 | MIT | numpy to FFmpeg | 2.2.1, May 2025 | Slower than what we have; "Maintainers wanted" |
| Editly | MIT | FFmpeg + headless-gl | 0.14.2, Dec 2022 | Stale, one maintainer |
| Manim | MIT | Cairo/OpenGL | 0.22.1, Oct 2026 | Built for math explainers, not footage |
| Twick | Source-available (SUL), resale limits | Chrome/WebCodecs | 0.15.31, May 2026 | Aimed at building editor UIs |

Release dates come from the npm and PyPI registries ([npm](https://registry.npmjs.org/); [PyPI](https://pypi.org/pypi/moviepy/json)).

**HyperFrames is the only newcomer worth watching.** It is Apache-2.0, "free and open source with no per-render fees". It renders by seeking each frame in headless Chrome, mixes `<audio>` during the render, and showcases animated captions written by AI coding agents ([HyperFrames](https://github.com/heygen-com/hyperframes)). It does not escape the browser tax. One third-party review reports about 3 minutes for a 30-second 1080p render, against about 25 seconds for Remotion, though the hardware is unclear ([DEV review](https://dev.to/andrew-ooo/hyperframes-review-heygens-html-to-video-for-ai-agents-170i)). On 4 vCPUs, its multi-worker mode roughly halves render time ([Vercel template](https://vercel.com/templates/next.js/hyperframes-on-vercel)). If you ever want an HTML caption layer and prefer to avoid Remotion's licence conditions entirely, choose HyperFrames, but benchmark it first.

**Revideo** is MIT-licensed and genuinely headless. It now describes itself as "the engine behind Midrender", which Y Combinator lists with a team size of one ([Revideo](https://github.com/midrender/revideo); [YC](https://www.ycombinator.com/companies/midrender)). That makes it a fragile dependency. **Motion Canvas** has had no npm release since December 2024 and has 154 open issues ([Motion Canvas](https://github.com/motion-canvas/motion-canvas)). **MoviePy** says in its own README that it is slower than calling FFmpeg directly, and it is asking for maintainers ([MoviePy](https://github.com/Zulko/moviepy)). Switching to it would make the pipeline more convenient and less capable. **Shotstack** is a paid cloud API at about $0.20–0.30 per minute, not open source ([Shotstack pricing](https://www.shotstack.io/pricing)).

What we actually need from a framework is better text rendering and faster frame I/O, and we can get both without leaving Python. **skia-python** (BSD) draws anti-aliased text with gradients, strokes, shadows and blur ([PyPI](https://pypi.org/project/skia-python/)). Rendered once per word and cached as sprites, its output fits the existing numpy blend step. That is the same "precompute the glow" advice Remotion gives for CPU servers. **PyAV** (BSD-3, actively released in December 2026) encodes and muxes inside the Python process instead of through a subprocess pipe ([PyPI av](https://pypi.org/pypi/av/json)). The research found no apples-to-apples CPU benchmark of any of these frameworks against a numpy compositor. Speed claims, including ours, need an in-house test.

## Blocked hosts decide which AI helpers actually work

In this container, huggingface.co, dl.fbaipublicfiles.com, download.pytorch.org and openaipublic.azureedge.net are blocked. Downloads from GitHub release assets, media.githubusercontent.com and storage.googleapis.com work. That splits popular tools cleanly.

**Tools that work as-is:**
- MediaPipe: all its segmentation and face models load from storage.googleapis.com.
- rembg: weights come from its GitHub `v0.0.0` release ([rembg](https://github.com/danielgatis/rembg)).
- RobustVideoMatting: ONNX files are on GitHub releases ([RVM](https://github.com/PeterL1n/RobustVideoMatting)).
- OpenCV's YuNet face detector: loads from media.githubusercontent.com ([opencv_zoo](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)).
- Your existing sherpa-onnx.

**Tools that break on default settings:**
- faster-whisper and WhisperX model downloads, plus whisper.cpp's download script, all pull from Hugging Face ([faster-whisper](https://github.com/SYSTRAN/faster-whisper); [whisper.cpp script](https://github.com/ggml-org/whisper.cpp/blob/master/models/download-ggml-model.sh)).
- Demucs's shipped code downloads from fbaipublicfiles ([Demucs](https://github.com/adefossez/demucs)).
- Resemble Enhance `git clone`s from Hugging Face ([repo](https://github.com/resemble-ai/resemble-enhance)).

DeepFilterNet is in between. Its weights are on GitHub, but the download goes through a `github.com/.../raw/...` link that redirects to raw.githubusercontent.com, and that request returned 403 here. Either fetch the model zip once on another machine, use its prebuilt `deep-filter` binary from the GitHub release page, or ask for raw.githubusercontent.com to be allowed ([DeepFilterNet](https://github.com/Rikorose/DeepFilterNet)).

So **staying on sherpa-onnx for transcription is correct**. faster-whisper's word timestamps are good, and its small model transcribes 13 minutes of audio in about 1m42s on 8 CPU threads ([faster-whisper](https://github.com/SYSTRAN/faster-whisper)). Getting it here would mean copying model folders in by hand, and that buys you little.

**Licences to watch, in plain terms.** Using GPL code privately to make your own videos places no obligation on the videos. Copyleft only applies if you hand the software to someone else. So **RVM (GPL-3.0)** and **pedalboard (GPLv3)** are fine for your private pipeline ([RVM](https://github.com/PeterL1n/RobustVideoMatting); [pedalboard](https://pypi.org/project/pedalboard/)). The python `lottie` package is **AGPLv3+**, which also triggers if you run it as a network service. Use LGPL **rlottie-python** instead ([lottie](https://pypi.org/project/lottie/); [rlottie-python](https://pypi.org/project/rlottie-python/)).

The real trap is a model whose terms restrict how its *output* is used. **rembg's default model, bria-rmbg, needs a paid agreement for commercial use.** Always pass an explicit model such as `u2net_human_seg` or `ben3` ([rembg](https://github.com/danielgatis/rembg)). Demucs weight licensing is unclear, and some of its models are likely non-commercial. Its maintainer has also left Meta and is adding no new features ([Demucs](https://github.com/adefossez/demucs)).

## A five-step adoption plan, ordered by payoff per hour

The order favours effects viewers notice. All the tools are pip-installable, permissively licensed and load their weights from reachable hosts. The speed estimates for MediaPipe and RVM on CPU are educated guesses, not measurements, so benchmark each tool on one real reel before relying on it.

| Priority | Adopt | What it adds to the reels | Licence | Notes |
|---|---|---|---|---|
| 1 | **MediaPipe** selfie / multiclass segmenter ([PyPI](https://pypi.org/project/mediapipe/)) | Text-behind-subject captions, background darken or blur, colour-pop (B&W background, toned subject) | Apache-2.0 | Run the mask at low resolution and upscale it; if edges flicker, upgrade to RVM MobileNetV3 ONNX (GPL, fine for private use) |
| 2 | **DeepFilterNet + pyloudnorm** ([DeepFilterNet](https://github.com/Rikorose/DeepFilterNet); [pyloudnorm](https://pypi.org/project/pyloudnorm/)) | "Studio voice" denoise at 48 kHz, then normalisation to -14 LUFS | MIT/Apache code *and* weights | Pre-fetch the model zip, or use the release binary |
| 3 | **skia-python** caption renderer ([PyPI](https://pypi.org/project/skia-python/)) | Better red shiny captions: gradient fill, stroke and real blur glow, cached per word as sprites | BSD | Keeps captions in Python, getting most of what Remotion's CSS offers without Chromium |
| 4 | **YuNet** (OpenCV) face detection ([opencv_zoo](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)) | Face-centred punch-in zooms on emphasis words; 16:9 to 9:16 auto-reframe of B-roll | MIT | Uses `cv2.FaceDetectorYN`, which the existing OpenCV install already provides |
| 5 | **PyAV** ([PyPI](https://pypi.org/pypi/av/json)), plus **auto-editor** ([PyPI](https://pypi.org/project/auto-editor/)) | In-process encode and mux with finer audio and codec control; automatic silence and jump cuts | BSD-3 / public domain | Speeds and cleans up the pipeline rather than adding a visible effect |

**Later, only if needed:**
- **PySceneDetect** (BSD-3) for scene-aware B-roll cuts ([PyPI](https://pypi.org/project/scenedetect/)).
- **librosa** (ISC) to cut on the beat ([PyPI](https://pypi.org/project/librosa/)).
- A **Remotion or HyperFrames overlay spike**, if hand-building motion graphics in skia becomes the bottleneck.

**Avoid:**
- Rewriting the pipeline in MoviePy, Motion Canvas, Editly or FFCreator.
- rembg's default bria model.
- Demucs, Resemble Enhance and SAM 2 in this container: their hosts are blocked, and they are slow on CPU or have unclear licences.

## Conclusion

The choice was never really "Remotion versus Python". The real split is between work a browser does well (laying out and animating text) and work it does badly on a CPU (pushing full-frame video pixels through grades and glows). Our pipeline already owns the second kind. The first kind can be had cheaply by rendering caption sprites with Skia and caching them. That gets most of Remotion's typographic polish without a second runtime, a blocked download host, or a licence that changes if you ever hire a fourth person.

The research left one gap that matters more than any choice of library: nobody has measured our own pipeline. Before adopting anything that claims a speed win, whether PyAV, a HyperFrames overlay or Remotion on Lambda, time one 60-second reel end to end through the current compositor. Every trade-off above depends on that baseline.
