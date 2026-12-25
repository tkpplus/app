import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import calendario from '../src/data/calendario.json';
import { GRUPOS, cuantasHojas, dibujos, hoja, hojasDe, pdfSemana, pintarZona } from '../src/lib/colorear';
import { FIESTAS, amigos, parashot, videos } from '../src/lib/datos';
import { TOTAL, cuantas, estampasDe } from '../src/lib/estampas';
import { cuandoEs, festejo } from '../src/lib/festejo';

test('hay un dibujo por parashá, con sus archivos, en el orden de la Torá', () => {
  assert.equal(dibujos.length, 77);
  dibujos.slice(0, 54).forEach((d, i) => { assert.equal(d.n, i + 1); assert.equal(LIBRO[d.grupo - 1], parashot[i].libro, d.id); });
  assert.equal(new Set(dibujos.map((d) => d.id)).size, 77);
  const ids = new Set(amigos.map((a) => a.id));
  for (const d of dibujos) { assert.ok(ids.has(d.amigo), d.id); for (const f of [d.pdf, `/media/colorear/mini/${d.id}.webp`, `/media/colorear/hoja/${d.id}.png`, `/media/colorear/hoja/${d.id}-2.png`, `/media/colorear/estampa/${d.id}.webp`]) assert.ok(fs.existsSync(`public${f}`), f); }
  for (const g of GRUPOS) assert.ok(fs.existsSync(`public/imprimibles/${g.cuaderno}.pdf`), g.cuaderno);
});
const LIBRO = [...new Set(parashot.map((p) => p.libro))];
test('cada Shabat del calendario y cada parashá tienen su PDF completo: la mesa y todas sus hojas', async () => {
  const todas = new Set([...dibujos.slice(0, 54).map((d) => String(d.n)), ...(calendario.semanas as (string | number)[][]).map((s) => s.slice(1).join('-'))]);
  for (const x of todas) { const ns = x.split('-').map(Number); assert.equal((await PDFDocument.load(fs.readFileSync(`public${pdfSemana(ns)}`))).getPageCount(), cuantasHojas(ns), x); }
  for (const d of dibujos) assert.equal((await PDFDocument.load(fs.readFileSync(`public${d.pdf}`))).getPageCount(), hojasDe(d.id).length, d.id);
  for (const d of dibujos) for (const n of hojasDe(d.id)) assert.ok(fs.existsSync(`public${hoja(d.id, n)}`), `${d.id} ${n}`);
});
test('pintar llena solo la zona cerrada y nunca el margen', () => {
  // Un cuadro cerrado de 3 × 3 dentro de una hoja de 7 × 7.
  const w = 7, raya = new Uint8Array(49).fill(255), capa = new Uint32Array(49).fill(1);
  for (let i = 1; i <= 5; i++) for (const j of [w + i, 5 * w + i, i * w + 1, i * w + 5]) raya[j] = 0;
  assert.equal(pintarZona(raya, capa, w, 7, 3, 3, 9), 9); assert.equal(capa.filter((c) => c === 9).length, 9);
  assert.equal(pintarZona(raya, capa, w, 7, 0, 0, 5), 0); assert.equal(pintarZona(raya, capa, w, 7, 1, 1, 5), 0); assert.equal(pintarZona(raya, capa, w, 7, -1, 3, 5), 0);
  assert.equal(capa.filter((c) => c === 5).length, 0);
});
test('las estampas salen de lo visto y de lo leído, sin contar dos veces', () => {
  const v = videos.find((x) => x.parasha)!; const a = { t: 1, d: 1, visto: true, cuando: 1 };
  const e = estampasDe({ avance: { [v.id]: a }, estampas: [v.parasha!, 20] });
  assert.equal(e.parashot.size, v.parasha === 20 ? 1 : 2); assert.equal(cuantas(e), e.parashot.size + new Set(v.quien).size);
  assert.equal(cuantas(estampasDe({ avance: { [v.id]: { ...a, visto: false } } })), 0); assert.equal(TOTAL, 61);
});
test('el inicio se viste diez días antes de la fiesta y se quita al terminar', () => {
  const dia = (s: string) => festejo(new Date(`${s}T12:00:00`));
  const tu = JSON.parse(fs.readFileSync('src/data/calendario.json', 'utf8')).visperas.find(([i, id]: string[]) => id === 'tu-bishvat' && i > '2026-12-24')[0] as string;
  const mas = (n: number) => new Date(Date.parse(`${tu}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  assert.equal(dia(mas(-11))?.id, undefined); assert.equal(dia(mas(-10))?.id, 'tu-bishvat'); assert.equal(dia(mas(1))?.id, 'tu-bishvat'); assert.equal(dia(mas(2)), null);
  assert.equal(cuandoEs(dia(mas(-1))!), 'Empieza mañana, al ponerse el sol'); assert.equal(dia('2026-12-24'), null);
  for (let i = 0; i < 380; i++) { const f = dia(mas(i)); if (f) { assert.ok(FIESTAS.some((x) => x.id === f.id)); assert.ok(!['yom-kipur', 'tisha-beav'].includes(f.id)); } }
});
