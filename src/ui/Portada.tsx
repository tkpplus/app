import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Velas } from './Velas';

export interface Escena { clave: string; imagen: string; color: string; encuadre?: string; hebreo?: string; titulo: string; texto: string; acciones: ReactNode; velas?: boolean }

export const usarAmbiente = (c: string) => useEffect(() => {
  document.documentElement.style.setProperty('--ambiente', c);
  return () => { document.documentElement.style.removeProperty('--ambiente'); };
}, [c]);

const SEGUNDOS = 9;
export function Portada({ escenas }: { escenas: Escena[] }) {
  const [i, setI] = useState(0);
  const [cargadas, setCargadas] = useState(1);
  const [pausa, setPausa] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [encima, setEncima] = useState(false);
  const e = escenas[i % escenas.length];
  usarAmbiente(e.color);

  // La primera imagen carga sola; las demás esperan para no competir con ella.
  useEffect(() => { const t = setTimeout(() => setCargadas(escenas.length), 2200); return () => clearTimeout(t); }, [escenas.length]);
  useEffect(() => {
    if (pausa || encima || escenas.length < 2) return;
    const t = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % escenas.length); }, SEGUNDOS * 1000);
    return () => clearInterval(t);
  }, [pausa, encima, i, escenas.length]);
  const ir = (n: number) => { setCargadas(escenas.length); setI(n); };

  return (
    <section className="portada" aria-roledescription="carrusel" aria-label="Destacados"
      onFocus={() => setEncima(true)} onBlur={() => setEncima(false)}>
      <div className="lienzo" aria-hidden>
        {escenas.slice(0, cargadas).map((x, n) => (
          <figure key={x.clave} className={n === i ? 'activa' : ''}><img src={x.imagen} alt="" fetchPriority={n === 0 ? 'high' : 'low'} style={{ '--encuadre': x.encuadre } as CSSProperties} /></figure>
        ))}
      </div>
      <div className="texto" key={e.clave} onMouseEnter={() => setEncima(true)} onMouseLeave={() => setEncima(false)}>
        {e.hebreo && <span className="he" lang="he">{e.hebreo}{e.velas && <Velas />}</span>}
        <h1>{e.titulo}</h1>
        <p>{e.texto}</p>
        <div className="acciones">{e.acciones}</div>
      </div>
      {escenas.length > 1 && <div className="mandos">
        {escenas.map((x, n) => <button key={x.clave} className="punto" aria-label={`Destacado ${n + 1}: ${x.titulo}`} aria-current={n === i} onClick={() => ir(n)} />)}
        <button className="icono" aria-label={pausa ? 'Reanudar el carrusel' : 'Pausar el carrusel'} onClick={() => setPausa(!pausa)}>{pausa ? <Play size={18} /> : <Pause size={18} />}</button>
      </div>}
    </section>
  );
}
