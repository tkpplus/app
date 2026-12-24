import { type Amigo, amigos, parashot, video } from './datos';
import type { Perfil } from './perfil';

/** El álbum: una estampa por parashá y una por amigo. Lo que ya se había visto cuenta desde el principio. */
export function estampasDe(p: Pick<Perfil, 'avance' | 'estampas'>) {
  const vistos = Object.entries(p.avance).filter(([, a]) => a.visto).map(([id]) => video(id)).filter((v) => !!v);
  return {
    parashot: new Set([...(p.estampas ?? []), ...vistos.flatMap((v) => (v.parasha ? [v.parasha] : []))]),
    amigos: new Set(vistos.flatMap((v) => v.quien)),
  };
}
export const TOTAL = parashot.length + amigos.length;
export const cuantas = (e: ReturnType<typeof estampasDe>) => e.parashot.size + amigos.filter((a: Amigo) => e.amigos.has(a.id)).length;
