/** Después de `vite build`: una copia de index.html por página, con su título y su foto de 1200 × 630 para compartir. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { type Vista, conVista, conCodigo, paginaDe, primeraFoto, vistas } from '../src/lib/vistas';

const SITIO = 'https://tkpplus.vercel.app', W = 1200, H = 630;
const base = fs.readFileSync('dist/index.html', 'utf8');
const mapa = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'));
fs.rmSync('dist/.vite', { recursive: true });
fs.mkdirSync('dist/media/compartir', { recursive: true });

async function foto({ foto: f, entera }: Vista, a: string) {
  let s = sharp(`public${f}`);
  if (entera) {
    const im = await s.resize(W - 120, H - 50, { fit: 'inside' }).png().toBuffer();
    s = sharp({ create: { width: W, height: H, channels: 3, background: '#f1e3c4' } }).composite([{ input: im }]);
  } else s = s.resize(W, H, { fit: 'cover' });
  await s.flatten({ background: '#f1e3c4' }).jpeg({ quality: 80, mozjpeg: true }).toFile(`dist${a}`);
}

const hechas = new Map<string, Promise<void>>();
const cola = [...vistas];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let v = cola.shift(); v; v = cola.shift()) {
    const a = `/media/compartir/${path.basename(path.dirname(v.foto))}-${path.parse(v.foto).name}.jpg`;
    if (!hechas.has(a)) hechas.set(a, foto(v, a));
    await hechas.get(a);
    fs.mkdirSync(`dist${v.ruta}`, { recursive: true });
    fs.writeFileSync(`dist${v.ruta}/index.html`, conCodigo(conVista(base, v, SITIO, a), mapa, paginaDe(v.ruta), primeraFoto(v.ruta)));
  }
}));
console.log(`vistas: ${vistas.length} páginas, ${hechas.size} fotos`);
