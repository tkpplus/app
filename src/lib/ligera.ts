import json from '../data/ligeras.json';

const anchos = json as unknown as Record<string, [number, number]>;

/** `src` y `srcSet` de una imagen que tiene versión ligera (scripts/ligeras.mjs). En celular siempre toca la ligera, aunque la pantalla sea
    de tres puntos por pixel; en computadora, la original solo si hace falta. `pc` es el ancho con que se ve ahí. El tamaño lo pone el CSS. */
export function ligera(src: string, pc = 300) {
  const a = anchos[src];
  if (!a) return { src };
  return { src, srcSet: `${src.replace('.webp', '.m.webp')} ${a[1]}w, ${src} ${a[0]}w`, sizes: `(max-width: 700px) ${Math.floor(a[1] / 3)}px, ${pc}px` };
}
/** Una foto de video grande: en celular basta la de tarjeta. */
export const ancha = (src: string) => (src.endsWith('-e.webp') ? { src, srcSet: `${src.replace('.webp', '.m.webp')} 640w, ${src} 1280w`, sizes: '(max-width: 700px) 210px, 100vw' } : src.endsWith('-g.webp') ? { src, srcSet: `${src.replace('-g.webp', '.webp')} 640w, ${src} 1280w`, sizes: '(max-width: 700px) 210px, 100vw' } : { src });
