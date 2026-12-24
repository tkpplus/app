import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Fila({ titulo, a, enlace = 'Ver todo', texto, children }: { titulo: string; texto?: string; a?: string; enlace?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [orillas, setOrillas] = useState({ ini: true, fin: true });
  const medir = useCallback(() => {
    const e = ref.current; if (!e) return;
    const n = { ini: e.scrollLeft < 8, fin: e.scrollLeft + e.clientWidth > e.scrollWidth - 8 };
    setOrillas((o) => (o.ini === n.ini && o.fin === n.fin ? o : n));
  }, []);
  useEffect(() => {
    medir(); const o = new ResizeObserver(medir); if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, [medir]);
  const mover = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.82, behavior: 'smooth' });
  return (
    <section className="fila" aria-label={titulo}>
      <header><h2>{titulo}</h2>{a && <Link to={a} viewTransition>{enlace}</Link>}{texto && <p>{texto}</p>}</header>
      {/* Las flechas en pantalla son solo para mouse; el teclado recorre las tarjetas. */}
      <button className="paso" tabIndex={-1} aria-hidden hidden={orillas.ini} onClick={() => mover(-1)}><ChevronLeft size={34} /></button>
      <div className="carril" ref={ref} onScroll={medir}>{children}</div>
      <button className="paso der" tabIndex={-1} aria-hidden hidden={orillas.fin} onClick={() => mover(1)}><ChevronRight size={34} /></button>
    </section>
  );
}
