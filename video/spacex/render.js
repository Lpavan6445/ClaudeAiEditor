// Renders scene.html (three.js / WebGL2 via SwiftShader) frame by frame and pipes JPEG frames into ffmpeg.
// Usage: node render3d.js out.mp4 [startSec endSec]   |   node render3d.js --stills dir t1 t2 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const tl = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8'));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: tl.width, height: tl.height } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/scene.html`);
  await page.waitForFunction(() => window.ready === true);
  await page.evaluate(t => window.setup(t), tl);
  await page.evaluate(() => document.fonts.ready);
  const grab = t => page.evaluate(t => { window.renderFrame(t); return (window.out || document.querySelector('canvas')).toDataURL('image/jpeg', 0.93).split(',')[1]; }, t);
  if (process.argv[2] === '--stills') {
    const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
    for (const s of process.argv.slice(4)) { const t0 = Date.now(); const b = await grab(+s);
      fs.writeFileSync(path.join(dir, `${(+s).toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(b, 'base64')); console.error(s, Date.now() - t0, 'ms'); }
    await browser.close(); srv.close(); return;
  }
  const out = process.argv[2], fps = tl.fps, f0 = Math.round(parseFloat(process.argv[3] || 0) * fps), f1 = Math.round(parseFloat(process.argv[4] || tl.end) * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const st = Date.now();
  for (let i = f0; i < f1; i++) {
    const b = await grab(i / fps);
    if (!ff.stdin.write(Buffer.from(b, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - f0) % 150 === 0) process.stderr.write(`${out}: frame ${i - f0}/${f1 - f0}  ${((Date.now() - st) / 1000).toFixed(0)}s\n`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); srv.close();
  process.stderr.write(`${out}: done ${f1 - f0} frames in ${((Date.now() - st) / 1000).toFixed(0)}s\n`);
})();
