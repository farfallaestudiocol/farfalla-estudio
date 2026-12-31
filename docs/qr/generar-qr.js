// Genera los QR de /marquillas (SVG y PNG). Uso: npm i qrcode jsqr pngjs playwright && node docs/qr/generar-qr.js (desde la carpeta docs/qr)
const QR = require('qrcode'), fs = require('fs');
const { chromium } = require('playwright');
const URL_ = 'https://farfallaestudio.com.co/marquillas?utm_source=qr&utm_medium=impreso&utm_campaign=marquillas';
const DARK = '#2f8f89', LIGHT = '#ffffff', QUIET = 4;
const qr = QR.create(URL_, { errorCorrectionLevel: 'H' });
const n = qr.modules.size, d = qr.modules.data, size = n + QUIET * 2;
let path = '';
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[y * n + x]) path += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
const logo = fs.readFileSync('../../public/ms-icon-310x310.png').toString('base64');
const logoD = size * 0.22, c = size / 2;   // el logo cubre ~5% de la superficie (H corrige hasta 30%)
const svg = (withLogo) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${size} ${size}" width="1200" height="1200" shape-rendering="crispEdges">
<title>QR instrucciones de marquillas - Farfalla Estudio</title>
<rect width="${size}" height="${size}" fill="${LIGHT}"/>
<path d="${path}" fill="${DARK}"/>
${withLogo ? `<circle cx="${c}" cy="${c}" r="${logoD / 2 + 0.6}" fill="#ffffff"/><image x="${c - logoD / 2}" y="${c - logoD / 2}" width="${logoD}" height="${logoD}" xlink:href="data:image/png;base64,${logo}"/>` : ''}
</svg>`;
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/qr-marquillas-farfalla.svg', svg(true));
fs.writeFileSync('out/qr-marquillas-farfalla-sin-logo.svg', svg(false));
(async () => {
  const b = await chromium.launch();
  for (const name of ['qr-marquillas-farfalla', 'qr-marquillas-farfalla-sin-logo']) {
    const p = await b.newPage({ viewport: { width: 1200, height: 1200 } });
    await p.goto('file://' + process.cwd() + `/out/${name}.svg`);
    await p.screenshot({ path: `out/${name}.png` });
  }
  await b.close();
  const { PNG } = require('pngjs'), jsQR = require('jsqr');
  for (const f of ['qr-marquillas-farfalla', 'qr-marquillas-farfalla-sin-logo']) {
    const png = PNG.sync.read(fs.readFileSync(`out/${f}.png`));
    const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    console.log(f, r && r.data === URL_ ? 'DECODIFICA OK' : 'FALLA', r && r.data);
  }
})();
