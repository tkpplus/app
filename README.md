# TKP+

La plataforma de Torah Kids Puppets: ver, jugar y aprender en un solo lugar.

## Usarla

    npm install
    npm run dev       # desarrollo
    npm test          # pruebas; Vercel las corre antes de publicar y si fallan no publica
    npm run revisar   # revisa los dos sitios ya publicados
    npm run build     # versión final en dist/

`dist/` es un sitio estático. `vercel.json` ya redirige todas las rutas a `index.html`.

## Agregar un video nuevo del canal

    npm run video

Pide el enlace y propone título, parashá, serie y descripción; con Enter se acepta lo propuesto. Descarga la miniatura y guarda todo. Después hay que correr `npm run build` y publicar.

También se puede hacer en una sola línea:

    npm run video -- https://youtu.be/XXXXXXXXXXX --serie shabat --quien yosef,keter --si

| Opción | Para qué |
| --- | --- |
| `--titulo`, `--desc`, `--parasha`, `--serie`, `--fiesta`, `--quien` | Dar el dato sin que lo pregunte |
| `--estreno relatos-nitzavim-3` | Sustituir un «Próximamente» por el video ya publicado |
| `--simular` | Ver el resultado sin guardar |
| `--si` | No preguntar nada |

Solo acepta videos públicos u ocultos del canal de Torah Kids Puppets.

## Dónde está cada cosa

| Quiero cambiar | Archivo |
| --- | --- |
| Portada y orden de las filas del inicio | `public/inicio.json` (sin recompilar). `peques` es el inicio de los perfiles para niños chicos |
| Videos | `src/data/videos.json` y sus miniaturas en `public/media/video/<id>.webp`, `<id>-g.webp` (grande) y `<id>-v.webp` (cortos). `<id>-e.webp` es la escena sin letras de las portadas grandes: se elige con `--escena 1`, `2` o `3` al agregar un video, o en `scripts/escenas.json` y luego `node scripts/escenas.mjs <id>` |
| Series | `src/data/series.json` |
| Textos y preguntas de cada parashá | `src/data/parashot.json` tiene `resumen` (corta). Las lecturas para niños, las completas y las preguntas están en `src/data/lecturas.json` |
| Animación de entrada | `src/ui/Entrada.tsx` |
| Pie de página | `src/ui/Pie.tsx` |
| Trivia, berajot y letras | `src/data/trivia.json`, `berajot.ts`, `alefbet.ts` |
| Amigos, juegos y fiestas | `src/lib/datos.ts` |
| Imprimibles | PDF en `public/imprimibles`, lista en `src/data/colorear.json`. Todo se rehace con `scripts/colorear.mjs`; los colores de las estampas están en `scripts/estampas.mjs` |
| Tienda | `src/data/tienda.json`: `titulo`, `texto`, `imagen`, `enlace`. Vacía avisa que los libros vienen en camino |
| Fiestas que visten el inicio | `TRAJES` en `src/lib/festejo.ts`: días que dura y colores de los banderines |
| Colores, letra y espacios | `src/estilos/tokens.css` |

## Lo que conviene saber

