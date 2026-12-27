import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Paintbrush, Play, Printer, Square, Volume2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fechaHebrea } from '../lib/calendario';
import { ALEF_BET } from '../data/alefbet';
import { BERAJOT, fotoComida } from '../data/berajot';
import { type Parasha, LIBROS, color, fechaLarga, parashot, proximasFiestas, publicados, retrato, semana, videos, videosDeParasha, arte, poster, EN_HEBREO } from '../lib/datos';
import { cuantasHojas, pdfSemana, dibujoDeParasha, estampa, mini } from '../lib/colorear';
import { estampasDe } from '../lib/estampas';
import { esPeques, ganarEstampa, usePerfil } from '../lib/perfil';
import { CineParasha } from '../ui/Parasha';
import { usarAmbiente } from '../ui/Portada';
import { Reto } from '../ui/Reto';
import { NoEncontrado } from './NoEncontrado';

/** Voz del propio dispositivo. Si no hay una voz del idioma, el botón no aparece. */
function usarVoz(idioma: string) {
  const [voz, setVoz] = useState<SpeechSynthesisVoice | null>(null);
  const [hablando, setHablando] = useState(false);
  const turno = useRef(0);
  useEffect(() => {
    const s = window.speechSynthesis; if (!s) return;
    const f = () => { const l = s.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(idioma)); setVoz(l.find((v) => /MX|US|419/i.test(v.lang)) ?? l[0] ?? null); };
    f(); s.addEventListener?.('voiceschanged', f);
    return () => { s.removeEventListener?.('voiceschanged', f); turno.current++; s.cancel(); };
  }, [idioma]);
  const callar = () => { turno.current++; speechSynthesis.cancel(); setHablando(false); };
  const decir = (partes: string[]) => {
    callar(); if (!voz) return;
    const mio = turno.current;
    setHablando(true);
    // Un párrafo a la vez: Chrome corta las lecturas largas.
    const seguir = (i: number) => {
      if (mio !== turno.current) return;
      if (i >= partes.length) { setHablando(false); return; }
      const u = new SpeechSynthesisUtterance(partes[i]); u.voice = voz; u.lang = voz.lang; u.rate = 0.92;
      u.onend = () => seguir(i + 1); u.onerror = () => { if (mio === turno.current) setHablando(false); };
      speechSynthesis.speak(u);
    };
    seguir(0);
  };
  return { hay: !!voz, hablando, decir, callar };
}

/** Los colores pastel de Aprender, en el orden en que se reparten. */
const PASTELES = ['cielo', 'sol', 'menta', 'durazno', 'lila', 'rosa'];
const CALIDO = '#6d4034';

export function Aprender() {
  const s = semana();
  const p = s?.parashot[0] ?? parashot[0];
  const prox = proximasFiestas()[0];
  const hoy = fechaHebrea(new Date());
  return (
    <div className="pagina">
      <div className="cabeza"><h1>Aprender</h1></div>
      <div className="aula infantil">
        <Link className="pergamino rollo" to={`/aprender/parasha/${p.n}`} viewTransition>
          <span className="he" lang="he">{p.hebreo}</span>
          <span><h2>{s ? `${p.nombre}, la parashá de este Shabat` : p.nombre}</h2><p>{p.resumen}</p></span>
        </Link>
        <Link className="puerta pastel cielo" to="/aprender/alef-bet" viewTransition><span className="he" lang="he" aria-hidden>א</span><h2>Alef-bet</h2><p>Las 22 letras, su sonido y una palabra</p></Link>
        <Link className="puerta pastel menta" to="/aprender/berajot" viewTransition><img src={retrato('aharon')} alt="" /><h2>Berajot</h2><p>Qué decir antes de comer</p></Link>
        <div className="tres">
        <Link className="puerta pastel sol" to="/aprender/calendario" viewTransition><span className="he" lang="he" aria-hidden>{hoy.letras}</span><h2>Calendario</h2><p>Hoy es {hoy.texto}</p></Link>
        <Link className="puerta pastel rosa" to="/aprender/fiestas" viewTransition><img src={retrato('keter')} alt="" /><h2>Fiestas</h2><p>{prox ? `Sigue ${prox.nombre}, ${prox.dias === 0 ? 'empieza hoy' : `faltan ${prox.dias} días`}` : 'Todo el año judío'}</p></Link>
        <Link className="puerta pastel lila" to="/aprender/la-tora" viewTransition><img src={retrato('yosef')} alt="" /><h2>¿Qué es la Torá?</h2><p>Sus cinco libros y las mitzvot</p></Link>
        </div>
        <div className="de-papel">
          <Link className="puerta pastel durazno" to="/aprender/imprimibles" viewTransition><img className="hojita" src={mini(dibujoDeParasha(p.n).id)} alt="" /><h2>Para imprimir y colorear</h2><p>Un dibujo por cada parashá y cada fiesta</p></Link>
          <Link className="puerta pastel cielo" to="/mi-album" viewTransition><img className="pegada" src={estampa(dibujoDeParasha(p.n).id)} alt="" /><h2>Mi álbum</h2><p>Gana una estampa por cada parashá</p></Link>
        </div>
      </div>
      <h2 style={{ fontSize: 'var(--t-xl)', marginBottom: 20 }}>Las 54 parashot</h2>
      {LIBROS.map((l) => (
        <section className="libro" key={l.id}><h3>{l.nombre}</h3>
          <div className="fichas">{parashot.filter((x) => x.libro === l.id).map((x) => <Link key={x.n} className="ficha" to={`/aprender/parasha/${x.n}`} viewTransition aria-current={x.n === p.n ? 'true' : undefined}>{x.nombre}</Link>)}</div></section>
      ))}
    </div>
  );
}

