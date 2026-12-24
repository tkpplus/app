import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** Abre «Más información» de un video sobre la pantalla actual. Vive en la dirección (?info=ID): se comparte y «atrás» la cierra. */
export function usarInfo() {
  const nav = useNavigate();
  return useCallback((id: string) => {
    const q = new URLSearchParams(window.location.search);
    const abierta = q.has('info');
    q.set('info', id);
    // Al saltar de un video a otro dentro de la ventana, «atrás» sigue cerrándola de una vez.
    nav({ search: `?${q}` }, { replace: abierta, preventScrollReset: true, state: abierta ? window.history.state?.usr : { info: true } });
  }, [nav]);
}
