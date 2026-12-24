import datos from '../data/calendario.json';
import { FIESTAS, isoLocal, parashot } from './datos';

/* El navegador ya sabe convertir al calendario hebreo; aquí solo se le ponen nombres en español. */
const partes = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
const MESES: Record<string, [string, string]> = {
  tishri: ['tishrei', 'תשרי'], tishrei: ['tishrei', 'תשרי'], heshvan: ['jeshván', 'חשוון'], cheshvan: ['jeshván', 'חשוון'], kislev: ['kislev', 'כסלו'],
  tevet: ['tevet', 'טבת'], shevat: ['shevat', 'שבט'], adar: ['adar', 'אדר'], 'adar i': ['adar I', 'אדר א׳'], 'adar ii': ['adar II', 'אדר ב׳'],
  nisan: ['nisán', 'ניסן'], iyar: ['iyar', 'אייר'], sivan: ['siván', 'סיוון'], tamuz: ['tamuz', 'תמוז'], av: ['av', 'אב'], elul: ['elul', 'אלול'],
};
const UNIDADES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
/** 15 y 16 se escriben ט״ו y ט״ז. */
export const letras = (n: number) => (n === 15 ? 'טו' : n === 16 ? 'טז' : ['', 'י', 'כ', 'ל'][Math.floor(n / 10)] + UNIDADES[n % 10]);

export function fechaHebrea(d: Date) {
  const p = Object.fromEntries(partes.formatToParts(d).map((x) => [x.type, x.value]));
  const dia = Number(p.day); const anio = Number(p.year);
  const [mes, mesHebreo] = MESES[p.month.toLowerCase()] ?? [p.month, ''];
  return { dia, mes, anio, letras: letras(dia), hebreo: `${letras(dia)} ${mesHebreo}`, texto: `${dia} de ${mes} de ${anio}` };
}

/** Mediodía: sumar días nunca cruza un cambio de horario. */
export const dia = (a: number, m: number, d: number) => new Date(a, m, d, 12);
export const mas = (d: Date, n: number) => dia(d.getFullYear(), d.getMonth(), d.getDate() + n);
const deIso = (iso: string) => { const [a, m, d] = iso.split('-').map(Number); return dia(a, m - 1, d); };

export interface Marca { tipo: 'parasha' | 'fiesta' | 'jodesh' | 'lectura'; nombre: string; texto?: string; a?: string }

export const LECTURAS = {
  shekalim: { nombre: 'Shabat Shekalim', texto: 'Se lee que cada persona daba medio shékel para el Santuario.' },
  zajor: { nombre: 'Shabat Zajor', texto: 'Se lee la orden de recordar lo que hizo Amalek.' },
  para: { nombre: 'Shabat Pará', texto: 'Se leen las leyes de la vaca roja.' },
  hajodesh: { nombre: 'Shabat Hajodesh', texto: 'Se leen las palabras de Hashem a Moshé en Egipto, dos semanas antes de la salida.' },
};
const DURA: Record<string, number> = { 'rosh-hashana': 2, sucot: 7, januca: 8, pesaj: 8, shavuot: 2 };
const shabatHasta = (d: Date) => mas(d, -((d.getDay() + 1) % 7));

/** Todo lo que se conoce de cada fecha, calculado una sola vez. */
const marcas = (() => {
  const m = new Map<string, Marca[]>();
  const poner = (d: Date, x: Marca) => { const k = isoLocal(d); m.set(k, [...(m.get(k) ?? []), x]); };
  for (const [vispera, id] of datos.visperas as string[][]) {
    const f = FIESTAS.find((x) => x.id === id)!; const v = deIso(vispera); const n = DURA[id] ?? 1;
    for (let i = 1; i <= n; i++) poner(mas(v, i), { tipo: 'fiesta', nombre: n > 1 ? `${f.nombre}, día ${i}` : f.nombre, texto: f.texto, a: '/aprender/fiestas' });
    if (id === 'sucot') poner(mas(v, 8), { tipo: 'fiesta', nombre: 'Sheminí Atzéret' });
    // Las cuatro lecturas especiales se cuentan desde Purim (14 de adar) y Pésaj (víspera, 14 de nisán).
    if (id === 'purim') { poner(shabatHasta(mas(v, -12)), { tipo: 'lectura', ...LECTURAS.shekalim }); poner(shabatHasta(v), { tipo: 'lectura', ...LECTURAS.zajor }); }
    if (id === 'pesaj') { const h = shabatHasta(mas(v, -13)); poner(h, { tipo: 'lectura', ...LECTURAS.hajodesh }); poner(mas(h, -7), { tipo: 'lectura', ...LECTURAS.para }); }
  }
  for (const [fecha, ...ns] of datos.semanas as [string, ...number[]][]) for (const n of ns) {
    const p = parashot[n - 1]; poner(deIso(fecha), { tipo: 'parasha', nombre: p.nombre, texto: p.resumen, a: `/aprender/parasha/${n}` });
  }
  return m;
})();
const anios = (datos.semanas as [string][]).map((s) => Number(s[0].slice(0, 4)));
/** Fuera de estos años hay fecha hebrea, pero no fiestas ni parashot cargadas. */
export const RANGO = [anios[0], anios[anios.length - 1]] as const;

export function marcasDe(d: Date): Marca[] {
  const l = marcas.get(isoLocal(d)) ?? []; const h = fechaHebrea(d);
  if ((h.dia === 1 && h.mes !== 'tishrei') || h.dia === 30) {
    const mes = h.dia === 1 ? h.mes : fechaHebrea(mas(d, 1)).mes;
    return [...l, { tipo: 'jodesh', nombre: `Rosh Jodesh ${mes}`, texto: 'Empieza un mes nuevo en el calendario judío.' }];
  }
  return l;
}
/** Semanas completas, de domingo a Shabat, que cubren el mes. */
export function cuadricula(a: number, m: number) {
  const ini = dia(a, m, 1); const desde = mas(ini, -ini.getDay());
  const total = Math.ceil((ini.getDay() + new Date(a, m + 1, 0).getDate()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => mas(desde, i));
}
