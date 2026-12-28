// Agrega al catálogo un video del canal. Uso: npm run video -- <enlace de YouTube>
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const CANAL = 'torahkidspuppets';
const FIESTAS = ['rosh-hashana', 'yom-kipur', 'sucot', 'simjat-tora', 'januca', 'tu-bishvat', 'purim', 'pesaj', 'lag-baomer', 'shavuot', 'shabat'];
const AMIGOS = ['yosef', 'keter', 'arush', 'avraham', 'benny', 'aharon', 'ezra'];

export function idDe(enlace) {
  if (/^[\w-]{11}$/.test(enlace)) return enlace;
  try {
    const u = new URL(enlace);
    if (!/(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(u.hostname)) return null;
    const id = u.hostname.endsWith('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v') ?? u.pathname.match(/\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
    return /^[\w-]{11}$/.test(id ?? '') ? id : null;
  } catch { return null; }
}
const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** "Parashat 12 Vaieji" o "Vaiejí en un minuto" → 12. Si no está claro, null. */
export function parashaDe(titulo, parashot) {
  const n = Number(titulo.match(/parash\S*\s+(\d{1,2})\b/i)?.[1]);
  if (n >= 1 && n <= 54) return n;
  const t = ` ${plano(titulo).replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ')} `;
  const hay = parashot.filter((p) => t.includes(` ${plano(p.nombre).replace(/[^a-z\s]/g, ' ')} `));
  return hay.length === 1 ? hay[0].n : null;
}
/** Quita la marca, los hashtags, los emojis y el hebreo que en YouTube van dentro del título. */
export function limpio(t) {
  const partes = t.replace(/#[^\s#]+/g, '').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/[\u0590-\u05FF]+/g, '').split('|')
    .map((x) => x.replace(/\s+/g, ' ').replace(/^[\s-]+|[\s-]+$/g, '')).filter((x) => x && !/^torah kids puppets$/i.test(x));
  return partes[0] ?? t;
}
export function tituloPara(crudo, parasha, corto, parashot) {
  if (parasha && /parash|minuto/i.test(crudo) && parashaDe(crudo, parashot) === parasha && /^(parash\S*\s+)?(\d+\s+)?\S+(\s\S+)?$/i.test(limpio(crudo).replace(/ en un minuto$/i, ''))) {
    const n = parashot[parasha - 1].nombre;
    return corto ? `${n} en un minuto` : n;
  }
  return limpio(crudo);
}
export function opciones(args) {
  const o = { _: [] };
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) o._.push(args[i]);
    else o[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true;
  }
  return o;
}

async function deYouTube(id) {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
  if (r.status === 401 || r.status === 403) throw new Error('Ese video es privado o no permite insertarse. Cámbialo a público u oculto en YouTube Studio.');
  if (!r.ok) throw new Error('YouTube no encuentra ese video. Revisa el enlace.');
  const o = await r.json();
  if (!o.author_url?.toLowerCase().endsWith(`@${CANAL}`)) throw new Error(`Ese video es de «${o.author_name}», no de su canal. TKP+ solo muestra contenido propio.`);
  const html = await fetch(`https://www.youtube.com/watch?v=${id}&hl=es`, { headers: { 'accept-language': 'es' } }).then((x) => x.text()).catch(() => '');
  const s = await fetch(`https://www.youtube.com/shorts/${id}`, { method: 'HEAD', redirect: 'manual' }).catch(() => null);
  let desc = '';
  try { desc = JSON.parse(`"${html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/)[1]}"`).split('\n')[0].replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/\s+/g, ' ').trim(); } catch { /* sin descripción */ }
  // Subtítulos en español subidos por el canal. Los automáticos (kind: asr) no cuentan.
  let cc = false;
  try { cc = JSON.parse(html.match(/"captionTracks":(\[.*?\])/)[1]).some((x) => x.languageCode?.startsWith('es') && x.kind !== 'asr'); } catch { /* no tiene */ }
  return { cc, titulo: o.title, seg: Number(html.match(/"lengthSeconds":"(\d+)"/)?.[1]) || 0, corto: s?.status === 200, desc };
}

async function miniatura(id) {
  for (const n of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const r = await fetch(`https://i.ytimg.com/vi/${id}/${n}.jpg`);
    if (r.ok) return Buffer.from(await r.arrayBuffer());
  }
  throw new Error('No se pudo descargar la miniatura.');
}
/** Color dominante oscurecido, para el ambiente de la pantalla. */
export async function tono(img) {
  const px = await sharp(img).resize(48, 27, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer();
  const grupos = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < px.length; i += 3) {
    const [r, g, b] = px.subarray(i, i + 3);
    const max = Math.max(r, g, b), dif = max - Math.min(r, g, b);
    if (!dif) continue;
    const h = max === r ? ((g - b) / dif + 6) % 6 : max === g ? (b - r) / dif + 2 : (r - g) / dif + 4;
    const e = grupos[Math.floor(h * 2) % 12]; // pesan más los colores vivos
    e[0] += dif; e[1] += r * dif; e[2] += g * dif; e[3] += b * dif;
  }
  const [peso, ...rgb] = grupos.sort((x, y) => y[0] - x[0])[0];
  if (!peso) return '#1e1b23';
  const k = 86 / Math.max(...rgb);
  return '#' + rgb.map((c) => Math.round(Math.max(32, c * k)).toString(16).padStart(2, '0')).join('');
}

async function main() {
  const o = opciones(process.argv.slice(2));
  const raiz = path.resolve(typeof o.destino === 'string' ? o.destino : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const ruta = (f) => path.join(raiz, 'src/data', f);
  const lee = (f) => JSON.parse(fs.readFileSync(ruta(f), 'utf8'));
  const [videos, series, parashot, colores] = ['videos.json', 'series.json', 'parashot.json', 'colores.json'].map(lee);
  const rl = process.stdin.isTTY && !o.si ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;
  const pregunta = async (t, def) => (rl ? (await rl.question(`${t}${def ? ` [${def}]` : ''}: `)).trim() || def : def);
  try {
    const enlace = o._[0] ?? (await pregunta('Pega el enlace de YouTube', ''));
    const id = idDe(enlace ?? '');
    if (!id) throw new Error('Falta un enlace de YouTube válido. Ejemplo: npm run video -- https://youtu.be/XXXXXXXXXXX');
    if (videos.some((v) => v.id === id)) throw new Error('Ese video ya está en TKP+.');
    const previo = o.estreno ? videos.find((v) => v.id === o.estreno && v.proximo) : null;
    if (o.estreno && !previo) throw new Error(`No hay un próximo estreno con ese id. Hay: ${videos.filter((v) => v.proximo).map((v) => v.id).join(', ')}`);

    const yt = await deYouTube(id);
    console.log(`\nEncontrado: ${yt.titulo}\n`);
    const corto = o.corto ? true : yt.corto;
    const p = o.parasha ?? (await pregunta('Número de parashá, 1 a 54 (o «no»)', String(previo?.parasha ?? parashaDe(yt.titulo, parashot) ?? 'no')));
    const parasha = p === 'no' ? null : Number(p);
    if (parasha !== null && !(Number.isInteger(parasha) && parasha >= 1 && parasha <= 54)) throw new Error('La parashá va del 1 al 54.');
    const titulo = o.titulo ?? (await pregunta('Título en TKP+', previo?.titulo ?? tituloPara(yt.titulo, parasha, corto, parashot)));
    if (rl && !o.serie) console.log(`Series: ${series.map((s) => s.id).join(', ')}`);
    const serie = o.serie ?? (await pregunta('Serie', previo?.serie ?? (corto && parasha ? 'parasha-en-un-minuto' : parasha && series.some((s) => s.id === parashot[parasha - 1].libro) ? parashot[parasha - 1].libro : '')));
    if (!series.some((s) => s.id === serie)) throw new Error(`Falta la serie (--serie). Hay: ${series.map((s) => s.id).join(', ')}`);
    const fiesta = o.fiesta ?? previo?.fiesta ?? null;
    if (fiesta && !FIESTAS.includes(fiesta)) throw new Error(`Esa fiesta no existe. Hay: ${FIESTAS.join(', ')}`);
    const quien = String(o.quien ?? (await pregunta(`Quién sale, separados por coma (${AMIGOS.join(', ')})`, previo?.quien.join(',') ?? ''))).split(',').map((x) => plano(x.trim())).filter(Boolean);
    const raro = quien.find((q) => !AMIGOS.includes(q)); if (raro) throw new Error(`No conozco a «${raro}». Hay: ${AMIGOS.join(', ')}`);
    const desc = o.desc ?? (await pregunta('Descripción', previo?.desc ?? yt.desc));
    const seg = Number(o.segundos) || yt.seg;
    if (!seg) throw new Error('YouTube no dio la duración. Agrégala así: --segundos 312');

    const n = corto ? 0 : Number(o.escena ?? (await pregunta('Escena sin letras para la portada: 1, 2 o 3, al 25, 50 o 75 % del video (o «no»)', 'no'))) || 0;
    if (n && ![1, 2, 3].includes(n)) throw new Error('La escena es 1, 2 o 3.');
    const x = Math.min(100, Math.max(0, Number(o.centro ?? 50) || 0)); // dónde está el personaje, de 0 (izquierda) a 100

    const v = { id, titulo, desc: desc ?? '', seg, serie, otras: previo?.otras ?? [], parasha, fiesta, corto, orden: previo?.orden ?? null, quien, vistas: 0, fecha: new Date().toLocaleDateString('sv'), proximo: false, ...(yt.cc ? { cc: true } : {}) };
    console.log('\n' + JSON.stringify(v, null, 1));
    if (o.simular) { console.log('\nSolo era una simulación: no se guardó nada.'); return; }
    if (rl && !/^s/i.test(await pregunta('\n¿Lo agrego? (s/n)', 's'))) { console.log('No se guardó nada.'); return; }

    // Primero las imágenes: si algo falla, el catálogo queda intacto.
    const img = await miniatura(id);
    const m = await sharp(img).metadata();
    const alto = Math.round((m.width * 9) / 16); // quita las franjas negras de las miniaturas 4:3
    const base = await sharp(img).extract({ left: 0, top: Math.max(0, Math.floor((m.height - alto) / 2)), width: m.width, height: Math.min(alto, m.height) }).toBuffer();
    const media = path.join(raiz, 'public/media/video');
    const ancho = Math.round((m.width * 81) / 256); // un corto ocupa la franja central 9:16
    const vertical = await sharp(base).extract({ left: Math.floor((m.width - ancho) / 2), top: 0, width: ancho, height: Math.min(alto, m.height) }).toBuffer();
    await sharp(base).resize(640, 360).webp({ quality: 78 }).toFile(path.join(media, `${id}.webp`));
    if (corto) await sharp(vertical).resize(360, 640).webp({ quality: 80 }).toFile(path.join(media, `${id}-v.webp`));
    else await sharp(base).resize(1280, 720).webp({ quality: 80 }).toFile(path.join(media, `${id}-g.webp`));
    colores[id] = await tono(corto ? vertical : base);
    // La portada grande lleva una escena sin letras: --escena 1, 2 o 3 (al 25, 50 o 75 % del video). Sin ella usa la miniatura.
    const limpia = corto || !n ? null : await (await import('./escenas.mjs')).hacerEscena(raiz, id, { n, x });

    if (previo) videos[videos.indexOf(previo)] = v; else videos.push(v);
    const s = series.find((x) => x.id === serie);
    s.n = videos.filter((x) => (x.serie === s.id || x.otras.includes(s.id)) && !x.proximo).length;
    fs.writeFileSync(ruta('colores.json'), JSON.stringify(colores, null, 1).replace(/^ /gm, ''));
    fs.writeFileSync(ruta('series.json'), JSON.stringify(series, null, 1));
    fs.writeFileSync(ruta('videos.json'), JSON.stringify(videos, null, 1));
    if (limpia) {
      await limpia.guardar();
      const f = path.join(raiz, 'scripts/escenas.json');
      const l = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
      l[id] = { titulo, n, x };
      fs.writeFileSync(f, `{\n${Object.entries(l).map(([k, e]) => ` ${JSON.stringify(k)}: ${JSON.stringify(e)}`).join(',\n')}\n}\n`);
    }
    console.log(`\nListo: «${titulo}» ya está en TKP+.`);
  } finally { rl?.close(); }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main().catch((e) => { console.error(`\n${e.message}`); process.exitCode = 1; });
