# Open-source alternatives to Remotion for programmatic video (as of Dec 2026)

Method note: the GitHub REST API and several hosts (shotstack.io, dev.to, mintlify.com) were blocked in this session. Star counts come from WebFetch captures of GitHub repo pages taken 2026-12-15. Latest-version and date data come straight from the npm registry and PyPI JSON APIs, queried 2026-12-15, which is the most reliable maintenance signal here. GitHub "last commit" dates could not be retrieved.

## Comparison table

| Tool | License | Language | Render approach | Needs browser / GPU? | Stars (Dec 2026) | Latest package release (registry) | Maintenance read |
|---|---|---|---|---|---|---|---|
| Remotion (baseline) | Custom "SEE LICENSE IN LICENSE.md" (source-available, company license required above a size threshold) | TS/React | Headless Chromium screenshots each frame, then FFmpeg | Chromium, no GPU needed | n/a | remotion 4.0.550, 2026-12-14 | Very active |
| HyperFrames (HeyGen) | Apache-2.0 | HTML/CSS/JS, Node CLI | Headless Chrome seeks each frame (Puppeteer), then FFmpeg | Chrome, no GPU | ~106k (as shown on page; unusually high, verify) | hyperframes 0.10.46, 2026-12-15 | Very active (new in 2026) |
| Revideo | MIT | TypeScript | Motion Canvas fork; headless browser; parallel workers | Headless browser, no GPU | 4.3k | @revideo/core 0.11.0, 2026-07-10 | Alive but slow; repo moved to midrender/revideo |
| Motion Canvas | MIT | TypeScript | Canvas2D in browser; editor-centric export | Browser | 21.1k | @motion-canvas/core 3.17.2, 2024-12-14 | STALE: no npm release in ~2 years |
| MoviePy v2 | MIT | Python | numpy frames, piped to FFmpeg | CPU only | 15.3k | moviepy 2.2.1, 2025-05-21 | Low activity, "Maintainers wanted!" |
| Manim Community | MIT | Python | Cairo (CPU) or OpenGL, then FFmpeg | CPU (Cairo) | 44.2k | manim 0.22.1, 2026-10-27 | Active |
| Editly | MIT | Node (JSON/JS spec) | FFmpeg plus headless-gl, canvas, Fabric.js | headless-gl (Mesa/software works with extra deps) | 5.7k | editly 0.14.2, 2022-12-23 (npm) | STALE releases, one maintainer |
| FFCreator | MIT | Node | node-canvas plus headless-gl (WebGL), then FFmpeg | Needs `xvfb-run` on headless Linux | 3.2k | ffcreator 7.5.8, 2024-07-27 | STALE: 177 open issues |
| Etro | GPL-3.0 (copyleft) | TypeScript | Browser canvas plus GLSL; real-time `record()` only | Browser (etro-node wrapper exists) | ~1.2k | etro 0.14.1, 2026-08-12 | Slow but alive |
| Diffusion Studio core | MPL-2.0, plus a watermark; paid key to remove it | TypeScript | Browser WebCodecs plus Canvas2D | Browser only, no server-side rendering | 1.3k | @diffusionstudio/core 4.0.3, 2025-11-30 | Uncertain, no 2026 npm release |
| Twick | Sustainable Use License v1.0 (source-available, not OSI) | TS/React | Browser (WebCodecs, ffmpeg.wasm) or server (Puppeteer plus FFmpeg) | Chromium | 552 | @twick/video-editor 0.15.31, 2026-05-07 | Active, small |
| Shotstack | Commercial SaaS, NOT OSS | REST/JSON API | Cloud render | n/a | n/a | n/a | Commercial |
| PyAV | BSD-3-Clause | Python | libav bindings (encode/decode/mux) | CPU | n/a | av 19.1.0, 2026-12-12 | Active |
| VidGear | Apache-2.0 | Python | FFmpeg/OpenCV wrapper (WriteGear etc.) | CPU | n/a | vidgear 0.4.0, 2026-12-13 | Active |

## License and commercial restrictions

### Takeaway
Permissive options: Revideo, Motion Canvas, MoviePy, Manim, Editly, FFCreator (MIT) and HyperFrames, VidGear (Apache-2.0). Etro is GPL-3.0. Diffusion Studio adds a watermark unless you buy a key. Twick is source-available (SUL) with redistribution limits. Shotstack is a paid SaaS.

