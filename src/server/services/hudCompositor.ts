import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createCanvas, GlobalFonts, loadImage, type SKRSContext2D } from '@napi-rs/canvas';
import type { Station } from '../../shared/types.js';

const width = 1280;
const height = 720;
const plaque = { x: 32, y: 28, minWidth: 520, maxWidth: 1174, height: 132, paddingX: 30 };
const fontAliases = new Map<string, string>();
const fontFiles = ['msyhbd.ttc', 'msyh.ttc', 'simhei.ttf', 'Deng.ttf'];

export function detectCjkFont(fontPath?: string): string {
  const candidates = [fontPath, ...fontFiles.map(file => join(process.env.WINDIR ?? 'C:/Windows', 'Fonts', file)),
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    '/System/Library/Fonts/PingFang.ttc'];
  for (const path of candidates) {
    if (!path || !existsSync(path)) continue;
    const registered = fontAliases.get(path);
    if (registered) return registered;
    const alias = `PalaceHud${fontAliases.size}`;
    if (GlobalFonts.registerFromPath(path, alias)) {
      fontAliases.set(path, alias);
      return alias;
    }
  }
  return 'sans-serif';
}

function fitLine(ctx: SKRSContext2D, value: string, family: string, startSize: number, minSize: number, maxAvailable: number) {
  let line = value.replace(/[\s\u2028\u2029]+/gu, ' ').trim();
  let size = startSize;
  do {
    ctx.font = `${size}px ${family}`;
    if (ctx.measureText(line).width <= maxAvailable || size <= minSize) break;
    size -= 2;
  } while (true);
  if (ctx.measureText(line).width > maxAvailable) {
    const glyphs = [...new Intl.Segmenter().segment(line)].map(part => part.segment);
    let lower = 0;
    let upper = glyphs.length;
    while (lower < upper) {
      const middle = Math.ceil((lower + upper) / 2);
      if (ctx.measureText(glyphs.slice(0, middle).join('') + '…').width <= maxAvailable) lower = middle;
      else upper = middle - 1;
    }
    line = glyphs.slice(0, lower).join('') + '…';
  }
  ctx.font = `${size}px ${family}`;
  return { line, size, measured: ctx.measureText(line).width };
}

