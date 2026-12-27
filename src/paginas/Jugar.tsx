import { useEffect, useMemo, useRef, useState } from 'react';
import { Gamepad2, Maximize, Minimize, RotateCcw, RotateCwSquare, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BERAJOT, fotoComida } from '../data/berajot';
import { type Juego, LIBROS, type Pregunta, amigos, arte, color, dePeques, enTaller, juego, juegos, parashot, retrato, trivia } from '../lib/datos';
import { anotarRecord, esPeques, usePerfil } from '../lib/perfil';
import { Fila } from '../ui/Fila';
import { EnProduccion } from '../ui/EnProduccion';
import { usarAmbiente } from '../ui/Portada';
import { Reto, barajar } from '../ui/Reto';
import { Guardar, TarjetaJuego, tono } from '../ui/Tarjetas';
import { NoEncontrado } from './NoEncontrado';

const FILTROS: [string, string, (j: Juego) => boolean][] = [
  ['', 'Todos', () => true],
  ['peques', 'Para peques', dePeques],
  ['accion', 'De acción', (j) => j.genero === 'Arcade'],
  ['pensar', 'Para pensar', (j) => j.genero !== 'Arcade'],
];
const portadaDe = (j: Juego) => arte(j.tarjeta ?? j.imagen, !j.tarjeta);

export function Jugar() {
  const perfil = usePerfil();
  const [q, setQ] = useSearchParams();
  const f = q.get('para') ?? (esPeques(perfil) ? 'peques' : '');
  const filtro = FILTROS.find((x) => x[0] === f) ?? FILTROS[0];
  const [primero, ...resto] = juegos.filter(filtro[2]);
  usarAmbiente(color(primero.imagen));
  return (
    <div className="pagina">
      <div className="cabeza"><h1>Jugar</h1></div>
      <div className="fichas" role="group" aria-label="Filtrar juegos" style={{ marginBottom: 24 }}>
        {FILTROS.map(([id, t]) => <button key={id} className="ficha" aria-pressed={filtro[0] === id} onClick={() => setQ({ para: id }, { replace: true, preventScrollReset: true })}>{t}</button>)}
      </div>
      <Link className="estelar" to={`/jugar/${primero.id}`} viewTransition style={tono(color(primero.imagen))}>
        <img src={arte(primero.imagen, true)} alt="" style={{ objectPosition: primero.encuadre }} />
        <span><h2>{primero.titulo}</h2><p>{primero.desc}</p><small>{primero.genero}, desde {parseInt(primero.edad)} años</small></span>
      </Link>
      <ul className="estante" style={{ '--n': Math.max(3, resto.length) } as React.CSSProperties}>{resto.map((j) => (
        <li key={j.id}><Link to={`/jugar/${j.id}`} viewTransition style={tono(color(j.imagen))}>
          <span className="caratula"><img src={portadaDe(j)} alt="" loading="lazy" style={{ objectPosition: j.tarjeta ? undefined : j.encuadre }} /></span>
          <h2>{j.titulo}</h2><small>{j.genero}, desde {parseInt(j.edad)} años</small>
        </Link></li>
      ))}</ul>
      <div style={{ marginTop: 72 }}><EnProduccion texto="Los próximos juegos ya están en el taller." obras={enTaller.map((j) => ({ titulo: j.titulo, imagen: arte(j.imagen), gota: j.gota }))} /></div>
    </div>
  );
}

export function FichaJuego() {
  const j = juego(useParams().id);
  return j ? <Ficha key={j.id} j={j} /> : <NoEncontrado que="Ese juego" />;
}

/** Primero la ficha con todo sobre el juego; la partida se abre encima, con su propia dirección (?jugar) para que «atrás» la cierre. */
function Ficha({ j }: { j: Juego }) {
  usarAmbiente(color(j.imagen));
  const [q, setQ] = useSearchParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const jugando = q.has('jugar');
  const record = usePerfil().records[j.id];
  const cerrar = () => (state?.ficha ? nav(-1) : setQ({}, { replace: true, preventScrollReset: true }));
  useEffect(() => { document.title = `${j.titulo} | TKP+`; return () => { document.title = 'TKP+ | Torah Kids Puppets'; }; }, [j]);
  return (
    <>
      <div className="serie-cabeza juego-cabeza">
        <img src={arte(j.imagen, true)} alt="" style={{ objectPosition: j.encuadre }} />
        <div>
          <h1>{j.titulo}</h1><p>{j.desc}</p>
          <div className="acciones"><button className="boton oro" onClick={() => setQ({ jugar: '1' }, { state: { ficha: true }, preventScrollReset: true })}><Gamepad2 size={20} />Jugar</button><Guardar clave={`j:${j.id}`} titulo={j.titulo} texto /></div>
        </div>
      </div>
      <div className="cuerpo">
        <div className="sobre-juego">
          <section><h2>Cómo se juega</h2><ul className="pasos">{j.controles.map((c) => <li key={c}>{c}</li>)}</ul></section>
          <section><h2>Qué se practica</h2><p>{j.practica}</p><Link className="boton" to={j.mas.a} viewTransition>{j.mas.t}</Link></section>
          <dl>
            <div><dt>Tipo</dt><dd>{j.genero}</dd></div><div><dt>Edad</dt><dd>Desde {parseInt(j.edad)} años</dd></div><div><dt>Una partida</dt><dd>Unos {j.min} minutos</dd></div>
            {j.pieza && <div><dt>Tu mejor marca</dt><dd>{record ? `${record} ${j.pieza === 'memoria' ? 'puntos' : 'aciertos'}` : 'Todavía no juegas'}</dd></div>}
          </dl>
        </div>
      </div>
      <Fila titulo="Más juegos" a="/jugar" enlace="Ver todos">{juegos.filter((x) => x.id !== j.id).map((x) => <TarjetaJuego key={x.id} j={x} />)}</Fila>
      {jugando && <Partida j={j} cerrar={cerrar} />}
    </>
  );
}