### Cited Findings
- HyperFrames is Apache 2.0, described as "free and open source with no per-render fees" — [GitHub heygen-com/hyperframes](https://github.com/heygen-com/hyperframes)
- Revideo is MIT and now "the engine behind Midrender" — [GitHub midrender/revideo](https://github.com/midrender/revideo); [README](https://raw.githubusercontent.com/midrender/revideo/main/README.md)
- Motion Canvas is MIT — [GitHub](https://github.com/motion-canvas/motion-canvas)
- MoviePy is MIT — [GitHub](https://github.com/Zulko/moviepy); Manim is MIT (3b1b LLC plus Manim Community Developers) — [GitHub](https://github.com/ManimCommunity/manim)
- Editly is MIT — [GitHub](https://github.com/mifi/editly); FFCreator is MIT — [GitHub](https://github.com/tnfe/FFCreator)
- Etro is GPL-3.0 — [GitHub](https://github.com/etro-js/etro); the npm registry also lists GPL-3.0 — [npm etro](https://registry.npmjs.org/etro)
- Diffusion Studio core is MPL-2.0, but the engine is free only if the output keeps the "Made with Diffusion Studio" watermark. Removing it needs a one-time, non-shareable license key — [GitHub diffusionstudio/core](https://github.com/diffusionstudio/core)
- Twick uses the Sustainable Use License v1.0: free for commercial application use and self-hosting, but it "cannot be sold, rebranded, or redistributed as a standalone SDK or developer tool". SaaS resale requires contacting the vendor — [GitHub ncounterspecialist/twick](https://github.com/ncounterspecialist/twick)
- The npm registry lists Remotion's license as "SEE LICENSE IN LICENSE.md" (not an OSI license) — [npm remotion](https://registry.npmjs.org/remotion)
- Shotstack pricing: $0.30/min pay-as-you-go (with a $75 one-time fee), or a $39/mo subscription for about 200 minutes (about $0.20/min). Plans are capped at 1080p/60fps — [shotstack.io/pricing (search capture)](https://www.shotstack.io/pricing); [APIs.io](https://apis.io/plans/shotstack/shotstack-plans-pricing/). Third-party tier claims conflict — [Wireflow](https://www.wireflow.ai/blog/shotstack-pricing)
- PyAV is BSD-3-Clause and VidGear is Apache-2.0 (PyPI metadata) — [PyPI av](https://pypi.org/pypi/av/json); [PyPI vidgear](https://pypi.org/pypi/vidgear/json)

### Inferences
- For a private, in-house reel pipeline, even GPL (Etro) and SUL (Twick) would likely be fine, because nothing is redistributed. Diffusion Studio's watermark is a real cost, though.
- Remotion's specific company-license threshold (free for individuals and very small companies) comes from prior knowledge and was not re-verified this session.

### Gaps
- Could not fetch the Remotion LICENSE.md or the live Shotstack page (host blocked).

## Browser / GPU / headless container requirements

### Takeaway
The JS frameworks (HyperFrames, Revideo, Motion Canvas, Twick server, Remotion) all need headless Chromium. Editly and FFCreator need headless-gl (FFCreator needs Xvfb). Etro and Diffusion Studio are browser-only, client-side tools with no real server rendering path. Only the Python tools (MoviePy, Manim with Cairo, PyAV, VidGear) are pure CPU with no browser.

### Cited Findings
- HyperFrames "seeks each frame in headless Chrome" and encodes with FFmpeg via Puppeteer. It needs Node ≥22.19 and FFmpeg, and has no GPU requirement. Cloud and Lambda render options exist — [GitHub](https://github.com/heygen-com/hyperframes)
- HyperFrames' BeginFrame mode drives Chrome's compositor via HeadlessExperimental.beginFrame for byte-for-byte reproducible frames, and works on Linux with chrome-headless-shell — [HeyGen research: html-to-video (via search summary)](https://www.heygen.com/research/html-to-video)
- Revideo "runs anywhere Node and a headless browser run", including Google Cloud Run — [README](https://raw.githubusercontent.com/midrender/revideo/main/README.md)
- Twick's production path is `@twick/render-server` (Node, Puppeteer, FFmpeg). Browser render is Chrome/Edge only and "for prototypes and short clips" — [GitHub](https://github.com/ncounterspecialist/twick)
- Diffusion Studio is browser-based (WebCodecs plus Canvas2D). Server-side rendering is not supported, and the README points such users to Remotion — [GitHub](https://github.com/diffusionstudio/core)
- Etro is browser-based with GLSL effects. Recording is real-time, and offline rendering is "coming soon". Node use needs the separate etro-node wrapper — [GitHub](https://github.com/etro-js/etro)
- FFCreator requires node-canvas and headless-gl, and must be run under `xvfb-run` on display-less Linux — [GitHub](https://github.com/tnfe/FFCreator)
- On Linux, Editly "may require some extra steps" (headless-gl system deps). It has a "gl returning null" troubleshooting note and a Docker alternative — [GitHub](https://github.com/mifi/editly)
- MoviePy runs on Python 3.9+ on Windows/Mac/Linux and is slower than calling ffmpeg directly — [GitHub](https://github.com/Zulko/moviepy)

### Inferences
- Adding Chromium to a sandboxed CPU container is feasible (Remotion, HyperFrames and Revideo all document serverless and container deploys). It does add roughly hundreds of MB, plus sandbox flags (e.g. `--no-sandbox`) in restricted containers.

### Gaps
- No source confirms how Motion Canvas does headless export without its editor UI (historically export ran from the browser editor; Revideo's fork exists largely to add headless rendering).

## CPU rendering speed for ~60s 1080x1920

### Takeaway
No source gives a reproducible CPU benchmark for a 60s 1080x1920 reel on any of these tools. The available evidence says headless-browser renderers are slow per worker and need parallel workers. MoviePy is known to be slower than raw FFmpeg piping, especially for text overlays.

### Cited Findings
- HyperFrames: a third-party review (truncated, hardware unclear) reports a 30s 1080p render taking about 3 minutes locally versus about 25s on Remotion. HeyGen positions the headless path for determinism, not speed — [DEV Community review (via search summary; page blocked)](https://dev.to/andrew-ooo/hyperframes-review-heygens-html-to-video-for-ai-agents-170i)
- HyperFrames on 4 vCPUs: `--workers auto` launches 3 Chrome workers, cutting time about 2× versus single-worker — [Vercel template (search summary)](https://vercel.com/templates/next.js/hyperframes-on-vercel)
- A GPU-less Ubuntu server produced a 1080p HyperFrames MP4 in about 14s (composition length unstated) — [computingforgeeks (search summary)](https://computingforgeeks.com/install-hyperframes-linux/)
- Revideo's README makes no speed claims beyond parallel rendering that can "cut wall-clock time" — [README](https://raw.githubusercontent.com/midrender/revideo/main/README.md)
- MoviePy README: slower than direct ffmpeg because of heavier data import and export — [GitHub](https://github.com/Zulko/moviepy)
- MovieLite (a newer Python library, vendor benchmark, unverified): MoviePy 2.2.1 took 35.35s versus MovieLite's 7.82s on a text-overlay task, attributed to cached text rendering and Numba alpha blending — [MovieLite benchmarks (search summary; host blocked)](https://www.mintlify.com/francozanardi/movielite/resources/performance-benchmarks)
- FFCreator claims "a 5 minute video only needs 1-2 minutes" (no benchmark given) — [GitHub](https://github.com/tnfe/FFCreator)
- Editly claims to be "much faster" than ffmpeg-concat via streaming — [GitHub](https://github.com/mifi/editly)

### Inferences
- A custom numpy compositor that caches pre-rasterized caption glyphs, blends only dirty regions, and pipes rawvideo to FFmpeg (libx264) is likely at least as fast as any browser-based renderer on the same CPU. Browser renderers pay for a screenshot plus PNG/JPEG encode/decode per frame.
- The main lever is FFmpeg encode settings and avoiding per-frame Python overhead (e.g. using PyAV to encode in-process, or Numba for blending), not a framework switch.

### Gaps
- No apples-to-apples CPU benchmark for 1080x1920@30fps, 60s, exists in the sources reached. This would have to be measured in-house.

## Captions/text animation, compositing real video, audio

### Takeaway
Browser-based tools (HyperFrames, Revideo, Remotion, Twick) have the richest text animation, because CSS/canvas typography and web fonts come free. Python tools trade animation richness for direct numpy/OpenCV access. Manim is built for math explainers, not footage compositing.

### Cited Findings
- HyperFrames: `<audio>` with timing and volume is mixed during render. Animated captions are a showcased use case, with catalog blocks and a transcript/voiceover skill. It targets AI-agent authoring (Claude Code/Codex) — [GitHub](https://github.com/heygen-com/hyperframes)
- Revideo: `<Video/>` and `<Audio/>` components with audio export and "frame-accurate synchronization" — [README](https://raw.githubusercontent.com/midrender/revideo/main/README.md)
- Twick: AI caption generation via Google Vertex AI (Gemini), plus transcript-to-caption cloud functions and a timeline editor — [GitHub](https://github.com/ncounterspecialist/twick)
- Editly: text layers (title, subtitle, news-title, slide-in-text), custom canvas/Fabric.js layers, GL transitions — [GitHub](https://github.com/mifi/editly)
- FFCreator: FFText with animate.css-style effects, about 100 transitions, per-scene and global audio — [GitHub](https://github.com/tnfe/FFCreator)
- Etro: text/video/audio/image layers, GLSL effects, Web Audio. Audio effects are "coming soon" — [GitHub](https://github.com/etro-js/etro)
- Manim: described as an engine for "precise animations" for explanatory math videos. Nothing on footage compositing — [GitHub](https://github.com/ManimCommunity/manim)
- MoviePy v2: breaking API changes (`subclipped`, `with_position`, `with_volume_scaled`) — [GitHub](https://github.com/Zulko/moviepy)

### Inferences
- For word-timed karaoke-style captions, a browser renderer makes styling (strokes, shadows, emoji, per-word spring animations) far easier than Pillow. The B&W grade and OpenCV-based processing would still have to happen outside the browser, as pre- or post-processing in FFmpeg.

### Gaps
- No source gives caption-specific benchmarks or side-by-side caption quality comparisons.

## Maintenance status

### Takeaway
Active: HyperFrames, Remotion, Manim, PyAV, VidGear, Twick (small). Slow but alive: Revideo (moved to midrender org, last npm July 2026), Etro. Stale or at risk: Motion Canvas (no npm since Dec 2024), Editly (npm Dec 2022), FFCreator (July 2024), MoviePy (May 2025, "Maintainers wanted"), Diffusion Studio core (Nov 2025).

### Cited Findings
- Registry dates (queried 2026-12-15): @motion-canvas/core 3.17.2 (2024-12-14); @revideo/core 0.11.0 (2026-07-10, repo URL now github.com/midrender/revideo); editly 0.14.2 (2022-12-23); ffcreator 7.5.8 (2024-07-27); etro 0.14.1 (2026-08-12); @diffusionstudio/core 4.0.3 (2025-11-30); @twick/video-editor 0.15.31 (2026-05-07); hyperframes 0.10.46 (2026-12-15); remotion 4.0.550 (2026-12-14); moviepy 2.2.1 (2025-05-21); manim 0.22.1 (2026-10-27); vidgear 0.4.0 (2026-12-13); av 19.1.0 (2026-12-12) — [npm registry](https://registry.npmjs.org/) / [PyPI JSON API](https://pypi.org/pypi/moviepy/json)
- Revideo (Y Combinator S23) now describes itself as the engine behind Midrender, an AI motion-graphics editor. YC lists Midrender as Active with a team size of 1 (undated) — [YC Midrender](https://www.ycombinator.com/companies/midrender); [GitHub](https://github.com/midrender/revideo). The repo shows 56 open issues and 7 PRs.
- Motion Canvas: 154 open issues and 27 open PRs. No 2025–2026 release blog posts found — [GitHub](https://github.com/motion-canvas/motion-canvas); [blog](https://motioncanvas.io/blog)
- MoviePy: "Maintainers wanted!", 57 open issues and 49 open PRs — [GitHub](https://github.com/Zulko/moviepy)
- Editly is maintained by one person — [GitHub](https://github.com/mifi/editly)

### Inferences
- Revideo's "pivot" means it became the engine of a one-person AI product (Midrender). It is still MIT and receiving releases, but the bus factor is very low.

### Gaps
- Could not get GitHub commit dates or release pages (API blocked). Editly may have GitHub-only commits after its 2022 npm release.

## Would any be a real upgrade over a custom numpy compositor piping to FFmpeg?

### Takeaway
For a CPU-only Python pipeline, no framework is a clear replacement. The best incremental upgrades are PyAV (in-process encode/mux, BSD) and possibly HyperFrames as a caption/overlay-only render layer if richer typography is needed.

### Cited Findings
- (See the sections above.) MoviePy is slower than direct FFmpeg — [GitHub](https://github.com/Zulko/moviepy). HyperFrames is Apache-2.0, very active, headless Chrome, and strong on captions — [GitHub](https://github.com/heygen-com/hyperframes)

### Inferences
- MoviePy v2: a downgrade in speed and control versus the existing compositor. It only helps convenience.
- Manim: wrong tool for talking-head reels.
- Editly/FFCreator: stale, and need GL/Xvfb in the container. Not worth it.
- Etro/Diffusion Studio: browser-client-only, so unsuitable for a headless cloud container.
- Twick: aimed at building editor UIs. SUL license and Gemini caption dependency are a poor fit.
- Revideo/Motion Canvas: Revideo is viable (headless, MIT), but has a low bus factor. Motion Canvas is stale.
- HyperFrames: the most interesting 2026 option. Possible design: render the caption/overlay track as a transparent layer (or the full composite) from HTML/CSS, then keep the B&W grade and B-roll in FFmpeg. Cost: Node 22 plus Chromium in the container and likely slower renders than numpy (unverified figure: about 3 min per 30s at 1080p single-worker).
- PyAV / VidGear: drop-in improvements to the existing approach (avoid the subprocess pipe, finer control of codec/muxing and audio). PyAV is the more fundamental one.

### Gaps
- No measured comparison on this project's actual workload. A spike rendering the same 60s reel through HyperFrames versus the numpy compositor would settle it.
