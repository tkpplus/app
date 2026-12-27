import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cuadricula, dia, fechaHebrea, letras, marcasDe } from '../src/lib/calendario';
import { ayudantes, buscar, parashot, retrato } from '../src/lib/datos';
import { lecturas } from '../src/lib/lecturas';

const nombres = (a: number, m: number, d: number) => marcasDe(dia(a, m - 1, d)).map((x) => x.nombre);

test('fechas hebreas conocidas', () => {
  for (const [a, m, d, t] of [[2026, 12, 23, '13 de tevet de 5787'], [2026, 9, 12, '1 de tishrei de 5787'], [2027, 3, 10, '1 de adar II de 5787'], [2027, 4, 21, '14 de nisán de 5787'], [1948, 5, 14, '5 de iyar de 5708']] as const)
    assert.equal(fechaHebrea(dia(a, m - 1, d)).texto, t);
});
test('todos los meses hebreos tienen nombre en español y en hebreo', () => {
  for (let i = 0; i < 1500; i++) { const f = fechaHebrea(dia(2026, 0, 1 + i)); assert.match(f.mes, /^(tishrei|jeshván|kislev|tevet|shevat|adar( I{1,2})?|nisán|iyar|siván|tamuz|av|elul)$/); assert.ok(f.hebreo.split(' ')[1]); }
});
test('numeración hebrea', () => { assert.deepEqual([1, 10, 15, 16, 20, 29, 30].map(letras), ['א', 'י', 'טו', 'טז', 'כ', 'כט', 'ל']); });
test('fiestas en la fecha hebrea que les toca', () => {
  const debe: Record<string, string> = { 'Rosh Hashaná, día 1': '1 de tishrei', 'Yom Kipur': '10 de tishrei', 'Sucot, día 1': '15 de tishrei', 'Sheminí Atzéret': '22 de tishrei', 'Simjat Torá': '23 de tishrei', 'Janucá, día 1': '25 de kislev', 'Tu Bishvat': '15 de shevat', 'Pésaj, día 1': '15 de nisán', 'Lag BaÓmer': '18 de iyar', 'Shavuot, día 1': '6 de siván' };
  const vistas = new Set<string>();
  for (let i = 0; i < 2200; i++) { const d = dia(2026, 0, 1 + i); for (const x of marcasDe(d)) { const f = fechaHebrea(d); if (debe[x.nombre]) { vistas.add(x.nombre); assert.equal(`${f.dia} de ${f.mes}`, debe[x.nombre], x.nombre); } if (x.nombre === 'Purim') assert.match(`${f.dia} ${f.mes}`, /^14 adar( II)?$/); } }
  assert.equal(vistas.size, Object.keys(debe).length);
});
test('lecturas especiales: caen en Shabat y en orden (2026 y 2027, año bisiesto)', () => {
  assert.ok(nombres(2026, 2, 14).includes('Shabat Shekalim')); assert.ok(nombres(2026, 2, 28).includes('Shabat Zajor'));
  assert.ok(nombres(2026, 3, 7).includes('Shabat Pará')); assert.ok(nombres(2026, 3, 14).includes('Shabat Hajodesh'));
  assert.ok(nombres(2027, 3, 6).includes('Shabat Shekalim')); assert.ok(nombres(2027, 4, 3).includes('Shabat Hajodesh'));
  for (let i = 0; i < 2200; i++) { const d = dia(2026, 0, 1 + i); if (marcasDe(d).some((x) => x.tipo === 'lectura' || x.tipo === 'parasha')) assert.equal(d.getDay(), 6); }
});
test('cuadrícula: semanas completas de domingo a Shabat', () => {
  for (let m = 0; m < 48; m++) { const c = cuadricula(2026, m); assert.equal(c.length % 7, 0); assert.equal(c[0].getDay(), 0); assert.ok(c.some((d) => d.getDate() === 1)); assert.equal(new Set(c.map((d) => d.toDateString())).size, c.length); }
});
test('lo rescatado del sitio anterior está completo', () => {
  for (const a of ayudantes) assert.ok(fs.existsSync('public' + retrato(a.id)), a.id);
  assert.equal(lecturas.filter((p) => p.palabra).length, 54);
  assert.equal(buscar('calendario').paginas.length, 1); assert.equal(buscar('gamalin').amigos.length, 1);
});
test('las 54 parashot tienen lectura corta, para niños y completa, con preguntas, dato y enlace propio', () => {
  assert.equal(parashot.length, 54);
  for (const p of lecturas) { assert.equal(p.retos, p.preguntas.length, p.nombre);
    assert.ok(p.resumen && p.mensaje && p.dato && p.texto.length > 1 && p.completo.length > 2, p.nombre);
    const n = p.completo.join(' ').split(/\s+/).length; assert.ok(n > 120 && n < 320, `${p.nombre}: ${n} palabras`);
    assert.ok(p.preguntas.length >= 3, p.nombre);
    for (const q of p.preguntas) { assert.equal(new Set(q.o).size, q.o.length, q.p); assert.ok(q.r in q.o, q.p); }
  }
});
