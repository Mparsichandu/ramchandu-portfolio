import * as THREE from 'three';

export interface BookArtwork {
  id: string;
  index: string;
  title: string;
  tag: string;
  sizeLabel: string;
  style: string;
  src: string;
  palette?: string[];
}

export interface BookVolumeConfig {
  id: 'chromatic' | 'ink';
  volLabel: string;
  title: string;
  subtitle: string;
  marqueeWords: string[];
  accentHex: string;
  countLabel: string;
  artworks: BookArtwork[];
  inverted?: boolean;
  caseStudyHref?: string;
}

const TW = 1024;
const TH = 1368;

function makeCanvas() {
  const c = document.createElement('canvas');
  c.width = TW;
  c.height = TH;
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

function toTexture(canvas: HTMLCanvasElement, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates glossy-vs-matte roughness map for the Editorial Obsidian hardcover
 * (low roughness = glossy lime foil sheen; higher roughness = matte linen cover).
 */
export function createCoverRoughnessTexture(): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();
  // Base matte linen cover (#c4c4c4 ≈ roughness 0.77)
  ctx.fillStyle = '#c4c4c4';
  ctx.fillRect(0, 0, TW, TH);

  // Subtle repeating diagonal glossy pattern
  ctx.save();
  ctx.fillStyle = '#888888';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.globalAlpha = 0.65;
  for (let y = 70; y < TH; y += 118) {
    for (let x = -40; x < TW + 60; x += 330) {
      ctx.fillText('RAMCHANDU.DESIGN', x + ((y / 118) % 2 ? 120 : 0), y);
    }
  }
  ctx.restore();

  // Subtle embossed hairline border only (no bright grey rectangle over title!)
  ctx.strokeStyle = '#4f4f4f';
  ctx.lineWidth = 6;
  ctx.strokeRect(56, 56, TW - 112, TH - 112);

  return toTexture(c, false);
}

/**
 * Editorial Obsidian & Lime Hardcover Front Cover Texture
 */
export function createFrontCoverTexture(vol: BookVolumeConfig): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();

  // Deep velvety matte obsidian linen backdrop
  const grad = ctx.createLinearGradient(0, 0, TW, TH);
  grad.addColorStop(0, '#131511');
  grad.addColorStop(0.55, '#0c0d0a');
  grad.addColorStop(1, '#070806');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TW, TH);

  // Repeating subtle micro-pattern matching Wawa Sensei cover depth
  ctx.save();
  ctx.fillStyle = 'rgba(242, 240, 232, 0.045)';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  for (let y = 70; y < TH; y += 118) {
    for (let x = -40; x < TW + 60; x += 330) {
      ctx.fillText('RAMCHANDU.DESIGN', x + ((y / 118) % 2 ? 120 : 0), y);
    }
  }
  ctx.restore();

  // Outer lime foil hairline frame
  ctx.strokeStyle = 'rgba(199, 255, 62, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, TW - 112, TH - 112);

  // Subtle corner ticks
  ctx.strokeStyle = vol.accentHex;
  ctx.lineWidth = 6;
  const t = 34;
  [
    [56, 56, 1, 1],
    [TW - 56, 56, -1, 1],
    [56, TH - 56, 1, -1],
    [TW - 56, TH - 56, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * t, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * t);
    ctx.stroke();
  });

  // Top Volume Label
  ctx.fillStyle = vol.accentHex;
  ctx.font = '500 28px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(vol.volLabel, 108, 152);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.56)';
  ctx.textAlign = 'right';
  ctx.fillText(vol.countLabel, TW - 108, 152);

  // Horizontal rule
  ctx.strokeStyle = 'rgba(242, 240, 232, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(108, 186);
  ctx.lineTo(TW - 108, 186);
  ctx.stroke();

  // Huge bold embossed cover title
  const words = vol.title.toUpperCase().split(' ');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4f2ea';
  ctx.font = '900 112px "Montserrat", "General Sans", sans-serif';
  let y = 590;
  words.forEach((w, idx) => {
    ctx.fillStyle = idx === words.length - 1 ? vol.accentHex : '#f4f2ea';
    ctx.fillText(w, 108, y);
    y += 116;
  });

  // Subtitle
  ctx.fillStyle = 'rgba(242, 240, 232, 0.68)';
  ctx.font = '500 32px "General Sans", sans-serif';
  ctx.fillText(vol.subtitle, 108, y + 18);

  // Geometric foil accent bar & mini edition dots
  const dotColors =
    vol.id === 'chromatic'
      ? ['#E91E7C', '#2FA4A9', '#F0B429', '#C7FF3E']
      : ['#F4F2EA', '#B4B5AE', '#5A5B55', '#C7FF3E'];
  dotColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(124 + i * 38, y + 84, 11, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bottom Spine / Author credit
  ctx.strokeStyle = 'rgba(242, 240, 232, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(108, TH - 190);
  ctx.lineTo(TW - 108, TH - 190);
  ctx.stroke();

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '600 30px "General Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RAM CHANDU', 108, TH - 134);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.5)';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('EDITION · 2026', TW - 108, TH - 134);

  // Subtle spine shadow edge on left side
  const spGrad = ctx.createLinearGradient(0, 0, 56, 0);
  spGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
  spGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spGrad;
  ctx.fillRect(0, 0, 56, TH);

  return toTexture(c, true);
}

