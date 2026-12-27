import { Fragment, type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, Eraser, Grid3x3, Paintbrush, Printer, Undo2 } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { type Dibujo, GRUPOS, type Hoja, cuantasHojas, dibujo, dibujoDeParasha, dibujos, estampa, hoja, hojasDe, mini, pdfSemana, pintarZona } from '../lib/colorear';
import { EN_HEBREO, LIBROS, amigos, fechaLarga, parashot, retrato, semana } from '../lib/datos';
import { TOTAL, cuantas, estampasDe } from '../lib/estampas';
import { usePerfil } from '../lib/perfil';
import { clavePintura } from '../lib/pinturas';
import { usarShabat } from '../lib/shabat';
import { Letras, Unir } from '../ui/Hojas';
import { usarAmbiente } from '../ui/Portada';
import { tono } from '../ui/Tarjetas';
import { NoEncontrado } from './NoEncontrado';
import { Descanso } from '../ui/Descanso';

/* ---------- Para imprimir ---------- */
function Papel({ d }: { d: Dibujo }) {
  return (
    <li className="papel-dibujo">
      <Link to={`/aprender/pintar/${d.id}`} viewTransition><img src={mini(d.id)} alt="" loading="lazy" width="420" height="544" /><strong>{d.nombre}</strong><span>{d.escena}</span></Link>
      <a className="icono" href={d.pdf} target="_blank" rel="noreferrer" aria-label={`Imprimir ${d.nombre} (PDF)`}><Printer size={20} /></a>
    </li>
  );
}
const DESCANSO = 'Shabat Shalom. En Shabat descansamos de imprimir; los botones vuelven cuando termine.';
export function Imprimibles() {
  usarAmbiente('#2c5a78');
  const [q, setQ] = useSearchParams();
  const s = semana();
  const ns = s?.parashot.map((p) => p.n) ?? [1];
  const hoy = dibujoDeParasha(ns[0]);
  const g = Number(q.get('de')) || hoy.grupo;
  const grupo = GRUPOS.find((x) => x.g === g) ?? GRUPOS[0];
  const l = dibujos.filter((d) => d.grupo === grupo.g);
  const shabat = usarShabat() === 'shabat';
  return (
    <div className="pagina infantil">
      {shabat ? <Descanso titulo="Hoy la impresora descansa">Benny cambió la impresora por un buen libro. Los dibujos para imprimir vuelven cuando termine Shabat.</Descanso> : <div className="mesa-papel">
        <div>
          <h1>Para imprimir y colorear</h1>
          <p>El dibujo de {hoy.nombre} es el de este Shabat. Cada fecha trae al menos cinco hojas: la escena, un retrato, la palabra en hebreo, un juego de unir y sopas de letras. Las respuestas van al final del PDF de cada grupo.</p>
          <div className="acciones"><Link className="boton oro" to={`/aprender/pintar/${hoy.id}`} viewTransition><Paintbrush size={20} />Colorear aquí</Link><Link className="boton" to={`/aprender/pintar/${hoy.id}?hoja=letras`} viewTransition><Grid3x3 size={20} />Sopa de letras</Link><a className="boton" href={pdfSemana(ns)} target="_blank" rel="noreferrer"><Printer size={20} />Imprimir las {cuantasHojas(ns)} hojas</a></div>
        </div>
        <div className="hojas" aria-hidden><img src={hoja(hoy.id, 2)} alt="" width="1224" height="1584" /><img src={hoja(hoy.id)} alt="" width="1224" height="1584" /></div>
      </div>}
      <Link className="pergamino aviso-shabat" to="/aprender/shabat" viewTransition><img src={retrato('yosef')} alt="" /><span><strong>La hoja de Shabat</strong>El resumen y las preguntas de {hoy.nombre} para la mesa, con todas sus hojas</span><Printer size={26} /></Link>
      <div className="fichas" role="group" aria-label="Elegir dibujos">{GRUPOS.map((x) => <button key={x.g} className="ficha" aria-pressed={x.g === grupo.g} onClick={() => setQ({ de: String(x.g) }, { replace: true, preventScrollReset: true })}>{x.nombre}</button>)}</div>
      <div className="de-grupo"><h2>{grupo.nombre}</h2><a className="boton" href={`/imprimibles/${grupo.cuaderno}.pdf`} target="_blank" rel="noreferrer"><Download size={20} />Las {l.reduce((a, d) => a + hojasDe(d.id).length, 0)} hojas en un PDF</a></div>
      <ul className="papeles" key={grupo.g}>{l.map((d) => <Papel key={d.id} d={d} />)}</ul>
    </div>
  );
}

