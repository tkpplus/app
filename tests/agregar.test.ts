import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error script sin tipos
import { idDe, limpio, opciones, parashaDe, tituloPara } from '../scripts/agregar-video.mjs';
import { parashot, series, publicados, videosDe } from '../src/lib/datos';

test('reconoce los enlaces de YouTube y rechaza otros', () => {
  for (const u of ['https://youtu.be/WsR2TAyVZoY?si=x', 'https://www.youtube.com/watch?v=WsR2TAyVZoY&t=3', 'https://youtube.com/shorts/WsR2TAyVZoY', 'WsR2TAyVZoY']) assert.equal(idDe(u), 'WsR2TAyVZoY');
  for (const u of ['', 'https://vimeo.com/123', 'https://noyoutube.com/watch?v=WsR2TAyVZoY', 'https://youtu.be/../../x']) assert.equal(idDe(u), null);
});
test('deduce la parashá del título', () => {
  assert.equal(parashaDe('Torah Kids Puppets | Parashat 12 Vaieji', parashot), 12);
  assert.equal(parashaDe('Balak en un minuto', parashot), 40);
  assert.equal(parashaDe('Un cuento para dormir', parashot), null);
});
test('lee las opciones', () => assert.deepEqual(opciones(['x', '--serie', 'shabat', '--simular']), { _: ['x'], serie: 'shabat', simular: true }));
test('el número de episodios de cada serie es el real', () => { for (const s of series) assert.equal(s.n, publicados(videosDe(s.id)).length, s.id); });
test('limpia los títulos de YouTube', () => {
  assert.equal(tituloPara('Torah Kids Puppets | Parashat 12 Vaieji - פרשת יב ויחי', 12, false, parashot), 'Vaiejí');
  assert.equal(tituloPara('Torah Kids Puppets | Parashá 12 Vaiejí #educación #infantil', 12, true, parashot), 'Vaiejí en un minuto');
  assert.equal(tituloPara('¿Etrog o Caballo? 🐴 🍋 | La decisión más difícil (Parashat Vaijí)', 12, false, parashot), '¿Etrog o Caballo?');
  assert.equal(limpio('Un viaje a París'), 'Un viaje a París');
});
