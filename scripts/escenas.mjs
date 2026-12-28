/* Las escenas limpias, sin letras, que abren las portadas grandes. YouTube publica tres fotogramas de cada video (al 25, 50 y 75 %);
   scripts/escenas.json dice cuál usar (n), dónde está el personaje para celular (x, en %) y, si hace falta, qué recortar. Los videos que no están ahí usan su miniatura.
   Uso: node scripts/escenas.mjs [id …]   Sin id las rehace todas. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { tono } from './agregar-video.mjs';

/** Quita las franjas negras de arriba y abajo de los videos panorámicos. */
async function franjas(img) {
  const { data, info } = await sharp(img).greyscale().raw().toBuffer({ resolveWithObject: true });
  const negra = (y) => { let s = 0; for (let x = 0; x < info.width; x++) s += data[y * info.width + x]; return s / info.width < 9; };
  let a = 0, b = info.height - 1;
  while (a < info.height / 4 && negra(a)) a++;
  while (b > (info.height * 3) / 4 && negra(b)) b--;
  if (a < 20 || info.height - b < 20) return null; // una escena oscura no es una franja
  return { left: 0, top: a + 3, width: info.width, height: b - a - 5 };
}
export async function hacerEscena(raiz, id, { n, x = 50, corte }) {
  const r = await fetch(`https://i.ytimg.com/vi/${id}/maxres${n}.jpg`);
  if (!r.ok) throw new Error(`YouTube no tiene la escena ${n} de ${id} en alta.`);
  let img = Buffer.from(await r.arrayBuffer());
  const c = corte ? { left: corte[0], top: corte[1], width: corte[2], height: corte[3] } : await franjas(img);
  if (c) img = await sharp(img).extract(c).png().toBuffer();
  const a = path.join(raiz, 'public/media/video', `${id}-e`);
  await sharp(img).webp({ quality: 82, effort: 6 }).toFile(`${a}.webp`);
  await sharp(img).resize({ width: 640 }).webp({ quality: 78, effort: 6 }).toFile(`${a}.m.webp`);
  const f = path.join(raiz, 'src/data/escenas.json');
  return { guardar: async () => {
    const todas = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
    todas[id] = [x, await tono(img)];
    fs.writeFileSync(f, `{\n${Object.entries(todas).map(([k, e]) => ` "${k}": ${JSON.stringify(e)}`).join(',\n')}\n}\n`);
  } };
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const lista = JSON.parse(fs.readFileSync(path.join(raiz, 'scripts/escenas.json'), 'utf8'));
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(lista);
  const cola = [...ids], hechas = [];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let id = cola.shift(); id; id = cola.shift()) { if (!lista[id]) throw new Error(`Falta ${id} en scripts/escenas.json`); hechas.push(await hacerEscena(raiz, id, lista[id])); } }));
  for (const h of hechas) await h.guardar();
  console.log(hechas.length, 'escenas');
}
