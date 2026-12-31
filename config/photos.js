/**
 * =====================================================================
 *  CONFIGURACIÓN DE FOTOGRAFÍAS Y MÚSICA
 *  «12 deseos, un nuevo comienzo, nosotros»
 * =====================================================================
 *
 *  Conectado directamente a tus 5 fotografías en la carpeta `img/`:
 *  - img/img1.jpeg
 *  - img/img2.jpeg
 *  - img/img3.jpeg
 *  - img/img4.jpeg
 *  - img/img5.jpeg
 *
 *  Puedes cambiar títulos, frases o `objectPosition` libremente.
 */

window.APP_PHOTOS = {
  /** Fotografía principal de la sección "Para ti" (nosotros dos) */
  hero: {
    src: "img/img4.jpeg",
    alt: "Nosotros dos rodeados de luces y rosas bajo el letrero Tú y Yo",
    caption: "Tú y yo · 2026 → 2027",
    location: "Mi lugar favorito",
    objectPosition: "center 40%"
  },

  /** Galería fotográfica de la sección "Nuestros recuerdos" */
  gallery: [
    {
      id: "recuerdo-1",
      src: "img/img1.jpeg",
      alt: "Brilla siempre",
      title: "Brilla siempre",
      caption: "Con esa luz tan tuya que hace especial cualquier lugar.",
      tag: "Tu esencia",
      objectPosition: "center 18%"
    },
    {
      id: "recuerdo-2",
      src: "img/img2.jpeg",
      alt: "Sonriendo con un ramo de flores amarillas",
      title: "Flores y sonrisas",
      caption: "Que nunca te falten motivos para sonreír así, aunque no sea un día especial.",
      tag: "Un instante bonito",
      objectPosition: "center 22%"
    },
    {
      id: "recuerdo-3",
      src: "img/img3.jpeg",
      alt: "Rodeada de rosas rojas y velas con un corazón que dice Te Amo",
      title: "Mi persona favorita",
      caption: "Un momento para recordar cuánto significas en mi vida.",
      tag: "Con cariño",
      objectPosition: "center 24%"
    },
    {
      id: "recuerdo-4",
      src: "img/img5.jpeg",
      alt: "Nosotros dos abrazados y sonriendo frente a una cortina dorada",
      title: "Siempre juntos",
      caption: "De esos momentos sencillos y felices que siempre da gusto volver a mirar.",
      tag: "Nosotros",
      objectPosition: "center 26%"
    }
  ],

  /** Fotografía de la pantalla de "Sorpresa final" */
  final: {
    src: "img/img4.jpeg",
    alt: "Nosotros dos juntos bajo luces cálidas y el letrero Tú y Yo",
    caption: "Por todo lo que viene · 2027",
    objectPosition: "center 40%"
  },

  /**
   * Música de fondo local (HTMLAudioElement, sin iframe de YouTube).
   * Nunca se reproduce automáticamente sin interacción de ella.
   *
   * - Archivo actual: `assets/audio/nuestra-cancion.mp4`
   *   (copiado de tu archivo local de solo audio AAC / mp4a).
   * - Si prefieres usar un archivo MP3, colócalo en:
   *   `assets/audio/nuestra-cancion.mp3`
   *   y actualiza el campo `src` abajo.
   * - `externalUrl` es solo un enlace opcional para abrir en YouTube.
   */
  audio: {
    src: "assets/audio/nuestra-cancion.mp4",
    volume: 0.42,
    title: "Tu Amor Es Un Sueño",
    artist: "Tercer Cielo",
    note: "Pulsa reproducir para escuchar nuestra canción.",
    externalUrl: "https://www.youtube.com/watch?v=fIyUamxTKxM"
  }
};
