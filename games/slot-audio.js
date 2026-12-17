/* Shared by the two themed slot pages. Each page owns one music loop. */
class SlotAudio {
  constructor(theme) {
    this.base = './assets/audio/' + theme;
    this.muted = localStorage.getItem('royalplus_muted') === '1';
    this.active = new Set();
    this.music = new Audio(this.base + '.mp3');
    this.music.loop = true;
    this.music.volume = 0.28;
    this.samples = {};
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && location.protocol !== 'file:') {
      this.ctx = new Context();
      for (const cue of ['spin','stop','scatter','anticipation','pop','forge','shatter','drop','win','big','click','lose']) {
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

  resume() {
    if (this.muted || document.hidden) return;
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.music.paused) this.music.play().catch(() => {});
  }

  pause() {
    this.music.pause();
    for (const voice of this.active) {
      if (voice.stop) voice.stop();
      else voice.pause();
    }
    this.active.clear();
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
    const rate = 2 ** (Math.min(step, 7) / 12);
    const volume = ['stop','click','drop','shatter'].includes(cue) ? 0.28 : 0.52;
    let voice;
    if (this.samples[cue]) {
      voice = this.ctx.createBufferSource();
      voice.buffer = this.samples[cue];
      voice.playbackRate.value = rate;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      voice.connect(gain).connect(this.ctx.destination);
      voice.start();
    } else {
      voice = new Audio(this.base + '-' + cue + '.wav');
      voice.preservesPitch = false;
      voice.playbackRate = rate;
      voice.volume = volume;
      voice.play().catch(() => this.active.delete(voice));
    }
    this.active.add(voice);
    voice.onended = () => this.active.delete(voice);
  }

  win() { this.play('win'); } // Wallet demo refill
}
