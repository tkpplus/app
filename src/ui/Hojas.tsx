import { type PointerEvent, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Dibujo } from '../lib/colorear';
import { type Idioma, hallada, linea, objeto, paraUnir, sopa } from '../lib/hojas';

const TINTAS = ['#e5484d', '#3a77c9', '#3d9a50', '#c2620a', '#8a5cc4', '#b83280', '#0f7d8c', '#7d4f30', '#5b6472'];
const revolver = <T,>(l: T[]) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* ---------- Une el dibujo con su palabra ---------- */
export function Unir({ d }: { d: Dibujo }) {
  const l = useMemo(() => paraUnir(d.id), [d.id]);
  const [orden, setOrden] = useState(() => revolver(l));
  const [listas, setListas] = useState<string[]>([]);
  const [toma, setToma] = useState<{ lado: 'd' | 'p'; id: string } | null>(null);
  const [falla, setFalla] = useState('');
  const [aviso, setAviso] = useState('');
  const tocar = (lado: 'd' | 'p', id: string) => {
    setFalla('');
    if (!toma || toma.lado === lado) { setToma({ lado, id }); return; }
    const p = l.find((x) => x.id === id)!;
    if (toma.id === id) { const n = [...listas, id]; setListas(n); setAviso(n.length === l.length ? '¡Muy bien! Uniste las cinco.' : `${p.fon} es ${p.es}.`); } else { setFalla(id); setAviso('Esa no es. Prueba con otra.'); }
    setToma(null);
  };
  const estado = (lado: 'd' | 'p', id: string) => ({ 'aria-pressed': toma?.lado === lado && toma.id === id, disabled: listas.includes(id), style: listas.includes(id) ? { borderColor: TINTAS[l.findIndex((x) => x.id === id)] } : undefined });
  return (
    <div className="hoja-juego unir">
      <h2>Une el dibujo con su palabra</h2><p>Toca un dibujo y después su nombre en hebreo.</p>
      <div className="parejas">
        <ul>{l.map((p) => <li key={p.id}><button {...estado('d', p.id)} aria-label={`Dibujo: ${p.es}`} onClick={() => tocar('d', p.id)}><img src={objeto(p.id)} alt="" width="260" height="178" /></button></li>)}</ul>
        <ul>{orden.map((p) => <li key={p.id}><button {...estado('p', p.id)} data-falla={falla === p.id || undefined} onClick={() => tocar('p', p.id)}><b lang="he" dir="rtl">{p.he}</b><span>{p.fon}</span>{listas.includes(p.id) && <em>{p.es}, <i lang="en">{p.en}</i></em>}</button></li>)}</ul>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{listas.map((id) => <line key={id} x1="0" x2="100" y1={l.findIndex((x) => x.id === id) * 20 + 10} y2={orden.findIndex((x) => x.id === id) * 20 + 10} stroke={TINTAS[l.findIndex((x) => x.id === id)]} vectorEffect="non-scaling-stroke" />)}</svg>
      </div>
      <p className="dicho" role="status">{aviso}</p>
      {listas.length === l.length && <button className="boton papel" onClick={() => { setOrden(revolver(l)); setListas([]); setAviso(''); }}><RotateCcw size={20} />Jugar otra vez</button>}
    </div>
  );
}

