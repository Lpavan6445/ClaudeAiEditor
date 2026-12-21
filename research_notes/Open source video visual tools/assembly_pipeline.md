# Open-source assembly pipeline: narration + code visuals to a 1080p YouTube video

Research date: 2026-12-21. Environment notes: the GitHub REST API was blocked in this session (403 from the session proxy), so star counts come from github.com pages fetched with WebFetch, as of Dec 2026. remotion.dev and elevenlabs.io would not resolve from this sandbox, so those facts come from search-result snippets and mirrored license files. Several READMEs did not show last-commit dates. Where activity in 2026 could not be confirmed, that is stated.

## 1. Assembly and editing libraries: strengths and limits

### Takeaway
For a 6-minute, 1080p, CPU-only render driven by code, the strongest choice is an HTML/JS frame-seeking renderer: HyperFrames (Apache-2.0), Revideo (MIT) or Remotion (source-available, not OSI). Headless Chromium draws the visuals, then ffmpeg does the final mux, loudness normalization and encode. MoviePy v2 (MIT) works well as the Python glue for compositing and audio, but it is slower than raw ffmpeg. editly (MIT) is good for fast JSON-spec cuts with gl-transitions, but it needs headless-gl on Linux. auto-editor (Unlicense) is a silence-trimming helper, not a compositor.

