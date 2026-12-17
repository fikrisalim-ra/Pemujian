/* ==========================================================================
   card-generator.js — Official PE-LAB // Startorch Academy Appreciation Card
   Composites active Campus BG + Live2D WebGL snapshot + Emblem + Praise Quote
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

  async function render(canvas, { character, studentName, quote, bgPath, praiseCount, l2dCanvas }) {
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
    const py = 44;
    const pw = 668;
    const ph = H - 88;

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
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText('PE-LAB // STARTORCH ACADEMY · SERTIFIKAT PEMUJIAN', px + 96, py + 53);

    ctx.fillStyle = '#1b2432';
    ctx.font = '700 28px "Fredoka", sans-serif';
    ctx.fillText(`Untuk: ${studentName}`, px + 96, py + 86);

    // Divider
    ctx.strokeStyle = 'rgba(27, 36, 50, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 34, py + 114);
    ctx.lineTo(px + pw - 34, py + 114);
    ctx.stroke();

    // Decorative quote mark
    ctx.fillStyle = `${character.accent}44`;
    ctx.font = '700 84px Georgia, serif';
    ctx.fillText('“', px + 28, py + 196);

    // Quote Body (auto-adjust font slightly if long)
    const fontSize = quote.length > 210 ? 22 : 24;
    const lineHeight = quote.length > 210 ? 34 : 37;
    ctx.fillStyle = '#1b2432';
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    const lines = wrapText(ctx, quote, pw - 92);
    const maxLines = 8;
    lines.slice(0, maxLines).forEach((line, idx) => {
      ctx.fillText(line, px + 46, py + 188 + idx * lineHeight);
    });

    // Character Signature Footer
    const footY = py + ph - 98;
    drawRoundedRect(ctx, px + 34, footY, pw - 68, 70, 18);
    ctx.fillStyle = `${character.accent}1a`;
    ctx.fill();
    ctx.strokeStyle = `${character.accent}66`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#1b2432';
    ctx.font = '700 23px "Fredoka", sans-serif';
    ctx.fillText(`— ${character.name}`, px + 54, footY + 32);

    ctx.fillStyle = '#4b586e';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(character.role, px + 54, footY + 55);

    // Stamp on right side of signature bar
    const today = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4b586e';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`PUJIAN #${Math.max(1, praiseCount)}`, px + pw - 52, footY + 30);
    ctx.fillText(today.toUpperCase(), px + pw - 52, footY + 52);
    ctx.textAlign = 'left';

    // Outer subtle border frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 16, 16, W - 32, H - 32, 24);
    ctx.stroke();
  }

  return { render };
})();
