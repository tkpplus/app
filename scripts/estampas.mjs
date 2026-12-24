/* Los colores de las estampas. Las coordenadas son de la hoja de la palabra recortada a 880 × 756. */
const PIEL = '#e0b08a', PIEL_K = '#f1c6a6', ROJO = '#a8413f', LENGUA = '#f08d8d', RUBOR = '#f59a8a';
const manos = (c) => [[15, 600, 112, 692, c], [340, 345, 442, 425, c], [428, 455, 492, 556, c]];
const cuerpo = (camisa, pantalon, zapato, brazo = camisa) => [[15, 480, 132, 600, brazo], [262, 425, 430, 580, brazo], [85, 425, 325, 660, camisa], [95, 640, 305, 708, pantalon], [75, 700, 325, 756, zapato]];

/** Cada amigo: `s` son puntos exactos y `z` zonas donde cae el centro de cada pieza. Lo que no aparece queda blanco. */
export const AMIGOS = {
  yosef: { cara: PIEL, bigote: '#5d4132', s: [[205, 265, PIEL], [200, 310, '#cf9a72'], [62, 315, PIEL], [338, 300, PIEL], [200, 470, '#5d4132'], [130, 345, '#5d4132'], [145, 240, '#5d4132'], [240, 235, '#5d4132'], [117, 320, RUBOR], [277, 310, RUBOR], [265, 372, ROJO], [200, 393, LENGUA]],
    z: [[105, 140, 290, 192, '#3f4a7a'], ...manos(PIEL), [30, 170, 105, 485, '#4d3529'], [270, 165, 370, 470, '#4d3529'], ...cuerpo('#5b93c9', '#46506a', '#3b3230')] },
  keter: { cara: PIEL_K, s: [[73, 108, '#f08fb0'], [180, 58, '#f08fb0'], [290, 93, '#f08fb0'], [183, 125, '#5bb8e6'], [195, 240, PIEL_K], [197, 312, '#e6ae8c'], [65, 330, PIEL_K], [328, 320, PIEL_K], [190, 470, '#fff'], [112, 332, RUBOR], [282, 320, RUBOR], [195, 380, ROJO], [175, 405, LENGUA], [195, 545, '#d9536f']],
    z: [[60, 40, 305, 180, '#f8c74a'], ...manos(PIEL_K), [45, 180, 128, 545, '#8a5533'], [270, 180, 342, 505, '#8a5533'], [128, 175, 270, 232, '#8a5533'], [100, 495, 300, 582, '#f4a7b8'], [50, 578, 345, 722, '#f4a7b8'], [95, 715, 300, 756, '#b5485f']] },
  benny: { cara: PIEL_K, s: [[150, 175, '#e0843e'], [70, 250, '#e0843e'], [325, 250, '#e0843e'], [195, 250, PIEL_K], [195, 310, '#e6ae8c'], [72, 320, PIEL_K], [330, 320, PIEL_K], [195, 378, ROJO], [175, 400, LENGUA]],
    z: [[105, 112, 300, 170, '#f3ead8'], ...manos(PIEL_K), [40, 160, 95, 330, '#e0843e'], [305, 160, 370, 330, '#e0843e'], ...cuerpo('#d0524a', '#46506a', '#3b3230')], cuadros: '#8c2a35' },
  arush: { cara: PIEL, bigote: '#3a2c26', s: [[80, 220, '#3a2c26'], [325, 220, '#3a2c26'], [197, 225, PIEL], [195, 303, '#cf9a72'], [65, 290, PIEL], [335, 305, PIEL], [150, 350, '#3a2c26'], [110, 370, ROJO], [195, 390, LENGUA], [195, 548, '#c9ced6'], [195, 625, '#c9ced6']],
    z: [[90, 132, 312, 160, '#f3ead8'], [90, 160, 312, 202, '#c9a24a'], ...manos(PIEL), [85, 533, 320, 563, '#f8d23c'], [85, 606, 320, 642, '#f8d23c'], ...cuerpo('#5a5d6e', '#5a5d6e', '#3b3230')] },
  aharon: { cara: PIEL, bigote: '#3a2c26', s: [[75, 235, '#3a2c26'], [320, 240, '#3a2c26'], [195, 245, PIEL], [195, 310, '#cf9a72'], [62, 320, PIEL], [335, 315, PIEL], [160, 350, '#3a2c26'], [120, 390, ROJO], [195, 390, LENGUA]],
    z: [...manos(PIEL), [150, 440, 250, 512, '#de463e'], [95, 655, 305, 708, '#6b7686'], [75, 700, 325, 756, '#3b3230']] },
  ezra: { cara: PIEL, s: [[195, 215, '#223a6e'], [185, 105, '#f8c74a'], [210, 155, '#f8c74a'], [75, 240, '#3a2c26'], [335, 240, '#3a2c26'], [195, 250, PIEL], [195, 315, '#cf9a72'], [65, 305, PIEL], [333, 320, PIEL], [195, 370, ROJO], [170, 393, LENGUA], [195, 560, '#2f4f92'], [195, 478, '#2f4f92'], [248, 550, '#f8c74a'], [195, 640, '#f8c74a']],
    z: [[45, 60, 370, 202, '#3a62b0'], [300, 202, 360, 285, '#3a2c26'], [45, 202, 100, 285, '#3a2c26'], ...manos(PIEL), [85, 622, 325, 648, '#3b3230'], ...cuerpo('#9cc7ee', '#2f4f92', '#3b3230')] },
  avraham: { cara: PIEL, s: [[150, 170, '#3a2c26'], [75, 250, '#3a2c26'], [325, 250, '#3a2c26'], [197, 250, PIEL], [195, 305, '#cf9a72'], [62, 300, PIEL], [333, 315, PIEL], [195, 365, ROJO], [170, 392, LENGUA], [195, 570, '#c8353a'], [195, 478, '#c8353a'], [265, 555, '#aab4c0']],
    z: [[125, 122, 280, 162, '#39415a'], ...manos(PIEL), [95, 655, 305, 708, '#566178'], [75, 700, 325, 756, '#3b3230']] },
};

