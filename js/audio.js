/* ==========================================================================
   audio.js — PE-LAB Audio Manager (Web Audio SFX + Character Voice + BGM Radio)
   - Lazy-loads BGM & Voice files on demand (optimal for GitHub Pages)
   - Auto-ducks BGM volume smoothly while a character voice line is playing
   - Prioritizes character `intro` voice clip on first appearance per session
   ========================================================================== */

window.StartorchAudio = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let bgmVolume = 0.34;
  let voiceVolume = 0.85;

  // Character Voice Engine
  const voiceAudio = new Audio();
  voiceAudio.preload = 'none';
  const playedIntroSet = new Set();
  const lastVoiceMap = new Map();
  let isVoicePlaying = false;
  let onVoiceStateCb = null;

  // Campus BGM Radio Engine
  const bgmAudio = new Audio();
  bgmAudio.preload = 'none';
  let currentTrackIndex = 0; // Default: index 0 = Somber Starflash
  let isBgmPlaying = false;
  let isShuffle = false;
  let isLoopOne = false;
  let onBgmStateCb = null;

  function applyBgmVolume() {
    // Duck BGM gently while character voice speaks
    bgmAudio.volume = isVoicePlaying ? bgmVolume * 0.32 : bgmVolume;
  }

  voiceAudio.addEventListener('play', () => {
    isVoicePlaying = true;
    applyBgmVolume();
    if (onVoiceStateCb) onVoiceStateCb(true);
  });

  const endVoice = () => {
    isVoicePlaying = false;
    applyBgmVolume();
    if (onVoiceStateCb) onVoiceStateCb(false);
  };
  voiceAudio.addEventListener('ended', endVoice);
  voiceAudio.addEventListener('pause', endVoice);
  voiceAudio.addEventListener('error', endVoice);

  bgmAudio.addEventListener('play', () => {
    isBgmPlaying = true;
    applyBgmVolume();
    if (onBgmStateCb) onBgmStateCb();
  });

  bgmAudio.addEventListener('pause', () => {
    isBgmPlaying = false;
    if (onBgmStateCb) onBgmStateCb();
  });

  bgmAudio.addEventListener('ended', () => {
    if (isLoopOne) {
      bgmAudio.currentTime = 0;
      bgmAudio.play().catch(() => {});
    } else {
      nextTrack(true);
    }
  });

  /* ---------- Web Audio API Synth SFX ---------- */

  function ensureContext() {
    if (!sfxEnabled) return null;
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

  /* ---------- Character Voice Methods ---------- */

  function playCharacterVoice(char, { forceIntro = false, forceReplay = false } = {}) {
    if (!voiceEnabled || !char || !char.voices) return;

    let clip = null;
    const hasIntro = !!char.voices.intro;
    const lines = char.voices.lines || [];

    if ((forceIntro || !playedIntroSet.has(char.id)) && hasIntro) {
      clip = char.voices.intro;
      playedIntroSet.add(char.id);
    } else if (forceReplay && lastVoiceMap.has(char.id)) {
      clip = lastVoiceMap.get(char.id);
    } else {
      const pool = lines.length ? lines : (hasIntro ? [char.voices.intro] : []);
      if (!pool.length) return;
      const last = lastVoiceMap.get(char.id);
      const filtered = pool.length > 1 ? pool.filter((c) => c !== last) : pool;
      clip = filtered[Math.floor(Math.random() * filtered.length)];
    }

    if (!clip) return;
    lastVoiceMap.set(char.id, clip);

    voiceAudio.pause();
    voiceAudio.src = encodeURI(clip);
    voiceAudio.volume = voiceVolume;
    voiceAudio.currentTime = 0;
    voiceAudio.play().catch(() => {
      // Autoplay may be blocked before first user gesture; fail silently
    });
  }

  function stopVoice() {
    voiceAudio.pause();
    voiceAudio.currentTime = 0;
  }

  /* ---------- BGM Radio Methods ---------- */

  function getTracks() {
    return window.STARTORCH_BGMS || [];
  }

  function loadTrack(index, autoplay = true) {
    const tracks = getTracks();
    if (!tracks.length) return;
    currentTrackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentTrackIndex];
    bgmAudio.src = encodeURI(track.path);
    applyBgmVolume();
    if (autoplay) {
      bgmAudio.play().catch(() => {});
    }
    if (onBgmStateCb) onBgmStateCb();
  }

  function toggleBgm() {
    const tracks = getTracks();
    if (!tracks.length) return false;
    if (!bgmAudio.src) {
      loadTrack(currentTrackIndex, true);
      return true;
    }
    if (bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
      return true;
    } else {
      bgmAudio.pause();
      return false;
    }
  }

  function pauseBgm() {
    if (!bgmAudio.paused) bgmAudio.pause();
  }

  function nextTrack(autoplay = true) {
    const tracks = getTracks();
    if (!tracks.length) return;
    if (isShuffle && tracks.length > 1) {
      let n = Math.floor(Math.random() * tracks.length);
      if (n === currentTrackIndex) n = (n + 1) % tracks.length;
      loadTrack(n, autoplay);
    } else {
      loadTrack(currentTrackIndex + 1, autoplay);
    }
  }

  function prevTrack(autoplay = true) {
    loadTrack(currentTrackIndex - 1, autoplay);
  }

  function setBgmVolume(val) {
    bgmVolume = Math.max(0, Math.min(1, val));
    applyBgmVolume();
  }

  function toggleShuffle() {
    isShuffle = !isShuffle;
    if (onBgmStateCb) onBgmStateCb();
    return isShuffle;
  }

  function toggleLoopOne() {
    isLoopOne = !isLoopOne;
    if (onBgmStateCb) onBgmStateCb();
    return isLoopOne;
  }

  function getBgmState() {
    const tracks = getTracks();
    return {
      index: currentTrackIndex,
      track: tracks[currentTrackIndex] || null,
      playing: isBgmPlaying,
      volume: bgmVolume,
      shuffle: isShuffle,
      loopOne: isLoopOne
    };
  }

  return {
    // SFX
    isEnabled: () => sfxEnabled,
    setEnabled: (v) => { sfxEnabled = !!v; },
    toggle() {
      sfxEnabled = !sfxEnabled;
      if (sfxEnabled) this.playClick();
      return sfxEnabled;
    },
    playClick() { tone(580, 0.07, { type: 'triangle', gain: 0.055, slideTo: 760 }); },
    playPraise() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        tone(n, 0.22, { type: 'sine', gain: 0.045, delay: i * 0.055 });
      });
    },
    playTap() {
      tone(740, 0.09, { type: 'sine', gain: 0.05, slideTo: 1120 });
      tone(1120, 0.14, { type: 'triangle', gain: 0.035, delay: 0.05 });
    },
    playMascot() {
      tone(880, 0.08, { type: 'triangle', gain: 0.055 });
      tone(1174.66, 0.1, { type: 'triangle', gain: 0.055, delay: 0.07 });
      tone(1318.51, 0.16, { type: 'sine', gain: 0.05, delay: 0.14 });
    },
    playTick() { tone(920 + Math.random() * 140, 0.02, { type: 'sine', gain: 0.011 }); },
    playOverdrive() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((n, i) => {
        tone(n, 0.34, { type: 'triangle', gain: 0.06, delay: i * 0.07 });
      });
    },
    playPop() { tone(440, 0.06, { type: 'sine', gain: 0.04, slideTo: 720 }); },

    // Voice
    isVoiceEnabled: () => voiceEnabled,
    setVoiceEnabled(v) {
      voiceEnabled = !!v;
      if (!voiceEnabled) stopVoice();
    },
    toggleVoice() {
      voiceEnabled = !voiceEnabled;
      if (!voiceEnabled) stopVoice();
      return voiceEnabled;
    },
    playCharacterVoice,
    stopVoice,
    onVoiceState(cb) { onVoiceStateCb = cb; },

    // BGM Radio
    loadTrack,
    toggleBgm,
    pauseBgm,
    nextTrack,
    prevTrack,
    setBgmVolume,
    toggleShuffle,
    toggleLoopOne,
    getBgmState,
    onBgmState(cb) { onBgmStateCb = cb; }
  };
})();
