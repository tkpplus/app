import { dibujos, hoja } from './colorear';
import { type Video, amigos, arte, ayudantes, imagenSerie, imagenVideo, juegos, parashot, publicados, retrato, series, video, videos, videosDeParasha } from './datos';

/** Lo que se ve al compartir un enlace por WhatsApp o redes. `entera` es para fotos que no se deben recortar. */
export interface Vista { ruta: string; titulo: string; texto: string; foto: string; entera?: boolean }

// Las fotos de los cortos son verticales: van enteras.
const deVideo = (v: Video) => (v.corto ? { foto: imagenVideo(v, 'vertical'), entera: true } : { foto: imagenVideo(v, 'grande') });
const MINUTO = { foto: imagenVideo(video('SDqAXlAfFj4')!, 'vertical'), entera: true };
const deParasha = (n: number) => { const v = videosDeParasha(n).filter((x) => !x.proximo).find((x) => !x.corto); return v ? deVideo(v) : { foto: hoja(dibujos[n - 1].id), entera: true }; };

const SECCIONES: Vista[] = [
  { ruta: '/ver', titulo: 'Ver', texto: 'Todos los episodios, cuentos y series de Torah Kids Puppets.', foto: arte('elenco-plaza', true) },
  { ruta: '/cortos', titulo: 'Cortos', texto: 'La parashá en un minuto, con los títeres de Torah Kids Puppets.', ...MINUTO },
  { ruta: '/jugar', titulo: 'Jugar', texto: 'Juegos para aprender con los amigos de Torah Kids Puppets.', foto: arte('juego-januca-c') },
  { ruta: '/aprender', titulo: 'Aprender', texto: 'Parashot, alef-bet, berajot, fiestas y dibujos para imprimir.', foto: arte('ezra-keter', true) },
  { ruta: '/aprender/alef-bet', titulo: 'Alef-bet', texto: 'Las 22 letras, su sonido y una palabra.', foto: arte('estudio', true) },
  { ruta: '/aprender/berajot', titulo: 'Berajot', texto: '¿Qué vas a comer? Elige la comida y aparece su berajá.', foto: arte('aharon-sirve'), entera: true },
  { ruta: '/aprender/fiestas', titulo: 'Fiestas', texto: 'Cuándo empieza cada fiesta y qué celebramos.', foto: arte('aharon-arush', true) },
  { ruta: '/aprender/calendario', titulo: 'Calendario judío', texto: 'Toca un día para ver su fecha hebrea y qué se celebra.', foto: arte('benny-avraham', true) },
  { ruta: '/aprender/la-tora', titulo: '¿Qué es la Torá?', texto: 'Los cinco libros, explicados para niños.', foto: arte('elenco-plaza', true) },
  { ruta: '/aprender/imprimibles', titulo: 'Para imprimir y colorear', texto: 'Dibujos y juegos de cada parashá y cada fiesta, gratis en PDF.', foto: hoja('shemot'), entera: true },
  { ruta: '/aprender/shabat', titulo: 'La hoja de Shabat', texto: 'El resumen y las preguntas de la parashá para la mesa.', foto: imagenSerie('shabat', true) },
  { ruta: '/tienda', titulo: 'Tienda', texto: 'Los libros de Torah Kids Puppets vienen en camino.', foto: arte('keter-libros'), entera: true },
  { ruta: '/nosotros', titulo: 'Nosotros', texto: 'Un espacio donde las historias acercan, conectan y dejan huella.', foto: arte('elenco-atardecer', true) },
  { ruta: '/amigos', titulo: 'Los amigos', texto: 'Siete puppets que cuentan la Torá, cada quien a su manera.', foto: arte('elenco-atardecer', true) },
  { ruta: '/contacto', titulo: 'Contacto', texto: 'Escríbenos por nuestras redes.', foto: arte('elenco-plaza', true) },
  { ruta: '/privacidad', titulo: 'Privacidad', texto: 'TKP+ es para niños y sus familias. No pedimos cuenta, correo ni contraseña.', foto: arte('elenco-plaza', true) },
  { ruta: '/terminos', titulo: 'Términos de uso', texto: 'Las condiciones para usar TKP+.', foto: arte('elenco-plaza', true) },
];

