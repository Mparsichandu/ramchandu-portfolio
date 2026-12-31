import * as THREE from 'three';
import type { ArtworkDesignNote } from '@/data/artbookNotes';

export interface BookArtwork {
  id: string;
  index: string;
  title: string;
  tag: string;
  sizeLabel: string;
  style: string;
  src: string;
  palette?: string[];
  note?: ArtworkDesignNote;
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

// Crisp 768x1024 supersampled canvas cuts memory by ~44% for thick 22-leaf artbooks!
const TW = 768;
const TH = 1024;

// Shared image cache so polarity toggles repaint instantly (<40ms) with zero re-fetch
const imgCache = new Map<string, HTMLImageElement>();

function loadCachedImage(src: string, onLoad: (img: HTMLImageElement) => void) {
  const existing = imgCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    onLoad(existing);
    return;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    imgCache.set(src, img);
    onLoad(img);
  };
  img.src = src;
}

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(`${line}…`, x, cy);
        return cy + lineHeight;
      }
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

/**
 * Generates glossy-vs-matte roughness map for the Editorial Obsidian hardcover
 */
export function createCoverRoughnessTexture(): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();
  ctx.fillStyle = '#c4c4c4';
  ctx.fillRect(0, 0, TW, TH);

  ctx.save();
  ctx.fillStyle = '#888888';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  ctx.globalAlpha = 0.65;
  for (let y = 52; y < TH; y += 90) {
    for (let x = -30; x < TW + 45; x += 250) {
      ctx.fillText('RAMCHANDU.DESIGN', x + ((y / 90) % 2 ? 90 : 0), y);
    }
  }
  ctx.restore();

  ctx.strokeStyle = '#4f4f4f';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, TW - 84, TH - 84);

  return toTexture(c, false);
}

/**
 * Editorial Obsidian & Lime Hardcover Front Cover Texture
 */
export function createFrontCoverTexture(vol: BookVolumeConfig): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();

  const grad = ctx.createLinearGradient(0, 0, TW, TH);
  grad.addColorStop(0, '#131511');
  grad.addColorStop(0.55, '#0c0d0a');
  grad.addColorStop(1, '#070806');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TW, TH);

  ctx.save();
  ctx.fillStyle = 'rgba(242, 240, 232, 0.045)';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  for (let y = 52; y < TH; y += 90) {
    for (let x = -30; x < TW + 45; x += 250) {
      ctx.fillText('RAMCHANDU.DESIGN', x + ((y / 90) % 2 ? 90 : 0), y);
    }
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(199, 255, 62, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, TW - 84, TH - 84);

  ctx.strokeStyle = vol.accentHex;
  ctx.lineWidth = 4.5;
  const t = 26;
  [
    [42, 42, 1, 1],
    [TW - 42, 42, -1, 1],
    [42, TH - 42, 1, -1],
    [TW - 42, TH - 42, -1, -1],
  ].forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * t, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * t);
    ctx.stroke();
  });

  ctx.fillStyle = vol.accentHex;
  ctx.font = '500 21px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(vol.volLabel, 82, 114);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.56)';
  ctx.textAlign = 'right';
  ctx.fillText(vol.countLabel, TW - 82, 114);

  ctx.strokeStyle = 'rgba(242, 240, 232, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(82, 140);
  ctx.lineTo(TW - 82, 140);
  ctx.stroke();

  const words = vol.title.toUpperCase().split(' ');
  ctx.textAlign = 'left';
  ctx.font = '900 84px "Montserrat", "General Sans", sans-serif';
  let y = 442;
  words.forEach((w, idx) => {
    ctx.fillStyle = idx === words.length - 1 ? vol.accentHex : '#f4f2ea';
    ctx.fillText(w, 82, y);
    y += 87;
  });

  ctx.fillStyle = 'rgba(242, 240, 232, 0.68)';
  ctx.font = '500 24px "General Sans", sans-serif';
  ctx.fillText(vol.subtitle, 82, y + 14);

  const dotColors =
    vol.id === 'chromatic'
      ? ['#E91E7C', '#2FA4A9', '#F0B429', '#C7FF3E']
      : ['#F4F2EA', '#B4B5AE', '#5A5B55', '#C7FF3E'];
  dotColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(93 + i * 28, y + 62, 8.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = 'rgba(242, 240, 232, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(82, TH - 142);
  ctx.lineTo(TW - 82, TH - 142);
  ctx.stroke();

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '600 22px "General Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RAM CHANDU', 82, TH - 100);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.5)';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('EDITION · 2026', TW - 82, TH - 100);

  const spGrad = ctx.createLinearGradient(0, 0, 42, 0);
  spGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
  spGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spGrad;
  ctx.fillRect(0, 0, 42, TH);

  return toTexture(c, true);
}

