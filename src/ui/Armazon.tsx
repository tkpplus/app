import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bookmark, Gamepad2, House, Search, Tv } from 'lucide-react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { amigo, serie } from '../lib/datos';
import { esPeques, usePerfil } from '../lib/perfil';
import { MasInfo } from './MasInfo';
import { Pie } from './Pie';
import { usarShabat } from '../lib/shabat';
import { Velas } from './Velas';
import { VistaPrevia } from './VistaPrevia';
import { Avatar } from './Tarjetas';

const MUNDOS = [
  { a: '/', t: 'Inicio', I: House }, { a: '/ver', t: 'Ver', I: Tv },
  { a: '/jugar', t: 'Jugar', I: Gamepad2 }, { a: '/aprender', t: 'Aprender', I: BookOpen },
];

/** El título de la pestaña. Parashot, juegos y videos ponen el suyo. */
const TITULOS: Record<string, string> = {
  '/ver': 'Ver', '/cortos': 'Cortos', '/amigos': 'Los amigos', '/jugar': 'Jugar', '/aprender': 'Aprender', '/aprender/alef-bet': 'Alef-bet', '/aprender/berajot': 'Berajot',
  '/aprender/fiestas': 'Fiestas', '/aprender/calendario': 'Calendario', '/aprender/la-tora': '¿Qué es la Torá?', '/aprender/imprimibles': 'Para imprimir', '/aprender/shabat': 'La hoja de Shabat', '/mi-album': 'Mi álbum', '/tienda': 'Tienda', '/mi-lista': 'Mi lista', '/buscar': 'Buscar', '/nosotros': 'Nosotros',
  '/contacto': 'Contacto', '/privacidad': 'Privacidad', '/terminos': 'Términos',
};
const tituloDe = (ruta: string) => {
  const [, grupo, id] = ruta.split('/');
  return grupo === 'serie' ? serie(id)?.titulo : grupo === 'amigos' && id ? amigo(id)?.nombre : TITULOS[ruta];
};

export function Armazon() {
  const { pathname } = useLocation();
  const perfil = usePerfil();
  const shabat = usarShabat();
  const [solida, setSolida] = useState(false);
  const main = useRef<HTMLElement>(null);
  const anterior = useRef(pathname);

  useEffect(() => {
    const f = () => setSolida(window.scrollY > 24);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    const h = document.documentElement;
    if (shabat) h.dataset.shabat = shabat; else delete h.dataset.shabat;
    return () => { delete h.dataset.shabat; };
  }, [shabat]);
  useEffect(() => {
    const t = tituloDe(pathname);
    if (t || pathname === '/') document.title = t ? `${t} | TKP+` : 'TKP+ | Torah Kids Puppets';
  }, [pathname]);
  useEffect(() => {
    if (anterior.current === pathname) return;
    anterior.current = pathname;
    // Al cambiar de pantalla el foco pasa al contenido, salvo que la pantalla ya lo haya puesto en un campo.
    if (!main.current?.contains(document.activeElement)) main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className={`app ${esPeques(perfil) ? 'peques' : ''}`}>
      <a className="saltar" href="#contenido">Ir al contenido</a>
      <header className={`barra ${solida ? 'solida' : ''}`}>
        <Link to="/" className="marca" viewTransition aria-label="TKP+, ir al inicio"><img src="/media/tkpplus.svg" width="416" height="135" alt="" />{(shabat === 'vispera' || shabat === 'shabat') && <Velas />}</Link>
        <nav aria-label="Principal">{MUNDOS.map(({ a, t }) => <NavLink key={a} to={a} end={a === '/'} viewTransition>{t}</NavLink>)}<NavLink to="/nosotros" viewTransition>Nosotros</NavLink></nav>
        <div className="fin">
          <Link to="/buscar" className="icono" aria-label="Buscar" viewTransition><Search size={22} /></Link>
          <Link to="/mi-lista" className="icono" aria-label="Mi lista" viewTransition><Bookmark size={22} /></Link>
          <Link to="/quien" viewTransition aria-label={`Perfil: ${perfil.nombre}. Cambiar`} style={{ borderRadius: 99 }}><Avatar id={perfil.amigo} /></Link>
        </div>
      </header>
      <main id="contenido" ref={main} tabIndex={-1}><Outlet /></main>
      {pathname !== '/cortos' && <Pie />}
      <nav className="pestanas" aria-label="Secciones">
        {[...MUNDOS, { a: '/mi-lista', t: 'Mi lista', I: Bookmark }].map(({ a, t, I }) => <NavLink key={a} to={a} end={a === '/'} viewTransition><I size={23} />{t}</NavLink>)}
      </nav>
      <MasInfo />
      <VistaPrevia />
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </div>
  );
}
