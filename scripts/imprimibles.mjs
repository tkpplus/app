/* Pone al día los imprimibles con una versión nueva de los PDF (cuatro hojas por fecha: escena, retrato, unir y sopa de letras).
   Uso: node scripts/imprimibles.mjs <carpeta con 1-bereshit … 7-fechas-especiales y los cuadernillos> <páginas en PNG a 144 ppp> <dibujos de las palabras> [PDF corregidos]
   Las estampas del álbum se hacen aparte, con scripts/colorear.mjs. */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const [pdfs, paginas, objetos, corregidos] = process.argv.slice(2);
const P = 'public/imprimibles', M = 'public/media/colorear';
const copiar = async (de, f) => fs.copyFile(corregidos && await fs.access(path.join(corregidos, f)).then(() => true, () => false) ? path.join(corregidos, f) : path.join(de, f), path.join(P, f));
const ids = [];
for (const c of await fs.readdir(pdfs)) {
  if (/^cuadernillo.*pdf$/.test(c)) await copiar(pdfs, c);
  else if (/^[1-7]-/.test(c)) for (const f of await fs.readdir(path.join(pdfs, c))) if (/^\d\d-.*pdf$/.test(f)) { ids.push(f.slice(0, -4)); await copiar(path.join(pdfs, c), f); }
}
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(async (id) => {
  const s = id.slice(3), p = (n) => path.join(paginas, `${id}-${n}.png`);
  await sharp(p(1)).resize(420).webp({ quality: 72 }).toFile(`${M}/mini/${s}.webp`);
  for (const [n, t] of [[1, ''], [2, '-2'], [3, '-3'], [4, '-4']]) await sharp(p(n)).grayscale().png({ palette: true, colours: 8 }).toFile(`${M}/hoja/${s}${t}.png`);
}));
for (const f of await fs.readdir(objetos)) await sharp(path.join(objetos, f)).extract({ left: 6, top: 6, width: 260, height: 178 }).webp({ quality: 70 }).toFile(`${M}/objeto/${f.replace('png', 'webp')}`);
console.log(ids.length, 'fechas');
