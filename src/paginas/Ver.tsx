import { useEffect, useRef, useState } from 'react';
import { Info, Play } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { LIBROS, type Serie as TipoSerie, caratula, color, colorSerie, cortos, escenaSerie, imagenVideo, masVistos, minutos, parashot, video, poster, proximasFiestas, publicados, semana, serie, series, videos, videosDe, videosDeParasha } from '../lib/datos';
import { paraTi, sugerir } from '../lib/parati';
import { usePerfil } from '../lib/perfil';
import { parashotCompletas } from '../lib/parasha';
import { usarInfo } from '../lib/info';
import { Cartelera, type EnCartelera } from '../ui/Cartelera';
import { Fila } from '../ui/Fila';
import { EnProduccion } from '../ui/EnProduccion';
import { TarjetaParasha } from '../ui/Parasha';
import { usarAmbiente } from '../ui/Portada';
import { Guardar, Salen, TarjetaSerie, TarjetaVideo, Viajera, tono } from '../ui/Tarjetas';
import { NoEncontrado } from './NoEncontrado';

const GRUPOS = [['', 'Todo'], ['parashot', 'Series originales'], ['cuentos', 'Historias'], ['fiestas', 'Fiestas'], ['cortos', 'Cortos']];
/** Las tres colecciones con las que nació TKP+. */
const COLECCIONES = [
  { id: 'parashot', titulo: 'Series originales', texto: 'La Torá, libro por libro, contada desde el estudio.' },
  { id: 'cuentos', titulo: 'Historias que permanecen', texto: 'Cuentos y relatos con enseñanzas que no pasan de moda.' },
  { id: 'fiestas', titulo: 'La colección de las fiestas', texto: 'Para vivir cada jag con intención y alegría.' },
];
const ESTRENOS = [
  { titulo: 'Bemidbar: el viaje continúa', detalle: 'El cuarto libro de la Torá', imagen: poster('bamidbar'), gota: '46% 66%' },
  { titulo: 'Yom Kipur: el día del perdón', detalle: 'Un viaje de teshuvá', imagen: poster('yom-kipur') },
  { titulo: 'Duelo y esperanza', detalle: 'Para Tishá BeAv', imagen: poster('tisha-beav') },
];
const porId = (id: string) => videosDe(id).map((v) => <TarjetaVideo key={v.id} v={v} detalle={minutos(v.seg)} />);

/** Para elegir según el tiempo que hay. Los más vistos del canal van primero. */
const largos = publicados(videos).filter((v) => !v.corto).sort((a, b) => b.vistas - a.vistas);
const ratito = largos.filter((v) => v.seg < 5 * 60).slice(0, 14);
const calma = largos.filter((v) => v.seg >= 12 * 60).slice(0, 14);

/** La luz de fondo, para usarla solo cuando no hay cartelera. */
function Luz({ c }: { c: string }) { usarAmbiente(c); return null; }

/** Los temas. Al elegir uno, el menú viaja a su lugar y el foco se queda en la ficha elegida. */
let elegida = false;
function Temas({ g }: { g: string }) {
  const [, setQ] = useSearchParams();
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = caja.current!, f = c.querySelector<HTMLElement>('[aria-pressed=true]')!;
    c.scrollLeft = f.offsetLeft - (c.clientWidth - f.offsetWidth) / 2;
    if (elegida) { elegida = false; f.focus({ preventScroll: true }); }
  }, [g]);
  const ir = (id: string) => {
    if (id === g) return;
    elegida = true;
    const raiz = document.documentElement;
    raiz.dataset.cambio = 'tema'; setTimeout(() => { delete raiz.dataset.cambio; }, 700);
    setQ(id ? { tema: id } : {}, { replace: true, viewTransition: true });
  };
  return (
    <div className="temas"><div className="fichas" role="group" aria-label="Filtrar por tema" ref={caja}>
      {GRUPOS.map(([id, t]) => <button key={id} className="ficha" aria-pressed={g === id} onClick={() => ir(id)}>{t}</button>)}
      <Link className="ficha" to="/amigos" viewTransition>Por amigo</Link>
    </div></div>
  );
}

/** Una serie con su carátula, distinta en cada visita, y sus episodios al lado. */
function Estante({ x }: { x: TipoSerie }) {
  const [cara] = useState(() => caratula(x.id));
  const a = `/serie/${x.id}`;
  const alta = publicados(videosDe(x.id)).every((v) => v.corto);
  return (
    <section className={`estanteria ${alta ? 'alta' : ''}`} style={tono(colorSerie(x.id))}>
      <Link className="cara" to={a} viewTransition aria-label={`Abrir ${x.titulo}`}><Viajera a={a} src={cara} alto={853} /></Link>
      <Fila titulo={x.titulo} texto={x.desc} a={a}>{porId(x.id)}</Fila>
    </section>
  );
}

