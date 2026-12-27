/** Los dibujos coloreados se guardan aparte del perfil, con su id en la clave: `tkp.plus.pintura4.PERFIL.DIBUJO`. */
type Caja = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;
const PREFIJO = 'tkp.plus.pintura4.', ANTES = 'tkp.plus.pintura3.';
const claves = (c: Caja, prefijo: string) => Array.from({ length: c.length }, (_, i) => c.key(i) ?? '').filter((k) => k.startsWith(prefijo));

export const clavePintura = (perfil: string, dibujo: string, hoja: number) => `${PREFIJO}${perfil}.${dibujo}${hoja > 1 ? `-${hoja}` : ''}`;

/** Antes todos los perfiles compartían los dibujos. Cada uno se queda con su copia, para que nadie pierda lo suyo. */
export function mudarPinturas(c: Caja, perfiles: string[]) {
  if (!perfiles.length) return;
  for (const k of claves(c, ANTES)) {
    const l = c.getItem(k); if (l === null) continue;
    for (const p of perfiles) { const n = `${PREFIJO}${p}.${k.slice(ANTES.length)}`; if (c.getItem(n) === null) c.setItem(n, l); }
    c.removeItem(k); // si no hubo espacio, setItem ya lanzó un error y el original sigue aquí
  }
}
export const borrarPinturas = (c: Caja, perfil: string) => claves(c, `${PREFIJO}${perfil}.`).forEach((k) => c.removeItem(k));
