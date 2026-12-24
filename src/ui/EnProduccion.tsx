import type { CSSProperties, PointerEvent, ReactNode } from 'react';

const mover = (e: PointerEvent<HTMLElement>) => {
  const c = e.currentTarget, r = c.getBoundingClientRect();
  c.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
  c.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
};
const soltar = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty('--x'); e.currentTarget.style.removeProperty('--y'); };

/** Una imagen detrás de un cristal empañado. La gota deja ver un pedacito y sigue al mouse o al dedo. */
export function TrasElCristal({ src, vertical }: { src: string; vertical?: boolean }) {
  const medidas = { width: vertical ? 600 : 640, height: vertical ? 800 : 360 };
  return (
    <span className={`empanado ${vertical ? 'vertical' : ''}`} aria-hidden onPointerDown={mover} onPointerMove={mover} onPointerLeave={soltar}>
      <img src={src} alt="" loading="lazy" decoding="async" {...medidas} />
      <img className="niebla" src={src} alt="" loading="lazy" decoding="async" {...medidas} />
      <i />
    </span>
  );
}

export interface Obra { titulo: string; detalle?: string; imagen: string; /** Dónde está la gota al principio. */ gota?: string }
export function EnProduccion({ texto, obras, vertical, titulo = 'Estamos produciendo algo asombroso para ti', children }: { titulo?: string; texto: string; obras: Obra[]; vertical?: boolean; children?: ReactNode }) {
  return (
    <section className={`produccion ${vertical ? 'de-pie' : ''}`}>
      <header><h2>{titulo}</h2><p>{texto}</p>{children}</header>
      <ul>{obras.map((o) => <li key={o.titulo} style={o.gota ? { '--gx': o.gota.split(' ')[0], '--gy': o.gota.split(' ')[1] } as CSSProperties : undefined}><TrasElCristal src={o.imagen} vertical={vertical} /><strong>{o.titulo}</strong>{o.detalle && <span>{o.detalle}</span>}</li>)}</ul>
    </section>
  );
}
