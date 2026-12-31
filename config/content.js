/**
 * =====================================================================
 *  CONFIGURACIÓN DE TEXTOS Y DESEOS
 *  «12 deseos, un nuevo comienzo, nosotros»
 * =====================================================================
 *
 *  Edita cualquier texto, párrafo de la carta o deseo mensual aquí.
 *  No necesitas tocar el código HTML ni los estilos para personalizar
 *  por completo la experiencia.
 */

window.APP_CONTENT = {
  meta: {
    title: "12 deseos, un nuevo comienzo, nosotros",
    dateLabel: "31 · 12 · 2026 → 2027",
    footerNote: "Hecho con todo mi cariño, solo para ti · 2027"
  },

  /** Fecha objetivo del contador regresivo (hora local del dispositivo) */
  countdown: {
    targetYear: 2027,
    targetISO: "2027-01-01T00:00:00",
    /**
     * Si es `true`, muestra un enlace discreto debajo del contador para
     * previsualizar la celebración de medianoche antes de que llegue 2027.
     * Cámbialo a `false` si prefieres ocultarlo antes de enviarla.
     */
    showPreviewCelebrationLink: true
  },

  /** Pantalla inicial (experiencia de apertura) */
  intro: {
    kicker: "31 de diciembre de 2026",
    headline: "Antes de que termine este año, quiero regalarte algo...",
    subtext: "No es algo que puedas guardar en una caja. Es algo que preparé especialmente para ti.",
    cta: "Descubrir mi sorpresa ❤️",
    hint: "Toca para abrir · Puedes activar la música arriba"
  },

  /** Sección I: Para ti */
  forYou: {
    chapter: "I · Para ti",
    title: "Hola, mi amor ❤️",
    message:
      "Hoy no quería dejar pasar la oportunidad de recordarte lo especial que eres para mí. Preparé este pequeño espacio con mucho cariño, porque quería regalarte algo diferente antes de comenzar un nuevo año.",
    whisper: "Cada pantalla guarda una pequeña parte de lo que quiero compartir contigo.",
    nextLabel: "Nuestros recuerdos"
  },

  /** Sección II: Nuestros recuerdos */
  memories: {
    chapter: "II · Nuestros recuerdos",
    title: "Pequeños momentos, grandes recuerdos",
    subtitle: "Pequeños momentos que significan mucho.",
    hint: "Toca cualquier fotografía para verla con más detalle",
    nextLabel: "Abrir mi carta"
  },

  /** Sección III: Una carta para ti */
  letter: {
    chapter: "III · Una carta para ti",
    title: "Hay algo que quiero decirte...",
    subtitle: "Palabras que quizás no siempre digo, pero que quiero que conozcas.",
    envelopeLabel: "Para ti",
    envelopePrompt: "Toca el sello para abrir la carta",
    /**
     * Cada elemento del arreglo es un párrafo de la carta.
     * Puedes agregar, quitar o editar párrafos libremente.
     */
    paragraphs: [
      "No sé si alguna vez te he dicho con suficientes palabras lo bonito que es tenerte en mi vida.",
      "A veces no hacen falta grandes acontecimientos para encontrar felicidad. También está en esos pequeños momentos, en una conversación, una sonrisa, un abrazo o simplemente saber que podemos compartir un ratito juntos.",
      "Quiero agradecerte por los momentos que hemos compartido y por formar parte de mi historia.",
      "No sé qué nos traerá el futuro, pero deseo que sigamos construyendo recuerdos, aprendiendo el uno del otro y encontrando motivos para sonreír juntos.",
      "Esta noche quería recordarte que eres alguien especial para mí."
    ],
    signature: "Con mucho cariño, para ti. ❤️",
    nextLabel: "Descubrir los 12 deseos"
  },

  /** Sección IV: 12 deseos para 2027 */
  wishesSection: {
    chapter: "IV · 12 deseos para 2027",
    title: "12 meses, 12 deseos y muchas historias por vivir",
    subtitle: "12 meses · 12 oportunidades de crear recuerdos",
    hint: "Toca cada mes para revelar su deseo",
    allOpenedMessage: "Has descubierto los 12 deseos. Ahora solo nos queda vivirlos juntos.",
    nextLabel: "Un nuevo comienzo"
  },

  /**
   * Lista editable de los 12 deseos.
   * `icon` acepta: spark, heart, compass, blossom, leaf, sun,
   *                star, smile, feather, infinity, candle, crown
   */
  wishes: [
    {
      month: "ENERO",
      short: "ENE",
      number: "01",
      icon: "spark",
      text: "Que nunca nos falten motivos para sonreír.",
      note: "Un comienzo ligero y lleno de calma."
    },
    {
      month: "FEBRERO",
      short: "FEB",
      number: "02",
      icon: "heart",
      text: "Que sigamos descubriendo nuevas maneras de querernos.",
      note: "Con paciencia, ternura y detalles sencillos."
    },
    {
      month: "MARZO",
      short: "MAR",
      number: "03",
      icon: "compass",
      text: "Vivir una aventura juntos.",
      note: "Sin importar el destino, solo ir contigo."
    },
    {
      month: "ABRIL",
      short: "ABR",
      number: "04",
      icon: "blossom",
      text: "Crear recuerdos que algún día nos hagan sonreír.",
      note: "De esos que se quedan guardados en el corazón."
    },
    {
      month: "MAYO",
      short: "MAY",
      number: "05",
      icon: "leaf",
      text: "Aprender a comprendernos cada día mejor.",
      note: "Escuchándonos siempre con cariño."
    },
    {
      month: "JUNIO",
      short: "JUN",
      number: "06",
      icon: "star",
      text: "Compartir momentos inesperados.",
      note: "Los planes sin aviso suelen ser los más bonitos."
    },
    {
      month: "JULIO",
      short: "JUL",
      number: "07",
      icon: "sun",
      text: "Seguir apoyándonos en nuestros sueños.",
      note: "Celebrando cada paso que demos."
    },
    {
      month: "AGOSTO",
      short: "AGO",
      number: "08",
      icon: "smile",
      text: "Regalarte muchas sonrisas.",
      note: "Incluso en los días más tranquilos o largos."
    },
    {
      month: "SEPTIEMBRE",
      short: "SEP",
      number: "09",
      icon: "feather",
      text: "Disfrutar de los pequeños detalles.",
      note: "Una mirada, un mensaje, una tarde compartida."
    },
    {
      month: "OCTUBRE",
      short: "OCT",
      number: "10",
      icon: "infinity",
      text: "Seguir construyendo nuestra historia.",
      note: "A nuestro ritmo, página a página."
    },
    {
      month: "NOVIEMBRE",
      short: "NOV",
      number: "11",
      icon: "candle",
      text: "Agradecer todo lo bonito que hemos vivido.",
      note: "Valorar el camino recorrido hasta aquí."
    },
    {
      month: "DICIEMBRE",
      short: "DIC",
      number: "12",
      icon: "crown",
      text: "Llegar al final del año con nuevos recuerdos y más razones para elegirnos.",
      note: "Y volver a brindar juntos."
    }
  ],

  /** Sección V: Un nuevo comienzo (Contador / Celebración 2027) */
  newYear: {
    chapter: "V · Un nuevo comienzo",
    beforeTitle: "La cuenta regresiva hacia nuestro 2027",
    beforeSubtitle: "Cada segundo nos acerca a un nuevo capítulo para nosotros.",
    beforeFootnote: "Según la hora local de tu dispositivo",
    previewButton: "Ver cómo se sentirá la medianoche ✨",
    backToCountdownButton: "Volver al contador en vivo",
    celebrationYear: "2027",
    celebrationTitle: "¡Feliz Año Nuevo, mi amor!",
    celebrationMessage:
      "Que este nuevo año nos regale momentos inolvidables, nuevas experiencias y muchas razones para seguir sonriendo juntos.",
    sparkleButton: "Lanzar más destellos",
    nextLabel: "Una última sorpresa"
  },

  /** Sección VI: Sorpresa final */
  final: {
    chapter: "VI · Siempre nosotros",
    quote:
      "Entre todos los deseos que podría pedir para este nuevo año, hay uno que me gustaría conservar: seguir compartiendo momentos contigo.",
    thanks: "Gracias por ser parte de mi historia. ❤️",
    replayButton: "Volver a vivir esta sorpresa"
  }
};