- Los PDF de Shabat, Janucá y el cuadernillo de fiestas llevan corregido el orden de dos frases en hebreo de la escena. Si se vuelven a generar desde el material original, hay que corregirlas otra vez.
- Los videos se reproducen desde YouTube. Un video privado no se puede mostrar.
- Los perfiles, la lista y el avance se guardan en el navegador de cada aparato. No hay cuentas ni servidor.
- El calendario de parashot y fiestas (`src/data/calendario.json`) sigue el orden de la diáspora y termina en 2032.
- **Perfiles.** «Familia» muestra todo. «Peques» abre con amigos, juegos y cuentos, lee la versión corta, pregunta antes de seguir después de dos videos y quita los enlaces a otros sitios en el pie y en las lecturas.
- **Subtítulos.** El botón sale en los videos con `"cc": true` en `videos.json`, los que tienen subtítulos en español subidos por el canal. `npm run video` lo detecta al agregar uno nuevo. Si se suben a un video que ya estaba, hay que poner esa línea a mano.
- **Pantalla completa.** El video ocupa toda la pantalla y los controles salen al mover el mouse o tocar: el video se encoge para dejarles lugar sobre su propia luz de fondo. YouTube no permite poner nada encima de su reproductor.
- **Reproductor.** T es modo cine, F pantalla completa, C subtítulos. Los ajustes muestran los demás atajos.
- **Entrada.** Se ve una vez por visita al abrir el inicio. No sale en enlaces directos ni si el aparato pide menos movimiento. Cuadritos que arman las letras, una gota de vidrio y la pantalla que se abre; sin personajes.
- **Parashá completa.** `/aprender/parasha/N` reúne episodio, cuento, micro midrashim y corto. Al abrir cualquiera desde ahí (`/reproducir/ID?parasha=N`) los demás siguen solos. El orden de los relatos es el campo `orden` de cada video y las reglas viven en `src/lib/parasha.ts`.
- **Descripciones.** Cada episodio (`videos.json`) y cada serie (`series.json`) tiene la suya. Una prueba avisa si alguna se repite o trae enlaces.
- **Me gusta.** Se guarda por perfil en este navegador. De ahí salen las filas «Porque te gustó…» y «Porque viste…» (`src/lib/parati.ts`), sin porcentajes.
- **Vista previa.** Al dejar el mouse sobre un video o una serie se reproduce sin sonido (`src/ui/VistaPrevia.tsx`). No sale en táctil, en perfiles de peques ni con movimiento reducido. Se apaga ahí mismo y se vuelve a encender en los ajustes del reproductor.
- **Ver.** La cabecera recomienda un video al azar en cada visita y «Sorpréndeme» pide otro (`sugerir` en `src/lib/parati.ts`, `src/ui/Cartelera.tsx`). Pesan más la parashá de la semana y lo parecido a lo que le gustó al perfil. Los temas van bajo el banner (en celular, sobre la foto) y se mueven con View Transitions. Cada tema muestra un estante por serie: una carátula al azar (`caratulas` en `src/lib/datos.ts`) y sus episodios.
- **Juegos acostados.** En celular y tablet la partida se abre en horizontal: gira la pantalla donde el navegador deja (Android) y si no, gira el juego con CSS (iPhone). Un botón la regresa a vertical (`Partida` en `src/paginas/Jugar.tsx`).
- **Parashá.** La página es un libro abierto (`Hoja` en `Aprender.tsx`, `src/ui/Parasha.tsx`, estilos en `mundos.css`). La palabra nueva con letras hebreas sale de `EN_HEBREO` (`src/lib/datos.ts`).
- **Publicación.** La rama `main` de `tkpplus/app` se publica sola en tkpplus.vercel.app. El sitio anterior (`Torah-Kids-Puppets.github.io`) solo redirige aquí. Las versiones previas de ambos están en la rama `respaldo-2026-12-24` de cada repositorio.
- **Enlaces viejos.** `src/main.tsx` lleva las direcciones de los sitios anteriores a su página nueva.
- **Jugar.** Un juego destacado arriba y los demás en un estante. La versión tipo consola está en `../respaldo version colores 2026-12-23`.
- **Estilos.** `mundos.css` tiene la cartelera y los estantes de Ver, el tablero pastel de Aprender, el Alef-bet, el cristal de los estrenos y el escenario de Nosotros. Los pasteles son variables de `tokens.css`.
- **En producción.** Las imágenes se ven detrás de un cristal empañado (`src/ui/EnProduccion.tsx`). Los próximos estrenos están en `ESTRENOS` (`src/paginas/Ver.tsx`) y los juegos en `enTaller` (`src/lib/datos.ts`).
- **Más información.** El botón de la «i» en cada video abre una ventana sobre la página. Tiene dirección propia (`?info=ID`), así que se puede compartir.
- **Pósters.** Las series y fiestas usan `public/media/poster/ID.webp` (600 × 800). Para cambiar uno, se reemplaza ese archivo.
- **Letras de TKP+.** Son un solo archivo, `public/media/tkpplus.svg`, hecho con la tipografía Fredoka.
- **Vistas al compartir.** Cada página tiene su título, texto y foto para WhatsApp y redes. La lista está en `src/lib/vistas.ts` y `scripts/vistas.ts` las genera en cada `npm run build` (1200 × 630, en `dist/media/compartir`). Un video, parashá o serie nueva sale solo; una sección nueva se agrega a `SECCIONES`.
- **Dibujos coloreados.** Se guardan por perfil (`src/lib/pinturas.ts`) y se borran con él.

## Imágenes ligeras

Si cambias o agregas un retrato (`public/media/elenco`), un cartel (`public/media/poster`) o una comida (`public/media/comida`), corre `node scripts/ligeras.mjs`: hace la versión que se baja en celular. Los textos largos de las parashot están en `src/data/lecturas.json` y solo se bajan al abrir una lectura.

## Revisión semanal

Cada domingo GitHub corre `npm run revisar`: páginas, fotos al compartir, videos de YouTube, PDF, enlaces del sitio del proyecto, direcciones viejas y cuánto le queda al calendario. Si algo falla manda un correo a quien publicó la revisión, y el informe queda en la pestaña Actions del repositorio. Ahí también se puede correr a mano. GitHub apaga estas revisiones si el repositorio pasa 60 días sin cambios; se encienden otra vez con un botón en esa misma pestaña.
