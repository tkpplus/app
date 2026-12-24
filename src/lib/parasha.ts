import { LIBROS, type Video, parashot, publicados, semana, videos } from './datos';

/** Una parashá completa: el episodio, el cuento, los micro midrashim de Avraham y el corto, en ese orden. */
export type TipoPieza = 'Episodio' | 'Todo en uno' | 'Cuento' | 'Relato' | 'Corto';
export interface Pieza { v: Video; tipo: TipoPieza }
const ORDEN: TipoPieza[] = ['Todo en uno', 'Episodio', 'Cuento', 'Relato', 'Corto'];

export function tipoDe(v: Video): TipoPieza {
  if (v.corto) return 'Corto';
  if (v.serie === 'relatos-avraham') return /completa$/i.test(v.titulo) ? 'Todo en uno' : 'Relato';
  return LIBROS.some((l) => l.id === v.serie) ? 'Episodio' : 'Cuento';
}
export function piezas(n: number): Pieza[] {
  return publicados(videos).filter((v) => v.parasha === n).map((v) => ({ v, tipo: tipoDe(v) }))
    .sort((a, b) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || (a.v.orden ?? 0) - (b.v.orden ?? 0));
}
/** Lo que se reproduce seguido. «Todo en uno» junta los mismos relatos, así que no entra si ya están sueltos. */
export function seguidos(n: number): Pieza[] {
  const l = piezas(n);
  return l.some((x) => x.tipo === 'Relato') ? l.filter((x) => x.tipo !== 'Todo en uno') : l;
}
/** La pieza que sigue o la de antes dentro de la parashá. Después de «Todo en uno» se saltan los relatos que ya se vieron ahí. */
export function vecina(n: number, v: Video, paso: 1 | -1): Video | undefined {
  const l = tipoDe(v) === 'Todo en uno' ? piezas(n).filter((x) => x.tipo !== 'Relato') : seguidos(n);
  return l[l.findIndex((x) => x.v.id === v.id) + paso]?.v;
}
export const rutaDe = (n: number, v: Video) => `/reproducir/${v.id}?parasha=${n}`;

const NOMBRES: Record<TipoPieza, [string, string]> = { 'Todo en uno': ['especial', 'especiales'], Episodio: ['episodio', 'episodios'], Cuento: ['cuento', 'cuentos'], Relato: ['micro midrash', 'micro midrashim'], Corto: ['corto', 'cortos'] };
/** «1 episodio, 1 cuento y 1 corto» */
export function resumenDe(l: Pieza[]): string {
  const partes = ORDEN.map((t) => [t, l.filter((x) => x.tipo === t).length] as const).filter(([, k]) => k).map(([t, k]) => `${k} ${NOMBRES[t][k === 1 ? 0 : 1]}`);
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0] ?? '';
}
/** Las parashot con dos o más piezas largas, empezando por la de esta semana. */
export function parashotCompletas() {
  const hoy = semana()?.parashot[0].n ?? 1;
  return parashot.filter((p) => piezas(p.n).filter((x) => x.tipo !== 'Corto').length > 1).sort((a, b) => ((a.n - hoy + 54) % 54) - ((b.n - hoy + 54) % 54));
}
