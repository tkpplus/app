# TKP+ en breve

La plataforma de Torah Kids Puppets (TKP): ver, jugar y aprender Torá con títeres, en español, para niños y sus familias. Vive en https://tkpplus.vercel.app. El detalle de cada parte está en `README.md`; aquí va lo que no se debe romper.

## Dos sitios

- **TKP+** (este repositorio): videos, parashá, juegos, berajot, imprimibles.
- **Torah Kids Puppets** (`Torah-Kids-Puppets/torahkidspuppets`, https://torahkidspuppets.vercel.app): presenta el proyecto. Es más sobrio y enlaza aquí.

## Contenido

- Solo videos propios del canal @torahkidspuppets. Nada de listas de TV ni pagos dentro de TKP+.
- No inventar textos religiosos, hebreo, libros, enlaces ni datos de las personas. Si falta algo: «Estamos produciendo algo asombroso para ti».
- No enlazar a sitios de otros como fuente de lectura.
- Privacidad de niños: sin cuentas ni formularios. Todo se guarda en el navegador de cada aparato.
- Los PDF nuevos pueden traer al revés el hebreo de las escenas de Shabat y Janucá: revisarlo antes de publicar.

## Voz

- Español de México, cálido y directo. Frases cortas que entienda un niño, sin infantilizar.
- Escribir Torá, parashá, Shabat, berajá, Hashem, Moshé, Avraham, Yosef. Los amigos: Yosef, Keter, Dr. Avraham, Benny, Aharón, Arush y Ezra.
- Los botones dicen lo que hacen: «Ver episodio», «Leer la historia».

## Diseño

- Fondo casi negro con luz del color de cada video, dorado para la acción principal. Aprender usa pasteles y pergamino.
- Letras: Outfit para todo, Fredoka en lo de niños, Frank Ruhl Libre en hebreo, Fraunces en citas. El logo es `public/media/tkpplus.svg`.
- Colores, tamaños (`--t-*`) y esquinas (`--radio`, `--r-*`) salen de `src/estilos/tokens.css`. No escribir valores nuevos si ya hay uno parecido.
- Donde el sitio escribe texto sobre una foto va la escena sin letras (`escena()`); en listas y tarjetas, la miniatura (`imagenVideo()`).
- Sin emojis como iconos, sin textitos en mayúsculas sobre los títulos, sin puntos medios para separar datos, sin cursivas de adorno.
- Todo se usa con teclado, con el foco visible, botones de 44 px y versión sin movimiento.

## Cambios

- Cambiar solo lo que se pidió. Si se nota a la vista, enseñar capturas de antes y después y esperar el sí antes de publicar.
- La sección Aprender está aprobada como está.
- Probar siempre los perfiles Familia y Peques, en celular (390) y computadora (1366), y en Shabat: `?shabat=vispera`, `?shabat=shabat`, `?shabat=salida`.
- En Shabat no se invita a imprimir ni a comprar.

## Publicar

- `main` se publica sola. Vercel corre antes `npm test`: si algo falla no publica y se queda la versión anterior.
- Antes de subir: `npm test` y `npm run build`. Después: `npm run revisar`, que mira los dos sitios ya en vivo.
- GitHub corre esa misma revisión cada domingo (`.github/workflows/revision.yml`).
- Los dos repositorios son públicos: nunca subir claves, correos ni archivos `.env`.
- Los textos largos de las parashot viven en `src/data/lecturas.json` y no se importan desde el inicio, para que abra rápido. `tests/peso.test.ts` lo cuida.
