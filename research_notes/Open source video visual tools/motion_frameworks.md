# Open-source code-driven animation and motion-graphics frameworks for rendering full videos (as of Dec 2026)

Context: a 6-minute AI-agent wedding story. The first half is cute and dreamy (music box, orbs, pixel art, fairy lights); the second half is eerie (glitch, VHS grain, scrambled text, collapse). It needs chat bubbles, counters, particles and transitions synced to a voiceover. The target is a Linux container with 4 CPUs, no GPU, Node, Python and headless Chromium with Playwright.

Method note: the GitHub API (`gh api` and api.github.com) was blocked in this session. Star counts come from WebFetch of the GitHub HTML pages. remotion.dev and img.ly could not be fetched (DNS blocked by the session network allowlist), so Remotion facts come from search-result summaries of the official remotion.dev pages.

## Which frameworks are strongest as of 2026, and what are their repo facts (stars, license, activity, language, rendering)?

### Takeaway
The browser-based "HTML/React/TS -> headless Chrome -> FFmpeg" frameworks run best on a CPU-only Linux box: HyperFrames (Apache-2.0), Remotion (source-available), and Revideo (MIT). HyperFrames and Revideo are fully open and actively developed in 2026. Remotion is the most mature, but its license is not OSI-open: it is free only for individuals and companies of up to 3 people. Motion Canvas has been mostly dormant since Feb 2025. Manim (Python, MIT) works on CPU but has a math-explainer look. Blender bpy works headless on CPU only with Cycles, which is slow; EEVEE needs OpenGL/GPU.

### Cited Findings

