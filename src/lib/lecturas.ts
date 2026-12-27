import json from '../data/lecturas.json';
import triviaJson from '../data/trivia.json';
import { type Parasha, type Pregunta, parashot } from './datos';

/** Lo que pesa de cada parashá: la historia entera, el dato, la actividad y las preguntas. No importar desde el inicio ni desde el armazón. */
export interface Lectura extends Parasha {
  texto: string[]; mensaje: string; actividad: string | null; dato: string | null; preguntas: Pregunta[];
  /** Palabra clave de la parashá y lo que significa. */
  palabra?: [string, string];
  /** La historia entera, para quien quiere leer más. `texto` es la versión media y `resumen` la corta. */
  completo: string[];
}
export const lecturas = parashot.map((p, i) => ({ ...p, ...json[i] })) as Lectura[];
export const trivia = triviaJson as { tema: string; preguntas: Pregunta[] }[];

/** La palabra de cada parashá, con letras hebreas. La clave es la transliteración de `palabra` en lecturas.json. */
export const EN_HEBREO: Record<string, string> = {
  Bereshit: 'בראשית', Teivá: 'תיבה', Emuná: 'אמונה', 'Hajnasat Orjim': 'הכנסת אורחים', Jesed: 'חסד', Jésed: 'חסד', Bejorá: 'בכורה', Sulam: 'סולם', Israel: 'ישראל', Ketonet: 'כתונת',
  Jalom: 'חלום', Slijá: 'סליחה', Jazak: 'חזק', Sneh: 'סנה', Makot: 'מכות', Jerut: 'חירות', Shirá: 'שירה', Torá: 'תורה', Tzedek: 'צדק', Tzédek: 'צדק', Mikdash: 'מקדש',
  'Ner Tamid': 'נר תמיד', Shabat: 'שבת', Kavod: 'כבוד', Korbán: 'קרבן', 'Esh Tamid': 'אש תמיד', Kasher: 'כשר', 'Lashón Hará': 'לשון הרע', Teshuvá: 'תשובה', Kipur: 'כיפור',
  Kadosh: 'קדוש', Moadim: 'מועדים', Shemitá: 'שמיטה', Berajá: 'ברכה', Midbar: 'מדבר', Shalom: 'שלום', Menorá: 'מנורה', Tzitzit: 'ציצית', Majlóket: 'מחלוקת', Jok: 'חוק',
  Ohel: 'אוהל', Brit: 'ברית', Néder: 'נדר', Masá: 'מסע', Devarim: 'דברים', Ejad: 'אחד', Todá: 'תודה', Tzedaká: 'צדקה', Bikurim: 'ביכורים', Simjá: 'שמחה',
};