const MADERA = ['#c98a52', '#dca468', '#b87a45'], FUEGO = ['#ff9f3f', '#ffd24d', '#ef6a3a', '#a8754a'], ORO = ['#f5c242'], OVEJA = ['#ffffff', '#8a6a58'], TORA = ['#4668bd', '#f5c242', '#f5c242', '#c98a52'];
const GRIS = ['#b8aa9e', '#d8ccc2'], PIEDRA = ['#e2cda8', '#eddcc0', '#d3ba92'];
/** El objeto de cada hoja, de la pieza más grande a la más chica. `s` fija puntos exactos: caras, manos y barbas. */
export const OBJETOS = {
  bereshit: { c: ['#ffcf4a', '#ff9f3f'] }, noaj: { c: MADERA }, 'lej-leja': { c: ['#ffcf4a'] }, vayera: { c: ['#ef7b5a', '#ffe2a8'] }, 'jaye-sara': { c: ['#c98a52', ...GRIS] },
  toledot: { c: ['#7a8494', '#ff9f3f', '#ffd24d', '#a8754a'] }, vayetze: { c: MADERA }, vayishlaj: { c: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#7cc68d'] },
  vayeshev: { s: [[660, 228, PIEL_K], [462, 345, PIEL_K], [858, 345, PIEL_K], [600, 200, '#8a5533'], [728, 200, '#8a5533']] },
  miketz: { c: ['#d9a074', '#f1e0cf'] }, vayigash: { s: [[582, 262, PIEL_K], [461, 250, PIEL_K], [742, 256, PIEL], [861, 250, PIEL], [735, 350, '#6a5140'], [525, 240, '#8a5533']] },
  vayeji: { s: [[660, 228, PIEL], [465, 350, PIEL], [860, 350, PIEL], [640, 380, '#d6d1cb']] },
  shemot: { c: MADERA, s: [[590, 300, PIEL_K], [760, 330, '#9fd3f2']] }, vaera: { c: ['#7cc68d'] }, bo: { c: ['#f0d9a8'] }, beshalaj: { c: ['#5bb8e6', '#8fd3f2', '#ff9f3f'] }, yitro: { c: TORA },
  mishpatim: { c: ['#b8aa9e', '#e07a5f', '#b8aa9e', '#d8ccc2'] }, teruma: { c: ORO }, tetzave: { m: ['#5bb8e6', '#ef7b5a', '#7cc68d', '#a78bdb', '#f08fb0'], c: ['#f5c242'] }, 'ki-tisa': { c: ['#b9c6d4', '#d5dde6'] },
  vayakhel: { c: ORO }, tzav: { c: FUEGO }, shemini: { c: OVEJA }, tazria: { c: MADERA, s: [[745, 290, PIEL_K], [560, 300, '#9fd3f2'], [615, 325, '#f08fb0']] },
  'ajare-mot': { c: ['#ffffff'], s: [[662, 150, PIEL], [662, 200, PIEL], [485, 185, PIEL], [838, 185, PIEL]] }, kedoshim: { c: ['#ef6a7a'] }, behar: { c: ['#f0c04a', '#e0a93a'] }, bejukotai: { c: ['#ffffff', '#5bb8e6'] },
  bamidbar: { c: ['#5bb8e6', '#ffffff'] }, naso: { c: [PIEL] }, behaaloteja: { m: ['#fff3d0', '#ffb84d', '#f5c242'] }, shelaj: { m: ['#9b6bd0', '#b58be0', '#8758bd'] }, koraj: { m: ['#f7b6c8', '#8cc97f', '#ffd24d'] },
  jukat: { c: ['#d98a5a', '#f0c08a'] }, balak: { c: GRIS }, pinjas: { s: [[660, 165, PIEL_K], [485, 185, PIEL_K], [838, 185, PIEL_K]] }, ekev: { c: ['#d9403a'] }, shofetim: { c: ORO }, vayelej: { c: ['#f9efd6', '#c98a52'] },
  'ki-tetze': { c: ['#c98a52', '#ffcf4a', '#5bb8e6', '#ef7b5a', '#dca468'] }, nitzavim: { s: [[628, 250, PIEL_K], [505, 270, PIEL_K], [752, 270, PIEL_K]] },
  haazinu: { c: ['#a8754a', '#c99a6a'] }, shabat: { c: ['#e0a04a', '#eab868', '#d08f3c'] }, 'rosh-hashana': { c: ['#d8b07a', '#f0d9b0'] }, 'yom-kipur': { c: ['#ef6a7a'] },
  sucot: { m: ['#6fb36a', '#8cc97f', '#5a9c58'] }, 'simjat-tora': { c: TORA }, 'tu-bishvat': { m: ['#f7b6c8', '#ffffff'], c: ['#8cc97f', '#b07a4c'] }, 'lag-baomer': { c: FUEGO }, shavuot: { c: ['#fff3d0', '#f0cf8a', '#ef6a7a'] },
  'tisha-beav': { m: PIEDRA }, 'rosh-jodesh': { c: ['#ffcf4a'] }, 'shabat-shekalim': { c: ['#c9d0d8', '#e6eaee'] }, 'shabat-zajor': { c: TORA }, 'shabat-para': { c: ['#d94a3e'] }, 'shabat-hagadol': { c: OVEJA },
  'pesaj-sheni': { c: ['#f0d9a8'] }, 'shabat-jazon': { c: [...PIEDRA, '#f5c242'] }, 'shabat-najamu': { c: ['#ef6a7a', '#ffd0d6'] },
};
/** Quién saluda en cada hoja, de la 1 a la 77: Yosef, Keter, Benny, aRush, aHaron, Ezra, Avraham. */
export const QUIEN = 'YKYKKBBRYAHYKAHKYEAKYKEYREABEYYBKYHRBRKBKEAYBHBEEKYAKYKBHEYKYKHBHYAHKREAAHRKH';
export const LETRA = { Y: 'yosef', K: 'keter', B: 'benny', R: 'arush', H: 'aharon', E: 'ezra', A: 'avraham' };
