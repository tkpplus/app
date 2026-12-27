import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pencil, Plus, Search, Sticker } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { amigo, amigos, ayudantes, buscar, juego, publicados, retrato, serie, video, videos } from '../lib/datos';
import { ligera } from '../lib/ligera';
import { type Perfil, borrarPerfil, crearPerfil, editarPerfil, elegirPerfil, useEstado, usePerfil, esPeques } from '../lib/perfil';
import { usarAmbiente } from '../ui/Portada';
import { Avatar, TarjetaAmigo, TarjetaJuego, TarjetaSerie, TarjetaVideo, todosLosAmigos, tono } from '../ui/Tarjetas';
import { NoEncontrado } from './NoEncontrado';

/* ---------- ¿Quién va a ver? ---------- */
export function Quien() {
  const { perfiles, activo } = useEstado();
  const nav = useNavigate();
  const [editando, setEditando] = useState(false);
  const [ficha, setFicha] = useState<Perfil | 'nuevo' | null>(null);
  return (
    <main className="quien">
      <img className="marca" src="/media/tkpplus.svg" alt="TKP+" width="416" height="135" />
      <h1>{editando ? 'Elige un perfil para cambiarlo' : '¿Quién va a ver?'}</h1>
      <ul>
        {perfiles.map((p) => (
          <li key={p.id}><button className="asoma" data-quien={p.amigo} style={tono(amigo(p.amigo)?.tono ?? '#444')} onClick={() => { if (editando) setFicha(p); else { elegirPerfil(p.id); nav('/', { viewTransition: true }); } }}>
            <span className="escena"><span className="telon" /><span className="ventana"><img {...ligera(retrato(p.amigo))} alt="" /></span></span>
            <span className="nombre">{p.nombre}</span><small>{esPeques(p) ? 'Cuentos, juegos y amigos' : 'Todo TKP+'}</small></button></li>
        ))}
      </ul>
      <div className="acciones" style={{ justifyContent: 'center' }}>
        {activo && !editando && <button className="boton" onClick={() => nav('/')}><ArrowLeft size={20} />Volver</button>}
        {perfiles.length < 6 && <button className="boton" onClick={() => setFicha('nuevo')}><Plus size={20} />Agregar perfil</button>}
        <button className="boton" aria-pressed={editando} onClick={() => setEditando(!editando)}>{editando ? 'Listo' : <><Pencil size={18} />Editar</>}</button>
      </div>
      {ficha && <FichaPerfil p={ficha === 'nuevo' ? null : ficha} solo={perfiles.length < 2} cerrar={() => setFicha(null)} />}
    </main>
  );
}
function FichaPerfil({ p, solo, cerrar }: { p: Perfil | null; solo: boolean; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [nombre, setNombre] = useState(p?.nombre ?? '');
  const [quien, setQuien] = useState(p?.amigo ?? 'keter');
  const [peques, setPeques] = useState(p ? esPeques(p) : false);
  const [seguro, setSeguro] = useState(false);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={cerrar} aria-labelledby="t-perfil">
      <form onSubmit={(e) => { e.preventDefault(); const n = nombre.trim(); if (!n) return; const tipo = peques ? 'peques' : 'familia'; if (p) editarPerfil(p.id, { nombre: n, amigo: quien, tipo }); else crearPerfil(n, quien, tipo); cerrar(); }}>
        <h2 id="t-perfil">{p ? 'Cambiar perfil' : 'Perfil nuevo'}</h2>
        <label className="campo">Nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={16} required autoFocus autoComplete="off" /></label>
        <fieldset className="tipo-perfil"><legend>¿Para quién es?</legend>
          <label><input type="radio" name="tipo" checked={!peques} onChange={() => setPeques(false)} /><span><b>Familia</b>Todo TKP+, con lecturas completas</span></label>
          <label><input type="radio" name="tipo" checked={peques} onChange={() => setPeques(true)} /><span><b>Peques</b>Cuentos, juegos y amigos primero. Lectura corta y una pausa cada dos videos</span></label></fieldset>
        <fieldset style={{ border: 0, padding: 0 }}><legend style={{ fontWeight: 500, marginBottom: 12 }}>Tu amigo</legend>
          <div className="elegir">{amigos.map((a) => <button type="button" key={a.id} aria-pressed={quien === a.id} aria-label={a.nombre} onClick={() => setQuien(a.id)}><Avatar id={a.id} /></button>)}</div></fieldset>
        <div className="acciones"><button className="boton oro" type="submit">Guardar</button><button className="boton" type="button" onClick={cerrar}>Cancelar</button>
          {p && !solo && <button className="boton" type="button" onClick={() => { if (!seguro) { setSeguro(true); return; } borrarPerfil(p.id); cerrar(); }}>{seguro ? 'Sí, borrar con su progreso y sus dibujos' : 'Borrar perfil'}</button>}</div>
      </form>
    </dialog>
  );
}

/* ---------- Amigos ---------- */
export function Amigos() {
  return <div className="pagina"><div className="cabeza"><h1>Los amigos</h1><p>Siete puppets que cuentan la Torá, cada quien a su manera.</p></div><div className="malla angosta siete">{todosLosAmigos()}</div>
    <h2 className="titulo">Los ayudantes</h2><div className="malla angosta siete">{ayudantes.map((a) => <TarjetaAmigo key={a.id} id={a.id} />)}</div></div>;
}
export function FichaAmigo() {
  const a = amigo(useParams().id);
  usarAmbiente(a?.tono ?? '#0b0a0e');
  if (!a) return <NoEncontrado que="Ese amigo" />;
  const l = publicados(videos).filter((v) => v.quien.includes(a.id));
  return (
    <>
      <div className="amigo-cabeza" key={a.id} style={tono(a.tono)}><div><h1>{a.nombre}</h1><p><strong>{a.papel}.</strong> {a.bio}</p></div><img className="cuerpo-titere" src={retrato(a.id)} alt={a.nombre} /></div>
      <div className="cuerpo">
        {l.length > 0 && <section><h2>Sus videos</h2><div className="malla">{l.map((v) => <TarjetaVideo key={v.id} v={{ ...v, corto: false }} />)}</div></section>}
        <section><h2>Los demás amigos</h2><div className="malla angosta">{amigos.filter((x) => x.id !== a.id).map((x) => <TarjetaAmigo key={x.id} id={x.id} />)}</div></section>
      </div>
    </>
  );
}

