import { useEffect, useState } from 'react';
import { BookOpen, CircleHelp, Gamepad2, Info, Play, Users } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import respaldo from '../../public/inicio.json';
import { arte, color, colorSerie, cortos, dePeques, fechaLarga, imagenSerie, imagenVideo, juego, juegos, masVistos, publicados, semana, serie, video, videosDe } from '../lib/datos';
import { esPeques, useEstado, usePerfil } from '../lib/perfil';
import { parashotCompletas, piezas, rutaDe } from '../lib/parasha';
import { paraTi } from '../lib/parati';
import { usarInfo } from '../lib/info';
import { Fila } from '../ui/Fila';
import { TarjetaParasha } from '../ui/Parasha';
import { type Escena, Portada } from '../ui/Portada';
import { TarjetaJuego, TarjetaSerie, TarjetaVideo, todosLosAmigos, tono } from '../ui/Tarjetas';

interface Bloque { tipo: string; id?: string; ids?: string[]; titulo?: string; texto?: string; imagen?: string }
interface Orden { portada: Bloque[]; filas: Bloque[] }
/** `peques` es el inicio de los perfiles para niños chicos. */
interface Config extends Orden { peques?: Orden }

/** El orden del inicio vive en /inicio.json: se cambia sin volver a compilar. */
function usarConfig(): Config {
  const [c, setC] = useState<Config>(respaldo as Config);
  useEffect(() => {
    const ctl = new AbortController();
    fetch('/inicio.json', { signal: ctl.signal, cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null))
      .then((x) => { if (Array.isArray(x?.portada) && x.portada.length && Array.isArray(x.filas) && JSON.stringify(x) !== JSON.stringify(respaldo)) setC(x); }).catch(() => {});
    return () => ctl.abort();
  }, []);
  return c;
}

function BotonInfo({ id }: { id: string }) {
  const abrir = usarInfo();
  return <button className="boton info" aria-haspopup="dialog" aria-label="Más información" onClick={() => abrir(id)}><Info size={20} /><span>Más información</span></button>;
}

function escena(b: Bloque): Escena | null {
  if (b.tipo === 'semana') {
    const s = semana(); if (!s) return null;
    const p = s.parashot[0];
    const v = s.episodio;
    return {
      clave: 'semana', imagen: v ? imagenVideo(v, 'grande') : arte('elenco-plaza', true), color: v ? color(v.id) : color('elenco-plaza'), encuadre: '50% 40%',
      hebreo: s.parashot.map((x) => x.hebreo).join(' – '), titulo: s.parashot.map((x) => x.nombre).join(' y '), texto: `La parashá de este Shabat, ${fechaLarga(s.fecha)}. ${p.resumen}`,
      acciones: <>{v && <Link className="boton oro" to={rutaDe(v.parasha!, v)} viewTransition><Play size={20} fill="currentColor" />Ver episodio</Link>}<Link className={`boton ${v ? '' : 'oro'}`} to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />Leer la historia</Link>{v && <BotonInfo id={v.id} />}</>,
    };
  }
  if (b.tipo === 'serie') {
    const s = serie(b.id); if (!s) return null;
    const primero = publicados(videosDe(s.id))[0];
    const v = b.imagen?.startsWith('video:') ? video(b.imagen.slice(6)) : undefined;
    return {
      clave: `s-${s.id}`, imagen: v ? imagenVideo(v, 'grande') : imagenSerie(s.id, true), color: v ? color(v.id) : colorSerie(s.id), titulo: s.titulo, texto: b.texto ?? s.desc,
      acciones: <><Link className="boton oro" to={`/reproducir/${primero.id}`} viewTransition><Play size={20} fill="currentColor" />Empezar</Link><Link className="boton" to={`/serie/${s.id}`} viewTransition><Info size={20} />Más información</Link></>,
    };
  }
  if (b.tipo === 'juego') {
    const j = juego(b.id); if (!j) return null;
    return { clave: `j-${j.id}`, imagen: arte(j.imagen, true), color: color(j.imagen), encuadre: j.encuadre, titulo: j.titulo, texto: b.texto ?? j.desc,
      acciones: <><Link className="boton oro" to={`/jugar/${j.id}?jugar=1`} viewTransition><Gamepad2 size={20} />Jugar</Link><Link className="boton" to={`/jugar/${j.id}`} viewTransition><Info size={20} />Sobre el juego</Link></> };
  }
  if (b.tipo === 'amigos') {
    return { clave: 'amigos', imagen: arte('elenco-atardecer', true), color: color('elenco-atardecer'), encuadre: '50% 60%', titulo: b.titulo ?? 'Los amigos', texto: b.texto ?? '',
      acciones: <Link className="boton oro" to="/amigos" viewTransition><Users size={20} />Conocerlos</Link> };
  }
  return null;
}

