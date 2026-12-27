import { useState } from 'react';
import { Play, Volume2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fechaHebrea } from '../lib/calendario';
import { ALEF_BET } from '../data/alefbet';
import { BERAJOT, fotoComida } from '../data/berajot';
import { LIBROS, fechaLarga, parashot, proximasFiestas, publicados, retrato, semana, videos, arte, poster } from '../lib/datos';
import { dibujoDeParasha, estampa, mini } from '../lib/colorear';
import { usarVoz } from '../lib/voz';
import { ligera } from '../lib/ligera';
import { usarAmbiente } from '../ui/Portada';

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
        <Link className="puerta pastel menta" to="/aprender/berajot" viewTransition><img {...ligera(retrato('aharon'))} alt="" /><h2>Berajot</h2><p>Qué decir antes de comer</p></Link>
        <div className="tres">
        <Link className="puerta pastel sol" to="/aprender/calendario" viewTransition><span className="he" lang="he" aria-hidden>{hoy.letras}</span><h2>Calendario</h2><p>Hoy es {hoy.texto}</p></Link>
        <Link className="puerta pastel rosa" to="/aprender/fiestas" viewTransition><img {...ligera(retrato('keter'))} alt="" /><h2>Fiestas</h2><p>{prox ? `Sigue ${prox.nombre}, ${prox.dias === 0 ? 'empieza hoy' : `faltan ${prox.dias} días`}` : 'Todo el año judío'}</p></Link>
        <Link className="puerta pastel lila" to="/aprender/la-tora" viewTransition><img {...ligera(retrato('yosef'))} alt="" /><h2>¿Qué es la Torá?</h2><p>Sus cinco libros y las mitzvot</p></Link>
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
      <div className="cabeza con-amigo"><div><h1>¿Qué vas a comer?</h1><p>Elige la comida y aparece su berajá.</p></div><img fetchPriority="high" src={arte('aharon-sirve')} alt="Aharón, el chef, trae una charola con pan, fruta y galletas" width="900" height="1848" /></div>
      <div className="beraja">
        <div style={{ display: 'grid', gap: 22 }}>
          {BERAJOT.map((x, k) => (
            <section key={x.id} aria-label={x.para}><h2 style={{ fontSize: '1.125rem', marginBottom: 10 }}>{x.para}</h2>
              <div className="despensa">{x.comidas.map((c) => <button key={c} className="bocado" aria-pressed={c === comida} onClick={() => { setI(k); setComida(c); if (innerWidth < 900) document.getElementById('beraja')?.scrollIntoView({ block: 'center' }); }}><img {...ligera(fotoComida(c), 110)} fetchPriority="low" decoding="async" alt="" loading="lazy" width="320" height="320" /><span>{c}</span></button>)}</div></section>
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
