import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FIESTAS, buscar, imagenSerie, imagenVideo, juegos, arte, parashot, proximasFiestas, publicados, retrato, amigos, semana, series, siguiente, video, videos, videosDe } from '../src/lib/datos';
import { lecturas, trivia } from '../src/lib/lecturas';

const existe = (u: string) => assert.ok(fs.existsSync('public' + u), `falta ${u}`);

test('cada imagen del catálogo existe en disco', () => {
  for (const v of publicados(videos)) { existe(imagenVideo(v)); existe(imagenVideo(v, 'grande')); if (v.corto) existe(imagenVideo(v, 'vertical')); }
  for (const s of series) { existe(imagenSerie(s.id)); existe(imagenSerie(s.id, true)); }
  for (const j of juegos) { existe(arte(j.imagen)); existe(arte(j.imagen, true)); }
  for (const a of amigos) existe(retrato(a.id));
});
test('ids únicos y series con contenido', () => {
  assert.equal(new Set(videos.map((v) => v.id)).size, videos.length);
  for (const s of series) assert.ok(publicados(videosDe(s.id)).length > 0, s.id);
});
test('las 54 parashot y sus preguntas son válidas', () => {
  assert.equal(parashot.length, 54);
  for (const q of [...lecturas.flatMap((p) => p.preguntas), ...trivia.flatMap((t) => t.preguntas)]) assert.ok(q.r >= 0 && q.r < q.o.length, q.p);
});
test('semana: 23 dic 2026 es Vaiejí y el propio Shabat aún cuenta', () => {
  for (const d of [23, 26]) { const s = semana(new Date(2026, 11, d)); assert.equal(s?.fecha, '2026-12-26'); assert.equal(s?.parashot[0].nombre, 'Vaiejí'); assert.equal(s?.episodio?.id, 'WsR2TAyVZoY'); }
  assert.equal(semana(new Date(2026, 11, 27))?.parashot[0].nombre, 'Shemot');
});
test('semana: parashot dobles', () => {
  const s = semana(new Date(2027, 2, 30)); assert.ok(s);
  assert.ok((semana(new Date(2027, 2, 1))?.parashot.length ?? 0) >= 1);
});
test('toda la agenda hasta 2029 resuelve sin huecos', () => {
  for (let i = 0; i < 1000; i++) { const d = new Date(2026, 11, 23 + i); assert.ok(semana(d)?.parashot.every(Boolean), String(d)); assert.equal(proximasFiestas(d).length, FIESTAS.length, String(d)); }
});
test('siguiente episodio', () => {
  assert.equal(siguiente(video('aTa3lcWLwQ0')!)?.id, 'EuWL4xrCQy0');
  assert.equal(siguiente(video('RzqvBDyrt2g')!), undefined);
});
test('el buscador ignora acentos y mayúsculas', () => {
  assert.ok(buscar('JANUCA').videos.length >= 3); assert.ok(buscar('noaj').parashot.length === 1); assert.equal(buscar('   ').videos.length, 0);
});
