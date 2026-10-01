// Generates 1080x1080 high-resolution romantic card matching MainActivity.kt createPhraseBitmap
export interface GenerateCardOptions {
  phrase: string;
  signature?: string;
}

export async function generatePhraseCardBlob(options: GenerateCardOptions): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const width = 1080;
  const height = 1080;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  // Ensure fonts are loaded
  try {
    await document.fonts.ready;
  } catch (e) {
    console.warn('Font loading check error', e);
  }

  // Background gradient: #FFF0F5 to #FFE4E1 at 135 degrees
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#FFF0F5');
  gradient.addColorStop(0.5, '#FFF5F8');
  gradient.addColorStop(1, '#FFE4E1');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Decorative border
  ctx.save();
  ctx.strokeStyle = '#F8BBD9';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, width - 120, height - 120);

  ctx.strokeStyle = '#F48FB1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(76, 76, width - 152, height - 152);
  ctx.restore();

  // Helper to draw a heart
  const drawHeart = (cx: number, cy: number, size: number, color: string, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(cx, cy + topCurveHeight);
    // top left curve
    ctx.bezierCurveTo(
      cx, cy, 
      cx - size / 2, cy, 
      cx - size / 2, cy + topCurveHeight
    );
    // bottom left curve
    ctx.bezierCurveTo(
      cx - size / 2, cy + (size + topCurveHeight) / 2, 
      cx, cy + (size + topCurveHeight) / 1.4, 
      cx, cy + size
    );
    // bottom right curve
    ctx.bezierCurveTo(
      cx, cy + (size + topCurveHeight) / 1.4, 
      cx + size / 2, cy + (size + topCurveHeight) / 2, 
      cx + size / 2, cy + topCurveHeight
    );
    // top right curve
    ctx.bezierCurveTo(
      cx + size / 2, cy, 
      cx, cy, 
      cx, cy + topCurveHeight
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Helper to draw a decorative 4-point star
  const drawStar = (cx: number, cy: number, radius: number, color: string, alpha = 0.6) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.quadraticCurveTo(cx, cy, cx + radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + radius);
    ctx.quadraticCurveTo(cx, cy, cx - radius, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Top corners decor
  drawHeart(120, 110, 36, '#F48FB1', 0.65);
  drawStar(960, 130, 24, '#FFD54F', 0.7);

  // Bottom corners decor
  drawStar(130, 940, 22, '#FFD54F', 0.6);
  drawHeart(940, 930, 34, '#F48FB1', 0.65);

  // Center top heart above phrase
  drawHeart(width / 2, 310, 52, '#E91E63', 0.95);

  // Measure and render phrase
  ctx.save();
  ctx.fillStyle = '#4A4A4A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Use Dancing Script with serif/italic fallback
  ctx.font = 'italic 58px "Dancing Script", "Playfair Display", Georgia, serif';

  const maxTextWidth = width - 260;
  const words = options.phrase.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine.length > 0 ? `${currentLine} ${word}` : word;
    const testWidth = ctx.measureText(testLine).width;
    if (testWidth < maxTextWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  // Vertical positioning for the phrase
  const lineHeight = 86;
  const totalTextHeight = lines.length * lineHeight;
  let startY = (height / 2) - (totalTextHeight / 2) + 30;

  for (const line of lines) {
    ctx.fillText(line, width / 2, startY);
    startY += lineHeight;
  }
  ctx.restore();

  // Decorative floral dots / divider beneath the phrase
  const dividerY = startY + 45;
  drawHeart(width / 2, dividerY - 14, 28, '#F06292', 0.85);
  drawHeart(width / 2 - 48, dividerY - 10, 20, '#F48FB1', 0.7);
  drawHeart(width / 2 + 48, dividerY - 10, 20, '#F48FB1', 0.7);

  // Signature
  const signature = options.signature || 'Com amor, Matheus ❤️';
  ctx.save();
  ctx.fillStyle = '#E91E63';
  ctx.font = '600 46px "Dancing Script", "Playfair Display", cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(signature, width / 2, dividerY + 140);
  ctx.restore();

  // Watermark or subtle branding
  ctx.save();
  ctx.fillStyle = '#AD1457';
  ctx.globalAlpha = 0.45;
  ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ O Porquê Eu Te Amo ✨', width / 2, height - 90);
  ctx.restore();

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to convert canvas to blob'));
      }
    }, 'image/png', 1.0);
  });
}
