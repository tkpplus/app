/* Hace la versión ligera de los retratos, los carteles y algunas ilustraciones (archivo.m.webp) y anota sus anchos en src/data/ligeras.json.
   Uso: node scripts/ligeras.mjs   Hay que volver a correrlo si cambia o se agrega una de esas imágenes. */
import fs from 'node:fs/promises';
import sharp from 'sharp';

const M = 'public/media', de = async (c, ancho) => (await fs.readdir(`${M}/${c}`)).filter((f) => !f.endsWith('.m.webp')).map((f) => [`${c}/${f}`, ancho]);
const lista = [...await de('elenco', 400), ...await de('poster', 400), ...await de('comida', 220), ['arte/juego-januca-c.webp', 560], ['arte/benny-descansa.webp', 800], ['logo.webp', 240]];
const anchos = {};
for (const [f, m] of lista) {
  const { width } = await sharp(`${M}/${f}`).metadata();
  if (width <= m) continue;
  await sharp(`${M}/${f}`).resize({ width: m }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${M}/${f.replace('.webp', '.m.webp')}`);
  anchos[`/media/${f}`] = [width, m];
}
await fs.writeFile('src/data/ligeras.json', `${JSON.stringify(anchos, null, 1)}\n`);
console.log(Object.keys(anchos).length, 'imágenes ligeras');
