'use strict';
(function (M) {
  M.Audio = class {
    constructor() { this.enabled = false; this.context = null; this.volume = .25; }
    async toggle() {
      if (!this.context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) throw new Error('audioUnavailable');
        this.context = new Context();
        const length = this.context.sampleRate * 4, buffer = this.context.createBuffer(1, length, this.context.sampleRate), data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < length; i++) { last = (last + (Math.random() * 2 - 1) * .025) / 1.025; data[i] = last * 3; }
        this.source = this.context.createBufferSource(); this.source.buffer = buffer; this.source.loop = true;
        this.filter = this.context.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 750;
        this.gain = this.context.createGain(); this.gain.gain.value = 0;
        this.source.connect(this.filter).connect(this.gain).connect(this.context.destination); this.source.start();
      }
      await this.context.resume(); this.enabled = !this.enabled; this.setVolume(this.volume); return this.enabled;
    }
    setVolume(volume) { this.volume = volume; if (this.gain) this.gain.gain.setTargetAtTime(this.enabled ? volume * .23 : 0, this.context.currentTime, .3); }
    update(sim) {
      if (!this.enabled) return;
      this.filter.frequency.setTargetAtTime(sim.weather === 'rain' ? 1900 : sim.paused ? 180 : 450 + sim.metrics.avgSpeed * 15, this.context.currentTime, 1);
    }
  };
})(window.Metro);
