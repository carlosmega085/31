/**
 * =====================================================================
 *  REPRODUCTOR DE MÚSICA DE FONDO (OPCIONAL Y CON INTERACCIÓN EXPLÍCITA)
 *  - Nunca inicia automáticamente sin toque del usuario.
 *  - Si existe el archivo MP3 configurado en `config/photos.js`, lo usa.
 *  - Si no existe aún, ofrece una suave melodía ambiental de cajita
 *    musical / piano cálido sintetizada con Web Audio API.
 * =====================================================================
 */

(function () {
  class RomanticAudioPlayer {
    constructor(config) {
      this.src = config && config.src ? config.src.trim() : "";
      this.volume = config && typeof config.volume === "number" ? config.volume : 0.36;
      this.isPlaying = false;
      this.usingSynth = false;

      this.audioEl = null;
      this.audioCtx = null;
      this.masterGain = null;
      this.synthTimer = null;
      this.stepIndex = 0;

      if (this.src) {
        this.audioEl = new Audio();
        this.audioEl.src = this.src;
        this.audioEl.loop = true;
        this.audioEl.preload = "none";
        this.audioEl.volume = 0;
        this.audioEl.addEventListener("error", () => {
          this.usingSynth = true;
        });
      } else {
        this.usingSynth = true;
      }
    }

    async toggle() {
      if (this.isPlaying) {
        this.pause();
        return { playing: false, mode: this.usingSynth ? "synth" : "file" };
      }
      return this.play();
    }

    async play() {
      if (!this.usingSynth && this.audioEl) {
        try {
          await this.audioEl.play();
          this.fadeAudioElement(this.volume, 700);
          this.isPlaying = true;
          return { playing: true, mode: "file" };
        } catch (_err) {
          // Si el archivo aún no existe o no carga, activamos la melodía suave integrada
          this.usingSynth = true;
        }
      }

      this.startSynth();
      this.isPlaying = true;
      return { playing: true, mode: "synth" };
    }

    pause() {
      this.isPlaying = false;
      if (this.audioEl && !this.audioEl.paused) {
        this.fadeAudioElement(0, 320, () => {
          this.audioEl.pause();
        });
      }
      this.stopSynth();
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

      // Progresión íntima y serena en Fa mayor (Fmaj7 - Dm7 - Bbmaj7 - C9)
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
