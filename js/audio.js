/* ==========================================================================
   audio.js — PE-LAB Audio Manager (SFX + Voice + Campus BGM + Fleet Snowfluff)
   - Smooth rAF cubic easing for BGM & Fleet Snowfluff Radio ducking when VA
     starts and gentle release hold + smooth fade-up when VA finishes.
   - Locked Fleet Snowfluff Radio powered by YouTube IFrame Player API
     (strictly restricted to the 10 curated video IDs; 0 KB repo overhead).
   - Silent voice intro cache warmer for instant character voice playback.
   ========================================================================== */

window.StartorchAudio = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let bgmVolume = 0.34;
  let voiceVolume = 0.85;
  let mobileDataSaver = false;

  // Smooth Ducking State (applies seamlessly to BOTH Local BGM & Fleet Snowfluff YT Radio)
  const DUCK_TARGET = 0.24;
  const DUCK_DOWN_MS = 240;
  const DUCK_RELEASE_HOLD_MS = 180;
  const DUCK_UP_MS = 900;

  let currentDuck = 1.0;
  let duckAnimRaf = null;
  let duckReleaseTimer = null;
  let lastYtVolSent = -1;

  // Character Voice Engine
  const voiceAudio = new Audio();
  voiceAudio.preload = 'none';
  const playedIntroSet = new Set();
  const lastVoiceMap = new Map();
  const warmedVoices = new Set();
  let isVoicePlaying = false;
  let isVoiceSwitching = false;
  let onVoiceStateCb = null;

  // Local Campus BGM Radio Engine (10 MP3s — Somber Starflash preloaded & auto-started)
  const bgmAudio = new Audio();
  bgmAudio.preload = 'auto';
  let currentTrackIndex = 0; // Default: Somber Starflash
  let isBgmPlaying = false;
  let isShuffle = false;
  let isLoopOne = false;
  let onBgmStateCb = null;
  let bgmFade = 1.0;
  let bgmFadeRaf = null;
  let awaitingAutoplayUnlock = false;
  let userStoppedBgm = false;
  let unlockListenersAttached = false;
  let lastAutoUnlockAt = 0;

  // Locked Fleet Snowfluff Radio Engine (10 Fixed YouTube IDs via YT IFrame API)
  let ytApiPromise = null;
  let ytPlayer = null;
  let ytReady = false;
  let ytMountId = 'fleet-yt-host';
  let fleetIndex = 0;
  let isFleetPlaying = false;
  let isFleetLoading = false;
  let isFleetShuffle = false;
  let isFleetLoopOne = false;
  let pendingFleetAction = null;
  let onFleetStateCb = null;
  let onFleetErrorCb = null;

  /* ---------- Smooth Ducking & Volume Ramping ---------- */

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function applyEffectiveVolumes(forceYt = false) {
    const effLocal = clamp01(bgmVolume * currentDuck * bgmFade);
    bgmAudio.volume = effLocal;

    if (ytReady && ytPlayer && typeof ytPlayer.setVolume === 'function') {
      const effYt = clamp01(bgmVolume * currentDuck);
      const ytVol = Math.round(effYt * 100);
      if (forceYt || ytVol !== lastYtVolSent) {
        lastYtVolSent = ytVol;
        try {
          ytPlayer.setVolume(ytVol);
        } catch {
          // Ignore transient YT player bridge errors
        }
      }
    }
  }

  function fadeInBgm(durationMs = 700) {
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = null;
    }
    bgmFade = 0.01;
    applyEffectiveVolumes();
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      bgmFade = 1 - Math.pow(1 - t, 3);
      applyEffectiveVolumes();
      if (t < 1) {
        bgmFadeRaf = requestAnimationFrame(step);
      } else {
        bgmFade = 1.0;
        applyEffectiveVolumes();
        bgmFadeRaf = null;
      }
    };
    bgmFadeRaf = requestAnimationFrame(step);
  }

  function rampDuck(target, durationMs, easing = 'inOut') {
    if (duckAnimRaf) {
      cancelAnimationFrame(duckAnimRaf);
      duckAnimRaf = null;
    }
    const startVal = currentDuck;
    const diff = target - startVal;
    if (Math.abs(diff) < 0.002 || durationMs <= 0) {
      currentDuck = target;
      applyEffectiveVolumes();
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      let eased;
      if (easing === 'out') {
        // Quick, velvety dip when VA starts
        eased = 1 - Math.pow(1 - t, 3);
      } else {
        // Gentle S-curve recovery when VA finishes
        eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
      currentDuck = startVal + diff * eased;
      applyEffectiveVolumes();

      if (t < 1) {
        duckAnimRaf = requestAnimationFrame(step);
      } else {
        currentDuck = target;
        applyEffectiveVolumes();
        duckAnimRaf = null;
      }
    };
    duckAnimRaf = requestAnimationFrame(step);
  }

  function triggerDuckDown() {
    clearTimeout(duckReleaseTimer);
    duckReleaseTimer = null;
    rampDuck(DUCK_TARGET, DUCK_DOWN_MS, 'out');
  }

  function scheduleDuckRecovery() {
    clearTimeout(duckReleaseTimer);
    duckReleaseTimer = setTimeout(() => {
      duckReleaseTimer = null;
      if (!isVoicePlaying && !isVoiceSwitching) {
        rampDuck(1.0, DUCK_UP_MS, 'inOut');
      }
    }, DUCK_RELEASE_HOLD_MS);
  }

  /* ---------- Voice Audio Events ---------- */

  voiceAudio.addEventListener('play', () => {
    isVoicePlaying = true;
    isVoiceSwitching = false;
    triggerDuckDown();
    if (onVoiceStateCb) onVoiceStateCb(true);
  });

  const endVoice = () => {
    if (isVoiceSwitching) return;
    isVoicePlaying = false;
    scheduleDuckRecovery();
    if (onVoiceStateCb) onVoiceStateCb(false);
  };
  voiceAudio.addEventListener('ended', endVoice);
  voiceAudio.addEventListener('pause', endVoice);
  voiceAudio.addEventListener('error', () => {
    isVoiceSwitching = false;
    endVoice();
  });

  /* ---------- Local Campus BGM Events ---------- */

  bgmAudio.addEventListener('play', () => {
    isBgmPlaying = true;
    // Ensure Fleet Snowfluff Radio pauses so the two radios never overlap
    pauseFleetRadio();
    applyEffectiveVolumes();
    if (onBgmStateCb) onBgmStateCb();
    // Silently warm next track metadata/buffer while listening
    warmNextBgmTrack();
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

  function warmNextBgmTrack() {
    if (mobileDataSaver) return;
    const tracks = getTracks();
    if (tracks.length < 2) return;
    const conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    const nextIdx = (currentTrackIndex + 1) % tracks.length;
    const nextPath = encodeURI(tracks[nextIdx].path);
    fetch(nextPath, { priority: 'low' }).catch(() => {});
  }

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

    // Begin smooth duck-down immediately and prevent pause() from falsely triggering recovery
    isVoiceSwitching = true;
    triggerDuckDown();

    voiceAudio.pause();
    voiceAudio.src = encodeURI(clip);
    voiceAudio.volume = voiceVolume;
    voiceAudio.currentTime = 0;

    const p = voiceAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay blocked or aborted — gracefully recover BGM volume
        isVoiceSwitching = false;
        isVoicePlaying = false;
        scheduleDuckRecovery();
        if (onVoiceStateCb) onVoiceStateCb(false);
      });
    }
  }

  function stopVoice() {
    isVoiceSwitching = false;
    voiceAudio.pause();
    voiceAudio.currentTime = 0;
  }

  async function preloadVoiceUrl(url) {
    if (!url || warmedVoices.has(url)) return;
    warmedVoices.add(url);
    try {
      await fetch(encodeURI(url), { priority: 'low' });
    } catch {
      warmedVoices.delete(url);
    }
  }

  /* ---------- Local Campus BGM Methods ---------- */

  function getTracks() {
    return window.STARTORCH_BGMS || [];
  }

  function clearAutoplayUnlock() {
    if (!unlockListenersAttached) return;
    unlockListenersAttached = false;
    awaitingAutoplayUnlock = false;
    window.removeEventListener('pointerdown', handleFirstInteractionUnlock, true);
    window.removeEventListener('keydown', handleFirstInteractionUnlock, true);
    window.removeEventListener('touchstart', handleFirstInteractionUnlock, true);
  }

  function handleFirstInteractionUnlock(e) {
    if (userStoppedBgm || isFleetPlaying || isFleetLoading) {
      clearAutoplayUnlock();
      return;
    }
    // If the user's very first click is explicitly on a Fleet Snowfluff button or BGM play button, let that handler drive playback
    const target = e && e.target && e.target.closest ? e.target.closest('#btn-fleet-play, #fleet-list, #btn-bgm-play') : null;
    if (target) {
      clearAutoplayUnlock();
      return;
    }

    clearAutoplayUnlock();
    lastAutoUnlockAt = performance.now();
    bgmFade = 0.01;
    applyEffectiveVolumes();
    const p = bgmAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        fadeInBgm(650);
      }).catch(() => {
        // Still blocked (e.g. non-activation key like Shift); keep listening
        bgmFade = 1.0;
        attachAutoplayUnlock();
      });
    } else {
      fadeInBgm(650);
    }
  }

  function attachAutoplayUnlock() {
    if (unlockListenersAttached || userStoppedBgm) return;
    unlockListenersAttached = true;
    awaitingAutoplayUnlock = true;
    window.addEventListener('pointerdown', handleFirstInteractionUnlock, true);
    window.addEventListener('keydown', handleFirstInteractionUnlock, true);
    window.addEventListener('touchstart', handleFirstInteractionUnlock, true);
    if (onBgmStateCb) onBgmStateCb();
  }

  function startDefaultBgm() {
    const tracks = getTracks();
    if (!tracks.length) return;
    currentTrackIndex = 0; // Somber Starflash
    userStoppedBgm = false;
    bgmAudio.preload = 'auto';
    bgmAudio.src = encodeURI(tracks[0].path);
    bgmAudio.load();

    bgmFade = 0.01;
    applyEffectiveVolumes();
    const p = bgmAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        clearAutoplayUnlock();
        fadeInBgm(750);
      }).catch(() => {
        // Browser autoplay policy requires first user gesture; audio is already preloaded for 0ms start
        bgmFade = 1.0;
        attachAutoplayUnlock();
      });
    } else {
      fadeInBgm(750);
    }
    if (onBgmStateCb) onBgmStateCb();
  }

  function loadTrack(index, autoplay = true) {
    const tracks = getTracks();
    if (!tracks.length) return;
    clearAutoplayUnlock();
    currentTrackIndex = (index + tracks.length) % tracks.length;
    const track = tracks[currentTrackIndex];
    bgmAudio.src = encodeURI(track.path);
    bgmFade = 1.0;
    applyEffectiveVolumes();
    if (autoplay) {
      userStoppedBgm = false;
      pauseFleetRadio();
      bgmAudio.play().catch(() => {});
    }
    if (onBgmStateCb) onBgmStateCb();
  }

  function toggleBgm() {
    const tracks = getTracks();
    if (!tracks.length) return false;
    clearAutoplayUnlock();
    if (!bgmAudio.src) {
      loadTrack(currentTrackIndex, true);
      return true;
    }
    if (bgmAudio.paused) {
      userStoppedBgm = false;
      bgmFade = 1.0;
      applyEffectiveVolumes();
      pauseFleetRadio();
      bgmAudio.play().catch(() => {});
      return true;
    } else {
      userStoppedBgm = true;
      bgmAudio.pause();
      return false;
    }
  }

  function pauseBgm() {
    clearAutoplayUnlock();
    userStoppedBgm = true;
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
    bgmVolume = clamp01(val);
    applyEffectiveVolumes(true);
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
      awaitingUnlock: awaitingAutoplayUnlock,
      justUnlocked: performance.now() - lastAutoUnlockAt < 400,
      volume: bgmVolume,
      shuffle: isShuffle,
      loopOne: isLoopOne
    };
  }

  /* ---------- Locked Fleet Snowfluff YouTube Radio (Fixed 10 IDs Only!) ---------- */

  function getFleetTracks() {
    return window.FLEET_SNOWFLUFF_TRACKS || [];
  }

  function notifyFleet() {
    if (onFleetStateCb) onFleetStateCb();
  }

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve, reject) => {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Gagal memuat YouTube Player API.'));
      };
      document.head.appendChild(tag);
    });
    return ytApiPromise;
  }

  async function ensureFleetPlayer(initialVideoId) {
    if (ytReady && ytPlayer) return ytPlayer;
    if (ytPlayer && !ytReady) return null;

    isFleetLoading = true;
    notifyFleet();

    const YT = await loadYouTubeApi();
    const mountEl = document.getElementById(ytMountId);
    if (!mountEl) {
      isFleetLoading = false;
      notifyFleet();
      return null;
    }

    const playerVars = {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      rel: 0,
      modestbranding: 1,
      iv_load_policy: 3,
      playsinline: 1
    };
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new YT.Player(ytMountId, {
      height: '200',
      width: '200',
      host: 'https://www.youtube-nocookie.com',
      videoId: initialVideoId,
      playerVars,
      events: {
        onReady: () => {
          ytReady = true;
          isFleetLoading = false;
          applyEffectiveVolumes(true);
          if (pendingFleetAction) {
            const act = pendingFleetAction;
            pendingFleetAction = null;
            act();
          } else {
            try { ytPlayer.playVideo(); } catch {}
          }
          notifyFleet();
        },
        onStateChange: (e) => {
          const S = YT.PlayerState;
          if (e.data === S.PLAYING) {
            isFleetPlaying = true;
            isFleetLoading = false;
            pauseBgm();
            applyEffectiveVolumes(true);
            notifyFleet();
          } else if (e.data === S.BUFFERING) {
            isFleetLoading = true;
            notifyFleet();
          } else if (e.data === S.PAUSED) {
            isFleetPlaying = false;
            isFleetLoading = false;
            notifyFleet();
          } else if (e.data === S.ENDED) {
            isFleetPlaying = false;
            isFleetLoading = false;
            if (isFleetLoopOne) {
              try {
                ytPlayer.seekTo(0);
                ytPlayer.playVideo();
              } catch {}
            } else {
              nextFleetTrack(true);
            }
          }
        },
        onError: (e) => {
          isFleetLoading = false;
          isFleetPlaying = false;
          notifyFleet();
          const tracks = getFleetTracks();
          const failed = tracks[fleetIndex];
          if (onFleetErrorCb) {
            onFleetErrorCb(failed, e.data);
          }
          // Skip cleanly to the next curated Fleet Snowfluff track on embed error
          if (tracks.length > 1) {
            setTimeout(() => nextFleetTrack(true), 900);
          }
        }
      }
    });

    return ytPlayer;
  }

  function loadFleetTrack(index, autoplay = true) {
    const tracks = getFleetTracks();
    if (!tracks.length) return;
    fleetIndex = (index + tracks.length) % tracks.length;
    const track = tracks[fleetIndex];
    if (autoplay) pauseBgm();

    if (ytReady && ytPlayer) {
      try {
        if (autoplay) {
          ytPlayer.loadVideoById(track.id);
          isFleetLoading = true;
        } else {
          ytPlayer.cueVideoById(track.id);
        }
        applyEffectiveVolumes(true);
      } catch {}
      notifyFleet();
      return;
    }

    pendingFleetAction = () => {
      if (!ytPlayer) return;
      try {
        if (autoplay) ytPlayer.loadVideoById(track.id);
        else ytPlayer.cueVideoById(track.id);
        applyEffectiveVolumes(true);
      } catch {}
    };

    ensureFleetPlayer(track.id).catch(() => {
      isFleetLoading = false;
      notifyFleet();
      if (onFleetErrorCb) onFleetErrorCb(track, 'API_LOAD_FAILED');
    });
    notifyFleet();
  }

  function toggleFleetRadio() {
    const tracks = getFleetTracks();
    if (!tracks.length) return false;

    if (!ytPlayer || !ytReady) {
      loadFleetTrack(fleetIndex, true);
      return true;
    }

    if (isFleetPlaying) {
      pauseFleetRadio();
      return false;
    } else {
      pauseBgm();
      try {
        applyEffectiveVolumes(true);
        ytPlayer.playVideo();
      } catch {}
      return true;
    }
  }

  function pauseFleetRadio() {
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try {
        const st = ytPlayer.getPlayerState ? ytPlayer.getPlayerState() : -1;
        if (st === 1 || st === 3) {
          ytPlayer.pauseVideo();
        }
      } catch {}
    }
    if (isFleetPlaying || isFleetLoading) {
      isFleetPlaying = false;
      isFleetLoading = false;
      notifyFleet();
    }
  }

  function nextFleetTrack(autoplay = true) {
    const tracks = getFleetTracks();
    if (!tracks.length) return;
    if (isFleetShuffle && tracks.length > 1) {
      let n = Math.floor(Math.random() * tracks.length);
      if (n === fleetIndex) n = (n + 1) % tracks.length;
      loadFleetTrack(n, autoplay);
    } else {
      loadFleetTrack(fleetIndex + 1, autoplay);
    }
  }

  function prevFleetTrack(autoplay = true) {
    loadFleetTrack(fleetIndex - 1, autoplay);
  }

  function toggleFleetShuffle() {
    isFleetShuffle = !isFleetShuffle;
    notifyFleet();
    return isFleetShuffle;
  }

  function toggleFleetLoopOne() {
    isFleetLoopOne = !isFleetLoopOne;
    notifyFleet();
    return isFleetLoopOne;
  }

  function getFleetState() {
    const tracks = getFleetTracks();
    return {
      index: fleetIndex,
      track: tracks[fleetIndex] || null,
      playing: isFleetPlaying,
      loading: isFleetLoading,
      volume: bgmVolume,
      shuffle: isFleetShuffle,
      loopOne: isFleetLoopOne
    };
  }

  return {
    // Global mode
    setMobileMode(v) { mobileDataSaver = !!v; },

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
    preloadVoiceUrl,
    onVoiceState(cb) { onVoiceStateCb = cb; },

    // Local Campus BGM Radio
    startDefaultBgm,
    loadTrack,
    toggleBgm,
    pauseBgm,
    nextTrack,
    prevTrack,
    setBgmVolume,
    toggleShuffle,
    toggleLoopOne,
    getBgmState,
    onBgmState(cb) { onBgmStateCb = cb; },

    // Locked Fleet Snowfluff Radio (10 Fixed YouTube IDs)
    loadFleetTrack,
    toggleFleetRadio,
    pauseFleetRadio,
    nextFleetTrack,
    prevFleetTrack,
    toggleFleetShuffle,
    toggleFleetLoopOne,
    getFleetState,
    onFleetState(cb) { onFleetStateCb = cb; },
    onFleetError(cb) { onFleetErrorCb = cb; }
  };
})();