/**
 * Editorial Back Hardcover Texture
 */
export function createBackCoverTexture(vol: BookVolumeConfig): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();
  const grad = ctx.createLinearGradient(0, 0, TW, TH);
  grad.addColorStop(0, '#11120f');
  grad.addColorStop(1, '#191b17');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TW, TH);

  ctx.strokeStyle = 'rgba(199, 255, 62, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, TW - 112, TH - 112);

  ctx.textAlign = 'center';
  ctx.fillStyle = vol.accentHex;
  ctx.font = '500 26px "IBM Plex Mono", monospace';
  ctx.fillText('RAMCHANDU.DESIGN', TW / 2, 540);

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '800 58px "Montserrat", "General Sans", sans-serif';
  ctx.fillText(vol.title.toUpperCase(), TW / 2, 620);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.56)';
  ctx.font = '400 26px "General Sans", sans-serif';
  ctx.fillText('Curated UI/UX & Visual Design Archive', TW / 2, 678);

  // Subtle decorative barcode / edition mark
  ctx.fillStyle = 'rgba(242, 240, 232, 0.8)';
  const bx = TW / 2 - 120;
  const by = TH - 235;
  for (let i = 0; i < 30; i++) {
    const bw = i % 3 === 0 ? 5 : i % 2 === 0 ? 3 : 2;
    ctx.fillRect(bx + i * 8, by, bw, 56);
  }
  ctx.fillStyle = 'rgba(242, 240, 232, 0.48)';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText(`${vol.volLabel} · TRICHY, INDIA · 2026`, TW / 2, TH - 148);

  // Spine crease shading on right edge (since back cover hinges on right)
  const spGrad = ctx.createLinearGradient(TW - 56, 0, TW, 0);
  spGrad.addColorStop(0, 'rgba(0,0,0,0)');
  spGrad.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = spGrad;
  ctx.fillRect(TW - 56, 0, 56, TH);

  return toTexture(c, true);
}

/**
 * Inside Endpaper / Colophon Page Texture
 */
export function createColophonTexture(
  vol: BookVolumeConfig,
  side: 'left' | 'right'
): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();
  ctx.fillStyle = '#141512';
  ctx.fillRect(0, 0, TW, TH);

  ctx.strokeStyle = 'rgba(242, 240, 232, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 72, TW - 144, TH - 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = vol.accentHex;
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.fillText(vol.volLabel, TW / 2, 480);

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '700 48px "General Sans", sans-serif';
  ctx.fillText('Thank You For Browsing', TW / 2, 560);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.58)';
  ctx.font = '400 26px "General Sans", sans-serif';
  ctx.fillText(`${vol.artworks.length} curated plates · Click any spread`, TW / 2, 624);
  ctx.fillText('to flip, or drag to orbit 360°.', TW / 2, 666);

  ctx.fillStyle = 'rgba(199, 255, 62, 0.72)';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('RAMCHANDU.DESIGN · 2026', TW / 2, TH - 160);

  // Subtle gutter shadow along binding side
  const gGrad =
    side === 'left'
      ? ctx.createLinearGradient(TW - 70, 0, TW, 0)
      : ctx.createLinearGradient(0, 0, 70, 0);
  if (side === 'left') {
    gGrad.addColorStop(0, 'rgba(0,0,0,0)');
    gGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(TW - 70, 0, 70, TH);
  } else {
    gGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
    gGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, 0, 70, TH);
  }

  return toTexture(c, true);
}

/**
 * Draws an artwork onto an editorial archival book page texture asynchronously
 * (handles 3:4 posters, 16:9 laptop wallpapers, 9:16 phone lockscreens, 1:1 prints & ink busts!)
 */
