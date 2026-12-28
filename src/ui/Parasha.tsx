import { Check, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type Parasha, arte, color, escena, imagenVideo, minutos, videos } from '../lib/datos';
import { ancha } from '../lib/ligera';
import { type Pieza, piezas, resumenDe, rutaDe, seguidos } from '../lib/parasha';
import { usePerfil } from '../lib/perfil';
import { TrasElCristal } from './EnProduccion';
import { tono } from './Tarjetas';

/** Una pieza de la parashá como carátula. Abre la sala y desde ahí siguen solas las demás. */
function Carta({ n, x, grande }: { n: number; x: Pieza; grande?: boolean }) {
  const av = usePerfil().avance[x.v.id];
  const vertical = x.v.corto && !grande, foto = escena(x.v);
  return (
    <li className={grande ? 'grande' : undefined}>
      <Link className="carta" to={rutaDe(n, x.v)} viewTransition data-previa={x.v.id} style={tono(color(x.v.id))}>
        <img {...(vertical ? { src: imagenVideo(x.v, 'vertical') } : { ...ancha(foto.src), style: { objectPosition: `${foto.x} 50%` } })} alt="" loading="lazy" decoding="async" />
        <span className="letrero"><strong>{x.v.titulo}</strong><small>{x.tipo === 'Relato' ? 'Micro midrash' : x.tipo}, {minutos(x.v.seg)}</small></span>
        <span className="play" data-visto={av?.visto || undefined}>{av?.visto ? <><Check size={20} strokeWidth={3} /><span className="solo-lector">Ya lo viste</span></> : <Play size={grande ? 26 : 18} fill="currentColor" />}</span>
        {av && !av.visto && <span className="avance"><i style={{ transform: `scaleX(${av.t / av.d})` }} /></span>}
      </Link>
    </li>
  );
}

/** La página derecha del libro: todo lo que se puede ver de una parashá, y un botón que lo reproduce seguido. */
export function CineParasha({ p }: { p: Parasha }) {
  const { avance } = usePerfil();
  const l = piezas(p.n), orden = seguidos(p.n);
  const pronto = videos.filter((x) => x.proximo && x.parasha === p.n);
  const taller = <p className="pronto">Estamos produciendo algo asombroso para ti{pronto.length ? `: ${pronto.map((x) => x.titulo).join(', ')}` : ''}.</p>;
  if (!l.length) return (
    <section className="cine-parasha en-taller" aria-label={`Videos de ${p.nombre}`}>
      <TrasElCristal src={arte('estudio', true)} />
      <h2>Estamos produciendo algo asombroso para ti</h2>
      <p>{pronto.length ? `Pronto verás aquí ${pronto.map((x) => x.titulo).join(', ')}.` : `El video de ${p.nombre} está en el taller.`} Mientras tanto, lee su historia y contesta el reto.</p>
    </section>
  );
  const primera = orden.find((x) => !avance[x.v.id]?.visto) ?? orden[0];
  const empezo = orden.some((x) => avance[x.v.id]) && orden.some((x) => !avance[x.v.id]?.visto);
  return (
    <section className="cine-parasha" aria-label={`Videos de ${p.nombre}`} style={tono(color(l[0].v.id))}>
      <Link className="boton oro" to={rutaDe(p.n, primera.v)} viewTransition><Play size={20} fill="currentColor" />{empezo ? 'Seguir donde vas' : orden.length > 1 ? 'Ver todo seguido' : 'Ver ahora'}</Link>
      <p>{resumenDe(orden)}, {minutos(orden.reduce((t, x) => t + x.v.seg, 0))} en total.{orden.length > 1 ? ' Empiezas uno y los demás siguen solos.' : ''}</p>
      <ul className="cartas" data-cols={l.length === 2 ? 1 : l.length === 3 || l.length === 5 ? 2 : 3} data-cola={l.length > 5 ? (l.length - 1) % 3 : 0}>{l.map((x, i) => <Carta key={x.v.id} n={p.n} x={x} grande={i === 0} />)}</ul>
      {pronto.length > 0 && taller}
    </section>
  );
}

/** Una parashá como mazo de carátulas, para las filas. */
export function TarjetaParasha({ p }: { p: Parasha }) {
  const l = seguidos(p.n);
  const caras = l.filter((x) => x.tipo !== 'Corto').slice(0, 3);
  return (
    <article className="tarjeta mazo" style={tono(color(caras[0].v.id))}>
      <Link to={`/aprender/parasha/${p.n}`} viewTransition>
        <span className="naipes" aria-hidden>{caras.map((x) => <img key={x.v.id} src={imagenVideo(x.v)} alt="" loading="lazy" decoding="async" />)}</span>
        <span className="pies"><strong>{p.nombre}</strong><small>{resumenDe(l)}</small></span>
      </Link>
    </article>
  );
}
