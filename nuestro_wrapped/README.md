# Nuestro Wrapped (Estructura modular)

Proyecto web interactivo de una sola página estilo historias / Spotify Wrapped, separado por buenas prácticas en HTML, CSS y JavaScript.

## Estructura de la carpeta
- `index.html` — Estructura HTML semántica y enlaces a los archivos externos (`./css/styles.css` y `./js/app.js`).
- `css/styles.css` — Todos los estilos visuales, degradados aurora, diseño responsivo y animaciones `@keyframes`.
- `js/app.js` — Objeto `CONFIG` editable, motor de historias, pausa al mantener presionado, contador en vivo, barra de nivel y confeti en Canvas 2D.
- `README.md` — Guía rápida de uso y despliegue.

## Cómo editar los datos
Abre `js/app.js` y modifica el objeto `CONFIG` al inicio del archivo:
- `startDateISO`: Fecha y hora exacta del contador (`-05:00` para Colombia).
- `song`: Título, artista, frase y enlace de Spotify.
- `moments`: Los 3 momentos principales.
- `upcomingChapters`: Los 4 capítulos finales.

## Cómo subirlo a Vercel
1. Sube esta carpeta a un repositorio en GitHub.
2. En Vercel, importa el repositorio y haz clic en **Deploy**. No requiere build ni configuración adicional.
