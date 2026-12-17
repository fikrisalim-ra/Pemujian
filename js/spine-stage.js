/* ==========================================================================
   spine-stage.js — Spine 4.1 WebGL Renderer (PMA Fixed + Pan/Zoom + Caching)
   - Fixes facial dark-seam artifact on F-Rover, M-Rover, Rebecca & Chisa via
     premultipliedAlpha = true with DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL.
   - Logs skeletonData.animations on load for diagnostic visibility.
   - Supports smooth pointer parallax, scroll zoom, drag pan, and HD snapshots.
   ========================================================================== */

window.StartorchSpineStage = (() => {
  const cache = new Map(); // charId -> { skeletonData, atlas, bounds, defaultAnim }
  const thumbnailCache = new Map(); // charId -> dataURL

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
  let zoomMode = 'portrait'; // 'portrait' | 'full'
  let userZoom = 1.0;        // 0.65 (zoom in) .. 1.45 (zoom out)
  let userPan = { x: 0, y: 0 };
  let pointerOffset = { x: 0, y: 0 };
  let smoothPointer = { x: 0, y: 0 };

  function init(canvasEl) {
    canvas = canvasEl;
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

    // Critical fix: Wuthering Waves Spine WebP textures are pre-multiplied alpha (PMA),
    // even when .atlas omits `pma:true`. Prevent WebGL from double-multiplying alpha
    // during upload and tell SkeletonRenderer to blend with ONE / ONE_MINUS_SRC_ALPHA.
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

  async function fetchCharacterAsset(charConfig, onProgress) {
    if (cache.has(charConfig.id)) {
      return cache.get(charConfig.id);
    }

    const baseDir = charConfig.spineDir;
    const atlasUrl = `${baseDir}/${charConfig.atlasFile}`;
    const skelUrl = `${baseDir}/${charConfig.skelFile}`;

    if (onProgress) onProgress('Mengunduh skeleton & atlas Spine 4.1...');

    const [atlasRes, skelRes] = await Promise.all([
      fetch(encodeURI(atlasUrl)),
      fetch(encodeURI(skelUrl))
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

    // Diagnostic animation list log (helpful for Spine inspection across all characters)
    const animList = skeletonData.animations.map((a) => `${a.name} (${a.duration.toFixed(2)}s)`);
    console.info(
      `[PE-LAB Spine] ${charConfig.name} (${charConfig.id}) | ver ${skeletonData.version} | animations:`,
      animList
    );

    // Measure accurate bounds on first frame of idle animation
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

    // Only auto-capture thumbnail if character doesn't already have a dedicated static thumbnail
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
    const viewH = b.height * getEffectiveScale();
    const viewW = viewH * aspect;

    const xBias = frameCfg.xOffset || 0;
    const yBias = isPortrait
      ? (frameCfg.portraitYOffset ?? 0.14)
      : (frameCfg.fullYOffset ?? 0.01);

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
