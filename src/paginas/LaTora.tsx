import { Link } from 'react-router-dom';
import { LIBROS, parashot, retrato } from '../lib/datos';
import { ligera } from '../lib/ligera';

const MITZVOT = [
  { t: 'Edut', s: 'Testimonios', p: 'Nos recuerdan algo que pasó. En Shabat recordamos que Hashem creó el mundo en seis días.' },
  { t: 'Mishpatim', s: 'Leyes para convivir', p: 'Cuidan a las personas y nos ayudan a vivir juntos, como no robar.' },
  { t: 'Jukim', s: 'Decretos', p: 'Los cumplimos porque Hashem los pidió, aunque no entendamos del todo su razón.' },
];

export function LaTora() {
  return (
    <div className="pagina">
      <div className="tora-cabeza">
        <div className="cabeza"><h1>¿Qué es la Torá?</h1>
          <p>Torá significa instrucción. Es el mensaje de Hashem para nosotros, escrito por Moshé palabra por palabra y letra por letra.</p></div>
        <img {...ligera(retrato('yosef'))} alt="Yosef" />
      </div>
      <h2 className="titulo">Los cinco libros</h2>
      <ol className="rollos">
        {LIBROS.map((l) => {
          const ps = parashot.filter((p) => p.libro === l.id);
          return (
            <li key={l.id}><Link className="pergamino" to={`/aprender/parasha/${ps[0].n}`} viewTransition>
              <span className="he" lang="he">{l.hebreo}</span>
              <span><h3>{l.nombre}</h3><b>«{l.significa}»</b><p>{l.texto}</p><small>{ps.length} parashot</small></span>
            </Link></li>
          );
        })}
      </ol>
      <h2 className="titulo">Tres clases de mitzvot</h2>
      <dl className="mitzvot">{MITZVOT.map((m) => <div key={m.t}><dt>{m.t}<span>{m.s}</span></dt><dd>{m.p}</dd></div>)}</dl>
    </div>
  );
}
