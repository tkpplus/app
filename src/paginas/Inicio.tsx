import { type CSSProperties, useEffect, useState } from 'react';
import { BookOpen, CircleHelp, Gamepad2, Info, Paintbrush, Play, Printer, Users } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import respaldo from '../../public/inicio.json';
import { arte, color, colorSerie, cortos, dePeques, fechaLarga, imagenSerie, imagenVideo, juego, juegos, masVistos, poster, publicados, semana, serie, video, videos, videosDe } from '../lib/datos';
import { esPeques, useEstado, usePerfil } from '../lib/perfil';
import { dibujo, dibujoDeParasha, mini } from '../lib/colorear';
import { cuandoEs, festejo } from '../lib/festejo';
import { parashotCompletas, piezas, rutaDe } from '../lib/parasha';
import { paraTi } from '../lib/parati';
import { type Fase, usarShabat } from '../lib/shabat';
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

/** Al salir Shabat ya cuenta la semana que empieza. */
function semanaDe(f: Fase | null) {
  const s = semana(); if (f !== 'salida' || !s) return s;
  const d = new Date(`${s.fecha}T12:00`); d.setDate(d.getDate() + 1); return semana(d);
}
/** De viernes a la noche del sábado, el inicio abre con la mesa de Shabat. */
function escenaShabat(f: Fase): Escena | null {
  const s = semanaDe(f); if (!s) return null;
  const nombres = s.parashot.map((x) => x.nombre).join(' y ');
  const leer = (n: number, t: string, oro = true) => <Link className={`boton ${oro ? 'oro' : ''}`} to={`/aprender/parasha/${n}`} viewTransition><BookOpen size={20} />{t}</Link>;
  if (f === 'salida') {
    const p = s.parashot[0];
    return { clave: 'salida', imagen: arte('elenco-atardecer', true), color: color('elenco-atardecer'), encuadre: '50% 60%', hebreo: 'שבוע טוב', titulo: 'Shavua Tov', texto: `Que tengan una buena semana. La parashá que viene es ${p.nombre}. ${p.resumen}`, acciones: leer(p.n, `Leer ${p.nombre}`) };
  }
  // La portada es la de la parashá de la semana, con su episodio; Shabat solo la viste.
  const v = s.episodio;
  return { clave: 'shabat', imagen: v ? imagenVideo(v, 'grande') : arte('elenco-plaza', true), color: '#7a3d1c', encuadre: '50% 40%', velas: true, hebreo: 'שבת שלום', titulo: `Shabat ${nombres}`,
    texto: `${f === 'vispera' ? 'Esta noche empieza Shabat.' : 'Shabat Shalom de parte de los siete amigos.'} ${s.parashot[0].resumen}`,
    acciones: f === 'shabat' ? leer(s.parashot[0].n, 'Leer la parashá') : <>{v && <Link className="boton oro" to={rutaDe(v.parasha!, v)} viewTransition><Play size={20} fill="currentColor" />Ver episodio</Link>}{leer(s.parashot[0].n, 'Leer la historia', !v)}<Link className="boton" to="/aprender/shabat" viewTransition><Printer size={20} />Imprimir las hojas</Link></> };
}

function escena(b: Bloque): Escena | null {
  if (b.tipo === 'semana') {
    const s = semana(); if (!s) return null;
    const p = s.parashot[0];
    const v = s.episodio;
    return {
      clave: 'semana', imagen: v ? imagenVideo(v, 'grande') : arte('elenco-plaza', true), color: v ? color(v.id) : color('elenco-plaza'), encuadre: '50% 40%',
      hebreo: s.parashot.map((x) => x.hebreo).join(' – '), titulo: s.parashot.map((x) => x.nombre).join(' y '), texto: `${new Date().getDay() === 5 ? 'Esta noche empieza Shabat' : `La parashá de este Shabat, ${fechaLarga(s.fecha)}`}. ${p.resumen}`,
      acciones: <>{v && <Link className="boton oro" to={rutaDe(v.parasha!, v)} viewTransition><Play size={20} fill="currentColor" />Ver episodio</Link>}<Link className={`boton ${v ? '' : 'oro'}`} to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />Leer la historia</Link>{new Date().getDay() === 5 ? <Link className="boton" to="/aprender/shabat" viewTransition><Printer size={20} />Hoja de Shabat</Link> : v && <BotonInfo id={v.id} />}</>,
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
  const fase = usarShabat(), shabat = fase === 'shabat';
  const s = semanaDe(fase); if (!s) return null;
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
      {/* En Shabat no se invita a imprimir ni a colorear. */}
      {!shabat && <div className="para-casa">
        <Link to="/aprender/shabat" viewTransition><Printer size={24} /><span><strong>La hoja de Shabat</strong>El resumen, preguntas y todas las hojas de {p.nombre}</span></Link>
        <Link to={`/aprender/pintar/${dibujoDeParasha(p.n).id}`} viewTransition><Paintbrush size={24} /><span><strong>Colorea {p.nombre}</strong>{dibujoDeParasha(p.n).escena}</span></Link>
      </div>}
    </section>
  );
}

/** Desde diez días antes y mientras dura, la fiesta se asoma al inicio con sus banderines, su video, su juego y su dibujo. */
function Fiesta() {
  const shabat = usarShabat() === 'shabat';
  const f = festejo(); if (!f) return null;
  const d = dibujo(f.id);
  const vs = publicados(videos).filter((v) => v.fiesta === f.id); const v = vs.find((x) => !x.corto) ?? vs[0];
  return (
    <section className="festejo" aria-labelledby="t-festejo" style={{ '--c1': f.colores[0], '--c2': f.colores[1], '--c3': f.colores[2] } as CSSProperties}>
      <div className="banderines" aria-hidden />
      <img className="cartel" src={f.id === 'simjat-tora' ? arte('benny-avraham') : poster(f.id)} alt="" width="600" height="800" />
      <div><h2 id="t-festejo">{f.nombre}</h2><p className="cuando">{cuandoEs(f)}</p><p>{f.texto}</p>
        <div className="acciones">{v && <Link className="boton oro" to={`/reproducir/${v.id}`} viewTransition><Play size={20} fill="currentColor" />Ver {v.titulo}</Link>}{f.juego && <Link className="boton" to={`/jugar/${f.juego}`} viewTransition><Gamepad2 size={20} />Jugar</Link>}{d && !shabat && <Link className={v ? "boton" : "boton oro"} to={`/aprender/pintar/${d.id}`} viewTransition><Paintbrush size={20} />Colorear</Link>}</div></div>
      {d && <img className="hojita" src={mini(d.id)} alt="" width="420" height="544" />}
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
  const f = usarShabat();
  const o = (esPeques(perfil) && c.peques) || c;
  if (!activo) return <Navigate to="/quien" replace />;
  return (
    <>
      <Portada key={`${perfil.id}${f}`} escenas={[f && escenaShabat(f), ...o.portada.filter((b) => !f || b.tipo !== 'semana').map(escena)].filter((x): x is Escena => !!x)} />
      <Fiesta />
      {o.filas.map((b, i) => <Bloques key={i} b={b} />)}
    </>
  );
}
