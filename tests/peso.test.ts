import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { escena, escenaSerie, series, video } from '../src/lib/datos';
import { ligera } from '../src/lib/ligera';
import { conCodigo, paginaDe, vistas } from '../src/lib/vistas';

test('cada retrato, cartel y comida tiene su versión ligera al día', () => {
  for (const c of ['elenco', 'poster', 'comida']) for (const f of fs.readdirSync(`public/media/${c}`).filter((x) => !x.endsWith('.m.webp'))) {
    const m = `public/media/${c}/${f.replace('.webp', '.m.webp')}`;
    assert.ok(ligera(`/media/${c}/${f}`).srcSet && fs.existsSync(m), `Falta ${m}: corre node scripts/ligeras.mjs`);
    assert.ok(fs.statSync(m).size < fs.statSync(`public/media/${c}/${f}`).size, m);
  }
});

test('cada escena limpia es de un episodio publicado y tiene sus dos tamaños', () => {
  const ids = Object.keys(JSON.parse(fs.readFileSync('src/data/escenas.json', 'utf8')));
  assert.ok(ids.length >= 52);
  for (const id of ids) { const v = video(id); assert.ok(v && !v.corto && !v.proximo, id); const e = escena(v); assert.equal(e.src, `/media/video/${id}-e.webp`); for (const s of ['', '.m']) assert.ok(fs.existsSync(`public/media/video/${id}-e${s}.webp`), id); }
  for (const s of series) assert.ok(fs.existsSync(`public${escenaSerie(s.id).src}`), s.id);
});

test('los textos largos no viajan con el inicio', () => {
  const vistos = new Set<string>();
  const seguir = (f: string) => {
    const r = [f, `${f}.ts`, `${f}.tsx`].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (!r || vistos.has(r)) return; vistos.add(r);
    if (r.endsWith('.json')) return;
    for (const m of fs.readFileSync(r, 'utf8').matchAll(/^(?:import|export)\s[^;]*?from '(\.[^']+)'/gm)) seguir(new URL(m[1], `file:///${r}`).pathname.slice(1));
  };
  seguir('src/main.tsx');
  assert.ok(vistos.has('src/data/parashot.json') && vistos.size > 20);
  for (const x of ['lecturas', 'trivia', 'hojas']) assert.ok(!vistos.has(`src/data/${x}.json`), x);
});

test('cada página compartida sabe qué código pedir', () => {
  for (const v of vistas) { const p = paginaDe(v.ruta); if (v.ruta !== '/') assert.ok(p && fs.existsSync(`src/paginas/${p}.tsx`), v.ruta); }
  const h = conCodigo('<head><script src="/a.js"></head>', { 'src/paginas/Ver.tsx': { file: 'v.js', imports: ['a', 'b'] }, a: { file: 'a.js' }, b: { file: 'b.js', imports: ['a'] } }, 'Ver');
  assert.equal(h.match(/modulepreload/g)?.length, 2); assert.ok(h.includes('/v.js') && h.includes('/b.js'));
});
