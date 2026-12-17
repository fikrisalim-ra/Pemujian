/* ==========================================================================
   app.js — Main Interactive Controller for PEMUJIAN (Startorch Academy)
   Coordinates Spine Live2D, Dynamic Backgrounds, Typewriter, Overdrive & FX
   ========================================================================== */

(() => {
  const STORAGE_KEYS = {
    name: 'pemujian_student_name_v1',
    count: 'pemujian_praise_count_v1',
    sfx: 'pemujian_sfx_enabled_v1',
    autoBg: 'pemujian_auto_bg_v1'
  };

  const state = {
    studentName: localStorage.getItem(STORAGE_KEYS.name) || '',
    praiseCount: parseInt(localStorage.getItem(STORAGE_KEYS.count) || '0', 10) || 0,
    resonance: 0,
    mood: 'all',
    currentCharIndex: 0,
    currentQuote: '',
    lastQuoteMap: new Map(),
    autoBg: localStorage.getItem(STORAGE_KEYS.autoBg) !== 'false',
    currentBgId: 'square',
    activeBgLayer: 'a',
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

    meterPanel: document.getElementById('meter-panel'),
    meterPercent: document.getElementById('meter-percent'),
    meterFill: document.getElementById('meter-fill'),
    praiseCountLabel: document.getElementById('praise-count-label'),
    btnOverdriveTop: document.getElementById('btn-overdrive-top'),

    studentNameDisplay: document.getElementById('student-name-display'),
    btnStudentId: document.getElementById('btn-student-id'),
    btnZoom: document.getElementById('btn-zoom'),
    zoomIcon: document.getElementById('zoom-icon'),
    btnBgPicker: document.getElementById('btn-bg-picker'),
    btnSfx: document.getElementById('btn-sfx'),
    sfxIcon: document.getElementById('sfx-icon'),

    btnMascot: document.getElementById('btn-mascot'),
    mascotBubble: document.getElementById('mascot-bubble'),

    charDot: document.getElementById('char-dot'),
    charName: document.getElementById('char-name'),
    charRole: document.getElementById('char-role'),
    dialogueBody: document.getElementById('dialogue-body'),
    dialogueText: document.getElementById('dialogue-text'),
    sameCharLabel: document.getElementById('same-char-label'),
    btnPraiseRandom: document.getElementById('btn-praise-random'),
    btnPraiseSame: document.getElementById('btn-praise-same'),
    btnMakeCard: document.getElementById('btn-make-card'),
    moodPills: Array.from(document.querySelectorAll('.mood-pill')),
    rosterStrip: document.getElementById('roster-strip'),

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
    cardCanvas: document.getElementById('card-canvas'),
    btnCardCopy: document.getElementById('btn-card-copy'),
    btnCardDownload: document.getElementById('btn-card-download'),

    toast: document.getElementById('toast')
  };

  /* ---------- Helpers ---------- */

  function getDisplayName() {
    return state.studentName.trim() || 'Resonator';
  }

  function getCurrentChar() {
    return window.STARTORCH_CHARACTERS[state.currentCharIndex];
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
    }, 2400);
  }

  /* ---------- Particle Effects (Ambient Snow/Stars + Burst Confetti) ---------- */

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

      // Ambient Startorch stars/snow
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

      // Celebratory bursts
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

    // Update active indicator inside BG modal
    document.querySelectorAll('.bg-option').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.bgId === bg.id);
    });

    if (manual) {
      showToast(`🏫 Lokasi pindah ke ${bg.name}`);
    }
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
    }, 22);
  }

  function finishTypewriterImmediately() {
    if (!state.isTyping) return;
    clearInterval(state.typingTimer);
    state.isTyping = false;
    el.dialogueText.innerHTML = renderHighlightedText(state.fullTypedText, false);
  }

  /* ---------- Resonance Meter & Counter ---------- */

  function updateMeterUI() {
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

  async function selectCharacter(index, { countAsPraise = true, burstOrigin = null } = {}) {
    state.currentCharIndex = (index + window.STARTORCH_CHARACTERS.length) % window.STARTORCH_CHARACTERS.length;
    const char = getCurrentChar();

    applyCharTheme(char);
    el.charName.textContent = char.name;
    el.charRole.textContent = char.role;
    el.sameCharLabel.textContent = char.shortName;

    // Highlight active roster chip
    document.querySelectorAll('.roster-chip').forEach((chip, i) => {
      const active = i === state.currentCharIndex;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    if (state.autoBg) {
      setBackground(char.bgId);
    }

    // Start praise dialogue immediately so UI feels snappy even while L2D downloads
    const quote = pickPraise(char);
    startTypewriter(quote);

    if (countAsPraise) {
      recordPraise(20);
      if (state.hasInteracted) window.StartorchAudio.playPraise();
      const bx = burstOrigin ? burstOrigin.x : window.innerWidth * 0.5;
      const by = burstOrigin ? burstOrigin.y : window.innerHeight * 0.44;
      fx.spawnBurst(bx, by, [char.accent, char.accent2, '#fbbf24', '#ffffff'], 22);
    }

    // Show loader only if character isn't cached yet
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
    selectCharacter(next, { countAsPraise: true, burstOrigin });
  }

  function triggerSameCharPraise(burstOrigin = null) {
    state.hasInteracted = true;
    const char = getCurrentChar();
    const quote = pickPraise(char);
    startTypewriter(quote);
    recordPraise(20);
    window.StartorchAudio.playTap();
    window.StartorchSpineStage.triggerBounce();

    const bx = burstOrigin ? burstOrigin.x : window.innerWidth * 0.5;
    const by = burstOrigin ? burstOrigin.y : window.innerHeight * 0.45;
    fx.spawnBurst(bx, by, [char.accent, char.accent2, '#fbbf24', '#ffffff'], 18);
  }

  /* ---------- Startorch Overdrive (Mass Praise Group Chat!) ---------- */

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

    // Pick 6 distinct characters to flood the campus group chat
    const shuffled = [...window.STARTORCH_CHARACTERS].sort(() => Math.random() - 0.5).slice(0, 6);

    state.overdriveTimers.forEach(clearTimeout);
    state.overdriveTimers = [];

    shuffled.forEach((char, i) => {
      const t = setTimeout(() => {
        const msg = document.createElement('div');
        msg.className = 'od-msg';
        msg.innerHTML = `
          <div class="od-avatar" style="background: linear-gradient(135deg, ${char.accent}, ${char.accent2});">${char.badge}</div>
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

  /* ---------- Modals: Name, BG Picker, Appreciation Card ---------- */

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
    showToast(`🎓 Selamat datang di Startorch, ${getDisplayName()}!`);
    // Refresh current praise with the new name
    triggerSameCharPraise();
  }

  async function openCardModal() {
    state.hasInteracted = true;
    finishTypewriterImmediately();
    openModal(el.modalCard);

    const char = getCurrentChar();
    const bg = window.STARTORCH_BGS.find((b) => b.id === state.currentBgId) || window.STARTORCH_BGS[0];
    const snapshot = window.StartorchSpineStage.captureSnapshot();

    await window.StartorchCardGenerator.render(el.cardCanvas, {
      character: char,
      studentName: getDisplayName(),
      quote: state.currentQuote,
      bgPath: bg.path,
      praiseCount: state.praiseCount,
      l2dCanvas: snapshot
    });
  }

  /* ---------- Build Static UI Lists (Roster & BG Grid) ---------- */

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
      btn.innerHTML = `
        <span class="roster-badge">${char.badge}</span>
        <span class="roster-info">
          <span class="roster-name">${escapeHtml(char.shortName)}</span>
          <span class="roster-sub">${escapeHtml(char.shortRole)}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        state.hasInteracted = true;
        selectCharacter(idx, { countAsPraise: true });
      });
      el.rosterStrip.appendChild(btn);
    });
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

  /* ---------- Event Wiring ---------- */

  function bindEvents() {
    el.btnPraiseRandom.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerRandomPraise({ x: rect.left + rect.width / 2, y: rect.top });
    });

    el.btnPraiseSame.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      triggerSameCharPraise({ x: rect.left + rect.width / 2, y: rect.top });
    });

    el.dialogueBody.addEventListener('click', () => {
      if (state.isTyping) {
        finishTypewriterImmediately();
      } else {
        triggerSameCharPraise();
      }
    });

    // Live2D Tap Interaction
    el.l2dContainer.addEventListener('click', (e) => {
      el.tapHint.classList.add('is-hidden');
      triggerSameCharPraise({ x: e.clientX, y: e.clientY });
    });

    // Subtle pointer parallax for BG & Live2D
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
        triggerSameCharPraise();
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
      showToast(on ? '🔊 Efek suara aktif' : '🔇 Efek suara dimatikan');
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

    // BG Picker Modal
    el.btnBgPicker.addEventListener('click', () => openModal(el.modalBg));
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

    // Appreciation Card Modal
    el.btnMakeCard.addEventListener('click', openCardModal);
    el.btnCloseCard.addEventListener('click', () => closeModal(el.modalCard));
    el.modalCard.addEventListener('click', (e) => {
      if (e.target === el.modalCard) closeModal(el.modalCard);
    });
    el.btnCardDownload.addEventListener('click', () => {
      const char = getCurrentChar();
      const link = document.createElement('a');
      link.download = `Pemujian-Startorch-${char.shortName}-${getDisplayName()}.png`.replace(/\s+/g, '_');
      link.href = el.cardCanvas.toDataURL('image/png');
      link.click();
      showToast('⬇ Kartu Pujian tersimpan!');
    });
    el.btnCardCopy.addEventListener('click', async () => {
      const char = getCurrentChar();
      const text = `"${state.currentQuote}" — ${char.name} (Startorch Academy // Pemujian)`;
      try {
        await navigator.clipboard.writeText(text);
        showToast('📋 Teks pujian berhasil disalin!');
      } catch {
        showToast('Gagal menyalin otomatis, silakan salin manual.');
      }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const anyModalOpen =
        el.modalName.classList.contains('is-open') ||
        el.modalBg.classList.contains('is-open') ||
        el.modalCard.classList.contains('is-open') ||
        el.overdriveOverlay.classList.contains('is-open');

      if (e.key === 'Escape') {
        closeModal(el.modalName);
        closeModal(el.modalBg);
        closeModal(el.modalCard);
        closeOverdrive();
        return;
      }

      if (anyModalOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        triggerRandomPraise();
      } else if (e.key === 'ArrowRight') {
        state.hasInteracted = true;
        selectCharacter(state.currentCharIndex + 1, { countAsPraise: true });
      } else if (e.key === 'ArrowLeft') {
        state.hasInteracted = true;
        selectCharacter(state.currentCharIndex - 1, { countAsPraise: true });
      }
    });
  }

  /* ---------- Bootstrap ---------- */

  function init() {
    el.studentNameDisplay.textContent = getDisplayName();
    updateMeterUI();
    buildRoster();
    buildBgGrid();
    bindEvents();

    try {
      window.StartorchSpineStage.init(el.spineCanvas);
    } catch (err) {
      console.error(err);
      el.loaderText.textContent = 'WebGL tidak aktif di browser ini';
      el.loaderHint.textContent = err.message;
    }

    // Start with Aemeath (Fleet Snowfluff) as the academy's energetic host!
    selectCharacter(0, { countAsPraise: false });

    // Show welcome Student ID card on first visit
    if (!state.studentName) {
      setTimeout(() => {
        openModal(el.modalName);
      }, 450);
    }
  }

  init();
})();
