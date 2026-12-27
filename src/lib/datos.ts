import videosJson from '../data/videos.json';
import seriesJson from '../data/series.json';
import parashotJson from '../data/parashot.json';
import triviaJson from '../data/trivia.json';
import calendario from '../data/calendario.json';
import coloresJson from '../data/colores.json';

export interface Video {
  id: string; titulo: string; desc: string; seg: number; serie: string; otras: string[];
  parasha: number | null; fiesta: string | null; corto: boolean; orden: number | null;
  quien: string[]; vistas: number; fecha: string | null; proximo: boolean;
  /** El canal le subió subtítulos en español. Los automáticos de YouTube no cuentan: se equivocan con el hebreo. */
  cc?: boolean;
}
export interface Serie { id: string; titulo: string; grupo: string; desc: string; n: number }
export interface Pregunta { p: string; o: string[]; r: number; e?: string; /** Foto de lo que se pregunta. */ img?: string }
export interface Parasha {
  n: number; nombre: string; hebreo: string; libro: string; resumen: string; texto: string[];
  mensaje: string; actividad: string | null; dato: string | null; preguntas: Pregunta[];
  /** Palabra clave de la parashá y lo que significa. */
  palabra?: [string, string];
  /** La historia entera, para quien quiere leer más. `texto` es la versión media y `resumen` la corta. */
  completo: string[];
}

export const videos = videosJson as Video[];
export const series = seriesJson as Serie[];
export const parashot = parashotJson as Parasha[];
export const trivia = triviaJson as { tema: string; preguntas: Pregunta[] }[];
const colores = coloresJson as Record<string, string>;

export const LIBROS = [
  { id: 'bereshit', nombre: 'Bereshit', hebreo: 'בְּרֵאשִׁית', significa: 'En el principio', texto: 'Cuenta la creación del mundo, la promesa de Hashem y el inicio de una gran nación.' },
  { id: 'shemot', nombre: 'Shemot', hebreo: 'שְׁמוֹת', significa: 'Nombres', texto: 'Israel entra en Egipto como una familia y sale como una nación. Aquí recibimos la Torá.' },
  { id: 'vaikra', nombre: 'Vaikrá', hebreo: 'וַיִּקְרָא', significa: 'Y llamó', texto: 'Habla de la santidad, de las ofrendas, de lo que podemos comer y del perdón en Yom Kipur.' },
  { id: 'bamidbar', nombre: 'Bamidbar', hebreo: 'בְּמִדְבַּר', significa: 'En el desierto', texto: 'La travesía hacia la tierra prometida, el censo de las tribus y la tarea de los leviím.' },
  { id: 'devarim', nombre: 'Devarim', hebreo: 'דְּבָרִים', significa: 'Palabras', texto: 'Moshé repasa la Torá con la nueva generación, que está por entrar a la tierra, y se despide.' },
];

/* ---------- Videos y series ---------- */
const porId = new Map(videos.map((v) => [v.id, v]));
export const video = (id?: string) => (id ? porId.get(id) : undefined);
export const serie = (id?: string) => series.find((s) => s.id === id);

export function videosDe(serieId: string): Video[] {
  const l = videos.filter((v) => v.serie === serieId || v.otras.includes(serieId));
  if (serieId === 'relatos-avraham') return l;
  return l.sort((a, b) => (a.parasha ?? 99) - (b.parasha ?? 99));
}
export const publicados = (l: Video[]) => l.filter((v) => !v.proximo);
const enCortos = videos.filter((v) => v.corto && !v.proximo);
export const masVistos = publicados(videos).sort((a, b) => b.vistas - a.vistas).slice(0, 10);

/** El episodio que sigue: el próximo de la serie o, si se acabó, el libro siguiente. */
export function siguiente(v: Video): Video | undefined {
  const l = publicados(videosDe(v.serie)).filter((x) => x.corto === v.corto);
  const sig = l[l.findIndex((x) => x.id === v.id) + 1];
  if (sig) return sig;
  // Al terminar un libro de la Torá sigue el primer episodio del que viene.
  const libro = LIBROS.findIndex((b) => b.id === v.serie);
  return libro < 0 ? undefined : LIBROS.slice(libro + 1).filter((b) => serie(b.id)).flatMap((b) => publicados(videosDe(b.id)))[0];
}

