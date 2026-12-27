import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import type { Pregunta } from '../lib/datos';

export function barajar<T>(l: readonly T[]): T[] {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function Reto({ preguntas, alTerminar, salir }: { preguntas: Pregunta[]; alTerminar?: (aciertos: number) => void; salir?: React.ReactNode }) {
  const [ronda, setRonda] = useState(0);
  // Se barajan las opciones: en los datos originales la correcta casi siempre estaba en el mismo lugar.
  const lista = useMemo(() => preguntas.map((q) => ({ ...q, ops: barajar(q.o.map((t, i) => ({ t, ok: i === q.r }))) })), [preguntas, ronda]);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [bien, setBien] = useState(0);
  const sig = useRef<HTMLButtonElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (elegida !== null) sig.current?.focus({ preventScroll: true }); }, [elegida]);

  const fin = i >= lista.length;
  if (fin) {
    return (
      <div className="trivia" role="status">
        <h2>{bien === lista.length ? '¡Todas correctas!' : `Acertaste ${bien} de ${lista.length}`}</h2>
        <p>{bien === lista.length ? 'Ya puedes contárselo a tu familia en la mesa de Shabat.' : 'Vuelve a intentarlo, las respuestas cambian de lugar.'}</p>
        <div className="acciones"><button className="boton oro" onClick={() => { setRonda(ronda + 1); setI(0); setBien(0); setElegida(null); }}><RotateCcw size={20} />Otra vez</button>{salir}</div>
      </div>
    );
  }
  const q = lista[i];
  const acierto = elegida !== null && q.ops[elegida].ok;
  const elegir = (n: number) => { if (elegida !== null) return; setElegida(n); if (q.ops[n].ok) setBien(bien + 1); };
  const avanzar = () => { if (i + 1 === lista.length) alTerminar?.(bien); setElegida(null); setI(i + 1); titulo.current?.focus({ preventScroll: true }); };
  return (
    <div className="trivia">
      <div className="progreso" role="progressbar" aria-label="Preguntas contestadas" aria-valuemin={0} aria-valuemax={lista.length} aria-valuenow={i}><i style={{ transform: `scaleX(${(i + (elegida !== null ? 1 : 0)) / lista.length})` }} /></div>
      {q.img && <img key={q.img} className="servida" src={q.img} alt="" width="320" height="320" />}
      <h2 ref={titulo} tabIndex={-1} style={{ outline: 'none' }}>{q.p}</h2>
      <div className="opciones">
        {q.ops.map((o, n) => (
          <button key={o.t} className={`opcion ${elegida === null ? '' : o.ok ? 'bien' : n === elegida ? 'mal' : ''}`} disabled={elegida !== null} onClick={() => elegir(n)}>
            {o.t}{elegida !== null && (o.ok ? <Check size={22} aria-label="Correcta" /> : n === elegida ? <X size={22} aria-label="Incorrecta" /> : null)}
          </button>
        ))}
      </div>
      <div className="eco" aria-live="polite">
        {elegida !== null && <><p>{acierto ? '¡Muy bien! ' : `La respuesta es: ${q.ops.find((o) => o.ok)!.t.replace(/\.$/, '')}${/[!?]$/.test(q.ops.find((o) => o.ok)!.t) ? '' : '.'} `}{q.e}</p><button ref={sig} className="boton oro" onClick={avanzar}>{i + 1 === lista.length ? 'Ver resultado' : 'Siguiente'}</button></>}
      </div>
    </div>
  );
}
