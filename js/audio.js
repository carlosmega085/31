/**
 * =====================================================================
 *  REPRODUCTOR DE MÚSICA DE FONDO (OPCIONAL Y CON INTERACCIÓN EXPLÍCITA)
 *  - Soporta reproductor oficial embebido de YouTube (IFrame API)
 *  - Soporta archivo MP3 local opcional
 *  - Incluye melodía ambiental suave generada con Web Audio API como respaldo
 *  - Nunca inicia reproducción automáticamente sin clic del usuario
 * =====================================================================
 */

(function () {
  let ytApiPromise = null;

  function loadYouTubeApi() {
    if (window.YT && typeof window.YT.Player === "function") {
      return Promise.resolve(window.YT);
    }
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve, reject) => {
      const prevCallback = window.onYouTubeIframeAPIReady;
      const timeout = setTimeout(() => {
        reject(new Error("YouTube API timeout"));
      }, 10000);

      window.onYouTubeIframeAPIReady = function () {
        clearTimeout(timeout);
        if (typeof prevCallback === "function") prevCallback();
        resolve(window.YT);
      };

      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => {
        clearTimeout(timeout);
        reject(new Error("No se pudo cargar la API de YouTube"));
      };
      document.head.appendChild(tag);
    });

    return ytApiPromise;
  }

  class RomanticAudioPlayer {
    constructor(config, callbacks) {
      this.config = config || {};
      this.youtubeId = this.config.youtubeId ? String(this.config.youtubeId).trim() : "";
      this.src = this.config.src ? String(this.config.src).trim() : "";
      this.volume = typeof this.config.volume === "number" ? this.config.volume : 65;
      this.callbacks = callbacks || {};

      this.isPlaying = false;
      this.mode = this.youtubeId ? "youtube" : this.src ? "file" : "synth";

      // YouTube
      this.ytPlayer = null;
      this.ytReady = false;
      this.ytLoading = false;
      this.ytPendingPlay = false;

      // Audio HTML5 local
      this.audioEl = null;

      // Web Audio synth fallback
      this.audioCtx = null;
      this.masterGain = null;
      this.synthTimer = null;
      this.stepIndex = 0;

      if (this.mode === "file" && this.src) {
        this.audioEl = new Audio();
        this.audioEl.src = this.src;
        this.audioEl.loop = true;
        this.audioEl.preload = "none";
        this.audioEl.volume = 0;
        this.audioEl.addEventListener("error", () => {
          this.mode = "synth";
        });
      }
    }

    emitState(playing, mode, info) {
      this.isPlaying = playing;
      if (typeof this.callbacks.onStateChange === "function") {
        this.callbacks.onStateChange({ playing, mode: mode || this.mode, info });
      }
    }

    hasYouTube() {
      return Boolean(this.youtubeId);
    }

    async ensureYouTubePlayer() {
      if (this.ytPlayer || this.ytLoading || !this.youtubeId) return;
      const mountEl = document.getElementById("yt-player-mount");
      if (!mountEl) return;

      this.ytLoading = true;
      try {
        const YT = await loadYouTubeApi();
        const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
        const playerVars = {
          autoplay: 0,
          controls: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          loop: 1,
          playlist: this.youtubeId,
          fs: 0
        };
        if (isHttp && window.location.origin && window.location.origin !== "null") {
          playerVars.origin = window.location.origin;
        }

        this.ytPlayer = new YT.Player("yt-player-mount", {
          width: "100%",
          height: "152",
          videoId: this.youtubeId,
          playerVars,
          events: {
            onReady: () => {
              this.ytReady = true;
              this.ytLoading = false;
              const iframe = this.ytPlayer.getIframe && this.ytPlayer.getIframe();
              if (iframe) {
                iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
                iframe.setAttribute(
                  "allow",
                  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                );
                iframe.title = `${this.config.title || "Música"} - ${this.config.artist || ""}`.trim();
              }
              try {
                const vol = this.volume > 1 ? this.volume : Math.round(this.volume * 100);
                this.ytPlayer.setVolume(Math.max(10, Math.min(100, vol)));
              } catch (_e) {
                // Ignorar si no aplica
              }
              if (this.ytPendingPlay) {
                this.ytPendingPlay = false;
                try {
                  this.ytPlayer.playVideo();
                } catch (_err) {
                  // El usuario puede darle play directo dentro del mini reproductor
                }
              }
            },
            onStateChange: (event) => {
              if (!window.YT || !window.YT.PlayerState) return;
              if (event.data === window.YT.PlayerState.PLAYING) {
                this.emitState(true, "youtube");
              } else if (
                event.data === window.YT.PlayerState.PAUSED ||
                event.data === window.YT.PlayerState.ENDED
              ) {
                this.emitState(false, "youtube");
              }
            },
            onError: (event) => {
              this.ytLoading = false;
              const code = event ? event.data : null;
              if (typeof this.callbacks.onError === "function") {
                this.callbacks.onError({
                  mode: "youtube",
                  code,
                  message:
                    window.location.protocol === "file:"
                      ? "Abre la página en un servidor o enlace público para reproducir YouTube."
                      : "YouTube no pudo reproducir el video aquí. Puedes abrirlo abajo."
                });
              }
            }
          }
        });
      } catch (_err) {
        this.ytLoading = false;
        this.mode = this.src ? "file" : "synth";
        if (typeof this.callbacks.onError === "function") {
          this.callbacks.onError({
            mode: "youtube",
            message: "Sin conexión a YouTube; usando melodía suave."
          });
        }
        if (this.ytPendingPlay) {
          this.ytPendingPlay = false;
          this.startSynth();
          this.emitState(true, "synth");
        }
      }
    }

    async toggle() {
      if (this.mode === "youtube") {
        if (!this.ytPlayer) {
          this.ytPendingPlay = true;
          await this.ensureYouTubePlayer();
          return { playing: true, mode: "youtube", initializing: true };
        }
        if (!this.ytReady) {
          this.ytPendingPlay = true;
          return { playing: true, mode: "youtube", initializing: true };
        }
        try {
          const ytState = this.ytPlayer.getPlayerState();
          if (ytState === window.YT.PlayerState.PLAYING || ytState === window.YT.PlayerState.BUFFERING) {
            this.ytPlayer.pauseVideo();
            this.emitState(false, "youtube");
            return { playing: false, mode: "youtube" };
          }
          this.ytPlayer.playVideo();
          this.emitState(true, "youtube");
          return { playing: true, mode: "youtube" };
        } catch (_err) {
          return { playing: this.isPlaying, mode: "youtube" };
        }
      }

      if (this.isPlaying) {
        this.pause();
        return { playing: false, mode: this.mode };
      }
      return this.play();
    }

    async play() {
      if (this.mode === "file" && this.audioEl) {
        try {
          await this.audioEl.play();
          const vol = this.volume > 1 ? this.volume / 100 : this.volume;
          this.fadeAudioElement(vol, 700);
          this.emitState(true, "file");
          return { playing: true, mode: "file" };
        } catch (_err) {
          this.mode = "synth";
        }
      }

      this.startSynth();
      this.emitState(true, "synth");
      return { playing: true, mode: "synth" };
    }

    pause() {
      if (this.mode === "youtube" && this.ytPlayer && this.ytReady) {
        try {
          this.ytPlayer.pauseVideo();
        } catch (_e) {
          // noop
        }
      }
      if (this.audioEl && !this.audioEl.paused) {
        this.fadeAudioElement(0, 320, () => {
          this.audioEl.pause();
        });
      }
      this.stopSynth();
      this.emitState(false, this.mode);
    }

    fadeAudioElement(targetVol, durationMs, onDone) {
      if (!this.audioEl) return;
      const startVol = this.audioEl.volume;
      const diff = targetVol - startVol;
      const steps = 16;
      let current = 0;
      const timer = setInterval(() => {
        current++;
        const next = startVol + (diff * current) / steps;
        this.audioEl.volume = Math.max(0, Math.min(1, next));
        if (current >= steps) {
          clearInterval(timer);
          if (onDone) onDone();
        }
      }, durationMs / steps);
    }

    initAudioCtx() {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        this.audioCtx = new AudioContextClass();
        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = 0.0001;

        const filter = this.audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1400;

        this.masterGain.connect(filter);
        filter.connect(this.audioCtx.destination);
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
      return true;
    }

    playSoftNote(freq, durationSec, gainPeak) {
      if (!this.audioCtx || !this.masterGain) return;
      const now = this.audioCtx.currentTime;

      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const env = this.audioCtx.createGain();

      osc1.type = "sine";
      osc2.type = "triangle";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = this.audioCtx.createGain();
      overtoneGain.gain.value = 0.14;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainPeak, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc1.connect(env);
      osc2.connect(overtoneGain);
      overtoneGain.connect(env);
      env.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationSec + 0.08);
      osc2.stop(now + durationSec + 0.08);
    }

    startSynth() {
      if (!this.initAudioCtx()) return;
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.28, now + 0.65);

      const chords = [
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.0, 293.66, 349.23],
        [130.81, 196.0, 246.94, 293.66, 392.0]
      ];

      const melody = [
        523.25, 440.0, 392.0, 349.23,
        440.0, 523.25, 587.33, 523.25,
        392.0, 440.0, 349.23, 329.63,
        392.0, 440.0, 523.25, 440.0
      ];

      const triggerBeat = () => {
        if (!this.isPlaying) return;
        const bar = Math.floor(this.stepIndex / 4) % chords.length;
        const beatInBar = this.stepIndex % 4;
        const chord = chords[bar];

        if (beatInBar === 0) {
          this.playSoftNote(chord[0], 3.8, 0.2);
          this.playSoftNote(chord[1], 3.2, 0.12);
        }
        this.playSoftNote(chord[beatInBar + 1], 2.2, 0.11);

        if (beatInBar === 0 || beatInBar === 2) {
          const noteFreq = melody[this.stepIndex % melody.length];
          this.playSoftNote(noteFreq, 2.6, 0.13);
        }

        this.stepIndex++;
      };

      this.isPlaying = true;
      triggerBeat();
      this.synthTimer = setInterval(triggerBeat, 980);
    }

    stopSynth() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
      if (this.audioCtx && this.masterGain) {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
    }
  }

  window.RomanticAudioPlayer = RomanticAudioPlayer;
})();