// Cuatro videos antiguos solo tienen miniatura chica en YouTube.
const SIN_HD = new Set(['--Z6J-rIgrk', '6YoVDp5Jeqs', 've0VT8f00fY', 'bUu2W_fGqo8']);

/** Si hay foto grande y nítida para una portada. */
export const tieneFoto = (v: Video) => !SIN_HD.has(v.id);

/** El episodio de antes dentro de la misma serie. */
export function anterior(v: Video): Video | undefined {
  const l = publicados(videosDe(v.serie)).filter((x) => x.corto === v.corto);
  return l[l.findIndex((x) => x.id === v.id) - 1];
}

export function imagenVideo(v: Video, forma: 'tarjeta' | 'grande' | 'vertical' = 'tarjeta') {
  if (forma === 'vertical' && v.corto) return `/media/video/${v.id}-v.webp`;
  if (forma === 'grande' && !v.corto && !SIN_HD.has(v.id)) return `/media/video/${v.id}-g.webp`;
  return `/media/video/${v.id}.webp`;
}
export const arte = (n: string, grande = false) => `/media/arte/${n}${grande ? '-g' : ''}.webp`;
export const color = (clave: string) => colores[clave] ?? '#1e1b23';

const PORTADAS: Record<string, string> = {
  'relatos-avraham': '-pTIAA1UqLM', bereshit: 'sMd0opDs2Ss', shemot: 'arte:shemot', vaikra: 'NwwUrSSDRvQ', devarim: 'wTbLKrP-bGw',
  especiales: 'ZwxOaHvYZ1Y', 'parasha-en-un-minuto': 'SDqAXlAfFj4', januca: 'rP9CG-5NV1o', pesaj: 'NeQJdLIVj0A',
  'sipurei-pesaj': 'RzqvBDyrt2g', 'cuentos-jag': '0Fx9rKWegsc', shabat: 'ndf9CmDBHWY', 'cuentos-tradicion': 'uQdfLlJ98IQ',
  'cuentos-perasha': 'nvzRK0GQZgk',
};
export function imagenSerie(id: string, grande = false) {
  const p = PORTADAS[id];
  if (p.startsWith('arte:')) return arte(p.slice(5), grande);
  return imagenVideo(video(p)!, grande ? 'grande' : 'tarjeta');
}
/** Pósters verticales de series y fiestas, en /media/poster. Los de esta lista no traen el título dibujado. */
const POSTER_SIN_TITULO = new Set(['relatos-avraham', 'parasha-en-un-minuto', 'shabat', 'cuentos-tradicion']);
export const poster = (id: string) => `/media/poster/${id}.webp`;
export const posterConTitulo = (id: string) => !POSTER_SIN_TITULO.has(id);
/** Episodios cuya foto también sirve de carátula vertical: cara al centro y sin letras cortadas. */
const CARAS: Record<string, string[]> = {
  bereshit: ['-wxWR4UiXXI'], shemot: ['IFzPSegUYO4', 'tWHKCkFBjvE', '1ieTbEKPlRs', 'pNfv65TyKDY'], vaikra: ['EC-Nnceu_ms', 'uhGShtqf3l0', 'MwNi34vieEQ'],
  devarim: ['bfLjZQ7HScs', 'B-AtExlw9SM', 'G1zNMcc9jAA', '7QysHcE-oXc'], especiales: ['hccDm7RF-Ls', 'Yja7jteJ3d4'], 'parasha-en-un-minuto': ['SDqAXlAfFj4', 'SOdBWtfb2hE'],
  'relatos-avraham': ['7QysHcE-oXc', 'dm2MUfgzDqk', 'LZTK1FxEbR4', 'B-AtExlw9SM', 'mBa6cyrD9Pw', 'G1zNMcc9jAA'], januca: ['rP9CG-5NV1o'], pesaj: ['NeQJdLIVj0A'],
};
export const caratulas = (id: string) => [poster(id), ...(CARAS[id] ?? []).map((x) => { const v = video(x)!; return imagenVideo(v, v.corto ? 'vertical' : 'grande'); })];
/** Una carátula al azar de la serie. */
export const caratula = (id: string, azar = Math.random) => { const l = caratulas(id); return l[Math.floor(azar() * l.length)]; };
export const colorSerie = (id: string) => color(PORTADAS[id].replace('arte:', ''));

