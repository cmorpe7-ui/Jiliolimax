/* Shared sound effects for both slot pages. */
class SlotAudio {
  constructor(theme) {
    this.base = './assets/audio/' + theme;
    this.muted = localStorage.getItem('royalplus_muted') === '1';
    this.active = new Set();
    this.samples = {};
    // The extracted Bounty clips already include multiple layers.
    this.exclusive = theme === 'bounty';
    this.current = null;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && location.protocol !== 'file:') {
      this.ctx = new Context();
      const cues = ['spin','stop','scatter','anticipation','pop','forge','shatter','drop','win','big','click','lose'];
      if (theme === 'bounty') {
        cues.push('free-spin','free-stop','free-scatter','third','retrigger','intro','start','collect',
          'total','cascade','free-pop','slam','tumble','mega','super','finale');
      }
      for (const cue of cues) {
        fetch(this.base + '-' + cue + '.wav')
          .then(response => response.arrayBuffer())
          .then(bytes => this.ctx.decodeAudioData(bytes))
          .then(buffer => { this.samples[cue] = buffer; })
          .catch(() => {}); // play() can also use a media element directly.
      }
    }
    const start = () => {
      this.started = true;
      this.resume();
    };
    document.addEventListener('click', start, true);
    document.addEventListener('keydown', start, true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause();
      else if (this.started) this.resume();
    });
    window.addEventListener('pagehide', () => this.pause());
    window.addEventListener('pageshow', () => { if (this.started) this.resume(); });
  }

  stopCue(cue) {
    if (!this.current || (cue && this.current.cue !== cue)) return;
    const { voice, gain } = this.current;
    this.current = null;
    if (gain) {
      // Soften cuts between recorded effects to avoid clicks.
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.012);
      voice.stop(now + 0.012);
    } else {
      voice.pause();
      this.active.delete(voice);
    }
  }

  resume() {
    if (this.muted || document.hidden) return;
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  pause() {
    for (const voice of this.active) {
      if (voice.stop) voice.stop();
      else voice.pause();
    }
    this.active.clear();
    this.current = null;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('royalplus_muted', this.muted ? '1' : '0');
    if (this.muted) this.pause();
    else this.resume();
    return this.muted;
  }

  play(cue, step = 0) {
    if (this.muted || document.hidden) return;
    if (this.current) {
      // Incidental sounds must never interrupt a scatter, win or bonus.
      if (['click','stop','free-stop','anticipation'].includes(cue)) return;
      this.stopCue();
    }
    const rate = 2 ** (Math.min(step, 7) / 12);
    const volume = ['stop','free-stop','click','drop','shatter'].includes(cue) ? 0.28 : 0.52;
    let voice, gain;
    if (this.samples[cue]) {
      voice = this.ctx.createBufferSource();
      voice.buffer = this.samples[cue];
      voice.playbackRate.value = rate;
      gain = this.ctx.createGain();
      gain.gain.value = volume;
      voice.connect(gain).connect(this.ctx.destination);
      voice.start();
    } else {
      voice = new Audio(this.base + '-' + cue + '.wav');
      voice.preservesPitch = false;
      voice.playbackRate = rate;
      voice.volume = volume;
      voice.play().catch(() => voice.onended());
    }
    this.active.add(voice);
    if (this.exclusive) this.current = { cue, voice, gain };
    voice.onended = () => {
      this.active.delete(voice);
      if (this.current?.voice === voice) this.current = null;
    };
  }

  win() { this.play('win'); } // Wallet demo refill
}
