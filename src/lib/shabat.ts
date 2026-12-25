import { useEffect, useState } from 'react';
import { type Fase, fase } from './fase';

export type { Fase };
/** Para enseñarlo cualquier día: /?shabat=vispera, /?shabat=shabat o /?shabat=salida. Dura hasta volver a cargar la página. */
const muestra = typeof location === 'undefined' ? null : ({ vispera: 'vispera', shabat: 'shabat', salida: 'salida' } as Record<string, Fase>)[new URLSearchParams(location.search).get('shabat') ?? ''] ?? null;
export function usarShabat(): Fase | null {
  const [f, setF] = useState(() => muestra ?? fase());
  useEffect(() => {
    if (muestra) return;
    const ver = () => setF(fase()); const t = setInterval(ver, 30_000); document.addEventListener('visibilitychange', ver);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', ver); };
  }, []);
  return f;
}
