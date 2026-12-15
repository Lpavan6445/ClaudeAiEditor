# Remotion (remotion.dev) for an Instagram Reel pipeline — license, cost, requirements, performance (as of 2026-12-15)

Method note: www.remotion.dev and www.remotion.pro are **blocked** by this session's network allowlist (DNS ENOTFOUND), and the GitHub REST API for remotion-dev/remotion is not enabled for this session. All docs below were read from the docs source in the public repo (`git clone` of `remotion-dev/remotion` main, `packages/docs/docs/*`, fetched 2026-12-15). Those files are what renders on remotion.dev/docs/..., so the GitHub blob links stand in for the website. Latest npm release on the research date: `remotion@4.0.550` (published 2026-12-14). Remotion 5.0 is announced but **not released** yet. I also ran a hands-on install and render test in this cloud container (4 vCPU, 15 GB RAM, Ubuntu with glibc 2.39, Node 22.23.5, no GPU). Results are labeled "[Local test]". They are first-party measurements, not published benchmarks.

Base URL for doc sources: https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/

## 1. License terms, who is free, when a Company License is needed, pricing, OSI status, recent changes

### Takeaway
Remotion is **source-available, not OSI open source**. It is free, including for commercial use and unlimited automated renders, for individuals, for-profit organizations with up to 3 people, non-profits, and anyone evaluating it. Organizations with 4 or more people need a Company License. "Remotion for Creators" costs $25/month per seat. "Remotion for Automators" costs $0.01 per render with a $100/month minimum. Enterprise has a $500/month minimum. Remotion 5.0 will count contractors and founders toward headcount and will require usage telemetry for Automators. **An individual creator making their own Reels can use it free, including a fully automated pipeline.**

