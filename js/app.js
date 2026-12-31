/**
 * =====================================================================
 *  LÓGICA PRINCIPAL — «12 deseos, un nuevo comienzo, nosotros»
 *  Experiencia narrativa guiada con Framer Motion (Motion Core)
 * =====================================================================
 */

(function () {
  const CONTENT = window.APP_CONTENT;
  const PHOTOS = window.APP_PHOTOS;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const CHAPTER_ORDER = [
    "intro",
    "para-ti",
    "recuerdos",
    "carta",
    "deseos",
    "ano-nuevo",
    "final"
  ];

  const STORAGE_WISHES_KEY = "deseos_2027_opened_v1";

  // Iconos minimalistas de línea fina para los 12 meses
  const WISH_ICONS = {
    spark: `<path d="M12 2.5L13.9 9.1L20.5 11L13.9 12.9L12 19.5L10.1 12.9L3.5 11L10.1 9.1L12 2.5Z"/>`,
    heart: `<path d="M12 20.2C12 20.2 4.5 15.2 4.5 9.6C4.5 6.9 6.6 4.8 9.2 4.8C10.7 4.8 11.6 5.6 12 6.6C12.4 5.6 13.3 4.8 14.8 4.8C17.4 4.8 19.5 6.9 19.5 9.6C19.5 15.2 12 20.2 12 20.2Z"/>`,
    compass: `<circle cx="12" cy="12" r="8.2"/><polygon points="15.2 8.8 13.2 13.2 8.8 15.2 10.8 10.8 15.2 8.8"/>`,
    blossom: `<circle cx="12" cy="12" r="2.2"/><path d="M12 4.2C13.8 6.4 13.8 8.8 12 9.8C10.2 8.8 10.2 6.4 12 4.2ZM19.8 12C17.6 13.8 15.2 13.8 14.2 12C15.2 10.2 17.6 10.2 19.8 12ZM12 19.8C10.2 17.6 10.2 15.2 12 14.2C13.8 15.2 13.8 17.6 12 19.8ZM4.2 12C6.4 10.2 8.8 10.2 9.8 12C8.8 13.8 6.4 13.8 4.2 12Z"/>`,
    leaf: `<path d="M6 19C6 11 11.2 5.4 19 5C18.6 12.8 13 18 5 18"/><path d="M6 18.5L13 11.5"/>`,
    star: `<path d="M12 3.2L14.5 8.8L20.6 9.3L16 13.3L17.4 19.3L12 16.1L6.6 19.3L8 13.3L3.4 9.3L9.5 8.8L12 3.2Z"/>`,
    sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.8V5.2M12 18.8V21.2M4.8 4.8L6.5 6.5M17.5 17.5L19.2 19.2M2.8 12H5.2M18.8 12H21.2M4.8 19.2L6.5 17.5M17.5 6.5L19.2 4.8"/>`,
    smile: `<circle cx="12" cy="12" r="8.2"/><path d="M8.6 14.2C9.5 15.5 10.7 16.1 12 16.1C13.3 16.1 14.5 15.5 15.4 14.2"/><circle cx="9.2" cy="10" r="0.8" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10" r="0.8" fill="currentColor" stroke="none"/>`,
    feather: `<path d="M19.5 4.5C15 4.5 10.2 7.5 6.8 12.2L5 19L11.8 17.2C16.5 13.8 19.5 9 19.5 4.5Z"/><path d="M5 19L13.5 10.5"/>`,
    infinity: `<path d="M7.8 9.2C5.9 9.2 4.4 10.5 4.4 12C4.4 13.5 5.9 14.8 7.8 14.8C10.5 14.8 13.5 9.2 16.2 9.2C18.1 9.2 19.6 10.5 19.6 12C19.6 13.5 18.1 14.8 16.2 14.8C13.5 14.8 10.5 9.2 7.8 9.2Z"/>`,
    candle: `<path d="M12 4.2C13.4 6 13.8 7.3 12 8.8C10.2 7.3 10.6 6 12 4.2Z"/><rect x="8.8" y="10.2" width="6.4" height="9.2" rx="1.6"/><path d="M6.8 19.4H17.2"/>`,
    crown: `<path d="M4.2 17.5L5.4 8.2L9.6 12L12 6.8L14.4 12L18.6 8.2L19.8 17.5H4.2Z"/>`
  };

  function getIconSvg(name, className) {
    const path = WISH_ICONS[name] || WISH_ICONS.spark;
    return `<svg class="${className || "w-5 h-5"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  // Wrapper de animación compatible con Motion (Framer Motion core) y fallback WAAPI
  function animateEl(target, keyframes, options) {
    const els =
      typeof target === "string"
        ? Array.from(document.querySelectorAll(target))
        : target instanceof NodeList || Array.isArray(target)
        ? Array.from(target)
        : target
        ? [target]
        : [];

    if (!els.length) return;

    const opts = options || {};
    if (reducedMotionQuery.matches) {
      els.forEach((el) => {
        Object.keys(keyframes).forEach((k) => {
          const v = Array.isArray(keyframes[k]) ? keyframes[k][keyframes[k].length - 1] : keyframes[k];
          if (k === "opacity") el.style.opacity = String(v);
          if (k === "transform" || k === "y" || k === "scale") el.style.transform = "none";
        });
      });
      return;
    }

    if (window.Motion && typeof window.Motion.animate === "function") {
      try {
        window.Motion.animate(els, keyframes, {
          duration: opts.duration ?? 0.65,
          delay: opts.delay ?? 0,
          ease: opts.ease ?? opts.easing ?? [0.22, 1, 0.36, 1]
        });
        return;
      } catch (_err) {
        // Fallback abajo
      }
    }

    els.forEach((el, idx) => {
      const opacity = keyframes.opacity;
      const x = keyframes.x;
      const y = keyframes.y;
      const scale = keyframes.scale;
      const startOpacity = Array.isArray(opacity) ? opacity[0] : 1;
      const endOpacity = Array.isArray(opacity) ? opacity[opacity.length - 1] : opacity ?? 1;
      const startX = Array.isArray(x) ? x[0] : 0;
      const endX = Array.isArray(x) ? x[x.length - 1] : 0;
      const startY = Array.isArray(y) ? y[0] : 0;
      const endY = Array.isArray(y) ? y[y.length - 1] : 0;
      const startS = Array.isArray(scale) ? scale[0] : 1;
      const endS = Array.isArray(scale) ? scale[scale.length - 1] : 1;

      const delayVal = typeof opts.delay === "function" ? opts.delay(idx) : (opts.delay || 0);
      el.animate(
        [
          { opacity: startOpacity, transform: `translate3d(${startX}px, ${startY}px, 0) scale(${startS})` },
          { opacity: endOpacity, transform: `translate3d(${endX}px, ${endY}px, 0) scale(${endS})` }
        ],
        {
          duration: (opts.duration ?? 0.65) * 1000,
          delay: delayVal * 1000,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both"
        }
      );
    });
  }

  // Estado de la aplicación
  const state = {
    currentIndex: 0,
    isTransitioning: false,
    openedWishes: loadOpenedWishes(),
    activeWishIndex: null,
    activePhotoIndex: null,
    letterOpened: false,
    letterTyping: false,
    letterTimer: null,
    countdownTimer: null,
    isPreviewingCelebration: false,
    isPastMidnight: false
  };

  function loadOpenedWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_WISHES_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? new Set(arr) : new Set();
    } catch (_e) {
      return new Set();
    }
  }

  function saveOpenedWishes() {
    try {
      localStorage.setItem(STORAGE_WISHES_KEY, JSON.stringify(Array.from(state.openedWishes)));
    } catch (_e) {
      // Sin almacenamiento disponible
    }
  }

  // Referencias DOM
  const ambientCanvas = document.getElementById("ambient-canvas");
  const celebrationCanvas = document.getElementById("celebration-canvas");
  const topProgress = document.getElementById("top-progress");
  const bottomNav = document.getElementById("bottom-nav");
  const navPrevBtn = document.getElementById("nav-prev-btn");
  const navNextBtn = document.getElementById("nav-next-btn");
  const navNextLabel = document.getElementById("nav-next-label");
  const audioToggleBtn = document.getElementById("audio-toggle");
  const audioLabel = document.getElementById("audio-label");
  const musicMiniPanel = document.getElementById("music-mini-panel");
  const musicPanelClose = document.getElementById("music-panel-close");
  const musicPanelHint = document.getElementById("music-panel-hint");
  const musicPlayPauseBtn = document.getElementById("music-play-pause-btn");
  const musicUseSynthBtn = document.getElementById("music-use-synth");
  const musicVolumeSlider = document.getElementById("music-volume");
  const musicVolumeLabel = document.getElementById("music-volume-label");
  const musicProgressWrap = document.getElementById("music-progress-wrap");
  const musicProgressFill = document.getElementById("music-progress-fill");
  const musicTimeCurrent = document.getElementById("music-time-current");
  const musicTimeDuration = document.getElementById("music-time-duration");
  const btnListenSong = document.getElementById("btn-listen-song");
  const btnListenSongLabel = document.getElementById("btn-listen-song-label");
  const softToast = document.getElementById("soft-toast");

  const ambientParticles = new window.AppParticles.AmbientParticles(ambientCanvas);
  const celebrationParticles = new window.AppParticles.CelebrationParticles(celebrationCanvas);

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function syncAudioUi({ playing, mode, hasStarted, isLoading, hasError, errorMessage, volume }) {
    audioToggleBtn.classList.toggle("is-playing", Boolean(playing));
    audioToggleBtn.classList.toggle("is-error", Boolean(hasError));
    audioToggleBtn.setAttribute("aria-pressed", String(Boolean(playing)));

    if (musicMiniPanel) {
      musicMiniPanel.classList.toggle("is-playing", Boolean(playing));
    }
    if (btnListenSong) {
      btnListenSong.classList.toggle("is-playing", Boolean(playing));
      btnListenSong.setAttribute("aria-pressed", String(Boolean(playing)));
    }
    if (musicProgressWrap) {
      musicProgressWrap.classList.toggle("hidden", mode !== "file");
    }
    if (musicUseSynthBtn) {
      musicUseSynthBtn.textContent =
        mode === "synth" ? "Volver a nuestra canción" : "Alternar a melodía de piano suave";
    }
    if (typeof volume === "number" && musicVolumeSlider && musicVolumeLabel) {
      const pct = Math.round(volume * 100);
      if (document.activeElement !== musicVolumeSlider) {
        musicVolumeSlider.value = String(pct);
      }
      musicVolumeLabel.textContent = `${pct}%`;
    }

    if (hasError) {
      audioLabel.textContent = "Sin audio";
      if (musicPlayPauseBtn) musicPlayPauseBtn.textContent = "Reintentar";
      if (btnListenSongLabel) btnListenSongLabel.textContent = "Archivo no disponible";
      if (musicPanelHint) {
        musicPanelHint.textContent = errorMessage || "No se pudo cargar el archivo de audio local.";
      }
      return;
    }

    if (isLoading && !playing) {
      audioLabel.textContent = "Cargando";
      if (musicPlayPauseBtn) musicPlayPauseBtn.textContent = "Cargando…";
      if (btnListenSongLabel) btnListenSongLabel.textContent = "Cargando canción…";
      if (musicPanelHint) musicPanelHint.textContent = "Preparando el audio…";
      return;
    }

    if (playing) {
      audioLabel.textContent = "Sonando";
      if (musicPlayPauseBtn) musicPlayPauseBtn.textContent = "Pausar canción";
      if (btnListenSongLabel) btnListenSongLabel.textContent = "Pausar nuestra canción";
      if (musicPanelHint) {
        musicPanelHint.textContent =
          mode === "synth"
            ? "Melodía suave de piano sonando en bucle."
            : "Reproduciendo nuestra canción en bucle.";
      }
      return;
    }

    audioLabel.textContent = hasStarted ? "Pausada" : "Música";
    if (musicPlayPauseBtn) {
      musicPlayPauseBtn.textContent = hasStarted ? "Reanudar canción" : "Escuchar nuestra canción ❤️";
    }
    if (btnListenSongLabel) {
      btnListenSongLabel.textContent = hasStarted ? "Reanudar nuestra canción" : "Escuchar nuestra canción ❤️";
    }
    if (musicPanelHint) {
      musicPanelHint.textContent = hasStarted
        ? "En pausa. Pulsa para reanudar cuando quieras."
        : PHOTOS.audio.note || "Pulsa reproducir para escuchar nuestra canción.";
    }
  }

  const audioPlayer = new window.RomanticAudioPlayer(PHOTOS.audio, {
    onStateChange: (stateInfo) => {
      syncAudioUi(stateInfo);
    },
    onProgress: ({ currentTime, duration, percent }) => {
      if (musicProgressFill) musicProgressFill.style.width = `${percent}%`;
      if (musicTimeCurrent) musicTimeCurrent.textContent = formatTime(currentTime);
      if (musicTimeDuration) musicTimeDuration.textContent = duration > 0 ? formatTime(duration) : "--:--";
    },
    onError: ({ message }) => {
      if (message) showToast(message);
    }
  });

  let toastTimer = null;
  function showToast(message) {
    softToast.textContent = message;
    softToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      softToast.classList.remove("is-visible");
    }, 2800);
  }

  // Inyección de textos e imágenes desde los archivos de configuración
  function populateContent() {
    document.title = CONTENT.meta.title;

    // Intro
    document.getElementById("intro-kicker").textContent = CONTENT.intro.kicker;
    document.getElementById("intro-headline").textContent = CONTENT.intro.headline;
    document.getElementById("intro-subtext").textContent = CONTENT.intro.subtext;
    document.getElementById("intro-cta").textContent = CONTENT.intro.cta;
    document.getElementById("intro-hint").textContent = CONTENT.intro.hint;

    // Para ti
    document.getElementById("foryou-chapter").textContent = CONTENT.forYou.chapter;
    document.getElementById("foryou-title").textContent = CONTENT.forYou.title;
    document.getElementById("foryou-message").textContent = CONTENT.forYou.message;
    document.getElementById("foryou-whisper").textContent = CONTENT.forYou.whisper;

    const heroPhoto = document.getElementById("hero-photo");
    heroPhoto.src = PHOTOS.hero.src;
    heroPhoto.alt = PHOTOS.hero.alt;
    heroPhoto.style.objectPosition = PHOTOS.hero.objectPosition || "center";
    heroPhoto.addEventListener("error", () => {
      heroPhoto.style.opacity = "0.08";
    });
    document.getElementById("hero-caption").textContent = PHOTOS.hero.caption;

    // Galería
    document.getElementById("memories-chapter").textContent = CONTENT.memories.chapter;
    document.getElementById("memories-title").textContent = CONTENT.memories.title;
    document.getElementById("memories-subtitle").textContent = CONTENT.memories.subtitle;
    document.getElementById("memories-hint").textContent = CONTENT.memories.hint;
    renderGallery();

    // Carta
    document.getElementById("letter-chapter").textContent = CONTENT.letter.chapter;
    document.getElementById("letter-title").textContent = CONTENT.letter.title;
    document.getElementById("letter-subtitle").textContent = CONTENT.letter.subtitle;
    document.getElementById("envelope-label").textContent = CONTENT.letter.envelopeLabel;
    document.getElementById("envelope-prompt").textContent = CONTENT.letter.envelopePrompt;
    document.getElementById("letter-signature").textContent = CONTENT.letter.signature;

    // 12 Deseos
    document.getElementById("wishes-chapter").textContent = CONTENT.wishesSection.chapter;
    document.getElementById("wishes-title").textContent = CONTENT.wishesSection.title;
    document.getElementById("wishes-subtitle").textContent = CONTENT.wishesSection.subtitle;
    document.getElementById("wishes-complete-note").textContent = CONTENT.wishesSection.allOpenedMessage;
    renderWishesGrid();

    // Año Nuevo
    document.getElementById("newyear-chapter").textContent = CONTENT.newYear.chapter;
    document.getElementById("ny-before-title").textContent = CONTENT.newYear.beforeTitle;
    document.getElementById("ny-before-subtitle").textContent = CONTENT.newYear.beforeSubtitle;
    document.getElementById("ny-before-footnote").textContent = CONTENT.newYear.beforeFootnote;
    document.getElementById("ny-year").textContent = CONTENT.newYear.celebrationYear;
    document.getElementById("ny-celebration-title").textContent = CONTENT.newYear.celebrationTitle;
    document.getElementById("ny-celebration-message").textContent = CONTENT.newYear.celebrationMessage;
    document.getElementById("ny-sparkle-label").textContent = CONTENT.newYear.sparkleButton;

    const previewBtn = document.getElementById("preview-celebration-btn");
    const backCdBtn = document.getElementById("back-to-countdown-btn");
    previewBtn.textContent = CONTENT.newYear.previewButton;
    backCdBtn.textContent = CONTENT.newYear.backToCountdownButton;
    if (CONTENT.countdown.showPreviewCelebrationLink) {
      previewBtn.classList.remove("hidden");
    }

    // Final
    document.getElementById("final-chapter").textContent = CONTENT.final.chapter;
    document.getElementById("final-date-stamp").textContent = CONTENT.meta.dateLabel;
    document.getElementById("final-quote").textContent = `“${CONTENT.final.quote}”`;
    document.getElementById("final-thanks").textContent = CONTENT.final.thanks;
    document.getElementById("final-replay-label").textContent = CONTENT.final.replayButton;
    document.getElementById("final-footer-note").textContent = CONTENT.meta.footerNote;

    const finalPhoto = document.getElementById("final-photo");
    finalPhoto.src = PHOTOS.final.src;
    finalPhoto.alt = PHOTOS.final.alt;
    finalPhoto.style.objectPosition = PHOTOS.final.objectPosition || "center";
    finalPhoto.addEventListener("error", () => {
      finalPhoto.style.opacity = "0.08";
    });

    // Indicador de progreso superior (capítulos 1..6)
    renderProgressDots();

    // Datos del mini reproductor de música
    const panelTitle = document.getElementById("music-panel-title");
    const panelArtist = document.getElementById("music-panel-artist");
    const panelLink = document.getElementById("music-open-yt");
    if (panelTitle) panelTitle.textContent = PHOTOS.audio.title || "Nuestra canción";
    if (panelArtist) panelArtist.textContent = PHOTOS.audio.artist || "Una canción especial";
    if (musicPanelHint) {
      musicPanelHint.textContent = PHOTOS.audio.note || "Pulsa reproducir para escuchar nuestra canción.";
    }
    if (panelLink) {
      const extUrl = PHOTOS.audio.externalUrl || "";
      if (extUrl) {
        panelLink.href = extUrl;
        panelLink.classList.remove("hidden");
      } else {
        panelLink.classList.add("hidden");
      }
    }
    if (musicVolumeSlider && musicVolumeLabel) {
      const pct = Math.round(audioPlayer.volume * 100);
      musicVolumeSlider.value = String(pct);
      musicVolumeLabel.textContent = `${pct}%`;
    }
  }

  function renderProgressDots() {
    topProgress.innerHTML = "";
    CHAPTER_ORDER.forEach((id, idx) => {
      if (idx === 0) return; // Intro queda fuera del contador
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "progress-dot";
      dot.setAttribute("aria-label", `Ir a sección ${idx}`);
      dot.dataset.targetIndex = String(idx);
      dot.addEventListener("click", () => goToChapter(idx));
      topProgress.appendChild(dot);
    });
  }

  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    grid.innerHTML = "";

    PHOTOS.gallery.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-card" + (index % 2 === 1 ? " sm:mt-6 mt-4" : "");
      btn.setAttribute("aria-label", `Ver fotografía: ${item.title}`);

      const num = String(index + 1).padStart(2, "0");
      const pos = item.objectPosition || "center center";
      btn.innerHTML = `
        <div class="relative overflow-hidden rounded-[14px] aspect-[3/4] bg-[#ecd8dc]">
          <img
            src="${item.src}"
            alt="${item.alt}"
            loading="lazy"
            style="object-position: ${pos};"
            class="w-full h-full object-cover photo-fallback"
          />
          <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] tracking-[0.14em] bg-[#240911]/55 text-[#fffbf6] backdrop-blur-sm">${num}</span>
        </div>
        <div class="pt-2.5 px-1">
          <p class="font-serif-display text-[1.08rem] leading-tight text-[#38101c] font-medium truncate">${item.title}</p>
          <p class="mt-0.5 text-[11px] leading-snug text-[#7e5460] line-clamp-2">${item.caption}</p>
        </div>
      `;

      const img = btn.querySelector("img");
      img.addEventListener("error", () => {
        img.style.opacity = "0.1";
      });

      btn.addEventListener("click", () => openLightbox(index));
      grid.appendChild(btn);
    });
  }

  function renderWishesGrid() {
    const grid = document.getElementById("wishes-grid");
    grid.innerHTML = "";

    CONTENT.wishes.forEach((wish, index) => {
      const isOpened = state.openedWishes.has(index);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "wish-card" + (isOpened ? " is-opened" : "");
      card.dataset.wishIndex = String(index);
      card.setAttribute("aria-label", `Deseo de ${wish.month}`);

      card.innerHTML = `
        <span class="wish-status-dot" aria-hidden="true"></span>
        <span class="text-[10px] tracking-[0.16em] opacity-55">${wish.number}</span>
        <span class="wish-icon text-[#8a3c51] transition-colors">${getIconSvg(wish.icon, "w-5 h-5")}</span>
        <span class="font-serif-display text-[1.1rem] tracking-[0.1em] font-medium">${wish.short}</span>
      `;

      card.addEventListener("click", () => openWishModal(index));
      grid.appendChild(card);
    });

    updateWishesProgress();
  }

  function updateWishesProgress() {
    const count = state.openedWishes.size;
    const total = CONTENT.wishes.length;
    document.getElementById("wishes-progress-text").textContent = `${count} / ${total} descubiertos`;
    document.getElementById("wishes-progress-bar").style.width = `${Math.round((count / total) * 100)}%`;

    const note = document.getElementById("wishes-complete-note");
    if (count >= total) {
      note.style.opacity = "1";
    } else {
      note.style.opacity = "0";
    }
  }

  // Navegación entre capítulos con transiciones suaves
  function getChapterEl(index) {
    const id = CHAPTER_ORDER[index];
    return document.querySelector(`.chapter[data-chapter="${id}"]`);
  }

  function getNextLabelForIndex(index) {
    const labels = {
      1: CONTENT.forYou.nextLabel,
      2: CONTENT.memories.nextLabel,
      3: CONTENT.letter.nextLabel,
      4: CONTENT.wishesSection.nextLabel,
      5: CONTENT.newYear.nextLabel
    };
    return labels[index] || "Continuar";
  }

  function updateChrome(index) {
    const currentEl = getChapterEl(index);
    const surface = currentEl.dataset.surface || "dark";
    const surfaceClass = surface === "light" ? "is-light-surface" : "is-dark-surface";

    ambientParticles.setMode(surface);

    audioToggleBtn.classList.remove("is-light-surface", "is-dark-surface");
    audioToggleBtn.classList.add(surfaceClass);
    if (musicMiniPanel) {
      musicMiniPanel.classList.remove("is-light-surface", "is-dark-surface");
      musicMiniPanel.classList.add(surfaceClass);
    }

    topProgress.classList.remove("is-light-surface", "is-dark-surface");
    topProgress.classList.add(surfaceClass);
    topProgress.classList.toggle("is-hidden", index === 0);

    const dots = topProgress.querySelectorAll(".progress-dot");
    dots.forEach((dot) => {
      const target = Number(dot.dataset.targetIndex);
      dot.classList.toggle("is-active", target === index);
      dot.classList.toggle("is-done", target < index);
    });

    const showBottomNav = index >= 1 && index <= 5;
    bottomNav.classList.toggle("is-hidden", !showBottomNav);
    bottomNav.classList.remove("is-light-surface", "is-dark-surface");
    bottomNav.classList.add(surfaceClass);
    if (showBottomNav) {
      navNextLabel.textContent = getNextLabelForIndex(index);
    }

    // Actualizar meta theme-color para sensación nativa en iOS/Android
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", surface === "light" ? "#f8f0e6" : "#240911");
    }
  }

  function animateChapterItems(chapterEl) {
    const items = chapterEl.querySelectorAll('[data-anim="item"]');
    if (!items.length) return;

    items.forEach((el, idx) => {
      animateEl(
        el,
        { opacity: [0, 1], y: [18, 0] },
        { duration: 0.62, delay: 0.08 + idx * 0.075 }
      );
    });

    if (chapterEl.dataset.chapter === "recuerdos") {
      const cards = chapterEl.querySelectorAll(".gallery-card");
      cards.forEach((card, idx) => {
        animateEl(
          card,
          { opacity: [0, 1], y: [22, 0], scale: [0.97, 1] },
          { duration: 0.62, delay: 0.16 + idx * 0.09 }
        );
      });
    }

    if (chapterEl.dataset.chapter === "deseos") {
      const cards = chapterEl.querySelectorAll(".wish-card");
      cards.forEach((card, idx) => {
        animateEl(
          card,
          { opacity: [0, 1], y: [14, 0], scale: [0.94, 1] },
          { duration: 0.45, delay: 0.14 + idx * 0.032 }
        );
      });
    }
  }

  function goToChapter(targetIndex, force) {
    if (targetIndex < 0 || targetIndex >= CHAPTER_ORDER.length) return;
    if (!force && (targetIndex === state.currentIndex || state.isTransitioning)) return;

    const prevIndex = state.currentIndex;
    const prevEl = getChapterEl(prevIndex);
    const nextEl = getChapterEl(targetIndex);
    const direction = targetIndex > prevIndex ? 1 : -1;

    state.isTransitioning = true;
    state.currentIndex = targetIndex;
    nextEl.scrollTop = 0;

    // Salida suave del capítulo anterior
    if (prevEl && prevEl !== nextEl) {
      animateEl(
        prevEl,
        { opacity: [1, 0], y: [0, direction * -20] },
        { duration: 0.4 }
      );
      prevEl.classList.remove("is-active");
    }

    // Entrada del nuevo capítulo
    nextEl.classList.add("is-active");
    animateEl(
      nextEl,
      { opacity: [0, 1], y: [direction * 24, 0] },
      { duration: 0.56 }
    );
    animateChapterItems(nextEl);
    updateChrome(targetIndex);

    // Efectos especiales por capítulo
    const chapterId = CHAPTER_ORDER[targetIndex];
    if (chapterId === "ano-nuevo") {
      updateCountdownView();
      if (state.isPastMidnight || state.isPreviewingCelebration) {
        celebrationParticles.startAmbientCelebration();
      }
    } else if (chapterId === "final") {
      celebrationParticles.stopAmbientCelebration();
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.28, 24);
    } else {
      celebrationParticles.stopAmbientCelebration();
    }

    setTimeout(() => {
      state.isTransitioning = false;
    }, 460);
  }

  // Lightbox de recuerdos
  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxCard = document.getElementById("lightbox-card");

  function openLightbox(index) {
    state.activePhotoIndex = index;
    updateLightboxContent();
    lightboxModal.classList.add("is-open");
    animateEl(lightboxCard, { opacity: [0, 1], scale: [0.92, 1], y: [18, 0] }, { duration: 0.38 });
  }

  function closeLightbox() {
    lightboxModal.classList.remove("is-open");
    state.activePhotoIndex = null;
  }

  function updateLightboxContent() {
    if (state.activePhotoIndex === null) return;
    const item = PHOTOS.gallery[state.activePhotoIndex];
    const total = PHOTOS.gallery.length;
    document.getElementById("lightbox-img").src = item.src;
    document.getElementById("lightbox-img").alt = item.alt;
    document.getElementById("lightbox-tag").textContent = item.tag || `Recuerdo ${state.activePhotoIndex + 1}`;
    document.getElementById("lightbox-title").textContent = item.title;
    document.getElementById("lightbox-caption").textContent = item.caption;
    document.getElementById("lightbox-counter").textContent = `${state.activePhotoIndex + 1} / ${total}`;
  }

  // Experiencia interactiva de la carta (sobre + escritura progresiva)
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const envelopeCard = document.getElementById("envelope-card");
  const envelopeStage = document.getElementById("envelope-stage");
  const letterStage = document.getElementById("letter-stage");
  const letterBody = document.getElementById("letter-body");
  const letterSignatureWrap = document.getElementById("letter-signature-wrap");
  const letterSkipBtn = document.getElementById("letter-skip-btn");
  const letterReplayBtn = document.getElementById("letter-replay-btn");

  function openEnvelope() {
    if (state.letterOpened) return;
    state.letterOpened = true;
    envelopeCard.classList.add("is-opening");

    setTimeout(() => {
      animateEl(envelopeStage, { opacity: [1, 0], y: [0, -16] }, { duration: 0.36 });
    }, 340);

    setTimeout(() => {
      envelopeStage.classList.add("hidden");
      letterStage.classList.remove("hidden");
      animateEl(letterStage, { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] }, { duration: 0.56 });
      startTypewriter();
    }, 640);
  }

  function finishLetterImmediately() {
    clearTimeout(state.letterTimer);
    state.letterTyping = false;
    letterBody.innerHTML = "";
    CONTENT.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
    letterSignatureWrap.style.opacity = "1";
    letterSkipBtn.classList.add("hidden");
    letterReplayBtn.classList.remove("hidden");
  }

  function startTypewriter() {
    clearTimeout(state.letterTimer);
    letterBody.innerHTML = "";
    letterSignatureWrap.style.opacity = "0";
    letterSkipBtn.classList.remove("hidden");
    letterReplayBtn.classList.add("hidden");

    if (reducedMotionQuery.matches) {
      finishLetterImmediately();
      return;
    }

    state.letterTyping = true;
    const paragraphs = CONTENT.letter.paragraphs;
    let pIdx = 0;
    let cIdx = 0;

    const cursor = document.createElement("span");
    cursor.className = "typing-cursor";
    cursor.setAttribute("aria-hidden", "true");

    let currentP = document.createElement("p");
    letterBody.appendChild(currentP);
    currentP.appendChild(cursor);

    function step() {
      if (!state.letterTyping) return;
      const text = paragraphs[pIdx];

      if (cIdx < text.length) {
        const ch = text[cIdx];
        cursor.insertAdjacentText("beforebegin", ch);
        cIdx++;

        // Pequeña cadencia natural tras comas y puntos
        let delay = 22;
        if (ch === "," || ch === ";") delay = 140;
        else if (ch === "." || ch === "!" || ch === "?") delay = 240;

        state.letterTimer = setTimeout(step, delay);
      } else {
        pIdx++;
        cIdx = 0;
        if (pIdx < paragraphs.length) {
          currentP = document.createElement("p");
          letterBody.appendChild(currentP);
          currentP.appendChild(cursor);
          state.letterTimer = setTimeout(step, 340);
        } else {
          cursor.remove();
          state.letterTyping = false;
          letterSignatureWrap.style.opacity = "1";
          letterSkipBtn.classList.add("hidden");
          letterReplayBtn.classList.remove("hidden");
        }
      }
    }

    step();
  }

  // Modal de 12 deseos
  const wishModal = document.getElementById("wish-modal");
  const wishModalCard = document.getElementById("wish-modal-card");
  const wishKeepBtn = document.getElementById("wish-keep-btn");

  function openWishModal(index) {
    state.activeWishIndex = index;
    const wasOpened = state.openedWishes.has(index);
    state.openedWishes.add(index);
    saveOpenedWishes();

    const gridCard = document.querySelector(`.wish-card[data-wish-index="${index}"]`);
    if (gridCard) {
      gridCard.classList.add("is-opened");
    }
    updateWishesProgress();
    updateWishModalContent();

    wishModal.classList.add("is-open");
    animateEl(wishModalCard, { opacity: [0, 1], scale: [0.9, 1], y: [22, 0] }, { duration: 0.42 });

    // Pequeño destello dorado al abrir un deseo por primera vez
    if (!wasOpened && state.openedWishes.size === CONTENT.wishes.length) {
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.36, 36);
      setTimeout(() => showToast("¡Has abierto los 12 deseos! ✨"), 350);
    } else if (!wasOpened) {
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.42, 14);
    }
  }

  function updateWishModalContent() {
    if (state.activeWishIndex === null) return;
    const wish = CONTENT.wishes[state.activeWishIndex];
    document.getElementById("wish-modal-number").textContent = `Deseo ${wish.number} de ${CONTENT.wishes.length}`;
    document.getElementById("wish-modal-icon").innerHTML = getIconSvg(wish.icon, "w-6 h-6");
    document.getElementById("wish-modal-month").textContent = wish.month;
    document.getElementById("wish-modal-text").textContent = `“${wish.text}”`;
    document.getElementById("wish-modal-note").textContent = wish.note || "";
  }

  function closeWishModal() {
    wishModal.classList.remove("is-open");
    state.activeWishIndex = null;
  }

  // Contador regresivo hacia 2027 (hora local del dispositivo)
  function getTargetTimestamp() {
    const parsed = new Date(CONTENT.countdown.targetISO);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime();
    }
    return new Date(2027, 0, 1, 0, 0, 0).getTime();
  }

  const targetTime = getTargetTimestamp();

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function updateCountdownValues() {
    const now = Date.now();
    const diff = targetTime - now;

    if (diff <= 0) {
      const justArrived = !state.isPastMidnight;
      state.isPastMidnight = true;
      updateCountdownView();
      if (justArrived && CHAPTER_ORDER[state.currentIndex] === "ano-nuevo") {
        celebrationParticles.startAmbientCelebration();
      }
      return;
    }

    state.isPastMidnight = false;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = pad2(days);
    document.getElementById("cd-hours").textContent = pad2(hours);
    document.getElementById("cd-minutes").textContent = pad2(minutes);

    const secEl = document.getElementById("cd-seconds");
    const nextSec = pad2(seconds);
    if (secEl.textContent !== nextSec) {
      secEl.textContent = nextSec;
      animateEl(secEl, { opacity: [0.45, 1], y: [-5, 0] }, { duration: 0.25 });
    }
  }

  function updateCountdownView() {
    const cdView = document.getElementById("countdown-view");
    const celView = document.getElementById("celebration-view");
    const backBtn = document.getElementById("back-to-countdown-btn");

    const showCelebration = state.isPastMidnight || state.isPreviewingCelebration;
    cdView.classList.toggle("hidden", showCelebration);
    celView.classList.toggle("hidden", !showCelebration);
    backBtn.classList.toggle("hidden", state.isPastMidnight || !state.isPreviewingCelebration);
  }

  // Reiniciar la experiencia desde "Volver a vivir esta sorpresa"
  function replayExperience() {
    celebrationParticles.stopAmbientCelebration();
    state.isPreviewingCelebration = false;
    clearTimeout(state.letterTimer);
    state.letterTyping = false;
    state.letterOpened = false;

    envelopeCard.classList.remove("is-opening");
    envelopeStage.classList.remove("hidden");
    envelopeStage.style.opacity = "1";
    envelopeStage.style.transform = "none";
    letterStage.classList.add("hidden");
    letterBody.innerHTML = "";
    letterSignatureWrap.style.opacity = "0";

    goToChapter(0);
    setTimeout(() => {
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.3, 22);
    }, 300);
  }

  // Eventos UI
  function bindEvents() {
    document.getElementById("btn-start-experience").addEventListener("click", () => {
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.5, 20);
      goToChapter(1);
    });

    navPrevBtn.addEventListener("click", () => goToChapter(state.currentIndex - 1));
    navNextBtn.addEventListener("click", () => goToChapter(state.currentIndex + 1));

    document.getElementById("replay-experience-btn").addEventListener("click", replayExperience);

    // Música: todos los botones controlan el mismo RomanticAudioPlayer local
    async function triggerSongToggle(openPanel) {
      if (openPanel) {
        musicMiniPanel.classList.remove("is-collapsed");
        audioToggleBtn.setAttribute("aria-expanded", "true");
      }
      await audioPlayer.toggle();
    }

    audioToggleBtn.addEventListener("click", () => {
      const isClosed = musicMiniPanel.classList.contains("is-collapsed");
      musicMiniPanel.classList.toggle("is-collapsed", !isClosed);
      audioToggleBtn.setAttribute("aria-expanded", String(isClosed));
    });

    if (btnListenSong) {
      btnListenSong.addEventListener("click", async () => {
        await triggerSongToggle(true);
      });
    }

    if (musicPlayPauseBtn) {
      musicPlayPauseBtn.addEventListener("click", async () => {
        await triggerSongToggle(false);
      });
    }

    if (musicVolumeSlider) {
      musicVolumeSlider.addEventListener("input", (e) => {
        const val = Number(e.target.value) / 100;
        audioPlayer.setVolume(val);
      });
    }

    if (musicUseSynthBtn) {
      musicUseSynthBtn.addEventListener("click", async () => {
        if (audioPlayer.mode === "synth") {
          await audioPlayer.switchToFile();
        } else {
          audioPlayer.switchToSynth();
          showToast("Melodía de piano activa");
        }
      });
    }

    if (musicPanelClose) {
      musicPanelClose.addEventListener("click", () => {
        musicMiniPanel.classList.add("is-collapsed");
        audioToggleBtn.setAttribute("aria-expanded", "false");
      });
    }

    // Carta
    envelopeTrigger.addEventListener("click", openEnvelope);
    letterSkipBtn.addEventListener("click", finishLetterImmediately);
    letterReplayBtn.addEventListener("click", startTypewriter);

    // Lightbox
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    lightboxModal.addEventListener("click", (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
    document.getElementById("lightbox-prev").addEventListener("click", () => {
      const total = PHOTOS.gallery.length;
      state.activePhotoIndex = (state.activePhotoIndex - 1 + total) % total;
      updateLightboxContent();
    });
    document.getElementById("lightbox-next").addEventListener("click", () => {
      const total = PHOTOS.gallery.length;
      state.activePhotoIndex = (state.activePhotoIndex + 1) % total;
      updateLightboxContent();
    });

    // Deseos modal
    document.getElementById("wish-close").addEventListener("click", closeWishModal);
    wishKeepBtn.addEventListener("click", closeWishModal);
    wishModal.addEventListener("click", (e) => {
      if (e.target === wishModal) closeWishModal();
    });
    document.getElementById("wish-prev").addEventListener("click", () => {
      const total = CONTENT.wishes.length;
      const nextIdx = (state.activeWishIndex - 1 + total) % total;
      state.activeWishIndex = nextIdx;
      state.openedWishes.add(nextIdx);
      saveOpenedWishes();
      const card = document.querySelector(`.wish-card[data-wish-index="${nextIdx}"]`);
      if (card) card.classList.add("is-opened");
      updateWishesProgress();
      updateWishModalContent();
      animateEl(wishModalCard, { opacity: [0.6, 1], x: [-12, 0] }, { duration: 0.28 });
    });
    document.getElementById("wish-next").addEventListener("click", () => {
      const total = CONTENT.wishes.length;
      const nextIdx = (state.activeWishIndex + 1) % total;
      state.activeWishIndex = nextIdx;
      state.openedWishes.add(nextIdx);
      saveOpenedWishes();
      const card = document.querySelector(`.wish-card[data-wish-index="${nextIdx}"]`);
      if (card) card.classList.add("is-opened");
      updateWishesProgress();
      updateWishModalContent();
      animateEl(wishModalCard, { opacity: [0.6, 1], x: [12, 0] }, { duration: 0.28 });
    });

    // Celebración de medianoche / vista previa
    document.getElementById("preview-celebration-btn").addEventListener("click", () => {
      state.isPreviewingCelebration = true;
      updateCountdownView();
      animateEl(document.getElementById("celebration-view"), { opacity: [0, 1], scale: [0.95, 1] }, { duration: 0.55 });
      celebrationParticles.startAmbientCelebration();
    });

    document.getElementById("back-to-countdown-btn").addEventListener("click", () => {
      state.isPreviewingCelebration = false;
      celebrationParticles.stopAmbientCelebration();
      updateCountdownView();
    });

    document.getElementById("sparkle-burst-btn").addEventListener("click", () => {
      celebrationParticles.burst(window.innerWidth * 0.5, window.innerHeight * 0.34, 42);
      celebrationParticles.risingHeartWave();
    });

    // Teclado accesible
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (lightboxModal.classList.contains("is-open")) closeLightbox();
        if (wishModal.classList.contains("is-open")) closeWishModal();
        return;
      }

      if (lightboxModal.classList.contains("is-open")) {
        if (e.key === "ArrowRight") document.getElementById("lightbox-next").click();
        if (e.key === "ArrowLeft") document.getElementById("lightbox-prev").click();
        return;
      }

      if (wishModal.classList.contains("is-open")) {
        if (e.key === "ArrowRight") document.getElementById("wish-next").click();
        if (e.key === "ArrowLeft") document.getElementById("wish-prev").click();
        return;
      }

      if (e.key === "ArrowRight" && state.currentIndex > 0) {
        goToChapter(state.currentIndex + 1);
      } else if (e.key === "ArrowLeft" && state.currentIndex > 1) {
        goToChapter(state.currentIndex - 1);
      }
    });

    // Gesto horizontal sutil en teléfonos (no interfiere con scroll vertical)
    let touchStartX = 0;
    let touchStartY = 0;
    document.getElementById("app-stage").addEventListener(
      "touchstart",
      (e) => {
        if (lightboxModal.classList.contains("is-open") || wishModal.classList.contains("is-open")) return;
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );

    document.getElementById("app-stage").addEventListener(
      "touchend",
      (e) => {
        if (lightboxModal.classList.contains("is-open") || wishModal.classList.contains("is-open")) return;
        if (state.currentIndex === 0) return;

        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.65) {
          if (dx < 0) goToChapter(state.currentIndex + 1);
          else goToChapter(state.currentIndex - 1);
        }
      },
      { passive: true }
    );
  }

  // Inicialización
  function init() {
    populateContent();
    bindEvents();
    updateChrome(0);
    updateCountdownValues();
    state.countdownTimer = setInterval(updateCountdownValues, 1000);

    // Animación inicial cinematográfica de la pantalla de apertura
    const introEl = getChapterEl(0);
    animateChapterItems(introEl);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
