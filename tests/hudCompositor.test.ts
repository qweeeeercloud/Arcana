import { createCanvas, loadImage } from '@napi-rs/canvas';
import { describe, expect, it } from 'vitest';
import { compositeHudImage, detectCjkFont } from '../src/server/services/hudCompositor.js';

describe('HUD compositor', () => {
  it('paints two distinct CJK/Greek text bands into a 1280×720 JPEG', async () => {
    const base = createCanvas(1280, 720);
    const baseCtx = base.getContext('2d');
    baseCtx.fillStyle = '#101216';
    baseCtx.fillRect(0, 0, 1280, 720);
    const rawImageBuffer = await base.encode('jpeg');
    const image = await compositeHudImage({ rawImageBuffer, hudLine1: '1. 超净台 | 高熵合金\n换行合并',
      hudLine2: 'ΔS = −R Σ xᵢ ln(xᵢ) → 五色原子占据晶格 · 构型熵'.repeat(25) });
    expect([...image.subarray(0, 3)]).toEqual([255, 216, 255]);
    if (process.platform === 'win32') expect(detectCjkFont()).toMatch(/^PalaceHud/);
    const decoded = await loadImage(image);
    expect([decoded.width, decoded.height]).toEqual([1280, 720]);
    baseCtx.drawImage(decoded, 0, 0);
    const lightPixels = (x: number, y: number, width: number, height: number) =>
      baseCtx.getImageData(x, y, width, height).data.filter((value, index) => index % 4 === 0 && value > 125).length;
    expect(lightPixels(54, 50, 1100, 37)).toBeGreaterThan(300);
    expect(lightPixels(54, 110, 1100, 29)).toBeGreaterThan(800);
    expect(lightPixels(54, 140, 1100, 12)).toBeLessThan(15);
    expect(lightPixels(1215, 30, 50, 132)).toBe(0);
  });
});