export function duracion(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
export const minutos = (s: number) => (s < 90 ? '1 min' : `${Math.round(s / 60)} min`);

/* ---------- Calendario ---------- */
export const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const aFecha = (iso: string) => new Date(`${iso}T12:00:00`);
export const fechaLarga = (iso: string) =>
  aFecha(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });

/** Próximo Shabat con lectura semanal (los Shabat que caen en fiesta no tienen parashá propia). */
export function semana(hoy = new Date()) {
  const iso = isoLocal(hoy);
  const s = (calendario.semanas as (string | number)[][]).find((x) => String(x[0]) >= iso);
  if (!s) return null;
  const lista = s.slice(1).map((n) => parashot[Number(n) - 1]);
  const ns = lista.map((p) => p.n);
  const deEstas = publicados(videos).filter((v) => v.parasha && ns.includes(v.parasha));
  return {
    fecha: String(s[0]), parashot: lista,
    episodio: deEstas.find((v) => !v.corto && LIBROS.some((l) => l.id === v.serie)) ?? deEstas.find((v) => !v.corto),
    corto: deEstas.find((v) => v.corto),
  };
}
/** Cortos en orden de feed: empieza por el de esta semana y sigue con las parashot que vienen. */
export const cortos = (() => {
  const n = semana()?.parashot[0].n ?? 1;
  const turno = (v: Video) => (v.parasha ? (v.parasha - n + 54) % 54 : 99);
  return [...enCortos].sort((a, b) => turno(a) - turno(b));
})();
export const videosDeParasha = (n: number) => publicados(videos).filter((v) => v.parasha === n);

export interface Fiesta { id: string; nombre: string; texto: string }
export const FIESTAS: Fiesta[] = [
  { id: 'rosh-hashana', nombre: 'Rosh Hashaná', texto: 'Es el cumpleaños del mundo. Comemos manzana con miel para tener un año dulce y escuchamos el shofar para despertar nuestro corazón.' },
  { id: 'yom-kipur', nombre: 'Yom Kipur', texto: 'Es el día del perdón. Nos vestimos de blanco y prometemos ser mejores amigos y personas el próximo año.' },
  { id: 'sucot', nombre: 'Sucot', texto: 'La fiesta de las cabañas. Salimos de casa para comer bajo las estrellas y recordar que Hashem siempre nos protege con su abrazo.' },
  { id: 'simjat-tora', nombre: 'Simjat Torá', texto: 'Terminamos de leer la Torá y ese mismo día la empezamos otra vez. Lo celebramos bailando con los rollos.' },
  { id: 'januca', nombre: 'Janucá', texto: 'Una pequeña vasija de aceite duró ocho días. Encendemos la janukiá para traer luz a la oscuridad y comemos sufganiot.' },
  { id: 'tu-bishvat', nombre: 'Tu Bishvat', texto: 'Es el año nuevo de los árboles. Agradecemos por las frutas y cuidamos la naturaleza que Hashem creó.' },
  { id: 'purim', nombre: 'Purim', texto: 'A disfrazarse. Recordamos cómo la reina Ester salvó al pueblo, comemos orejas de Hamán y damos regalos a los amigos.' },
  { id: 'pesaj', nombre: 'Pésaj', texto: 'Salimos de Egipto. Comemos matzá y contamos la historia de la libertad en una gran cena llamada Séder.' },
  { id: 'lag-baomer', nombre: 'Lag BaÓmer', texto: 'El día 33 de la cuenta del Ómer. Hay fogatas y recordamos a Rabí Shimón bar Yojái.' },
  { id: 'shavuot', nombre: 'Shavuot', texto: 'Recibimos el regalo más grande: la Torá. Decoramos con flores y comemos cosas lácteas como pastel de queso.' },
];
/** Fiestas en orden de llegada. `vispera` es la tarde en que empieza. */
export function proximasFiestas(hoy = new Date()) {
  const iso = isoLocal(hoy);
  return FIESTAS.flatMap((f) => {
    const v = (calendario.visperas as string[][]).find((x) => x[1] === f.id && x[0] >= iso);
    if (!v) return [];
    return [{ ...f, vispera: v[0], dias: Math.round((+aFecha(v[0]) - +aFecha(iso)) / 864e5) }];
  }).sort((a, b) => a.vispera.localeCompare(b.vispera));
}