/* ---------- Pintar en la pantalla ---------- */
const COLORES: [string, string][] = [
  ['Rojo', '#e5484d'], ['Naranja', '#ff9440'], ['Amarillo', '#ffd23f'], ['Verde claro', '#a6d96a'], ['Verde', '#3d9a50'], ['Celeste', '#8fd3f2'], ['Azul', '#3a77c9'], ['Morado', '#8a5cc4'],
  ['Rosa', '#f79ac0'], ['Durazno', '#f1c6a6'], ['Canela', '#d09a6c'], ['Café', '#7d4f30'], ['Gris', '#a9adb5'], ['Negro', '#33323a'], ['Blanco', '#ffffff'],
];
const aNumero = (h: string) => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
type Toque = [x: number, y: number, color: number];
const guardados = (k: string): Toque[] => { try { const l = JSON.parse(localStorage.getItem(k) ?? '[]'); return Array.isArray(l) ? l.filter((t) => Array.isArray(t) && t.length === 3 && t.every(Number.isInteger) && COLORES[t[2]]) : []; } catch { return []; } };

export function Pintar() {
  usarAmbiente('#2c5a78');
  const d = dibujo(useParams().id);
  const perfil = usePerfil().id;
  const nav = useNavigate();
  const [q, setQ] = useSearchParams();
  const suyas = HOJAS.filter(([, , n]) => d && hojasDe(d.id).includes(n));
  const [cual, , num] = suyas.find(([k]) => k === q.get('hoja')) ?? HOJAS[0];
  useEffect(() => { if (d) document.title = `${d.nombre} para colorear y jugar | TKP+`; return () => { document.title = 'TKP+ | Torah Kids Puppets'; }; }, [d]);
  if (!d) return <NoEncontrado que="Ese dibujo" />;
  const juego = cual === 'unir' || cual === 'letras';
  return (
    <div className={`pagina infantil pintar ${juego ? 'de-juego' : ''}`}>
      <header><button className="icono" aria-label="Volver" onClick={() => (history.state?.idx ? nav(-1) : nav('/aprender/imprimibles'))}><ArrowLeft size={24} /></button><h1>{d.nombre}</h1>
        <div className="fichas" role="group" aria-label="Qué hoja">{suyas.map(([k, t]) => <button key={k} className="ficha" aria-pressed={k === cual} onClick={() => setQ(k === 'escena' ? {} : { hoja: k }, { replace: true, preventScrollReset: true })}>{t}</button>)}</div>
        {juego && <a className="boton" href={d.pdf} target="_blank" rel="noreferrer"><Printer size={20} />Imprimir las {hojasDe(d.id).length} hojas</a>}</header>
      {cual === 'unir' ? <Unir key={d.id} d={d} /> : cual === 'letras' ? <Letras key={d.id} d={d} /> : <Lienzo key={`${perfil}${d.id}${cual}`} d={d} n={num} perfil={perfil} />}
    </div>
  );
}
const HOJAS = [['escena', 'La escena', 1], ['otra', 'Otra escena', 6], ['retrato', 'El retrato', 2], ['palabra', 'La palabra', 5], ['unir', 'Une', 3], ['letras', 'Sopa de letras', 4]] as const;
function Lienzo({ d, n, perfil }: { d: Dibujo; n: Hoja; perfil: string }) {
  const clave = clavePintura(perfil, d.id, n);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const papel = useRef<{ raya: Uint8Array; capa: Uint32Array; w: number; h: number } | null>(null);
  const [toques, setToques] = useState<Toque[]>(() => guardados(clave));
  const [color, setColor] = useState(5);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando');
  const [seguro, setSeguro] = useState(false);

  const mostrar = useCallback(() => {
    const p = papel.current, c = lienzo.current?.getContext('2d'); if (!p || !c) return;
    const im = c.createImageData(p.w, p.h); const o = im.data; const capa = new Uint8Array(p.capa.buffer);
    for (let i = 0, j = 0; i < p.raya.length; i++, j += 4) { const r = p.raya[i]; o[j] = capa[j] * r / 255; o[j + 1] = capa[j + 1] * r / 255; o[j + 2] = capa[j + 2] * r / 255; o[j + 3] = 255; }
    c.putImageData(im, 0, 0);
  }, []);
  const repetir = useCallback((l: Toque[]) => { const p = papel.current!; p.capa.fill(0xffffffff); for (const [x, y, k] of l) pintarZona(p.raya, p.capa, p.w, p.h, x, y, aNumero(COLORES[k][1])); mostrar(); }, [mostrar]);
  useEffect(() => {
    let vivo = true; const im = new Image();
    im.onload = () => {
      if (!vivo || !lienzo.current) return;
      const c = lienzo.current; c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0);
      const px = x.getImageData(0, 0, c.width, c.height).data; const raya = new Uint8Array(c.width * c.height);
      for (let i = 0; i < raya.length; i++) raya[i] = px[i * 4];
      papel.current = { raya, capa: new Uint32Array(raya.length), w: c.width, h: c.height };
      repetir(guardados(clave)); setEstado('listo');
    };
    im.onerror = () => vivo && setEstado('error');
    im.src = hoja(d.id, n);
    return () => { vivo = false; };
  }, [clave, d.id, n, repetir]);

  const guardar = (l: Toque[]) => { setToques(l); setSeguro(false); try { if (l.length) localStorage.setItem(clave, JSON.stringify(l)); else localStorage.removeItem(clave); } catch { /* sin espacio o modo privado: se pinta igual */ } };
  const tocar = (e: MouseEvent<HTMLCanvasElement>) => {
    const p = papel.current; if (!p) return;
    const r = e.currentTarget.getBoundingClientRect(); const cx = Math.round((e.clientX - r.left) / r.width * p.w), cy = Math.round((e.clientY - r.top) / r.height * p.h);
    // Un dedo cae seguido sobre la línea: se busca el hueco más cercano.
    for (const [dx, dy] of [[0, 0], [0, -7], [7, 0], [0, 7], [-7, 0], [10, -10], [10, 10], [-10, 10], [-10, -10]]) {
      const n = pintarZona(p.raya, p.capa, p.w, p.h, cx + dx, cy + dy, aNumero(COLORES[color][1]));
      if (n > 12) { mostrar(); guardar([...toques, [cx + dx, cy + dy, color]]); return; }
    }
  };
  const bajar = () => lienzo.current?.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${d.id}-tkp.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  return (
    <>
      <div className="atril" aria-busy={estado === 'cargando'}>
        <canvas ref={lienzo} width="1224" height="1584" role="img" aria-label={`Dibujo de ${d.nombre}: ${d.escena}. Toca una parte para pintarla.`} onClick={tocar} />
        {estado === 'error' && <div className="vacio" role="alert"><h2>El dibujo no cargó</h2><p>Revisa tu conexión y vuelve a abrirlo.</p><button className="boton oro" onClick={() => location.reload()}>Volver a abrir</button></div>}
      </div>
      <div className="crayones">
        <div role="group" aria-label="Colores">{COLORES.map(([n, c], i) => <button key={c} aria-label={n} aria-pressed={i === color} style={{ background: c }} onClick={() => setColor(i)} />)}</div>
        <div className="acciones">
          <button className="boton" disabled={!toques.length} onClick={() => { const l = toques.slice(0, -1); repetir(l); guardar(l); }}><Undo2 size={20} />Deshacer</button>
          <button className="boton" disabled={!toques.length} onClick={() => { if (!seguro) { setSeguro(true); return; } repetir([]); guardar([]); }}><Eraser size={20} />{seguro ? 'Sí, borrar todo' : 'Borrar todo'}</button>
          <button className="boton" disabled={estado !== 'listo'} onClick={bajar}><Download size={20} />Guardar imagen</button>
          <a className="boton" href={d.pdf} target="_blank" rel="noreferrer"><Printer size={20} />Imprimir en blanco</a>
        </div>
      </div>
    </>
  );
}

