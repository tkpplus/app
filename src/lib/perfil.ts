import { useSyncExternalStore } from 'react';
import { borrarPinturas, mudarPinturas } from './pinturas';

export interface Avance { t: number; d: number; cuando: number; visto: boolean }
/** Peques: cuentos, juegos y amigos primero, lectura corta, descanso antes y sin enlaces que salgan de TKP+. */
export type Tipo = 'familia' | 'peques';
export interface Perfil {
  id: string; nombre: string; amigo: string; tipo?: Tipo;
  avance: Record<string, Avance>;
  lista: string[]; // "v:id" video, "s:id" serie, "j:id" juego
  records: Record<string, number>;
  /** Videos marcados con «Me gusta», el más reciente primero. Los perfiles de antes no lo tienen. */
  gusta?: string[];
  /** Parashot leídas o con su reto contestado. Las de los videos vistos salen de `avance`. */
  estampas?: number[];
}
interface Estado { perfiles: Perfil[]; activo: string | null }

const CLAVE = 'tkp.plus.v1';
const nuevo = (nombre: string, amigo: string, tipo: Tipo, id = Math.random().toString(36).slice(2, 9)): Perfil => ({ tipo,
  id, nombre, amigo, avance: {}, lista: [], records: {},
});

function leer(): Estado {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    if (e && Array.isArray(e.perfiles) && e.perfiles.length) return e;
  } catch { /* datos dañados o almacenamiento bloqueado: se empieza de cero */ }
  // Con id fijo: hasta que se elige perfil no se guardan, y sus dibujos deben encontrarse en la siguiente visita.
  return { perfiles: [nuevo('Familia', 'yosef', 'familia', 'familia'), nuevo('Peques', 'benny', 'peques', 'peques')], activo: null };
}

let estado = leer();
try { mudarPinturas(localStorage, estado.perfiles.map((p) => p.id)); } catch { /* sin espacio o almacenamiento bloqueado */ }
const oyentes = new Set<() => void>();
function guardar(e: Estado) {
  estado = e;
  try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* modo privado */ }
  oyentes.forEach((f) => f());
}
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f); }; };
window.addEventListener('storage', (ev) => { if (ev.key === CLAVE) { estado = leer(); oyentes.forEach((f) => f()); } });

export const useEstado = () => useSyncExternalStore(suscribir, () => estado);
const actual = () => estado.perfiles.find((p) => p.id === estado.activo) ?? estado.perfiles[0];
export const usePerfil = () => { useEstado(); return actual(); };

/** Los perfiles guardados antes de que hubiera tipos se reconocen por el nombre. */
export const esPeques = (p: Pick<Perfil, 'nombre' | 'tipo'>) => (p.tipo ? p.tipo === 'peques' : /^peques?$/i.test(p.nombre.trim()));

function cambiar(f: (p: Perfil) => Perfil) {
  const id = actual().id;
  guardar({ ...estado, perfiles: estado.perfiles.map((p) => (p.id === id ? f(p) : p)) });
}

export const elegirPerfil = (id: string) => guardar({ ...estado, activo: id });
export function crearPerfil(nombre: string, amigo: string, tipo: Tipo) {
  const p = nuevo(nombre, amigo, tipo);
  guardar({ perfiles: [...estado.perfiles, p], activo: estado.activo });
}
export const editarPerfil = (id: string, c: Partial<Pick<Perfil, 'nombre' | 'amigo' | 'tipo'>>) =>
  guardar({ ...estado, perfiles: estado.perfiles.map((p) => (p.id === id ? { ...p, ...c } : p)) });
export function borrarPerfil(id: string) {
  if (estado.perfiles.length < 2) return;
  guardar({ perfiles: estado.perfiles.filter((p) => p.id !== id), activo: estado.activo === id ? null : estado.activo });
  try { borrarPinturas(localStorage, id); } catch { /* almacenamiento bloqueado */ }
}

export function alternarLista(clave: string) {
  cambiar((p) => ({ ...p, lista: p.lista.includes(clave) ? p.lista.filter((x) => x !== clave) : [clave, ...p.lista] }));
}
export function alternarGusta(id: string) {
  cambiar((p) => { const g = p.gusta ?? []; return { ...p, gusta: g.includes(id) ? g.filter((x) => x !== id) : [id, ...g] }; });
}
export function ganarEstampa(n: number) {
  if (!actual().estampas?.includes(n)) cambiar((p) => ({ ...p, estampas: [...(p.estampas ?? []), n] }));
}
export function anotarAvance(id: string, t: number, d: number) {
  if (!d || t < 3) return;
  cambiar((p) => ({ ...p, avance: { ...p.avance, [id]: { t, d, cuando: Date.now(), visto: t / d > 0.92 || !!p.avance[id]?.visto && t / d > 0.9 } } }));
}
export const quitarAvance = (id: string) =>
  cambiar((p) => { const { [id]: _, ...resto } = p.avance; return { ...p, avance: resto }; });
export function anotarRecord(juego: string, puntos: number) {
  if (puntos > (actual().records[juego] ?? 0)) cambiar((p) => ({ ...p, records: { ...p.records, [juego]: puntos } }));
}
