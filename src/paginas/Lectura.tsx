import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Paintbrush, Printer, Square, Volume2 } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { cuantasHojas, dibujoDeParasha, estampa, mini, pdfSemana } from '../lib/colorear';
import { color, parashot, retrato, videosDeParasha } from '../lib/datos';
import { estampasDe } from '../lib/estampas';
import { EN_HEBREO, type Lectura as Historia, lecturas } from '../lib/lecturas';
import { ligera } from '../lib/ligera';
import { esPeques, ganarEstampa, usePerfil } from '../lib/perfil';
import { usarVoz } from '../lib/voz';
import { CineParasha } from '../ui/Parasha';
import { usarAmbiente } from '../ui/Portada';
import { Reto } from '../ui/Reto';
import { NoEncontrado } from './NoEncontrado';

export function Lectura() {
  const p = lecturas[Number(useParams().n) - 1];
  return p ? <Hoja key={p.n} p={p} /> : <NoEncontrado que="Esa parashá" />;
}
function Hoja({ p }: { p: Historia }) {
  const { hash } = useLocation();
  const voz = usarVoz('es');
  const hebreo = usarVoz('he');
  const reto = useRef<HTMLElement>(null);
  const hay = videosDeParasha(p.n);
  usarAmbiente(color(hay[0]?.id ?? 'estudio'));
  const perfil = usePerfil();
  const peques = esPeques(perfil);
  const d = dibujoDeParasha(p.n);
  const ganada = estampasDe(perfil).parashot.has(p.n);
  const antes = useRef(ganada);
  const [nivel, setNivel] = useState(peques ? 0 : 1);
  const texto = [[p.resumen], p.texto, p.completo][nivel];
  const ant = parashot[p.n - 2]; const sig = parashot[p.n];
  useEffect(() => { document.title = `${p.nombre} | TKP+`; return () => { document.title = 'TKP+ | Torah Kids Puppets'; }; }, [p]);
  useEffect(() => { if (hash === '#reto') { const t = setTimeout(() => reto.current?.scrollIntoView(), 60); return () => clearTimeout(t); } }, [hash]);
  return (
    <div className="pagina infantil">
      <div className="libro-abierto">
        <header className="pergamino"><h1>{p.nombre}</h1><span className="he" lang="he">{p.hebreo}</span><p>{p.resumen}</p></header>
        <CineParasha p={p} />
        <article className="pergamino">
          <h2>La historia</h2>
          <div className="lectura-mandos"><div className="fichas" role="group" aria-label="Cuánto quieres leer">{['Corta', 'Para niños', 'Completa'].map((t, i) => <button key={t} className="ficha" aria-pressed={i === nivel} onClick={() => { voz.callar(); setNivel(i); }}>{t}</button>)}</div>
          {voz.hay && <button className="boton papel" onClick={() => (voz.hablando ? voz.callar() : voz.decir([p.nombre, ...texto, p.mensaje].filter(Boolean)))}>{voz.hablando ? <><Square size={18} fill="currentColor" />Detener</> : <><Volume2 size={20} />Que me lo lean</>}</button>}</div>
          <div className="texto" key={nivel}>{texto.map((t, i) => <p key={i}>{t}</p>)}</div>
          {p.mensaje && <mark>{p.mensaje}</mark>}
        </article>
      </div>
      <div className="pegatinas">
        {p.palabra && <div className="pastel cielo palabra"><h2>Palabra nueva</h2>
          <span className="he" lang="he" dir="rtl">{EN_HEBREO[p.palabra[0]]}</span>
          <p><b>{p.palabra[0]}</b>{p.palabra[1]}</p>
          {hebreo.hay && <button className="icono" aria-label={`Escuchar ${p.palabra[0]}`} onClick={() => { voz.callar(); hebreo.decir([EN_HEBREO[p.palabra![0]]]); }}><Volume2 size={22} /></button>}
          <img {...ligera(retrato('yosef'))} alt="" loading="lazy" /></div>}
        {p.dato && <div className="pastel sol sabias"><h2>¿Sabías que…?</h2><p>{p.dato}</p><img {...ligera(retrato('benny'))} alt="" loading="lazy" /></div>}
        {p.actividad && <div className="pastel menta"><h2>Para hacer en familia</h2><p>{p.actividad}</p><img {...ligera(retrato('keter'))} alt="" loading="lazy" /></div>}
      </div>
      {p.preguntas.length > 0 && <section id="reto" ref={reto} className="pastel lila reto-parasha" aria-label={`Reto de ${p.nombre}`}><Reto preguntas={p.preguntas} alTerminar={() => ganarEstampa(p.n)} /><img {...ligera(retrato('avraham'))} alt="" loading="lazy" /></section>}
      <section className="premio" aria-label={`Estampa y dibujo de ${p.nombre}`}>
        <div className="pastel menta"><img className="estampa" data-falta={!ganada || undefined} data-nueva={(ganada && !antes.current) || undefined} src={estampa(d.id)} alt="" loading="lazy" width="440" height="378" />
          <div aria-live="polite"><h2>{ganada ? '¡Esta estampa es tuya!' : 'Gana esta estampa'}</h2><p>{ganada ? 'Ya está pegada en tu álbum.' : 'Lee la historia, contesta el reto o mira un video hasta el final.'}</p>
            <div className="acciones">{!ganada && <button className="boton" onClick={() => ganarEstampa(p.n)}><Check size={20} />Ya la leí</button>}<Link className="boton" to="/mi-album" viewTransition>Ver mi álbum</Link></div></div></div>
        <div className="pastel durazno"><img className="hojita" src={mini(d.id)} alt="" loading="lazy" width="420" height="544" />
          <div><h2>Colorea {p.nombre}</h2><p>{d.escena}</p><div className="acciones"><Link className="boton" to={`/aprender/pintar/${d.id}`} viewTransition><Paintbrush size={20} />Colorear aquí</Link><a className="boton" href={pdfSemana([p.n])} target="_blank" rel="noreferrer" aria-label={`Imprimir las ${cuantasHojas([p.n])} hojas de ${p.nombre}`}><Printer size={20} />Imprimir</a></div></div></div>
      </section>
      <nav className="vecinas" aria-label="Otras parashot">
        {ant ? <Link className="boton" to={`/aprender/parasha/${ant.n}`}><ArrowLeft size={20} />{ant.nombre}</Link> : <span />}
        {sig && <Link className="boton" to={`/aprender/parasha/${sig.n}`}>{sig.nombre}<ArrowRight size={20} /></Link>}
      </nav>
    </div>
  );
}
