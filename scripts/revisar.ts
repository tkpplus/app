/* Revisa los sitios publicados: páginas, fotos al compartir, videos de YouTube, PDF, direcciones viejas y calendario.
   Uso: npm run revisar. GitHub lo corre cada domingo (.github/workflows/revision.yml) y avisa por correo si algo falla. */
import fs from 'node:fs';
import { publicados, videos } from '../src/lib/datos';
import { vistas } from '../src/lib/vistas';
import calendario from '../src/data/calendario.json';

const TKP = 'https://tkpplus.vercel.app', SITIO = 'https://torahkidspuppets.vercel.app', CANAL = '@torahkidspuppets';
const VIEJAS = ['https://torahkidspuppetsapp.vercel.app', 'https://torah-kids-puppets.github.io'];
const DIAS = 90; // con cuánta anticipación avisar que se acaba el calendario
const fallas: string[] = [], dudas: string[] = [], bien: string[] = [];

/** Pide una dirección hasta tres veces: un tropiezo de la red no es una falla. Devuelve null si nunca contestó. */
async function pedir(url: string, opciones: RequestInit = {}) {
  let r: Response | null = null;
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((x) => setTimeout(x, 1500 * i));
    r = await fetch(url, { ...opciones, signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (r && r.status !== 429 && r.status < 500) return r;
  }
  return r;
}
async function cada<T>(lista: T[], hacer: (x: T) => Promise<void>, juntos = 10) {
  const cola = [...lista];
  await Promise.all(Array.from({ length: juntos }, async () => { while (cola.length) await hacer(cola.shift()!); }));
}
/** Corre una parte y anota si quedó bien. */
async function parte(nombre: string, hacer: () => Promise<void>) {
  const antes = fallas.length;
  await hacer().catch((e) => { fallas.push(`${nombre}: ${e.message}`); });
  if (fallas.length === antes) bien.push(nombre);
}
const archivo = async (url: string, tipo: string) => {
  const r = await pedir(url, { method: 'HEAD' });
  if (!r?.ok || !r.headers.get('content-type')?.includes(tipo)) fallas.push(`No carga ${url} (${r?.status ?? 'sin respuesta'})`);
};
const faltan = (f: string) => (Date.parse(f) - Date.now()) / 864e5;

await Promise.all([
  parte(`${vistas.length} páginas de TKP+ y su foto al compartir`, async () => {
    const fotos = new Set<string>();
    await cada(vistas, async (v) => {
      const r = await pedir(TKP + v.ruta), h = (await r?.text()) ?? '';
      // Una dirección que no existe también contesta: por eso se mira que la página diga ser ella misma.
      if (!r?.ok || !h.includes(`og:url" content="${TKP}${v.ruta}"`)) { fallas.push(`No abre bien ${TKP}${v.ruta} (${r?.status ?? 'sin respuesta'})`); return; }
      const f = h.match(/og:image" content="([^"]+)/)?.[1];
      if (f) fotos.add(f); else fallas.push(`Sin foto para compartir: ${TKP}${v.ruta}`);
    });
    await cada([...fotos], (f) => archivo(f, 'image/'));
  }),
  parte('El programa de TKP+', async () => {
    const h = (await (await pedir(TKP))?.text()) ?? '';
    const piezas = [...h.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(js|css))"/g)];
    if (!piezas.length) fallas.push('El inicio de TKP+ no trae su programa');
    await cada(piezas, (p) => archivo(TKP + p[1], p[2] === 'js' ? 'javascript' : 'css'));
  }),
  parte('Los videos en YouTube', async () => {
    const l = publicados(videos);
    let vistos = 0;
    await cada(l, async (v) => {
      const r = await pedir(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`);
      if (r?.ok) {
        vistos++;
        const o = await r.json() as { author_url?: string };
        if (!o.author_url?.toLowerCase().endsWith(CANAL)) fallas.push(`«${v.titulo}» (${v.id}) ya no es de su canal`);
      } else if (r && [400, 401, 403, 404].includes(r.status)) fallas.push(`«${v.titulo}» (${v.id}) ya no se puede ver: está privado, borrado o no deja insertarse`);
      else dudas.push(`YouTube no contestó por «${v.titulo}» (${v.id})`);
    }, 5);
    if (vistos < l.length / 2) fallas.push(`YouTube solo contestó por ${vistos} de ${l.length} videos. Hay que revisarlos desde la computadora con npm run revisar`);
  }),
  parte('Los PDF para imprimir', async () => {
    await cada(fs.readdirSync('public/imprimibles').filter((f) => f.endsWith('.pdf')), (f) => archivo(`${TKP}/imprimibles/${f}`, 'pdf'));
  }),
  parte('El sitio del proyecto', async () => {
    const mapa = (await (await pedir(`${SITIO}/sitemap.xml`))?.text()) ?? '';
    const paginas = [...mapa.matchAll(/<loc>([^<]+)/g)].map((x) => x[1]);
    if (!paginas.length) fallas.push('El sitio del proyecto no contesta con su mapa');
    const enlaces = new Set<string>();
    await cada(paginas, async (u) => {
      const r = await pedir(u), h = (await r?.text()) ?? '';
      if (!r?.ok || !h.includes('<h1')) { fallas.push(`No abre bien ${u} (${r?.status ?? 'sin respuesta'})`); return; }
      for (const [, e] of h.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) enlaces.add(SITIO + e);
      const datos = h.match(/id="datos-semana">([^<]+)/)?.[1];
      if (datos && faltan(JSON.parse(datos).s.at(-1)[0]) < DIAS) fallas.push('Al sitio del proyecto se le acaban las parashot: hay que actualizar datos.json (ver su README)');
    });
    await cada([...enlaces], async (u) => { const r = await pedir(u, { method: 'HEAD' }); if (!r?.ok) fallas.push(`Enlace roto en el sitio del proyecto: ${u}`); });
  }),
  parte('Las direcciones viejas llevan a TKP+', async () => {
    await cada(VIEJAS, async (u) => { const r = await pedir(u); if (!r?.ok || !(r.url.startsWith(TKP) || (await r.text()).includes(TKP))) fallas.push(`${u} ya no lleva a TKP+`); });
  }),
  parte('La protección de los dos sitios', async () => {
    await cada([TKP, SITIO], async (u) => { const r = await pedir(u); if (r?.headers.get('x-frame-options') !== 'SAMEORIGIN') fallas.push(`${u} perdió su protección (vercel.json)`); });
  }),
  parte('El calendario de TKP+', async () => {
    if (faltan(calendario.semanas.at(-1)![0] as string) < DIAS) fallas.push('A TKP+ se le acaba el calendario: hay que extender src/data/calendario.json');
  }),
]);

const lista = (t: string, l: string[]) => (l.length ? `\n## ${t}\n\n${l.map((x) => `- ${x}`).join('\n')}\n` : '');
const informe = `# ${fallas.length ? `Hay ${fallas.length} ${fallas.length === 1 ? 'cosa' : 'cosas'} por arreglar` : 'Todo está bien'}\n${lista('Por arreglar', fallas)}${lista('No se pudo comprobar', dudas)}${lista('Bien', bien)}`;
console.log(informe);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, informe);
process.exitCode = fallas.length ? 1 : 0;
