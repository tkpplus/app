import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RANGO, cuadricula, dia, fechaHebrea, marcasDe } from '../lib/calendario';
import { isoLocal } from '../lib/datos';

const SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Shabat'];
const mesLargo = (d: Date) => { const t = d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };

export function Calendario() {
  const ahora = new Date();
  const hoy = dia(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const [elegido, setElegido] = useState(hoy);
  const [mes, setMes] = useState(() => dia(hoy.getFullYear(), hoy.getMonth(), 1));
  const dias = cuadricula(mes.getFullYear(), mes.getMonth());
  const ini = fechaHebrea(mes); const fin = fechaHebrea(dia(mes.getFullYear(), mes.getMonth() + 1, 0));
  const h = fechaHebrea(elegido); const l = marcasDe(elegido);
  const ir = (d: Date) => { setElegido(d); setMes(dia(d.getFullYear(), d.getMonth(), 1)); };
  const mover = (n: number) => setMes(dia(mes.getFullYear(), mes.getMonth() + n, 1));
  const fuera = mes.getFullYear() < RANGO[0] || mes.getFullYear() > RANGO[1];
  return (
    <div className="pagina">
      <div className="cabeza"><h1>Calendario judío</h1><p>Toca un día para ver su fecha hebrea y qué se celebra.</p></div>
      <div className="almanaque">
        <section aria-label="Mes">
          <header>
            <div aria-live="polite"><h2>{mesLargo(mes)}</h2><p>{ini.mes === fin.mes ? ini.mes : `${ini.mes} y ${fin.mes}`} de {fin.anio}</p></div>
            <div className="acciones">
              <button className="icono" aria-label="Mes anterior" onClick={() => mover(-1)}><ChevronLeft size={24} /></button>
              <button className="boton" onClick={() => ir(hoy)}>Hoy</button>
              <button className="icono" aria-label="Mes siguiente" onClick={() => mover(1)}><ChevronRight size={24} /></button>
            </div>
          </header>
          <div className="dias-semana" aria-hidden>{SEMANA.map((s) => <span key={s}>{s.slice(0, 3)}</span>)}</div>
          <div className="dias">
            {dias.map((d) => {
              const f = fechaHebrea(d); const m = marcasDe(d); const iso = isoLocal(d);
              const fiesta = m.find((x) => x.tipo === 'fiesta'); const otra = fiesta ?? m.find((x) => x.tipo === 'parasha') ?? m[0];
              return (
                <button key={iso} data-tipo={otra?.tipo} data-ajeno={d.getMonth() !== mes.getMonth() || undefined} aria-pressed={iso === isoLocal(elegido)} aria-current={iso === isoLocal(hoy) ? 'date' : undefined}
                  aria-label={`${SEMANA[d.getDay()]} ${d.getDate()} de ${d.toLocaleDateString('es-MX', { month: 'long' })}, ${f.dia} de ${f.mes}${m.length ? `. ${m.map((x) => x.nombre).join(', ')}` : ''}`} onClick={() => setElegido(d)}>
                  <b>{d.getDate()}</b><span className="he" lang="he">{f.letras}</span>
                  {otra && <small>{m.filter((x) => x.tipo === otra.tipo).map((x) => x.nombre).join(' y ')}</small>}
                </button>
              );
            })}
          </div>
          {fuera && <p className="aviso">Las fiestas y parashot están cargadas de {RANGO[0]} a {RANGO[1]}. En otros años verás solo la fecha hebrea.</p>}
        </section>
        <aside className="pergamino" aria-live="polite">
          <span className="he" lang="he">{h.hebreo}</span>
          <div><h2>{h.texto}</h2><p>{SEMANA[elegido.getDay()]} {elegido.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}, hasta que se pone el sol.</p></div>
          {l.map((x) => <div key={x.nombre} className="suceso"><h3>{x.tipo === 'parasha' ? `Parashá ${x.nombre}` : x.nombre}</h3>{x.texto && <p>{x.texto}</p>}{x.a && <Link to={x.a} viewTransition>{x.tipo === 'parasha' ? 'Leer la historia' : 'Ver las fiestas'}</Link>}</div>)}
          {!l.length && <p>{elegido.getDay() === 5 ? 'Al ponerse el sol empieza Shabat.' : 'Un día sin fiesta en el calendario.'}</p>}
          <label className="campo">¿Qué día hebreo naciste?
            <input type="date" min="1900-01-01" max="2100-12-31" onChange={(e) => { const [a, m, d] = e.target.value.split('-').map(Number); if (a >= 1900 && a <= 2100) ir(dia(a, m - 1, d)); }} />
            <small>Si naciste de noche, cuenta el día siguiente.</small></label>
        </aside>
      </div>
    </div>
  );
}
