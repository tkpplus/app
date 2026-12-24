import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Captions, Check, ChevronDown, ChevronUp, Pause, Play, Share2, Volume2, VolumeX } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { LIBROS, type Video, color, cortos, duracion, imagenVideo, parashot, videosDeParasha } from '../lib/datos';
import { cambiarGustos, usarGustos } from '../lib/gustos';
import { anotarAvance } from '../lib/perfil';
import { usarYouTube } from '../lib/youtube';
import { Guardar, MeGusta, tono } from '../ui/Tarjetas';

const libroDe = (v: Video) => (v.parasha ? parashot[v.parasha - 1].libro : 'especiales');
const TEMAS: [string, string][] = [['', 'Todos'], ...LIBROS.map((l) => [l.id, l.nombre] as [string, string]), ['especiales', 'Fiestas y especiales']];
const CON_VIDEOS = TEMAS.filter(([id]) => !id || cortos.some((v) => libroDe(v) === id));

export function Cortos() {
  const [q, setQ] = useSearchParams();
  const tema = q.get('tema') ?? '';
  const pedido = q.get('v');
  const lista = useMemo(() => {
    const l = cortos.filter((v) => !tema || libroDe(v) === tema);
    const n = l.findIndex((v) => v.id === pedido);
    return n > 0 ? [...l.slice(n), ...l.slice(0, n)] : l; // el corto que se tocó va primero y los demás siguen en orden
  }, [tema, pedido]);
  return (
    <>
      <h1 className="solo-lector">Cortos</h1>
      <div className="cortos-temas" role="group" aria-label="Elegir cortos">{CON_VIDEOS.map(([id, t]) => <button key={id} className="ficha" aria-pressed={tema === id} onClick={() => setQ(id ? { tema: id } : {}, { replace: true })}>{t}</button>)}</div>
      <Tira key={`${tema}-${pedido}`} lista={lista} />
    </>
  );
}

function Tira({ lista }: { lista: Video[] }) {
  const [i, setI] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const ir = useCallback((n: number) => caja.current?.children[n]?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), []);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setI([...e.target.parentElement!.children].indexOf(e.target)); }), { root: caja.current, threshold: 0.7 });
    [...caja.current!.children].forEach((c) => o.observe(c));
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); ir(i + (e.key === 'PageDown' ? 1 : -1)); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [i, ir]);
  return <div className="cortos" ref={caja}>{lista.map((v, n) => <Corto key={v.id} v={v} n={n} ultimo={n === lista.length - 1} activo={n === i} cerca={Math.abs(n - i) < 2} ir={ir} />)}</div>;
}

