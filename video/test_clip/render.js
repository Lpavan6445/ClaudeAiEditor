// Renders scene.html frame by frame in headless Chromium and pipes JPEG frames into ffmpeg.
// Usage: node render.js out_silent.mp4 [startSec endSec]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const out = process.argv[2] || 'silent.mp4';
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8'));
  const fps = tl.fps, t0 = parseFloat(process.argv[3] || 0), t1 = parseFloat(process.argv[4] || tl.cues.end);
  const frames = Math.round((t1 - t0) * fps);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: tl.width, height: tl.height } });
  await page.goto('file://' + path.join(__dirname, 'scene.html'));
  await page.evaluate(t => window.setup(t), tl);
  await page.evaluate(() => document.fonts.ready);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const started = Date.now();
  for (let i = 0; i < frames; i++) {
    const t = t0 + i / fps;
    const b64 = await page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stderr.write(`frame ${i}/${frames}  ${((Date.now() - started) / 1000).toFixed(1)}s\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  process.stderr.write(`done: ${frames} frames in ${((Date.now() - started) / 1000).toFixed(1)}s\n`);
})();
