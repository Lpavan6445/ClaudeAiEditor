const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
 for (const k of ['A1','A2','B1','B2','C1','C2']) { await p.goto('file://' + __dirname + '/' + k + '.html'); await p.waitForTimeout(400); await p.screenshot({ path: __dirname + '/' + k + '.png' }); }
 await b.close(); })();