### Cited Findings
- **MoviePy** (github.com/Zulko/moviepy): about 15.4k stars, MIT. v2.0 brought "major breaking changes" and new method names (`subclipped`, `with_volume_scaled`, `with_duration`, `with_position`). v1 is no longer maintained. The README says MoviePy is slower than using FFmpeg directly because of heavier data import and export, and that the project has "only been kept afloat by the involvement of its maintainers". At fetch time it had 59 open issues and 52 open PRs. It requires Python 3.9+. — [GitHub: Zulko/moviepy](https://github.com/Zulko/moviepy)
- **HyperFrames** (github.com/heygen-com/hyperframes, by HeyGen): about 111.5k stars, Apache-2.0. It is a framework for "turning HTML, CSS, JavaScript, media and seekable animations into deterministic MP4 videos", built for agents as well as people. The renderer "seeks each frame in headless Chrome and encodes the result with FFmpeg". It requires Node.js 22.19+ and FFmpeg. It supports local, Docker, cloud and AWS Lambda rendering. The README says nothing about CPU vs GPU. — [GitHub: heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- **Revideo** (github.com/redotvideo/revideo): about 4.3k stars, MIT. It offers a headless `renderVideo()` API, a CLI render endpoint, parallel rendering across workers, and serverless use (e.g. Google Cloud Run). It has `<Audio/>` and `<Video/>` components with frame-accurate sync and audio export. It "borrows concepts from Remotion and Rive". At fetch time it had 1,143 commits, 56 open issues and no deprecation notice. The last-commit date was not visible. — [GitHub: redotvideo/revideo](https://github.com/redotvideo/revideo)
- **Remotion** (github.com/remotion-dev/remotion): about 80.7k stars. It has a "special license" and needs a company license in some cases. — [GitHub: remotion-dev/remotion](https://github.com/remotion-dev/remotion)
  - Under the free license, the eligible users are individuals, for-profits with up to 3 employees, non-profits, and anyone evaluating it. Free and Company licenses have the same features. The license says it "will slightly change" in Remotion 5.0. — [Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md); [Remotion license FAQ](https://www.remotion.dev/docs/license/faq.md)
  - Remotion has a whisper.cpp captions helper ("convert to captions") and a TikTok-style captions template. — [remotion.dev convert-to-captions](https://remotion.dev/docs/install-whisper-cpp/convert-to-captions); [Remotion TikTok template](https://remotion.dev/templates/tiktok)
- **editly** (github.com/mifi/editly): about 5.7k stars, MIT. Edits are defined as JSON5 or JS specs. It supports any gl-transitions transition, custom canvas, Fabric.js and GLSL shader layers, and `audioNorm` (ffmpeg dynaudnorm) for ducking and normalization. It needs Node and ffmpeg/ffprobe on PATH, and on Linux headless-gl may need extra system dependencies. The author says it is "maintained by me alone". At fetch time it had 74 open issues. — [GitHub: mifi/editly](https://github.com/mifi/editly)
- **auto-editor** (github.com/WyattBlue/auto-editor): about 6.5k stars, Unlicense (public domain), written in Nim. It cuts silence or dead space by audio loudness, or by motion. `--margin` has a 0.2 s default. It exports timelines for Premiere (XML), DaVinci Resolve, Final Cut Pro, Shotcut and Kdenlive, plus CMX 3600 EDL. — [GitHub: WyattBlue/auto-editor](https://github.com/WyattBlue/auto-editor)

### Inferences
- With 4 CPUs and no GPU, browser frame-seeking renderers (HyperFrames, Revideo, Remotion) spend most of their time screenshotting each frame in Chromium. A 6-minute, 30 fps video is about 10,800 frames. Expect render time to be much longer than real time. Keep scenes to plain DOM, Canvas2D or WebGL that SwiftShader can handle, and render scenes in parallel as separate chunks, then concatenate them with ffmpeg.
- License fit: HyperFrames (Apache-2.0) and Revideo (MIT) are true open source. Remotion is source-available. It is free for an individual creator or a company of 3 or fewer, but it is not OSI-licensed.
- Recommended split:
  - Visuals as code-rendered segments (HTML/Canvas/WebGL via HyperFrames or Revideo; Manim or Python where it fits better).
  - ffmpeg for concat, audio mix (narration + music + SFX, ducking with sidechaincompress), `loudnorm` to about -14 LUFS, and the final x264 encode.
  - MoviePy only where Python-side compositing is easier.

### Gaps
- These could not be verified in this pass because the GitHub API was blocked and the tool-call budget ran out: ffmpeg-python (kkroening) maintenance and license, VidGear, MLT `melt` scripting, Shotcut/Kdenlive project scripting, OpenShot libopenshot, and Motion Canvas. My understanding, unverified: ffmpeg-python is Apache-2.0 and largely unmaintained, MLT is LGPL, libopenshot is LGPL-3.0, and VidGear is Apache-2.0. Treat all of these as unverified.
- No benchmark was found for HyperFrames or Revideo render speed on a 4-vCPU machine without a GPU.

## 2. Narration sync: word timestamps, forced alignment, animated captions

### Takeaway
Since the narration comes from ElevenLabs, the cheapest and most exact sync source is the ElevenLabs `/with-timestamps` endpoint. It returns per-character start and end times, which can be grouped into words in a few lines of code. No speech recognition is needed. As a fallback, run faster-whisper with `word_timestamps=True` on CPU (small model, int8). For true forced alignment of a known script, use WhisperX with `--device cpu --compute_type int8` (wav2vec2 aligner). stable-ts's `align()` works for this too, but the repo was archived in May 2026.

### Cited Findings
- **ElevenLabs timestamps API**: POST `/v1/text-to-speech/{voice_id}/with-timestamps`.
  - The response has an `alignment` object with parallel arrays `characters`, `character_start_times_seconds` and `character_end_times_seconds`, plus a `normalized_alignment` object with the same shape.
  - Streaming and text-to-dialogue variants use the same schema.
  - — [ElevenLabs API ref (convert with timestamps)](https://elevenlabs.io/docs/api-reference/text-to-dialogue/convert-with-timestamps.md); [stream with timestamps](https://elevenlabs.io/docs/api-reference/text-to-speech/stream-with-timestamps.md)
- Timing is character-level only. Word timings have to be derived, as Pipecat's ElevenLabs integration does. — [Pipecat ElevenLabs TTS reference](https://reference-server.pipecat.ai/en/latest/api/pipecat.services.elevenlabs.tts.html)
- **faster-whisper** (github.com/SYSTRAN/faster-whisper): about 27.7k stars, MIT.
  - CPU benchmark on an i7-12700K with 8 threads, small model, int8, 13 min of audio: 1m42s at 1477 MB RAM, or 51s with `batch_size=8` at 3608 MB RAM.
  - Word timestamps come from `transcribe(..., word_timestamps=True)`.
  - Large-model benchmarks are GPU-only.
  - — [GitHub: SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)
- **WhisperX** (github.com/m-bain/whisperX): about 27.0k stars, BSD-2-Clause.
  - CPU mode: `--compute_type int8 --device cpu`.
  - Forced alignment uses a language-specific phoneme wav2vec2 model.
  - The "70x realtime" claim is for batched large-v2 on GPU (<8 GB VRAM). Installing Numba gives a 30–100x speedup to alignment.
  - Diarization needs a Hugging Face token.
  - — [GitHub: m-bain/whisperX](https://github.com/m-bain/whisperX)
- **stable-ts** (github.com/jianfch/stable-ts): about 2.3k stars, MIT.
  - **Archived on 2026-05-30**: "Development on this repository is indefinitely paused."
  - `align()` aligns existing plain text to audio at word level, and `align_words()` is a faster variant.
  - It has a faster-whisper backend and a `dq` dynamic-quantization option that speeds up CPU use.
  - Outputs SRT, VTT, ASS (word-level), TSV and JSON.
  - — [GitHub: jianfch/stable-ts](https://github.com/jianfch/stable-ts)
- **pycaps** (github.com/francozanardi/pycaps): 237 stars, MIT.
  - Animated word-by-word captions styled with CSS, e.g. `.word-being-narrated`.
  - The default renderer uses Playwright/Chromium. The lighter Pictex renderer needs no browser.
  - Built-in fades, pops, slides, typewriter, emoji and SFX, plus templates.
  - Uses Whisper or faster-whisper, or imports an existing SRT/VTT.
  - Described as "very alpha stage" and not on PyPI. The CPU demo is meant for clips under 60 s.
  - — [GitHub: francozanardi/pycaps](https://github.com/francozanardi/pycaps)
- Other caption repos found but not verified:
  - streylix/captify: Whisper, word-by-word or multi-word modes, zoom effects, color cycling.
  - bradsec/whispercc: Whisper + MoviePy.
  - caption-cast (PyPI): ASS karaoke highlight styles via pysubs2.
  - captions-cli: TypeScript, whisper.cpp + ffmpeg/libass.
  - A tutorial on kinetic typography with Whisper + Pillow.
  - — [captify](https://github.com/streylix/captify); [whispercc](https://awesome.ecosyste.ms/projects/github.com%2Fbradsec%2Fwhispercc); [caption-cast](https://pypi.org/project/caption-cast/); [captions-cli](https://awesome.ecosyste.ms/projects/github.com%2Fjurczykpawel%2Fcaptions-cli); [kinetic subtitles tutorial](https://the-rogue-marketing.github.io/whisper-word-level-timestamp-alignment-kinetic-subtitles/); [MoviePy discussion #2017](https://www.github.com/Zulko/moviepy/discussions/2017)

### Inferences
- Pipeline: ElevenLabs with-timestamps gives char arrays → group into words and phrases → a JSON "timeline" (word, start, end, emphasis flag) → drive the HTML scenes (kinetic type, camera punches on stressed words) and an ASS karaoke track or an in-scene caption component. This needs no speech recognition, has no CPU cost, and gives timing that is exact to the generated audio.
- If narration is produced in several chunks, the char offsets have to be shifted by each chunk's start time when the chunks are concatenated.
- A 6-minute narration through faster-whisper small int8 on 4 CPUs should take roughly 1–2 minutes, extrapolated from the 13 min / 1m42s at 8 threads benchmark. WhisperX large-v2 on CPU will be much slower. Use small or medium models on CPU.

### Gaps
- aeneas (readbeyond) and Montreal Forced Aligner were not verified this pass (status, license, Python 3.12 compatibility).
- Exact word-boundary behaviour of ElevenLabs `normalized_alignment` (numbers and abbreviations expanded) should be tested empirically.

## 3. Audio-reactive visualizers

### Takeaway
Butterchurn (MIT, WebGL2 port of Milkdrop) can run inside the same headless-Chromium render path. It is driven by Web Audio, though, so deterministic offline frame-by-frame rendering is not documented and would need a custom audio feed. projectM (LGPL-2.1) has a GStreamer plugin for offline rendering, but it needs OpenGL, so on a GPU-less container it would need Mesa llvmpipe. The most reliable CPU route is to precompute features with librosa (onsets, RMS, spectral bands per frame), export them as JSON, and drive custom shaders or Canvas from that data.

### Cited Findings
- **Butterchurn** (github.com/jberg/butterchurn): about 2.0k stars, MIT.
  - "Requires the browser support WebGL 2".
  - Presets come from the separate `butterchurn-presets` package and load with `loadPreset(preset, blendSeconds)`.
  - Audio comes in through `connectAudio(audioNode)` and frames are drawn with `render()`.
  - The README does not cover offline or deterministic rendering.
  - — [GitHub: jberg/butterchurn](https://github.com/jberg/butterchurn)
- **projectM** (github.com/projectM-visualizer/projectm): about 4.7k stars, LGPL-2.1.
  - "Only really depends on OpenGL" and renders to a context or a texture.
  - The listed frontends include a "GStreamer plugin for offline rendering" (gst-projectm).
  - — [GitHub: projectM-visualizer/projectm](https://github.com/projectM-visualizer/projectm)

### Inferences
- In headless Chromium without a GPU, WebGL2 usually runs through SwiftShader, which works but is slow. Butterchurn presets at 1080p could take seconds per frame. Use them only for short music-driven bursts, render at 720p and upscale, or use them as textures.
- Deterministic approach: decode the audio, compute the per-frame FFT in Node or Python ahead of time, and feed it to the visualizer per seeked frame instead of from a live AnalyserNode. This needs a small patch or wrapper.

### Gaps
- librosa and wav2bar were not fetched this pass. As I understand it, librosa is ISC-licensed and CPU-native, but this is unverified.
- No source confirmed that Butterchurn or projectM can run headless on a machine without a GPU.

## 4. "Faceless YouTube" automation repos: what is reusable, and why outputs look generic

### Takeaway
These projects all follow the same pattern: an LLM writes the script, TTS reads it, a whisper or TTS-timestamp step makes the captions, stock footage comes from Pexels or Pixabay, and MoviePy or Remotion assembles it. The look is generic because the visuals are keyword-matched stock clips with uniform caption templates. Worth reusing: the subtitle-timing code, the config and batch plumbing, and short-video-maker's Remotion composition and caption logic (MIT, archived). Skip the stock-footage modules entirely.

### Cited Findings
- **MoneyPrinterTurbo** (github.com/harry0703/MoneyPrinterTurbo): about 150.1k stars, MIT.
  - Footage comes from Pexels, Pixabay and Coverr, local uploads, or AI video providers.
  - Subtitles: `edge` (TTS timestamps, the default, no GPU) or `whisper` (local faster-whisper; large-v3 is about 3 GB, large-v3-turbo about 1.6 GB).
  - Entry points: WebUI, API, CLI and agent, with batch JSON/JSONL runs.
  - The bundled background music in `resource/songs` comes from YouTube videos, and the README warns to remove it if it infringes rights.
  - — [GitHub: harry0703/MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo)
- **ShortGPT** (github.com/RayVentura/ShortGPT): about 8.3k stars, MIT.
  - Its EditingEngine uses an "Editing Markup Language"/JSON block design so that LLMs can drive edits.
  - Uses MoviePy for rendering, ElevenLabs for voice and Pexels for footage.
  - At fetch time it had 74 open issues. The last activity date was not visible.
  - — [GitHub: RayVentura/ShortGPT](https://github.com/RayVentura/ShortGPT)
- **short-video-maker** (github.com/gyoridavid/short-video-maker): about 1.5k stars, MIT.
  - **Archived on 2026-12-01.**
  - Stack: Remotion + Kokoro TTS + whisper.cpp captions + Pexels + FFmpeg, exposed as REST and MCP server.
  - Needs at least 2 vCPU, 3–4 GB RAM and 5 GB disk. Remotion and Kokoro are CPU-heavy, and only whisper.cpp benefits from CUDA.
  - Because it runs on Remotion, its MIT code still depends on the Remotion license terms.
  - — [GitHub: gyoridavid/short-video-maker](https://github.com/gyoridavid/short-video-maker)

### Inferences
- Why they look generic:
  - Visuals are chosen by keyword search over stock libraries, so they are literal and repetitive and unrelated to each other.
  - There is no visual through-line or motif.
  - Every project uses the same caption template (centered bold word pop).
  - Cuts are timed to sentence boundaries rather than to emphasis and beats.
  - There is no sound design apart from a single music bed.
- For a "crazy, curious, cinematic" feel, the parts worth reusing are the timing data model and the batch plumbing. The visual layer should be bespoke generative scenes keyed to word timestamps, with SFX hits on cuts and reveals.

### Gaps
- FujiwaraChoki/MoneyPrinter (the original), Text-To-Video-AI and similar repos were not checked.

## 5. Sound-design helpers: open SFX libraries and licenses

### Takeaway
Freesound filtered to CC0 gives SFX with no attribution and commercial use allowed. Freesound's CC-BY sounds also allow commercial use but need a credit. Avoid CC-BY-NC for monetized YouTube. The Sonniss GDC bundles are free and royalty-free, allow sync to video, and need no attribution. Since 2024 they forbid use for AI training, which does not apply to using them in a video.

### Cited Findings
- Freesound uses three licenses: CC0 (no attribution, commercial use OK), CC BY (credit required, commercial use OK) and CC BY-NC (no commercial use). Searches can be filtered by license, and Freesound can generate an attribution list. Most of this comes from forum and third-party sources, so check the Freesound FAQ. — [Freesound FAQ](https://freesound.org/help/faq); [Wikipedia: Freesound](https://en.Wikipedia.com/wiki/Freesound); [Freesound forum](https://freesound.org/forum/legal-help-and-attribution-questions/38292)
- Sonniss GDC bundles:
  - Commercial use is allowed, with no attribution and no royalties. — [Freesound forum quoting Sonniss](https://freesound.org/forum/legal-help-and-attribution-questions/42190)
  - The 2023 license allows synchronization with audio and visual projects. — [GDC 2023 License.pdf (mirror)](https://scrubby.duckdns.org/Sonniss.com%20-%20GDC%202023%20-%20Game%20Audio%20Bundle/License.pdf)
  - From 2024 the license bars AI-model training. — [Bedroom Producers Blog 2024](https://bedroomproducersblog.com/2024/06/27/sonniss-gdc-2024/)
  - The GDC 2026 bundle is 347+ files, 7.47 GB, free. — [Bedroom Producers Blog 2026](https://bedroomproducersblog.com/2026/03/16/sonniss-gdc-2026-bundle/); [rekkerd.org](https://rekkerd.org/sonniss-releases-gdc-2026-game-audio-bundle/)
  - The official license text is at sonniss.com/gdc-bundle-license and was not opened.

### Inferences
- Keep an attribution manifest per asset (source URL, license) generated during the build, so YouTube descriptions can be filled automatically.
- Sonniss bundles are not "open source" in the OSI sense. They are royalty-free proprietary licenses, which is fine for this use.
- ElevenLabs Sound Effects, available via MCP in this session, is an alternative source, but it is not open source.

### Gaps
- The current Sonniss license wording was not read directly. The Freesound API's terms for automated download were not checked.

## 6. Summary table (stars as shown on github.com, Dec 2026)

| Tool | URL | Stars | License | CPU-only | Status 2026 |
|---|---|---|---|---|---|
| HyperFrames | github.com/heygen-com/hyperframes | ~111.5k | Apache-2.0 | Yes (headless Chrome + FFmpeg); speed not documented | Active |
| Remotion | github.com/remotion-dev/remotion | ~80.7k | Remotion License (free ≤3 employees; not OSI) | Yes, CPU-heavy | Active |
| Revideo | github.com/redotvideo/revideo | ~4.3k | MIT | Yes | Last-commit date not shown |
| MoviePy v2 | github.com/Zulko/moviepy | ~15.4k | MIT | Yes; slower than raw ffmpeg | Lightly maintained |
| editly | github.com/mifi/editly | ~5.7k | MIT | Yes; needs headless-gl | Single maintainer |
| auto-editor | github.com/WyattBlue/auto-editor | ~6.5k | Unlicense | Yes | Active |
| faster-whisper | github.com/SYSTRAN/faster-whisper | ~27.7k | MIT | Yes (int8; small 13 min in 51s–1m42s, 8 threads) | Active |
| WhisperX | github.com/m-bain/whisperX | ~27.0k | BSD-2-Clause | Yes (int8), headline speed needs GPU | Active |
| stable-ts | github.com/jianfch/stable-ts | ~2.3k | MIT | Yes (`dq`) | Archived 2026-05-30 |
| pycaps | github.com/francozanardi/pycaps | 237 | MIT | Yes (Playwright); alpha | Active dev claimed |
| Butterchurn | github.com/jberg/butterchurn | ~2.0k | MIT | WebGL2 via SwiftShader only (slow) | Unclear |
| projectM | github.com/projectM-visualizer/projectm | ~4.7k | LGPL-2.1 | Needs OpenGL (llvmpipe) | Unclear |
| MoneyPrinterTurbo | github.com/harry0703/MoneyPrinterTurbo | ~150.1k | MIT | Yes | Active |
| ShortGPT | github.com/RayVentura/ShortGPT | ~8.3k | MIT | Yes | Unclear |
| short-video-maker | github.com/gyoridavid/short-video-maker | ~1.5k | MIT (+Remotion terms) | Yes | Archived 2026-12-01 |
