import type { ReactNode } from 'react';
import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { semana } from '../lib/datos';
import { ligera } from '../lib/ligera';

/** Mientras dura Shabat, Benny lee en un puff en lugar de lo que descansa: imprimir o comprar. */
export function Descanso({ titulo, children }: { titulo: string; children: ReactNode }) {
  const p = semana()?.parashot[0];
  return (
    <div className="tienda-pronto reposo">
      <div><h1>{titulo}</h1><p className="descanso">Shabat Shalom</p><p>{children}</p>
        {p && <div className="acciones"><Link className="boton oro" to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />Leer la parashá</Link></div>}</div>
      <img {...ligera('/media/arte/benny-descansa.webp', 900)} alt="Benny, recostado en un puff, lee un libro junto a la jalá tapada y la copa" width="1600" height="1351" />
    </div>
  );
}
