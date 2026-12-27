/* ==========================================================================
   app.js — Main Interactive Controller for PEMUJIAN (PE-LAB // Startorch)
   - 13 Characters (incl. Denia), 156 Praises, 58 Voices (intro-first)
   - 10 Lazy-Loaded Lahai-Roi BGMs (Somber Starflash default) + YouTube Radio
   - Daily Streak, Custom Milestone Card Note, Praise Journal, Origin & Credits
   ========================================================================== */

(() => {
  const STORAGE_KEYS = {
    name: 'pemujian_student_name_v1',
    count: 'pemujian_praise_count_v1',
    sfx: 'pemujian_sfx_enabled_v1',
    voice: 'pemujian_voice_enabled_v1',
    autoBg: 'pemujian_auto_bg_v1',
    metChars: 'pemujian_met_chars_v1',
    favorites: 'pemujian_favorites_v1',
    history: 'pemujian_history_v1',
    streakDate: 'pemujian_streak_date_v1',
    streakCount: 'pemujian_streak_count_v1',
    customNote: 'pemujian_custom_note_v1'
  };

  function safeParseJson(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function computeDailyStreak() {
    const today = getTodayKey();
    const lastDate = localStorage.getItem(STORAGE_KEYS.streakDate);
    let streak = parseInt(localStorage.getItem(STORAGE_KEYS.streakCount) || '0', 10) || 0;

    if (!lastDate) {
      streak = 1;
    } else if (lastDate !== today) {
      const prev = new Date(`${lastDate}T00:00:00`);
      const curr = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((curr - prev) / 86400000);
      streak = diffDays === 1 ? streak + 1 : 1;
    } else if (streak < 1) {
      streak = 1;
    }

    localStorage.setItem(STORAGE_KEYS.streakDate, today);
    localStorage.setItem(STORAGE_KEYS.streakCount, String(streak));
    return streak;
  }

  const state = {
    isMobileMode: false,
    hasBooted: false,
    bgGridBuilt: false,
    studentName: localStorage.getItem(STORAGE_KEYS.name) || '',
    praiseCount: parseInt(localStorage.getItem(STORAGE_KEYS.count) || '0', 10) || 0,
    streak: computeDailyStreak(),
    customNote: localStorage.getItem(STORAGE_KEYS.customNote) || '',
    metChars: new Set(safeParseJson(localStorage.getItem(STORAGE_KEYS.metChars), [])),
    favorites: safeParseJson(localStorage.getItem(STORAGE_KEYS.favorites), []),
    history: safeParseJson(localStorage.getItem(STORAGE_KEYS.history), []),
    capturedThumbs: new Map(),
    resonance: 0,
    mood: 'all',
    currentCharIndex: 0,
    currentQuote: '',
    lastQuoteMap: new Map(),
    autoBg: localStorage.getItem(STORAGE_KEYS.autoBg) !== 'false',
    currentBgId: 'square',
    activeBgLayer: 'a',
    journalTab: 'favorites',
    typingTimer: null,
    isTyping: false,
    fullTypedText: '',
    overdriveTimers: [],
    hasInteracted: false
  };

  // DOM References
  const el = {
    bgA: document.getElementById('bg-layer-a'),
    bgB: document.getElementById('bg-layer-b'),
    fxCanvas: document.getElementById('fx-canvas'),
    spineCanvas: document.getElementById('spine-canvas'),
    l2dContainer: document.getElementById('l2d-container'),
    l2dLoader: document.getElementById('l2d-loader'),
    loaderText: document.getElementById('loader-text'),
    loaderHint: document.getElementById('loader-hint'),
    tapHint: document.getElementById('tap-hint'),

    locationName: document.getElementById('location-name'),
    locationMode: document.getElementById('location-mode'),
    btnNowPlaying: document.getElementById('btn-now-playing'),
    npTitle: document.getElementById('np-title'),

    meterPanel: document.getElementById('meter-panel'),
    streakPill: document.getElementById('streak-pill'),
    meterPercent: document.getElementById('meter-percent'),
    meterFill: document.getElementById('meter-fill'),
    praiseCountLabel: document.getElementById('praise-count-label'),
    btnOverdriveTop: document.getElementById('btn-overdrive-top'),

    studentNameDisplay: document.getElementById('student-name-display'),
    btnStudentId: document.getElementById('btn-student-id'),
    btnRadio: document.getElementById('btn-radio'),
    btnVoice: document.getElementById('btn-voice'),
    voiceIcon: document.getElementById('voice-icon'),
    btnJournal: document.getElementById('btn-journal'),
    favCountBadge: document.getElementById('fav-count-badge'),
    btnZoom: document.getElementById('btn-zoom'),
    zoomIcon: document.getElementById('zoom-icon'),
    btnBgPicker: document.getElementById('btn-bg-picker'),
    btnSfx: document.getElementById('btn-sfx'),
    sfxIcon: document.getElementById('sfx-icon'),
    btnAbout: document.getElementById('btn-about'),
    btnMobileMenu: document.getElementById('btn-mobile-menu'),

    btnMascot: document.getElementById('btn-mascot'),
    mascotBubble: document.getElementById('mascot-bubble'),

    charDot: document.getElementById('char-dot'),
    charName: document.getElementById('char-name'),
    charRole: document.getElementById('char-role'),
    btnReplayVoice: document.getElementById('btn-replay-voice'),
    dialogueBody: document.getElementById('dialogue-body'),
    dialogueText: document.getElementById('dialogue-text'),
    sameCharLabel: document.getElementById('same-char-label'),
    btnPraiseRandom: document.getElementById('btn-praise-random'),
    btnPraiseSame: document.getElementById('btn-praise-same'),
    btnFavQuote: document.getElementById('btn-fav-quote'),
    favHeartIcon: document.getElementById('fav-heart-icon'),
    btnMakeCard: document.getElementById('btn-make-card'),
    moodPills: Array.from(document.querySelectorAll('.mood-pill')),

    rosterWrap: document.getElementById('roster-wrap'),
    rosterStrip: document.getElementById('roster-strip'),
    rosterProgressPill: document.getElementById('roster-progress-pill'),
    btnRosterToggle: document.getElementById('btn-roster-toggle'),
    btnOpenDirectory: document.getElementById('btn-open-directory'),
    btnRosterPrev: document.getElementById('btn-roster-prev'),
    btnRosterNext: document.getElementById('btn-roster-next'),

    // Radio Modal
    modalRadio: document.getElementById('modal-radio'),
    btnCloseRadio: document.getElementById('btn-close-radio'),
    radioTabs: Array.from(document.querySelectorAll('.radio-tab')),
    radioPaneLocal: document.getElementById('radio-pane-local'),
    radioPaneFleet: document.getElementById('radio-pane-fleet'),
    radioNowTag: document.getElementById('radio-now-tag'),
    radioNowTitle: document.getElementById('radio-now-title'),
    btnBgmPrev: document.getElementById('btn-bgm-prev'),
    btnBgmPlay: document.getElementById('btn-bgm-play'),
    btnBgmNext: document.getElementById('btn-bgm-next'),
    btnBgmShuffle: document.getElementById('btn-bgm-shuffle'),
    btnBgmLoop: document.getElementById('btn-bgm-loop'),
    bgmVolumeSlider: document.getElementById('bgm-volume-slider'),
    bgmVolumeVal: document.getElementById('bgm-volume-val'),
    bgmList: document.getElementById('bgm-list'),
    fleetCoverWrap: document.getElementById('fleet-cover-wrap'),
    fleetCoverImg: document.getElementById('fleet-cover-img'),
    fleetNowTag: document.getElementById('fleet-now-tag'),
    fleetNowTitle: document.getElementById('fleet-now-title'),
    fleetStatusLine: document.getElementById('fleet-status-line'),
    btnFleetPrev: document.getElementById('btn-fleet-prev'),
    btnFleetPlay: document.getElementById('btn-fleet-play'),
    btnFleetNext: document.getElementById('btn-fleet-next'),
    btnFleetShuffle: document.getElementById('btn-fleet-shuffle'),
    btnFleetLoop: document.getElementById('btn-fleet-loop'),
    fleetVolumeSlider: document.getElementById('fleet-volume-slider'),
    fleetVolumeVal: document.getElementById('fleet-volume-val'),
    fleetList: document.getElementById('fleet-list'),

    // Directory Modal
    modalDirectory: document.getElementById('modal-directory'),
    btnCloseDirectory: document.getElementById('btn-close-directory'),
    directorySubtitle: document.getElementById('directory-subtitle'),
    directoryGrid: document.getElementById('directory-grid'),

    // Journal Modal
    modalJournal: document.getElementById('modal-journal'),
    btnCloseJournal: document.getElementById('btn-close-journal'),
    journalTabs: Array.from(document.querySelectorAll('.journal-tab')),
    tabFavCount: document.getElementById('tab-fav-count'),
    journalList: document.getElementById('journal-list'),

    // Overdrive
    overdriveOverlay: document.getElementById('overdrive-overlay'),
    overdriveFeed: document.getElementById('overdrive-feed'),
    overdriveAward: document.getElementById('overdrive-award'),
    btnCloseOverdrive: document.getElementById('btn-close-overdrive'),
    btnOverdriveDone: document.getElementById('btn-overdrive-done'),

    // Name Modal
    modalName: document.getElementById('modal-name'),
    formName: document.getElementById('form-name'),
    inputStudentName: document.getElementById('input-student-name'),
    btnNameSkip: document.getElementById('btn-name-skip'),

    // BG Modal
    modalBg: document.getElementById('modal-bg'),
    btnCloseBg: document.getElementById('btn-close-bg'),
    toggleAutoBg: document.getElementById('toggle-auto-bg'),
    bgGrid: document.getElementById('bg-grid'),

    // Card Modal
    modalCard: document.getElementById('modal-card'),
    btnCloseCard: document.getElementById('btn-close-card'),
    inputCardNote: document.getElementById('input-card-note'),
    cardCanvas: document.getElementById('card-canvas'),
    btnCardCopy: document.getElementById('btn-card-copy'),
    btnCardDownload: document.getElementById('btn-card-download'),

    // About Modal
    modalAbout: document.getElementById('modal-about'),
    btnCloseAbout: document.getElementById('btn-close-about'),

    // Mobile Soft-Gate & Quick Menu Sheet
    modalMobile: document.getElementById('modal-mobile'),
    btnMobileContinue: document.getElementById('btn-mobile-continue'),
    btnMobileCopy: document.getElementById('btn-mobile-copy'),
    modalMobileMenu: document.getElementById('modal-mobile-menu'),
    btnCloseMobileMenu: document.getElementById('btn-close-mobile-menu'),
    mmenuVoice: document.getElementById('mmenu-voice'),
    mmenuVoiceState: document.getElementById('mmenu-voice-state'),
    mmenuSfx: document.getElementById('mmenu-sfx'),
    mmenuSfxState: document.getElementById('mmenu-sfx-state'),
    mmenuJournal: document.getElementById('mmenu-journal'),
    mmenuFavState: document.getElementById('mmenu-fav-state'),
    mmenuZoom: document.getElementById('mmenu-zoom'),
    mmenuZoomState: document.getElementById('mmenu-zoom-state'),
    mmenuBg: document.getElementById('mmenu-bg'),
    mmenuAbout: document.getElementById('mmenu-about'),

    toast: document.getElementById('toast')
  };

  /* ---------- Helpers ---------- */

  function getDisplayName() {
    return state.studentName.trim() || 'Resonator';
  }

  function getCurrentChar() {
    return window.STARTORCH_CHARACTERS[state.currentCharIndex];
  }

  function getCharAvatarSrc(char) {
    return char.thumbnail || state.capturedThumbs.get(char.id) || null;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPraise(template) {
    return template.replace(/\{name\}/g, getDisplayName());
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.toast.classList.remove('is-show');
    }, 2600);
  }

  /* ---------- Particle Effects ---------- */

  const fx = (() => {
    const canvas = el.fxCanvas;
    const ctx = canvas.getContext('2d');
    const ambient = [];
    const bursts = [];
    const symbols = ['✦', '♪', '★', '✧', '♥', '✿'];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function initAmbient() {
      ambient.length = 0;
      const count = window.innerWidth < 600 ? 22 : 38;
      for (let i = 0; i < count; i++) {
        ambient.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.5 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 0.35,
          vy: 0.25 + Math.random() * 0.55,
          alpha: 0.2 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function spawnBurst(x, y, colors, count = 24) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = 2.6 + Math.random() * 5.8;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          gravity: 0.14,
          life: 1,
          decay: 0.015 + Math.random() * 0.014,
          size: 13 + Math.random() * 11,
          color: colors[i % colors.length],
          symbol: symbols[Math.floor(Math.random() * symbols.length)],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.15
        });
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of ambient) {
        p.x += p.vx + Math.sin(p.phase) * 0.18;
        p.y += p.vy;
        p.phase += 0.018;
        if (p.y > canvas.height + 8) {
          p.y = -8;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -8) p.x = canvas.width + 8;
        if (p.x > canvas.width + 8) p.x = -8;

        ctx.save();
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 2));
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.gravity;
        b.rot += b.vrot;
        b.life -= b.decay;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.font = `700 ${b.size}px "Fredoka", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.symbol, 0, 0);
        ctx.restore();
      }

      requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => {
      resize();
      initAmbient();
    });
    resize();
    initAmbient();
    requestAnimationFrame(loop);

    return { spawnBurst };
  })();

  /* ---------- Theme & Background Management ---------- */

  function applyCharTheme(char) {
    const root = document.documentElement;
    root.style.setProperty('--char-accent', char.accent);
    root.style.setProperty('--char-accent-2', char.accent2);
    root.style.setProperty('--char-soft', `${char.accent}26`);
    root.style.setProperty('--char-glow', `${char.accent}66`);
  }

  function setBackground(bgId, { manual = false } = {}) {
    const bg = window.STARTORCH_BGS.find((b) => b.id === bgId) || window.STARTORCH_BGS[0];
    state.currentBgId = bg.id;
    el.locationName.textContent = bg.name;
    el.locationMode.textContent = state.autoBg ? 'AUTO' : 'MANUAL';

    const nextLayer = state.activeBgLayer === 'a' ? el.bgB : el.bgA;
    const prevLayer = state.activeBgLayer === 'a' ? el.bgA : el.bgB;

    nextLayer.style.backgroundImage = `url("${encodeURI(bg.path)}")`;
    nextLayer.classList.add('is-active');
    prevLayer.classList.remove('is-active');
    state.activeBgLayer = state.activeBgLayer === 'a' ? 'b' : 'a';

    document.querySelectorAll('.bg-option').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bgId === bg.id);
    });

    if (manual) {
      showToast(`🏫 Lokasi pindah ke ${bg.name}`);
    }
  }

  /* ---------- Campus BGM Radio & YouTube Embed Radio ---------- */

  function buildBgmList() {
    el.bgmList.innerHTML = '';
    (window.STARTORCH_BGMS || []).forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bgm-item';
      btn.dataset.trackIdx = idx;
      btn.innerHTML = `
        <span class="bgm-item-left">
          <span class="bgm-num">${String(idx + 1).padStart(2, '0')}</span>
          <span class="bgm-title">${escapeHtml(track.title)}</span>
        </span>
        <span class="bgm-tag">${escapeHtml(track.tag)}</span>
      `;
      btn.addEventListener('click', () => {
        state.hasInteracted = true;
        window.StartorchAudio.loadTrack(idx, true);
      });
      el.bgmList.appendChild(btn);
    });
  }

  function updateMusicStatusPills() {
    const bgm = window.StartorchAudio.getBgmState();
    const fleet = window.StartorchAudio.getFleetState();
    const anyPlaying = bgm.playing || fleet.playing || fleet.loading;

    el.btnRadio.classList.toggle('is-playing', anyPlaying);
    el.btnNowPlaying.classList.toggle('is-playing', anyPlaying);

    if (fleet.playing || fleet.loading) {
      const prefix = fleet.loading && !fleet.playing ? 'Memuat' : 'Fleet';
      el.npTitle.textContent = fleet.track ? `${prefix}: ${fleet.track.title}` : 'Fleet Snowfluff Radio';
    } else if (bgm.playing && bgm.track) {
      el.npTitle.textContent = bgm.track.title;
    } else if (bgm.awaitingUnlock && bgm.track) {
      el.npTitle.textContent = `${bgm.track.title} · Klik untuk mulai`;
    } else if (bgm.track) {
      el.npTitle.textContent = `${bgm.track.title} · Jeda`;
    }
  }

  function updateBgmUI() {
    const s = window.StartorchAudio.getBgmState();
    if (!s.track) return;

    el.radioNowTag.textContent = s.track.tag.toUpperCase();
    el.radioNowTitle.textContent = s.track.title;
    el.btnBgmPlay.textContent = s.playing ? '⏸' : '▶';
    el.btnBgmShuffle.classList.toggle('is-active', s.shuffle);
    el.btnBgmLoop.classList.toggle('is-active', s.loopOne);

    document.querySelectorAll('#bgm-list .bgm-item').forEach((item) => {
      item.classList.toggle('is-active', parseInt(item.dataset.trackIdx, 10) === s.index);
    });

    updateMusicStatusPills();
  }

  function buildFleetList() {
    el.fleetList.innerHTML = '';
    (window.FLEET_SNOWFLUFF_TRACKS || []).forEach((track, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bgm-item';
      btn.dataset.fleetIdx = idx;
      btn.innerHTML = `
        <span class="bgm-item-left">
          <span class="bgm-num">${String(idx + 1).padStart(2, '0')}</span>
          <span class="bgm-title">${escapeHtml(track.title)}</span>
        </span>
        <span class="fleet-item-right">
          <span class="bgm-tag">${escapeHtml(track.tag)}</span>
          <a
            href="https://music.youtube.com/watch?v=${encodeURIComponent(track.id)}"
            target="_blank"
            rel="noopener noreferrer"
            class="fleet-ext-link"
            title="Buka di YouTube Music"
          >↗</a>
        </span>
      `;
      btn.querySelector('.fleet-ext-link').addEventListener('click', (e) => {
        e.stopPropagation();
      });
      btn.addEventListener('click', () => {
        state.hasInteracted = true;
        window.StartorchAudio.loadFleetTrack(idx, true);
      });
      el.fleetList.appendChild(btn);
    });
  }

  function updateFleetUI() {
    const s = window.StartorchAudio.getFleetState();
    if (!s.track) return;

    el.fleetNowTag.textContent = `FLEET SNOWFLUFF · ${s.track.tag.toUpperCase()}`;
    el.fleetNowTitle.textContent = s.track.title;
    el.fleetCoverImg.src = `https://i.ytimg.com/vi/${encodeURIComponent(s.track.id)}/hqdefault.jpg`;
    el.fleetCoverWrap.classList.toggle('is-spinning', s.playing);

    if (s.loading) {
      el.fleetStatusLine.textContent = 'Menghubungkan stream Fleet Snowfluff...';
    } else if (s.playing) {
      el.fleetStatusLine.textContent = '♪ Sedang diputar · Auto-ducking aktif saat VA bicara';
    } else {
      el.fleetStatusLine.textContent = '10 lagu resmi terkunci · Klik ▶ untuk putar';
    }

    el.btnFleetPlay.textContent = s.playing ? '⏸' : (s.loading ? '⏳' : '▶');
    el.btnFleetShuffle.classList.toggle('is-active', s.shuffle);
    el.btnFleetLoop.classList.toggle('is-active', s.loopOne);

    document.querySelectorAll('#fleet-list .bgm-item').forEach((item) => {
      item.classList.toggle('is-active', parseInt(item.dataset.fleetIdx, 10) === s.index);
    });

    updateMusicStatusPills();
  }

  function syncSharedVolume(pct) {
    const val = Math.max(0, Math.min(100, pct));
    el.bgmVolumeSlider.value = val;
    el.bgmVolumeVal.textContent = `${val}%`;
    el.fleetVolumeSlider.value = val;
    el.fleetVolumeVal.textContent = `${val}%`;
    window.StartorchAudio.setBgmVolume(val / 100);
  }

  /* ---------- Smart Idle Silent Preload (Voices + Neighbor L2D & BGs) ---------- */

  const silentPreloader = (() => {
    const preloadedBgs = new Set();
    let started = false;
    let running = false;

    function getNetProfile() {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!conn) return { saveData: false, slow: false, medium: false };
      const type = conn.effectiveType || '';
      return {
        saveData: !!conn.saveData,
        slow: type === 'slow-2g' || type === '2g',
        medium: type === '3g'
      };
    }

    function waitIdle(ms = 900) {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(() => resolve(), { timeout: 2500 });
          } else {
            resolve();
          }
        }, ms);
      });
    }

    function warmBg(bgId) {
      if (!bgId || preloadedBgs.has(bgId)) return;
      const bg = window.STARTORCH_BGS.find((b) => b.id === bgId);
      if (!bg) return;
      preloadedBgs.add(bgId);
      const img = new Image();
      img.decoding = 'async';
      img.src = encodeURI(bg.path);
    }

    function buildNeighborOrder(anchorIndex) {
      const total = window.STARTORCH_CHARACTERS.length;
      const order = [];
      for (let step = 1; step < total; step++) {
        const right = (anchorIndex + step) % total;
        const left = (anchorIndex - step + total) % total;
        if (!order.includes(right) && right !== anchorIndex) order.push(right);
        if (!order.includes(left) && left !== anchorIndex) order.push(left);
      }
      return order;
    }

    async function run(anchorIndex) {
      if (running) return;
      const net = getNetProfile();
      if (net.saveData || net.slow) return;

      running = true;
      try {
        // Stage 1: Silently warm all 13 character intro voices (~400 KB total) for 0ms VA playback
        await waitIdle(1200);
        for (const char of window.STARTORCH_CHARACTERS) {
          if (document.visibilityState !== 'visible') break;
          const firstClip = (char.voices && (char.voices.intro || (char.voices.lines && char.voices.lines[0]))) || null;
          if (firstClip) {
            await window.StartorchAudio.preloadVoiceUrl(firstClip);
          }
          await waitIdle(160);
        }

        // Stage 2: Rolling silent preload of Live2D + BG starting from closest roster neighbors
        const indices = buildNeighborOrder(anchorIndex);
        const maxL2dPreload = net.medium ? 2 : indices.length;
        let done = 0;

        for (const idx of indices) {
          if (done >= maxL2dPreload) break;
          if (document.visibilityState !== 'visible') {
            await waitIdle(3000);
            if (document.visibilityState !== 'visible') break;
          }
          const char = window.STARTORCH_CHARACTERS[idx];
          if (!char) continue;
          warmBg(char.bgId);
          if (!window.StartorchSpineStage.isCached(char.id)) {
            await window.StartorchSpineStage.preloadCharacter(char);
            done++;
            await waitIdle(1200);
          }
        }
      } finally {
        running = false;
      }
    }

    return {
      kick(anchorIndex) {
        // Strictly disabled on mobile so L2D & BGs stay purely on-demand (saves mobile data & GPU RAM)
        if (started || state.isMobileMode) return;
        started = true;
        run(anchorIndex);
      }
    };
  })();

  /* ---------- Collection, Favorites & History Journal ---------- */

  function markCharMet(charId) {
    if (!state.metChars.has(charId)) {
      state.metChars.add(charId);
      localStorage.setItem(STORAGE_KEYS.metChars, JSON.stringify([...state.metChars]));
      updateCollectionUI();

      if (state.metChars.size === window.STARTORCH_CHARACTERS.length) {
        showToast(`🎉 Koleksi Lengkap! Semua ${window.STARTORCH_CHARACTERS.length} Warga Startorch sudah memujimu!`);
        fx.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, ['#fbbf24', '#74e39a', '#ff6ba9', '#38bdf8'], 42);
      }
    }
  }

  function updateCollectionUI() {
    const total = window.STARTORCH_CHARACTERS.length;
    const count = state.metChars.size;
    el.rosterProgressPill.textContent = `${count} / ${total} Terkumpul`;
    el.directorySubtitle.textContent = `${count} dari ${total} warga Startorch sudah memujimu · Pilih siapa yang mau kamu sapa`;

    document.querySelectorAll('.roster-chip').forEach((chip) => {
      chip.classList.toggle('is-met', state.metChars.has(chip.dataset.charId));
    });
  }

  function pushHistory(char, quote) {
    const entry = {
      id: `${char.id}:${quote}`,
      charId: char.id,
      charName: char.name,
      accent: char.accent,
      quote,
      ts: Date.now()
    };
    state.history = [entry, ...state.history.filter((h) => h.id !== entry.id)].slice(0, 30);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  }

  function isCurrentQuoteFavorited() {
    const char = getCurrentChar();
    const key = `${char.id}:${state.currentQuote}`;
    return state.favorites.some((f) => f.id === key);
  }

  function updateFavUI() {
    const saved = isCurrentQuoteFavorited();
    el.btnFavQuote.classList.toggle('is-saved', saved);
    el.favHeartIcon.textContent = saved ? '❤️' : '🤍';

    const count = state.favorites.length;
    el.favCountBadge.textContent = count;
    el.favCountBadge.classList.toggle('is-zero', count === 0);
    el.tabFavCount.textContent = count;
    if (el.mmenuFavState) el.mmenuFavState.textContent = `${count} ❤️`;
  }

  function toggleCurrentFavorite() {
    state.hasInteracted = true;
    const char = getCurrentChar();
    if (!state.currentQuote) return;
    const key = `${char.id}:${state.currentQuote}`;
    const exists = state.favorites.findIndex((f) => f.id === key);

    if (exists !== -1) {
      state.favorites.splice(exists, 1);
      showToast('🤍 Dihapus dari Jurnal Favorit');
    } else {
      state.favorites.unshift({
        id: key,
        charId: char.id,
        charName: char.name,
        accent: char.accent,
        quote: state.currentQuote,
        ts: Date.now()
      });
      state.favorites = state.favorites.slice(0, 60);
      window.StartorchAudio.playTap();
      showToast('❤️ Tersimpan di Jurnal Pujian Favorit!');
    }

    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(state.favorites));
    updateFavUI();
  }

  function renderJournalList() {
    const items = state.journalTab === 'favorites' ? state.favorites : state.history;
    el.journalList.innerHTML = '';

    if (items.length === 0) {
      const emptyMsg =
        state.journalTab === 'favorites'
          ? 'Belum ada pujian favorit. Klik tombol 🤍 di kotak dialog untuk menyimpan pujian yang paling bikin kamu senyum!'
          : 'Belum ada riwayat pujian di sesi ini.';
      el.journalList.innerHTML = `<div class="journal-empty">${emptyMsg}</div>`;
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'journal-item';
      card.style.setProperty('--item-color', item.accent || '#ff6ba9');
      card.innerHTML = `
        <div class="journal-item-head">
          <span class="journal-item-char">${escapeHtml(item.charName)}</span>
          <div class="journal-item-actions">
            <button type="button" class="journal-mini-btn" data-act="copy">📋 Salin</button>
            <button type="button" class="journal-mini-btn" data-act="visit">✨ Sapa</button>
            ${state.journalTab === 'favorites' ? '<button type="button" class="journal-mini-btn" data-act="remove">✕</button>' : ''}
          </div>
        </div>
        <p class="journal-item-quote">“${escapeHtml(item.quote)}”</p>
      `;

      card.querySelector('[data-act="copy"]').addEventListener('click', async () => {
        const text = `"${item.quote}" — ${item.charName} (Startorch Academy · PE-LAB)`;
        try {
          await navigator.clipboard.writeText(text);
          showToast('📋 Pujian disalin!');
        } catch {
          showToast('Gagal menyalin otomatis.');
        }
      });

      card.querySelector('[data-act="visit"]').addEventListener('click', () => {
        const idx = window.STARTORCH_CHARACTERS.findIndex((c) => c.id === item.charId);
        if (idx !== -1) {
          closeModal(el.modalJournal);
          selectCharacter(idx, { countAsPraise: false, playVoice: true });
        }
      });

      const removeBtn = card.querySelector('[data-act="remove"]');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          state.favorites = state.favorites.filter((f) => f.id !== item.id);
          localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(state.favorites));
          updateFavUI();
          renderJournalList();
        });
      }

      el.journalList.appendChild(card);
    });
  }

  /* ---------- Praise Picking & Typewriter ---------- */

  function pickPraise(char) {
    let pool = [];
    if (state.mood === 'all') {
      pool = [...char.praises.tired, ...char.praises.work, ...char.praises.boost];
    } else {
      pool = [...(char.praises[state.mood] || char.praises.boost)];
    }

    const last = state.lastQuoteMap.get(char.id);
    const filtered = pool.length > 1 ? pool.filter((q) => q !== last) : pool;
    const chosen = filtered[Math.floor(Math.random() * filtered.length)];
    state.lastQuoteMap.set(char.id, chosen);
    return formatPraise(chosen);
  }

  function renderHighlightedText(text, showCaret) {
    const name = getDisplayName();
    const safeText = escapeHtml(text);
    const safeName = escapeHtml(name);
    const highlighted = safeName
      ? safeText.split(safeName).join(`<span class="hl-name">${safeName}</span>`)
      : safeText;
    return showCaret ? `${highlighted}<span class="typing-caret"></span>` : highlighted;
  }

  function startTypewriter(text) {
    clearInterval(state.typingTimer);
    state.fullTypedText = text;
    state.currentQuote = text;
    state.isTyping = true;
    updateFavUI();

    let idx = 0;
    const step = text.length > 150 ? 2 : 1;
    el.dialogueText.innerHTML = '<span class="typing-caret"></span>';

    state.typingTimer = setInterval(() => {
      idx = Math.min(text.length, idx + step);
      el.dialogueText.innerHTML = renderHighlightedText(text.slice(0, idx), idx < text.length);

      if (idx % 6 === 0 && state.hasInteracted) {
        window.StartorchAudio.playTick();
      }

      if (idx >= text.length) {
        clearInterval(state.typingTimer);
        state.isTyping = false;
      }
    }, 20);
  }

  function finishTypewriterImmediately() {
    if (!state.isTyping) return;
    clearInterval(state.typingTimer);
    state.isTyping = false;
    el.dialogueText.innerHTML = renderHighlightedText(state.fullTypedText, false);
  }

  /* ---------- Resonance Meter & Counter ---------- */

  function updateMeterUI() {
    el.streakPill.textContent = `🔥 ${state.streak} Hari`;
    el.meterPercent.textContent = state.resonance;
    el.meterFill.style.width = `${state.resonance}%`;
    el.praiseCountLabel.textContent = `${state.praiseCount} pujian diterima`;

    const ready = state.resonance >= 100;
    el.btnOverdriveTop.disabled = !ready;
    el.meterPanel.classList.toggle('is-ready', ready);
  }

  function recordPraise(addBoost = 20) {
    state.praiseCount += 1;
    localStorage.setItem(STORAGE_KEYS.count, String(state.praiseCount));

    const wasReady = state.resonance >= 100;
    state.resonance = Math.min(100, state.resonance + addBoost);
    updateMeterUI();

    if (!wasReady && state.resonance >= 100) {
      showToast('⚡ Resonance 100%! Klik tombol OVERDRIVE di atas!');
      window.StartorchAudio.playOverdrive();
    }
  }

  /* ---------- Character Switching & Live2D Loading ---------- */

  async function selectCharacter(index, { countAsPraise = true, playVoice = true, burstOrigin = null } = {}) {
    state.currentCharIndex = (index + window.STARTORCH_CHARACTERS.length) % window.STARTORCH_CHARACTERS.length;
    const char = getCurrentChar();

    applyCharTheme(char);
    el.charName.textContent = char.name;
    el.charRole.textContent = char.role;
    el.sameCharLabel.textContent = char.shortName;

    if (window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('char', char.id);
      window.history.replaceState({}, '', url);
    }

    document.querySelectorAll('.roster-chip').forEach((chip, i) => {
      const active = i === state.currentCharIndex;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active && el.rosterStrip) {
        const targetLeft = chip.offsetLeft - el.rosterStrip.clientWidth / 2 + chip.clientWidth / 2;
        el.rosterStrip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
    });

    if (state.autoBg) {
      setBackground(char.bgId);
    }

    const quote = pickPraise(char);
    startTypewriter(quote);
    pushHistory(char, quote);
    markCharMet(char.id);

    if (countAsPraise) {
      recordPraise(20);
      if (state.hasInteracted) window.StartorchAudio.playPraise();
      const bx = burstOrigin ? burstOrigin.x : window.innerWidth * 0.5;
      const by = burstOrigin ? burstOrigin.y : window.innerHeight * 0.44;
      fx.spawnBurst(bx, by, [char.accent, char.accent2, '#fbbf24', '#ffffff'], 22);
    }

    // Play character voice (prioritizes introduction on first visit in session)
    if (playVoice && state.hasInteracted) {
      window.StartorchAudio.playCharacterVoice(char);
    }

    const cached = window.StartorchSpineStage.isCached(char.id);
    if (!cached) {
      el.spineCanvas.classList.remove('is-ready');
      el.loaderText.textContent = `Memanggil ${char.name}...`;
      el.loaderHint.textContent = 'Menyiapkan Live2D Spine HD';
      el.l2dLoader.classList.add('is-visible');
    }

    try {
      const ok = await window.StartorchSpineStage.showCharacter(char, {
        onProgress: (msg) => {
          el.loaderHint.textContent = msg;
        },
        onThumbnail: (charId, dataUrl) => {
          state.capturedThumbs.set(charId, dataUrl);
          const badge = document.querySelector(`.roster-chip[data-char-id="${charId}"] .roster-badge`);
          if (badge) {
            badge.innerHTML = `<img src="${dataUrl}" alt="" />`;
          }
        }
      });

      if (ok) {
        el.l2dLoader.classList.remove('is-visible');
        el.spineCanvas.classList.add('is-ready');
        window.StartorchSpineStage.triggerBounce();
        // Start smart idle silent preload right after the initial character finishes rendering
        silentPreloader.kick(state.currentCharIndex);
      }
    } catch (err) {
      console.error('Spine load error:', err);
      el.loaderText.textContent = `Gagal memuat L2D ${char.name}`;
      el.loaderHint.textContent = 'Pastikan dibuka lewat web server (GitHub Pages / localhost)';
    }
  }

  function triggerRandomPraise(burstOrigin = null) {
    state.hasInteracted = true;
    const total = window.STARTORCH_CHARACTERS.length;
    let next = Math.floor(Math.random() * total);
    if (next === state.currentCharIndex && total > 1) {
      next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }
    selectCharacter(next, { countAsPraise: true, playVoice: true, burstOrigin });
  }

  function triggerSameCharPraise(burstOrigin = null, { playVoice = true } = {}) {
    state.hasInteracted = true;
    const char = getCurrentChar();
    const quote = pickPraise(char);
    startTypewriter(quote);
    pushHistory(char, quote);
    recordPraise(20);
    window.StartorchAudio.playTap();
    if (playVoice) {
      window.StartorchAudio.playCharacterVoice(char);
    }
    window.StartorchSpineStage.triggerBounce();

    const bx = burstOrigin ? burstOrigin.x : window.innerWidth * 0.5;
    const by = burstOrigin ? burstOrigin.y : window.innerHeight * 0.45;
    fx.spawnBurst(bx, by, [char.accent, char.accent2, '#fbbf24', '#ffffff'], 18);
  }

  /* ---------- Startorch Overdrive ---------- */

  function openOverdrive() {
    state.hasInteracted = true;
    state.resonance = 0;
    updateMeterUI();

    el.overdriveFeed.innerHTML = '';
    el.overdriveAward.textContent = '';
    el.overdriveOverlay.classList.add('is-open');
    el.overdriveOverlay.setAttribute('aria-hidden', 'false');

    window.StartorchAudio.playOverdrive();
    fx.spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.35, ['#fbbf24', '#ff6ba9', '#38bdf8', '#74e39a'], 34);
    fx.spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.35, ['#a855f7', '#fbbf24', '#38bdf8', '#ffffff'], 34);

    const shuffled = [...window.STARTORCH_CHARACTERS].sort(() => Math.random() - 0.5).slice(0, 6);

    state.overdriveTimers.forEach(clearTimeout);
    state.overdriveTimers = [];

    shuffled.forEach((char, i) => {
      const t = setTimeout(() => {
        const avatarSrc = getCharAvatarSrc(char);
        const avatarInner = avatarSrc ? `<img src="${encodeURI(avatarSrc)}" alt="${escapeHtml(char.name)}" />` : char.badge;
        const msg = document.createElement('div');
        msg.className = 'od-msg';
        msg.innerHTML = `
          <div class="od-avatar" style="background: linear-gradient(135deg, ${char.accent}, ${char.accent2});">${avatarInner}</div>
          <div class="od-bubble" style="--msg-color: ${char.accent};">
            <div class="od-author">${escapeHtml(char.name)}</div>
            <p class="od-text">${renderHighlightedText(formatPraise(char.overdriveLine), false)}</p>
          </div>
        `;
        el.overdriveFeed.appendChild(msg);
        el.overdriveFeed.scrollTop = el.overdriveFeed.scrollHeight;
        window.StartorchAudio.playPop();
      }, i * 520 + 180);
      state.overdriveTimers.push(t);
    });

    const awardTimer = setTimeout(() => {
      const award = window.STARTORCH_AWARDS[Math.floor(Math.random() * window.STARTORCH_AWARDS.length)];
      el.overdriveAward.textContent = award;
      fx.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.5, ['#fbbf24', '#ff6ba9', '#74e39a', '#38bdf8'], 40);
    }, shuffled.length * 520 + 420);
    state.overdriveTimers.push(awardTimer);
  }

  function closeOverdrive() {
    state.overdriveTimers.forEach(clearTimeout);
    el.overdriveOverlay.classList.remove('is-open');
    el.overdriveOverlay.setAttribute('aria-hidden', 'true');
  }

  /* ---------- Modals ---------- */

  function openModal(backdrop) {
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  function closeModal(backdrop) {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  function saveStudentName(rawName) {
    const cleaned = rawName.trim().slice(0, 24);
    state.studentName = cleaned;
    if (cleaned) {
      localStorage.setItem(STORAGE_KEYS.name, cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEYS.name);
    }
    el.studentNameDisplay.textContent = getDisplayName();
    closeModal(el.modalName);
    showToast(`🎓 Selamat datang di PE-LAB Startorch, ${getDisplayName()}!`);
    // Play intro voice of current character right after welcome card submit!
    triggerSameCharPraise(null, { playVoice: true });
  }

  async function renderCardPreview() {
    const char = getCurrentChar();
    const bg = window.STARTORCH_BGS.find((b) => b.id === state.currentBgId) || window.STARTORCH_BGS[0];
    const snapshot = window.StartorchSpineStage.captureSnapshot();

    await window.StartorchCardGenerator.render(el.cardCanvas, {
      character: char,
      studentName: getDisplayName(),
      quote: state.currentQuote,
      bgPath: bg.path,
      praiseCount: state.praiseCount,
      streak: state.streak,
      customNote: state.customNote,
      l2dCanvas: snapshot
    });
  }

  async function openCardModal() {
    state.hasInteracted = true;
    finishTypewriterImmediately();
    el.inputCardNote.value = state.customNote;
    openModal(el.modalCard);
    await renderCardPreview();
  }

  /* ---------- Build UI Lists ---------- */

  function buildRoster() {
    el.rosterStrip.innerHTML = '';
    window.STARTORCH_CHARACTERS.forEach((char, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster-chip';
      btn.dataset.charId = char.id;
      btn.setAttribute('role', 'option');
      btn.style.setProperty('--chip-color', char.accent);
      btn.style.setProperty('--chip-color-2', char.accent2);

      const avatarSrc = getCharAvatarSrc(char);
      const badgeInner = avatarSrc
        ? `<img src="${encodeURI(avatarSrc)}" alt="${escapeHtml(char.name)}" loading="lazy" />`
        : char.badge;

      btn.innerHTML = `
        <span class="roster-badge">${badgeInner}</span>
        <span class="roster-info">
          <span class="roster-name">${escapeHtml(char.shortName)}</span>
          <span class="roster-sub">${escapeHtml(char.shortRole)}</span>
        </span>
        <span class="roster-met-dot" title="Sudah memujimu">✓</span>
      `;
      btn.addEventListener('click', () => {
        state.hasInteracted = true;
        if (state.isMobileMode && el.rosterWrap) {
          el.rosterWrap.classList.remove('is-expanded');
          if (el.btnRosterToggle) {
            el.btnRosterToggle.setAttribute('aria-expanded', 'false');
            el.btnRosterToggle.textContent = '▾ Daftar';
          }
        }
        selectCharacter(idx, { countAsPraise: true, playVoice: true });
      });
      el.rosterStrip.appendChild(btn);
    });
    updateCollectionUI();
  }

  function buildDirectoryGrid() {
    el.directoryGrid.innerHTML = '';
    window.STARTORCH_CHARACTERS.forEach((char, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'dir-card';
      if (idx === state.currentCharIndex) card.classList.add('is-active');
      if (state.metChars.has(char.id)) card.classList.add('is-met');
      card.style.setProperty('--chip-color', char.accent);
      card.style.setProperty('--chip-color-2', char.accent2);

      const avatarSrc = getCharAvatarSrc(char);
      const avatarInner = avatarSrc
        ? `<img src="${encodeURI(avatarSrc)}" alt="${escapeHtml(char.name)}" />`
        : char.badge;

      card.innerHTML = `
        <span class="dir-status">${state.metChars.has(char.id) ? '✓ Disapa' : 'Baru'}</span>
        <div class="dir-avatar">${avatarInner}</div>
        <div class="dir-name">${escapeHtml(char.name)}</div>
        <div class="dir-role">${escapeHtml(char.shortRole)}</div>
        <span class="dir-tag">${escapeHtml(char.elementTag || char.shortRole)}</span>
      `;
      card.addEventListener('click', () => {
        state.hasInteracted = true;
        closeModal(el.modalDirectory);
        selectCharacter(idx, { countAsPraise: true, playVoice: true });
      });
      el.directoryGrid.appendChild(card);
    });
  }

  function ensureBgGridBuilt() {
    if (state.bgGridBuilt) return;
    state.bgGridBuilt = true;
    buildBgGrid();
    // Sync active highlight with current BG
    document.querySelectorAll('.bg-option').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bgId === state.currentBgId);
    });
  }

  function syncMobileMenuStates() {
    const voiceOn = window.StartorchAudio.isVoiceEnabled();
    const sfxOn = window.StartorchAudio.isEnabled();
    const zoomMode = window.StartorchSpineStage.getZoomMode();

    el.mmenuVoice.classList.toggle('is-off', !voiceOn);
    el.mmenuVoiceState.textContent = voiceOn ? 'ON' : 'OFF';
    el.mmenuSfx.classList.toggle('is-off', !sfxOn);
    el.mmenuSfxState.textContent = sfxOn ? 'ON' : 'OFF';
    el.mmenuZoomState.textContent = zoomMode === 'portrait' ? 'Portrait' : 'Full';
    el.mmenuFavState.textContent = `${state.favorites.length} ❤️`;
  }

  async function copyTextSafe(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    }
  }

  function buildBgGrid() {
    el.bgGrid.innerHTML = '';
    el.toggleAutoBg.checked = state.autoBg;
    window.STARTORCH_BGS.forEach((bg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bg-option';
      btn.dataset.bgId = bg.id;
      btn.style.backgroundImage = `url("${encodeURI(bg.path)}")`;
      btn.innerHTML = `<span>${escapeHtml(bg.name)}</span>`;
      btn.addEventListener('click', () => {
        state.autoBg = false;
        el.toggleAutoBg.checked = false;
        localStorage.setItem(STORAGE_KEYS.autoBg, 'false');
        setBackground(bg.id, { manual: true });
        closeModal(el.modalBg);
      });
      el.bgGrid.appendChild(btn);
    });
  }

  /* ---------- Interactive Live2D Pan / Zoom / Tap ---------- */

  function bindStageInteractions() {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    el.l2dContainer.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      el.l2dContainer.setPointerCapture(e.pointerId);
    });

    el.l2dContainer.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
        moved = true;
        el.l2dContainer.classList.add('is-dragging');
        el.tapHint.classList.add('is-hidden');
      }
      if (moved) {
        window.StartorchSpineStage.adjustPan(dx, dy);
      }
      lastX = e.clientX;
      lastY = e.clientY;
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      el.l2dContainer.classList.remove('is-dragging');
      if (!moved && e) {
        el.tapHint.classList.add('is-hidden');
        triggerSameCharPraise({ x: e.clientX, y: e.clientY }, { playVoice: true });
      }
    };

    el.l2dContainer.addEventListener('pointerup', endDrag);
    el.l2dContainer.addEventListener('pointercancel', () => {
      dragging = false;
      el.l2dContainer.classList.remove('is-dragging');
    });

    el.l2dContainer.addEventListener('wheel', (e) => {
      e.preventDefault();
      el.tapHint.classList.add('is-hidden');
      const factor = e.deltaY > 0 ? 1.07 : 0.93;
      window.StartorchSpineStage.adjustZoom(factor);
    }, { passive: false });

    el.l2dContainer.addEventListener('dblclick', () => {
      window.StartorchSpineStage.resetView();
      showToast('🎯 Kamera Live2D di-reset');
    });
  }

  /* ---------- Event Wiring ---------- */

  function bindEvents() {
    el.btnPraiseRandom.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerRandomPraise({ x: rect.left + rect.width / 2, y: rect.top });
    });

    el.btnPraiseSame.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerSameCharPraise({ x: rect.left + rect.width / 2, y: rect.top }, { playVoice: true });
    });

    el.btnReplayVoice.addEventListener('click', () => {
      state.hasInteracted = true;
      if (!window.StartorchAudio.isVoiceEnabled()) {
        window.StartorchAudio.setVoiceEnabled(true);
        el.btnVoice.classList.add('is-on');
        el.btnVoice.setAttribute('aria-pressed', 'true');
      }
      window.StartorchAudio.playCharacterVoice(getCurrentChar(), { forceReplay: false });
    });

    window.StartorchAudio.onVoiceState((speaking) => {
      el.btnReplayVoice.classList.toggle('is-speaking', speaking);
    });

    el.btnFavQuote.addEventListener('click', toggleCurrentFavorite);

    el.dialogueBody.addEventListener('click', () => {
      if (state.isTyping) {
        finishTypewriterImmediately();
      } else {
        triggerSameCharPraise(null, { playVoice: true });
      }
    });

    bindStageInteractions();

    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      window.StartorchSpineStage.setPointerNormalized(nx, ny);

      const shiftX = -nx * 10;
      const shiftY = -ny * 6;
      const activeBg = state.activeBgLayer === 'a' ? el.bgA : el.bgB;
      activeBg.style.transform = `scale(1.04) translate(${shiftX}px, ${shiftY}px)`;
    });

    // Mood filter pills
    el.moodPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.hasInteracted = true;
        state.mood = pill.dataset.mood;
        el.moodPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        window.StartorchAudio.playClick();
        triggerSameCharPraise(null, { playVoice: false });
      });
    });

    // Radio Modal & Controls (Campus BGM + Locked Fleet Snowfluff Radio)
    window.StartorchAudio.onBgmState(updateBgmUI);
    window.StartorchAudio.onFleetState(updateFleetUI);
    window.StartorchAudio.onFleetError((track) => {
      showToast(`⚠️ "${track ? track.title : 'Lagu'}" gagal dimuat, lanjut ke lagu berikutnya...`);
    });

    el.btnRadio.addEventListener('click', () => {
      state.hasInteracted = true;
      updateBgmUI();
      updateFleetUI();
      openModal(el.modalRadio);
    });
    el.btnNowPlaying.addEventListener('click', () => {
      state.hasInteracted = true;
      const bgm = window.StartorchAudio.getBgmState();
      const fleet = window.StartorchAudio.getFleetState();
      if (bgm.justUnlocked) return;
      if (!bgm.playing && !fleet.playing && !fleet.loading) {
        window.StartorchAudio.toggleBgm();
      } else {
        openModal(el.modalRadio);
      }
    });
    el.btnCloseRadio.addEventListener('click', () => closeModal(el.modalRadio));
    el.modalRadio.addEventListener('click', (e) => {
      if (e.target === el.modalRadio) closeModal(el.modalRadio);
    });
    el.radioTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.rtab;
        el.radioTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        el.radioPaneLocal.classList.toggle('is-active', target === 'local');
        el.radioPaneFleet.classList.toggle('is-active', target === 'fleet');
      });
    });

    // Local Campus BGM Controls
    el.btnBgmPlay.addEventListener('click', () => {
      state.hasInteracted = true;
      window.StartorchAudio.toggleBgm();
    });
    el.btnBgmPrev.addEventListener('click', () => window.StartorchAudio.prevTrack(true));
    el.btnBgmNext.addEventListener('click', () => window.StartorchAudio.nextTrack(true));
    el.btnBgmShuffle.addEventListener('click', () => window.StartorchAudio.toggleShuffle());
    el.btnBgmLoop.addEventListener('click', () => window.StartorchAudio.toggleLoopOne());
    el.bgmVolumeSlider.addEventListener('input', () => {
      syncSharedVolume(parseInt(el.bgmVolumeSlider.value, 10));
    });

    // Locked Fleet Snowfluff Radio Controls
    el.btnFleetPlay.addEventListener('click', () => {
      state.hasInteracted = true;
      window.StartorchAudio.toggleFleetRadio();
    });
    el.btnFleetPrev.addEventListener('click', () => {
      state.hasInteracted = true;
      window.StartorchAudio.prevFleetTrack(true);
    });
    el.btnFleetNext.addEventListener('click', () => {
      state.hasInteracted = true;
      window.StartorchAudio.nextFleetTrack(true);
    });
    el.btnFleetShuffle.addEventListener('click', () => window.StartorchAudio.toggleFleetShuffle());
    el.btnFleetLoop.addEventListener('click', () => window.StartorchAudio.toggleFleetLoopOne());
    el.fleetVolumeSlider.addEventListener('input', () => {
      syncSharedVolume(parseInt(el.fleetVolumeSlider.value, 10));
    });

    // Voice Toggle
    const savedVoice = localStorage.getItem(STORAGE_KEYS.voice);
    if (savedVoice === 'false') {
      window.StartorchAudio.setVoiceEnabled(false);
      el.btnVoice.classList.remove('is-on');
      el.btnVoice.setAttribute('aria-pressed', 'false');
    }
    el.btnVoice.addEventListener('click', () => {
      state.hasInteracted = true;
      const on = window.StartorchAudio.toggleVoice();
      localStorage.setItem(STORAGE_KEYS.voice, String(on));
      el.btnVoice.classList.toggle('is-on', on);
      el.btnVoice.setAttribute('aria-pressed', String(on));
      showToast(on ? '🗣️ Suara karakter aktif' : '🔇 Suara karakter dimatikan');
    });

    // Roster Carousel Arrows, Mobile Toggle & Directory Modal
    el.btnRosterPrev.addEventListener('click', () => {
      el.rosterStrip.scrollBy({ left: -260, behavior: 'smooth' });
    });
    el.btnRosterNext.addEventListener('click', () => {
      el.rosterStrip.scrollBy({ left: 260, behavior: 'smooth' });
    });
    el.btnRosterToggle.addEventListener('click', () => {
      const expanded = el.rosterWrap.classList.toggle('is-expanded');
      el.btnRosterToggle.setAttribute('aria-expanded', String(expanded));
      el.btnRosterToggle.textContent = expanded ? '▴ Tutup' : '▾ Daftar';
    });
    el.btnOpenDirectory.addEventListener('click', () => {
      buildDirectoryGrid();
      openModal(el.modalDirectory);
    });
    el.btnCloseDirectory.addEventListener('click', () => closeModal(el.modalDirectory));
    el.modalDirectory.addEventListener('click', (e) => {
      if (e.target === el.modalDirectory) closeModal(el.modalDirectory);
    });

    // Journal Modal
    el.btnJournal.addEventListener('click', () => {
      renderJournalList();
      openModal(el.modalJournal);
    });
    el.btnCloseJournal.addEventListener('click', () => closeModal(el.modalJournal));
    el.modalJournal.addEventListener('click', (e) => {
      if (e.target === el.modalJournal) closeModal(el.modalJournal);
    });
    el.journalTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.journalTab = tab.dataset.tab;
        el.journalTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        renderJournalList();
      });
    });

    // Zoom Framing Toggle
    el.btnZoom.addEventListener('click', () => {
      state.hasInteracted = true;
      const mode = window.StartorchSpineStage.toggleZoomMode();
      el.zoomIcon.textContent = mode === 'portrait' ? '🔍' : '🖼️';
      window.StartorchAudio.playClick();
      showToast(mode === 'portrait' ? '🔍 Mode Portrait (Close-Up)' : '🖼️ Mode Full Live2D');
    });

    // SFX Toggle
    const savedSfx = localStorage.getItem(STORAGE_KEYS.sfx);
    if (savedSfx === 'false') {
      window.StartorchAudio.setEnabled(false);
      el.btnSfx.classList.remove('is-on');
      el.btnSfx.setAttribute('aria-pressed', 'false');
      el.sfxIcon.textContent = '🔇';
    }
    el.btnSfx.addEventListener('click', () => {
      state.hasInteracted = true;
      const on = window.StartorchAudio.toggle();
      localStorage.setItem(STORAGE_KEYS.sfx, String(on));
      el.btnSfx.classList.toggle('is-on', on);
      el.btnSfx.setAttribute('aria-pressed', String(on));
      el.sfxIcon.textContent = on ? '🔊' : '🔇';
      showToast(on ? '🔊 Efek suara UI aktif' : '🔇 Efek suara UI dimatikan');
    });

    // About / Origin Story / Credits Modal
    el.btnAbout.addEventListener('click', () => openModal(el.modalAbout));
    el.btnCloseAbout.addEventListener('click', () => closeModal(el.modalAbout));
    el.modalAbout.addEventListener('click', (e) => {
      if (e.target === el.modalAbout) closeModal(el.modalAbout);
    });

    // Fleet Snowfluff Mascot Easter Egg
    let mascotTimer = null;
    el.btnMascot.addEventListener('click', (e) => {
      state.hasInteracted = true;
      window.StartorchAudio.playMascot();
      const line = window.STARTORCH_MASCOT_LINES[Math.floor(Math.random() * window.STARTORCH_MASCOT_LINES.length)];
      el.mascotBubble.textContent = formatPraise(line);
      el.btnMascot.classList.add('is-talking');
      clearTimeout(mascotTimer);
      mascotTimer = setTimeout(() => el.btnMascot.classList.remove('is-talking'), 2600);

      const rect = e.currentTarget.getBoundingClientRect();
      fx.spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#ff6ba9', '#38bdf8', '#fbbf24'], 14);
    });

    // Overdrive
    el.btnOverdriveTop.addEventListener('click', openOverdrive);
    el.btnCloseOverdrive.addEventListener('click', closeOverdrive);
    el.btnOverdriveDone.addEventListener('click', closeOverdrive);
    el.overdriveOverlay.addEventListener('click', (e) => {
      if (e.target === el.overdriveOverlay) closeOverdrive();
    });

    // Student Name Modal
    el.btnStudentId.addEventListener('click', () => {
      el.inputStudentName.value = state.studentName;
      openModal(el.modalName);
      setTimeout(() => el.inputStudentName.focus(), 120);
    });
    el.formName.addEventListener('submit', (e) => {
      e.preventDefault();
      state.hasInteracted = true;
      saveStudentName(el.inputStudentName.value);
    });
    el.btnNameSkip.addEventListener('click', () => {
      state.hasInteracted = true;
      saveStudentName('');
    });

    // BG Picker Modal (lazy-builds 10 BG thumbnails only when opened)
    el.btnBgPicker.addEventListener('click', () => {
      ensureBgGridBuilt();
      openModal(el.modalBg);
    });
    el.btnCloseBg.addEventListener('click', () => closeModal(el.modalBg));
    el.modalBg.addEventListener('click', (e) => {
      if (e.target === el.modalBg) closeModal(el.modalBg);
    });
    el.toggleAutoBg.addEventListener('change', () => {
      state.autoBg = el.toggleAutoBg.checked;
      localStorage.setItem(STORAGE_KEYS.autoBg, String(state.autoBg));
      el.locationMode.textContent = state.autoBg ? 'AUTO' : 'MANUAL';
      if (state.autoBg) {
        setBackground(getCurrentChar().bgId);
      }
    });

    // Appreciation Card Modal + Live Custom Note Preview
    el.btnMakeCard.addEventListener('click', openCardModal);
    el.btnCloseCard.addEventListener('click', () => closeModal(el.modalCard));
    el.modalCard.addEventListener('click', (e) => {
      if (e.target === el.modalCard) closeModal(el.modalCard);
    });

    let noteTimer = null;
    el.inputCardNote.addEventListener('input', () => {
      state.customNote = el.inputCardNote.value.slice(0, 60);
      localStorage.setItem(STORAGE_KEYS.customNote, state.customNote);
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => renderCardPreview(), 160);
    });

    el.btnCardDownload.addEventListener('click', () => {
      const char = getCurrentChar();
      const link = document.createElement('a');
      link.download = `PE-LAB-Pemujian-${char.shortName}-${getDisplayName()}.png`.replace(/\s+/g, '_');
      link.href = el.cardCanvas.toDataURL('image/png');
      link.click();
      showToast('⬇ Kartu Pujian PE-LAB tersimpan!');
    });
    el.btnCardCopy.addEventListener('click', async () => {
      const char = getCurrentChar();
      const noteLine = state.customNote.trim() ? ` [Pencapaian: ${state.customNote.trim()}]` : '';
      const text = `"${state.currentQuote}" — ${char.name}${noteLine} (Startorch Academy · PE-LAB)`;
      try {
        await navigator.clipboard.writeText(text);
        showToast('📋 Teks pujian berhasil disalin!');
      } catch {
        showToast('Gagal menyalin otomatis, silakan salin manual.');
      }
    });

    // Mobile Soft-Gate Buttons
    el.btnMobileContinue.addEventListener('click', () => {
      state.hasInteracted = true;
      closeModal(el.modalMobile);
      bootApp();
    });
    el.btnMobileCopy.addEventListener('click', async () => {
      const ok = await copyTextSafe(window.location.href);
      showToast(ok ? '📋 Link tersalin! Kirim ke Discord/WA buat buka di PC~' : 'Salin link dari address bar browser ya~');
    });

    // Mobile Quick Menu Sheet
    el.btnMobileMenu.addEventListener('click', () => {
      syncMobileMenuStates();
      openModal(el.modalMobileMenu);
    });
    el.btnCloseMobileMenu.addEventListener('click', () => closeModal(el.modalMobileMenu));
    el.modalMobileMenu.addEventListener('click', (e) => {
      if (e.target === el.modalMobileMenu) closeModal(el.modalMobileMenu);
    });
    el.mmenuVoice.addEventListener('click', () => {
      el.btnVoice.click();
      syncMobileMenuStates();
    });
    el.mmenuSfx.addEventListener('click', () => {
      el.btnSfx.click();
      syncMobileMenuStates();
    });
    el.mmenuJournal.addEventListener('click', () => {
      closeModal(el.modalMobileMenu);
      el.btnJournal.click();
    });
    el.mmenuZoom.addEventListener('click', () => {
      el.btnZoom.click();
      syncMobileMenuStates();
    });
    el.mmenuBg.addEventListener('click', () => {
      closeModal(el.modalMobileMenu);
      ensureBgGridBuilt();
      openModal(el.modalBg);
    });
    el.mmenuAbout.addEventListener('click', () => {
      closeModal(el.modalMobileMenu);
      openModal(el.modalAbout);
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (el.modalMobile.classList.contains('is-open')) return;

      const anyModalOpen =
        el.modalName.classList.contains('is-open') ||
        el.modalRadio.classList.contains('is-open') ||
        el.modalDirectory.classList.contains('is-open') ||
        el.modalJournal.classList.contains('is-open') ||
        el.modalBg.classList.contains('is-open') ||
        el.modalCard.classList.contains('is-open') ||
        el.modalAbout.classList.contains('is-open') ||
        el.modalMobileMenu.classList.contains('is-open') ||
        el.overdriveOverlay.classList.contains('is-open');

      if (e.key === 'Escape') {
        closeModal(el.modalName);
        closeModal(el.modalRadio);
        closeModal(el.modalDirectory);
        closeModal(el.modalJournal);
        closeModal(el.modalBg);
        closeModal(el.modalCard);
        closeModal(el.modalAbout);
        closeModal(el.modalMobileMenu);
        closeOverdrive();
        return;
      }

      if (anyModalOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        triggerRandomPraise();
      } else if (e.key === 'ArrowRight') {
        state.hasInteracted = true;
        selectCharacter(state.currentCharIndex + 1, { countAsPraise: true, playVoice: true });
      } else if (e.key === 'ArrowLeft') {
        state.hasInteracted = true;
        selectCharacter(state.currentCharIndex - 1, { countAsPraise: true, playVoice: true });
      }
    });
  }

  /* ---------- Bootstrap & Mobile Soft-Gate ---------- */

  function detectMobileMode() {
    const narrow = window.matchMedia && window.matchMedia('(max-width: 820px)').matches;
    const coarseTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 920;
    return !!(narrow || coarseTouch);
  }

  function bootApp() {
    if (state.hasBooted) return;
    state.hasBooted = true;

    buildRoster();
    buildBgmList();
    buildFleetList();
    updateBgmUI();
    updateFleetUI();

    // Start default Campus BGM (Somber Starflash) — on mobile this fires right inside the user's "Continue" click!
    window.StartorchAudio.startDefaultBgm();

    try {
      window.StartorchSpineStage.init(el.spineCanvas, {
        maxDpr: state.isMobileMode ? 1.5 : 2
      });
    } catch (err) {
      console.error(err);
      el.loaderText.textContent = 'WebGL tidak aktif di browser ini';
      el.loaderHint.textContent = err.message;
    }

    // Support URL deep-link (?char=denia&name=Fikri)
    const params = new URLSearchParams(window.location.search);
    const requestedName = params.get('name');
    if (requestedName && requestedName.trim()) {
      state.studentName = requestedName.trim().slice(0, 24);
      el.studentNameDisplay.textContent = getDisplayName();
    }
    const requestedChar = params.get('char');
    const startIdx = requestedChar
      ? Math.max(0, window.STARTORCH_CHARACTERS.findIndex((c) => c.id.toLowerCase() === requestedChar.toLowerCase()))
      : 0;

    selectCharacter(startIdx, { countAsPraise: false, playVoice: false });

    if (!state.studentName) {
      setTimeout(() => {
        openModal(el.modalName);
      }, 450);
    }
  }

  function init() {
    state.isMobileMode = detectMobileMode();
    window.StartorchAudio.setMobileMode(state.isMobileMode);

    el.studentNameDisplay.textContent = getDisplayName();
    updateMeterUI();
    updateFavUI();
    bindEvents();

    if (state.isMobileMode) {
      // Hold ALL heavy assets (L2D WebGL, BG images, BGM MP3, silent preload) until user dismisses Mobile Soft-Gate!
      el.l2dLoader.classList.remove('is-visible');
      openModal(el.modalMobile);
    } else {
      bootApp();
    }
  }

  init();
})();
