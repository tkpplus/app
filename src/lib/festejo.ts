import datos from '../data/calendario.json';
import { FIESTAS, type Fiesta, isoLocal } from './datos';

/** Las fiestas que visten el inicio: los colores de sus banderines y cuántos días duran. Yom Kipur y los días de duelo no llevan adornos. */
const TRAJES: Record<string, { dias: number; colores: string[]; juego?: string }> = {
  'rosh-hashana': { dias: 2, colores: ['#f5c463', '#d94a3e', '#8cc97f'] }, sucot: { dias: 7, colores: ['#8cc97f', '#f5c463', '#ef7b5a'] }, 'simjat-tora': { dias: 1, colores: ['#4668bd', '#f5c463', '#f08fb0'] },
  januca: { dias: 8, colores: ['#5bb8e6', '#f5c463', '#ffffff'], juego: 'laberinto-de-la-luz' }, 'tu-bishvat': { dias: 1, colores: ['#8cc97f', '#f7b6c8', '#c98a52'] }, purim: { dias: 1, colores: ['#a78bdb', '#f5c463', '#f08fb0'] },
  pesaj: { dias: 8, colores: ['#5bb8e6', '#e2cda8', '#d94a3e'] }, 'lag-baomer': { dias: 1, colores: ['#ff9f3f', '#d94a3e', '#ffd24d'] }, shavuot: { dias: 2, colores: ['#f08fb0', '#8cc97f', '#ffffff'] },
};
const ANTES = 10;
export interface Festejo extends Fiesta { colores: string[]; juego?: string; /** Días que faltan para la víspera; cero o menos si ya empezó. */ faltan: number }

/** La fiesta que se acerca (diez días antes) o que se está celebrando. */
export function festejo(hoy = new Date()): Festejo | null {
  const h = Date.parse(`${isoLocal(hoy)}T12:00:00Z`);
  const cerca = (datos.visperas as string[][]).flatMap(([iso, id]) => {
    const t = TRAJES[id]; if (!t) return [];
    const faltan = Math.round((Date.parse(`${iso}T12:00:00Z`) - h) / 864e5);
    return faltan <= ANTES && faltan >= -t.dias ? [{ ...FIESTAS.find((f) => f.id === id)!, colores: t.colores, juego: t.juego, faltan }] : [];
  });
  // Si ya empezó una y viene otra pegada (Sucot y Simjat Torá), va la que se celebra hoy.
  return cerca.sort((a, b) => a.faltan - b.faltan)[0] ?? null;
}
export const cuandoEs = (f: Festejo) => (f.faltan > 1 ? `Empieza en ${f.faltan} días, al ponerse el sol` : f.faltan === 1 ? 'Empieza mañana, al ponerse el sol' : f.faltan === 0 ? 'Empieza hoy, al ponerse el sol' : 'Ya estamos de fiesta');