/* ---------- Amigos ---------- */
export interface Amigo { id: string; nombre: string; papel: string; bio: string; tono: string }
export const amigos: Amigo[] = [
  { id: 'yosef', nombre: 'Yosef', papel: 'Presentador y director', tono: '#3f6f94', bio: 'El personaje principal y director de producción del programa. Junto a Keter te presenta los temas y te da resúmenes fáciles de entender.' },
  { id: 'keter', nombre: 'Keter', papel: 'Reportera', tono: '#b8596b', bio: 'Una de nuestras reporteras estrella. Le encanta cocinar panquecillos y te explica los temas de forma breve, sencilla y divertida.' },
  { id: 'arush', nombre: 'Arush', papel: 'El bombero', tono: '#c98a12', bio: 'Experto en la llama interna. Sabe apagar las peleas que surgen entre nosotros y explica lo difícil de forma muy resumida.' },
  { id: 'avraham', nombre: 'Dr. Avraham', papel: 'Médico y jefe de edición', tono: '#8f2433', bio: 'Es nuestro médico y también nuestro jefe de cámaras y edición. Te explica todo con calma para que no pierdas ni un detalle.' },
  { id: 'benny', nombre: 'Benny', papel: 'El curioso', tono: '#d0622b', bio: 'Siempre lleno de energía y preguntas, como todos los niños que quieren aprender. A veces se confunde un poco, y así aprender es más divertido.' },
  { id: 'aharon', nombre: 'Aharón', papel: 'El pacificador', tono: '#2f7a68', bio: 'Ama la paz y persigue la paz. Como el Aharón de la Torá, busca que todos se lleven bien y nos enseña sobre el amor al prójimo.' },
  { id: 'ezra', nombre: 'Ezra', papel: 'El guardián', tono: '#345aa8', bio: 'Ayuda a mantener el orden y nos recuerda la importancia de cumplir las mitzvot con cuidado y atención.' },
];
/** Los animales del equipo: salen de vez en cuando y no tienen episodios propios. */
export const ayudantes: Amigo[] = [
  { id: 'gamalin', nombre: 'Gamalín', papel: 'El camello', tono: '#345aa8', bio: 'Es el transporte especial de Yosef: lo lleva por el desierto mientras explica la parashá. Aparece en ocasiones especiales, cuando está de buen humor. De cariño le dicen Gamelín.' },
  { id: 'bubba', nombre: 'Bubba', papel: 'El monito', tono: '#24705e', bio: 'Lleva un guante en la cabeza para hacerte reír. Ayuda al Dr. Avraham con las cámaras y cocina un poco para darles una merienda a todos.' },
  { id: 'meri', nombre: 'Meri Muuu', papel: 'La vaca de Keter', tono: '#b8596b', bio: 'Lleva a Keter a cualquier lugar y todas las mañanas comparte su leche con los demás. También se asoma cuando se habla de comida kosher.' },
];
export const amigo = (id?: string) => [...amigos, ...ayudantes].find((a) => a.id === id);
/** La palabra de cada parashá, con letras hebreas. La clave es la transliteración de `palabra` en parashot.json. */
export const EN_HEBREO: Record<string, string> = {
  Bereshit: 'בראשית', Teivá: 'תיבה', Emuná: 'אמונה', 'Hajnasat Orjim': 'הכנסת אורחים', Jesed: 'חסד', Jésed: 'חסד', Bejorá: 'בכורה', Sulam: 'סולם', Israel: 'ישראל', Ketonet: 'כתונת',
  Jalom: 'חלום', Slijá: 'סליחה', Jazak: 'חזק', Sneh: 'סנה', Makot: 'מכות', Jerut: 'חירות', Shirá: 'שירה', Torá: 'תורה', Tzedek: 'צדק', Tzédek: 'צדק', Mikdash: 'מקדש',
  'Ner Tamid': 'נר תמיד', Shabat: 'שבת', Kavod: 'כבוד', Korbán: 'קרבן', 'Esh Tamid': 'אש תמיד', Kasher: 'כשר', 'Lashón Hará': 'לשון הרע', Teshuvá: 'תשובה', Kipur: 'כיפור',
  Kadosh: 'קדוש', Moadim: 'מועדים', Shemitá: 'שמיטה', Berajá: 'ברכה', Midbar: 'מדבר', Shalom: 'שלום', Menorá: 'מנורה', Tzitzit: 'ציצית', Majlóket: 'מחלוקת', Jok: 'חוק',
  Ohel: 'אוהל', Brit: 'ברית', Néder: 'נדר', Masá: 'מסע', Devarim: 'דברים', Ejad: 'אחד', Todá: 'תודה', Tzedaká: 'צדקה', Bikurim: 'ביכורים', Simjá: 'שמחה',
};
export const retrato = (id: string) => `/media/elenco/${id}.webp`;