### Cited Findings
- LICENSE.md, verbatim eligibility: "You are eligible to use Remotion for free if you are: an individual; a for-profit organization with up to 3 employees; a non-profit or not-for-profit organization; evaluating whether Remotion is a good fit, and are not yet using it in a commercial way." — [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- Free License allowed use: "to use the software non-commercially or commercially for the purpose of creating videos and images and to modify the software to their own liking…". Disallowed: "copy or modify Remotion code for the purpose of selling, renting, licensing, relicensing, or sublicensing your own derivate of Remotion." — [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)
- Company License: "You are required to obtain a Company License to use Remotion if you are not within the group of entities eligible for a Free License." It adds prioritized support and no extra features. — [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md); [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx) ("There is no difference in functionality between the Free License and Company License.")
- The FAQ words eligibility as "an individual, whether for personal or commercial use" and "an organization or team of individuals with up to 3 people". On automation it says: "Under the Free License, you can automate any number of renders locally or in the cloud." Free users need no account and do not have to contact Remotion. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Single-person incorporated companies are free if total headcount is 3 or less. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Non-profits are free regardless of headcount if formed primarily for charitable or other non-commercial purposes. Government bodies, educational institutions, commercial subsidiaries and trade associations need written permission. Being unprofitable does not qualify a company. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Pricing:
  - **Remotion for Creators**: $25/month per person who makes videos with Remotion (writing code, using agentic coding tools, or editing in Studio).
  - **Remotion for Automators**: $0.01 per render, $100/month minimum. Developers who build automations do not need a Creator seat.
  - If both plans are active, a combined $100/month minimum applies.
  - Source: [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- "Automation" means owning code that calls `renderMedia()`, `renderStill()`, `renderFrames()`, any Lambda, Cloud Run or Vercel render API, `renderMediaOnWeb()`, `npx remotion render`/`still`, or uses `<Player>`. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- What counts as a render:
  - 1 render is a successful video, audio, GIF or image-sequence output.
  - "Still renders don't count as renders (new as of November 2026)."
  - Studio and Player previews don't count.
  - Source: [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Manual (pre-paid) Automators billing is bought in increments of 1,000 renders ($10/month). Optional automatic billing is post-paid, exact to the cent, still $0.01 per render with a $100/month minimum, and currently only for selected customers. — [Automatic billing](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/automatic-billing.mdx)
- Enterprise License: same unit pricing, $500/month minimum. Adds custom terms, invoicing or annual payment, a private support channel, a monthly 45-minute consulting call, and the Editor Starter ("worth $600") for free. Volume discounts are considered from 100,000 renders per month. — [Enterprise](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/enterprise.mdx)
- OSI status: "Remotion is source-available software, but it is not open source software according to the Open Source Initiative's Open Source Definition." — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- A license does not cover codec patent fees (H.264, HEVC, AAC). — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Remotion is self-hosted. There is no hosted render service: "Remotion is not a hosted service." — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Telemetry: server-side rendering has no automatic telemetry. Client-side (browser) rendering has telemetry that cannot be disabled. Server-side telemetry "remains voluntary for Free License users". — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- **Recent and upcoming changes (Remotion 5.0 License, not yet in effect):**
  - Contractors, freelancers and founders will explicitly count toward headcount; the threshold is "4 or more".
  - Automators customers must set up usage reporting (telemetry) or send verifiable monthly reports.
  - Formal Terms and Conditions are introduced.
  - Users who don't accept can stay on 4.x.
  - Source: [5.0 License changes](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/5-0-changes.mdx); [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) header ("In Remotion 5.0, the license will slightly change." links to PR #3750)
- Recent improvements to the Company License, per the 5.0 page: still renders are now free; automation developers no longer need a seat; the Creators $100/month minimum was dropped, so "Remotion now starts at $25/month". — [5.0 License changes](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/5-0-changes.mdx)
- Agencies: if you deliver only finished MP4s to a client, only the agency's headcount counts. If the client owns or operates the project, headcounts are added together. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)

### Inferences
- An individual creator producing their own Instagram Reels, even monetized and fully automated in a cloud container, is covered by the Free License. No account, key or telemetry is required.
- The answer changes if the pipeline is run by or for a company with 4 or more people (counting contractors and founders under 5.0), or if an agency delivers the Remotion project itself to such a client. Automators pricing would then apply: about 100 reels/month = $1 of usage, but the $100/month minimum dominates.
- Because 5.0 tightens headcount rules and Automator telemetry, pinning to 4.x is a legitimate way to stay on current terms. Individual users are unaffected either way.

### Gaps
- Could not load the live pricing page (remotion.dev/pricing, remotion.pro). It is blocked here, and pricing.mdx renders a React `<Pricing>` component whose numbers are not in the markdown. Numbers above come from the FAQ text in the repo and may differ from any calculator display.
- PR #3750 diff could not be read (GitHub API blocked for this repo). The 5.0 changes come from the docs summary page.
- Remotion 5.0 release date unknown.

## 2. Technical requirements and fit with a sandboxed, CPU-only, network-restricted container

### Takeaway
Remotion needs Node.js plus npm packages. FFmpeg/ffprobe and a Rust "compositor" come bundled inside the npm package `@remotion/compositor-linux-x64-gnu` (about 26 MB). It also needs Chrome Headless Shell, downloaded on first use, plus about 14 Ubuntu/Debian shared libraries and glibc 2.35 or newer. Runtime network is not needed once the browser is installed.

**The catch for our allowlist:** the default browser download host is now `remotion.media`, which is blocked here. Pinning a stock Chrome version (from `storage.googleapis.com`) works. I verified this end to end in this container.

### Cited Findings
- Chrome Headless Shell is downloaded into `node_modules/.remotion/...`. The download is "not part of `npm install`. It happens the first time a browser is needed", or ahead of time via `npx remotion browser ensure` / `ensureBrowser()`. — [Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Download hosts:
  - `remotion.media` serves Remotion's default Chrome Headless Shell builds.
  - `storage.googleapis.com` serves Chrome for Testing, custom Chrome versions, and fallbacks on platforms without a Remotion build (for example Linux with glibc below 2.35).
  - For offline machines: "run `npx remotion browser ensure` while building it, for example in your Dockerfile."
  - Source: [Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Remotion's own builds include optimizations such as shared-memory frame capture, available from v4.0.534; this skips per-frame JPEG/PNG compression. Custom versions "are stock builds from Google without Remotion's optimizations." — [ensureBrowser()](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/renderer/ensure-browser.mdx); [Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Pinned Chrome versions: 158.0.8127.2 from Remotion 4.0.540, 157.0.8080.0 from 4.0.534. — [Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Headless Shell is "faster for CPU-bound video rendering, and requires less dependencies". Chrome for Testing is only for GPU-accelerated Linux setups. The docs advise against installing Chromium via apt. — [Chrome Headless Shell](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/chrome-headless-shell.mdx)
- Linux requirements:
  - glibc 2.35 or newer (Ubuntu 22.04+).
  - Alpine is "Not supported"; NixOS is not supported.
  - Ubuntu 24.04 packages: `libnss3 libdbus-1-3 libatk1.0-0 libasound2t64 libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libgbm-dev libcups2 libcairo2 libpango-1.0-0 libatk-bridge2.0-0`.
  - Source: [Linux dependencies](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/linux-dependencies.mdx)
- Recommended Dockerfile: `node:22-bookworm-slim`, then apt-install the libraries, `npm i`, `npx remotion browser ensure`, copy `src`. Multi-process Chromium on Linux has been the default since v4.0.137 and is "confirmed working" in that image. — [Docker](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/docker.mdx); [Multiple cores on Linux](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/linux-single-process.mdx)
- In headless mode Chromium disables the GPU. WebGL, video decoding, `box-shadow`, `text-shadow`, gradients, `filter: blur()`/`drop-shadow()`, `transform` and many canvas ops are GPU-accelerated and slow down on CPU-only machines. "Compute instances in the cloud do not have a GPU and may take a long time to render these effects." — [Using the GPU](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/gpu.mdx); [Performance](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/performance.mdx)
- [Local test] npm and FFmpeg:
  - `npm i remotion@4.0.550 @remotion/bundler …` failed: `No matching version found for @babel/helpers@^7.29.20`. This is probably a registry or mirror lag on a transitive dependency.
  - Pinning `4.0.540` installed fine.
  - `@remotion/compositor-linux-x64-gnu` ships `ffmpeg`, `ffprobe`, the libav* `.so` files and a `remotion` binary, so no system FFmpeg is needed.
- [Local test] Browser download:
  - Default `ensureBrowser()` crashed with `ENOTFOUND remotion.media`, and the error was not catchable by try/catch around the call.
  - `ensureBrowser({onBrowserDownload: () => ({version: '158.0.8127.2', onProgress(){}})})` downloaded `https://storage.googleapis.com/chrome-for-testing-public/158.0.8127.2/linux64/chrome-headless-shell-linux64.zip` successfully.
  - Rendering then worked by passing `browserExecutable`. The container already had the needed shared libraries.

### Inferences
- Remotion is viable in our sandboxed CPU-only container. Set it up at build time and pin a stock Chrome version from googleapis. We then lose Remotion's shared-memory capture optimization, so stock builds may render somewhat slower than Remotion's own build; I did not quantify this. The alternative is asking for `remotion.media` on the allowlist.
- Pin exact Remotion versions. Patch releases ship weekly and can bump Chrome, and the 4.0.550 install hit a dependency-resolution failure.
- The stack adds Node 22 + npm + Chromium (~hundreds of MB) next to Python. That is meaningful extra image weight and operational surface.

### Gaps
- Did not measure the speed difference between Remotion's `remotion.media` Chrome build (shared-memory capture) and the stock googleapis build, because `remotion.media` is blocked.
- Did not test the Chromium sandbox under stricter seccomp or no-user-namespace settings; it worked as root here.

## 3. Rendering speed on CPU for 1080x1920 30fps, about 60 s; concurrency; Lambda / Cloud Run

### Takeaway
On 4 vCPU without a GPU, a pure graphics and caption layer rendered at about **30 fps** (a 60 s reel in about 55 s) to H.264. Adding a decoded 1080x1920 background video with a CSS grayscale/contrast filter dropped that to about **9 fps** (a 60 s reel in about 3.3 min). Transparent overlays cost more: ProRes 4444 ran at about 14 fps and VP8 alpha WebM at about 8.5 fps.

Lambda parallelizes across many functions, with documented cost around $0.02 per 1-minute video. Cloud Run support is Alpha and "not actively being developed".

### Cited Findings
- [Local test] Setup and results:
  - Test machine: Remotion 4.0.540 with stock Chrome Headless Shell 158; 4 vCPU, 15 GB RAM, no GPU.
  - Composition: 1080x1920, 30 fps, TikTok-style 3-word caption pages; spring scale per word; active word red with gradient text fill, `-webkit-text-stroke`, and two-layer red `text-shadow` glow.

  | Test | Codec / settings | Concurrency | Frames | Time | Speed |
  |---|---|---|---|---|---|
  | Opaque | H.264 | 4 | 300 | 10.4 s | 29.0 fps |
  | Opaque | H.264 | 2 | 300 | 15.2 s | 19.7 fps |
  | Opaque, full 60 s | H.264 | 4 | 1800 | 55.3 s | 32.6 fps |
  | Transparent | ProRes 4444, PNG frames, `yuva444p10le` (output probed as `prores yuva444p12le`) | 4 | 300 | 21.7 s | 13.8 fps |
  | Transparent | VP8, `yuva420p` (alpha_mode=1) | 4 | 300 | 35.4 s | 8.5 fps |
  | Captions + background video | `@remotion/media` `<Video>` (1080x1920 H.264 testsrc) with CSS `filter: grayscale(1) contrast(1.2)` | 4 | 300 | 33.5 s | 9.0 fps |

  - The 10 s ProRes file was 65 MB, so a 60 s overlay would be about 390 MB.
  - In the background-video test, I did not separate decode cost from CSS-filter cost.
- Remotion recommends `<Video>` from `@remotion/media` for the best video performance; `<Html5Video>` and `<OffthreadVideo>` are "not optimized". Other tips:
  - Use `npx remotion benchmark` to tune `--concurrency`.
  - PNG frames are slower than JPEG but required for transparency.
  - "The WebM codecs vp8 and vp9 are very slow at encoding".
  - Use `--scale` to reduce resolution.
  - Source: [Performance](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/performance.mdx)
- Lambda cost examples (2048 MB, us-east-1, Remotion 4.0.381):

  | Render | Warm | Cold |
  |---|---|---|
  | Hello World | $0.001, 7.56 s | — |
  | 1-minute video | $0.017, 18.91 s | $0.021, 15.52 s |
  | 10-minute HD video | $0.103, 56.09 s | — |

  - Source: [Lambda cost example](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/lambda/cost-example.mdx)
- Lambda has no GPU and must run Chromium in `--single-process`, so Remotion recommends "more Lambdas instead of more concurrency per Lambda". Transparent WebM can flicker at Lambda chunk boundaries; prefer ProRes there. — [Using the GPU](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/gpu.mdx); [Multiple cores on Linux](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/miscellaneous/linux-single-process.mdx); [Transparent videos](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/transparent-videos.mdx)
- Cloud Run: "Cloud Run is in Alpha status and not actively being developed." — [cloudrun.mdx](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/cloudrun.mdx)
- Lambda speed levers: lower `framesPerLambda` for more parallelism (with diminishing returns), more memory (which also scales CPU), `concurrencyPerLambda`, and an MP3 audio codec for faster stitching. — [Lambda speed](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/lambda/speed.mdx)

### Inferences
- For our pipeline, the graphics and caption layer alone is cheap: roughly real time on 4 vCPU. Putting the talking-head video, B&W grade and B-roll inside Remotion makes it about 3-4x slower than real time on CPU. That is likely slower than a well-vectorized numpy/FFmpeg path, but I have no measured numpy baseline here.
- If Remotion only renders a transparent overlay, ProRes 4444 at about 14 fps is about 2.2 min per 60 s reel on 4 vCPU, plus a large intermediate file. A lighter option is a PNG image sequence (one render) or VP8 alpha, which is slower. Glow effects (`text-shadow`) are CPU-expensive in headless mode; precomputing glow sprites would help.
- Lambda would give fast wall-clock times, but it needs AWS and is overkill for single-creator volumes.

### Gaps
- No independent third-party benchmarks or GitHub-issue data were gathered: the remotion GitHub API is blocked for this session and I made no web searches, given the tool budget. The numbers above are a single local run each, with no variance measured.
- Did not test audio mixing cost, real talking-head footage with variable frame rate, or `npx remotion benchmark`.

## 4. Strengths and weaknesses (captions, layering, effects, pixel-level grading)

### Takeaway
Remotion is strong for declarative React/CSS/SVG motion graphics and has first-class word-level caption tooling (`@remotion/captions`, `createTikTokStyleCaptions()`, Studio transcription with caption style presets). It also supports Lottie, Three.js, Skia, Rive and transitions, plus a newer `@remotion/effects` pixel-effect system and shader presets.

Custom pixel-level grading (B&W grade, halation, grain, glow) is possible only through canvas/WebGL effects, and those are exactly the paths that become slow on a GPU-less server.

### Cited Findings
- `createTikTokStyleCaptions()` (since v4.0.216) groups word tokens (`text`, `startMs`, `endMs`, `timestampMs`) into "pages"; `combineTokensWithinMilliseconds` controls word-by-word versus multi-word pages. — [createTikTokStyleCaptions](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/create-tiktok-style-captions.mdx)
- `@remotion/captions` docs also cover parse/serialize of SRT and VTT, transcribing, editing, exporting and styling. Pre-made caption styles: "Remotion Elements - Captions" and "Remocn". From v4.0.535, Studio offers caption presets during transcription. — [Styling captions](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/captions/styling.mdx)
- Effects (since v4.0.464): "Apply effects doing pixel manipulation onto any element." They are supported on `<Solid>`, `<Video>`, `<Img>`, `<CanvasImage>`, `<AnimatedImage>`, `<Gif>`, Rive and shapes; any HTML can be wrapped in `<HtmlInCanvas>`. Custom effects are possible. — [Effects](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/effects.mdx); [Shaders](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/shaders.mdx)
- The docs tree also covers Lottie, Three.js (including a WebGPU canvas), Skia, transitions, light leaks, After Effects import and WebGL. — [docs directory](https://github.com/remotion-dev/remotion/tree/main/packages/docs/docs)
- Performance warning: WebGL, canvas, `text-shadow`, `box-shadow` and blur filters use the GPU; on cloud CPUs they "may take a long time to render… Consider replacing those effects with a precomputed image". — [Performance](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/performance.mdx)

### Inferences
- **Good fit:** the animated red shiny captions with word-level timing, overlays, lower thirds, B-roll window framing and animated transitions. These are concise in React/CSS, previewable live in Remotion Studio, and reusable from templates.
- **Poor fit:** the B&W grade, film grain and halation that numpy/OpenCV already do. Re-implementing them as WebGL/canvas effects means software-rendered WebGL (SwiftShader) on CPU, which is likely slow. Per-frame decode of a 1080x1920 talking head inside Chromium also costs throughput (see the 9 fps test).

### Gaps
- Did not benchmark `@remotion/effects` or WebGL shaders on CPU.
- Did not verify the licensing or cost of "Remotion Elements" caption styles or the Editor Starter (the latter is listed as "worth $600").

## 5. Remotion versus the Python/numpy compositor, and a hybrid design

### Takeaway
The most sensible hybrid: keep Python + FFmpeg for decode, B&W grade, B-roll, audio synthesis and final encode, and use Remotion only for the caption and graphics layer. Remotion renders it as a transparent overlay (ProRes 4444, VP8 alpha, or a PNG sequence), and FFmpeg's `overlay` composites it. Word timings are passed as JSON input props. This was verified to work technically here: valid alpha streams were produced.

### Cited Findings
- Transparent output options:
  - VP8/VP9 + `yuva420p` + PNG frames.
  - ProRes `4444`/`4444-xq` + `yuva444p10le`, "more suitable" for use in other tools.
  - Source: [Transparent videos](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/transparent-videos.mdx)
- Image sequences count as a single render, which matters only for paid tiers. — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- [Local test] ProRes 4444 alpha (`prores`, `yuva444p12le`) and VP8 alpha (`alpha_mode=1`) overlays rendered successfully at 13.8 fps and 8.5 fps.

### Inferences
- **Pros of Remotion (or the hybrid):**
  - Far faster iteration on typography and motion design: CSS, fonts, springs, and live Studio preview.
  - Caption paging utilities.
  - Large template ecosystem.
  - Agent-friendly code.
  - Free for an individual.
- **Cons:**
  - A second runtime (Node + Chromium) in the container.
  - Browser download needs a host workaround (`remotion.media` is blocked).
  - Overlay intermediate files are large (about 6.5 MB/s for ProRes 4444) or slow to produce (VP8).
  - CPU-only rendering penalizes glow/shadow/WebGL.
  - Source-available license with tightening 5.0 terms if the operating entity grows past 3 people.
  - Rendering determinism depends on the pinned Chrome version.
- A numpy compositor keeps a single runtime, full pixel control, and the grade, grain and halation already built. Its downsides are hand-written text layout, kerning and animation, and slower creative iteration.
- Lightweight hybrid variant: render a PNG sequence (or `renderStill` per keyframe) and composite in numpy. This avoids codec costs but adds disk I/O of about 1800 PNGs per reel.

### Gaps
- No measured end-to-end comparison against the current Python pipeline's speed.
- Did not test FFmpeg overlay compositing cost or color-accuracy issues (overlay is rendered in Chromium sRGB and converted to yuva then back).

## 6. Is an individual creator allowed to use it free?

### Takeaway
**Yes.** The LICENSE lists "an individual" as eligible, and the FAQ confirms "for personal or commercial use". Unlimited automated renders, locally or in the cloud, are allowed with no account or telemetry. This stops holding if the work is done by or for a for-profit entity with 4 or more people; under 5.0, contractors and founders count toward that number.

### Cited Findings
- "an individual, whether for personal or commercial use"; "Under the Free License, you can automate any number of renders locally or in the cloud." — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- "You don't have to contact us to use Remotion under the Free License. You also don't need a Remotion account." — [License FAQ](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/faq.mdx)
- Headcount threshold "4 or more", including contractors and founders, from 5.0. — [5.0 License changes](https://github.com/remotion-dev/remotion/blob/main/packages/docs/docs/license/5-0-changes.mdx)

### Inferences
- If the pipeline is ever offered as a service to other creators, the rendering-service rules apply. Users may render personalized videos from our templates, but must not upload arbitrary Remotion projects. Headcount rules apply to us as the operator.

### Gaps
- None material for the individual-creator case.
