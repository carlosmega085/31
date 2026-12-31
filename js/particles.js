/**
 * =====================================================================
 *  PARTÍCULAS AMBIENTALES Y CELEBRACIÓN DE AÑO NUEVO
 *  Renderizado ligero en Canvas 2D con respeto a prefers-reduced-motion
 * =====================================================================
 */

(function () {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function drawFourPointStar(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
    ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
    ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
    ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTinyHeart(ctx, x, y, size, color, alpha, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation || 0);
    ctx.scale(size, size);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0.35);
    ctx.bezierCurveTo(-0.55, -0.05, -0.95, -0.58, -0.45, -0.88);
    ctx.bezierCurveTo(-0.15, -1.06, 0, -0.74, 0, -0.62);
    ctx.bezierCurveTo(0, -0.74, 0.15, -1.06, 0.45, -0.88);
    ctx.bezierCurveTo(0.95, -0.58, 0.55, -0.05, 0, 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  class AmbientParticles {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.mode = "dark";
      this.particles = [];
      this.rafId = null;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.init();
    }

    init() {
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.populate();
      if (reducedMotionQuery.matches) {
        this.renderStatic();
      } else {
        this.loop();
      }
      reducedMotionQuery.addEventListener?.("change", () => {
        if (reducedMotionQuery.matches) {
          cancelAnimationFrame(this.rafId);
          this.renderStatic();
        } else {
          this.loop();
        }
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    populate() {
      const count = Math.min(48, Math.max(24, Math.floor((this.width * this.height) / 22000)));
      this.particles = Array.from({ length: count }, (_, i) => ({
        x: rand(0, this.width),
        y: rand(0, this.height),
        r: rand(0.9, 2.7),
        vy: rand(-0.22, -0.06),
        vx: rand(-0.08, 0.08),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.012, 0.03),
        type: i % 5 === 0 ? "star" : i % 13 === 0 ? "heart" : "orb",
        tone: i % 3 === 0 ? "rose" : i % 2 === 0 ? "gold" : "ivory"
      }));
    }

    setMode(mode) {
      this.mode = mode;
      if (reducedMotionQuery.matches) {
        this.renderStatic();
      }
    }

    getColor(tone) {
      if (this.mode === "light") {
        if (tone === "rose") return "#c78995";
        if (tone === "gold") return "#b88f50";
        return "#d8b8be";
      }
      if (tone === "rose") return "#e8bfc7";
      if (tone === "gold") return "#e9cd99";
      return "#fff7ec";
    }

    drawFrame(tick) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const baseAlpha = this.mode === "light" ? 0.36 : 0.62;

      for (const p of this.particles) {
        if (tick) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;
          if (p.y < -12) {
            p.y = this.height + 12;
            p.x = rand(0, this.width);
          }
          if (p.x < -12) p.x = this.width + 12;
          if (p.x > this.width + 12) p.x = -12;
        }

        const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
        const alpha = baseAlpha * twinkle;
        const color = this.getColor(p.tone);

        if (p.type === "star") {
          drawFourPointStar(ctx, p.x, p.y, p.r * 2.1, color, alpha);
        } else if (p.type === "heart") {
          drawTinyHeart(ctx, p.x, p.y, p.r * 2.2, color, alpha * 0.72, Math.sin(p.phase) * 0.16);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    renderStatic() {
      this.drawFrame(false);
    }

    loop() {
      this.drawFrame(true);
      this.rafId = requestAnimationFrame(() => this.loop());
    }
  }

  class CelebrationParticles {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.sparks = [];
      this.active = false;
      this.rafId = null;
      this.autoTimer = null;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    burst(x, y, count) {
      if (reducedMotionQuery.matches) return;
      const originX = typeof x === "number" ? x : rand(this.width * 0.2, this.width * 0.8);
      const originY = typeof y === "number" ? y : rand(this.height * 0.18, this.height * 0.48);
      const palette = ["#f2d8a6", "#e0b673", "#ecc2ca", "#fff6ea", "#d89aa7"];

      const total = count || 34;
      for (let i = 0; i < total; i++) {
        const angle = (Math.PI * 2 * i) / total + rand(-0.18, 0.18);
        const speed = rand(1.1, 4.1);
        const kind = i % 7 === 0 ? "heart" : i % 4 === 0 ? "star" : "dot";
        this.sparks.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.2, 0.9),
          gravity: 0.032,
          drag: 0.985,
          life: 1,
          decay: rand(0.008, 0.015),
          size: kind === "heart" ? rand(5, 8.5) : rand(1.8, 3.8),
          color: palette[i % palette.length],
          kind,
          rotation: rand(-0.4, 0.4)
        });
      }

      if (!this.rafId) {
        this.loop();
      }
    }

    risingHeartWave() {
      if (reducedMotionQuery.matches) return;
      const palette = ["#e8bcc4", "#f0d39d", "#fff2e6"];
      for (let i = 0; i < 12; i++) {
        this.sparks.push({
          x: rand(this.width * 0.12, this.width * 0.88),
          y: this.height + rand(8, 36),
          vx: rand(-0.35, 0.35),
          vy: rand(-2.2, -1.1),
          gravity: -0.003,
          drag: 0.996,
          life: 1,
          decay: rand(0.0045, 0.0075),
          size: rand(5.5, 9.5),
          color: palette[i % palette.length],
          kind: "heart",
          rotation: rand(-0.25, 0.25)
        });
      }
      if (!this.rafId) {
        this.loop();
      }
    }

    startAmbientCelebration() {
      if (this.active) return;
      this.active = true;
      this.burst(this.width * 0.5, this.height * 0.32, 42);
      setTimeout(() => this.burst(this.width * 0.28, this.height * 0.38, 28), 320);
      setTimeout(() => this.burst(this.width * 0.72, this.height * 0.34, 28), 640);
      this.risingHeartWave();

      this.autoTimer = setInterval(() => {
        if (!this.active) return;
        this.burst(rand(this.width * 0.18, this.width * 0.82), rand(this.height * 0.16, this.height * 0.48), 28);
        if (Math.random() > 0.45) {
          this.risingHeartWave();
        }
      }, 2800);
    }

    stopAmbientCelebration() {
      this.active = false;
      if (this.autoTimer) {
        clearInterval(this.autoTimer);
        this.autoTimer = null;
      }
    }

    loop() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        if (s.kind === "heart") {
          drawTinyHeart(ctx, s.x, s.y, s.size, s.color, s.life * 0.85, s.rotation);
        } else if (s.kind === "star") {
          drawFourPointStar(ctx, s.x, s.y, s.size * 1.9, s.color, s.life * 0.95);
        } else {
          ctx.save();
          ctx.globalAlpha = s.life * 0.95;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (this.sparks.length > 0) {
        this.rafId = requestAnimationFrame(() => this.loop());
      } else {
        this.rafId = null;
      }
    }
  }

  window.AppParticles = {
    AmbientParticles,
    CelebrationParticles
  };
})();