/* ---------- Juegos ---------- */
export interface Juego {
  id: string; titulo: string; desc: string; imagen: string; genero: string; edad: string; min: number;
  controles: string[]; url?: string; pieza?: 'memoria' | 'reto' | 'beraja'; encuadre?: string;
  /** Recorte propio para la tarjeta, si la imagen grande no funciona en chico. */
  tarjeta?: string;
  /** Qué se practica jugando, y a dónde ir para saber más. */
  practica: string; mas: { a: string; t: string };
}
export const juegos: Juego[] = [
  { id: 'laberinto-de-la-luz', titulo: 'Janucá: Laberinto de la Luz', genero: 'Arcade', edad: '4+', min: 8, imagen: 'juego-januca', tarjeta: 'juego-januca-c', encuadre: '85% 50%',
    desc: 'Guía a nuestro amigo de fieltro por un laberinto de ánforas griegas. Junta el guelt y usa los rollos de la Torá para ahuyentar a los yevanim durante las ocho noches.',
    practica: 'La historia de Janucá, noche por noche, y a pensar el camino antes de moverse.', mas: { a: '/serie/januca', t: 'Videos de Janucá' },
    controles: ['Flechas o WASD para moverte', 'En el celular, desliza el dedo', 'P para pausar, M para el sonido'], url: '/juegos/januca/index.html' },
  { id: 'reto-de-la-tora', titulo: 'El reto de la Torá', genero: 'Trivia', edad: '6+', min: 4, imagen: 'estudio',
    desc: 'Diez preguntas en el estudio de los puppets. Elige parashot, fiestas, personajes, valores, Israel o Shabat.',
    practica: 'Parashot, fiestas, personajes y valores. Si fallas una, te dice la respuesta.', mas: { a: '/aprender', t: 'Repasar las parashot' },
    controles: ['Toca la respuesta correcta', 'Con teclado: flechas y Enter'], pieza: 'reto' },
  { id: 'memoria-de-amigos', titulo: 'Memoria de amigos', genero: 'Memoria', edad: '3+', min: 3, imagen: 'elenco-atardecer',
    desc: 'Los siete amigos se escondieron por parejas. ¿Recuerdas dónde está cada uno?',
    practica: 'Atención, memoria y los nombres de los siete amigos.', mas: { a: '/amigos', t: 'Conocer a los amigos' },
    controles: ['Toca dos tarjetas para buscar la pareja', 'Tres niveles de dificultad'], pieza: 'memoria' },
  { id: 'benny-holmes', titulo: 'Benny Holmes, el investigador de la verdad', genero: 'Misterio', edad: '8+', min: 15, imagen: 'juego-holmes',
    desc: 'Benny y Yonatan resuelven once casos, desde un shofar que no suena hasta el gran reloj de Moriarmi. Busca pistas, compara las pruebas y descubre qué pasó sin acusar a nadie de más.',
    practica: 'A mirar con cuidado, juzgar con justicia y no acusar a nadie sin pruebas.', mas: { a: '/aprender/parasha/48', t: 'Shoftim, la parashá de los jueces' },
    controles: ['Toca los objetos para examinarlos', 'Presenta la prueba que contradice lo que dijo el testigo', 'La partida se guarda sola'], url: '/juegos/benny-holmes/index.html' },
  { id: 'carrera-del-dreidel', titulo: 'Carrera del Dreidel', genero: 'Arcade', edad: '4+', min: 5, imagen: 'juego-dreidel',
    desc: 'Haz girar el dreidel por la aldea de Janucá. Atrapa monedas y chispas, y cuidado con los bloques de hielo.',
    practica: 'Reflejos, ritmo y coordinación.', mas: { a: '/serie/januca', t: 'Videos de Janucá' },
    controles: ['Flechas o A y D para moverte', 'En el celular, arrastra el dedo'], url: '/juegos/dreidel/index.html' },
  { id: 'que-beraja-digo', titulo: '¿Qué berajá digo?', genero: 'Trivia', edad: '5+', min: 3, imagen: 'aharon-arush',
    desc: 'Aharón sirve la comida y tú eliges la bendición correcta antes de comer.',
    practica: 'Qué bendición va con cada comida.', mas: { a: '/aprender/berajot', t: 'Repasar las berajot' },
    controles: ['Toca la berajá que corresponde', 'Con teclado: flechas y Enter'], pieza: 'beraja' },
];
export const dePeques = (j: Juego) => parseInt(j.edad) <= 5;
export const juego = (id?: string) => juegos.find((j) => j.id === id);
export const enTaller = [
  { titulo: 'El Arca de Nóaj', imagen: 'juego-arca', gota: '48% 42%' }, { titulo: 'El cruce del mar', imagen: 'juego-mar', gota: '56% 50%' },
  { titulo: 'Avraham y las estrellas', imagen: 'juego-estrellas', gota: '58% 58%' },
];