const tactil = () => matchMedia('(pointer: coarse)').matches;
/** Pantalla completa y horizontal. Si el navegador no lo permite no pasa nada: el CSS ya acostó el juego. */
async function acostar(caja: HTMLElement | null) {
  const o = screen.orientation as (ScreenOrientation & { lock?: (a: 'landscape') => Promise<void> }) | undefined;
  if (!caja || !o?.lock) return;
  try { if (!document.fullscreenElement) await caja.requestFullscreen(); await o.lock('landscape'); } catch { /* sin soporte */ }
}

function Partida({ j, cerrar }: { j: Juego; cerrar: () => void }) {
  const [n, setN] = useState(0);
  const [llena, setLlena] = useState(false);
  // En celular y tablet se juega acostado. Donde el navegador deja (Android), gira la pantalla de verdad; donde no (iPhone), gira el juego con CSS.
  const [acostado, setAcostado] = useState(true);
  const ventana = useRef<HTMLDialogElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const d = ventana.current!; if (!d.open) d.showModal(); d.querySelector<HTMLElement>('.tablon')?.focus({ preventScroll: true });
    const h = () => setLlena(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    if (tactil()) acostar(caja.current);
    return () => { document.removeEventListener('fullscreenchange', h); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);
  const girar = () => { if (acostado) { try { screen.orientation?.unlock(); } catch { /* sin soporte */ } } else acostar(caja.current); setAcostado(!acostado); };
  const pantalla = () => { (document.fullscreenElement ? document.exitFullscreen() : caja.current?.requestFullscreen?.())?.catch(() => {}); };
  return (
    <dialog ref={ventana} className="partida" aria-label={j.titulo} onClose={cerrar}>
      <img className="telon" src={arte(j.imagen)} alt="" />
      <div className={`sala ${acostado ? 'acostada' : ''}`} ref={caja}><div className="giro"><div className="mesa">
        <header>
          <strong>{j.titulo}</strong>
          <button className="icono" aria-label="Empezar de nuevo" onClick={() => setN(n + 1)}><RotateCcw size={20} /></button>
          <button className="icono girar" aria-label={acostado ? 'Jugar en vertical' : 'Jugar en horizontal'} onClick={girar}><RotateCwSquare size={20} /></button>
          {document.fullscreenEnabled && <button className="icono" aria-label={llena ? 'Salir de pantalla completa' : 'Pantalla completa'} onClick={pantalla}>{llena ? <Minimize size={20} /> : <Maximize size={20} />}</button>}
          <button className="icono" aria-label="Cerrar el juego" onClick={cerrar}><X size={24} /></button>
        </header>
        <div className="tablon" tabIndex={-1}>
          {j.url ? <iframe key={n} ref={marco} src={j.url} title={j.titulo} allow="fullscreen; autoplay; gamepad" onLoad={() => marco.current?.focus({ preventScroll: true })} />
            : j.pieza === 'memoria' ? <Memoria key={n} id={j.id} /> : j.pieza === 'reto' ? <GranReto key={n} id={j.id} /> : <QueBeraja key={n} id={j.id} />}
        </div>
      </div></div></div>
    </dialog>
  );
}

const NIVELES = [{ t: 'Fácil', pares: 3, cols: 3, movil: 2 }, { t: 'Normal', pares: 6, cols: 4, movil: 3 }, { t: 'Difícil', pares: 7, cols: 7, movil: 3 }];
function Memoria({ id }: { id: string }) {
  const [nivel, setNivel] = useState(0);
  const [ronda, setRonda] = useState(0);
  const { pares, cols, movil } = NIVELES[nivel];
  const mazo = useMemo(() => { const l = barajar(amigos).slice(0, pares); return barajar([...l, ...l]); }, [pares, ronda]);
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const [hechas, setHechas] = useState<string[]>([]);
  const [turnos, setTurnos] = useState(0);
  useEffect(() => { setAbiertas([]); setHechas([]); setTurnos(0); }, [mazo]);
  useEffect(() => {
    if (abiertas.length < 2) return;
    const [a, b] = abiertas;
    if (mazo[a].id === mazo[b].id) { setHechas((h) => [...h, mazo[a].id]); setAbiertas([]); return; }
    const t = setTimeout(() => setAbiertas([]), 950);
    return () => clearTimeout(t);
  }, [abiertas, mazo]);
  const gano = hechas.length === pares;
  useEffect(() => { if (gano) anotarRecord(id, Math.max(10, pares * 100 - (turnos - pares) * 15)); }, [gano, id, pares, turnos]);
  const tocar = (i: number) => {
    if (abiertas.length === 2 || abiertas.includes(i) || hechas.includes(mazo[i].id)) return;
    if (abiertas.length === 1) setTurnos(turnos + 1);
    setAbiertas([...abiertas, i]);
  };
  return (
    <div className="pieza memoria">
      <div className="fichas" role="group" aria-label="Nivel">{NIVELES.map((x, i) => <button key={x.t} className="ficha" aria-pressed={i === nivel} onClick={() => setNivel(i)}>{x.t}</button>)}</div>
      <div className="tablero" style={{ '--cols': cols, '--prop': cols / Math.ceil((pares * 2) / cols), '--cols-m': movil, '--prop-m': movil / Math.ceil((pares * 2) / movil) } as React.CSSProperties}>
        {mazo.map((a, i) => {
          const par = hechas.includes(a.id); const ab = par || abiertas.includes(i);
          return <button key={i} className={`naipe ${ab ? 'abierto' : ''} ${par ? 'par' : ''}`} style={tono(a.tono)} onClick={() => tocar(i)} aria-label={ab ? `Tarjeta ${i + 1}: ${a.nombre}` : `Tarjeta ${i + 1}, tapada`}><span><i className="dorso"><img src="/media/tkpplus.svg" alt="" /></i><i className="cara"><img src={retrato(a.id)} alt="" /></i></span></button>;
        })}
      </div>
      <div className="marcador" aria-live="polite">{gano ? <><b>¡Encontraste a todos en {turnos} turnos!</b><button className="boton oro" onClick={() => setRonda(ronda + 1)}>Jugar otra vez</button></> : <><span>Parejas <b>{hechas.length} de {pares}</b></span><span>Turnos <b>{turnos}</b></span></>}</div>
    </div>
  );
}

function GranReto({ id }: { id: string }) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = useMemo(() => [
    ...trivia.map((t) => ({ t: t.tema === 'Parashá Semanal' ? 'La Torá' : t.tema, l: t.preguntas })),
    ...LIBROS.map((b) => ({ t: `Libro de ${b.nombre}`, l: parashot.filter((p) => p.libro === b.id).flatMap((p) => p.preguntas) })),
  ].filter((t) => t.l.length >= 5), []);
  const preguntas = useMemo<Pregunta[]>(() => barajar(temas.find((t) => t.t === tema)?.l ?? []).slice(0, 10), [tema, temas]);
  if (!tema) return (
    <div className="pieza reto"><div className="trivia"><h2>¿De qué quieres que te pregunten?</h2><div className="opciones">{temas.map((t) => <button key={t.t} className="opcion" onClick={() => setTema(t.t)}>{t.t}</button>)}</div></div></div>
  );
  return <div className="pieza reto"><Reto preguntas={preguntas} alTerminar={(n) => anotarRecord(id, n)} salir={<button className="boton" onClick={() => setTema(null)}>Cambiar de tema</button>} /></div>;
}

function QueBeraja({ id }: { id: string }) {
  const preguntas = useMemo<Pregunta[]>(() => barajar(BERAJOT.flatMap((b) => b.comidas.map((c) => ({ c, b })))).slice(0, 8).map(({ c, b }) => {
    const o = [b, ...barajar(BERAJOT.filter((x) => x !== b)).slice(0, 3)];
    return { img: fotoComida(c), p: `Antes de comer o beber ${c.toLowerCase()}, ¿qué berajá decimos?`, o: o.map((x) => x.nombre), r: 0, e: `${b.nombre}: ${b.para.toLowerCase()}.` };
  }), []);
  return <div className="pieza reto"><Reto preguntas={preguntas} alTerminar={(n) => anotarRecord(id, n)} salir={<Link className="boton" to="/aprender/berajot">Repasar las berajot</Link>} /></div>;
}
