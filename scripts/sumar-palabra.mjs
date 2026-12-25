/* Suma a los PDF de cuatro hojas los dibujos de la primera entrega que no se repiten: «La palabra» de cada fecha y tres escenas distintas (Shemot, Tu Bishvat y Pésaj).
   Uso: node scripts/sumar-palabra.mjs <carpeta con los PDF de dos hojas (01-bereshit.pdf …)> <sus hojas en PNG (bereshit-2.png …)> <carpeta con las tres escenas en PDF y en PNG>
   Se corre una sola vez después de scripts/imprimibles.mjs; lo que ya las trae se deja igual. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import sharp from 'sharp';

const [viejos, pngs, sueltos] = process.argv.slice(2), P = 'public/imprimibles', H = 'public/media/colorear/hoja';
const OTRA = { shemot: 'perasha-shemot', 'tu-bishvat': 'festividad-tu-bishvat', pesaj: 'festividad-pesaj' };
const dibujos = JSON.parse(await fs.readFile('src/data/colorear.json', 'utf8')), lee = async (f) => PDFDocument.load(await fs.readFile(f));
const pon = async (f, de, ns) => { for (const x of await f.copyPages(de, ns)) f.addPage(x); };
const nuevo = async (titulo) => { const f = await PDFDocument.create(); f.setTitle(`${titulo} | Torah Kids Puppets`); f.setLanguage('es'); return f; };
const cuantas = (d) => (OTRA[d.id] ? 6 : 5);
for (const d of dibujos) {
  const f0 = path.basename(d.pdf), hoy = await lee(`${P}/${f0}`); if (hoy.getPageCount() !== 4) continue;
  const v = await lee(path.join(viejos, f0)); if (v.getPageCount() !== 2) throw new Error(f0);
  const f = await nuevo(`${d.nombre}, para colorear y jugar`); await pon(f, hoy, [0]);
  if (OTRA[d.id]) { await pon(f, await lee(path.join(sueltos, `${OTRA[d.id]}.pdf`)), [0]); await sharp(path.join(sueltos, `${OTRA[d.id]}.png`)).resize(1224, 1584, { fit: 'fill' }).grayscale().png({ palette: true, colours: 8 }).toFile(`${H}/${d.id}-6.png`); }
  await pon(f, hoy, [1]); await pon(f, v, [1]); await pon(f, hoy, [2, 3]); await fs.writeFile(`${P}/${f0}`, await f.save());
  await fs.copyFile(path.join(pngs, `${d.id}-2.png`), `${H}/${d.id}-5.png`);
}
const cuadernos = (await fs.readdir(P)).filter((f) => f.startsWith('cuadernillo'));
for (const c of cuadernos) {
  const l = dibujos.filter((d) => d.grupo === Number(c.split('-')[1])), hoy = await lee(`${P}/${c}`), n = hoy.getPageCount(), total = l.reduce((a, d) => a + cuantas(d), 0);
  if (n >= total) continue;
  // Se copia de los cuadernillos completos y de una sola vez, para que las fuentes no se repitan.
  const v = await lee(path.join(viejos, c)); if (v.getPageCount() !== l.length * 2) throw new Error(`${c}: ${v.getPageCount()}`);
  const f = await nuevo(hoy.getTitle()?.split(' | ')[0] || 'Cuadernillo para colorear y jugar'), h = await f.copyPages(hoy, hoy.getPageIndices()), w = await f.copyPages(v, l.map((_, i) => i * 2 + 1));
  for (const [i, d] of l.entries()) { f.addPage(h[i * 4]); if (OTRA[d.id]) await pon(f, await lee(path.join(sueltos, `${OTRA[d.id]}.pdf`)), [0]); for (const x of [h[i * 4 + 1], w[i], h[i * 4 + 2], h[i * 4 + 3]]) f.addPage(x); }
  h.slice(l.length * 4).forEach((x) => f.addPage(x)); await fs.writeFile(`${P}/${c}`, await f.save()); console.log(c, n, '→', f.getPageCount());
}
for (const s of await fs.readdir(`${P}/semana`)) {
  const hoy = await lee(`${P}/semana/${s}`), l = []; let resto = s.slice(0, -4);
  while (resto) { const d = dibujos.slice(0, 54).filter((x) => resto === x.id || resto.startsWith(`${x.id}-`)).sort((a, b) => b.id.length - a.id.length)[0]; if (!d) throw new Error(s); l.push(d); resto = resto.slice(d.id.length + 1); }
  if (hoy.getPageCount() !== l.length * 5) continue;
  const f = await nuevo(`${l.map((d) => d.nombre).join(' y ')}, hojas para imprimir`);
  for (const [i, d] of l.entries()) { await pon(f, hoy, [i * 5]); const x = await lee(`${P}/${path.basename(d.pdf)}`); await pon(f, x, x.getPageIndices()); }
  await fs.writeFile(`${P}/semana/${s}`, await f.save());
}
