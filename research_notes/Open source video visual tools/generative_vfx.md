# Open-source generative art, shader and VFX tools for a no-GPU YouTube pipeline (AI-agent wedding story, cute to eerie)

Research date: 2026-12-21. Environment checks were run in this container: 4 CPUs, no GPU, ffmpeg 6.1.1, Node 22, Python 3, ImageMagick, and Google Chrome for Testing 158 at /usr/bin/google-chrome. Blender, glslViewer and Chromium are not installed.

Method caveat: the GitHub API, shields.io, ecosyste.ms and shadertoy.com were all blocked by this session's network proxy. Star counts come from GitHub pages fetched with WebFetch, so they are approximate. Repos marked "unverified" were not fetched this session, and their licenses and star counts come from general knowledge only. Re-check them before relying on them.

## Q1. Shader collections and libraries (GLSL, ShaderToy ports, lygia, regl, OGL, three.js postprocessing, bloom/glitch/CRT): which render headlessly to frames?

### Takeaway
Hand-written GLSL fragment shaders, run in headless Chrome with software WebGL2 (SwiftShader), are the most flexible no-GPU option, and I verified they work in this container. Measured cost was about 65 ms per frame at 1280x720 for a moderately heavy noise shader. The libraries to build on are pmndrs/postprocessing (Zlib) and three.js. Two license traps: **lygia is NOT plain open source** (Prosperity, which is non-commercial, unless you are a sponsor), and **ShaderToy shaders default to CC BY-NC-SA 3.0**. Both are a problem for a monetized YouTube video.

### Cited Findings
- **Verified in this container:** headless Chrome with `--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader` reports `WebGL 2.0 (OpenGL ES 3.0 Chromium) | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`. So WebGL2 runs on the CPU with no GPU. (First-hand test; no external source.)
- **Measured performance (first-hand):** a full-screen 1280x720 fragment shader with nested 6-octave FBM noise plus `readPixels` readback ran at about **64.5 ms per frame** on 4 CPUs.
  - 6 minutes at 30 fps is 10,800 frames, which is about 12 minutes of raw render at 720p.
  - 1080p has about 2.25x the pixels, so expect roughly 145 ms per frame for similar shaders.
  - PNG encoding and frame transfer are not included in these figures.