/* ---------- Sopa de letras ---------- */
const IDIOMAS: [Idioma, string][] = [['es', 'Español'], ['he', 'Hebreo'], ['en', 'Inglés']];
export function Letras({ d }: { d: Dibujo }) {
  const [i, setI] = useState<Idioma>('es');
  return (
    <div className="hoja-juego letras">
      <h2>Sopa de letras</h2><p>Desliza sobre la palabra, o toca su primera y su última letra.</p>
      <div className="idiomas" role="group" aria-label="Idioma">{IDIOMAS.map(([k, t]) => <button key={k} aria-pressed={k === i} onClick={() => setI(k)}>{t}</button>)}</div>
      <Reja key={i} id={d.id} i={i} />
    </div>
  );
}
function Reja({ id, i }: { id: string; i: Idioma }) {
  const s = useMemo(() => sopa(id, i), [id, i]);
  const [ya, setYa] = useState<{ p: string; c: [number, number][] }[]>([]);
  const [desde, setDesde] = useState<[number, number] | null>(null);
  const [hasta, setHasta] = useState<[number, number] | null>(null);
  const [foco, setFoco] = useState<[number, number]>([0, 0]);
  const caja = useRef<HTMLDivElement>(null); const arrastre = useRef(false);
  const w = s.reja[0].length, h = s.reja.length, rtl = i === 'he';
  const va = desde && hasta ? linea(...desde, ...hasta) : desde ? [desde] : [];
  const color = new Map<string, string>(); ya.forEach((x) => x.c.forEach(([a, b]) => color.set(`${a},${b}`, TINTAS[s.palabras.indexOf(x.p) % TINTAS.length])));
  const probar = (c: [number, number][]) => { const p = hallada(s, c); if (p && !ya.some((x) => x.p === p)) setYa([...ya, { p, c }]); setDesde(null); setHasta(null); return !!p; };
  const casilla = (e: { clientX: number; clientY: number }): [number, number] | null => {
    const r = caja.current!.getBoundingClientRect(); const a = Math.floor((e.clientX - r.left) / r.width * w), y = Math.floor((e.clientY - r.top) / r.height * h);
    return a < 0 || y < 0 || a >= w || y >= h ? null : [rtl ? w - 1 - a : a, y];
  };
  const tocar = (c: [number, number]) => { if (desde) probar(linea(...desde, ...c)); else { setDesde(c); setHasta(null); } };
  const abajo = (e: PointerEvent) => { const c = casilla(e); if (!c) return; arrastre.current = true; setFoco(c); if (!desde) { setDesde(c); setHasta(c); caja.current!.setPointerCapture(e.pointerId); } else { probar(linea(...desde, ...c)); arrastre.current = false; } };
  const mover = (e: PointerEvent) => { if (!arrastre.current || !desde) return; const c = casilla(e); if (c) setHasta(c); };
  const arriba = () => { if (!arrastre.current) return; arrastre.current = false; if (desde && hasta && (desde[0] !== hasta[0] || desde[1] !== hasta[1])) probar(linea(...desde, ...hasta)); };
  const faltan = s.palabras.length - ya.length;
  return (
    <>
      <div className="reja" ref={caja} role="grid" aria-label={`Sopa de letras de ${w} por ${h}`} dir={rtl ? 'rtl' : 'ltr'} lang={i} style={{ gridTemplateColumns: `repeat(${w}, 1fr)` }} onPointerDown={abajo} onPointerMove={mover} onPointerUp={arriba} onPointerCancel={() => { arrastre.current = false; setDesde(null); setHasta(null); }}
        onKeyDown={(e) => {
          const k = { ArrowLeft: [rtl ? 1 : -1, 0], ArrowRight: [rtl ? -1 : 1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(foco); return; }
          if (e.key === 'Escape') { setDesde(null); setHasta(null); return; }
          if (!k) return; const x = Math.min(w - 1, Math.max(0, foco[0] + k[0])), y = Math.min(h - 1, Math.max(0, foco[1] + k[1]));
          e.preventDefault(); e.stopPropagation(); setFoco([x, y]); if (desde) setHasta([x, y]); caja.current!.querySelector<HTMLElement>(`[data-c="${x},${y}"]`)?.focus();
        }}>
        {s.reja.map((r, y) => <div role="row" key={y}>{[...r].map((l, x) => <span role="gridcell" key={x} data-c={`${x},${y}`} tabIndex={foco[0] === x && foco[1] === y ? 0 : -1} data-va={va.some(([a, b]) => a === x && b === y) || undefined} style={color.has(`${x},${y}`) ? { background: color.get(`${x},${y}`), color: '#fff' } : undefined}>{l}</span>)}</div>)}
      </div>
      <ul className="buscadas" dir={rtl ? 'rtl' : 'ltr'} lang={i}>{s.palabras.map((p, k) => { const si = ya.some((x) => x.p === p); return <li key={p} data-ya={si || undefined} style={si ? { background: TINTAS[k % TINTAS.length] } : undefined}>{p}</li>; })}</ul>
      <p className="dicho" role="status">{faltan === 0 ? '¡Las encontraste todas!' : ya.length ? `${ya.at(-1)!.p}. ${faltan === 1 ? 'Falta una.' : `Faltan ${faltan}.`}` : ''}</p>
      {ya.length > 0 && <button className="boton papel" onClick={() => setYa([])}><RotateCcw size={20} />Empezar de nuevo</button>}
    </>
  );
}
