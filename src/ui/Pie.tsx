import { ligera } from '../lib/ligera';
import { Link } from 'react-router-dom';
import { PROYECTO, REDES } from '../lib/contacto';
import { esPeques, usePerfil } from '../lib/perfil';

const ENLACES = [['/ver', 'Ver'], ['/jugar', 'Jugar'], ['/aprender', 'Aprender'], ['/cortos', 'Cortos'], ['/aprender/calendario', 'Calendario'], ['/aprender/imprimibles', 'Para imprimir'], ['/mi-album', 'Mi álbum'], ['/amigos', 'Los amigos'], ['/nosotros', 'Nosotros'], ['/contacto', 'Contacto']];

export function Pie() {
  const peques = esPeques(usePerfil());
  return (
    <footer className="pie">
      <div className="panel">
        <div className="lema">
          <Link to="/" viewTransition aria-label="TKP+, ir al inicio"><img src="/media/tkpplus.svg" width="416" height="135" alt="" loading="lazy" /></Link>
          <p>Educación judía entretenida y accesible para niños y familias en todo el mundo.</p>
        </div>
        <nav aria-label="Pie de página"><ul>{(peques ? ENLACES : [...ENLACES, ['/tienda', 'Tienda']]).map(([a, t]) => <li key={a}><Link to={a} viewTransition>{t}</Link></li>)}</ul></nav>
        <div className="firma">
          <img {...ligera('/media/logo.webp', 120)} alt="Torah Kids Puppets" loading="lazy" width="640" height="572" />
          <p>© {new Date().getFullYear()} Torah Kids Puppets. Todos los derechos reservados.</p>
          <ul>
            {!peques && REDES.map((r) => <li key={r.t}><a href={r.a} target="_blank" rel="noreferrer">{r.t}</a></li>)}
            {!peques && <li><a href={PROYECTO}>El proyecto</a></li>}
            <li><Link to="/privacidad" viewTransition>Privacidad</Link></li><li><Link to="/terminos" viewTransition>Términos</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