export function Ver() {
  const perfil = usePerfil();
  const [q] = useSearchParams();
  const g = q.get('tema') ?? '';
  const s = semana();
  const deHoy = s ? s.parashot.flatMap((p) => videosDeParasha(p.n)).filter((v) => !v.corto) : [];
  const fiesta = proximasFiestas().find((f) => publicados(videos).some((v) => v.fiesta === f.id && !v.corto));
  const deFiesta = fiesta ? publicados(videos).filter((v) => v.fiesta === fiesta.id && !v.corto) : [];
  const col = COLECCIONES.find((c) => c.id === g);
  // La recomendación se guarda aquí para que siga siendo la misma al ir y volver entre temas.
  const [cartel, setCartel] = useState<EnCartelera>(() => ({ ahora: sugerir(perfil), antes: '' }));
  const abierta = useRef(false);
  useEffect(() => { abierta.current = true; }, []);
  const aMedias = Object.entries(perfil.avance).filter(([, a]) => !a.visto).sort((x, y) => y[1].cuando - x[1].cuando).map(([id]) => video(id)).filter((v) => !!v && !v.corto).slice(0, 12);
  return (
    <>
      {g ? <div className="pagina de-tema"><Luz c={deHoy[0] ? color(deHoy[0].id) : colorSerie('shemot')} /><div className="cabeza"><h1>{col?.titulo ?? 'Cortos'}</h1>{col && <p>{col.texto}</p>}</div><Temas g={g} /></div>
        : <><h1 className="solo-lector">Ver</h1><div className="ver-cabeza"><Cartelera e={cartel} setE={setCartel} vuelve={abierta.current} /><Temas g={g} /></div></>}
      {g === 'cortos' ? <div className="cuerpo" style={{ paddingTop: 0 }}><Link className="boton oro" to="/cortos" style={{ marginBottom: 24 }}><Play size={20} fill="currentColor" />Verlos uno tras otro</Link><div className="malla angosta">{cortos.map((v) => <TarjetaVideo key={v.id} v={v} />)}</div></div>
        : g ? series.filter((x) => x.grupo === g).map((x) => <Estante key={x.id} x={x} />)
          : <>
            {aMedias.length > 0 && <Fila titulo="Sigue donde te quedaste">{aMedias.map((v) => <TarjetaVideo key={v!.id} v={v!} />)}</Fila>}
            {deHoy.length > 0 && <Fila titulo={`Para esta semana: ${s!.parashot.map((p) => p.nombre).join(' y ')}`} a={`/aprender/parasha/${s!.parashot[0].n}`} enlace="Leer la historia">{deHoy.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>}
            <Fila titulo="Lo más visto en el canal">{masVistos.map((v, i) => <div className="topten" key={v.id}><span className="num" aria-hidden>{i + 1}</span><TarjetaVideo v={{ ...v, corto: false }} /></div>)}</Fila>
            {paraTi(perfil).map(({ por, gusto, l }) => <Fila key={por.id} titulo={`Porque ${gusto ? 'te gustó' : 'viste'} ${por.titulo}`}>{l.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>)}
            <Fila titulo="Si tienes cinco minutos">{ratito.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>
            <Fila titulo="Parashot completas" texto="El episodio, el cuento, los micro midrashim y el corto de cada una, uno tras otro.">{parashotCompletas().map((p) => <TarjetaParasha key={p.n} p={p} />)}</Fila>
            {COLECCIONES.map((c) => (
              <div className="coleccion" key={c.id}>
                <Fila titulo={c.titulo} texto={c.texto} a={`/ver?tema=${c.id}`}>{series.filter((x) => x.grupo === c.id).map((x) => <TarjetaSerie key={x.id} s={x} />)}</Fila>
                {c.id === 'parashot' && s && LIBROS.some((l) => l.id === s.parashot[0].libro && serie(l.id)) && <Fila titulo={`Libro de ${serie(s.parashot[0].libro)!.titulo}`} a={`/serie/${s.parashot[0].libro}`}>{porId(s.parashot[0].libro)}</Fila>}
                {c.id === 'cuentos' && <Fila titulo="Relatos de Avraham" a="/serie/relatos-avraham">{porId('relatos-avraham')}</Fila>}
                {c.id === 'fiestas' && fiesta && <Fila titulo={fiesta.dias ? `Se acerca ${fiesta.nombre}` : `Hoy empieza ${fiesta.nombre}`}>{deFiesta.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>}
              </div>
            ))}
            <Fila titulo="Para ver con calma">{calma.map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>
            <Fila titulo="Chispas de cada día" texto="Momentos de un minuto o poco más." a="/cortos" enlace="Verlos uno tras otro">{cortos.slice(0, 18).map((v) => <TarjetaVideo key={v.id} v={v} />)}</Fila>
            <EnProduccion vertical texto="Pasa el mouse o el dedo por la niebla para asomarte a los próximos estrenos." obras={ESTRENOS} />
          </>}
    </>
  );
}

export function FichaSerie() {
  const s = serie(useParams().id);
  return s ? <Serie key={s.id} id={s.id} /> : <NoEncontrado que="Esa serie" />;
}
function Serie({ id }: { id: string }) {
  const s = serie(id)!;
  const { avance } = usePerfil();
  usarAmbiente(colorSerie(id));
  const l = videosDe(id);
  const listos = publicados(l);
  const pronto = l.filter((v) => v.proximo);
  const aMedias = listos.find((v) => avance[v.id] && !avance[v.id].visto);
  const sigue = aMedias ?? listos.find((v) => !avance[v.id]?.visto) ?? listos[0];
  const empezo = listos.some((v) => avance[v.id]);
  const vertical = listos.every((v) => v.corto);
  const abrirInfo = usarInfo();
  const foto = escenaSerie(id);
  const total = Math.round(listos.reduce((t, v) => t + v.seg, 0) / 60);
  const dura = total < 60 ? `${total} minutos` : `${Math.floor(total / 60)} h ${total % 60} min`;
  const vistos = listos.filter((v) => avance[v.id]?.visto).length;
  const quien = [...new Set(listos.flatMap((v) => v.quien))];
  return (
    <>
      <div className="serie-cabeza">
        <img src={foto.src} alt="" style={{ objectPosition: `${foto.x} 25%` }} />
        <div>
          <h1>{s.titulo}</h1><p>{s.desc}</p>
          <p className="cuenta"><strong>{s.n === 1 ? '1 episodio' : `${s.n} episodios`}</strong><span>{dura} en total</span>{vistos > 0 && <span>Has visto {vistos}</span>}</p>
          <div className="acciones">
            <Link className="boton oro" to={`/reproducir/${sigue.id}`} viewTransition><Play size={20} fill="currentColor" />{empezo ? `Seguir con ${sigue.titulo}` : 'Ver desde el inicio'}</Link>
            <Guardar clave={`s:${id}`} titulo={s.titulo} texto />
          </div>
        </div>
      </div>
      <div className="cuerpo">
        <section><h2>Episodios</h2>
          {vertical
            ? <div className="malla angosta">{listos.map((v) => <TarjetaVideo key={v.id} v={v} detalle={minutos(v.seg)} />)}</div>
            : <ol className="capitulos">{listos.map((v) => {
              const a = avance[v.id];
              return (
                <li key={v.id} data-previa={v.corto ? undefined : v.id}>
                  <Link to={v.corto ? `/cortos?v=${v.id}` : `/reproducir/${v.id}`} viewTransition>
                    <span className="marco"><img src={imagenVideo(v)} alt="" loading="lazy" width="320" height="180" /><span className="play"><Play size={20} fill="currentColor" /></span>{a && !a.visto && <span className="avance"><i style={{ transform: `scaleX(${a.t / a.d})` }} /></span>}</span>
                    <span className="que"><strong>{v.titulo}</strong><small>{minutos(v.seg)}{a?.visto ? ', ya lo viste' : ''}</small><span>{v.desc}</span></span>
                  </Link>
                  <button className="icono" aria-label={`Más información de ${v.titulo}`} aria-haspopup="dialog" onClick={() => abrirInfo(v.id)}><Info size={21} /></button>
                  <Guardar clave={`v:${v.id}`} titulo={v.titulo} />
                </li>
              );
            })}</ol>}</section>
        <Salen quien={quien} titulo="Salen en esta serie" />
        {pronto.length > 0 && <section className="en-camino"><h2>Estamos produciendo algo asombroso para ti</h2><ul>{pronto.map((v) => <li key={v.id}><strong>{v.titulo}</strong><small>{v.parasha ? parashot[v.parasha - 1].nombre : 'Fiestas'}</small><p>{v.desc}</p></li>)}</ul></section>}
      </div>
    </>
  );
}