/* ---------- La hoja de Shabat ---------- */
export function HojaShabat() {
  usarAmbiente('#6d4034');
  const [q, setQ] = useSearchParams();
  const s = semana(), shabat = usarShabat() === 'shabat';
  // ?parasha=12 (o 22-23) abre las hojas de otra semana.
  const pedidas = (q.get('parasha') ?? '').split('-').map((n) => parashot[Number(n) - 1]).filter(Boolean);
  const ps = pedidas.length ? pedidas : s?.parashot ?? [parashot[0]];
  const suya = !pedidas.length || q.get('parasha') === s?.parashot.map((p) => p.n).join('-');
  const nombres = ps.map((x) => x.nombre).join(' y '), cuantas = cuantasHojas(ps.map((p) => p.n));
  return (
    <div className="pagina infantil hoja-shabat">
      <div className="cabeza"><h1>La hoja de Shabat</h1><p>{suya && s ? `Este Shabat, ${fechaLarga(s.fecha)}, leemos ${nombres}.` : `Las hojas de ${nombres}.`} Son {cuantas} hojas: el resumen con preguntas para la mesa, la escena para colorear, el retrato, la palabra en hebreo, unir y sopas de letras.</p>
        {shabat && <p className="descanso">{DESCANSO}</p>}
        <div className="acciones"><a className="boton oro" href={pdfSemana(ps.map((p) => p.n))} target="_blank" rel="noreferrer"><Printer size={20} />Imprimir las {cuantas} hojas</a>
          <label className="otra">Otra parashá<select value={suya ? '' : ps[0].n} onChange={(e) => setQ(e.target.value ? { parasha: e.target.value } : {}, { replace: true, preventScrollReset: true })}><option value="">La de esta semana</option>{parashot.map((p) => <option key={p.n} value={p.n}>{p.nombre}</option>)}</select></label></div></div>
      {ps.map((p) => { const d = dibujoDeParasha(p.n); return (
        <Fragment key={p.n}>
          <Mesa p={p} />
          {hojasDe(d.id).map((n) => <img key={n} className="impresa dibujo" src={hoja(d.id, n)} alt={{ 1: `Para colorear: ${d.escena}`, 5: `La palabra de ${d.nombre} con su dibujo`, 6: `Otra escena de ${d.nombre} para colorear`, 2: `Retrato con la palabra de ${d.nombre}`, 3: 'Une el dibujo con su palabra', 4: 'Sopas de letras en español, inglés y hebreo' }[n]} width="1224" height="1584" />)}
        </Fragment>); })}
    </div>
  );
}
/** La hoja de la mesa: resumen, preguntas y palabra de la semana. */
function Mesa({ p }: { p: (typeof parashot)[number] }) {
  const preguntas = p.preguntas.slice(0, 4);
  return (
    <article className="impresa">
      <header><img src="/media/logo.webp" alt="Torah Kids Puppets" width="640" height="572" /><div><h2>{p.nombre}</h2><p>Para la mesa de Shabat</p></div><span className="he" lang="he" dir="rtl">{p.hebreo}</span></header>
      <section><h3>De qué trata</h3>{p.texto.slice(0, 3).map((t, i) => <p key={i}>{t}</p>)}</section>
      <div className="dos">
        {preguntas.length > 0 && <section><h3>Para preguntar en la mesa</h3><ol>{preguntas.map((x) => <li key={x.p}>{x.p}</li>)}</ol></section>}
        <div>
          {p.palabra && <section><h3>Palabra de la semana</h3><p className="gran"><span className="he" lang="he" dir="rtl">{EN_HEBREO[p.palabra[0]]}</span><b>{p.palabra[0]}</b>, {p.palabra[1].charAt(0).toLowerCase() + p.palabra[1].slice(1)}</p></section>}
          {p.actividad && <section><h3>Para hacer en familia</h3><p>{p.actividad}</p></section>}
        </div>
      </div>
      {p.mensaje && <mark>{p.mensaje}</mark>}
      {preguntas.length > 0 && <footer><b>Respuestas:</b> {preguntas.map((x, i) => `${i + 1}. ${x.o[x.r].replace(/\.$/, '')}`).join('; ')}.</footer>}
    </article>
  );
}

