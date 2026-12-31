/**
 * =====================================================================
 *  REPRODUCTOR DE AUDIO LOCAL — RomanticAudioPlayer
 *  - Reproduce exclusivamente un archivo local vía HTMLAudioElement
 *    (sin dependencia ni iframe de YouTube).
 *  - Nunca inicia automáticamente sin interacción del usuario.
 *  - Reproducción en bucle, control de volumen y transiciones suaves.
 *  - Nunca simula reproducción si el archivo falta o falla al cargar.
 *  - Conserva la melodía suave de piano (Web Audio API) como alternativa opcional.
 * =====================================================================
 */

(function () {
  class RomanticAudioPlayer {
    constructor(config, callbacks) {
      this.config = config || {};
      this.src = this.config.src ? String(this.config.src).trim() : "";
      this.title = this.config.title || "Nuestra canción";
      this.artist = this.config.artist || "Una canción especial";
      this.volume = this.clampVolume(
        typeof this.config.volume === "number" ? this.config.volume : 0.42
      );
      this.callbacks = callbacks || {};

      this.mode = this.src ? "file" : "synth";
      this.isPlaying = false;
      this.hasStarted = false;
      this.hasError = false;
      this.errorMessage = "";
      this.isLoading = false;

      // Audio HTML5 local
      this.audioEl = null;
      this.fadeTimer = null;

      // Motor opcional de piano romántico (Web Audio API)
      this.audioCtx = null;
      this.masterGain = null;
      this.dryGain = null;
      this.reverbGain = null;
      this.inputBus = null;
      this.synthTimer = null;
      this.stepIndex = 0;

      if (this.src) {
        this.initAudioElement();
      }
    }

    clampVolume(value) {
      const normalized = value > 1 ? value / 100 : value;
      return Math.max(0, Math.min(1, Number.isFinite(normalized) ? normalized : 0.42));
    }

    initAudioElement() {
      const audio = new Audio();
      audio.src = this.src;
      audio.loop = true;
      audio.preload = "metadata";
      audio.volume = 0;
      audio.setAttribute("playsinline", "");

      audio.addEventListener("loadstart", () => {
        if (this.mode !== "file") return;
        this.isLoading = true;
        this.emitState();
      });

      audio.addEventListener("canplay", () => {
        if (this.mode !== "file") return;
        this.isLoading = false;
        this.hasError = false;
        this.errorMessage = "";
        this.emitState();
      });

      audio.addEventListener("playing", () => {
        if (this.mode !== "file") return;
        this.isLoading = false;
        this.isPlaying = true;
        this.hasStarted = true;
        this.hasError = false;
        this.errorMessage = "";
        this.emitState();
      });

      audio.addEventListener("pause", () => {
        if (this.mode !== "file") return;
        this.isLoading = false;
        this.isPlaying = false;
        this.emitState();
      });

      audio.addEventListener("timeupdate", () => {
        if (this.mode !== "file") return;
        this.emitProgress();
      });

      audio.addEventListener("error", () => {
        if (this.mode !== "file") return;
        this.cancelFade();
        this.isLoading = false;
        this.isPlaying = false;
        this.hasError = true;
        this.errorMessage = `No se encontró el archivo de audio (${this.src}). Puedes usar la melodía de piano.`;
        this.emitState();
        if (typeof this.callbacks.onError === "function") {
          this.callbacks.onError({ mode: "file", message: this.errorMessage });
        }
      });

      this.audioEl = audio;
    }

    emitState() {
      if (typeof this.callbacks.onStateChange === "function") {
        this.callbacks.onStateChange({
          playing: this.isPlaying,
          mode: this.mode,
          hasStarted: this.hasStarted,
          isLoading: this.isLoading,
          hasError: this.hasError,
          errorMessage: this.errorMessage,
          volume: this.volume
        });
      }
    }

    emitProgress() {
      if (typeof this.callbacks.onProgress !== "function") return;
      if (!this.audioEl || !Number.isFinite(this.audioEl.duration) || this.audioEl.duration <= 0) {
        this.callbacks.onProgress({ currentTime: 0, duration: 0, percent: 0 });
        return;
      }
      const currentTime = this.audioEl.currentTime;
      const duration = this.audioEl.duration;
      this.callbacks.onProgress({
        currentTime,
        duration,
        percent: Math.min(100, Math.max(0, (currentTime / duration) * 100))
      });
    }

    cancelFade() {
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }

    fadeAudioElement(targetVol, durationMs, onDone) {
      if (!this.audioEl) {
        if (onDone) onDone();
        return;
      }
      this.cancelFade();

      const startVol = this.audioEl.volume;
      const endVol = this.clampVolume(targetVol);
      const diff = endVol - startVol;

      if (Math.abs(diff) < 0.005 || durationMs <= 0) {
        this.audioEl.volume = endVol;
        if (onDone) onDone();
        return;
      }

      const steps = 18;
      let step = 0;
      this.fadeTimer = setInterval(() => {
        step++;
        const next = startVol + (diff * step) / steps;
        this.audioEl.volume = Math.max(0, Math.min(1, next));
        if (step >= steps) {
          this.cancelFade();
          this.audioEl.volume = endVol;
          if (onDone) onDone();
        }
      }, durationMs / steps);
    }

    setVolume(value) {
      this.volume = this.clampVolume(value);
      if (this.mode === "file" && this.audioEl && this.isPlaying) {
        this.cancelFade();
        this.audioEl.volume = this.volume;
      } else if (this.mode === "synth" && this.audioCtx && this.masterGain && this.isPlaying) {
        const now = this.audioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, this.volume), now + 0.12);
      }
      this.emitState();
    }

    async toggle() {
      if (this.isPlaying) {
        this.pause();
        return { playing: false, mode: this.mode };
      }
      return this.play();
    }

    async play() {
      if (this.mode === "file") {
        if (!this.audioEl) {
          this.hasError = true;
          this.errorMessage = "No hay un archivo de audio configurado.";
          this.emitState();
          return { playing: false, mode: "file" };
        }

        this.stopSynth();
        this.hasError = false;
        this.errorMessage = "";
        this.isLoading = true;
        this.emitState();

        try {
          if (this.audioEl.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
            this.audioEl.src = this.src;
            this.audioEl.load();
          }
          await this.audioEl.play();
          this.fadeAudioElement(this.volume, 680);
          return { playing: true, mode: "file" };
        } catch (_err) {
          this.cancelFade();
          this.isLoading = false;
          this.isPlaying = false;
          this.hasError = true;
          this.errorMessage = `No se pudo reproducir el archivo (${this.src}). Verifica que exista o usa la melodía de piano.`;
          this.emitState();
          if (typeof this.callbacks.onError === "function") {
            this.callbacks.onError({ mode: "file", message: this.errorMessage });
          }
          return { playing: false, mode: "file" };
        }
      }

      // Modo melodía alternativa de piano
      return this.playSynth();
    }

    pause() {
      if (this.mode === "file" && this.audioEl) {
        if (!this.audioEl.paused) {
          this.fadeAudioElement(0, 320, () => {
            this.audioEl.pause();
          });
        } else {
          this.isPlaying = false;
          this.isLoading = false;
          this.emitState();
        }
        return;
      }

      this.stopSynth();
      this.isPlaying = false;
      this.isLoading = false;
      this.emitState();
    }

    switchToSynth() {
      if (this.audioEl && !this.audioEl.paused) {
        this.cancelFade();
        this.audioEl.pause();
      }
      this.mode = "synth";
      this.hasError = false;
      this.errorMessage = "";
      return this.playSynth();
    }

    switchToFile() {
      if (!this.src) return { playing: false, mode: this.mode };
      this.stopSynth();
      this.mode = "file";
      this.hasError = false;
      this.errorMessage = "";
      if (!this.audioEl) {
        this.initAudioElement();
      }
      return this.play();
    }

    playSynth() {
      if (!this.initAudioCtx()) {
        this.isPlaying = false;
        this.hasError = true;
        this.errorMessage = "Este navegador no admite Web Audio.";
        this.emitState();
        return { playing: false, mode: "synth" };
      }

      this.startSynth();
      this.isPlaying = true;
      this.hasStarted = true;
      this.isLoading = false;
      this.hasError = false;
      this.errorMessage = "";
      this.emitState();
      return { playing: true, mode: "synth" };
    }

    createSoftReverbBuffer(ctx, durationSec, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * durationSec);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.55;
        }
      }
      return impulse;
    }

    initAudioCtx() {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return false;
        this.audioCtx = new AudioContextClass();

        const warmthFilter = this.audioCtx.createBiquadFilter();
        warmthFilter.type = "lowpass";
        warmthFilter.frequency.value = 1850;
        warmthFilter.Q.value = 0.5;

        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = 0.0001;

        this.dryGain = this.audioCtx.createGain();
        this.dryGain.gain.value = 0.72;

        this.reverbGain = this.audioCtx.createGain();
        this.reverbGain.gain.value = 0.42;

        const convolver = this.audioCtx.createConvolver();
        convolver.buffer = this.createSoftReverbBuffer(this.audioCtx, 2.8, 2.4);

        warmthFilter.connect(this.dryGain);
        warmthFilter.connect(convolver);
        convolver.connect(this.reverbGain);

        this.dryGain.connect(this.masterGain);
        this.reverbGain.connect(this.masterGain);
        this.masterGain.connect(this.audioCtx.destination);

        this.inputBus = warmthFilter;
      }

      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
      return true;
    }

    playPianoNote(freq, startOffset, durationSec, peak) {
      if (!this.audioCtx || !this.inputBus) return;
      const now = this.audioCtx.currentTime + (startOffset || 0);

      const fundamental = this.audioCtx.createOscillator();
      const harmonic2 = this.audioCtx.createOscillator();
      const harmonic3 = this.audioCtx.createOscillator();
      const noteEnv = this.audioCtx.createGain();
      const h2Gain = this.audioCtx.createGain();
      const h3Gain = this.audioCtx.createGain();

      fundamental.type = "sine";
      harmonic2.type = "triangle";
      harmonic3.type = "sine";

      const detune = (Math.random() - 0.5) * 3.5;
      fundamental.frequency.setValueAtTime(freq, now);
      harmonic2.frequency.setValueAtTime(freq * 2, now);
      harmonic3.frequency.setValueAtTime(freq * 3, now);
      fundamental.detune.setValueAtTime(detune, now);
      harmonic2.detune.setValueAtTime(-detune, now);

      h2Gain.gain.value = 0.16;
      h3Gain.gain.value = 0.04;

      noteEnv.gain.setValueAtTime(0.0001, now);
      noteEnv.gain.linearRampToValueAtTime(peak, now + 0.032);
      noteEnv.gain.exponentialRampToValueAtTime(peak * 0.42, now + durationSec * 0.35);
      noteEnv.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      fundamental.connect(noteEnv);
      harmonic2.connect(h2Gain);
      h2Gain.connect(noteEnv);
      harmonic3.connect(h3Gain);
      h3Gain.connect(noteEnv);
      noteEnv.connect(this.inputBus);

      fundamental.start(now);
      harmonic2.start(now);
      harmonic3.start(now);
      fundamental.stop(now + durationSec + 0.08);
      harmonic2.stop(now + durationSec + 0.08);
      harmonic3.stop(now + durationSec + 0.08);
    }

    playWarmPad(freqs, durationSec) {
      if (!this.audioCtx || !this.inputBus) return;
      const now = this.audioCtx.currentTime;
      freqs.forEach((f) => {
        const osc = this.audioCtx.createOscillator();
        const env = this.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.032, now + 0.9);
        env.gain.linearRampToValueAtTime(0.024, now + durationSec - 0.8);
        env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(env);
        env.connect(this.inputBus);
        osc.start(now);
        osc.stop(now + durationSec + 0.1);
      });
    }

    startSynth() {
      if (!this.audioCtx || !this.masterGain) return;
      if (this.synthTimer) clearInterval(this.synthTimer);

      const now = this.audioCtx.currentTime;
      const targetGain = Math.max(0.0001, Math.min(0.75, this.volume));
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(targetGain, now + 0.85);

      const bars = [
        { pad: [174.61, 261.63, 329.63], arp: [174.61, 220.0, 261.63, 329.63], mel: [523.25, null, 440.0, 523.25] },
        { pad: [164.81, 261.63, 392.0], arp: [164.81, 196.0, 261.63, 392.0], mel: [587.33, 523.25, 440.0, null] },
        { pad: [146.83, 220.0, 261.63], arp: [146.83, 220.0, 261.63, 349.23], mel: [440.0, null, 392.0, 349.23] },
        { pad: [116.54, 174.61, 220.0], arp: [116.54, 174.61, 220.0, 293.66], mel: [349.23, 392.0, 440.0, null] },
        { pad: [196.0, 233.08, 293.66], arp: [196.0, 233.08, 293.66, 349.23], mel: [392.0, null, 440.0, 466.16] },
        { pad: [110.0, 196.0, 261.63], arp: [110.0, 196.0, 261.63, 329.63], mel: [523.25, null, 440.0, 392.0] },
        { pad: [116.54, 174.61, 293.66], arp: [116.54, 174.61, 220.0, 293.66], mel: [440.0, 392.0, 349.23, null] },
        { pad: [130.81, 196.0, 293.66], arp: [130.81, 174.61, 233.08, 293.66], mel: [392.0, null, 349.23, 329.63] }
      ];

      const beatMs = 820;

      const triggerBeat = () => {
        if (!this.isPlaying || this.mode !== "synth") return;
        const barIdx = Math.floor(this.stepIndex / 4) % bars.length;
        const beatInBar = this.stepIndex % 4;
        const bar = bars[barIdx];

        if (beatInBar === 0) {
          this.playWarmPad(bar.pad, (beatMs * 4.2) / 1000);
        }

        const bassFreq = bar.arp[beatInBar];
        this.playPianoNote(bassFreq, 0, beatInBar === 0 ? 3.4 : 2.3, beatInBar === 0 ? 0.14 : 0.095);

        const melFreq = bar.mel[beatInBar];
        if (melFreq) {
          this.playPianoNote(melFreq, 0.02 + Math.random() * 0.015, 2.75, 0.145);
        }

        this.stepIndex++;
      };

      this.isPlaying = true;
      triggerBeat();
      this.synthTimer = setInterval(triggerBeat, beatMs);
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
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.42);
      }
    }
  }

  window.RomanticAudioPlayer = RomanticAudioPlayer;
})();