/**
 * Clean Editorial Artwork Page (LEFT side of every spread — 100% pure full-bleed artwork!)
 */
export function drawArtworkPageTexture(
  tex: THREE.CanvasTexture,
  art: BookArtwork,
  isInk: boolean,
  inverted: boolean
) {
  const c = tex.image as HTMLCanvasElement;
  const ctx = c.getContext('2d')!;
  const darkPage = isInk ? inverted : false;

  const paintBase = (img?: HTMLImageElement) => {
    ctx.fillStyle = darkPage ? '#0c0d0a' : isInk ? '#f7f6f2' : '#11120f';
    ctx.fillRect(0, 0, TW, TH);

    if (img) {
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (art.id.startsWith('chro-square-')) {
        sx = img.width * 0.115;
        sy = img.height * 0.09;
        sw = img.width * 0.77;
        sh = img.height * 0.74;
      } else if (
        art.id === 'chro-laptop-03' ||
        art.id === 'chro-laptop-04' ||
        art.id === 'chro-laptop-05'
      ) {
        sx = img.width * 0.32;
        sy = img.height * 0.085;
        sw = img.width * 0.36;
        sh = img.height * 0.83;
      } else if (
        art.id === 'chro-phone-03' ||
        art.id === 'chro-phone-04' ||
        art.id === 'chro-phone-05' ||
        art.id === 'chro-phone-06'
      ) {
        sx = img.width * 0.058;
        sy = img.height * 0.258;
        sw = img.width * 0.884;
        sh = img.height * 0.674;
      }

      const srcRatio = sw / Math.max(1, sh);
      const dstRatio = TW / TH;
      let drawSx = sx;
      let drawSy = sy;
      let drawSw = sw;
      let drawSh = sh;
      if (srcRatio > dstRatio) {
        drawSw = sh * dstRatio;
        drawSx = sx + (sw - drawSw) * 0.5;
      } else {
        drawSh = sw / dstRatio;
        drawSy = sy + (sh - drawSh) * 0.5;
      }

      ctx.save();
      if (isInk && inverted) {
        ctx.filter = 'invert(1) contrast(1.08)';
      }
      ctx.drawImage(img, drawSx, drawSy, drawSw, drawSh, 0, 0, TW, TH);
      ctx.filter = 'none';
      ctx.restore();
    } else {
      const gr = ctx.createLinearGradient(0, 0, TW, TH);
      gr.addColorStop(0, darkPage ? '#161714' : '#242520');
      gr.addColorStop(1, darkPage ? '#0c0d0a' : '#141512');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, TW, TH);
    }

    // Minimal tiny corner plate badge (full art stays completely unobstructed!)
    const isLightInk = isInk && !inverted;
    ctx.fillStyle = isLightInk ? 'rgba(247,246,242,0.82)' : 'rgba(12,13,10,0.68)';
    ctx.beginPath();
    ctx.roundRect(30, 30, 62, 30, 15);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = isLightInk ? '#10110f' : '#c7ff3e';
    ctx.font = '700 14px "IBM Plex Mono", monospace';
    ctx.fillText(art.index, 61, 50);

    // Realistic binding spine gutter crease shading on RIGHT edge (left page!)
    const spGrad = ctx.createLinearGradient(TW - 70, 0, TW, 0);
    spGrad.addColorStop(0, 'rgba(0,0,0,0)');
    spGrad.addColorStop(1, 'rgba(0,0,0,0.36)');
    ctx.fillStyle = spGrad;
    ctx.fillRect(TW - 70, 0, 70, TH);

    tex.needsUpdate = true;
  };

  const cached = imgCache.get(art.src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    paintBase(cached);
    return;
  }

  paintBase();
  loadCachedImage(art.src, (img) => paintBase(img));
}

/**
 * Sleek Editorial Obsidian Back Hardcover Jacket (seen when orbiting behind the book)
 */
