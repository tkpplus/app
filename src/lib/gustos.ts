import { useSyncExternalStore } from 'react';

/** Cómo le gusta ver a esta casa: se recuerda entre videos y visitas, en este navegador. */
export interface Gustos { volumen: number; mudo: boolean; velocidad: number; seguir: boolean; fondo: boolean; lista: boolean; cine: boolean; subtitulos: boolean; previa: boolean }
const CLAVE = 'tkp.plus.reproductor';
const INICIAL: Gustos = { volumen: 100, mudo: false, velocidad: 1, seguir: true, fondo: true, lista: true, cine: false, subtitulos: false, previa: true };
export const VELOCIDADES = [0.75, 1, 1.25, 1.5];

export function sanear(x: unknown): Gustos {
  const g = { ...INICIAL };
  if (!x || typeof x !== 'object') return g;
  const o = x as Partial<Record<keyof Gustos, unknown>>;
  if (typeof o.volumen === 'number' && o.volumen >= 0 && o.volumen <= 100) g.volumen = Math.round(o.volumen);
  if (typeof o.velocidad === 'number' && VELOCIDADES.includes(o.velocidad)) g.velocidad = o.velocidad;
  for (const k of ['mudo', 'seguir', 'fondo', 'lista', 'cine', 'subtitulos', 'previa'] as const) if (typeof o[k] === 'boolean') g[k] = o[k];
  return g;
}

let gustos = INICIAL;
try { gustos = sanear(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')); } catch { /* sin almacenamiento */ }
const oyentes = new Set<() => void>();
export function cambiarGustos(c: Partial<Gustos>) {
  gustos = { ...gustos, ...c };
  try { localStorage.setItem(CLAVE, JSON.stringify(gustos)); } catch { /* modo privado */ }
  oyentes.forEach((f) => f());
}
export const usarGustos = () => useSyncExternalStore((f) => { oyentes.add(f); return () => { oyentes.delete(f); }; }, () => gustos);
