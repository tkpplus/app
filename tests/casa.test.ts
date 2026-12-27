import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { amigos, anterior, buscar, juegos, publicados, siguiente, videos } from '../src/lib/datos';
import { lecturas } from '../src/lib/lecturas';
import { sanear } from '../src/lib/gustos';

test('cada video publicado dice quién sale, con amigos que existen y sin repetir', () => {
  const ids = new Set(amigos.map((a) => a.id));
  for (const v of publicados(videos)) { assert.ok(v.quien.length > 0, v.titulo); assert.equal(new Set(v.quien).size, v.quien.length, v.titulo); for (const q of v.quien) assert.ok(ids.has(q), `${v.titulo}: ${q}`); }
});
test('anterior y siguiente son espejo dentro de la serie', () => {
  for (const v of publicados(videos)) { const a = anterior(v); if (a) assert.equal(siguiente(a)?.id, v.id); }
});
test('los gustos del reproductor ignoran datos dañados', () => {
  const base = sanear(null);
  assert.deepEqual(sanear({ volumen: 900, velocidad: 7, mudo: 'si', lista: 3 }), base);
  assert.deepEqual(sanear({ volumen: 40, velocidad: 1.25, fondo: false }), { ...base, volumen: 40, velocidad: 1.25, fondo: false });
});
test('las preguntas de las parashot tienen respuesta válida', () => {
  for (const p of lecturas) for (const q of p.preguntas) { assert.ok(q.r >= 0 && q.r < q.o.length, q.p); assert.equal(new Set(q.o).size, q.o.length, q.p); }
  assert.equal(lecturas[39].preguntas.length, 3);
});
test('los juegos externos y sus imágenes están en la carpeta', () => {
  for (const j of juegos) { if (j.url) assert.ok(fs.existsSync(`public${j.url}`) || fs.existsSync(j.url.slice(1)), j.id); assert.ok(fs.existsSync(`public/media/arte/${j.imagen}.webp`), j.imagen); }
  const h = fs.readFileSync('public/juegos/benny-holmes/index.html', 'utf8');
  for (const m of h.matchAll(/"(img\/[\w-]+\.webp)"/g)) assert.ok(fs.existsSync(`public/juegos/benny-holmes/${m[1]}`), m[1]);
});
test('el buscador encuentra las páginas de la casa', () => {
  for (const [q, a] of [['nosotros', '/nosotros'], ['correo', '/contacto'], ['privacidad', '/privacidad'], ['copyright', '/terminos']]) assert.ok(buscar(q).paginas.some((p) => p.a === a), q);
});