/* ---------- Mi lista ---------- */
export function MiLista() {
  const p = usePerfil();
  const de = (t: string) => p.lista.filter((c) => c.startsWith(t)).map((c) => c.slice(2));
  const vs = de('v:').map(video).filter((x) => !!x); const ss = de('s:').map(serie).filter((x) => !!x); const js = de('j:').map(juego).filter((x) => !!x);
  const gustan = (p.gusta ?? []).map((id) => video(id)).filter((x) => !!x);
  const vistos = Object.entries(p.avance).sort((a, b) => b[1].cuando - a[1].cuando).map(([id]) => video(id)).filter((x) => !!x).slice(0, 12);
  return (
    <div className="pagina">
      <div className="cabeza"><h1>La lista de {p.nombre}</h1><div className="acciones"><Link className="boton" to="/mi-album" viewTransition><Sticker size={20} />Abrir mi álbum de estampas</Link></div></div>
      {!vs.length && !ss.length && !js.length && <div className="vacio"><h2>Todavía no guardas nada</h2><p>Toca el signo de más en cualquier video, serie o juego y te espera aquí.</p><Link className="boton oro" to="/ver">Buscar qué ver</Link></div>}
      <div className="cuerpo" style={{ padding: 0 }}>
        {ss.length > 0 && <section><h2>Series</h2><div className="malla posters">{ss.map((s) => <TarjetaSerie key={s.id} s={s} />)}</div></section>}
        {vs.length > 0 && <section><h2>Videos</h2><div className="malla">{vs.map((v) => <TarjetaVideo key={v.id} v={{ ...v, corto: false }} />)}</div></section>}
        {js.length > 0 && <section><h2>Juegos</h2><div className="malla">{js.map((j) => <TarjetaJuego key={j.id} j={j} />)}</div></section>}
        {gustan.length > 0 && <section><h2>Te gustaron</h2><div className="malla">{gustan.map((v) => <TarjetaVideo key={v.id} v={{ ...v, corto: false }} />)}</div></section>}
        {vistos.length > 0 && <section><h2>Lo último que viste</h2><div className="malla">{vistos.map((v) => <TarjetaVideo key={v.id} v={{ ...v, corto: false }} />)}</div></section>}
      </div>
    </div>
  );
}

/* ---------- Buscar ---------- */
const IDEAS = ['Moshé', 'Shabat', 'Janucá', 'Pésaj', 'Noaj', 'Benny'];
export function Buscar() {
  const [sp, setSp] = useSearchParams();
  // El texto vive aquí y se copia a la dirección: si el campo dependiera de la URL perdería letras al escribir rápido.
  const [q, setQ] = useState(sp.get('q') ?? '');
  const r = buscar(useDeferredValue(q));
  const nada = q.trim() && !Object.values(r).some((l) => l.length);
  const poner = (t: string) => { setQ(t); setSp(t ? { q: t } : {}, { replace: true }); };
  return (
    <div className="pagina">
      <h1 className="solo-lector">Buscar</h1>
      <label className="buscador"><Search size={26} aria-hidden /><input type="search" value={q} onChange={(e) => poner(e.target.value)} placeholder="Historias, amigos, parashot o juegos" aria-label="Buscar" autoFocus enterKeyHint="search" autoComplete="off" /></label>
      {!q.trim() && <div className="fichas">{IDEAS.map((t) => <button key={t} className="ficha" onClick={() => poner(t)}>{t}</button>)}</div>}
      {nada && <div className="vacio" role="status"><h2>No encontramos «{q}»</h2><p>Prueba con el nombre de una parashá, una fiesta o un amigo.</p></div>}
      <div className="cuerpo" style={{ padding: 0 }}>
        {r.parashot.length + r.paginas.length > 0 && <section><h2>Para leer</h2><div className="fichas">{r.paginas.map((p) => <Link key={p.a} className="ficha" to={p.a} viewTransition>{p.t}</Link>)}{r.parashot.map((p) => <Link key={p.n} className="ficha" to={`/aprender/parasha/${p.n}`} viewTransition>{p.nombre}</Link>)}</div></section>}
        {r.amigos.length > 0 && <section><h2>Amigos</h2><div className="malla angosta">{r.amigos.map((a) => <TarjetaAmigo key={a.id} id={a.id} />)}</div></section>}
        {r.series.length > 0 && <section><h2>Series</h2><div className="malla posters">{r.series.map((s) => <TarjetaSerie key={s.id} s={s} />)}</div></section>}
        {r.videos.length > 0 && <section><h2>Videos</h2><div className="malla">{r.videos.map((v) => <TarjetaVideo key={v.id} v={{ ...v, corto: false }} />)}</div></section>}
        {r.juegos.length > 0 && <section><h2>Juegos</h2><div className="malla">{r.juegos.map((j) => <TarjetaJuego key={j.id} j={j} />)}</div></section>}
      </div>
    </div>
  );
}