function Corto({ v, n, ultimo, activo, cerca, ir }: { v: Video; n: number; ultimo: boolean; activo: boolean; cerca: boolean; ir: (n: number) => void }) {
  const [mando, setMando] = useState<HTMLElement | null>(null);
  const [barra, setBarra] = useState<HTMLElement | null>(null);
  const [copiado, setCopiado] = useState(false);
  const p = v.parasha ? parashot[v.parasha - 1] : null;
  const largo = p ? videosDeParasha(p.n).find((x) => !x.corto) : undefined;
  useEffect(() => { if (!copiado) return; const t = setTimeout(() => setCopiado(false), 2500); return () => clearTimeout(t); }, [copiado]);
  const compartir = async () => {
    const url = `${location.origin}/cortos?v=${v.id}`;
    try { if (navigator.share) await navigator.share({ title: `${v.titulo} | TKP+`, url }); else { await navigator.clipboard.writeText(url); setCopiado(true); } } catch { /* se canceló */ }
  };
  return (
    <article aria-label={v.titulo} inert={!activo}>
      {cerca && <div className="velo" aria-hidden><img src={imagenVideo(v)} alt="" /></div>}
      <div className="datos">
        <h2>{v.titulo}</h2><p>{v.desc}</p>
        <div className="acciones">
          {largo && <Link className="boton oro" to={`/reproducir/${largo.id}`} viewTransition><Play size={18} fill="currentColor" />Ver episodio completo</Link>}
          {p && <Link className="boton" to={`/aprender/parasha/${p.n}`} viewTransition><BookOpen size={20} />Leer {p.nombre}</Link>}
        </div>
      </div>
      <div className="centro-corto">
        <div className="tele" style={tono(color(v.id))}>
          <img src={imagenVideo(v, 'vertical')} alt="" loading="lazy" />
          {activo && <Activo v={v} mando={mando} barra={barra} alTerminar={() => (ultimo ? ir(0) : ir(n + 1))} />}
        </div>
        <div className="barra-corto" ref={setBarra} />
      </div>
      <div className="lado">
        <div className="mandos-corto" ref={setMando} />
        <MeGusta v={v} />
        <Guardar clave={`v:${v.id}`} titulo={v.titulo} />
        <button className="icono" onClick={compartir} aria-label={copiado ? 'Enlace copiado' : `Compartir ${v.titulo}`}>{copiado ? <Check size={22} /> : <Share2 size={21} />}</button>
        <button className="icono" disabled={n === 0} onClick={() => ir(n - 1)} aria-label="Corto anterior"><ChevronUp size={24} /></button>
        <button className="icono" disabled={ultimo} onClick={() => ir(n + 1)} aria-label="Corto siguiente"><ChevronDown size={24} /></button>
        <span className="solo-lector" role="status">{copiado ? 'Enlace copiado' : ''}</span>
      </div>
    </article>
  );
}

/** El corto que se está viendo. Sus controles se dibujan fuera del video, en los huecos que deja cada ficha. */
function Activo({ v, mando, barra, alTerminar }: { v: Video; mando: HTMLElement | null; barra: HTMLElement | null; alTerminar: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const g = usarGustos();
  const callado = g.mudo || !g.volumen;
  const { fase, andando, t, d, rep, ir, alternar } = usarYouTube(caja, v.id, 0, (a, b) => anotarAvance(v.id, a, b), (r) => { r.setVolume(g.volumen || 100); if (callado) r.mute(); else r.unMute(); }, !!v.cc && g.subtitulos);
  const fin = useRef(alTerminar); fin.current = alTerminar;
  useEffect(() => { if (fase === 'fin') fin.current(); }, [fase]);
  const sonido = () => { if (callado) { rep.current?.unMute(); rep.current?.setVolume(g.volumen || 100); cambiarGustos({ mudo: false, volumen: g.volumen || 100 }); } else { rep.current?.mute(); cambiarGustos({ mudo: true }); } };
  const total = d || v.seg;
  return (
    <>
      <div ref={caja} title={v.titulo} />
      {fase === 'error' && <div className="final" role="alert"><p>Este corto no se pudo abrir. Pasa al siguiente.</p></div>}
      {mando && createPortal(<>
        <button className="icono principal" onClick={alternar} aria-label={andando ? 'Pausar' : 'Reproducir'}>{andando ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
        <button className="icono" onClick={sonido} aria-label={callado ? 'Activar sonido' : 'Silenciar'}>{callado ? <VolumeX size={22} /> : <Volume2 size={22} />}</button>
        {v.cc && <button className="icono" aria-pressed={g.subtitulos} aria-label="Subtítulos" onClick={() => cambiarGustos({ subtitulos: !g.subtitulos })}><Captions size={23} /></button>}
      </>, mando)}
      {barra && createPortal(<input type="range" aria-label="Avance del corto" min={0} max={Math.max(1, Math.floor(total))} value={Math.floor(t)} aria-valuetext={`${duracion(t)} de ${duracion(total)}`} onChange={(e) => ir(+e.target.value)} style={{ '--pos': `${(t / total) * 100}%`, '--carga': '0%' } as CSSProperties} />, barra)}
    </>
  );
}