function Semana({ titulo }: { titulo: string }) {
  const s = semana(); if (!s) return null;
  const p = s.parashot[0];
  const v = s.episodio;
  return (
    <section className="semana" aria-label={titulo}>
      <header><h2>{titulo}</h2><p>Shabat {fechaLarga(s.fecha)}</p></header>
      <div className="mesa">
        {v ? (
          <Link className="cine" to={rutaDe(v.parasha!, v)} viewTransition style={tono(color(v.id))}><img src={imagenVideo(v, 'grande')} alt="" loading="lazy" /><span><i className="redondo"><Play size={24} fill="currentColor" /></i>Ver el episodio de {v.titulo}</span></Link>
        ) : (
          <Link className="cine" to="/amigos" viewTransition style={tono(color('estudio'))}><img src={arte('estudio', true)} alt="" loading="lazy" /><span>Estamos produciendo algo asombroso para ti. Mientras tanto, conoce a los amigos</span></Link>
        )}
        <div className="pergamino leer">
          <span className="he" lang="he">{p.hebreo}</span>
          <h3>{p.nombre}</h3><p>{p.resumen}</p>
          <Link className="boton papel" to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />{piezas(p.n).length > 1 ? 'La parashá completa' : 'Leer la historia'}</Link>
        </div>
        {p.preguntas.length > 0
          ? <Link className="reto" to={`/aprender/parasha/${p.n}#reto`} viewTransition>Contesta {p.preguntas.length} preguntas de {p.nombre}<CircleHelp size={28} /></Link>
          : <Link className="reto" to="/jugar/reto-de-la-tora" viewTransition>Juega el reto de la Torá<Gamepad2 size={28} /></Link>}
      </div>
    </section>
  );
}

function Bloques({ b }: { b: Bloque }) {
  const perfil = usePerfil();
  const t = b.titulo ?? '';
  switch (b.tipo) {
    case 'continuar': {
      const l = Object.entries(perfil.avance).filter(([, a]) => !a.visto).sort((x, y) => y[1].cuando - x[1].cuando).map(([id]) => video(id)).filter((v) => v && !v.corto).slice(0, 12);
      return l.length ? <Fila titulo={t}>{l.map((v) => <TarjetaVideo key={v!.id} v={v!} />)}</Fila> : null;
    }
    case 'semana': return <Semana titulo={t} />;
    case 'parati': return <>{paraTi(perfil).map(({ por, gusto, l }) => <Fila key={por.id} titulo={`Porque ${gusto ? 'te gustó' : 'viste'} ${por.titulo}`}>{l.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>)}</>;
    case 'parashot': return <Fila titulo={t} a="/aprender" enlace="Todas las parashot">{parashotCompletas().map((p) => <TarjetaParasha key={p.n} p={p} />)}</Fila>;
    case 'series': return <Fila titulo={t} a="/ver">{(b.ids ?? []).map(serie).filter((s) => !!s).map((s) => <TarjetaSerie key={s.id} s={s} />)}</Fila>;
    case 'serie': return serie(b.id) ? <Fila titulo={t} a={`/serie/${b.id}`}>{publicados(videosDe(b.id!)).map((v) => <TarjetaVideo key={v.id} v={v} detalle={`${Math.max(1, Math.round(v.seg / 60))} min`} />)}</Fila> : null;
    case 'top': return <Fila titulo={t}>{masVistos.map((v, i) => <div className="topten" key={v.id}><span className="num" aria-hidden>{i + 1}</span><TarjetaVideo v={{ ...v, corto: false }} /></div>)}</Fila>;
    case 'amigos': return <Fila titulo={t}>{todosLosAmigos()}</Fila>;
    case 'juegos': return <Fila titulo={t} a="/jugar" enlace="Todos los juegos">{juegos.filter((j) => !esPeques(perfil) || dePeques(j)).map((j) => <TarjetaJuego key={j.id} j={j} />)}</Fila>;
    case 'cortos': return <Fila titulo={t} a="/cortos" enlace="Ver uno tras otro">{cortos.slice(0, 18).map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>;
    default: return null;
  }
}

export function Inicio() {
  const c = usarConfig();
  const { activo } = useEstado();
  const perfil = usePerfil();
  const o = (esPeques(perfil) && c.peques) || c;
  if (!activo) return <Navigate to="/quien" replace />;
  return (
    <>
      <Portada key={perfil.id} escenas={o.portada.map(escena).filter((x): x is Escena => !!x)} />
      {o.filas.map((b, i) => <Bloques key={i} b={b} />)}
    </>
  );
}
