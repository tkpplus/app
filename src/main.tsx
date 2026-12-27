import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { Navigate, RouterProvider, createBrowserRouter, useParams } from 'react-router-dom';
import '@fontsource-variable/frank-ruhl-libre';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/fredoka/wght.css';
import './estilos/app.css';
import './estilos/mundos.css';
import './estilos/taller.css';
import './estilos/shabat.css';
import { LIBROS, serie } from './lib/datos';
import { activarFlechas } from './lib/foco';
import { Entrada } from './ui/Entrada';
import { Armazon } from './ui/Armazon';
import { Inicio } from './paginas/Inicio';
import { NoEncontrado, Tropiezo } from './paginas/NoEncontrado';

const deVer = () => import('./paginas/Ver');
const deJugar = () => import('./paginas/Jugar');
const deAprender = () => import('./paginas/Aprender');
const deCasa = () => import('./paginas/Casa');
const deTaller = () => import('./paginas/Taller');
const deOtros = () => import('./paginas/Otros');
const perezoso = <M, K extends keyof M>(f: () => Promise<M>, k: K) => {
  const C = lazy(async () => ({ default: (await f())[k] as React.ComponentType }));
  return <Suspense fallback={<div className="pagina" aria-busy="true" />}><C /></Suspense>;
};

/** Enlaces de los tres sitios anteriores que llevan un id. */
function Mudanza({ a }: { a: string }) {
  const { id = '' } = useParams();
  return <Navigate to={a + encodeURIComponent(id)} replace />;
}

/** Las series que ya tienen página van a la suya; las de fiestas que aún no, a su tema en Ver. */
function SerieMudada() {
  const { id = '' } = useParams();
  return <Navigate to={serie(id) ? `/serie/${id}` : LIBROS.some((l) => l.id === id) ? '/aprender' : '/ver?tema=fiestas'} replace />;
}

const rutas = createBrowserRouter([{ errorElement: <Tropiezo />, children: [
  { path: '/quien', element: perezoso(deOtros, 'Quien') },
  { path: '/reproducir/:id', element: perezoso(() => import('./paginas/Reproducir'), 'Reproducir') },
  {
    element: <Armazon />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/ver', element: perezoso(deVer, 'Ver') },
      { path: '/serie/:id', element: perezoso(deVer, 'FichaSerie') },
      { path: '/amigos', element: perezoso(deOtros, 'Amigos') },
      { path: '/amigos/:id', element: perezoso(deOtros, 'FichaAmigo') },
      { path: '/cortos', element: perezoso(() => import('./paginas/Cortos'), 'Cortos') },
      { path: '/cortos/:id', element: perezoso(() => import('./paginas/Cortos'), 'Cortos') },
      { path: '/jugar', element: perezoso(deJugar, 'Jugar') },
      { path: '/jugar/:id', element: perezoso(deJugar, 'FichaJuego') },
      { path: '/aprender', element: perezoso(deAprender, 'Aprender') },
      { path: '/aprender/parasha/:n', element: perezoso(() => import('./paginas/Lectura'), 'Lectura') },
      { path: '/aprender/alef-bet', element: perezoso(deAprender, 'AlefBet') },
      { path: '/aprender/berajot', element: perezoso(deAprender, 'Berajot') },
      { path: '/aprender/fiestas', element: perezoso(deAprender, 'Fiestas') },
      { path: '/aprender/calendario', element: perezoso(() => import('./paginas/Calendario'), 'Calendario') },
      { path: '/aprender/la-tora', element: perezoso(() => import('./paginas/LaTora'), 'LaTora') },
      { path: '/aprender/imprimibles', element: perezoso(deTaller, 'Imprimibles') },
      { path: '/aprender/pintar/:id', element: perezoso(deTaller, 'Pintar') },
      { path: '/aprender/shabat', element: perezoso(() => import('./paginas/HojaShabat'), 'HojaShabat') },
      { path: '/mi-album', element: perezoso(deTaller, 'Album') },
      { path: '/tienda', element: perezoso(deCasa, 'Tienda') },
      { path: '/mi-lista', element: perezoso(deOtros, 'MiLista') },
      { path: '/buscar', element: perezoso(deOtros, 'Buscar') },
      { path: '/nosotros', element: perezoso(deCasa, 'Nosotros') },
      { path: '/contacto', element: perezoso(deCasa, 'Contacto') },
      { path: '/privacidad', element: perezoso(deCasa, 'Privacidad') },
      { path: '/terminos', element: perezoso(deCasa, 'Terminos') },
      // Enlaces de las versiones anteriores
      { path: '/catalog', element: <Navigate to="/ver" replace /> },
      { path: '/explore', element: <Navigate to="/ver" replace /> },
      { path: '/about', element: <Navigate to="/nosotros" replace /> },
      { path: '/privacy', element: <Navigate to="/privacidad" replace /> },
      { path: '/terms', element: <Navigate to="/terminos" replace /> },
      { path: '/contact', element: <Navigate to="/contacto" replace /> },
      { path: '/shorts', element: <Navigate to="/cortos" replace /> },
      { path: '/series', element: <Navigate to="/ver" replace /> },
      { path: '/series/:id', element: <SerieMudada /> },
      { path: '/watch/:id', element: <Mudanza a="/reproducir/" /> },
      { path: '/play/:id', element: <Navigate to="/jugar" replace /> },
      { path: '/parashot/:id', element: <Mudanza a="/aprender/parasha/" /> },
      { path: '/category/festividades', element: <Navigate to="/ver?tema=fiestas" replace /> },
      { path: '/category/cuentos', element: <Navigate to="/ver?tema=cuentos" replace /> },
      { path: '/category/parashot', element: <Navigate to="/aprender" replace /> },
      { path: '/category/:id', element: <Navigate to="/ver" replace /> },
      { path: '*', element: <NoEncontrado /> },
    ],
  },
] }]);

// Quien tenía el sitio abierto cuando se publica una versión nueva pide archivos que ya no están: se recarga una vez.
addEventListener('vite:preloadError', (e) => {
  const antes = Number(sessionStorage.getItem('tkp.plus.recarga'));
  if (Date.now() - antes < 30_000) return;
  e.preventDefault(); sessionStorage.setItem('tkp.plus.recarga', String(Date.now())); location.reload();
});

activarFlechas();
createRoot(document.getElementById('raiz')!).render(<StrictMode><RouterProvider router={rutas} /><Entrada /></StrictMode>);
