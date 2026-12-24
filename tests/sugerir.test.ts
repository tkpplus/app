import test from 'node:test';
import assert from 'node:assert/strict';
import { publicados, tieneFoto, videos } from '../src/lib/datos';
import { sugerir } from '../src/lib/parati';

const nada = { avance: {}, gusta: [] };
const largos = publicados(videos).filter((v) => !v.corto && tieneFoto(v));

test('nunca sugiere cortos, próximos ni videos sin foto grande', () => {
  for (let i = 0; i < 200; i++) { const { v, por } = sugerir(nada, [], () => i / 200); assert.ok(largos.includes(v)); assert.ok(por); }
});
test('pedir otra no repite lo que acaba de salir', () => {
  const fuera: string[] = [];
  for (let i = 0; i < 25; i++) { const { v } = sugerir(nada, fuera); assert.ok(!fuera.includes(v.id)); fuera.unshift(v.id); }
});
test('deja fuera lo ya visto y, si se vio todo, sigue funcionando', () => {
  const avance = Object.fromEntries(largos.map((v, i) => [v.id, { t: 1, d: 1, cuando: i, visto: true }]));
  const { [largos[3].id]: _, ...casi } = avance;
  assert.equal(sugerir({ avance: casi, gusta: [] }).v.id, largos[3].id);
  assert.ok(sugerir({ avance, gusta: [] }, [largos[0].id]).v.id !== largos[0].id);
});
test('la razón nombra un video que de verdad le gustó', () => {
  const gusta = [largos[10].id];
  const razones = new Set(Array.from({ length: 300 }, (_, i) => sugerir({ avance: {}, gusta }, [], () => i / 300).por));
  assert.ok(razones.has(`Porque te gustó ${largos[10].titulo}`));
});
