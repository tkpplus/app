export interface Beraja { id: string; nombre: string; para: string; hebreo: string; fonetica: string; significado: string; comidas: string[] }
export const BERAJOT: Beraja[] = [
  { id: 'hamotzi', nombre: 'Hamotzí', para: 'Para el pan', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Hamotzí Léjem Min Haáretz.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, que extrae pan de la tierra.', comidas: ['Jalá', 'Bagel', 'Pan', 'Matzá', 'Pita'] },
  { id: 'mezonot', nombre: 'Mezonot', para: 'Para pasteles, pasta y galletas', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם בּוֹרֵא מִינֵי מְזוֹנוֹת",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Boré Miné Mezonót.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, Creador de especies de alimentos.', comidas: ['Galletas', 'Pastel', 'Pasta', 'Cereal', 'Pretzel'] },
  { id: 'hagafen', nombre: 'Hagafen', para: 'Para el vino y el jugo de uva', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם בּוֹרֵא פְּרִי הַגָּפֶן",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Boré Prí Hagáfen.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, Creador del fruto de la vid.', comidas: ['Vino', 'Jugo de Uva'] },
  { id: 'haetz', nombre: 'Haetz', para: 'Para los frutos del árbol', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם בּוֹרֵא פְּרִי הָעֵץ",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Boré Prí Haétz.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, Creador del fruto del árbol.', comidas: ['Manzana', 'Naranja', 'Almendra', 'Aguacate', 'Uva'] },
  { id: 'haadama', nombre: 'Haadamá', para: 'Para los frutos de la tierra', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם בּוֹרֵא פְּרִי הָאֲדָמָה",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Boré Prí Haadamá.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, Creador del fruto de la tierra.', comidas: ['Pepino', 'Zanahoria', 'Sandía', 'Plátano', 'Fresa'] },
  { id: 'shehakol', nombre: 'Shehakol', para: 'Para todo lo demás', hebreo: "בָּרוּךְ אַתָּה ה' אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם שֶׁהַכֹּל נִהְיָה בִּדְבָרוֹ",
    fonetica: 'Baruj Atá Adon-ai Elo-heinu Mélej Haolám Shehakól Nihiá Bidvaró.', significado: 'Bendito eres Tú Hashem, nuestro Dios, Rey del Universo, que todo fue hecho por Su palabra.', comidas: ['Agua', 'Leche', 'Carne', 'Huevo', 'Dulces', 'Queso'] },
];
/** Cada comida tiene su foto en public/media/comida, con el nombre sin acentos ni espacios. */
export const fotoComida = (c: string) => `/media/comida/${c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-')}.webp`;
