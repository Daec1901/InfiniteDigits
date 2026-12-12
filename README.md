# Nuestro rinconcito 🌸

Sube **todo** el contenido de esta carpeta (respetando las subcarpetas `css/` y `js/`) a donde tengas publicada la página.

## Archivos
- `index.html` – la estructura de las pantallas (solo el HTML).
- `config.js` – dirección y clave de Supabase.
- `css/style.css` – todos los estilos.
- `js/` – el código, un archivo por tema. Se cargan en este orden (el orden importa):

| Archivo | Qué contiene |
|---|---|
| `base.js` | ayudas generales, lista de pantallas y `show()` |
| `sorpresa-html.js` | datos: la página de la Sorpresa 💌 |
| `fotos.js` | datos: fotos del memorama y rompecabezas |
| `audio.js` | música, efectos de sonido y botón 🎵 |
| `sorpresa.js` | candado con código (el código se cambia aquí: `CODE`) |
| `navegacion.js` | rutas, botones de volver y pétalos |
| `rompecabezas.js`, `memorama.js`, `snake.js`, `ninja.js`, `buscaminas.js`, `mariposa.js`, `pacflor.js` | un juego cada uno |
| `gato.js` | Gato en línea + conexión con Supabase |
| `conecta4.js`, `naval.js` | Conecta 4 y Batalla naval |
| `avisos.js` | avisos de revancha / "te toca" |
| `regalo.js` | caja de regalo de bienvenida |
| `main.js` | arranque (siempre el último) |

## Si cambias un archivo
En `index.html`, las líneas `?v=1` (por ejemplo `js/gato.js?v=1`) sirven para que el navegador no use una copia vieja. Si actualizas la página y no ves los cambios, súbele el número (`?v=2`).
