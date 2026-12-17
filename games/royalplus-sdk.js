/**
 * ROYALPLUS PH — Shared Game SDK (Wallet Sync, Web Audio SFX & RoyalFX Juice Engine)
 * Works seamlessly both inside the lobby iframe and when opened standalone.
 */
(function (global) {
  'use strict';

  function formatPHP(amount) {
    const val = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    return '₱' + val.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  /* =========================================================================
     1. ENHANCED WEB AUDIO SYNTHESIZER
  ========================================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem('royalplus_muted') === '1';
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem('royalplus_muted', this.muted ? '1' : '0');
      return this.muted;
    }

    tone(freq, duration = 0.08, type = 'sine', volume = 0.08, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq * (this.pitch || 1), now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo * (this.pitch || 1), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume * (this.level || 1), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.025);
    }

    click() {
      this.tone(640, 0.04, 'triangle', 0.055, 0, 820);
    }

    chip() {
      this.tone(1280, 0.035, 'sine', 0.065);
      this.tone(1920, 0.04, 'triangle', 0.045, 0.02);
    }

    spin() {
      this.tone(220, 0.11, 'sawtooth', 0.045, 0, 420);
      this.tone(330, 0.09, 'triangle', 0.045, 0.035, 520);
    }

    reelStop(idx = 0) {
      const base = 140 + idx * 28;
      this.tone(base, 0.075, 'triangle', 0.085, 0, base * 0.72);
      this.tone(base * 2.5, 0.035, 'sine', 0.035, 0.01);
    }

    anticipation() {
      for (let i = 0; i < 6; i++) {
        this.tone(320 + i * 75, 0.09, 'sawtooth', 0.045, i * 0.09, 360 + i * 90);
      }
    }

    pop(combo = 1) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
      const f = scale[Math.min(Math.max(0, combo - 1), scale.length - 1)];
      this.tone(f, 0.09, 'sine', 0.085, 0, f * 1.12);
      this.tone(f * 1.5, 0.12, 'triangle', 0.06, 0.035);
    }

    card() {
      this.tone(480, 0.045, 'triangle', 0.055, 0, 260);
      this.tone(760, 0.03, 'sine', 0.03, 0.015);
    }

    dice() {
      for (let i = 0; i < 6; i++) {
        this.tone(240 + Math.random() * 480, 0.04, 'square', 0.032, i * 0.048);
      }
    }

    bounce() {
      const f = 680 + Math.random() * 320;
      this.tone(f, 0.035, 'sine', 0.042, 0, f * 1.2);
    }

    wheelTick() {
      this.tone(920, 0.022, 'triangle', 0.045, 0, 520);
    }

    lightning() {
      this.tone(110, 0.24, 'sawtooth', 0.085, 0, 55);
      this.tone(1180, 0.11, 'square', 0.05, 0.02, 340);
      this.tone(720, 0.15, 'sawtooth', 0.045, 0.07, 180);
    }

    coinShower(count = 8) {
      const n = Math.min(count, 16);
      for (let i = 0; i < n; i++) {
        const f = 1480 + Math.random() * 720;
        this.tone(f, 0.07, 'sine', 0.038, i * 0.055, f * 1.08);
      }
    }

    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.18, 'triangle', 0.085, i * 0.06);
      });
      this.coinShower(5);
    }

    bigWin() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
        this.tone(f, 0.28, 'triangle', 0.095, i * 0.07);
        this.tone(f * 0.5, 0.25, 'sine', 0.05, i * 0.07);
      });
      this.coinShower(14);
    }

    lose() {
      this.tone(240, 0.11, 'sine', 0.045, 0, 190);
      this.tone(185, 0.15, 'sine', 0.04, 0.075, 145);
    }
  }

  /* =========================================================================
     2. ROYALFX — 60FPS CANVAS PARTICLES, COINS, LIGHTNING, SHAKE & COUNT-UP
  ========================================================================= */
  class RoyalFX {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.particles = [];
      this.bolts = [];
      this.floats = [];
      this.rings = [];
      this.flashAlpha = 0;
      this.flashColor = '#fde047';
      this.rafId = null;
      this.running = false;
      this.injectStyles();
    }

    injectStyles() {
      if (document.querySelector) {
        const vp = document.querySelector('meta[name="viewport"]');
        if (vp && vp.content && !vp.content.includes('viewport-fit')) {
          vp.content += ', viewport-fit=cover';
        }
      }
      if (document.getElementById('royal-fx-styles')) return;
      const st = document.createElement('style');
      st.id = 'royal-fx-styles';
      st.textContent = `
        *, *::before, *::after {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
        html, body {
          height: 100dvh !important;
          overscroll-behavior: none;
        }
        body {
          padding-top: env(safe-area-inset-top, 0px);
          padding-bottom: env(safe-area-inset-bottom, 0px);
        }
        .overflow-y-auto, .overflow-auto {
          -webkit-overflow-scrolling: touch;
        }
        @media (max-width: 640px) {
          button:not(.w-7):not(.h-7), [role="button"] {
            min-height: 36px;
          }
        }
        @keyframes rfx-shake-sm {
          0%,100% { transform: translate(0,0); }
          20% { transform: translate(-3px, 2px); }
          40% { transform: translate(3px, -2px); }
          60% { transform: translate(-2px, -2px); }
          80% { transform: translate(2px, 2px); }
        }
        @keyframes rfx-shake-lg {
          0%,100% { transform: translate(0,0) rotate(0deg); }
          15% { transform: translate(-6px, 4px) rotate(-0.6deg); }
          30% { transform: translate(6px, -5px) rotate(0.6deg); }
          45% { transform: translate(-5px, -3px) rotate(-0.4deg); }
          60% { transform: translate(5px, 4px) rotate(0.4deg); }
          80% { transform: translate(-3px, 2px) rotate(0deg); }
        }
        .rfx-shake-sm { animation: rfx-shake-sm 0.28s cubic-bezier(.36,.07,.19,.97) both; }
        .rfx-shake-lg { animation: rfx-shake-lg 0.44s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes rfx-pop-in {
          0% { transform: scale(0.55); opacity: 0; }
          60% { transform: scale(1.09); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .rfx-pop-in { animation: rfx-pop-in 0.36s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes rfx-balance-bump {
          0% { transform: scale(1); }
          40% { transform: scale(1.16); filter: brightness(1.35); }
          100% { transform: scale(1); filter: brightness(1); }
        }
        .rfx-bump { animation: rfx-balance-bump 0.35s ease-out; }
      `;
      document.head.appendChild(st);
    }

    ensureCanvas() {
      if (this.canvas) return;
      const c = document.createElement('canvas');
      c.id = 'royal-fx-overlay';
      c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(c);
      this.canvas = c;
      this.ctx = c.getContext('2d');
      const resize = () => {
        const dpr = Math.min(global.devicePixelRatio || 1, 2);
        c.width = Math.floor(global.innerWidth * dpr);
        c.height = Math.floor(global.innerHeight * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      global.addEventListener('resize', resize);
    }

    startLoop() {
      this.ensureCanvas();
      if (this.running) return;
      this.running = true;
      const tick = () => {
        this.render();
        if (this.particles.length || this.bolts.length || this.floats.length || this.rings.length || this.flashAlpha > 0.01) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.ctx.clearRect(0, 0, global.innerWidth, global.innerHeight);
          this.running = false;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    elementCenter(el) {
      if (!el || !el.getBoundingClientRect) {
        return { x: global.innerWidth / 2, y: global.innerHeight / 2 };
      }
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    shake(el, large = false) {
      const target = el || document.body;
      const cls = large ? 'rfx-shake-lg' : 'rfx-shake-sm';
      target.classList.remove('rfx-shake-sm', 'rfx-shake-lg');
      void target.offsetWidth;
      target.classList.add(cls);
      setTimeout(() => target.classList.remove(cls), large ? 460 : 300);
    }

    bump(el) {
      if (!el) return;
      el.classList.remove('rfx-bump');
      void el.offsetWidth;
      el.classList.add('rfx-bump');
    }

    flash(color = '#fde047', alpha = 0.24) {
      this.flashColor = color;
      this.flashAlpha = Math.max(this.flashAlpha, alpha);
      this.startLoop();
    }

    ring(x, y, color = '#fde047', maxR = 68) {
      this.rings.push({ x, y, r: 8, maxR, color, alpha: 0.95 });
      this.startLoop();
    }

    burst(x, y, color = '#fde047', count = 18) {
      const n = global.innerWidth <= 480 ? Math.max(5, Math.round(count * 0.65)) : count;
      const palette = Array.isArray(color) ? color : [color, '#ffffff', '#f5b942'];
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.45;
        const spd = 2.2 + Math.random() * 5.8;
        this.particles.push({
          kind: 'spark',
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          size: 2.5 + Math.random() * 3.5,
          color: palette[Math.floor(Math.random() * palette.length)],
          life: 1,
          decay: 0.025 + Math.random() * 0.022,
          gravity: 0.14
        });
      }
      this.ring(x, y, palette[0], 54);
      this.startLoop();
    }

    burstEl(el, color = '#fde047', count = 16) {
      const { x, y } = this.elementCenter(el);
      this.burst(x, y, color, count);
    }

    coinFountain(count = 26, originX = null, originY = null) {
      const n = global.innerWidth <= 480 ? Math.max(8, Math.round(count * 0.65)) : count;
      const ox = originX ?? global.innerWidth / 2;
      const oy = originY ?? global.innerHeight * 0.65;
      for (let i = 0; i < n; i++) {
        const spread = (Math.random() - 0.5) * 10.5;
        this.particles.push({
          kind: 'coin',
          x: ox + (Math.random() - 0.5) * 80,
          y: oy + (Math.random() - 0.5) * 20,
          vx: spread,
          vy: -(7.5 + Math.random() * 7.5),
          size: 9 + Math.random() * 4,
          spin: Math.random() * Math.PI * 2,
          spinSpeed: 0.18 + Math.random() * 0.22,
          life: 1,
          decay: 0.011 + Math.random() * 0.008,
          gravity: 0.34
        });
      }
      this.startLoop();
    }

    confetti(count = 45) {
      const n = global.innerWidth <= 480 ? Math.max(12, Math.round(count * 0.65)) : count;
      const colors = ['#fde047', '#10b981', '#e11d48', '#38bdf8', '#f59e0b', '#ffffff'];
      for (let i = 0; i < n; i++) {
        this.particles.push({
          kind: 'confetti',
          x: Math.random() * global.innerWidth,
          y: -15 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 4,
          vy: 2.5 + Math.random() * 4.5,
          w: 7 + Math.random() * 5,
          h: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          rotSpd: (Math.random() - 0.5) * 0.25,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1,
          decay: 0.009 + Math.random() * 0.006,
          gravity: 0.06
        });
      }
      this.startLoop();
    }

    lightningTo(targetX, targetY, startX = null, startY = 0, color = '#fde047') {
      const sx = startX ?? targetX + (Math.random() - 0.5) * 140;
      const pts = [{ x: sx, y: startY }];
      const segs = 9;
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        pts.push({
          x: sx + (targetX - sx) * t + (Math.random() - 0.5) * 44,
          y: startY + (targetY - startY) * t + (Math.random() - 0.5) * 16
        });
      }
      pts.push({ x: targetX, y: targetY });
      this.bolts.push({ pts, color, life: 1 });
      this.burst(targetX, targetY, [color, '#38bdf8', '#ffffff'], 16);
      this.flash(color, 0.16);
      this.startLoop();
    }

    lightningEl(el, color = '#fde047') {
      const { x, y } = this.elementCenter(el);
      this.lightningTo(x, y, null, 0, color);
    }

    floatText(x, y, text, color = '#fde047', size = 20) {
      this.floats.push({
        x, y, text, color, size,
        vy: -1.65,
        life: 1,
        scale: 0.6
      });
      this.startLoop();
    }

    floatEl(el, text, color = '#fde047', size = 18) {
      const { x, y } = this.elementCenter(el);
      this.floatText(x, y - 10, text, color, size);
    }

    countUp(el, from, to, duration = 650, formatter = formatPHP) {
      if (!el) return;
      const start = performance.now();
      const diff = to - from;
      if (Math.abs(diff) < 0.01) {
        el.textContent = formatter(to);
        return;
      }
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        el.textContent = formatter(from + diff * ease);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = formatter(to);
      };
      requestAnimationFrame(step);
    }

    render() {
      const ctx = this.ctx;
      const W = global.innerWidth, H = global.innerHeight;
      ctx.clearRect(0, 0, W, H);

      // Screen flash
      if (this.flashAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = this.flashAlpha;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        this.flashAlpha *= 0.84;
      }

      // Expanding shockwave rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.r += (rg.maxR - rg.r) * 0.22;
        rg.alpha -= 0.055;
        if (rg.alpha <= 0) { this.rings.splice(i, 1); continue; }
        ctx.save();
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.strokeStyle = rg.color;
        ctx.globalAlpha = rg.alpha;
        ctx.lineWidth = 3 * rg.alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Lightning bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.life -= 0.075;
        if (b.life <= 0) { this.bolts.splice(i, 1); continue; }
        ctx.save();
        ctx.beginPath();
        b.pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = b.life;
        ctx.lineWidth = 5 * b.life;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 18;
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * b.life;
        ctx.stroke();
        ctx.restore();
      }

      // Particles (sparks, coins, confetti)
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.life -= p.decay;
        if (p.life <= 0 || p.y > H + 40) { this.particles.splice(i, 1); continue; }

        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        if (p.kind === 'coin') {
          p.spin += p.spinSpeed;
          const sx = Math.max(0.18, Math.abs(Math.cos(p.spin)));
          ctx.translate(p.x, p.y);
          ctx.scale(sx, 1);
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          const grad = ctx.createRadialGradient(-3, -3, 1, 0, 0, p.size);
          grad.addColorStop(0, '#fff9c4');
          grad.addColorStop(0.55, '#f5b942');
          grad.addColorStop(1, '#92400e');
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = '#fef08a';
          ctx.stroke();
          ctx.fillStyle = '#451a03';
          ctx.font = `900 ${Math.round(p.size)}px JetBrains Mono`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('₱', 0, 1);
        } else if (p.kind === 'confetti') {
          p.rot += p.rotSpd;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating win callouts
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.y += f.vy;
        f.vy *= 0.96;
        f.scale += (1 - f.scale) * 0.25;
        f.life -= 0.02;
        if (f.life <= 0) { this.floats.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.scale, f.scale);
        ctx.globalAlpha = Math.min(1, f.life * 1.6);
        ctx.font = `900 ${f.size}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(8,12,20,0.92)';
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
      }
    }
  }

  /* =========================================================================
     3. TWO-WAY LOBBY WALLET BRIDGE
  ========================================================================= */
  const WALLET_STORAGE_KEY = 'royalplus_wallet_balance';

  function readStoredWalletBalance() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(WALLET_STORAGE_KEY);
      if (raw === null || raw === '') return null;
      const val = parseFloat(raw);
      return Number.isFinite(val) && val >= 0 ? Number(val.toFixed(2)) : null;
    } catch (e) {
      return null;
    }
  }

  function writeStoredWalletBalance(val) {
    try {
      if (global.localStorage && Number.isFinite(val) && val >= 0) {
        global.localStorage.setItem(WALLET_STORAGE_KEY, String(Number(val.toFixed(2))));
      }
    } catch (e) {}
  }

  class RoyalBridge {
    constructor(options = {}) {
      const params = new URLSearchParams(global.location.search);
      const urlMode = (params.get('mode') || 'real').toLowerCase();
      const urlBal = parseFloat(params.get('balance'));
      this.embedded = global.parent !== global;
      const storedBal = this.embedded ? null : readStoredWalletBalance();

      this.gameId = options.gameId || params.get('game') || 'unknown-game';
      this.mode = urlMode === 'demo' ? 'demo' : 'real';
      this.balance = Number.isFinite(urlBal) && urlBal >= 0
        ? Number(urlBal.toFixed(2))
        : (storedBal !== null ? storedBal : 10000);
      this.listeners = new Set();
      this.sfx = new SoundEngine();
      if (!['super-ace-deluxe','wild-bounty-showdown'].includes(this.gameId) && /^[a-z0-9-]+$/.test(this.gameId)) {
        const header = document.querySelector('header > div:first-child > div:first-child');
        if (header && !header.querySelector('h1')) {
          const emblem = document.createElement('img');
          emblem.src = './assets/covers/' + this.gameId + '.webp';
          emblem.alt = '';
          emblem.className = 'w-full h-full object-cover rounded-lg';
          header.replaceChildren(emblem);
        }
        const seed = Array.from(this.gameId).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
        this.sfx.pitch = 2 ** ((seed % 9 - 4) / 12);
        this.sfx.level = 0.72;
        if (localStorage.getItem('rp.motion') === 'reduce' || global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const style = document.createElement('style');
          style.textContent = '* { animation-duration: 1ms !important; animation-iteration-count: 1 !important; transition-duration: 1ms !important; }';
          document.head.append(style);
        }
      }
      this.fx = new RoyalFX();

      global.addEventListener('message', (event) => {
        if (!this.embedded || event.source !== global.parent || event.origin !== global.location.origin || !event.data || typeof event.data !== 'object') return;
        const data = event.data;
        if (data.type === 'ROYALPLUS_INIT' || data.type === 'ROYALPLUS_WALLET_UPDATE') {
          if (data.mode) {
            this.mode = String(data.mode).toLowerCase() === 'demo' ? 'demo' : 'real';
          }
          if (typeof data.balance === 'number' && Number.isFinite(data.balance)) {
            if (this.mode === 'real' || data.type === 'ROYALPLUS_INIT') {
              this.balance = Math.max(0, Number(data.balance.toFixed(2)));

            }
          }
          this._emit();
        }
      });

      global.addEventListener('storage', (event) => {
        if (this.embedded || !event || event.key !== WALLET_STORAGE_KEY || this.mode !== 'real') return;
        const next = parseFloat(event.newValue);
        if (Number.isFinite(next) && next >= 0 && next !== this.balance) {
          this.balance = Number(next.toFixed(2));
          this._emit();
        }
      });

      if (global.parent && global.parent !== global) {
        try {
          global.parent.postMessage({
            type: 'ROYALPLUS_GAME_READY',
            gameId: this.gameId
          }, global.location.origin === 'null' ? '*' : global.location.origin);
        } catch (e) {}
      }
    }

    onChange(cb) {
      this.listeners.add(cb);
      cb({ balance: this.balance, mode: this.mode });
      return () => this.listeners.delete(cb);
    }

    _emit() {
      const state = { balance: this.balance, mode: this.mode };
      this.listeners.forEach((cb) => {
        try { cb(state); } catch (e) {}
      });
    }

    setBalance(newBalance) {
      if (!Number.isFinite(newBalance)) return false;
      this.balance = Math.max(0, Number(newBalance.toFixed(2)));
      this._emit();

      if (this.mode === 'real') {
        if (!this.embedded) writeStoredWalletBalance(this.balance);
        if (global.parent && global.parent !== global) {
          try {
            global.parent.postMessage({
              type: 'ROYALPLUS_BALANCE_SYNC',
              gameId: this.gameId,
              balance: this.balance
            }, global.location.origin === 'null' ? '*' : global.location.origin);
          } catch (e) {}
        }
      }
      return true;
    }

    debit(amount) {
      const cost = Number(amount);
      if (!Number.isFinite(cost) || cost <= 0) return false;
      if (this.balance + 0.0001 < cost) return false;
      this.setBalance(this.balance - cost);
      return true;
    }

    credit(amount) {
      const win = Number(amount);
      if (!Number.isFinite(win) || win <= 0) return;
      this.setBalance(this.balance + win);
    }

    refillDemo(amount = 50000) {
      if (this.mode !== 'demo') return;
      this.setBalance(this.balance + amount);
      this.sfx.win();
      this.fx.coinFountain(18);
    }
  }

  global.RoyalSDK = {
    formatPHP,
    escapeHTML,
    SoundEngine,
    RoyalFX,
    RoyalBridge,
    createBridge(options) {
      return new RoyalBridge(options);
    }
  };
})(window);
