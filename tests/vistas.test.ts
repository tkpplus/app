import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { borrarPinturas, clavePintura, mudarPinturas } from '../src/lib/pinturas';
import { conVista, vistas } from '../src/lib/vistas';

const caja = (d: Record<string, string>, tope = Infinity) => { const m = new Map(Object.entries(d)); return { m, get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => { m.delete(k); }, setItem: (k: string, v: string) => { if (m.size >= tope) throw new Error('lleno'); m.set(k, v); } }; };

test('cada página que se comparte tiene su dirección, su texto y una foto que existe', () => {
  assert.equal(new Set(vistas.map((v) => v.ruta)).size, vistas.length);
  for (const v of vistas) { assert.ok(v.titulo && v.texto, v.ruta); assert.ok(fs.existsSync(`public${v.foto}`), `${v.ruta} ${v.foto}`); }
  for (const u of fs.readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/tkpplus\.vercel\.app(\/[^<]+)<\/loc>/g)) assert.ok(vistas.some((v) => v.ruta === u[1]), u[1]);
});
test('la vista cambia título, texto, dirección y foto, y cuida las comillas', () => {
  const h = conVista(fs.readFileSync('index.html', 'utf8'), { ruta: '/x', titulo: 'A "b" & $1', texto: 'c <d>', foto: '/f' }, 'https://s', '/f.jpg');
  assert.match(h, /<title>A &quot;b&quot; &amp; \$1 \| TKP\+<\/title>/); assert.match(h, /og:url" content="https:\/\/s\/x"/); assert.match(h, /og:image" content="https:\/\/s\/f\.jpg"/); assert.match(h, /name="description" content="c &lt;d&gt;"/);
});
test('los dibujos de antes pasan a cada perfil y al borrar uno solo se van los suyos', () => {
  const c = caja({ 'tkp.plus.pintura3.noaj': '[1]', 'tkp.plus.pintura3.noaj-2': '[2]', otra: 'x' });
  mudarPinturas(c, ['a', 'ab']); mudarPinturas(c, ['a', 'ab']);
  assert.equal(c.getItem(clavePintura('a', 'noaj', 1)), '[1]'); assert.equal(c.getItem(clavePintura('ab', 'noaj', 2)), '[2]'); assert.equal(c.getItem('tkp.plus.pintura3.noaj'), null);
  borrarPinturas(c, 'a'); assert.deepEqual([...c.m.keys()].sort(), ['otra', 'tkp.plus.pintura4.ab.noaj', 'tkp.plus.pintura4.ab.noaj-2']);
});
test('si no hay espacio para mudar un dibujo, el original se queda', () => {
  const c = caja({ 'tkp.plus.pintura3.noaj': '[1]' }, 2);
  assert.throws(() => mudarPinturas(c, ['a', 'b'])); assert.equal(c.getItem('tkp.plus.pintura3.noaj'), '[1]');
});
