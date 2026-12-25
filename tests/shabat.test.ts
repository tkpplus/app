import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dibujos } from '../src/lib/colorear';
import { type Idioma, hallada, linea, objeto, paraUnir, sopa } from '../src/lib/hojas';
import { ANTES, DESPUES, fase, puestaDelSol } from '../src/lib/fase';

const hora = (d: Date, zona: string) => d.toLocaleTimeString('en-GB', { timeZone: zona, hour: '2-digit', minute: '2-digit' });
const cerca = (d: Date, zona: string, espera: string) => { const m = (x: string) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3)); assert.ok(Math.abs(m(hora(d, zona)) - m(espera)) <= 3, `${zona}: ${hora(d, zona)} y se esperaba ${espera}`); };

test('la puesta del sol sale bien en invierno, en verano y en el hemisferio sur', () => {
  // Horas publicadas de la puesta del sol.
  cerca(puestaDelSol(2026, 11, 25, 'America/Mexico_City'), 'America/Mexico_City', '18:05');
  cerca(puestaDelSol(2026, 5, 21, 'America/New_York'), 'America/New_York', '20:31');
  cerca(puestaDelSol(2026, 11, 21, 'Europe/London'), 'Europe/London', '15:53');
  cerca(puestaDelSol(2026, 11, 21, 'America/Argentina/Buenos_Aires'), 'America/Argentina/Buenos_Aires', '20:06');
});
test('la página se viste el viernes al mediodía, cambia antes del sol y se quita al terminar el sábado', () => {
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const en = (d: number, h: number, m = 0) => fase(new Date(2026, 11, d, h, m), z);
  assert.equal(en(24, 20), null); assert.equal(en(25, 11, 59), null); assert.equal(en(25, 12), 'vispera'); assert.equal(en(25, 23), 'shabat'); assert.equal(en(26, 9), 'shabat'); assert.equal(en(26, 23, 59), 'salida'); assert.equal(en(27, 0), null);
  const v = puestaDelSol(2026, 11, 25, z).getTime(), s = puestaDelSol(2026, 11, 26, z).getTime();
  assert.equal(fase(new Date(v - ANTES * 6e4 - 1000), z), 'vispera'); assert.equal(fase(new Date(v - ANTES * 6e4), z), 'shabat');
  assert.equal(fase(new Date(s + DESPUES * 6e4 - 1000), z), 'shabat'); assert.equal(fase(new Date(s + DESPUES * 6e4), z), 'salida');
});
test('cada fecha tiene sus cinco parejas con dibujo, y todas las palabras están en su sopa', () => {
  let n = 0;
  for (const d of dibujos) {
    const u = paraUnir(d.id); assert.equal(u.length, 5, d.id); assert.equal(new Set(u.map((p) => p.he)).size, 5, `${d.id}: dos palabras iguales en hebreo`);
    for (const p of u) { assert.ok(p.es && p.en && p.he && p.fon, d.id); assert.ok(fs.existsSync(`public${objeto(p.id)}`), p.id); }
    for (const i of ['es', 'en', 'he'] as Idioma[]) {
      const s = sopa(d.id, i), w = s.reja[0].length; assert.ok(s.reja.every((r) => r.length === w), `${d.id} ${i}`); assert.equal(new Set(s.palabras).size, s.palabras.length);
      for (const p of s.palabras) { let ok = false; s.reja.forEach((_, y) => { for (let x = 0; x < w && !ok; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const k = p.length - 1; if (hallada(s, linea(x, y, x + a * k, y + b * k)) === p || hallada(s, linea(x + a * k, y + b * k, x, y)) === p) ok = true; } }); assert.ok(ok, `${d.id} ${i}: ${p}`); n++; }
    }
  }
  assert.ok(n > 1300, String(n));
});
test('la línea de la sopa solo es recta o diagonal', () => {
  assert.deepEqual(linea(0, 0, 2, 2), [[0, 0], [1, 1], [2, 2]]); assert.deepEqual(linea(3, 1, 1, 1), [[3, 1], [2, 1], [1, 1]]); assert.deepEqual(linea(0, 0, 2, 1), []);
});