/** Todas las páginas con vista propia. Las que no están aquí usan la general de index.html. */
export const vistas: Vista[] = [
  ...SECCIONES,
  ...parashot.map((p) => ({ ruta: `/aprender/parasha/${p.n}`, titulo: `Parashat ${p.nombre}`, texto: p.resumen, ...deParasha(p.n) })),
  ...dibujos.map((d) => ({ ruta: `/aprender/pintar/${d.id}`, titulo: `${d.nombre} para colorear y jugar`, texto: d.escena, foto: hoja(d.id), entera: true })),
  ...series.map((s) => ({ ruta: `/serie/${s.id}`, titulo: s.titulo, texto: s.desc, ...(s.id === 'parasha-en-un-minuto' ? MINUTO : { foto: imagenSerie(s.id, true) }) })),
  ...juegos.map((j) => ({ ruta: `/jugar/${j.id}`, titulo: j.titulo, texto: j.desc, foto: j.tarjeta ? arte(j.tarjeta) : arte(j.imagen, true) })),
  ...[...amigos, ...ayudantes].map((a) => ({ ruta: `/amigos/${a.id}`, titulo: a.nombre, texto: a.bio, foto: retrato(a.id), entera: true })),
  ...publicados(videos).map((v) => ({ ruta: `/${v.corto ? 'cortos' : 'reproducir'}/${v.id}`, titulo: v.titulo, texto: v.desc, ...deVideo(v) })),
];

const limpio = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** index.html con el título, el texto y la foto de esa página. */
export function conVista(html: string, v: Vista, sitio: string, foto: string) {
  const t = limpio(`${v.titulo} | TKP+`), d = limpio(v.texto), u = sitio + v.ruta;
  const cambios: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${t}</title>\n    <link rel="canonical" href="${u}" />`],
    [/(<meta name="description" content=")[^"]*/, d], [/(<meta property="og:title" content=")[^"]*/, t], [/(<meta property="og:description" content=")[^"]*/, d],
    [/(<meta property="og:url" content=")[^"]*/, u], [/(<meta property="og:image" content=")[^"]*/, sitio + foto],
  ];
  return cambios.reduce((h, [r, x]) => { if (!r.test(h)) throw new Error(`index.html ya no trae ${r}`); return h.replace(r, (_, antes) => (typeof antes === 'string' ? antes + x : x)); }, html)
    .replace(/(<meta property="og:image" [^>]*>)/, '$1\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />');
}

/** La página (src/paginas) que atiende cada dirección. Si falta una, solo se pierde la ventaja de pedirla antes. */
const PAGINAS: [RegExp, string][] = [
  [/^\/(ver|serie\/.+)$/, 'Ver'], [/^\/(amigos(\/.+)?|quien|mi-lista|buscar)$/, 'Otros'], [/^\/cortos/, 'Cortos'], [/^\/jugar/, 'Jugar'], [/^\/reproducir\//, 'Reproducir'],
  [/^\/aprender\/parasha\//, 'Lectura'], [/^\/aprender\/calendario$/, 'Calendario'], [/^\/aprender\/la-tora$/, 'LaTora'], [/^\/aprender\/shabat$/, 'HojaShabat'],
  [/^\/(aprender\/(imprimibles|pintar\/.+)|mi-album)$/, 'Taller'], [/^\/aprender/, 'Aprender'], [/^\/(nosotros|contacto|privacidad|terminos|tienda)$/, 'Casa'],
];
export const paginaDe = (ruta: string) => PAGINAS.find(([r]) => r.test(ruta))?.[1];

/** La foto grande que abre una página, si siempre es la misma. */
export const primeraFoto = (ruta: string) => (ruta === '/aprender/berajot' ? arte('aharon-sirve') : undefined);

type Mapa = Record<string, { file: string; imports?: string[] }>;
/** Pide desde el HTML el código de la página, en lugar de esperar a que arranque la plataforma para descubrirlo. */
export function conCodigo(html: string, mapa: Mapa, pagina?: string, foto?: string) {
  const van = new Set<string>();
  const sumar = (k: string) => { const f = mapa[k]?.file; if (!f || van.has(f)) return; van.add(f); mapa[k].imports?.forEach(sumar); };
  if (pagina) sumar(`src/paginas/${pagina}.tsx`);
  const l = [...van].filter((f) => !html.includes(f)).map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`);
  if (foto) l.unshift(`<link rel="preload" as="image" fetchpriority="high" href="${foto}">`);
  return html.replace('</head>', `${l.join('')}</head>`);
}
