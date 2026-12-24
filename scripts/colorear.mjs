/* Prepara los dibujos para colorear: PDF, miniaturas, hojas para pintar en pantalla y estampas.
   Uso: node scripts/colorear.mjs <carpeta de los PDF> <carpeta de las páginas en PNG a 144 ppp> <carpeta de los textos> */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { AMIGOS, LETRA, OBJETOS, QUIEN } from './estampas.mjs';

const [pdfs, paginas, textos] = process.argv.slice(2);
const P = 'public/imprimibles', M = 'public/media/colorear';
for (const d of [P, `${M}/mini`, `${M}/hoja`, `${M}/estampa`]) await fs.mkdir(d, { recursive: true });
const parashot = JSON.parse(await fs.readFile('src/data/parashot.json', 'utf8'));
const PASTEL = ['#bfe3f7', '#ffe08f', '#bdebd0', '#ffcdb2', '#dccffa', '#ffc8d6'];
const VIVOS = ['#f5b83d', '#ef7b5a', '#5bb8e6', '#7cc68d', '#a78bdb', '#f08fb0'];
/** Rubor, gema y placa: si el punto cae en una pieza grande es que esa hoja no los tiene ahí. */
const CHICAS = new Set(['#f59a8a', '#5bb8e6', '#f8c74a']);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Pinta una zona cerrada por líneas negras. */
function llenar(raya, zona, W, H, i0, marca) {
  if (raya[i0] < 150 || zona[i0]) return 0;
  const pila = [i0]; zona[i0] = marca; let n = 0;
  while (pila.length) {
    const i = pila.pop(); n++; const x = i % W;
    for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !zona[j] && raya[j] >= 150) { zona[j] = marca; pila.push(j); }
  }
  return n;
}

/** La hoja de la palabra convertida en estampa: el amigo con sus colores y su objeto. */
async function estampa(png, salida, k, slug, quien) {
  const W = 880, H = 756;
  const raya = await sharp(png).extract({ left: 118, top: 512, width: 990, height: 850 }).resize(W, H, { fit: 'fill' }).grayscale().raw().toBuffer();
  if (slug === 'naso') for (let y = 0; y < H; y++) for (const x of [W - 2, W - 1]) raya[y * W + x] = 0; // las manos llegan a la orilla
  const zona = new Uint16Array(W * H);
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) llenar(raya, zona, W, H, y * W + x, 1);
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) llenar(raya, zona, W, H, y * W + x, 1);
  const z = [null, null];
  for (let i = 0; i < W * H; i++) if (raya[i] >= 150 && !zona[i]) { const m = z.length; z.push({ n: llenar(raya, zona, W, H, i, m), x: 0, y: 0 }); }
  for (let i = 0; i < W * H; i++) { const q = z[zona[i]]; if (q) { q.x += (i % W) / q.n; q.y += Math.floor(i / W) / q.n; } }
  const fondo = rgb(PASTEL[k % 6]), tinte = [[255, 255, 255], fondo];
  const a = AMIGOS[quien], o = OBJETOS[slug] ?? {};
  const orden = z.map((q, i) => [q, i]).filter(([q]) => q && q.x > 430 && !(q.x < 495 && q.y > 450 && q.y < 560 && q.n < 6000)).sort((x, y) => y[0].n - x[0].n).map(([, i]) => i);
  z.forEach((q, i) => {
    if (!q) return;
    const estrella = q.n < 900 && [[495, 55], [855, 68], [470, 695], [848, 695]].some(([x, y]) => Math.hypot(q.x - x, q.y - y) < 14);
    const j = orden.indexOf(i); let c = '#ffffff';
    if (estrella) c = '#ffd35c';
    else if (j >= 0) c = o.m ? (j === 0 && o.c ? o.c[0] : j === 1 && o.c?.[1] ? o.c[1] : o.m[j % o.m.length]) : o.c ? o.c[Math.min(j, o.c.length - 1)] : q.n < 260 ? '#ffffff' : VIVOS[(k + (j < 3 ? j : j % 3)) % 6];
    else if (q.n > 60) { c = a.z.find(([x0, y0, x1, y1]) => q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1)?.[4] ?? c; if (a.cuadros && c === '#d0524a' && q.n < 700) c = a.cuadros; }
    tinte[i] = rgb(c);
  });
  for (const [x, y, c] of [...a.s, ...(o.s ?? [])]) { const i = zona[y * W + x]; if (i > 1 && !(CHICAS.has(c) && z[i].n > 2500)) tinte[i] = rgb(c === '#fff' ? '#ffffff' : c); }
  // La cara es la pieza más grande de la cabeza, y el bigote está justo bajo la nariz.
  const cabeza = z.map((q, i) => [q, i]).filter(([q]) => q && q.x > 110 && q.x < 280 && q.y > 200 && q.y < 425).sort((x, y) => y[0].n - x[0].n);
  const cara = cabeza.find(([q]) => q.y < 340); if (cara) tinte[cara[1]] = rgb(a.cara);
  if (a.bigote) { const b = cabeza.find(([q, i]) => i !== cara?.[1] && q.y > 325 && q.y < 368 && q.n > 1500); if (b) tinte[b[1]] = rgb(a.bigote); }
  const out = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H; i++) {
    const v = zona[i] || [i - 2, i + 2, i - 2 * W, i + 2 * W].map((j) => zona[j]).find(Boolean) || 0; // el borde suave toma el color vecino
    for (let q = 0; q < 3; q++) out[i * 3 + q] = tinte[v][q] * raya[i] / 255;
  }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(440, 378).webp({ quality: 82 }).toFile(salida);
}

