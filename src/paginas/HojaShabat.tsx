import { Fragment } from 'react';
import { Printer } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { cuantasHojas, dibujoDeParasha, hoja, hojasDe, pdfSemana } from '../lib/colorear';
import { fechaLarga, parashot, semana } from '../lib/datos';
import { EN_HEBREO, type Lectura, lecturas } from '../lib/lecturas';
import { usarShabat } from '../lib/shabat';
import { usarAmbiente } from '../ui/Portada';

const DESCANSO = 'Shabat Shalom. En Shabat descansamos de imprimir; los botones vuelven cuando termine.';
export function HojaShabat() {
  usarAmbiente('#6d4034');
  const [q, setQ] = useSearchParams();
  const s = semana(), shabat = usarShabat() === 'shabat';
  // ?parasha=12 (o 22-23) abre las hojas de otra semana.
  const pedidas = (q.get('parasha') ?? '').split('-').map((n) => lecturas[Number(n) - 1]).filter(Boolean);
  const ps = pedidas.length ? pedidas : s?.parashot.map((p) => lecturas[p.n - 1]) ?? [lecturas[0]];
  const suya = !pedidas.length || q.get('parasha') === s?.parashot.map((p) => p.n).join('-');
  const nombres = ps.map((x) => x.nombre).join(' y '), cuantas = cuantasHojas(ps.map((p) => p.n));
  return (
    <div className="pagina infantil hoja-shabat">
      <div className="cabeza"><h1>La hoja de Shabat</h1><p>{suya && s ? `Este Shabat, ${fechaLarga(s.fecha)}, leemos ${nombres}.` : `Las hojas de ${nombres}.`} Son {cuantas} hojas: el resumen con preguntas para la mesa, la escena para colorear, el retrato, la palabra en hebreo, unir y sopas de letras.</p>
        {shabat && <p className="descanso">{DESCANSO}</p>}
        <div className="acciones"><a className="boton oro" href={pdfSemana(ps.map((p) => p.n))} target="_blank" rel="noreferrer"><Printer size={20} />Imprimir las {cuantas} hojas</a>
          <label className="otra">Otra parashá<select value={suya ? '' : ps[0].n} onChange={(e) => setQ(e.target.value ? { parasha: e.target.value } : {}, { replace: true, preventScrollReset: true })}><option value="">La de esta semana</option>{parashot.map((p) => <option key={p.n} value={p.n}>{p.nombre}</option>)}</select></label></div></div>
      {ps.map((p) => { const d = dibujoDeParasha(p.n); return (
        <Fragment key={p.n}>
          <Mesa p={p} />
          {hojasDe(d.id).map((n) => <img key={n} className="impresa dibujo" src={hoja(d.id, n)} alt={{ 1: `Para colorear: ${d.escena}`, 5: `La palabra de ${d.nombre} con su dibujo`, 6: `Otra escena de ${d.nombre} para colorear`, 2: `Retrato con la palabra de ${d.nombre}`, 3: 'Une el dibujo con su palabra', 4: 'Sopas de letras en español, inglés y hebreo' }[n]} width="1224" height="1584" />)}
        </Fragment>); })}
    </div>
  );
}
/** La hoja de la mesa: resumen, preguntas y palabra de la semana. */
function Mesa({ p }: { p: Lectura }) {
  const preguntas = p.preguntas.slice(0, 4);
  return (
    <article className="impresa">
      <header><img src="/media/logo.webp" alt="Torah Kids Puppets" width="640" height="572" /><div><h2>{p.nombre}</h2><p>Para la mesa de Shabat</p></div><span className="he" lang="he" dir="rtl">{p.hebreo}</span></header>
      <section><h3>De qué trata</h3>{p.texto.slice(0, 3).map((t, i) => <p key={i}>{t}</p>)}</section>
      <div className="dos">
        {preguntas.length > 0 && <section><h3>Para preguntar en la mesa</h3><ol>{preguntas.map((x) => <li key={x.p}>{x.p}</li>)}</ol></section>}
        <div>
          {p.palabra && <section><h3>Palabra de la semana</h3><p className="gran"><span className="he" lang="he" dir="rtl">{EN_HEBREO[p.palabra[0]]}</span><b>{p.palabra[0]}</b>, {p.palabra[1].charAt(0).toLowerCase() + p.palabra[1].slice(1)}</p></section>}
          {p.actividad && <section><h3>Para hacer en familia</h3><p>{p.actividad}</p></section>}
        </div>
      </div>
      {p.mensaje && <mark>{p.mensaje}</mark>}
      {preguntas.length > 0 && <footer><b>Respuestas:</b> {preguntas.map((x, i) => `${i + 1}. ${x.o[x.r].replace(/\.$/, '')}`).join('; ')}.</footer>}
    </article>
  );
}
