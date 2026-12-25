import json from '../data/colorear.json';

/** Una fecha para imprimir: cuatro hojas (la escena, el retrato con su palabra, unir y la sopa de letras). `n` es la parashá del 1 al 54; de ahí en adelante son fiestas y fechas. */
export interface Dibujo { id: string; n: number; grupo: number; pdf: string; nombre: string; escena: string; frase: string; palabra: string; amigo: string }
export const dibujos = json as Dibujo[];
export const dibujo = (id?: string) => dibujos.find((d) => d.id === id);
export const dibujoDeParasha = (n: number) => dibujos[n - 1];

export const GRUPOS = [
  { g: 1, nombre: 'Bereshit', cuaderno: 'cuadernillo-1-bereshit' }, { g: 2, nombre: 'Shemot', cuaderno: 'cuadernillo-2-shemot' }, { g: 3, nombre: 'Vayikrá', cuaderno: 'cuadernillo-3-vayikra' },
  { g: 4, nombre: 'Bamidbar', cuaderno: 'cuadernillo-4-bamidbar' }, { g: 5, nombre: 'Devarim', cuaderno: 'cuadernillo-5-devarim' },
  { g: 6, nombre: 'Fiestas', cuaderno: 'cuadernillo-6-festividades' }, { g: 7, nombre: 'Fechas especiales', cuaderno: 'cuadernillo-7-fechas-especiales' },
];
export const mini = (id: string) => `/media/colorear/mini/${id}.webp`;
export const hoja = (id: string, palabra = false) => `/media/colorear/hoja/${id}${palabra ? '-2' : ''}.png`;
export const estampa = (id: string) => `/media/colorear/estampa/${id}.webp`;

/** Pinta de un color la zona cerrada por líneas donde se tocó. Devuelve cuántos puntos pintó; el margen de la hoja no se pinta. */
export function pintarZona(raya: Uint8Array, capa: Uint32Array, w: number, h: number, x: number, y: number, color: number): number {
  const i0 = y * w + x;
  if (x < 0 || y < 0 || x >= w || y >= h || raya[i0] < 150) return 0;
  const visto = new Uint8Array(w * h); const pila = new Int32Array(w * h); let n = 1, k = 0;
  pila[0] = i0; visto[i0] = 1;
  while (k < n) {
    const i = pila[k++], cx = i % w;
    const poner = (j: number) => { if (!visto[j] && raya[j] >= 150) { visto[j] = 1; pila[n++] = j; } };
    if (cx > 0) poner(i - 1); if (cx < w - 1) poner(i + 1); if (i >= w) poner(i - w); if (i < w * (h - 1)) poner(i + w);
  }
  if (visto[0]) return 0;
  for (let j = 0; j < n; j++) capa[pila[j]] = color;
  return n;
}