export function drawArtworkPageTexture(
  tex: THREE.CanvasTexture,
  art: BookArtwork,
  side: 'left' | 'right',
  isInk: boolean,
  inverted: boolean
) {
  const c = tex.image as HTMLCanvasElement;
  const ctx = c.getContext('2d')!;
  const darkPage = isInk ? inverted : false;

  const paintBase = (img?: HTMLImageElement) => {
    ctx.fillStyle = darkPage ? '#0e0f0d' : '#f4f1ea';
    ctx.fillRect(0, 0, TW, TH);

    // Subtle hairline editorial frame
    ctx.strokeStyle = darkPage ? 'rgba(242,240,232,0.12)' : 'rgba(16,17,15,0.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, TW - 96, TH - 96);

    // Top metadata header (generous side padding clear of spine gutter!)
    const padX = 96;
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = darkPage ? '#c7ff3e' : '#3f5700';
    ctx.textAlign = 'left';
    ctx.fillText(`PLATE ${art.index}`, padX, 108);

    ctx.fillStyle = darkPage ? 'rgba(242,240,232,0.52)' : 'rgba(16,17,15,0.52)';
    ctx.textAlign = 'right';
    ctx.fillText(art.sizeLabel.toUpperCase(), TW - padX, 108);

    // Artwork bounding frame preserving true native aspect ratio!
    const fx = padX;
    const fy = 140;
    const fw = TW - padX * 2;
    const fh = 980;

    if (img) {
      const ratio = img.width / Math.max(1, img.height);
      let dw = fw;
      let dh = dw / ratio;
      if (dh > fh) {
        dh = fh;
        dw = dh * ratio;
      }
      const dx = fx + (fw - dw) / 2;
      const dy = fy + (fh - dh) / 2;

      ctx.save();
      if (!darkPage && !isInk) {
        ctx.shadowColor = 'rgba(16, 17, 15, 0.22)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 12;
      }
      if (isInk && inverted) {
        // Real inverted white-ink-on-obsidian directly baked into page canvas
        ctx.filter = 'invert(1) contrast(1.08)';
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.filter = 'none';
      } else {
        ctx.drawImage(img, dx, dy, dw, dh);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = darkPage ? '#1a1b18' : '#e6e2d8';
      ctx.fillRect(fx, fy + 80, fw, fh - 160);
    }

    // Bottom caption & palette dots
    ctx.strokeStyle = darkPage ? 'rgba(242,240,232,0.12)' : 'rgba(16,17,15,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 1168);
    ctx.lineTo(TW - padX, 1168);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = darkPage ? '#f4f2ea' : '#10110f';
    ctx.font = '700 35px "General Sans", sans-serif';
    ctx.fillText(art.title, padX, 1222);

    ctx.fillStyle = darkPage ? 'rgba(242,240,232,0.58)' : 'rgba(16,17,15,0.6)';
    ctx.font = '400 23px "General Sans", sans-serif';
    const sub = art.style.length > 42 ? `${art.style.slice(0, 40)}…` : art.style;
    ctx.fillText(sub, padX, 1264);

    // Palette dots on right
    if (art.palette && art.palette.length > 0) {
      art.palette.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.beginPath();
        ctx.arc(TW - padX - (art.palette!.length - 1 - idx) * 30, 1218, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = darkPage ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    } else {
      ctx.textAlign = 'right';
      ctx.fillStyle = darkPage ? '#c7ff3e' : '#3f5700';
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      ctx.fillText(art.tag.toUpperCase(), TW - padX, 1218);
    }

    // Subtle book spine crease shading
    const spGrad =
      side === 'left'
        ? ctx.createLinearGradient(TW - 88, 0, TW, 0)
        : ctx.createLinearGradient(0, 0, 88, 0);
    if (side === 'left') {
      spGrad.addColorStop(0, 'rgba(0,0,0,0)');
      spGrad.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = spGrad;
      ctx.fillRect(TW - 88, 0, 88, TH);
    } else {
      spGrad.addColorStop(0, 'rgba(0,0,0,0.26)');
      spGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spGrad;
      ctx.fillRect(0, 0, 88, TH);
    }

    tex.needsUpdate = true;
  };

  paintBase();
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => paintBase(img);
  img.src = art.src;
}

export function createBlankPageCanvasTexture(
  art: BookArtwork,
  side: 'left' | 'right',
  isInk: boolean,
  inverted: boolean
): THREE.CanvasTexture {
  const { c } = makeCanvas();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  drawArtworkPageTexture(tex, art, side, isInk, inverted);
  return tex;
}
