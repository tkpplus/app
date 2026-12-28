import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Captions, CircleHelp, ExternalLink, ListVideo, Maximize, Minimize, Pause, Play, RectangleHorizontal, Repeat, RotateCcw, RotateCw, Settings2, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { SUSCRIBIRSE } from '../lib/contacto';
import { Link, ScrollRestoration, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { type Video, anterior, duracion, imagenVideo, minutos, parashot, publicados, serie, siguiente, video, videos, videosDe } from '../lib/datos';
import { VELOCIDADES, cambiarGustos, usarGustos } from '../lib/gustos';
import { parashotCompletas, piezas, rutaDe, seguidos, tipoDe, vecina } from '../lib/parasha';
import { anotarAvance, esPeques, usePerfil } from '../lib/perfil';
import { usarYouTube } from '../lib/youtube';
import { Fila } from '../ui/Fila';
import { MasInfo } from '../ui/MasInfo';
import { Pie } from '../ui/Pie';
import { Guardar, MeGusta, Salen, TarjetaVideo } from '../ui/Tarjetas';
import { NoEncontrado } from './NoEncontrado';

export function Reproducir() {
  const v = video(useParams().id);
  const n = Number(useSearchParams()[0].get('parasha'));
  // Con ?parasha=N la sala sigue con las demás piezas de esa parashá en vez de la serie.
  return v && !v.proximo ? <Sala key={v.id} v={v} n={n && v.parasha === n ? n : 0} /> : <NoEncontrado que="Ese video" />;
}

/** Cuántos videos pasaron solos. Después de tres, o de dos con un perfil de peques, se pregunta antes de seguir. */
let solos = 0;

const ATAJOS = [['Espacio o K', 'Pausar y seguir'], ['J y L', '10 segundos atrás o adelante'], ['0 a 9', 'Saltar a esa parte'], ['P y N', 'Anterior y siguiente'], ['M', 'Sonido'], ['C', 'Subtítulos'], ['T', 'Modo cine'], ['F', 'Pantalla completa']];

function Sala({ v, n }: { v: Video; n: number }) {
  const nav = useNavigate();
  const perfil = usePerfil();
  const peques = esPeques(perfil);
  const previo = perfil.avance[v.id];
  const [desde] = useState(previo && !previo.visto && previo.t > 15 ? previo.t : 0);
  const g = usarGustos();
  const haySubtitulos = !!v.cc;
  const caja = useRef<HTMLDivElement>(null);
  const { fase, andando, t, d, cargado, rep, ir, alternar } = usarYouTube(caja, v.id, desde, (a, b) => anotarAvance(v.id, a, b), (r) => {
    r.setVolume(g.volumen); if (g.mudo || !g.volumen) r.mute(); else r.unMute();
    if (g.velocidad !== 1) r.setPlaybackRate(g.velocidad);
  }, haySubtitulos && g.subtitulos);
  const [ajustes, setAjustes] = useState(false);
  const [repetir, setRepetir] = useState(false);
  const [aviso, setAviso] = useState(desde > 0);
  const [llena, setLlena] = useState(() => !!document.fullscreenElement);
  const [quieta, setQuieta] = useState(false);
  const [mira, setMira] = useState<{ x: number; s: number } | null>(null);
  const sig = n ? vecina(n, v, 1) : siguiente(v);
  const ant = n ? vecina(n, v, -1) : anterior(v);
  const ruta = (x: Video) => (n ? rutaDe(n, x) : `/reproducir/${x.id}`);
  const s = serie(v.serie);
  const p = v.parasha ? parashot[v.parasha - 1] : null;
  const total = d || v.seg;
  const sinSonido = g.mudo || !g.volumen;

  const volumen = (n: number) => { cambiarGustos({ volumen: n, mudo: !n }); rep.current?.setVolume(n); if (n) rep.current?.unMute(); else rep.current?.mute(); };
  const sonido = () => { if (sinSonido) volumen(g.volumen || 100); else { cambiarGustos({ mudo: true }); rep.current?.mute(); } };
  const velocidad = (n: number) => { cambiarGustos({ velocidad: n }); rep.current?.setPlaybackRate(n); };
  const saltar = (n: number) => ir(Math.min(total - 1, t + n));
  // Se agranda la página entera, no el video, para que siga en pantalla completa al pasar de episodio. El iPhone no lo permite: ahí el video llena la ventana.
  const pantalla = () => {
    const raiz = document.documentElement;
    if (!raiz.requestFullscreen) setLlena(!llena);
    else (document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen()).catch(() => {});
  };
  const volver = () => (window.history.state?.idx > 0 ? nav(-1) : nav(n ? `/aprender/parasha/${n}` : s ? `/serie/${s.id}` : '/'));
  const otraVez = () => { ir(0); rep.current?.playVideo(); };
  const abrir = (x?: Video) => { if (x) { solos = 0; nav(ruta(x), { replace: true }); } };

  const teclas = useRef<(e: KeyboardEvent) => void>(null);
  teclas.current = (e) => {
    setQuieta(false);
    const el = document.activeElement;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' && el && el.matches('button, a')) return;
    if (e.key === 'Escape' && ajustes) { setAjustes(false); return; }
    const k = e.key.toLowerCase();
    const f = /^\d$/.test(k) ? () => ir((total * +k) / 10)
      : { ' ': alternar, k: alternar, j: () => saltar(-10), l: () => saltar(10), f: pantalla, m: sonido, t: () => cambiarGustos({ cine: !g.cine }), c: () => haySubtitulos && cambiarGustos({ subtitulos: !g.subtitulos }), n: () => abrir(sig), p: () => abrir(ant) }[k];
    if (f) { e.preventDefault(); f(); }
  };
  useEffect(() => { const h = (e: KeyboardEvent) => teclas.current?.(e); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  useEffect(() => { const h = () => { setLlena(!!document.fullscreenElement); setQuieta(false); }; document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h); }, []);
  useEffect(() => { document.title = `${v.titulo} | TKP+`; return () => { document.title = 'TKP+ | Torah Kids Puppets'; }; }, [v]);
  useEffect(() => { if (!aviso || fase !== 'viendo') return; const x = setTimeout(() => setAviso(false), 9000); return () => clearTimeout(x); }, [aviso, fase]);
  useEffect(() => { if (fase === 'fin' && repetir) otraVez(); });

  // En pantalla completa los controles se recogen mientras el video corre. Vuelven al mover el mouse, tocar, usar el teclado o pausar.
  const escenario = useRef<HTMLDivElement>(null);
  const consola = useRef<HTMLDivElement>(null);
  const guardable = llena && fase === 'viendo' && !ajustes;
  useEffect(() => {
    const el = escenario.current!;
    if (!guardable) { setQuieta(false); return; }
    // El reproductor de YouTube no avisa del mouse que pasa por encima. Antes de recoger se le quita un momento para ver si se mueve.
    let x = 0, base: { x: number; y: number } | null = null, sonda = quieta;
    const esperar = () => { clearTimeout(x); sonda = false; el.classList.remove('sonda'); x = window.setTimeout(() => { sonda = true; base = null; el.classList.add('sonda'); x = window.setTimeout(() => setQuieta(true), 400); }, 3000); };
    const mover = (e: Event) => {
      if (sonda && e.type === 'pointermove') {
        // El navegador manda un movimiento falso cuando cambia lo que hay bajo un mouse quieto: solo cuenta si se desplazó.
        const { clientX, clientY } = e as globalThis.PointerEvent;
        base ??= { x: clientX, y: clientY };
        if (Math.hypot(clientX - base.x, clientY - base.y) < 5) return;
      }
      if (quieta) setQuieta(false); else esperar();
    };
    if (!quieta) esperar();
    const avisos = ['pointermove', 'pointerdown', 'keydown'];
    avisos.forEach((n) => window.addEventListener(n, mover));
    return () => { clearTimeout(x); el.classList.remove('sonda'); avisos.forEach((n) => window.removeEventListener(n, mover)); };
  }, [guardable, quieta]);
  // Con los controles a la vista el video se encoge lo justo para que quepan debajo: nunca lo tapan.
  useEffect(() => {
    const el = escenario.current!, c = consola.current!;
    if (!llena) return;
    const medir = () => {
      const alto = el.clientHeight, video = el.querySelector<HTMLElement>('.pantalla')!.offsetHeight, hueco = c.offsetHeight;
      el.style.setProperty('--encoge', String(Math.min(1, (alto - hueco - 12) / video)));
      el.style.setProperty('--sube', `${(-hueco) / 2}px`);
    };
    const o = new ResizeObserver(medir); o.observe(el); o.observe(c);
    return () => o.disconnect();
  }, [llena]);

  const asomar = (e: PointerEvent<HTMLInputElement>) => {
    if (e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setMira({ x: x * 100, s: x * total });
  };

  const deSerie = publicados(videosDe(v.serie)).filter((x) => x.corto === v.corto);
  const enUno = tipoDe(v) === 'Todo en uno';
  const episodios = n ? (enUno ? piezas(n) : seguidos(n)).map((x) => x.v) : deSerie;
  const nombreLista = n ? `Parashá ${p!.nombre}` : s?.titulo ?? 'Cortos';
  const conLista = episodios.length > 1;
  const mismos = deSerie.filter((x) => x.id !== v.id);
  const relacionados = v.parasha ? publicados(videos).filter((x) => x.parasha === v.parasha && x.id !== v.id && x.serie !== v.serie) : [];

  return (
    <main className={`sala ${llena ? 'llena' : g.cine ? 'cinema' : ''}`}>
      {g.fondo && <Halo v={v} parte={t / total} />}
      <div className="arriba">
        <button className="icono" onClick={volver} aria-label="Volver"><ArrowLeft size={24} /></button>
        <div><h1>{v.titulo}</h1><p>{n && episodios.length > 1 ? `${nombreLista}, ${episodios.indexOf(v) + 1} de ${episodios.length}` : s?.titulo ?? 'Cortos'}</p></div>
        <div className="aviso-vuelta" role="status">{aviso && <><span>Seguimos en {duracion(desde)}</span><button className="boton" onClick={() => { setAviso(false); otraVez(); }}><RotateCcw size={18} />Desde el inicio</button></>}</div>
      </div>
      <div className={`cine ${conLista && g.lista && !g.cine ? 'con-lista' : ''}`}>
        <div className={`escenario ${v.corto ? 'vertical-v' : ''} ${quieta ? 'quieta' : ''}`} ref={escenario}>
          <button className="salto-mandos" onClick={() => consola.current?.querySelector<HTMLElement>('.icono.grande')?.focus()}>Ir a los controles del video</button>
          <div className="pantalla">
            {(fase === 'cargando' || fase === 'error') && <img className="poster" src={imagenVideo(v, v.corto ? 'vertical' : 'grande')} alt="" />}
            <div ref={caja} title={v.titulo} />
            {fase === 'error' && (
              <div className="final" role="alert"><h2>No pudimos abrir este video</h2><p>Revisa tu conexión e inténtalo otra vez, o míralo en YouTube.</p>
                <div className="acciones"><button className="boton oro" onClick={() => location.reload()}><RotateCcw size={20} />Reintentar</button><a className="boton" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><ExternalLink size={20} />Abrir en YouTube</a></div></div>
            )}
            {fase === 'fin' && !repetir && <Final v={v} peques={peques} sig={sig} n={n} ruta={ruta} tope={peques ? 2 : 3} seguir={g.seguir} repetir={otraVez} />}
          </div>
          <div className="consola" ref={consola}>
            <div className="linea"><span>{duracion(t)}</span>
              <span className="riel">
                <input type="range" aria-label="Avance del video" min={0} max={Math.max(1, Math.floor(total))} value={Math.floor(t)} aria-valuetext={`${duracion(t)} de ${duracion(total)}`} onChange={(e) => ir(+e.target.value)}
                  onPointerMove={asomar} onPointerLeave={() => setMira(null)} style={{ '--pos': `${(t / total) * 100}%`, '--carga': `${Math.max(t / total, cargado) * 100}%` } as CSSProperties} />
                {mira && <output className="mira" style={{ left: `${mira.x}%` }} aria-hidden>{duracion(mira.s)}</output>}
              </span>
              <span>{duracion(total)}</span></div>
            <div className="mandos-video">
              <div className="grupo volumen-grupo">
                <button className="icono" onClick={sonido} aria-label={sinSonido ? 'Activar sonido' : 'Silenciar'}>{sinSonido ? <VolumeX size={22} /> : <Volume2 size={22} />}</button>
                <input className="volumen" type="range" aria-label="Volumen" min={0} max={100} value={g.mudo ? 0 : g.volumen} onChange={(e) => volumen(+e.target.value)} style={{ '--pos': `${g.mudo ? 0 : g.volumen}%`, '--carga': '0%' } as CSSProperties} />
              </div>
              <div className="grupo centro">
                {ant && <button className="icono lejos" onClick={() => abrir(ant)} aria-label={`Anterior: ${ant.titulo}`}><SkipBack size={22} /></button>}
                <button className="icono" onClick={() => saltar(-10)} aria-label="Retroceder 10 segundos"><RotateCcw size={24} /></button>
                <button className={`icono grande ${fase === 'esperando' || fase === 'cargando' ? 'esperando' : ''}`} onClick={alternar} aria-label={andando ? 'Pausar' : 'Reproducir'}>{andando ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}</button>
                <button className="icono" onClick={() => saltar(10)} aria-label="Avanzar 10 segundos"><RotateCw size={24} /></button>
                {sig && <button className="icono lejos" onClick={() => abrir(sig)} aria-label={`Siguiente: ${sig.titulo}`}><SkipForward size={22} /></button>}
              </div>
              <div className="grupo derecha">
                {haySubtitulos && <button className="icono solo-mediano" aria-pressed={g.subtitulos} aria-label="Subtítulos" onClick={() => cambiarGustos({ subtitulos: !g.subtitulos })}><Captions size={23} /></button>}
                {conLista && !llena && <button className="icono solo-ancho" aria-pressed={g.lista && !g.cine} aria-label="Lista de episodios" onClick={() => cambiarGustos(g.cine ? { lista: true, cine: false } : { lista: !g.lista })}><ListVideo size={22} /></button>}
                <button className="icono" aria-expanded={ajustes} aria-controls="ajustes" aria-label="Ajustes del reproductor" onClick={() => setAjustes(!ajustes)}><Settings2 size={22} /></button>
                {!llena && <button className="icono solo-ancho" aria-pressed={g.cine} aria-label="Modo cine" onClick={() => { cambiarGustos({ cine: !g.cine }); scrollTo({ top: 0 }); }}><RectangleHorizontal size={23} /></button>}
                <button className="icono" onClick={pantalla} aria-label={llena ? 'Salir de pantalla completa' : 'Pantalla completa'}>{llena ? <Minimize size={21} /> : <Maximize size={21} />}</button>
              </div>
            </div>
            {ajustes && (
              <section id="ajustes" className="ajustes" aria-label="Ajustes del reproductor">
                <div role="group" aria-label="Velocidad"><h2>Velocidad</h2><div className="fichas">{VELOCIDADES.map((n) => <button key={n} className="ficha" aria-pressed={g.velocidad === n} onClick={() => velocidad(n)}>{n === 1 ? 'Normal' : `${String(n).replace('.', ',')}×`}</button>)}</div></div>
                <div role="group" aria-label="Al ver"><h2>Al ver</h2><div className="fichas">
                  <button className="ficha" aria-pressed={g.seguir} onClick={() => cambiarGustos({ seguir: !g.seguir })}>Seguir con el próximo</button>
                  <button className="ficha" aria-pressed={repetir} onClick={() => setRepetir(!repetir)}><Repeat size={16} />Repetir este video</button>
                  {haySubtitulos && <button className="ficha solo-chico" aria-pressed={g.subtitulos} onClick={() => cambiarGustos({ subtitulos: !g.subtitulos })}>Subtítulos</button>}
                  <button className="ficha" aria-pressed={g.fondo} onClick={() => cambiarGustos({ fondo: !g.fondo })}>Luz de fondo</button>
                  <button className="ficha solo-mouse" aria-pressed={g.previa} onClick={() => cambiarGustos({ previa: !g.previa })}>Vista previa al pasar el mouse</button></div></div>
                <dl>{ATAJOS.map(([k, q]) => <div key={k}><dt>{k}</dt><dd>{q}</dd></div>)}</dl>
                <button className="icono cerrar" aria-label="Cerrar ajustes" onClick={() => setAjustes(false)}><X size={20} /></button>
              </section>
            )}
          </div>
        </div>
        {conLista && g.lista && !g.cine && <Episodios v={v} l={episodios} titulo={nombreLista} ruta={ruta} n={n} />}
      </div>

      <div className="despues">
        <div className="info">
          <div><p>{v.desc}</p>
            <div className="acciones">
              {p && <Link className="boton" to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />Leer {p.nombre}</Link>}
              {p && p.retos > 0 && <Link className="boton" to={`/aprender/parasha/${p.n}#reto`} viewTransition><CircleHelp size={20} />Contestar el reto</Link>}
              <Guardar clave={`v:${v.id}`} titulo={v.titulo} texto />
              <MeGusta v={v} texto />
              {!peques && <a className="boton" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><ExternalLink size={20} />Ver en YouTube</a>}
            </div></div>
          <Salen quien={v.quien} />
        </div>
        {n > 0 && conLista && <div className={g.lista && !g.cine ? 'solo-angosto' : ''}><Fila titulo={nombreLista}>{episodios.filter((x) => x.id !== v.id).map((x) => <TarjetaVideo key={x.id} v={{ ...x, corto: false }} a={ruta(x)} detalle={`${tipoDe(x) === 'Relato' ? 'Micro midrash' : tipoDe(x)}, ${minutos(x.seg)}`} />)}</Fila></div>}
        {mismos.length > 0 && <div className={!n && g.lista && !g.cine ? 'solo-angosto' : ''}><Fila titulo={s ? `Más de ${s.titulo}` : 'Más cortos'}>{mismos.map((x) => <TarjetaVideo key={x.id} v={x} detalle={minutos(x.seg)} />)}</Fila></div>}
        {!n && relacionados.length > 0 && p && <Fila titulo={`También sobre ${p.nombre}`}>{relacionados.map((x) => <TarjetaVideo key={x.id} v={{ ...x, corto: false }} />)}</Fila>}
      </div>
      <Pie />
      <MasInfo />
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </main>
  );
}

/** Luz de fondo: el episodio muy desenfocado detrás de toda la página. Cambia de escena conforme avanza el video. */
function Halo({ v, parte }: { v: Video; parte: number }) {
  // YouTube publica tres fotogramas de cada video: al 25, 50 y 75 %. En los cortos traen franjas negras, así que ahí queda la portada.
  const escenas = [imagenVideo(v, v.corto ? 'vertical' : 'tarjeta'), ...(v.corto ? [] : [1, 2, 3].map((n) => `https://i.ytimg.com/vi/${v.id}/mq${n}.jpg`))];
  const cual = Math.min(escenas.length - 1, Math.max(0, Math.floor((parte || 0) * 4)));
  const [rotas, setRotas] = useState<string[]>([]);
  const ver = rotas.includes(escenas[cual]) ? 0 : cual;
  return (
    <div className="halo" aria-hidden>
      {escenas.map((src, i) => i === 0 || (i <= cual + 1 && !rotas.includes(src))
        ? <img key={src} src={src} alt="" className={i === ver ? 'activa' : ''} onError={() => setRotas((r) => [...r, src])} /> : null)}
    </div>
  );
}

function Episodios({ v, l, titulo, ruta, n }: { v: Video; l: Video[]; titulo: string; ruta: (x: Video) => string; n: number }) {
  const { avance } = usePerfil();
  const aqui = useRef<HTMLLIElement>(null);
  const lista = useRef<HTMLOListElement>(null);
  useEffect(() => { if (aqui.current && lista.current) lista.current.scrollTop = aqui.current.offsetTop - 70; }, []);
  return (
    <aside className="episodios" aria-label={`Episodios de ${titulo}`}>
      <h2>{titulo}</h2>
      <ol ref={lista}>{l.map((x) => {
        const a = avance[x.id]; const esta = x.id === v.id;
        return (
          <li key={x.id} ref={esta ? aqui : undefined}>
            <Link to={ruta(x)} replace aria-current={esta ? 'true' : undefined} onClick={() => { solos = 0; }}>
              <span className="mini"><img src={imagenVideo(x)} alt="" loading="lazy" width="160" height="90" />{a && <i style={{ scale: `${a.visto ? 1 : a.t / (a.d || 1)} 1` }} />}</span>
              <span><strong>{x.titulo}</strong><small>{esta ? 'Viendo ahora' : `${n ? `${tipoDe(x) === 'Relato' ? 'Micro midrash' : tipoDe(x)}, ` : ''}${a?.visto ? (n ? 'visto' : `Visto, ${minutos(x.seg)}`) : minutos(x.seg)}`}</small></span>
            </Link>
          </li>
        );
      })}</ol>
    </aside>
  );
}

function Final({ v, peques, sig, n, ruta, tope, seguir, repetir }: { v: Video; peques: boolean; sig?: Video; n: number; ruta: (x: Video) => string; tope: number; seguir: boolean; repetir: () => void }) {
  const nav = useNavigate();
  const [seg, setSeg] = useState(10);
  const [quieto, setQuieto] = useState(!seguir || solos >= tope);
  const boton = useRef<HTMLAnchorElement>(null);
  const p = v.parasha ? parashot[v.parasha - 1] : null;
  const pregunta = seguir && solos >= tope && sig;
  useEffect(() => { boton.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!sig || quieto) return;
    if (seg <= 0) { solos++; nav(ruta(sig), { replace: true }); return; }
    const t = setTimeout(() => setSeg(seg - 1), 1000);
    return () => clearTimeout(t);
  }, [seg, quieto, sig, nav, ruta]);
  const otra = n && !sig ? parashotCompletas().find((x) => x.n !== n) : undefined;
  return (
    <div className="final">
      {sig && <img className="proximo" src={imagenVideo(sig)} alt="" width="320" height="180" />}
      <h2>{sig ? `Sigue: ${sig.titulo}` : n ? `Terminaste ${p!.nombre}` : 'Fin'}</h2>
      {pregunta ? <p>Ya vieron varios seguidos. ¿Quieren otro?</p> : sig && !quieto && <p>Empieza en {seg} segundos</p>}
      <div className="acciones">
        {sig && <Link ref={boton} className="boton oro" to={ruta(sig)} replace onClick={() => { solos = 0; }}><Play size={20} fill="currentColor" />Ver ahora</Link>}
        {p && p.retos > 0 && <Link className="boton" to={`/aprender/parasha/${p.n}#reto`} onClick={() => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }}><CircleHelp size={20} />Reto de {p.nombre}</Link>}
        {otra && <Link ref={boton} className="boton oro" to={rutaDe(otra.n, seguidos(otra.n)[0].v)} replace><Play size={20} fill="currentColor" />Empezar {otra.nombre}</Link>}
        <button className="boton" onClick={repetir}><RotateCcw size={20} />Verlo otra vez</button>
        {sig && !quieto && <button className="boton" onClick={() => setQuieto(true)}>Quedarme aquí</button>}
      </div>
      {!peques && <a className="invita" href={SUSCRIBIRSE} target="_blank" rel="noreferrer">Suscríbete al canal y entérate de cada estreno</a>}
    </div>
  );
}