- SwiftShader is "an open-source high-performance implementation of the Vulkan and OpenGL ES graphics APIs which runs purely on the CPU". Automatic WebGL fallback to it is deprecated, but the headless/no-GPU use case "will still be supported by opting in" via `--enable-unsafe-swiftshader`. — [Chromium SwiftShader doc](https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md); [Chrome blog: WebGPU, WebGL and Headless Chrome](https://developer.chrome.com/blog/supercharge-web-ai-testing)
- A Puppeteer recipe launches with `--use-gl=angle --use-angle=swiftshader-webgl --enable-unsafe-swiftshader`, then waits for an app-level ready marker before capturing. — [positioniseverything guide](https://www.positioniseverything.net/how-to-capture-webgl-without-a-gpu/)
- **pmndrs/postprocessing:** about 3.1k stars, **Zlib** license, built on three.js.
  - Effects: Bloom, Blur, Color Depth, Color Grading (LUT, sepia, hue/saturation), Depth of Field, Vignette, **Glitch (chromatic aberration, noise)**, God Rays, **Pattern (Dot-Screen, Grid, Scanline)**, **Pixelation**, Outline, Shock Wave, SSAO, Tone Mapping.
  - It has no ASCII effect.
  - Source: [GitHub pmndrs/postprocessing](https://github.com/pmndrs/postprocessing)
- **lygia** (patriciogonzalezvivo): about 3.6k stars. It is a multi-language shader library (GLSL, HLSL, Metal, WGSL, CUDA) with generative noise, filters/blurs, sdf, distort, color, lighting and animation modules.
  - License: **"dual-licensed under the Prosperity License and the Patron License"**. Sponsors and contributors "can ignore any non-commercial rule of the Prosperity License". A paid "permanent commercial license" tied to a specific version is also offered.
  - Source: [GitHub lygia](https://github.com/patriciogonzalezvivo/lygia)
- **glslViewer:** about 5.4k stars, **BSD-3-Clause**.
  - Features include "headless rendering", "image export" and "**PNG sequence export**", plus added "compatibility to ShaderToy shaders".
  - The page does not say whether it supports pure software (CPU) GL.
  - Source: [GitHub glslViewer](https://github.com/patriciogonzalezvivo/glslViewer)
- **ShaderToy license:** shaders are by default "protected under a Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported" license unless the author states otherwise. — [Godot Shaders license page](https://godotshaders.com/license/)
  - NC means "you may not use the material for commercial purposes". — [CC BY-NC-SA 3.0 deed](https://creativecommons.org/licenses/by-nc-sa/3.0/)
  - Some prominent authors (iq, nimitz) explicitly bar commercial use. — [huwb/volsample issue #1](https://www.github.com/huwb/volsample/issues/1)
  - I could not fetch shadertoy.com directly: the host is blocked in this session.
- **libretro CRT shaders** (crt-royale, crt-geom, etc.): the slang-shaders collection is a license mix of "GPLv1+, GPLv2+, GPLv3+, MIT, and public domain", and crt-geom ports are GPL.
  - GPL shader code used only to render your own video frames does not normally impose terms on the video output. That is my inference, not legal advice.
  - Sources: [FreshPorts libretro-shaders-slang](https://freshports.org/games/libretro-shaders-slang); [FreshPorts libretro-shaders-glsl](https://freshports.org/games/libretro-shaders-glsl/); [Godot crt-geom port](https://godotengine.org/asset-library/asset/481)

### Inferences
- The best route is to write your own small GLSL shaders, or adapt MIT/Zlib/BSD code. Good sources: pmndrs/postprocessing effect source, glslViewer examples (BSD), and Stefan Gustavson's webgl-noise (MIT, unverified this session).
- Run them in a tiny WebGL2 harness inside headless Chrome, step time deterministically per frame, and `readPixels` or screenshot each frame, then pipe the frames to ffmpeg. This avoids all NC-license risk.
- Do not paste ShaderToy code unless that shader's page states CC0/MIT. Do not use lygia for monetized output without a sponsor or commercial license.
- regl and OGL are thin WebGL wrappers. I believe both are MIT (unverified this session). They work under SwiftShader like any WebGL code but add little over a 60-line raw harness.
- Keep heavy shader passes (raymarching, many FBM octaves) to 720p, then upscale with ffmpeg `scale=1920:1080:flags=lanczos`. On CPU the cost grows linearly with pixel count.

### Gaps
- Stars and licenses for regl, OGL, three.js, glslCanvas, gl-transitions and webgl-noise were not verified: the GitHub API was blocked.
- glslViewer headless mode was not tested here (the tool is not installed), and its docs page did not say whether it needs EGL/GPU.
- I did not measure performance of the three.js + postprocessing stack (bloom is multi-pass and likely much slower than a single pass).

## Q2. Creative-coding and live-visual tools (Hydra, cables.gl, nannou, openFrameworks, Processing/p5.js, TouchDesigner alternatives, Natron, Blender)

### Takeaway
For this container, browser-based tools (p5.js, three.js, Hydra) running in headless Chrome are the practical choice. Hydra gives the most "crazy" analog-synth visuals with the least code, but it is **AGPL-3.0** and has no built-in frame export. nannou and openFrameworks are native and expect a GPU or windowed context. cables.gl's license could not be confirmed. vvvv and TouchDesigner are proprietary.

### Cited Findings
- **Hydra** (hydra-synth/hydra): about 2.8k stars, **AGPL-3.0**.
  - It does "livecoding networked visuals in the browser", inspired by analog modular synthesizers.
  - It "only works on Chrome or Chromium, on machines with WebGL". The only capture feature is a screenshot hotkey; there is no video export.
  - Source: [GitHub hydra](https://github.com/hydra-synth/hydra)
- **cables.gl:** about 583 stars, and a standalone app exists at cables.gl/standalone. The repo page states no license and does not mention video export or headless mode. — [GitHub cables-gl/cables](https://github.com/cables-gl/cables)
- **nannou:** the README describes `nannou_core` as the part for "headless, embedded and libraries"; the full crate is the windowed app/graphics layer. — [nannou README (jsDelivr mirror)](https://cdn.jsdelivr.net/gh/nannou-org/nannou@master/README.md)
  - License is dual Apache-2.0/MIT per a fork mirror, and Wikipedia also lists MIT. — [nannou fork](https://github.com/sebosp/nannou); [Wikipedia: Creative coding](https://www.wikipedia.org/wiki/Creative_coding)
- **openFrameworks:** MIT license, a "community-developed cross platform toolkit for creative coding in C++". — [Wikipedia: Creative coding](https://www.wikipedia.org/wiki/Creative_coding)
- **Remotion** (React video framework, useful as the timeline/compositor that captures canvas/WebGL per frame): **not OSI open source**.
  - It is free "as an individual, whether for personal or commercial use", or for teams of up to 3 people. Larger companies need a Company License (Creators: $25 per seat per month).
  - "In Remotion 5.0, the license will slightly change."
  - Sources: [Remotion License FAQ](https://www.remotion.dev/docs/license/faq); [Remotion LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)

### Inferences
- **p5.js** (I believe LGPL-2.1, unverified this session): its 2D canvas mode runs CPU-only in headless Chrome without needing WebGL at all. That makes it the safest renderer for:
  - the cute pixel-art world
  - flowing ink
  - fairy-light particles
  - typewriter or poetry text

  Its WEBGL mode works via SwiftShader.
- **Hydra AGPL:** rendering your own video with it should not trigger AGPL source-sharing, since the video is output, not a distributed or modified program (my inference). Modifying and hosting Hydra itself would trigger it.
  - To capture Hydra, load hydra-synth in a page, use `setResolution` plus manual time stepping, and grab canvas frames via Puppeteer.
- **Processing** (Java; I believe GPL/LGPL, unverified) can render headless with its P2D/JAVA2D renderers under xvfb. Probably unnecessary given p5.js.
- **Natron** (GPL, an open-source Nuke-like compositor) and **Blender** (GPL; Geometry Nodes, Cycles CPU rendering) can both render CLI-only on CPU.
  - Blender Cycles on 4 CPUs is slow for 10k frames; Eevee needs a GPU/OpenGL context.
  - Neither is installed here, and neither was verified this session.
- **vvvv** (gamma) is proprietary freeware, free for non-commercial use only. **TouchDesigner** is proprietary. Both are Windows-centric and not suitable here (general knowledge, unverified this session).
- **Motion Canvas** (MIT, unverified) is a code-driven animation alternative to Remotion with an OSI license.

### Gaps
- cables.gl license (I believe the core became MIT in 2024, but the repo page did not confirm it).
- Exact p5.js, Processing, Natron, Blender and Motion Canvas licenses and star counts were not fetched this session.
- No tests were run of Hydra under SwiftShader.

## Q3. Glitch, datamosh and retro effects (ffmpeg recipes, datamosh repos, VHS/analog-horror filters, ASCII, pixel sorting, CRT)

### Takeaway
The eerie half can be done almost entirely CPU-side as a post-process on rendered frames:
- **ntsc-rs** (permissive, multithreaded Rust, now has a CLI) for authentic VHS/NTSC degradation
- **ffmpeg's built-in filters** (rgbashift, chromashift, noise, lagfun, displace, geq, tmix, pixelize, all confirmed present in the local ffmpeg 6.1.1) for chromatic split, grain, trails and scanlines
- **ychalier/datamoshing** or **ffglitch** for real datamosh
- **satyarth/pixelsort** (MIT) for pixel sorting
- Python ASCII converters for scrambled text and ASCII renders

### Cited Findings
- **ntsc-rs:** about 2.8k stars. Licenses: Apache-2.0, ISC and MIT license files.
  - It "emulates NTSC and VHS video artifacts" and is "reimplemented in multithreaded Rust" at "(mostly) real-time speeds". That points to CPU-based processing; no GPU is mentioned.
  - Linux needs GStreamer packages.
  - It ships as a standalone app plus After Effects, Premiere and OpenFX plugins.
  - Source: [GitHub ntsc-rs](https://github.com/valadaptive/ntsc-rs)
- **ntsc-rs CLI:** added in v0.9.0, usage `ntsc-rs-cli -i input -o output -p preset`. v0.9.2 added PNG sequence and single-frame PNG output. On Linux the binary sits beside the standalone app. — [ntsc.rs CLI docs](https://ntsc.rs/docs/command-line-interface/); [v0.9.2 release notes](https://newreleases.io/project/github/ntsc-rs/ntsc-rs/release/v0.9.2)
  - ntsc-rs is the successor to ntscQT. — [ntsc.rs migration doc](https://ntsc.rs/docs/ntscqt-migration/)
  - It is also available as an MLT/Shotcut OpenFX filter. — [MLT NtscRs filter](https://mltframework.org/plugins/FilterOpenfx-wtf-vala^ntscrs/)
- **ffmpeg glitch recipes:**
  - `rgbashift` for RGB channel split, which can be animated over time
  - `chromashift` for chroma-only bleed
  - `noise` for temporal VHS grain
  - `lagfun` for trails (decay around 0.95)
  - a full VHS chain: noise, then eq, then chromashift, then rgbashift, then unsharp, then drawgrid scanlines

  These are community recipes; check parameter names against your ffmpeg version's docs. — [ffmpeg glitch/distortion recipe page](https://claudskills.com/skills/ffmpeg-glitch-distortion-effects/SKILL.md); [FFmpeg filter docs mirror](https://gensoft.pasteur.fr/docs/ffmpeg/4.3.1/ffmpeg-filters.html)
- **Local check (first-hand):** this container's ffmpeg 6.1.1 includes `rgbashift chromashift lagfun noise displace geq tmix lenscorrection pixelize amplify datascope xfade`.
- **Datamosh tools:**
  - **ychalier/datamoshing:** Python scripts. `drop-h264-iframes` "removes every reference frames from a video, except the first one". Needs Python 3 and FFmpeg.
  - **tiberiuiancu/datamoshing:** a Python wrapper around **ffglitch** (ffedit/ffgac) for motion-vector moshing.
  - **Datamosher Pro** (Akascape): Python GUI with "Void"/"Classic" I-frame-removal modes. Its own code is MIT, but the ffglitch/FFmpeg parts "are not placed under this license"; there was also a paid closed version at v1.7.
  - **moshpit:** a Go CLI with scene-cut-based I-frame removal.
  - **moshy:** Ruby, needs ffmpeg.
  - **you-can-datamosh-on-linux:** Python 3 + ffmpeg scripts.
  - Sources: [ychalier/datamoshing](https://github.com/ychalier/datamoshing); [ychalier drop-h264-iframes page](https://ychalier.github.io/datamoshing/drop-h264-iframes); [tiberiuiancu/datamoshing](https://www.github.com/tiberiuiancu/datamoshing); [Datamosher Pro](https://www.Github.com/Akascape/Datamosher-Pro); [Datamosher Pro readme mirror](https://git.terata.org/eessppeelllloo/Datamosher-Pro/src/branch/Datamosher-Pro-master/Readme.md); [moshpit](https://pkg.go.dev/github.com/CrushedPixel/moshpit); [moshy](https://github.com/GlitchTools/moshy); [you-can-datamosh-on-linux](https://github.com/happyhorseskull/you-can-datamosh-on-linux)
- **FFglitch** is described as an "FFmpeg fork for glitch art" and a "multimedia bitstream editor" (FOSDEM 2025 talk). Its own license was not found. — [HN thread](https://hn.svelte.dev/item/45227212); [FOSDEM 2025 talk](https://publish.obsidian.md/common-knowledge-scout/civil/events/Europe/FOSDEM+2025/en/Open+Media+12/FFglitch+the+multimedia+bitstream+editor)
- **Pixel sorting:** satyarth/pixelsort is "pixel sorting images in python", **MIT** per metadata, Python 3 recommended, and on PyPI. — [GitHub satyarth/pixelsort](https://github.com/satyarth/pixelsort/); [PyPI pixelsort](https://pypi.org/project/pixelsort); [RepositoryStats](https://repositorystats.com/satyarth/pixelsort)
- **ASCII video renderers:**
  - **AlexEidt/ASCII-Video:** color and monochrome ASCII from video, NumPy-vectorized, pip + imageio-ffmpeg.
  - **chinsyo/video2ascii:** ffmpeg-based, needs a font file.
  - **mouhib02/vidcii:** a `--color` flag and MP4 export.
  - **joelibaceta/video-to-ascii:** pip installable.
  - **asciiify:** PyPI, Rust core.
  - Licenses were not shown in the results.
  - Sources: [AlexEidt/ASCII-Video](https://github.com/AlexEidt/ASCII-Video); [chinsyo/video2ascii](https://github.com/chinsyo/video2ascii); [vidcii](https://github.com/mouhib02/vidcii); [joelibaceta/video-to-ascii](https://raw.githubusercontent.com/joelibaceta/video-to-ascii/master/README.md); [asciiify](https://pypi.org/project/asciiify)

### Inferences
Suggested eerie-half pipeline, all CPU and all permissively licensed or self-written:
1. Render clean frames (p5 or a shader).
2. Run ntsc-rs-cli with a heavy "tracking error" VHS preset.
3. Apply an ffmpeg chain: `rgbashift` with a time-varying `rh` via expressions or `sendcmd`, plus `noise=alls=20:allf=t`, plus `lagfun`, plus scanlines via `geq` or a drawgrid overlay.
4. Insert datamosh segments made by dropping I-frames between scene cuts. This is the classic "pixels bleed from the cute scene into the dark scene" transition.
5. Insert ASCII and pixel-sorted shots for "the world disintegrating".

Other notes:
- A security-cam look: grayscale, then `noise`, then `drawtext` timestamp (`%{localtime}` or `pts:hms`), then low fps via `fps=12`, then `vignette`. All are stock ffmpeg.
- An ASCII renderer is ~40 lines of Python (PIL + NumPy), which avoids unclear licenses on small ASCII repos. A custom one also lets you "scramble" characters deliberately for the horror text effect.
- `cool-retro-term` (GPL, unverified) is a terminal emulator; it is GPU/window-bound and not suitable headless.

### Gaps
- ffglitch's license, and the licenses of ychalier/datamoshing and the ASCII repos, were not confirmed (GitHub pages not fetched).
- ntsc-rs's latest version number in 2026 was not confirmed (v0.9.2 is the latest seen in search results).
- I did not test whether the ntsc-rs Linux binary runs in this container without a display (it needs GStreamer).

## Q4. Particle, fluid and procedural systems (WebGL fluid, particles, reaction-diffusion, procedural pixel art, wave function collapse)

### Takeaway
PavelDoGreat's WebGL-Fluid-Simulation (MIT, about 17.1k stars) is the go-to for dreamy glowing ink and colour fluid. It is GPU-oriented WebGL, but it should run (slowly) under SwiftShader at reduced resolution. mxgmn's WaveFunctionCollapse (about 25.7k stars) is a CPU-only .NET CLI that generates pixel-art bitmaps and tilemaps from a single example, ideal for a procedurally built pixel world that can later "un-collapse" for the eerie half.

### Cited Findings
- **WebGL-Fluid-Simulation:** about 17.1k stars, **MIT**, "Play with fluids in your browser", with topics fluid/gpu/navier-stokes/webgl. Demo at paveldogreat.github.io. — [GitHub PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation)
- **WaveFunctionCollapse:** about 25.7k stars, C#/.NET console app with no dependencies beyond the standard library (`dotnet run --configuration Release`).
  - Generates **bitmaps** locally similar to an input (NxN patterns), **tilemaps** from tilesets (Circuit, Summer, Rooms, Knots), and 3D voxel models. Described as useful for "level generation in games and pixel art".
  - Ports exist in JavaScript (Kevin Chapelier, runs in browser), Python (Isaac Karth), C++ (Fast-WFC), Rust, p5js and others.
  - The license was not named on the fetched page.
  - Source: [GitHub mxgmn/WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse)

### Inferences
- The fluid sim's default config has bloom and sunrays passes (my recollection of the demo; not confirmed on the page). At 720p under SwiftShader, expect several hundred ms per frame. Fine for 10-20 second shots: render offline, possibly at a lower sim resolution, then upscale.
- **Reaction-diffusion** (Gray-Scott) is trivial in NumPy on CPU (a few lines of convolution). It gives organic "cells dividing" or "birth" visuals, which fit the "agents gave birth" beat, with no license concerns because it is self-written. jasonwebb/reaction-diffusion-playground is a WebGL reference (not fetched).
- **Particles:** custom p5.js 2D canvas or plain Canvas2D with additive blending (`globalCompositeOperation='lighter'`) gives glowing orbs and fairy lights CPU-only. Use a cheap bloom (blur + add) via ffmpeg `split,gblur,blend=all_mode=screen`.
- **WFC "disintegration" idea:** run WFC, record each collapse step as a frame (the world assembling), then reverse it or inject contradictions for the eerie half. The JS port can run inside the same headless-Chrome harness. .NET is not confirmed installed here; the JS or Python port avoids needing it.

### Gaps
- WaveFunctionCollapse license type (I believe MIT, but the page did not show it).
- No benchmark of the fluid sim under SwiftShader.
- jasonwebb reaction-diffusion and other particle libraries (tsParticles, three.js GPGPU) were not fetched.
- Overall, star counts for many repos could not be verified because the GitHub API, shields.io and ecosyste.ms were blocked. shadertoy.com was blocked too: allow those hosts if precise metadata is needed.
