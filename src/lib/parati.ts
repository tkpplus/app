import { type Video, publicados, semana, tieneFoto, video, videos } from './datos';
import type { Perfil } from './perfil';

export interface ParaTi { por: Video; gusto: boolean; l: Video[] }
/**
 * Sugerencias a partir de lo que este perfil vio o marcó con «Me gusta». Todo se calcula en el navegador y nada sale de él.
 * No hay porcentajes: se dice cuál fue el video que dio la idea.
 */
export function paraTi(p: Pick<Perfil, 'avance' | 'gusta'>, cuantas = 2): ParaTi[] {
  const gustan = (p.gusta ?? []).map((id) => video(id)).filter((v): v is Video => !!v && !v.proximo);
  const vistos = Object.entries(p.avance).filter(([, a]) => a.visto || a.t / (a.d || 1) > 0.5).sort((a, b) => b[1].cuando - a[1].cuando)
    .map(([id]) => video(id)).filter((v): v is Video => !!v && !v.corto && !gustan.includes(v));
  const usados = new Set([...gustan, ...vistos].map((v) => v.id));
  const filas: ParaTi[] = [];
  for (const [por, gusto] of [...gustan.map((v) => [v, true] as const), ...vistos.map((v) => [v, false] as const)]) {
    if (filas.length >= cuantas) break;
    if (filas.some((f) => f.por.serie === por.serie)) continue; // dos filas de la misma serie dirían lo mismo
    const l = publicados(videos).filter((v) => !v.corto && !usados.has(v.id)).map((v) => ({ v, n: parecido(por, v) })).filter((x) => x.n >= 2)
      .sort((a, b) => b.n - a.n || b.v.vistas - a.v.vistas).slice(0, 12).map((x) => x.v);
    if (l.length < 3) continue;
    l.forEach((v) => usados.add(v.id));
    filas.push({ por, gusto, l });
  }
  return filas;
}
/** Misma parashá o fiesta pesa más que la serie, y la serie más que los amigos que salen. */
export function parecido(a: Video, b: Video): number {
  const series = (v: Video) => [v.serie, ...v.otras];
  return (a.parasha && a.parasha === b.parasha ? 4 : 0) + (a.fiesta && a.fiesta === b.fiesta ? 4 : 0)
    + (series(a).some((s) => series(b).includes(s)) ? 3 : 0) + Math.min(2, a.quien.filter((q) => b.quien.includes(q)).length);
}

export interface Sugerencia { v: Video; por: string }
/**
 * Una recomendación al azar para la cabecera de Ver. Salen más seguido la parashá de la semana y lo parecido a lo que ya le gustó al perfil.
 * Evita lo ya visto y lo que acaba de salir (`fuera`), mientras quede algo más.
 */
export function sugerir(p: Pick<Perfil, 'avance' | 'gusta'>, fuera: string[] = [], azar: () => number = Math.random): Sugerencia {
  const hoy = semana()?.parashot.map((x) => x.n) ?? [];
  const razones = new Map<string, string>();
  for (const f of paraTi(p)) for (const v of f.l) razones.set(v.id, `Porque ${f.gusto ? 'te gustó' : 'viste'} ${f.por.titulo}`);
  const todos = publicados(videos).filter((v) => !v.corto && tieneFoto(v));
  const nuevos = todos.filter((v) => !fuera.includes(v.id) && !p.avance[v.id]?.visto);
  const l = nuevos.length ? nuevos : todos.filter((v) => v.id !== fuera[0]);
  const peso = (v: Video) => (v.parasha && hoy.includes(v.parasha) ? 5 : razones.has(v.id) ? 3 : 1);
  let r = azar() * l.reduce((t, v) => t + peso(v), 0);
  const v = l.find((x) => (r -= peso(x)) < 0) ?? l[l.length - 1];
  const por = v.parasha && hoy.includes(v.parasha) ? 'La parashá de esta semana' : razones.get(v.id) ?? (p.avance[v.id]?.visto ? 'Para verlo otra vez' : 'Te lo recomendamos');
  return { v, por };
}
