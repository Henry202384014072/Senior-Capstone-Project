/*
 * Audio abstraction.
 *
 * AbstractAudioService defines the small contract the Game needs. The Web
 * Audio implementation is injected by main.js; a silent implementation keeps
 * the game functional on browsers without AudioContext.
 */
(function (global) {
  'use strict';

  const NB = global.NeonBreakout;

  class AbstractAudioService {
    constructor() {
      this.muted = false;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    isMuted() {
      return this.muted;
    }

    beep() {
      throw new Error('AbstractAudioService.beep() must be implemented');
    }
  }

  class WebAudioService extends AbstractAudioService {
    constructor(AudioCtor) {
      super();
      this.AudioCtor = AudioCtor;
      this.context = null;
    }

    ensureContext() {
      if (this.context) return this.context;
      if (!this.AudioCtor) return null;
      this.context = new this.AudioCtor();
      return this.context;
    }

    beep(freq, duration = 0.07, type = 'square', volume = 0.035) {
      if (this.muted) return;
      const ac = this.ensureContext();
      if (!ac) return;
      if (ac.state === 'suspended') ac.resume();

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const now = ac.currentTime;
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration);
    }
  }

  class SilentAudioService extends AbstractAudioService {
    beep() {
      // Deliberately silent.
    }
  }

  NB.AbstractAudioService = AbstractAudioService;
  NB.WebAudioService = WebAudioService;
  NB.SilentAudioService = SilentAudioService;
})(window);