export function createBackCoverTexture(vol: BookVolumeConfig): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas();
  const grad = ctx.createLinearGradient(0, 0, TW, TH);
  grad.addColorStop(0, '#121410');
  grad.addColorStop(1, '#080907');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TW, TH);

  ctx.strokeStyle = 'rgba(199, 255, 62, 0.36)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(42, 42, TW - 84, TH - 84);

  ctx.textAlign = 'center';
  ctx.fillStyle = vol.accentHex;
  ctx.font = '500 19px "IBM Plex Mono", monospace';
  ctx.fillText('RAMCHANDU.DESIGN', TW / 2, 430);

  ctx.fillStyle = '#f4f2ea';
  ctx.font = '800 42px "Montserrat", "General Sans", sans-serif';
  ctx.fillText(vol.title.toUpperCase(), TW / 2, 490);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.56)';
  ctx.font = '400 19px "General Sans", sans-serif';
  ctx.fillText(`${vol.artworks.length} curated plates · Color & Structure Monograph`, TW / 2, 534);

  ctx.fillStyle = 'rgba(242, 240, 232, 0.45)';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(`${vol.volLabel} · EDITION 2026`, TW / 2, TH - 110);

  const spGrad = ctx.createLinearGradient(TW - 48, 0, TW, 0);
  spGrad.addColorStop(0, 'rgba(0,0,0,0)');
  spGrad.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = spGrad;
  ctx.fillRect(TW - 48, 0, 48, TH);

  return toTexture(c, true);
}

/**
 * Editorial Monograph Design-Notes Page (RIGHT side of every spread!)
 * Tuned vertical rhythm so even 2-line titles leave generous whitespace above footer.
 */
