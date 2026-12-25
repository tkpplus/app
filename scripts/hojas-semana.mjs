/* Hace el PDF completo de cada parashá (la hoja de la mesa y sus cuatro hojas) en public/imprimibles/semana, y también el de las que se leen juntas.
   Uso: node scripts/hojas-semana.mjs [http://localhost:5201]   con el sitio construido y servido (npm run build && npx vite preview --port 5201).
   Hay que volver a correrlo si cambian los textos de una parashá o los PDF. Usa el Chrome o el Edge de la computadora. */
import fs from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';

const base = process.argv[2] ?? 'http://localhost:5201', SALE = 'public/imprimibles/semana', MESA = 'public/media/colorear/mesa';
const dibujos = JSON.parse(await fs.readFile('src/data/colorear.json', 'utf8')), { semanas } = JSON.parse(await fs.readFile('src/data/calendario.json', 'utf8'));
await fs.mkdir(SALE, { recursive: true }); await fs.mkdir(MESA, { recursive: true });
const juntas = [...new Set(semanas.filter((s) => s.length > 2).map((s) => s.slice(1).join('-')))].map((x) => x.split('-').map(Number));
const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch({ channel: 'msedge' }));
const logo = await sharp('public/media/logo.webp').resize(300).png({ palette: true }).toBuffer(); // el original pesa de más para el papel
const mesas = {}, cola = Array.from({ length: 54 }, (_, i) => i + 1);
await Promise.all(Array.from({ length: 4 }, async () => {
  const g = await (await b.newContext()).newPage();
  await g.addInitScript(() => { sessionStorage.setItem('tkp.plus.entrada', '1'); });
  await g.route('**/media/logo.webp', (r) => r.fulfill({ body: logo, contentType: 'image/png' }));
  while (cola.length) {
    const n = cola.shift(); await g.goto(`${base}/aprender/shabat?parasha=${n}`); await g.waitForSelector('article.impresa');
    await g.addStyleTag({ content: '@media print { img.dibujo { display: none !important; } article.impresa { break-after: auto !important; } }' });
    await g.evaluate(async () => { await document.fonts.ready; await document.querySelector('article.impresa img').decode(); });
    // Si el texto no cabe en una hoja, se imprime un poco más chico.
    for (const scale of [1, .94, .88, .82]) { mesas[n] = await g.pdf({ format: 'Letter', printBackground: true, scale }); if ((await PDFDocument.load(mesas[n])).getPageCount() === 1) break; }
    // La miniatura de la hoja de la mesa, para enseñarla en el sitio del proyecto.
    await g.setViewportSize({ width: 726, height: 966 }); await g.emulateMedia({ media: 'print' });
    await sharp(await g.screenshot()).extend({ top: 45, bottom: 45, left: 45, right: 45, background: '#fff' }).resize(320).webp({ quality: 74 }).toFile(`${MESA}/${dibujos[n - 1].id}.webp`);
    await g.emulateMedia({ media: null });
  }
}));
await b.close();
let total = 0;
for (const ns of [...Array.from({ length: 54 }, (_, i) => [i + 1]), ...juntas]) {
  const f = await PDFDocument.create(); f.setTitle(`${ns.map((n) => dibujos[n - 1].nombre).join(' y ')}, hojas para imprimir | Torah Kids Puppets`); f.setLanguage('es');
  for (const n of ns) for (const de of [mesas[n], await fs.readFile(`public${dibujos[n - 1].pdf}`)]) { const o = await PDFDocument.load(de); (await f.copyPages(o, o.getPageIndices())).forEach((x) => f.addPage(x)); }
  if (f.getPageCount() !== ns.length * 5) throw new Error(`${ns}: ${f.getPageCount()} páginas`);
  const s = await f.save(); total += s.length; await fs.writeFile(`${SALE}/${ns.map((n) => dibujos[n - 1].id).join('-')}.pdf`, s);
}
console.log(54 + juntas.length, 'PDF,', Math.round(total / 1048576), 'MB; juntas:', juntas.map((x) => x.join('-')).join(' '));
