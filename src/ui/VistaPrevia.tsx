import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Info, Play, Volume2, VolumeX } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { type Video, imagenVideo, minutos, publicados, serie, video, videosDe } from '../lib/datos';
import { cambiarGustos, usarGustos } from '../lib/gustos';
import { usarInfo } from '../lib/info';
import { esPeques, usePerfil } from '../lib/perfil';
import { usarYouTube } from '../lib/youtube';
import { Guardar, MeGusta } from './Tarjetas';

const ESPERA = 700, ANCHO = 416, ALTO = 492;
interface Abierta { v: Video; deSerie?: string; x: number; y: number; de: Element; ruta: string }

/** Los episodios largos abren con cerca de un minuto de entrada; los demás empiezan casi enseguida. */
const arranque = (v: Video) => (v.seg > 240 ? 70 : v.seg > 100 ? 12 : 4);

/**
 * Al dejar el mouse sobre una tarjeta aparece una ficha con el video corriendo sin sonido.
 * Es una sola para toda la página: escucha a cualquier elemento con `data-previa` (id de un video, o «s:» y el id de una serie).
 * No existe en pantallas táctiles, con movimiento reducido, con ahorro de datos ni en perfiles de peques.
 */
export function VistaPrevia() {
  const [a, setA] = useState<Abierta | null>(null);
  const { previa } = usarGustos();
  const peques = esPeques(usePerfil());
  const { key } = useLocation();
  const activa = previa && !peques;
  const abierta = useRef(a); abierta.current = a;

  useEffect(() => { setA(null); }, [key]);
  useEffect(() => {
    const ahorro = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!activa || ahorro || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let reloj = 0, cierre = 0, sobre: Element | null = null;
    const cerrar = () => { clearTimeout(reloj); clearTimeout(cierre); reloj = cierre = 0; sobre = null; if (abierta.current) setA(null); };
    const abrir = (el: Element) => {
      const clave = el.getAttribute('data-previa')!;
      const deSerie = clave.startsWith('s:') ? clave.slice(2) : undefined;
      const v = deSerie ? publicados(videosDe(deSerie))[0] : video(clave);
      if (!v || v.corto || !el.isConnected) return;
      const r = (el.querySelector('.marco') ?? el).getBoundingClientRect();
      const x = Math.min(innerWidth - ANCHO - 14, Math.max(14, r.left + r.width / 2 - ANCHO / 2));
      const y = Math.min(innerHeight - ALTO - 14, Math.max(80, r.top + Math.min(r.height, 260) / 2 - 150));
      // Si la tarjeta ya lleva a la sala (por ejemplo dentro de una parashá), se respeta ese mismo destino.
      const propia = (el.matches('a') ? el : el.querySelector('a'))?.getAttribute('href') ?? '';
      setA({ v, deSerie, x, y, de: el, ruta: propia.startsWith(`/reproducir/${v.id}`) ? propia : `/reproducir/${v.id}` });
    };
    const h = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
      const el = e.target.closest('[data-previa]');
      if (abierta.current) {
        if (e.target.closest('.previa') || el === abierta.current.de) { clearTimeout(cierre); cierre = 0; } else cierre ||= window.setTimeout(cerrar, 140);
        return;
      }
      if (el === sobre) return;
      clearTimeout(reloj); sobre = el;
      if (el && !el.closest('dialog') && !document.querySelector('dialog[open]')) reloj = window.setTimeout(() => abrir(el), ESPERA);
    };
    const pulsa = () => clearTimeout(reloj);
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') cerrar(); };
    const fuera = () => { clearTimeout(reloj); sobre = null; if (abierta.current) cerrar(); };
    document.addEventListener('pointerover', h); document.addEventListener('pointerdown', pulsa);
    document.addEventListener('scroll', fuera, { capture: true, passive: true });
    document.documentElement.addEventListener('pointerleave', fuera); window.addEventListener('keydown', tecla);
    return () => {
      cerrar(); document.removeEventListener('pointerover', h); document.removeEventListener('pointerdown', pulsa); document.removeEventListener('scroll', fuera, { capture: true });
      document.documentElement.removeEventListener('pointerleave', fuera); window.removeEventListener('keydown', tecla);
    };
  }, [activa]);

  return a ? <Ficha key={a.v.id + a.deSerie} a={a} /> : null;
}

function Ficha({ a: { v, deSerie, x, y, ruta } }: { a: Abierta }) {
  const nav = useNavigate();
  const abrirInfo = usarInfo();
  const caja = useRef<HTMLDivElement>(null);
  const [mudo, setMudo] = useState(true);
  const { fase, rep } = usarYouTube(caja, v.id, arranque(v), undefined, undefined, false, true);
  const s = serie(deSerie ?? v.serie);
  const titulo = deSerie ? s!.titulo : v.titulo;
  const sonido = () => { if (mudo) { rep.current?.unMute(); rep.current?.setVolume(70); } else rep.current?.mute(); setMudo(!mudo); };
  // Lo que se mira aquí no cuenta como visto ni mueve «Sigue donde te quedaste».
  useLayoutEffect(() => { caja.current?.setAttribute('inert', ''); }, []);
  return (
    <div className="previa" role="group" aria-label={`Vista previa de ${titulo}`} style={{ left: x, top: y }}>
      <div className="pantalla" onClick={() => nav(ruta, { viewTransition: true })}>
        <div ref={caja} />
        {fase !== 'viendo' && fase !== 'esperando' && <img src={imagenVideo(v, 'grande')} alt="" />}
      </div>
      <div className="abajo">
        <div className="mandos-previa">
          <Link className="boton oro" to={ruta} viewTransition><Play size={19} fill="currentColor" />{deSerie ? 'Empezar' : 'Reproducir'}</Link>
          <Guardar clave={deSerie ? `s:${deSerie}` : `v:${v.id}`} titulo={titulo} />
          {!deSerie && <MeGusta v={v} />}
          <button className="icono" onClick={sonido} aria-label={mudo ? 'Activar el sonido' : 'Silenciar'}>{mudo ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
          <button className="icono" onClick={() => (deSerie ? nav(`/serie/${deSerie}`, { viewTransition: true }) : abrirInfo(v.id))} aria-label={`Más información de ${titulo}`}><Info size={20} /></button>
        </div>
        <strong>{titulo}</strong>
        <small>{deSerie ? (s!.n === 1 ? '1 episodio' : `${s!.n} episodios`) : `${minutos(v.seg)}, ${s?.titulo ?? ''}`}</small>
        <p>{deSerie ? s!.desc : v.desc}</p>
        <button className="quitar" onClick={() => cambiarGustos({ previa: false })}>No mostrar vistas previas</button>
      </div>
    </div>
  );
}