export function drawDetailsPageTexture(
  tex: THREE.CanvasTexture,
  art: BookArtwork,
  totalCount: number,
  isInk: boolean,
  inverted: boolean
) {
  const c = tex.image as HTMLCanvasElement;
  const ctx = c.getContext('2d')!;
  const isLight = isInk && !inverted;

  // Luxury editorial paper backdrop matching book polarity
  const bgGrad = ctx.createLinearGradient(0, 0, TW, TH);
  if (isLight) {
    bgGrad.addColorStop(0, '#f5f3ec');
    bgGrad.addColorStop(1, '#edeae0');
  } else {
    bgGrad.addColorStop(0, '#141612');
    bgGrad.addColorStop(1, '#0e100d');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, TW, TH);

  const fg = isLight ? '#121310' : '#f4f2ea';
  const muted = isLight ? 'rgba(18,19,16,0.68)' : 'rgba(244,242,234,0.72)';
  const subtle = isLight ? 'rgba(18,19,16,0.12)' : 'rgba(244,242,234,0.12)';
  const accent = isLight ? '#364d00' : '#c7ff3e';

  const padL = 74; // generous inner gutter clearance on LEFT (right page!)
  const padR = 54;
  const contentW = TW - padL - padR;

  // Subtle fine hairline editorial border
  ctx.strokeStyle = subtle;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(padL - 22, 42, contentW + 44, TH - 84);

  // Top Header Row: Plate Counter & Format
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '600 16px "IBM Plex Mono", monospace';
  ctx.fillText(`PLATE ${art.index} / ${String(totalCount).padStart(2, '0')}`, padL, 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText((art.note?.ratioNote ?? art.sizeLabel).toUpperCase(), TW - padR, 92);

  // Top divider rule
  ctx.strokeStyle = subtle;
  ctx.beginPath();
  ctx.moveTo(padL, 114);
  ctx.lineTo(TW - padR, 114);
  ctx.stroke();

  // Artwork Title (wrapped cleanly if long)
  ctx.textAlign = 'left';
  ctx.fillStyle = fg;
  ctx.font = '700 38px "General Sans", sans-serif';
  let y = wrapText(ctx, art.title, padL, 162, contentW, 43, 2);

  // Tag / Medium subtitle
  ctx.fillStyle = accent;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText(art.tag.toUpperCase(), padL, y + 4);
  y += 28;

  const note = art.note;

  // Section 01: Why These Colors (with real pigment swatches + hex!)
  ctx.strokeStyle = subtle;
  ctx.beginPath();
  ctx.moveTo(padL, y);
  ctx.lineTo(TW - padR, y);
  ctx.stroke();
  y += 26;

  ctx.fillStyle = accent;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText(
    isInk ? '01  ·  CONTRAST & INK TONE' : '01  ·  WHY THESE COLORS',
    padL,
    y
  );
  y += 20;

  if (note?.palette && note.palette.length > 0) {
    const colW = (contentW - 14) / 2;
    note.palette.slice(0, 4).forEach((sw, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = padL + col * (colW + 14);
      const sy = y + row * 40;

      ctx.fillStyle = isLight ? 'rgba(18,19,16,0.045)' : 'rgba(244,242,234,0.05)';
      ctx.beginPath();
      ctx.roundRect(sx, sy, colW, 34, 9);
      ctx.fill();

      ctx.fillStyle = sw.hex;
      ctx.beginPath();
      ctx.arc(sx + 18, sy + 17, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = '600 12px "General Sans", sans-serif';
      ctx.fillText(sw.name, sx + 34, sy + 15);
      ctx.fillStyle = muted;
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(sw.hex.toUpperCase(), sx + 34, sy + 27);
    });
    y += 88;
  } else {
    const pairs = inverted
      ? [
          { hex: '#0C0D0A', name: 'Obsidian Ground' },
          { hex: '#F4F2EA', name: 'Chalk Ink Line' },
        ]
      : [
          { hex: '#F7F6F2', name: 'Archival Paper' },
          { hex: '#10110F', name: 'Sumi Black Ink' },
        ];
    const colW = (contentW - 14) / 2;
    pairs.forEach((sw, idx) => {
      const sx = padL + idx * (colW + 14);
      ctx.fillStyle = isLight ? 'rgba(18,19,16,0.045)' : 'rgba(244,242,234,0.05)';
      ctx.beginPath();
      ctx.roundRect(sx, y, colW, 36, 9);
      ctx.fill();

      ctx.fillStyle = sw.hex;
      ctx.beginPath();
      ctx.arc(sx + 19, y + 18, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = fg;
      ctx.font = '600 12px "General Sans", sans-serif';
      ctx.fillText(sw.name, sx + 35, y + 16);
      ctx.fillStyle = muted;
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(sw.hex, sx + 35, y + 28);
    });
    y += 48;
  }

  ctx.fillStyle = muted;
  ctx.font = '400 16px "General Sans", sans-serif';
  y = wrapText(ctx, note?.whyColors ?? art.style, padL, y + 14, contentW, 23, 5);
  y += 16;

  // Section 02: Structure & Composition
  ctx.strokeStyle = subtle;
  ctx.beginPath();
  ctx.moveTo(padL, y);
  ctx.lineTo(TW - padR, y);
  ctx.stroke();
  y += 26;

  ctx.fillStyle = accent;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('02  ·  STRUCTURE & COMPOSITION', padL, y);
  y += 24;

  ctx.fillStyle = muted;
  ctx.font = '400 16px "General Sans", sans-serif';
  y = wrapText(ctx, note?.structure ?? art.style, padL, y, contentW, 23, 5);
  y += 16;

  // Section 03: Why & Design Intent
  ctx.strokeStyle = subtle;
  ctx.beginPath();
  ctx.moveTo(padL, y);
  ctx.lineTo(TW - padR, y);
  ctx.stroke();
  y += 26;

  ctx.fillStyle = accent;
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillText('03  ·  PURPOSE & CONCEPT', padL, y);
  y += 24;

  ctx.fillStyle = muted;
  ctx.font = '400 16px "General Sans", sans-serif';
  wrapText(ctx, note?.intent ?? art.style, padL, y, contentW, 23, 4);

  // Subtle bottom folio footer
  ctx.strokeStyle = subtle;
  ctx.beginPath();
  ctx.moveTo(padL, TH - 86);
  ctx.lineTo(TW - padR, TH - 86);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = isLight ? 'rgba(18,19,16,0.46)' : 'rgba(244,242,234,0.44)';
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  ctx.fillText('RAMCHANDU.DESIGN', padL, TH - 58);

  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.fillText(`${art.index}`, TW - padR, TH - 58);

  // Realistic binding spine gutter crease shading on LEFT edge (right page!)
  const spGrad = ctx.createLinearGradient(0, 0, 70, 0);
  spGrad.addColorStop(0, 'rgba(0,0,0,0.36)');
  spGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spGrad;
  ctx.fillRect(0, 0, 70, TH);

  tex.needsUpdate = true;
}

export function createArtworkPageTexture(
  art: BookArtwork,
  isInk: boolean,
  inverted: boolean
): THREE.CanvasTexture {
  const { c } = makeCanvas();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  drawArtworkPageTexture(tex, art, isInk, inverted);
  return tex;
}

export function createDetailsPageTexture(
  art: BookArtwork,
  totalCount: number,
  isInk: boolean,
  inverted: boolean
): THREE.CanvasTexture {
  const { c } = makeCanvas();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  drawDetailsPageTexture(tex, art, totalCount, isInk, inverted);
  return tex;
}
