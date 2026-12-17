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
    this.channels = new Map();
    this.tracks = { base: this.music };
    if (theme === 'bounty') {
      const free = new Audio(this.base + '-free.mp3');
      free.loop = true;
      free.volume = this.music.volume;
      this.tracks.free = free;
    }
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

  setTrack(name) {
    if (this.music === this.tracks[name]) return;
    this.music.pause();
    this.music = this.tracks[name];
    this.music.currentTime = 0;
    if (this.started) this.resume();
  }

  stopChannel(channel) {
    const voice = this.channels.get(channel);
    if (!voice) return;
    if (voice.stop) voice.stop();
    else voice.pause();
    this.active.delete(voice);
    this.channels.delete(channel);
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
    this.channels.clear();
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('royalplus_muted', this.muted ? '1' : '0');
    if (this.muted) this.pause();
    else this.resume();
    return this.muted;
  }

  play(cue, step = 0, channel = null) {
    if (channel) this.stopChannel(channel);
    if (this.muted || document.hidden) return;
    const rate = 2 ** (Math.min(step, 7) / 12);
    const volume = ['stop','free-stop','click','drop','shatter'].includes(cue) ? 0.28 : 0.52;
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
      voice.play().catch(() => voice.onended());
    }
    this.active.add(voice);
    if (channel) this.channels.set(channel, voice);
    voice.onended = () => {
      this.active.delete(voice);
      if (channel && this.channels.get(channel) === voice) this.channels.delete(channel);
    };
  }

  win() { this.play('win'); } // Wallet demo refill
}