export function Lectura() {
  const p = parashot[Number(useParams().n) - 1];
  return p ? <Hoja key={p.n} p={p} /> : <NoEncontrado que="Esa parashá" />;
}
function Hoja({ p }: { p: Parasha }) {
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
          <img src={retrato('yosef')} alt="" loading="lazy" /></div>}
        {p.dato && <div className="pastel sol sabias"><h2>¿Sabías que…?</h2><p>{p.dato}</p><img src={retrato('benny')} alt="" loading="lazy" /></div>}
        {p.actividad && <div className="pastel menta"><h2>Para hacer en familia</h2><p>{p.actividad}</p><img src={retrato('keter')} alt="" loading="lazy" /></div>}
      </div>
      {p.preguntas.length > 0 && <section id="reto" ref={reto} className="pastel lila reto-parasha" aria-label={`Reto de ${p.nombre}`}><Reto preguntas={p.preguntas} alTerminar={() => ganarEstampa(p.n)} /><img src={retrato('avraham')} alt="" loading="lazy" /></section>}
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

export function AlefBet() {
  const [i, setI] = useState(0);
  const voz = usarVoz('he');
  usarAmbiente(CALIDO);
  const [l, nombre, sonido, palabra, sig] = ALEF_BET[i];
  return (
    <div className="pagina infantil">
      <div className="cabeza"><h1>Alef-bet</h1><p>Toca una letra. Se lee de derecha a izquierda.</p></div>
      <div className="alef">
        <div className={`pastel cartel ${PASTELES[i % 6]}`} aria-live="polite">
          <span className="he letra" lang="he" key={l}>{l}</span>
          <h2>{nombre}</h2><p>{sonido}</p>
          <span className="he palabra" lang="he">{palabra}</span><p>{sig}</p>
          {voz.hay && <button className="boton papel" onClick={() => voz.decir([palabra])}><Volume2 size={20} />Escuchar</button>}
        </div>
        <div className="teclas" role="group" aria-label="Letras">{ALEF_BET.map(([x, n], k) => <button key={x} className={`he ${PASTELES[k % 6]}`} lang="he" aria-label={n} aria-pressed={k === i} onClick={() => setI(k)}>{x}</button>)}</div>
      </div>
    </div>
  );
}

export function Berajot() {
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [comida, setComida] = useState(BERAJOT[0].comidas[0]);
  const b = BERAJOT[i];
  return (
    <div className="pagina">
      <div className="cabeza con-amigo"><div><h1>¿Qué vas a comer?</h1><p>Elige la comida y aparece su berajá.</p></div><img src={arte('aharon-sirve')} alt="Aharón, el chef, trae una charola con pan, fruta y galletas" width="900" height="1848" /></div>
      <div className="beraja">
        <div style={{ display: 'grid', gap: 22 }}>
          {BERAJOT.map((x, k) => (
            <section key={x.id} aria-label={x.para}><h2 style={{ fontSize: '1.125rem', marginBottom: 10 }}>{x.para}</h2>
              <div className="despensa">{x.comidas.map((c) => <button key={c} className="bocado" aria-pressed={c === comida} onClick={() => { setI(k); setComida(c); if (innerWidth < 900) document.getElementById('beraja')?.scrollIntoView({ block: 'center' }); }}><img src={fotoComida(c)} alt="" loading="lazy" width="320" height="320" /><span>{c}</span></button>)}</div></section>
          ))}
        </div>
        <article id="beraja" className="pergamino hoja" aria-live="polite" style={{ position: 'sticky', top: 96 }}>
          <img key={comida} className="servida" src={fotoComida(comida)} alt={comida} width="320" height="320" />
          <h2>{b.nombre}</h2><p className="he" lang="he">{b.hebreo}</p><p style={{ fontSize: '1.1875rem', fontWeight: 600 }}>{b.fonetica}</p><p>{b.significado}</p>
          <button className="boton papel" style={{ justifySelf: 'start' }} onClick={() => nav('/jugar/que-beraja-digo?jugar=1')}>Practicar jugando</button>
        </article>
      </div>
    </div>
  );
}

export function Fiestas() {
  const l = proximasFiestas();
  return (
    <div className="pagina">
      <div className="cabeza"><h1>Fiestas</h1><p>La fecha es la tarde en que empieza cada una, al ponerse el sol.</p></div>
      <ul className="agenda">
        {l.map((f) => {
          const vs = publicados(videos).filter((v) => v.fiesta === f.id && !v.corto);
          const v = vs[0] ?? publicados(videos).find((x) => x.fiesta === f.id);
          return (
            <li key={f.id}><img className="cartel" src={f.id === 'simjat-tora' ? arte('benny-avraham') : poster(f.id)} alt="" loading="lazy" width="150" height="200" /><time dateTime={f.vispera}>{fechaLarga(f.vispera)}<small>{f.dias === 0 ? 'Empieza hoy' : f.dias === 1 ? 'Empieza mañana' : `Faltan ${f.dias} días`}</small></time>
              <div><h2>{f.nombre}</h2><p>{f.texto}</p></div>
              {v ? <Link className="boton" to={`/reproducir/${v.id}`} viewTransition aria-label={`Ver un video de ${f.nombre}`}><Play size={18} fill="currentColor" />Ver</Link> : <span />}</li>
          );
        })}
      </ul>
    </div>
  );
}
