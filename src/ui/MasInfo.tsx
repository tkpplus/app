import { useLayoutEffect, useRef } from 'react';
import { BookOpen, Captions, Play, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { type Video, FIESTAS, color, escena, minutos, parashot, publicados, serie, siguiente, video, videosDe } from '../lib/datos';
import { esPeques, usePerfil } from '../lib/perfil';
import { Guardar, MeGusta, Salen, TarjetaVideo, tono } from './Tarjetas';

/** Va una vez en cada armazón de página. Se abre con ?info=ID. */
export function MasInfo() {
  const v = video(useSearchParams()[0].get('info') ?? undefined);
  return v && !v.proximo ? <Ventana v={v} /> : null;
}

function Ventana({ v }: { v: Video }) {
  const nav = useNavigate();
  const { state } = useLocation();
  const [, setQ] = useSearchParams();
  const perfil = usePerfil();
  const caja = useRef<HTMLDialogElement>(null);
  const cerrada = useRef(false);
  const av = perfil.avance[v.id];
  const s = serie(v.serie);
  const p = v.parasha ? parashot[v.parasha - 1] : undefined;
  const fiesta = FIESTAS.find((f) => f.id === v.fiesta);
  const sig = siguiente(v);
  const serieEntera = publicados(videosDe(v.serie)).filter((x) => x.corto === v.corto);
  const aqui = serieEntera.findIndex((x) => x.id === v.id);
  // Primero los que siguen y luego los de antes.
  const otros = [...serieEntera.slice(aqui + 1), ...serieEntera.slice(0, aqui)].slice(0, 6);
  const aMedias = av && !av.visto && av.t > 5;

  useLayoutEffect(() => {
    const d = caja.current!;
    if (!d.open) d.showModal();
    return () => d.close(); // devuelve el foco a la tarjeta
  }, []);
  useLayoutEffect(() => { caja.current?.scrollTo(0, 0); caja.current?.focus({ preventScroll: true }); }, [v.id]);

  const alCerrar = () => {
    // Ya no está, se volvió a abrir o el cierre ya se atendió: así «atrás» nunca se cuenta dos veces.
    if (!caja.current || caja.current.open || cerrada.current) return;
    cerrada.current = true;
    if (state?.info) nav(-1);
    else setQ((q) => { q.delete('info'); return q; }, { replace: true, preventScrollReset: true });
  };
  const cerrar = () => caja.current?.close();
  const foto = escena(v);

  return (
    <dialog ref={caja} className="mas-info" tabIndex={-1} aria-labelledby="info-titulo" style={tono(color(v.id))} onClose={alCerrar}
      onClick={(e) => { if (e.target === e.currentTarget) cerrar(); }} onKeyDown={(e) => { if (e.key !== 'Escape' && !e.key.startsWith('Arrow')) e.stopPropagation(); }}>
      <div className="hoja-info">
        <button className="icono cerrar" aria-label="Cerrar" onClick={cerrar}><X size={22} /></button>
        <div className="arriba">
          <img src={foto.src} alt="" style={{ objectPosition: `${foto.x} 25%` }} />
          <div>
            <h2 id="info-titulo">{v.titulo}</h2>
            {aMedias && <div className="llevas"><span className="avance"><i style={{ transform: `scaleX(${av.t / av.d})` }} /></span>Te faltan {minutos(Math.max(60, av.d - av.t))}</div>}
            <div className="acciones">
              <Link className="boton oro" to={`/reproducir/${v.id}`}><Play size={20} fill="currentColor" />{aMedias ? 'Seguir viendo' : av?.visto ? 'Ver otra vez' : 'Reproducir'}</Link>
              <Guardar clave={`v:${v.id}`} titulo={v.titulo} texto />
              <MeGusta v={v} texto />
              {p && <Link className="boton" to={`/aprender/parasha/${p.n}`}><BookOpen size={20} />Leer {p.nombre}</Link>}
            </div>
          </div>
        </div>
        <div className="detalle">
          <p>{v.desc}</p>
          <dl>
            <div><dt>Duración</dt><dd>{minutos(v.seg)}</dd></div>
            {s && <div><dt>Serie</dt><dd><Link to={`/serie/${s.id}`}>{s.titulo}</Link>{aqui >= 0 && serieEntera.length > 1 && `, ${aqui + 1} de ${serieEntera.length}`}</dd></div>}
            {fiesta && <div><dt>Fiesta</dt><dd>{fiesta.nombre}</dd></div>}
            {v.fecha && !esPeques(perfil) && <div><dt>Publicado</dt><dd>{v.fecha.slice(0, 4)}</dd></div>}
            {v.cc && <div><dt>Subtítulos</dt><dd><Captions size={18} aria-hidden /> En español</dd></div>}
            {sig && sig.serie !== v.serie && <div><dt>Después</dt><dd>{sig.titulo}</dd></div>}
          </dl>
        </div>
        <Salen quien={v.quien} />
        {otros.length > 0 && s && <section aria-label={`Más de ${s.titulo}`}><h3>Más de {s.titulo}</h3><div className="malla">{otros.map((x) => <TarjetaVideo key={x.id} v={{ ...x, corto: false }} detalle={minutos(x.seg)} />)}</div></section>}
      </div>
    </dialog>
  );
}