/* ---------- Buscador ---------- */
const PAGINAS = [
  { a: '/aprender/calendario', t: 'Calendario judío', claves: 'fecha hebrea mes meses rosh jodesh shabat fiestas cumpleaños año' },
  { a: '/aprender/la-tora', t: '¿Qué es la Torá?', claves: 'libros mitzvot mandamientos jumash bereshit shemot vaikra bamidbar devarim' },
  { a: '/aprender/fiestas', t: 'Fiestas', claves: FIESTAS.map((f) => f.nombre).join(' ') },
  { a: '/aprender/alef-bet', t: 'Alef-bet', claves: 'letras hebreo alfabeto' },
  { a: '/aprender/berajot', t: 'Berajot', claves: 'bendiciones comida comer' },
  { a: '/aprender/imprimibles', t: 'Para imprimir y colorear', claves: 'imprimibles dibujos pintar colorear pdf hojas actividades cuadernillo' },
  { a: '/aprender/shabat', t: 'La hoja de Shabat', claves: 'imprimir mesa preguntas parasha semana papel' },
  { a: '/mi-album', t: 'Mi álbum de estampas', claves: 'premios coleccion logros stickers' },
  { a: '/tienda', t: 'Tienda', claves: 'libros comprar amazon' },
  { a: '/nosotros', t: 'Acerca de nosotros', claves: 'about us torah kids puppets quienes somos manifiesto historia equipo' },
  { a: '/contacto', t: 'Contacto', claves: 'correo email escribir youtube instagram facebook redes' },
  { a: '/privacidad', t: 'Privacidad', claves: 'politica datos privacy' },
  { a: '/terminos', t: 'Términos de uso', claves: 'condiciones legal copyright derechos terms' },
];
export const plano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function buscar(q: string) {
  const t = plano(q).split(/\s+/).filter(Boolean);
  const ok = (...c: (string | null | undefined)[]) => { const h = plano(c.filter(Boolean).join(' ')); return t.every((x) => h.includes(x)); };
  if (!t.length) return { videos: [], series: [], juegos: [], parashot: [], amigos: [], paginas: [] };
  return {
    videos: publicados(videos).filter((v) => ok(v.titulo, v.desc, serie(v.serie)?.titulo, v.parasha ? parashot[v.parasha - 1].nombre : '', v.fiesta, v.quien.join(' '))),
    series: series.filter((s) => ok(s.titulo, s.desc)),
    juegos: juegos.filter((j) => ok(j.titulo, j.desc, j.genero)),
    parashot: parashot.filter((p) => ok(p.nombre, p.resumen)),
    amigos: [...amigos, ...ayudantes].filter((a) => ok(a.nombre, a.papel)),
    paginas: PAGINAS.filter((p) => ok(p.t, p.claves)),
  };
}
