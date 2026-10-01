import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Romantic heart SVG with warm gradient background
const createSvg = (size, paddingPercent = 0.15) => {
  const pad = size * paddingPercent;
  const contentSize = size - pad * 2;
  
  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0F5" />
      <stop offset="50%" stop-color="#FFE4E1" />
      <stop offset="100%" stop-color="#F8BBD9" />
    </linearGradient>
    <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF4081" />
      <stop offset="100%" stop-color="#E91E63" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="${size * 0.03}" stdDeviation="${size * 0.03}" flood-color="#E91E63" flood-opacity="0.35" />
    </filter>
  </defs>
  
  <!-- Rounded Background -->
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bgGrad)" />
  
  <!-- Subtle inner border -->
  <rect x="${size * 0.03}" y="${size * 0.03}" width="${size * 0.94}" height="${size * 0.94}" rx="${size * 0.2}" fill="none" stroke="#F48FB1" stroke-width="${size * 0.015}" stroke-opacity="0.5" />
  
  <!-- Heart Icon centered inside safe padding -->
  <g transform="translate(${pad}, ${pad + contentSize * 0.05}) scale(${contentSize / 24})">
    <path
      fill="url(#heartGrad)"
      filter="url(#shadow)"
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    />
  </g>
  
  <!-- Little sparkle star -->
  <circle cx="${size * 0.76}" cy="${size * 0.26}" r="${size * 0.04}" fill="#FFD54F" />
  <circle cx="${size * 0.26}" cy="${size * 0.76}" r="${size * 0.025}" fill="#FF80AB" />
</svg>
`;
};

// Maskable icon must have solid bleed to the edge and safe zone 20%
const createMaskableSvg = (size) => {
  const pad = size * 0.22; // 22% padding ensures safe zone
  const contentSize = size - pad * 2;
  
  return `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF0F5" />
      <stop offset="60%" stop-color="#FFE4E1" />
      <stop offset="100%" stop-color="#F8BBD9" />
    </linearGradient>
    <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF4081" />
      <stop offset="100%" stop-color="#E91E63" />
    </linearGradient>
  </defs>
  
  <!-- Full bleed background -->
  <rect width="${size}" height="${size}" fill="url(#bgGrad)" />
  
  <!-- Heart Icon centered well inside safe zone -->
  <g transform="translate(${pad}, ${pad + contentSize * 0.05}) scale(${contentSize / 24})">
    <path
      fill="url(#heartGrad)"
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    />
  </g>
</svg>
`;
};

async function generate() {
  console.log('Generating PWA icons...');
  
  // 1. Save icon.svg
  const svg512 = createSvg(512, 0.15);
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svg512);

  // 2. pwa-192x192.png
  await sharp(Buffer.from(createSvg(192, 0.14)))
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));

  // 3. pwa-512x512.png
  await sharp(Buffer.from(svg512))
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));

  // 4. pwa-maskable-512x512.png
  await sharp(Buffer.from(createMaskableSvg(512)))
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));

  // 5. apple-touch-icon.png (180x180)
  await sharp(Buffer.from(createSvg(180, 0.14)))
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  // 6. favicon.png / favicon.ico
  await sharp(Buffer.from(createSvg(64, 0.12)))
    .png()
    .toFile(path.join(publicDir, 'favicon.png'));

  console.log('All PWA icons generated successfully!');
}

generate().catch(console.error);
