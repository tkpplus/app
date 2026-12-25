import json from '../data/hojas.json';

/** Las hojas de juego de cada fecha, sacadas de los PDF: cinco palabras para unir y una sopa de letras por idioma. */
export interface Palabra { id: string; es: string; en: string; he: string; fon: string }
export type Idioma = 'es' | 'en' | 'he';
export interface Sopa { /** Renglones en el orden en que se leen: los de hebreo empiezan por la derecha. */ reja: string[]; palabras: string[] }
interface Cruda { u: string[]; es: string[]; en: string[]; he: string[] }
const { palabras, hojas } = json as unknown as { palabras: Record<string, string[]>; hojas: Record<string, Cruda> };

export const objeto = (id: string) => `/media/colorear/objeto/${id}.webp`;
export const paraUnir = (id: string): Palabra[] => hojas[id].u.map((x) => { const [es, en, he, fon] = palabras[x]; return { id: x, es, en, he, fon }; });
export const sopa = (id: string, i: Idioma): Sopa => ({ reja: hojas[id][i][0].split(' '), palabras: hojas[id][i][1].split(' ') });

/** Las casillas entre dos letras, si están en línea recta o en diagonal. */
export function linea(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [];
  return Array.from({ length: n + 1 }, (_, k) => [x0 + Math.sign(dx) * k, y0 + Math.sign(dy) * k]);
}
/** La palabra de la lista que forman esas casillas, leída en cualquiera de los dos sentidos. */
export function hallada(s: Sopa, casillas: [number, number][]): string | undefined {
  const t = casillas.map(([x, y]) => s.reja[y]?.[x] ?? '').join(''); const r = [...t].reverse().join('');
  return s.palabras.find((p) => p === t || p === r);
}
