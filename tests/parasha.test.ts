import test from 'node:test';
import assert from 'node:assert/strict';
import { parashot, publicados, series, video, videos } from '../src/lib/datos';
import { parashotCompletas, piezas, resumenDe, seguidos, tipoDe, vecina } from '../src/lib/parasha';
import { paraTi } from '../src/lib/parati';

const av = (cuando: number, visto = true) => ({ t: visto ? 100 : 20, d: 100, cuando, visto });

test('la parashá completa va en orden: episodio, cuento, relatos y corto', () => {
  assert.deepEqual(piezas(13).map((x) => x.tipo), ['Episodio', 'Cuento', 'Corto']);
  assert.deepEqual(seguidos(50).map((x) => x.v.titulo), ['El Misterio del Hilo Rojo', 'El Ciego y la Antorcha', 'Las Doce Piedras Gigantes', 'Los Dos Montes', 'El Secreto de las Puertas']);
  assert.equal(piezas(50)[0].tipo, 'Todo en uno');
  assert.equal(resumenDe(piezas(13)), '1 episodio, 1 cuento y 1 corto');
});
test('se puede recorrer cada parashá de principio a fin sin repetir ni salirse', () => {
  for (const p of parashot) {
    const l = seguidos(p.n); if (!l.length) continue;
    const pasos = [l[0].v.id]; let v = vecina(p.n, l[0].v, 1);
    while (v) { assert.equal(v.parasha, p.n); assert.ok(!pasos.includes(v.id)); assert.equal(vecina(p.n, v, -1)?.id, pasos.at(-1)); pasos.push(v.id); v = vecina(p.n, v, 1); }
    assert.equal(pasos.length, l.length, p.nombre);
  }
  const junta = piezas(50)[0].v; assert.equal(tipoDe(junta), 'Todo en uno'); assert.equal(vecina(50, junta, 1), undefined);
});
test('las parashot completas tienen al menos dos piezas largas', () => {
  const l = parashotCompletas(); assert.ok(l.length >= 8);
  for (const p of l) assert.ok(piezas(p.n).filter((x) => !x.v.corto).length > 1, p.nombre);
});
test('las sugerencias salen de lo que se vio o gustó, sin repetir y con su motivo', () => {
  assert.deepEqual(paraTi({ avance: {} }), []);
  assert.deepEqual(paraTi({ avance: { '8rAPAkIKRHE': av(1, false) } }), [], 'empezar un video no basta');
  const f = paraTi({ gusta: ['LZTK1FxEbR4', 'ya-no-existe'], avance: { cqd6YZU86nM: av(2) } });
  assert.deepEqual(f.map((x) => [x.por.id, x.gusto]), [['LZTK1FxEbR4', true], ['cqd6YZU86nM', false]]);
  const ids = f.flatMap((x) => x.l.map((v) => v.id));
  assert.equal(new Set(ids).size, ids.length); assert.ok(!ids.includes('LZTK1FxEbR4') && !ids.includes('cqd6YZU86nM'));
  assert.equal(f[0].l[0].parasha, video('LZTK1FxEbR4')!.parasha, 'primero lo de la misma parashá');
});
test('cada episodio y cada serie tienen su propia descripción', () => {
  const l = [...publicados(videos), ...series].map((x) => x.desc);
  assert.equal(new Set(l).size, l.length);
  for (const d of l) { assert.ok(d.length > 15 && d.length < 220, d); assert.match(d, /[.?!»…]$/); assert.doesNotMatch(d, /https?:|suscr[ií]b|#/i); }
});
