import { Link } from 'react-router-dom';
import { arte, retrato } from '../lib/datos';
/** Si algo se rompe, una salida amable en lugar de una pantalla en blanco. */
export function Tropiezo() {
  return (
    <main className="pagina"><div className="vacio">
      <img src={retrato('benny')} alt="" width={170} />
      <h1>A Benny se le enredaron los hilos</h1><p>Esta pantalla no cargó bien. Casi siempre se arregla al intentarlo de nuevo.</p>
      <div className="acciones"><button className="boton oro" onClick={() => location.reload()}>Intentar de nuevo</button><a className="boton" href="/">Volver al inicio</a></div>
    </div></main>
  );
}
export function NoEncontrado({ que = 'Esta página' }: { que?: string }) {
  return (
    <div className="pagina"><div className="vacio">
      <img className="suelto" src={arte('benny-mapa')} alt="" width="900" height="1399" />
      <h1>Benny se confundió de camino</h1><p>{que} no existe o cambió de lugar.</p>
      <Link className="boton oro" to="/">Volver al inicio</Link>
    </div></div>
  );
}
