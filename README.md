# «12 deseos, un nuevo comienzo, nosotros»

Experiencia web romántica, interactiva y mobile-first preparada para el 31 de diciembre de 2026 y la llegada de 2027.

No requiere backend, base de datos ni compilación.

## Estructura del proyecto

- `index.html` — Estructura narrativa por capítulos y modales interactivos.
- `assets/styles.css` — Paleta editorial (vino oscuro, rosa empolvado, crema, blanco cálido y dorado), tipografía, animaciones y soporte para `prefers-reduced-motion`.
- `assets/photos/` — Fotografías de la pareja (incluye imágenes editoriales de ejemplo listas para reemplazar).
- `config/content.js` — **Todos los textos editables** (inicio, mensaje inicial, carta completa, los 12 deseos mensuales, contador y cierre).
- `config/photos.js` — **Rutas de fotografías, descripciones y música opcional**.
- `js/particles.js` — Partículas luminosas ambientales y animación de celebración de Año Nuevo (destellos dorados y corazones).
- `js/audio.js` — Reproductor de música opcional (solo se activa al tocar el botón; si aún no has agregado un MP3, reproduce una suave melodía ambiental generada en el navegador).
- `js/app.js` — Transiciones fluidas con Framer Motion (`motion` core), sobre interactivo con escritura progresiva, galería con lightbox, contador regresivo en hora local y gestos táctiles.

## Cómo personalizarla antes de compartirla

1. **Cambiar las fotografías:**
   - Copia tus fotos dentro de `assets/photos/`.
   - Abre `config/photos.js` y actualiza las rutas `src` de `hero`, `gallery` y `final`.
   - También puedes editar los títulos y descripciones de cada recuerdo o añadir más fotos a `gallery`.

2. **Editar la carta y los 12 deseos:**
   - Abre `config/content.js`.
   - Modifica los párrafos dentro de `letter.paragraphs`, la firma `letter.signature` o cualquier deseo dentro de `wishes`.

3. **Música de fondo local (`assets/audio/`):**
   - El reproductor usa exclusivamente `HTMLAudioElement` local (sin iframe ni API de YouTube).
   - Tu audio actual está en `assets/audio/nuestra-cancion.mp4` (solo pista de audio AAC, compatible con Chrome, Android, iPhone Safari y escritorio).
   - Si prefieres usar un archivo MP3, colócalo en `assets/audio/nuestra-cancion.mp3` y actualiza `audio.src` en `config/photos.js`.
   - También conserva una melodía suave de piano (Web Audio API) como alternativa opcional.

4. **Ocultar el enlace de vista previa del contador (opcional):**
   - En `config/content.js`, cambia `countdown.showPreviewCelebrationLink` a `false` antes de enviarla si prefieres que la celebración se revele únicamente al llegar la medianoche de 2027.

## Cómo publicarla como enlace público para el teléfono

Al ser un sitio estático puro, puedes subir la carpeta completa en menos de 1 minuto a:
- **Netlify Drop** (`app.netlify.com/drop`) — arrastra toda la carpeta y obtienes un enlace público instantáneo.
- **GitHub Pages** — sube los archivos a un repositorio y activa Pages en `main / root`.
- **Vercel** — importa el repositorio o sube la carpeta con despliegue estático.