const FIJOS = { 'simjat-tora': 'Simjat Torá', 'lag-baomer': 'Lag BaÓmer', 'rosh-jodesh': 'Rosh Jodesh', 'shabat-hajodesh': 'Shabat Hajodesh' };
const lista = [];
for (const carpeta of (await fs.readdir(pdfs)).sort()) {
  if (/^cuadernillo.*pdf$/.test(carpeta)) { await fs.copyFile(path.join(pdfs, carpeta), path.join(P, carpeta)); continue; }
  if (!/^[1-7]-/.test(carpeta)) continue;
  for (const f of (await fs.readdir(path.join(pdfs, carpeta))).sort()) lista.push({ carpeta, id: f.slice(0, -4) });
}
const datos = await Promise.all(lista.map(async ({ carpeta, id }) => {
  const n = Number(id.slice(0, 2)), slug = id.slice(3), grupo = Number(carpeta[0]);
  const l = (await fs.readFile(path.join(textos, `${id}.txt`), 'utf8')).replace(/[\u202a-\u202e]/g, '').split(/[\n\f]/).map((x) => x.trim()).filter((x) => x && !x.includes('Torah Kids'));
  const pares = l.filter((x) => x.includes(' · '));
  const esc = l.indexOf(pares[0]);
  const frase = l.slice(esc + 1).find((x) => /[a-záéíóúñ]{2}/i.test(x) && !x.includes(' · '))?.replace(/\s*ישראל\s*y la primera es\s*\.?בראשית\.?/, ' «Israel» y la primera es «Bereshit».');
  return { id: slug, n, grupo, pdf: `/imprimibles/${id}.pdf`, nombre: n <= 54 ? parashot[n - 1].nombre : FIJOS[slug] ?? l[0].replace(/[\u0590-\u05ff״׳]+/g, '').trim(),
    escena: pares[0].split(' · ')[0], frase, palabra: pares.at(-1).split(' · ')[0], amigo: LETRA[QUIEN[n - 1]] };
}));
for (let i = 0; i < lista.length; i += 6) await Promise.all(lista.slice(i, i + 6).map(async ({ carpeta, id }, j) => {
  const slug = id.slice(3), a = path.join(paginas, `${id}-1.png`), b = path.join(paginas, `${id}-2.png`);
  if (!process.env.SOLO) await fs.copyFile(path.join(pdfs, carpeta, `${id}.pdf`), path.join(P, `${id}.pdf`));
  if (!process.env.SOLO) await sharp(a).resize(420).webp({ quality: 72 }).toFile(`${M}/mini/${slug}.webp`);
  if (!process.env.SOLO) for (const [x, t] of [[a, ''], [b, '-2']]) await sharp(x).grayscale().png({ palette: true, colours: 8 }).toFile(`${M}/hoja/${slug}${t}.png`);
  await estampa(b, `${M}/estampa/${slug}.webp`, i + j, slug, LETRA[QUIEN[i + j]]);
}));
await fs.writeFile('src/data/colorear.json', `[\n${datos.map((d) => `  ${JSON.stringify(d)}`).join(',\n')}\n]\n`);
console.log(datos.length, 'dibujos');
