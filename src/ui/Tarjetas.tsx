import type { CSSProperties, ReactNode } from 'react';
import { Check, Heart, Info, Play, Plus } from 'lucide-react';
import { Link, useViewTransitionState } from 'react-router-dom';
import { type Juego, type Serie, type Video, amigo, amigos, arte, color, colorSerie, duracion, imagenVideo, poster, posterConTitulo, retrato, serie as buscarSerie } from '../lib/datos';
import { ligera } from '../lib/ligera';
import { alternarGusta, alternarLista, usePerfil } from '../lib/perfil';
import { usarInfo } from '../lib/info';

export const tono = (c: string) => ({ '--tono': c }) as CSSProperties;

export function Avatar({ id }: { id: string }) {
  return <span className="avatar" style={tono(amigo(id)?.tono ?? '#444')}><img {...ligera(retrato(id))} alt="" /></span>;
}

export function Guardar({ clave, titulo, texto }: { clave: string; titulo: string; texto?: boolean }) {
  const si = usePerfil().lista.includes(clave);
  const I = si ? Check : Plus;
  return texto
    ? <button className="boton" aria-pressed={si} onClick={() => alternarLista(clave)}><I size={20} />{si ? 'En mi lista' : 'Mi lista'}</button>
    : <button className="icono guardar" aria-pressed={si} aria-label={si ? `Quitar ${titulo} de mi lista` : `Guardar ${titulo} en mi lista`} onClick={() => alternarLista(clave)}><I size={20} /></button>;
}

/** «Me gusta» de este perfil. Alimenta la fila «Porque te gustó…» del inicio. */
export function MeGusta({ v, texto }: { v: Video; texto?: boolean }) {
  const si = !!usePerfil().gusta?.includes(v.id);
  const corazon = <Heart size={20} fill={si ? 'currentColor' : 'none'} />;
  return texto
    ? <button className="boton gusta" aria-pressed={si} onClick={() => alternarGusta(v.id)}>{corazon}Me gusta</button>
    : <button className="icono gusta" aria-pressed={si} aria-label={`Me gusta ${v.titulo}`} onClick={() => alternarGusta(v.id)}>{corazon}</button>;
}

/** La imagen tocada viaja hasta la pantalla siguiente (View Transitions). */
export function Viajera({ a, src, alto = 360 }: { a: string; src: string; alto?: number }) {
  const va = useViewTransitionState(a);
  return <img {...ligera(src)} alt="" loading="lazy" decoding="async" width="640" height={alto} style={va ? { viewTransitionName: 'escena' } : undefined} />;
}

export function TarjetaVideo({ v, detalle, h = 'strong', a: destino }: { v: Video; detalle?: ReactNode; h?: 'strong'; a?: string }) {
  const av = usePerfil().avance[v.id];
  const T = h;
  const abrirInfo = usarInfo();
  if (v.proximo) {
    return (
      <article className="tarjeta pronto">
        <span className="marco" style={tono(amigo('avraham')!.tono)}><img {...ligera(retrato('avraham'))} alt="" loading="lazy" /></span>
        <div className="pies"><T>{v.titulo}</T><small>Próximamente</small></div>
      </article>
    );
  }
  const a = destino ?? (v.corto ? `/cortos?v=${v.id}` : `/reproducir/${v.id}`);
  return (
    <article className={`tarjeta ${v.corto ? 'vertical' : ''}`} data-previa={v.corto ? undefined : v.id}>
      <Link to={a} viewTransition>
        <span className="marco" style={tono(color(v.id))}>
          <Viajera a={a} src={imagenVideo(v, v.corto ? 'vertical' : 'tarjeta')} />
          <span className="play"><Play size={20} fill="currentColor" /></span>
          <span className="tiempo">{duracion(v.seg)}</span>
          {av && !av.visto && <span className="avance"><i style={{ transform: `scaleX(${av.t / av.d})` }} /></span>}
        </span>
        <span className="pies"><T>{v.titulo}</T>{!v.corto && <small>{detalle ?? buscarSerie(v.serie)?.titulo}{av?.visto ? ', ya lo viste' : ''}</small>}</span>
      </Link>
      {!v.corto && <button className="icono mas" aria-label={`Más información de ${v.titulo}`} aria-haspopup="dialog" onClick={() => abrirInfo(v.id)}><Info size={20} /></button>}
      <Guardar clave={`v:${v.id}`} titulo={v.titulo} />
    </article>
  );
}

export function TarjetaSerie({ s }: { s: Serie }) {
  const a = `/serie/${s.id}`;
  return (
    <article className="tarjeta serie" data-previa={`s:${s.id}`} style={tono(colorSerie(s.id))}>
      <Link to={a} viewTransition>
        <span className="marco"><Viajera a={a} {...ligera(poster(s.id))} alto={853} />{!posterConTitulo(s.id) && <span className="rotulo" aria-hidden>{s.titulo}</span>}</span>
        <span className="pies"><strong>{s.titulo}</strong><small>{s.n === 1 ? '1 episodio' : `${s.n} episodios`}</small></span>
      </Link>
    </article>
  );
}

export function TarjetaJuego({ j, grande }: { j: Juego; grande?: boolean }) {
  return (
    <article className="tarjeta juego" style={tono(color(j.imagen))}>
      <Link to={`/jugar/${j.id}`} viewTransition>
        <span className="marco"><img {...ligera(j.tarjeta ? arte(j.tarjeta) : arte(j.imagen, grande), 400)} alt="" loading="lazy" style={{ objectPosition: j.tarjeta ? undefined : j.encuadre }} /><span className="rotulo"><strong>{j.titulo}</strong><small>{j.genero}, desde {parseInt(j.edad)} años</small></span></span>
      </Link>
    </article>
  );
}

export function TarjetaAmigo({ id }: { id: string }) {
  const m = amigo(id)!;
  return (
    <Link to={`/amigos/${id}`} viewTransition className="asoma" data-quien={id} style={tono(m.tono)}>
      <span className="escena"><span className="telon" /><span className="ventana"><img {...ligera(retrato(id))} alt="" loading="lazy" /></span></span>
      <span className="nombre">{m.nombre}</span><small>{m.papel}</small>
    </Link>
  );
}
export const todosLosAmigos = () => amigos.map((a) => <TarjetaAmigo key={a.id} id={a.id} />);

/** Los amigos que aparecen en un video o en una serie. */
export function Salen({ quien, titulo = 'Salen en este video' }: { quien: string[]; titulo?: string }) {
  if (!quien.length) return null;
  return (
    <section className="salen" aria-label={titulo}><h2>{titulo}</h2>
      <ul>{quien.map((q) => { const a = amigo(q)!; return <li key={q}><Link to={`/amigos/${q}`} viewTransition style={tono(a.tono)}><Avatar id={q} /><span><strong>{a.nombre}</strong><small>{a.papel}</small></span></Link></li>; })}</ul></section>
  );
}
