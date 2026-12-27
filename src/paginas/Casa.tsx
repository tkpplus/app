import { type CSSProperties, type ReactNode, useState } from 'react';
import { Mail, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { REDES } from '../lib/contacto';
import { amigo, arte, imagenSerie, retrato } from '../lib/datos';
import { ligera } from '../lib/ligera';
import { esPeques, usePerfil } from '../lib/perfil';
import tienda from '../data/tienda.json';
import { usarShabat } from '../lib/shabat';
import { Descanso } from '../ui/Descanso';
import { usarAmbiente } from '../ui/Portada';

/* ---------- Nosotros ---------- */
const MOMENTOS = [
  { a: '/serie/shemot', img: imagenSerie('shemot', true), t: 'Series originales', q: 'Las parashot de la semana, contadas con ritmo, claridad y profundidad.' },
  { a: '/serie/cuentos-perasha', img: imagenSerie('cuentos-perasha', true), t: 'Historias que permanecen', q: 'Relatos inspirados en enseñanzas que no pasan de moda.' },
  { a: '/aprender/fiestas', img: arte('juego-januca', true), t: 'La colección de las fiestas', q: 'Contenido para vivir cada jag con intención y alegría.' },
  { a: '/cortos', img: arte('elenco-atardecer', true), t: 'Chispas de cada día', q: 'Pequeños momentos que aportan luz a lo cotidiano.' },
];
const FORMAS = [
  ['No buscamos simplificar la Torá.', 'Buscamos hacerla accesible sin perder su esencia.'],
  ['No buscamos llenar el tiempo.', 'Buscamos que cada momento tenga sentido.'],
  ['No buscamos solo entretener.', 'Buscamos que algo permanezca.'],
];

/** De izquierda a derecha sobre el escenario; Yosef, el presentador, va al centro. */
const ESCENA: [id: string, ancho: number, alto: number][] = [['ezra', 550, 560], ['keter', 570, 676], ['benny', 512, 622], ['yosef', 708, 654], ['avraham', 577, 658], ['aharon', 512, 628], ['arush', 613, 590]];

export function Nosotros() {
  usarAmbiente('#3a2a1c');
  const [cual, setCual] = useState(0);
  return (
    <div className="nosotros">
      <div className="nos-cabeza">
        <h1>La Torá no se enseña… <em>se vive.</em></h1>
        <div className="nos-entrada">
          <p>Un espacio donde las historias acercan, conectan y dejan huella.</p>
          <div className="acciones"><Link className="boton oro" to="/ver" viewTransition><Play size={20} fill="currentColor" />Explorar TKP+</Link><Link className="boton" to="/amigos" viewTransition>Conocer a los amigos</Link></div>
        </div>
        <ul className="funcion" aria-label="Los siete amigos">{ESCENA.map(([id, w, h], i) => <li key={id} style={{ '--i': Math.abs(i - 3), '--ancho': (w / h).toFixed(3) } as CSSProperties}><Link to={`/amigos/${id}`} viewTransition><img {...ligera(retrato(id))} alt="" width={w} height={h} /><span>{amigo(id)!.nombre}</span></Link></li>)}</ul>
      </div>
      <section className="herencia">
        <h2>Nuestra herencia, cobrando vida</h2>
        <div>
          <p><strong>TKP+ nace de una idea sencilla: crear un lugar para nuestras familias.</strong></p>
          <p>Un espacio donde el contenido importa. Donde cada historia tiene intención. Donde lo que se ve también forma.</p>
          <p>Porque creemos que la identidad no se impone. Se construye en lo cotidiano: en lo que escuchamos, en lo que compartimos, en lo que vivimos.</p>
        </div>
      </section>
      <section className="taller-nos" aria-label="Detrás de cámaras">
        <img src={arte('estudio', true)} alt="El estudio de Torah Kids Puppets" loading="lazy" width="1856" height="1060" />
        <div className="cristal"><p>Todo comenzó con una forma distinta de contar:</p><blockquote>«Historias que enseñan, sin decir que enseñan».</blockquote>
          <p>Desde ahí, cada episodio se crea con un mismo propósito: que la Torá no se sienta lejana, sino cercana, viva y presente.</p></div>
      </section>
      <section className="experiencia">
        <div className="dicho"><h2>La experiencia</h2><p>Una colección pensada para acompañar distintos momentos en familia.</p></div>
        <div className="escaparate">
          <div className="vistas" aria-hidden>{MOMENTOS.map((m, i) => <img key={m.a} src={m.img} alt="" loading="lazy" className={i === cual ? 'activa' : ''} />)}</div>
          <ul>{MOMENTOS.map((m, i) => <li key={m.a}><Link to={m.a} viewTransition data-activa={i === cual || undefined} onPointerEnter={() => setCual(i)} onFocus={() => setCual(i)}><img src={m.img} alt="" loading="lazy" /><strong>{m.t}</strong><span>{m.q}</span></Link></li>)}</ul>
        </div>
      </section>
      <section className="formas"><h2>Nuestra forma de hacer las cosas</h2><ul>{FORMAS.map(([a, b]) => <li key={a}><span>{a}</span><strong>{b}</strong></li>)}</ul></section>
      <section className="manifiesto" aria-label="El manifiesto">
        <img src={arte('elenco-atardecer', true)} alt="" loading="lazy" width="1920" height="1105" />
        <h2>«El contenido que ellos disfrutan. La confianza que tú sientes».</h2>
        <p>Cada historia, cada detalle y cada decisión dentro de TKP+ está pensada para generar conexión real. Para abrir conversaciones. Para acompañar. Para quedarse.</p>
      </section>
      <section className="cierre"><p>Hay historias que se ven. Y hay historias que se quedan.</p><h2>TKP+ es <em>ambas.</em></h2>
        <div className="acciones"><Link className="boton oro" to="/" viewTransition>Empezar a explorar</Link><Link className="boton" to="/contacto" viewTransition><Mail size={20} />Escríbenos</Link></div></section>
    </div>
  );
}

/* ---------- Tienda ---------- */
interface Libro { titulo: string; texto: string; imagen: string; enlace: string }
/** Los libros se agregan en src/data/tienda.json con su enlace a Amazon. Mientras esté vacío, la página avisa que vienen en camino. */
export function Tienda() {
  usarAmbiente('#5a3a22');
  const peques = esPeques(usePerfil());
  const libros = tienda as Libro[], shabat = usarShabat() === 'shabat';
  if (shabat) return <div className="pagina"><Descanso titulo="La tienda está cerrada por Shabat">Benny se quedó leyendo en su puff. Volvemos a abrir cuando termine Shabat.</Descanso></div>;
  if (libros.length) return (
    <div className="pagina"><div className="cabeza"><h1>Tienda</h1><p>Los libros se compran en Amazon, que se encarga del pago y del envío.</p></div>
      <ul className="libros">{libros.map((l) => <li key={l.enlace}><img src={l.imagen} alt="" loading="lazy" /><h2>{l.titulo}</h2><p>{l.texto}</p>{!peques && <a className="boton oro" href={l.enlace} target="_blank" rel="noreferrer">Ver en Amazon</a>}</li>)}</ul></div>
  );
  return (
    <div className="pagina">
      <div className="tienda-pronto">
        <div><h1>Los libros vienen en camino</h1><p>Estamos preparando los primeros libros de Torah Kids Puppets. Se venderán en Amazon y aquí pondremos el enlace.</p>
          <div className="acciones"><Link className="boton oro" to="/aprender/imprimibles" viewTransition>Imprimir dibujos gratis</Link>{!peques && <a className="boton" href={REDES[1].a} target="_blank" rel="noreferrer">Enterarme en Instagram</a>}</div></div>
        <img className="suelto" src={arte('keter-libros')} alt="Keter abraza un libro junto a dos pilas de libros" width="1400" height="1218" />
      </div>
    </div>
  );
}

/* ---------- Contacto ---------- */
export function Contacto() {
  usarAmbiente('#1d3140');
  return (
    <div className="pagina">
      <div className="contacto">
        <div><h1>Contacto</h1><p>Escríbenos por nuestras redes con preguntas, ideas para un episodio, invitaciones a tu escuela o comunidad, o para contarnos qué amigo es el favorito de tu casa.</p></div>
        <img {...ligera(retrato('ezra'))} alt="Ezra, el policía, con el pulgar arriba" width="600" height="600" />
      </div>
      <ul className="redes">{REDES.map((r) => <li key={r.t}><a href={r.a} target="_blank" rel="noreferrer"><strong>{r.t}</strong><span>{r.q}</span></a></li>)}</ul>
    </div>
  );
}

/* ---------- Páginas legales ---------- */
type Apartado = [ancla: string, titulo: string, texto: ReactNode];
function Legal({ titulo, intro, l }: { titulo: string; intro: string; l: Apartado[] }) {
  return (
    <div className="pagina">
      <div className="cabeza"><h1>{titulo}</h1><p>{intro}</p></div>
      <div className="legal">
        <nav aria-label="En esta página">{l.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>
        <article>{l.map(([id, t, x]) => <section key={id} id={id}><h2>{t}</h2>{x}</section>)}</article>
      </div>
    </div>
  );
}
const Redes = () => <Link to="/contacto" viewTransition>nuestras redes</Link>;

export function Privacidad() {
  return <Legal titulo="Privacidad" intro="TKP+ es para niños y sus familias. No pedimos cuenta, correo ni contraseña." l={[
    ['guarda', 'Qué se guarda', <><p>Los nombres de los perfiles, la lista, lo que te gusta, los récords de los juegos, tus ajustes del reproductor y hasta dónde viste cada video. También las estampas que ganas y los dibujos que coloreas.</p><p>Todo queda en este navegador y no nos llega a nosotros. Al borrar un perfil se van su progreso, su lista, sus récords, sus estampas y sus dibujos. Los ajustes del reproductor y las partidas que guardan algunos juegos son de todo el aparato: se quitan al borrar los datos del sitio en el navegador.</p></>],
    ['videos', 'Los videos', <p>Se reproducen con YouTube en su modo de privacidad mejorada. Al abrir un video se cargan el reproductor y algunas imágenes desde los servidores de YouTube, que es de Google y aplica sus propias reglas de privacidad. En computadora también pasa al dejar el mouse sobre un video, porque empieza una vista previa sin sonido. Se puede apagar ahí mismo, y en los perfiles de peques no sale.</p>],
    ['voz', 'La lectura en voz alta', <p>Usa la voz que ofrece tu navegador. Algunas voces se procesan en internet, según el navegador.</p>],
    ['menores', 'Los niños', <p>No pedimos datos personales a los niños. Para el nombre del perfil basta un apodo. Recomendamos que un adulto acompañe la navegación.</p>],
    ['contacto', 'Si nos escribes', <p>Los mensajes llegan por <Redes />. Cada red social aplica sus propias reglas de privacidad, y nosotros usamos tu mensaje solo para responderte.</p>],
  ]} />;
}

export function Terminos() {
  return <Legal titulo="Términos de uso" intro="Al usar TKP+, de Torah Kids Puppets, aceptas estas condiciones." l={[
    ['contenido', 'Uso del contenido', <p>Los videos, las imágenes, el diseño y los textos de TKP+ están protegidos por derechos de autor. Puedes verlos de forma personal y en familia. No se permite descargarlos sin autorización, redistribuirlos con fines comerciales ni alterarlos.</p>],
    ['proposito', 'Para qué es TKP+', <p>TKP+ es una herramienta educativa y de entretenimiento basada en la tradición y los valores judíos, adaptada para toda la familia.</p>],
    ['cambios', 'Cambios en el servicio', <p>Podemos modificar o retirar partes de la plataforma, por un tiempo o de forma permanente, sin aviso previo. Seguimos renovando el catálogo.</p>],
    ['menores', 'Protección de menores', <p>El contenido está hecho para niños, pero recomendamos que madres, padres o tutores acompañen y supervisen el uso. La navegación principal es responsabilidad de ellos.</p>],
    ['responsabilidad', 'Límites de responsabilidad', <p>Los videos se reproducen desde YouTube, así que su disponibilidad depende de ese servicio. No respondemos por fallas técnicas fuera de nuestro control.</p>],
    ['ley', 'Ley y jurisdicción', <p>Cualquier disputa sobre el uso de TKP+ se resolverá conforme a las leyes aplicables a los servicios de contenido digital, ante los tribunales que correspondan a la dirección legal de Torah Kids Puppets.</p>],
    ['contacto', 'Contacto', <p>Si tienes dudas sobre estos términos, escríbenos por <Redes />.</p>],
  ]} />;
}
