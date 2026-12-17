/* ==========================================================================
   audio.js — Lightweight Web Audio API Synthesizer for Startorch Academy
   Zero external audio files required; graceful unlock on first interaction.
   ========================================================================== */

window.StartorchAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, { type = 'sine', gain = 0.08, delay = 0, slideTo = null } = {}) {
    const ac = ensureContext();
    if (!ac) return;

    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const vol = ac.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(val) {
      enabled = !!val;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) this.playClick();
      return enabled;
    },
    playClick() {
      tone(580, 0.07, { type: 'triangle', gain: 0.06, slideTo: 760 });
    },
    playPraise() {
      // Bright campus chime triad (C5 - E5 - G5 - C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, 0.24, { type: 'sine', gain: 0.055, delay: i * 0.055 });
      });
    },
    playTap() {
      tone(740, 0.09, { type: 'sine', gain: 0.06, slideTo: 1120 });
      tone(1120, 0.14, { type: 'triangle', gain: 0.04, delay: 0.05 });
    },
    playMascot() {
      // Playful Fleet Snowfluff melodic chirp
      tone(880, 0.08, { type: 'triangle', gain: 0.06 });
      tone(1174.66, 0.1, { type: 'triangle', gain: 0.06, delay: 0.07 });
      tone(1318.51, 0.16, { type: 'sine', gain: 0.055, delay: 0.14 });
    },
    playTick() {
      tone(920 + Math.random() * 140, 0.022, { type: 'sine', gain: 0.014 });
    },
    playOverdrive() {
      // Celebratory academy fanfare arpeggio
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      fanfare.forEach((n, i) => {
        tone(n, 0.34, { type: 'triangle', gain: 0.065, delay: i * 0.07 });
      });
    },
    playPop() {
      tone(440, 0.06, { type: 'sine', gain: 0.045, slideTo: 720 });
    }
  };
})();
