// Uso: node render-stills.js <outDir>  → quickwall-en-linea(.png|_sin-rotulos.png), quickwall-en-angulo(...)
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
(async () => {
  const out = process.argv[2];
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); } }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [view, name] of [['linea', 'quickwall-en-linea'], ['angulo', 'quickwall-en-angulo']]) for (const lab of [1, 0]) {
    const p = await b.newPage({ viewport: { width: 900, height: 592 }, deviceScaleFactor: 2 });
    p.on('pageerror', e => console.log('[err]', e.message));
    await p.goto(`http://localhost:${srv.address().port}/imagenes-quickwall.html?view=${view}&labels=${lab}`);
    await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
    await p.screenshot({ path: `${out}/${name}${lab ? '' : '_sin-rotulos'}.png` });
    await p.close();
  }
  await b.close(); srv.close();
})();