function atmosphere(ctx: SKRSContext2D, seed: number, style: number) {
  const colors = ['#67e8f9', '#c8a46b', '#a8a5fa', '#87d3a5', '#ffb58b'];
  const color = colors[style % colors.length];
  const light = ctx.createRadialGradient(920, 350, 16, 920, 350, 720);
  light.addColorStop(0, color + '82');
  light.addColorStop(1, '#0a1018');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = color + '40';
  for (let i = 0; i < 11; i++) {
    const x = i * 165 - 145;
    ctx.beginPath();
    ctx.moveTo(900 + (x - 900) / 5, 380);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) ctx.strokeRect(0, 408 + i * i * 4, width, 1);
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = color + (i % 2 ? '32' : '62');
    ctx.lineWidth = 2;
    ctx.strokeRect(890 - i * 168, 220 - i * 65, 60 + i * 350, 220 + i * 104);
  }
  const vessel = ctx.createLinearGradient(640, 0, 1140, 0);
  vessel.addColorStop(0, '#101925');
  vessel.addColorStop(0.55, '#425965');
  vessel.addColorStop(1, '#10121a');
  ctx.fillStyle = vessel;
  ctx.beginPath();
  ctx.ellipse(890, 545, 230, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 20;
  ctx.shadowColor = color;
  ctx.strokeStyle = color + 'ae';
  ctx.fillStyle = color + 'a8';
  const projected = (i: number, j: number): [number, number] => [
    770 + 43 * i + 15 * j, 345 + 29 * j + Math.sin(i + seed) * 15,
  ];
  if (style === 1 || style === 2) {
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) ctx.lineTo(...projected(i, j));
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      for (let j = 0; j < 5; j++) ctx.lineTo(...projected(i, j));
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(890, 390, 145 - i * 14, 62 + i * 7, i / 5 + seed, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.shadowBlur = 0;
  for (let i = 0; i < 210; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    ctx.globalAlpha = (seed % 45) / 145;
    ctx.fillRect((seed >>> 8) % width, (seed >>> 19) % height, i % 9 === 0 ? 3 : 1, i % 9 === 0 ? 3 : 1);
  }
  ctx.globalAlpha = 1;
}

export async function generateDemoBackdrop(station: Station): Promise<Buffer> {
  const seed = [...station.visualSummary].reduce((hash, char) => Math.imul(hash, 31) + char.codePointAt(0)!, 1) >>> 0;
  const canvas = createCanvas(width, height);
  atmosphere(canvas.getContext('2d'), seed, ['vocab', 'material', 'math', 'paper', 'mistake'].indexOf(station.knowledgeType));
  return canvas.encode('jpeg', 91);
}

export async function normalizeSceneImage(buffer: Buffer): Promise<Buffer> {
  const canvas = createCanvas(width, height);
  await coverTo(canvas.getContext('2d'), buffer, width, height);
  return canvas.encode('jpeg', 92);
}

export async function normalizeCardArtImage(buffer: Buffer): Promise<Buffer> {
  const cardWidth = 768;
  const cardHeight = 1152;
  const canvas = createCanvas(cardWidth, cardHeight);
  await coverTo(canvas.getContext('2d'), buffer, cardWidth, cardHeight);
  return canvas.encode('jpeg', 92);
}

async function coverTo(ctx: SKRSContext2D, buffer: Buffer, targetWidth: number, targetHeight: number) {
  const image = await loadImage(buffer);
  if (!image.width || !image.height || image.width * image.height > 40_000_000) throw new Error('图片尺寸无效或过大。');
  const scale = Math.max(targetWidth / image.width, targetHeight / image.height);
  ctx.fillStyle = '#101216';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(image, (targetWidth - image.width * scale) / 2, (targetHeight - image.height * scale) / 2,
    image.width * scale, image.height * scale);
}

export async function compositeHudImage(input: {
  rawImageBuffer?: Buffer; hudLine1: string; hudLine2: string; accentColor?: string; fontPath?: string;
}): Promise<Buffer> {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (input.rawImageBuffer) await coverTo(ctx, input.rawImageBuffer, width, height);
  else atmosphere(ctx, 1729, 1);

  const font = detectCjkFont(input.fontPath);
  const maxTextWidth = plaque.maxWidth - plaque.paddingX * 2 - 14;
  const line1 = fitLine(ctx, input.hudLine1, font, 34, 22, maxTextWidth);
  const line2 = fitLine(ctx, input.hudLine2, font, 24, 19, maxTextWidth);
  const plaqueWidth = Math.min(
    plaque.maxWidth,
    Math.max(plaque.minWidth, Math.ceil(Math.max(line1.measured, line2.measured) + plaque.paddingX * 2 + 22)),
  );
  const { x, y, height: h } = plaque;
  const cyan = input.accentColor ?? '#67e8f9';
  const brass = '#dfc382';

  // Soft depth halo behind optical glass plaque
  ctx.save();
  ctx.shadowColor = 'rgba(2, 7, 9, 0.72)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  const glass = ctx.createLinearGradient(x, y, x + plaqueWidth, y + h);
  glass.addColorStop(0, 'rgba(9, 19, 19, 0.88)');
  glass.addColorStop(0.55, 'rgba(11, 24, 24, 0.82)');
  glass.addColorStop(1, 'rgba(8, 17, 21, 0.76)');
  ctx.beginPath();
  ctx.roundRect(x, y, plaqueWidth, h, 8);
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.restore();

  // Subtle top specular sheen
  const sheen = ctx.createLinearGradient(x, y, x, y + 42);
  sheen.addColorStop(0, 'rgba(235, 214, 162, 0.09)');
  sheen.addColorStop(1, 'rgba(235, 214, 162, 0)');
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, plaqueWidth - 2, 42, [7, 7, 0, 0]);
  ctx.fillStyle = sheen;
  ctx.fill();

  // Hairline antique-gold & cyan gradient frame
  const borderGrad = ctx.createLinearGradient(x, y, x + plaqueWidth, y + h);
  borderGrad.addColorStop(0, 'rgba(223, 195, 130, 0.62)');
  borderGrad.addColorStop(0.55, 'rgba(130, 196, 198, 0.34)');
  borderGrad.addColorStop(1, 'rgba(103, 232, 249, 0.54)');
  ctx.beginPath();
  ctx.roundRect(x, y, plaqueWidth, h, 8);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Left vertical luminous brass-to-cyan rail
  const rail = ctx.createLinearGradient(0, y + 14, 0, y + h - 14);
  rail.addColorStop(0, brass);
  rail.addColorStop(1, cyan);
  ctx.beginPath();
  ctx.roundRect(x + 11, y + 15, 3.5, h - 30, 2);
  ctx.fillStyle = rail;
  ctx.fill();

  // Subtle architectural corner brackets (keeps bottom margin clean)
  const arm = 12;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = brass;
  ctx.beginPath();
  ctx.moveTo(x + 1, y + arm); ctx.lineTo(x + 1, y + 1); ctx.lineTo(x + arm, y + 1);
  ctx.moveTo(x + 1, y + h - arm); ctx.lineTo(x + 1, y + h - 1); ctx.lineTo(x + arm, y + h - 1);
  ctx.stroke();
  ctx.strokeStyle = cyan;
  ctx.beginPath();
  ctx.moveTo(x + plaqueWidth - arm, y + 1); ctx.lineTo(x + plaqueWidth - 1, y + 1); ctx.lineTo(x + plaqueWidth - 1, y + arm);
  ctx.moveTo(x + plaqueWidth - arm, y + h - 1); ctx.lineTo(x + plaqueWidth - 1, y + h - 1); ctx.lineTo(x + plaqueWidth - 1, y + h - arm);
  ctx.stroke();

  // Fine gold-to-cyan divider rule between Line 1 and Line 2
  const divider = ctx.createLinearGradient(x + plaque.paddingX, 0, x + plaqueWidth - plaque.paddingX, 0);
  divider.addColorStop(0, 'rgba(223, 195, 130, 0.36)');
  divider.addColorStop(0.7, 'rgba(103, 232, 249, 0.18)');
  divider.addColorStop(1, 'rgba(103, 232, 249, 0)');
  ctx.fillStyle = divider;
  ctx.fillRect(x + plaque.paddingX, y + 66, plaqueWidth - plaque.paddingX * 2, 1);

  // Strictly two lines of text
  const textX = x + plaque.paddingX;
  ctx.font = `${line1.size}px ${font}`;
  ctx.fillStyle = '#fbf4e1';
  ctx.fillText(line1.line, textX, 82);

  ctx.font = `${line2.size}px ${font}`;
  ctx.fillStyle = '#9cf0fa';
  ctx.fillText(line2.line, textX, 131);

  return canvas.encode('jpeg', 93);
}
