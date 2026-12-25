/* Cuándo se viste de Shabat la página. Es un adorno: la hora se calcula con la ciudad de la zona horaria, así que nunca se muestra como horario de velas ni de Havdalá. */
export type Fase = 'vispera' | 'shabat' | 'salida';

/** Minutos antes de la puesta del sol del viernes y después de la del sábado. */
export const ANTES = 18, DESPUES = 72;
const CIUDADES: Record<string, [number, number]> = {
  'America/Mexico_City': [19.43, -99.13], 'America/Monterrey': [25.67, -100.31], 'America/Cancun': [21.16, -86.85], 'America/Merida': [20.97, -89.62], 'America/Tijuana': [32.51, -117.04], 'America/Hermosillo': [29.07, -110.96], 'America/Chihuahua': [28.63, -106.08], 'America/Mazatlan': [23.25, -106.41],
  'America/New_York': [40.71, -74.01], 'America/Chicago': [41.88, -87.63], 'America/Denver': [39.74, -104.99], 'America/Phoenix': [33.45, -112.07], 'America/Los_Angeles': [34.05, -118.24], 'America/Toronto': [43.65, -79.38], 'America/Puerto_Rico': [18.47, -66.11],
  'America/Guatemala': [14.63, -90.51], 'America/El_Salvador': [13.69, -89.22], 'America/Tegucigalpa': [14.07, -87.19], 'America/Costa_Rica': [9.93, -84.08], 'America/Panama': [8.98, -79.52], 'America/Havana': [23.11, -82.37], 'America/Santo_Domingo': [18.49, -69.93],
  'America/Bogota': [4.71, -74.07], 'America/Caracas': [10.48, -66.9], 'America/Guayaquil': [-0.18, -78.47], 'America/Lima': [-12.05, -77.04], 'America/La_Paz': [-16.5, -68.15], 'America/Asuncion': [-25.26, -57.58], 'America/Montevideo': [-34.9, -56.16], 'America/Santiago': [-33.45, -70.67], 'America/Argentina/Buenos_Aires': [-34.6, -58.38], 'America/Buenos_Aires': [-34.6, -58.38], 'America/Sao_Paulo': [-23.55, -46.63],
  'Europe/Madrid': [40.42, -3.7], 'Europe/London': [51.51, -0.13], 'Europe/Paris': [48.86, 2.35], 'Europe/Gibraltar': [36.14, -5.35], 'Asia/Jerusalem': [31.78, 35.22],
};
const RAD = Math.PI / 180;
/** Puesta del sol del día (fecha local), con la fórmula de la NOAA; error de un par de minutos. */
export function puestaDelSol(a: number, m: number, d: number, zona: string): Date {
  const c = CIUDADES[zona]; if (!c) return new Date(a, m, d, 18);
  const n = (Date.UTC(a, m, d) - Date.UTC(a, 0, 0)) / 864e5, g = 2 * Math.PI / 365 * (n - 1 + .25);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const h = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(c[0] * RAD) * Math.cos(dec)) - Math.tan(c[0] * RAD) * Math.tan(dec)) / RAD;
  return new Date(Date.UTC(a, m, d) + (720 - 4 * (c[1] - h) - eq) * 6e4);
}

/** Viernes desde el mediodía, Shabat, y desde que sale hasta la medianoche. */
export function fase(ahora = new Date(), zona = Intl.DateTimeFormat().resolvedOptions().timeZone): Fase | null {
  const [a, m, d, dia] = [ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), ahora.getDay()];
  if (dia !== 5 && dia !== 6) return null;
  const sol = puestaDelSol(a, m, d, zona).getTime(), t = ahora.getTime();
  if (dia === 5) return t >= sol - ANTES * 6e4 ? 'shabat' : ahora.getHours() >= 12 ? 'vispera' : null;
  return t < sol + DESPUES * 6e4 ? 'shabat' : 'salida';
}
