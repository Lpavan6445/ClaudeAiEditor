// Renders scene.html frame by frame in headless Chromium and pipes JPEG frames into ffmpeg.
// Usage: node render.js out.mp4 [startSec endSec]      (video)
//        node render.js --stills dir t1 t2 ...          (QA stills as JPEG)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: tl.width, height: tl.height } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await page.goto('file://' + path.join(__dirname, 'scene.html'));
  await page.evaluate(t => window.setup(t), tl);
  await page.evaluate(() => document.fonts.ready);
  const grab = t => page.evaluate(t => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; }, t);
  if (process.argv[2] === '--stills') {
    const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
    for (const s of process.argv.slice(4)) fs.writeFileSync(path.join(dir, `${(+s).toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(await grab(+s), 'base64'));
    await browser.close(); return;
  }
  const out = process.argv[2] || 'silent.mp4';
  const fps = tl.fps, t0 = parseFloat(process.argv[3] || 0), t1 = parseFloat(process.argv[4] || tl.end);
  const f0 = Math.round(t0 * fps), f1 = Math.round(t1 * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const started = Date.now();
  for (let i = f0; i < f1; i++) {
    const b64 = await grab(i / fps);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - f0) % 300 === 0) process.stderr.write(`${out}: frame ${i - f0}/${f1 - f0}  ${((Date.now() - started) / 1000).toFixed(0)}s\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  process.stderr.write(`${out}: done ${f1 - f0} frames in ${((Date.now() - started) / 1000).toFixed(0)}s\n`);
})();
