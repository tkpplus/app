import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Info, Play, Shuffle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { escena, minutos, serie } from '../lib/datos';
import { usarInfo } from '../lib/info';
import { sugerir } from '../lib/parati';
import { usePerfil } from '../lib/perfil';
import { usarAmbiente } from './Portada';
import { Guardar } from './Tarjetas';

export interface EnCartelera { ahora: ReturnType<typeof sugerir>; antes: string; antesX?: string }

/** La cabecera de Ver: una recomendación al azar, distinta en cada visita, y un botón para pedir otra. */
export function Cartelera({ e, setE, vuelve }: { e: EnCartelera; setE: (e: EnCartelera) => void; /** Si se regresa de otro tema, ya está puesta: no vuelve a entrar. */ vuelve: boolean }) {
  const perfil = usePerfil();
  const abrirInfo = usarInfo();
  const [quieta, setQuieta] = useState(vuelve);
  const [buscando, setBuscando] = useState(false);
  const salidas = useRef([e.ahora.v.id]);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const { v, por } = e.ahora;
  const { src: foto, x, color } = escena(v);
  usarAmbiente(color);

  const otra = () => {
    if (buscando) return;
    const n = sugerir(perfil, salidas.current);
    salidas.current = [n.v.id, ...salidas.current].slice(0, 25);
    setBuscando(true);
    // Se cambia cuando la foto ya está lista, para que nunca se vea un hueco.
    const im = new Image();
    im.onload = im.onerror = () => { if (!vivo.current) return; setBuscando(false); setQuieta(false); setE({ ahora: n, antes: foto, antesX: x }); };
    im.src = escena(n.v).src;
  };

  return (
    <section className={`portada cartelera ${quieta ? 'ya' : ''}`} aria-label="Te recomendamos">
      <div className="lienzo" aria-hidden>
        {e.antes && !quieta && <figure className="activa quieta" key={`antes-${e.antes}`}><img src={e.antes} alt="" style={{ '--encuadre': `${e.antesX ?? '50%'} 35%` } as CSSProperties} /></figure>}
        <figure className="activa entra" key={v.id}><img src={foto} alt="" fetchPriority="high" style={{ '--encuadre': `${x} 35%` } as CSSProperties} /></figure>
      </div>
      <div className="texto" key={v.id} aria-live="polite">
        <h2>{v.titulo}</h2>
        <p className="razon"><strong>{por}</strong><span>{minutos(v.seg)}</span><span>{serie(v.serie)?.titulo}</span></p>
        <p>{v.desc}</p>
      </div>
      <div className="acciones">
        <Link className="boton oro" to={`/reproducir/${v.id}`} viewTransition><Play size={20} fill="currentColor" />Reproducir</Link>
        <button className="boton sorpresa" onClick={otra} aria-busy={buscando}><Shuffle size={20} />Sorpréndeme</button>
        <button className="boton info" aria-haspopup="dialog" aria-label="Más información" onClick={() => abrirInfo(v.id)}><Info size={20} /><span>Más información</span></button>
        <Guardar clave={`v:${v.id}`} titulo={v.titulo} />
      </div>
    </section>
  );
}