**HyperFrames (HeyGen), new in 2026**
- github.com/heygen-com/hyperframes, Apache 2.0. The page showed ~111k stars, 10.4k forks and 9,482 commits on main (the star count looks unusually high for a 2026 project; verify before quoting) — [GitHub](https://github.com/heygen-com/hyperframes)
- "The renderer seeks each frame in headless Chrome and encodes the result with FFmpeg." Output is deterministic. It requires Node 22.19+ and FFmpeg, and renders locally, in Docker, via `hyperframes cloud render`, or on AWS Lambda. The page says nothing about a GPU requirement — [GitHub](https://github.com/heygen-com/hyperframes)
- Compositions are written in HTML/CSS/JS rather than React. It has animation adapters for GSAP, CSS, Lottie, Three.js, Anime.js, WAAPI or a custom runtime, plus a `@hyperframes/shader-transitions` package for WebGL shader transitions — [GitHub](https://github.com/heygen-com/hyperframes)
- It is built for AI coding agents and is described as "inspired by Remotion — we used Remotion at HeyGen in production." Sources disagree on the open-source date (March 10 vs. mid-April 2026) — [HeyGen docs](https://www.heygen.com/docs/hyperframes-overview); [DEV review](https://dev.to/andrew-ooo/hyperframes-review-heygens-html-to-video-for-ai-agents-170i); [landscape listing](https://landscape.jimmysong.io/projects/hyperframes/)
- Roundups in 2026 cite it as the most popular free Remotion alternative — [opensourcealternatives.to](https://www.opensourcealternatives.to/item/hyperframes); [autoae roundup](https://autoae.online/blog/open-source-remotion-alternatives-2026)

**Remotion**
- github.com/remotion-dev/remotion, ~80.7k stars and 7.1k forks. Per the README, "Remotion has a special license and requires obtaining a company license in some cases." Videos are written in React — [GitHub](https://github.com/remotion-dev/remotion)
- License: free for individuals and companies of up to three people. Eligibility counts total company headcount, not Remotion users. A company license costs $25/month per "creator" seat, or $0.01 per render with a $100/month minimum. Enterprise has a $500/month minimum. Third-party blogs state the threshold slightly differently ("under 4") — [Remotion pricing](https://www.remotion.dev/docs/license/pricing); [License FAQ](https://www.remotion.dev/docs/license/faq); [Spotsaas](https://www.spotsaas.com/blog/remotion-review)
- No source said Remotion restricts monetized YouTube content specifically. The restriction is about company size and use, not the output. A solo creator or a team of 3 or fewer can use it free — [Remotion pricing](https://www.remotion.dev/docs/license/pricing)
- Rendering uses headless Chromium (default `headless-shell`) and FFmpeg via Node APIs, Lambda, Vercel or client-side rendering — [GitHub](https://github.com/remotion-dev/remotion); [Remotion GPU doc](https://www.remotion.dev/docs/gpu)
- Showcase: https://remotion.dev/showcase — [GitHub](https://github.com/remotion-dev/remotion)

**Revideo**
- github.com/redotvideo/revideo, MIT, ~4.3k stars, 1,143 commits. It is TypeScript and a fork of Motion Canvas. It renders headless via `renderVideo()` or a CLI render endpoint, "anywhere Node and a headless browser run" — [GitHub](https://github.com/redotvideo/revideo)
- It was forked because Motion Canvas maintainers considered video features such as audio "out of scope" — [HN thread mirror](https://web-tau-bice-50.vercel.app/item/40113063)
- Active: the latest commits are from Jul 9–15, 2026 (#387–#397) — [GitHub commits](https://github.com/redotvideo/revideo/commits/main)

**Motion Canvas**
- github.com/motion-canvas/motion-canvas, MIT, ~21.5k stars, TypeScript, with a real-time preview editor. The README says it is designed to "synchronize them with voice-overs" — [GitHub](https://github.com/motion-canvas/motion-canvas)
- Mostly dormant: the latest commit is Jul 2, 2026, and the one before it is Feb 16, 2025 — [GitHub commits](https://github.com/motion-canvas/motion-canvas/commits/main)

**Manim (Community Edition)**
- github.com/ManimCommunity/manim, MIT (dual copyright 3b1b / community), ~44.6k stars, Python, "for creating mathematical animations" — [GitHub](https://github.com/ManimCommunity/manim)

**Twick**
- github.com/ncounterspecialist/twick, ~552 stars, TypeScript/React SDK for building timeline video editors. **License: Sustainable Use License v1.0 (source-available, not OSI).** It allows commercial use and self-hosting, but reselling or redistributing it as an SDK needs a separate license — [GitHub](https://github.com/ncounterspecialist/twick)
- Two render paths: browser export (`@twick/browser-render`, WebCodecs + FFmpeg.wasm, Chrome/Edge only) and server export (`@twick/render-server`, Node + Puppeteer + FFmpeg). Built on Fabric.js — [GitHub](https://github.com/ncounterspecialist/twick)

**editly**
- github.com/mifi/editly, MIT, ~5.7k stars, Node + ffmpeg/ffprobe, maintained by a single person. It uses headless-gl (OpenGL) for GL features; Linux "may require some extra steps," and a "gl returning null" error is documented — [GitHub](https://github.com/mifi/editly)

**Theatre.js**
- Apache 2.0, ~11.8k stars. A mirror listing shows the last push to the main repo on 2024-08-14. There is no built-in video export, though community gists step the rAF driver frame by frame into a WebM muxer — [Theatre.js GitHub](https://github.com/theatre-js/theatre); [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Ftheatre-js%2Ftheatre); [gist](https://gist.github.com/akre54/c066717f5f0e77c008e83b3377c8ec31)

**p5.js / three.js plus frame capture**
- timecut (github.com/tungs/timecut): Node + Puppeteer, records pages using **virtual time**, so slower-than-realtime capture still gives smooth output. Defaults to 60fps. Has an experimental canvas-capture mode that reads canvas pixels, with an "immediate" option for WebGL — [GitHub](https://github.com/tungs/timecut)
- puppeteer-capture uses Chrome's HeadlessExperimental domain for deterministic frames, but has low adoption (~16 weekly downloads) and reports of crashes with some Chrome versions — [GitHub](https://github.com/alexey-pelykh/puppeteer-capture)
- CCapture.js captures canvas at a fixed framerate when called from the render loop — [GitHub fork](https://github.com/cuvner/ccapture.js)

**Blender + bpy**
- Headless `blender -b` needs no display. Force CPU with `-E CYCLES ... -- --cycles-device CPU`. EEVEE needs OpenGL and crashes on headless servers ("Unable to open a display") unless you use Xvfb or Mesa. Grease pencil objects also need OpenGL even inside Cycles renders — [Blender manual](https://docs.blender.org/manual/en/3.4/advanced/command_line/render.html); [Blender issue #77339](https://projects.blender.org/blender/blender/issues/77339); [devtalk](https://devtalk.blender.org/t/blender-2-8-unable-to-open-a-display-by-the-rendering-on-the-background-cycles/8607)

**Newer or lesser-known names**
- MotionForge (React, claims MIT, "no commercial license needed," WebCodecs export), Rendiv and Rendervid (JSON templates) appear mostly in listings and promotional blogs. Verify their licenses and activity before use — [MotionForge GitHub](https://github.com/codedbytahir/motionforge); [GitHub topic remotion-alternative](https://github.com/topics/remotion-alternative); [flowhunt on Rendervid](https://www.flowhunt.io/blog/rendervid-free-remotion-alternative-ai-video-generation/)

### Inferences
- For this project on this container, the top picks are **HyperFrames** (Apache-2.0, any HTML/CSS/GSAP/Three.js/shader, headless Chrome) and **Remotion** (most mature, free if the user is a solo creator or company of 3 or fewer). **Revideo** is the MIT, TypeScript, generator-style alternative with real audio support.
- Avoid Motion Canvas as a base (stale, and audio export was historically weak, which led to the Revideo fork). Avoid Theatre.js as a renderer (no export, unmaintained); its value is as a keyframe editor. Avoid editly for the main build: headless-gl is fragile without a GPU and the output looks like a slideshow.
- An equally viable DIY route: p5.js, three.js or raw canvas/GLSL driven frame by frame through Playwright (screenshot or canvas `toDataURL` per frame), piped to FFmpeg. This gives full stylistic control and uses tools that are already installed.

### Gaps
- Exact star counts and last-commit dates for Remotion, Manim, editly, Twick, p5.js, three.js, CCapture, canvas-sketch, Lottie and Rive could not be confirmed because the GitHub API was blocked.
- Full Remotion LICENSE.md text could not be fetched (remotion.dev blocked).
- The HyperFrames star count (~111k) is surprising and unverified independently.
- No source compared render speeds on a 4-CPU, no-GPU machine.

## How well does each support audio sync, captions, 3D, shaders and particles, and do any need a GPU?

### Takeaway
None of the browser-based tools strictly needs a GPU. Without one, Chromium falls back to software WebGL (SwiftShader/ANGLE). This works but is slow, so heavy shaders and particle counts must stay modest. Audio sync is first-class in Remotion, Revideo and HyperFrames, and in Manim via manim-voiceover. Remotion has the richest built-in 3D/Lottie/Rive integrations, while HyperFrames offers GSAP, Three.js, Lottie and shader transitions through adapters.

### Cited Findings
- Remotion: headless Chromium disables the GPU, which slows rendering. On no-GPU machines use `--gl=swangle` (the Lambda default). Remotion 5.0 auto-enables WebGL/WebGPU and falls back to software without needing the flag — [Remotion GPU](https://www.remotion.dev/docs/gpu); [WebGL2 troubleshooting](https://www.remotion.dev/docs/troubleshooting/webgl2-context); [gl options](https://www.remotion.dev/docs/gl-options)
- Generic Chromium on a GPU-less server: `--use-angle=gl` routes WebGL through Mesa llvmpipe instead of SwiftShader, and `--disable-gpu` forces SwiftShader. Without an X display, WebGL can silently fall back to 2D, "wrong but plausible" — [Microlink blog](https://microlink.io/blog/webgl-without-a-gpu)
- Remotion integrations: `@remotion/three` (React Three Fiber 3D), `@remotion/lottie` (seeks via lottie-web `goToAndStop`, though some expressions may not render deterministically), and `@remotion/rive` (`RemotionRiveCanvas`) — [Remotion API](https://www.remotion.dev/docs/api); [Lottie doc](https://www.remotion.dev/docs/lottie); [Rive doc](https://www.remotion.dev/docs/rive/)
- HyperFrames: `<audio>` elements with timing and volume attributes, audio mixing in the producer package, captions and kinetic captions (a "Captions on your video" showcase), adapters for GSAP, Three.js, Lottie and Anime.js, and WebGL shader transitions — [GitHub](https://github.com/heygen-com/hyperframes)
- Revideo: `<Video/>` and `<Audio/>` components "with audio export and frame-accurate synchronization" — [GitHub](https://github.com/redotvideo/revideo)
- Manim: manim-voiceover wraps animations in `with self.voiceover(...)` and passes the audio duration to the animation. Word-level triggers ("bookmarks") work via Whisper, even on recorded audio, so an external voiceover file can drive timing — [Manim voiceover docs](https://voiceover.manim.community/en/stable/); [GitHub](https://github.com/sueskind/manim-voiceover)
- editly: multiple audio tracks, crossfade, ducking, subtitle and title layers, `gl` layers for custom GLSL, `canvas`/`fabric` custom JS layers, and any gl-transitions.com transition — [GitHub](https://github.com/mifi/editly); [gl-transitions gallery](https://gl-transitions.com/gallery)
- Blender: full 3D, particles and compositor (glare, grain, lens distortion), but CPU-only Cycles is the only reliable headless path — [Blender manual](https://docs.blender.org/manual/en/3.4/advanced/command_line/render.html)

### Inferences
Mapping the project's needs:
- **Typing chat bubbles, counters, scrambled text:** trivial in any DOM-based tool (Remotion, HyperFrames, Revideo). Use per-frame interpolation of string length and numbers.
- **Particles and fairy lights (cute half):** use 2D canvas particles drawn deterministically per frame with a seeded RNG. This is much cheaper on CPU than WebGL.
- **Glitch, VHS, CRT, security-cam effects (eerie half):** use a full-screen GLSL fragment shader (chromatic aberration, scanlines, noise, tracking jitter). A single-pass shader at 1080p via SwiftShader is feasible but slow. Alternatively, apply VHS/grain in FFmpeg post-processing (`noise`, `rgbashift`, `geq` filters), which is CPU-native and fast.
- **Pixel-art world:** canvas with `imageSmoothingEnabled=false` and a low internal resolution, upscaled with nearest-neighbour. This is cheap.
- **Voiceover sync:** get word timestamps (ElevenLabs returns character/word alignment, or run Whisper) and key every scene to those timestamps in a JSON timeline. All three main frameworks can consume this.
- Expect a 6-minute 1080p30 video (~10,800 frames) to take tens of minutes to hours on 4 CPUs if WebGL runs in software. Rendering at 720p and upscaling, or limiting shaders to the eerie section, reduces the cost.

### Gaps
- There are no published benchmarks of SwiftShader render time per frame for any of these frameworks.
- Whether HyperFrames' shader-transitions package has CPU-fallback caveats is not documented in the README.

## Which repos have showcase examples with a distinctive, non-generic look?

### Takeaway
Official galleries exist for Remotion, HyperFrames and editly's gl-transitions. Most framework showcases skew toward explainers, SaaS promos and captioned shorts, so a distinctive look has to come from custom shaders and pixel art layered on top, not from templates.

### Cited Findings
- Remotion showcase: https://remotion.dev/showcase — [GitHub](https://github.com/remotion-dev/remotion)
- HyperFrames examples: https://hyperframes.heygen.com/examples. Catalog of ~450 blocks installable as editable source via `npx hyperframes add`: https://hyperframes.heygen.com/catalog — [GitHub](https://github.com/heygen-com/hyperframes)
- gl-transitions gallery (usable in editly, or as GLSL elsewhere): https://gl-transitions.com/gallery — [editly GitHub](https://github.com/mifi/editly)
- Twick examples: https://ncounterspecialist.github.io/twick/docs/packages/examples/ — [Twick docs](https://ncounterspecialist.github.io/twick/docs/packages/examples/)
- Motion Canvas docs and examples package: https://motioncanvas.io — [GitHub](https://github.com/motion-canvas/motion-canvas)

### Inferences
- The most unique look comes from a hybrid. Use Remotion or HyperFrames for the timeline, text, bubbles and audio sync. Use custom canvas/GLSL layers for the pixel-art world, glowing orbs and the eerie shader. Finish with an FFmpeg filter pass for VHS grain and CRT.
- The gl-transitions GLSL sources can be reused inside Remotion/HyperFrames WebGL layers for glitchy scene changes.

### Gaps
- The showcase pages were not crawled in detail (remotion.dev and other hosts blocked), so there is no curated list of specific "non-generic" showcase entries.
- No reliable source was found for a Manim or Blender showcase in a cute or horror narrative style.
