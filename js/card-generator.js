/* ==========================================================================
   card-generator.js — Official PE-LAB (Personal Experiment - Lab) Card Maker
   Composites Campus BG + Live2D Snapshot + Custom Milestone + Daily Streak
   ========================================================================== */

window.StartorchCardGenerator = (() => {
  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = encodeURI(src);
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = '';

    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  async function render(canvas, { character, studentName, quote, bgPath, praiseCount, streak = 1, customNote = '', l2dCanvas }) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // 1. Background image (cover)
    const [bgImg, emblemImg] = await Promise.all([
      loadImage(bgPath),
      loadImage('Startorch_Academy_Emblem.webp')
    ]);

    if (bgImg) {
      const scale = Math.max(W / bgImg.width, H / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#18263b');
      grad.addColorStop(1, '#294860');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Soft academy gradient overlay
    const overlay = ctx.createLinearGradient(0, 0, W, H);
    overlay.addColorStop(0, 'rgba(15, 24, 40, 0.42)');
    overlay.addColorStop(0.55, 'rgba(15, 24, 40, 0.24)');
    overlay.addColorStop(1, 'rgba(15, 24, 40, 0.68)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);

    // Accent glow behind character (right side)
    const glow = ctx.createRadialGradient(W * 0.77, H * 0.45, 30, W * 0.77, H * 0.45, 380);
    glow.addColorStop(0, `${character.accent}66`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. Live2D Snapshot on the right half
    if (l2dCanvas && l2dCanvas.width > 0 && l2dCanvas.height > 0) {
      const targetH = H * 1.04;
      const ratio = l2dCanvas.width / l2dCanvas.height;
      const targetW = targetH * ratio;
      const drawX = W * 0.76 - targetW * 0.5;
      const drawY = H - targetH + 24;
      ctx.drawImage(l2dCanvas, drawX, drawY, targetW, targetH);
    }

    // 3. Left-side Frosted Academy Appreciation Card Panel
    const px = 48;
    const py = 42;
    const pw = 668;
    const ph = H - 84;

    ctx.save();
    drawRoundedRect(ctx, px, py, pw, ph, 28);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
    ctx.shadowColor = 'rgba(10, 18, 30, 0.34)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fill();
    ctx.restore();

    // Top colored accent strip inside card
    ctx.save();
    drawRoundedRect(ctx, px, py, pw, ph, 28);
    ctx.clip();
    const stripGrad = ctx.createLinearGradient(px, py, px + pw, py);
    stripGrad.addColorStop(0, character.accent);
    stripGrad.addColorStop(1, character.accent2);
    ctx.fillStyle = stripGrad;
    ctx.fillRect(px, py, pw, 12);
    ctx.restore();

    // Header row inside card
    if (emblemImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(px + 54, py + 62, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#1b283c';
      ctx.fill();
      ctx.drawImage(emblemImg, px + 36, py + 44, 36, 36);
      ctx.restore();
    }

    ctx.fillStyle = '#4b586e';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText('PE-LAB (PERSONAL EXPERIMENT) // STARTORCH ACADEMY', px + 96, py + 52);

    ctx.fillStyle = '#1b2432';
    ctx.font = '700 28px "Fredoka", sans-serif';
    ctx.fillText(`Untuk: ${studentName}`, px + 96, py + 85);

    // Streak badge top-right inside card
    if (streak >= 1) {
      const streakText = `🔥 ${streak} Hari`;
      ctx.font = '700 14px "JetBrains Mono", monospace';
      const sw = ctx.measureText(streakText).width + 22;
      drawRoundedRect(ctx, px + pw - sw - 28, py + 48, sw, 30, 15);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#b45309';
      ctx.fillText(streakText, px + pw - sw - 17, py + 68);
    }

    // Divider
    ctx.strokeStyle = 'rgba(27, 36, 50, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 34, py + 110);
    ctx.lineTo(px + pw - 34, py + 110);
    ctx.stroke();

    // Optional Custom Milestone Ribbon ("Baru kelar ngapain hari ini?")
    let quoteTopY = py + 178;
    const cleanNote = (customNote || '').trim();
    if (cleanNote) {
      const boxY = py + 124;
      drawRoundedRect(ctx, px + 34, boxY, pw - 68, 48, 14);
      ctx.fillStyle = 'rgba(20, 184, 166, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#0f766e';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('🎉 PENCAPAIAN HARI INI:', px + 48, boxY + 20);

      ctx.fillStyle = '#1b2432';
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      const noteText = cleanNote.length > 52 ? `${cleanNote.slice(0, 51)}…` : cleanNote;
      ctx.fillText(noteText, px + 48, boxY + 40);

      quoteTopY = py + 216;
    }

    // Decorative quote mark
    ctx.fillStyle = `${character.accent}38`;
    ctx.font = '700 76px Georgia, serif';
    ctx.fillText('“', px + 28, quoteTopY + 14);

    // Quote Body
    const isLong = quote.length > 195 || !!cleanNote;
    const fontSize = isLong ? 21 : 24;
    const lineHeight = isLong ? 32 : 36;
    ctx.fillStyle = '#1b2432';
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    const lines = wrapText(ctx, quote, pw - 92);
    const maxLines = cleanNote ? 7 : 8;
    lines.slice(0, maxLines).forEach((line, idx) => {
      ctx.fillText(line, px + 46, quoteTopY + idx * lineHeight);
    });

    // Character Signature Footer
    const footY = py + ph - 94;
    drawRoundedRect(ctx, px + 34, footY, pw - 68, 68, 18);
    ctx.fillStyle = `${character.accent}1a`;
    ctx.fill();
    ctx.strokeStyle = `${character.accent}66`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#1b2432';
    ctx.font = '700 22px "Fredoka", sans-serif';
    ctx.fillText(`— ${character.name}`, px + 54, footY + 30);

    ctx.fillStyle = '#4b586e';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(character.role, px + 54, footY + 52);

    const today = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4b586e';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(`PUJIAN #${Math.max(1, praiseCount)}`, px + pw - 52, footY + 29);
    ctx.fillText(today.toUpperCase(), px + pw - 52, footY + 50);
    ctx.textAlign = 'left';

    // Outer subtle border frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 16, 16, W - 32, H - 32, 24);
    ctx.stroke();
  }

  return { render };
})();