/* ---------- El álbum ---------- */
export function Album() {
  usarAmbiente('#4a3a78');
  const p = usePerfil();
  const e = useMemo(() => estampasDe(p), [p]);
  const n = cuantas(e);
  return (
    <div className="pagina infantil album">
      <div className="cabeza"><h1>Mi álbum</h1><p>{n === 0 ? 'Mira un episodio, lee una parashá o contesta su reto, y ganas la primera estampa.' : n === TOTAL ? '¡Lo llenaste! Ya tienes todas las estampas.' : `Ya tienes ${n} de ${TOTAL} estampas. Se ganan viendo episodios, leyendo la parashá o contestando su reto.`}</p>
        <div className="progreso" role="progressbar" aria-label="Estampas" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={n}><i style={{ transform: `scaleX(${n / TOTAL})` }} /></div></div>
      <section><h2>Los amigos</h2><ul className="caras">{amigos.map((a) => <li key={a.id}><Link to={`/amigos/${a.id}`} viewTransition data-falta={!e.amigos.has(a.id) || undefined} style={tono(a.tono)} aria-label={`${a.nombre}${e.amigos.has(a.id) ? '' : ', todavía no la tienes'}`}><img src={retrato(a.id)} alt="" loading="lazy" /><strong>{a.nombre}</strong></Link></li>)}</ul></section>
      {LIBROS.map((l) => (
        <section key={l.id}><h2>{l.nombre}</h2>
          <ul className="estampas">{parashot.filter((x) => x.libro === l.id).map((x) => { const d = dibujoDeParasha(x.n), ya = e.parashot.has(x.n); return <li key={x.n}><Link to={`/aprender/parasha/${x.n}`} viewTransition data-falta={!ya || undefined} aria-label={`${x.nombre}${ya ? '' : ', todavía no la tienes'}`}><img src={estampa(d.id)} alt="" loading="lazy" width="440" height="378" /><strong>{x.nombre}</strong></Link></li>; })}</ul></section>
      ))}
    </div>
  );
}
