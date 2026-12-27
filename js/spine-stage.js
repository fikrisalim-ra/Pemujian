/* ==========================================================================
   spine-stage.js — Spine 4.1 WebGL Renderer (Zero-Fringe PMA + Pan/Zoom)
   - Mathematically verified: all 17 WuWa L2D .webp textures are PMA (0% rgb>a),
     even though .atlas headers omit `pma:true`.
   - Fixes Spine 4.1 WebGLBlendModeConverter.getSourceAlphaGLBlendMode bug
     where Normal PMA returned SRC_ALPHA instead of gl.ONE, causing RGB > A
     and bright white fringes on transparent WebGL canvases.
   ========================================================================== */

window.StartorchSpineStage = (() => {
  const cache = new Map(); // charId -> { skeletonData, atlas, bounds, defaultAnim }
  const inFlight = new Map(); // charId -> Promise (deduplicates silent preload vs active click)
  const thumbnailCache = new Map();

  let canvas = null;
  let context = null;
  let gl = null;
  let shader = null;
  let batcher = null;
  let skeletonRenderer = null;
  let mvp = null;

  let currentChar = null;
  let currentSkeleton = null;
  let currentState = null;
  let currentBounds = null;
  let loadToken = 0;

  let lastTime = 0;
  let maxDprCap = 2;
  let zoomMode = 'portrait'; // 'portrait' | 'full'
  let userZoom = 1.0;
  let userPan = { x: 0, y: 0 };
  let pointerOffset = { x: 0, y: 0 };
  let smoothPointer = { x: 0, y: 0 };

  function patchSpineAlphaBlending() {
    // True Porter-Duff compositing on transparent WebGL canvas:
    // For Normal (0) & Screen (3) with PMA: outA = srcA * ONE + dstA * (1 - srcA).
    // Spine 4.1.40 shipped `premultipliedAlpha ? SRC_ALPHA : ONE` which shrinks
    // framebuffer alpha to srcA^2 while leaving RGB at srcA, creating white halos!
    const ONE = 1;
    const ZERO = 0;
    const ONE_MINUS_SRC_ALPHA = 771;

    spine.WebGLBlendModeConverter.getSourceAlphaGLBlendMode = function (blendMode, premultipliedAlpha) {
      switch (blendMode) {
        case 0: // Normal
          return ONE;
        case 1: // Additive — keep glow purely additive without polluting canvas alpha
          return premultipliedAlpha ? ZERO : ONE;
        case 2: // Multiply
          return ZERO;
        case 3: // Screen
          return ONE;
        default:
          return ONE;
      }
    };

    spine.WebGLBlendModeConverter.getDestAlphaGLBlendMode = function (blendMode, premultipliedAlpha) {
      switch (blendMode) {
        case 0: // Normal
          return ONE_MINUS_SRC_ALPHA;
        case 1: // Additive
          return ONE;
        case 2: // Multiply
          return ONE;
        case 3: // Screen
          return ONE_MINUS_SRC_ALPHA;
        default:
          return ONE_MINUS_SRC_ALPHA;
      }
    };
  }

  function init(canvasEl, { maxDpr = 2 } = {}) {
    canvas = canvasEl;
    maxDprCap = maxDpr;
    patchSpineAlphaBlending();

    context = new spine.ManagedWebGLRenderingContext(canvas, {
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      antialias: true
    });
    gl = context.gl;

    if (!gl) {
      throw new Error('WebGL tidak tersedia di browser ini.');
    }

    // Do NOT premultiply again during WebGL upload because the .webp files
    // already contain premultiplied RGB channels.
    spine.GLTexture.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL = true;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    shader = spine.Shader.newTwoColoredTextured(context);
    batcher = new spine.PolygonBatcher(context, true);
    skeletonRenderer = new spine.SkeletonRenderer(context, true);
    skeletonRenderer.premultipliedAlpha = true;
    mvp = new spine.Matrix4();

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    lastTime = performance.now() / 1000;
    requestAnimationFrame(renderLoop);
  }

  function resizeCanvas() {
    if (!canvas || !gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDprCap);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Gagal memuat tekstur: ${url}`));
      img.src = encodeURI(url);
    });
  }

  async function fetchCharacterAsset(charConfig, onProgress, { silent = false } = {}) {
    if (cache.has(charConfig.id)) {
      return cache.get(charConfig.id);
    }

    if (inFlight.has(charConfig.id)) {
      if (onProgress) onProgress('Menyelesaikan unduhan Live2D...');
      return inFlight.get(charConfig.id);
    }

    const loadPromise = (async () => {
      const baseDir = charConfig.spineDir;
      const atlasUrl = `${baseDir}/${charConfig.atlasFile}`;
      const skelUrl = `${baseDir}/${charConfig.skelFile}`;
      const fetchOpts = silent ? { priority: 'low' } : undefined;

      if (onProgress) onProgress('Mengunduh skeleton & atlas Spine 4.1...');

      const [atlasRes, skelRes] = await Promise.all([
        fetch(encodeURI(atlasUrl), fetchOpts),
        fetch(encodeURI(skelUrl), fetchOpts)
      ]);

      if (!atlasRes.ok) throw new Error(`Atlas tidak ditemukan (${atlasRes.status})`);
      if (!skelRes.ok) throw new Error(`Skeleton tidak ditemukan (${skelRes.status})`);

      const [atlasText, skelBuffer] = await Promise.all([
        atlasRes.text(),
        skelRes.arrayBuffer()
      ]);

      const atlas = new spine.TextureAtlas(atlasText);

      if (onProgress) {
        onProgress(`Memuat ${atlas.pages.length} tekstur HD Live2D...`);
      }

      const images = await Promise.all(
        atlas.pages.map((page) => loadImage(`${baseDir}/${page.name}`))
      );

      spine.GLTexture.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL = true;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      atlas.pages.forEach((page, idx) => {
        const texture = new spine.GLTexture(context, images[idx], false);
        texture.setFilters(page.minFilter, page.magFilter);
        texture.setWraps(page.uWrap, page.vWrap);
        page.setTexture(texture);
      });

      const attachmentLoader = new spine.AtlasAttachmentLoader(atlas);
      const skeletonBinary = new spine.SkeletonBinary(attachmentLoader);
      const skeletonData = skeletonBinary.readSkeletonData(new Uint8Array(skelBuffer));

      if (!silent) {
        const animList = skeletonData.animations.map((a) => `${a.name} (${a.duration.toFixed(2)}s)`);
        console.info(
          `[PE-LAB Spine] ${charConfig.name} (${charConfig.id}) | ver ${skeletonData.version} | animations:`,
          animList
        );
      }

      const probeSkeleton = new spine.Skeleton(skeletonData);
      probeSkeleton.setToSetupPose();
      const probeState = new spine.AnimationState(new spine.AnimationStateData(skeletonData));
      const idleAnim = skeletonData.findAnimation('idle') || skeletonData.animations[0];
      if (idleAnim) {
        probeState.setAnimation(0, idleAnim.name, true);
        probeState.update(0.05);
        probeState.apply(probeSkeleton);
      }
      probeSkeleton.updateWorldTransform();

      const offset = new spine.Vector2();
      const size = new spine.Vector2();
      probeSkeleton.getBounds(offset, size, []);

      const entry = {
        skeletonData,
        atlas,
        bounds: {
          x: offset.x,
          y: offset.y,
          width: size.x,
          height: size.y
        },
        defaultAnim: idleAnim ? idleAnim.name : null
      };

      cache.set(charConfig.id, entry);
      return entry;
    })();

    inFlight.set(charConfig.id, loadPromise);
    try {
      return await loadPromise;
    } finally {
      inFlight.delete(charConfig.id);
    }
  }

  async function preloadCharacter(charConfig) {
    if (!gl || !charConfig || cache.has(charConfig.id) || inFlight.has(charConfig.id)) return;
    try {
      await fetchCharacterAsset(charConfig, null, { silent: true });
    } catch {
      // Silent background preload failures should never disrupt the user
    }
  }

  async function showCharacter(charConfig, { onProgress, onThumbnail } = {}) {
    const token = ++loadToken;
    const asset = await fetchCharacterAsset(charConfig, onProgress);

    if (token !== loadToken) return false;

    const skeleton = new spine.Skeleton(asset.skeletonData);
    skeleton.setToSetupPose();

    const stateData = new spine.AnimationStateData(asset.skeletonData);
    const state = new spine.AnimationState(stateData);
    if (asset.defaultAnim) {
      state.setAnimation(0, asset.defaultAnim, true);
    }
    state.update(0.016);
    state.apply(skeleton);
    skeleton.updateWorldTransform();

    currentChar = charConfig;
    currentSkeleton = skeleton;
    currentState = state;
    currentBounds = asset.bounds;
    resetView();

    resizeCanvas();
    drawFrame(0);

    if (onThumbnail && !charConfig.thumbnail && !thumbnailCache.has(charConfig.id)) {
      const thumb = captureMiniThumbnail();
      if (thumb) {
        thumbnailCache.set(charConfig.id, thumb);
        onThumbnail(charConfig.id, thumb);
      }
    }

    return true;
  }

  function captureMiniThumbnail() {
    if (!canvas || canvas.width < 10 || canvas.height < 10) return null;
    try {
      const out = document.createElement('canvas');
      out.width = 96;
      out.height = 96;
      const ctx2d = out.getContext('2d');
      const cropSize = Math.min(canvas.width, canvas.height) * 0.42;
      const sx = (canvas.width - cropSize) * 0.5;
      const sy = canvas.height * 0.08;
      ctx2d.drawImage(canvas, sx, sy, cropSize, cropSize, 0, 0, 96, 96);
      return out.toDataURL('image/webp', 0.88);
    } catch {
      return null;
    }
  }

  function captureSnapshot() {
    if (!canvas || !currentSkeleton) return null;
    drawFrame(0);
    return canvas;
  }

  function setPointerNormalized(nx, ny) {
    pointerOffset.x = Math.max(-1, Math.min(1, nx));
    pointerOffset.y = Math.max(-1, Math.min(1, ny));
  }

  function adjustZoom(deltaFactor) {
    userZoom = Math.max(0.55, Math.min(1.5, userZoom * deltaFactor));
    return userZoom;
  }

  function adjustPan(dxPx, dyPx) {
    if (!currentBounds || !canvas || canvas.height === 0) return;
    const worldPerPx = (currentBounds.height * getEffectiveScale()) / canvas.clientHeight;
    userPan.x = Math.max(-currentBounds.width * 0.35, Math.min(currentBounds.width * 0.35, userPan.x - dxPx * worldPerPx));
    userPan.y = Math.max(-currentBounds.height * 0.35, Math.min(currentBounds.height * 0.35, userPan.y + dyPx * worldPerPx));
  }

  function resetView() {
    userZoom = 1.0;
    userPan.x = 0;
    userPan.y = 0;
  }

  function toggleZoomMode() {
    zoomMode = zoomMode === 'portrait' ? 'full' : 'portrait';
    resetView();
    return zoomMode;
  }

  function getZoomMode() {
    return zoomMode;
  }

  function getEffectiveScale() {
    const frameCfg = (currentChar && currentChar.framing) || {};
    const isPortrait = zoomMode === 'portrait';
    const baseZoom = isPortrait
      ? (frameCfg.portraitScale || 0.72)
      : (frameCfg.fullScale || 1.06);
    return baseZoom * userZoom;
  }

  function computeCamera() {
    const b = currentBounds;
    const frameCfg = (currentChar && currentChar.framing) || {};
    const canvasW = canvas.width || 1;
    const canvasH = canvas.height || 1;
    const aspect = canvasW / canvasH;

    const isPortrait = zoomMode === 'portrait';
    // Give narrow mobile/portrait stages subtle extra headroom so character heads stay below top badges
    const narrowFactor = aspect < 0.95 ? (0.95 - aspect) : 0;
    const viewH = b.height * getEffectiveScale() * (1 + narrowFactor * 0.22);
    const viewW = viewH * aspect;

    const xBias = frameCfg.xOffset || 0;
    const yBias = (isPortrait
      ? (frameCfg.portraitYOffset ?? 0.14)
      : (frameCfg.fullYOffset ?? 0.01)) + narrowFactor * 0.07;

    const centerX = b.x + b.width * 0.5 + b.width * xBias + userPan.x - smoothPointer.x * (b.width * 0.016);
    const centerY = b.y + b.height * 0.5 + b.height * yBias + userPan.y + smoothPointer.y * (b.height * 0.011);

    mvp.ortho2d(
      centerX - viewW * 0.5,
      centerY - viewH * 0.5,
      viewW,
      viewH
    );
  }

  function drawFrame(delta) {
    if (!gl || !currentSkeleton || !currentState) return;

    resizeCanvas();

    smoothPointer.x += (pointerOffset.x - smoothPointer.x) * 0.08;
    smoothPointer.y += (pointerOffset.y - smoothPointer.y) * 0.08;

    currentState.update(delta);
    currentState.apply(currentSkeleton);
    currentSkeleton.updateWorldTransform();

    computeCamera();

    gl.viewport(0, 0, canvas.width, canvas.height);
    // Strict transparent black clear — zero white bleed
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);

    shader.bind();
    shader.setUniformi(spine.Shader.SAMPLER, 0);
    shader.setUniform4x4f(spine.Shader.MVP_MATRIX, mvp.values);

    batcher.begin(shader);
    skeletonRenderer.draw(batcher, currentSkeleton);
    batcher.end();

    shader.unbind();
  }

  function renderLoop() {
    const now = performance.now() / 1000;
    const delta = Math.min(0.05, Math.max(0, now - lastTime));
    lastTime = now;

    if (currentSkeleton) {
      drawFrame(delta);
    }

    requestAnimationFrame(renderLoop);
  }

  function triggerBounce() {
    if (!canvas) return;
    canvas.classList.remove('is-bouncing');
    void canvas.offsetWidth;
    canvas.classList.add('is-bouncing');
  }

  function isCached(charId) {
    return cache.has(charId);
  }

  return {
    init,
    showCharacter,
    preloadCharacter,
    captureSnapshot,
    setPointerNormalized,
    adjustZoom,
    adjustPan,
    resetView,
    toggleZoomMode,
    getZoomMode,
    triggerBounce,
    isCached
  };
})();
