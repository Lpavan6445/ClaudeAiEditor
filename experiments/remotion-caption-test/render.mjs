import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition, ensureBrowser} from '@remotion/renderer';
const mode = process.argv[2]; const frames = Number(process.argv[3]||300); const conc = Number(process.argv[4]||4);
let browserExecutable = null;
if (mode==='ensure') { 
  try { const b = await ensureBrowser({onBrowserDownload: () => ({version: '158.0.8127.2', onProgress: ()=>{}})}); console.log('googleapis ok', b); } catch(e) { console.log('googleapis FAILED:', e.message.slice(0,300)); }
  process.exit(0);}
browserExecutable = process.argv[5] || null;
let t=Date.now(); const serveUrl = await bundle({entryPoint: './src/index.tsx'}); console.log('bundle s', (Date.now()-t)/1000);
const composition = await selectComposition({serveUrl, id:'Cap', browserExecutable});
t=Date.now();
const opts = mode==='alpha' ? {codec:'prores', proResProfile:'4444', imageFormat:'png', pixelFormat:'yuva444p10le', outputLocation:'out/alpha.mov'} :
  mode==='webm' ? {codec:'vp8', imageFormat:'png', pixelFormat:'yuva420p', outputLocation:'out/alpha.webm'} : {codec:'h264', outputLocation:'out/opaque.mp4'};
await renderMedia({composition, serveUrl, ...opts, frameRange:[0,frames-1], concurrency: conc, browserExecutable});
const s=(Date.now()-t)/1000; console.log(mode, 'frames', frames, 'conc', conc, 'secs', s, 'fps', (frames/s).toFixed(1));
