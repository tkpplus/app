import type { YevaniId } from './types';

export const ASSET_PATHS = {
  heroWalk: '/juegos/januca/728-ab54-df527eed72c1-Photoroom_517476a6.webp',
  heroHurt: '/juegos/januca/580-81ed-9abd1110dcee-Photoroom_a0c93500.webp',
  geltAmber: '/juegos/januca/unnamed-Photoroom__6__c01852b3.webp',
  geltGold: '/juegos/januca/unnamed-Photoroom__7__8c31bf26.webp',
  torahPower: '/juegos/januca/unnamed-Photoroom__9__dab840be.webp',
  torahRoyal: '/juegos/januca/unnamed-Photoroom__10__a4ec1b49.webp',
  yevaniAntioco: '/juegos/januca/image_fe45bbdc.webp',
  yevaniNicanor: '/juegos/januca/a83-839b-7fe758419154-Photoroom_64086927.webp',
  yevaniGorgias: '/juegos/januca/b4d-94ab-7615cc2eab00-Photoroom_55839816.webp',
  yevaniMarmolA: '/juegos/januca/unnamed-Photoroom__30__70df641a.webp',
  yevaniMarmolB: '/juegos/januca/unnamed-Photoroom__31__51aeacc3.webp',
  yevaniPeltasta: '/juegos/januca/otoroom_-_2026-12-05T155419-890_dca6f99c.webp',
  yevaniAlquimista: '/juegos/januca/unnamed-Photoroom__37__ec06cd42.webp',
} as const;

export interface SpriteFrame {
  img: HTMLCanvasElement;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface SpriteBank {
  loaded: boolean;
  heroWalk: SpriteFrame[];
  heroHurt: SpriteFrame[];
  geltAmber: SpriteFrame | null;
  geltGold: SpriteFrame | null;
  torahPower: SpriteFrame | null;
  torahRoyal: SpriteFrame | null;
  yevanimWalk: Record<YevaniId, SpriteFrame[]>;
  yevanimPortrait: Record<YevaniId, SpriteFrame | null>;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Pre-rasterizes a cropped region into a compact offscreen canvas so 60fps
 * canvas blitting never resamples giant 1800px source PNGs on every coin or puppet.
 */
function bakeCroppedFrame(
  srcImg: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  maxDim: number
): SpriteFrame {
  const scale = Math.min(1, maxDim / Math.max(1, sw, sh));
  const dw = Math.max(1, Math.round(sw * scale));
  const dh = Math.max(1, Math.round(sh * scale));

  const out = document.createElement('canvas');
  out.width = dw;
  out.height = dh;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(srcImg, sx, sy, sw, sh, 0, 0, dw, dh);

  return { img: out, sx: 0, sy: 0, sw: dw, sh: dh };
}

/**
 * Scans an RGBA image on a downscaled detection buffer (fast!) to extract tight
 * bounding boxes of non-transparent sprite islands, then bakes crisp offscreen frames.
 */
function autoSliceSheet(
  img: HTMLImageElement,
  expectedRows: number,
  expectedColsPerRow: number | undefined,
  maxOutputDim: number
): SpriteFrame[] {
  const origW = img.naturalWidth;
  const origH = img.naturalHeight;
  if (!origW || !origH) return [];

  // Scan at max 512px wide for ultra-fast load-time alpha detection
  const scanScale = Math.min(1, 512 / origW);
  const w = Math.max(1, Math.round(origW * scanScale));
  const h = Math.max(1, Math.round(origH * scanScale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const rowBands: Array<[number, number]> = [];
  if (expectedRows === 1) {
    let minY = h;
    let maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 20) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          break;
        }
      }
    }
    if (maxY > minY) rowBands.push([minY, maxY]);
  } else {
    const bandH = Math.floor(h / expectedRows);
    for (let r = 0; r < expectedRows; r++) {
      rowBands.push([r * bandH, r === expectedRows - 1 ? h - 1 : (r + 1) * bandH - 1]);
    }
  }

  const frames: SpriteFrame[] = [];

  for (const [ry0, ry1] of rowBands) {
    const colOccupied = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      for (let y = ry0; y <= ry1; y++) {
        if (data[(y * w + x) * 4 + 3] > 22) {
          colOccupied[x] = 1;
          break;
        }
      }
    }

    const islands: Array<[number, number]> = [];
    let inIsland = false;
    let startX = 0;
    let gapCount = 0;
    const maxInternalGap = Math.max(2, Math.round(6 * scanScale));
    const minIslandW = Math.max(8, Math.round(24 * scanScale));

    for (let x = 0; x < w; x++) {
      if (colOccupied[x]) {
        if (!inIsland) {
          inIsland = true;
          startX = x;
        }
        gapCount = 0;
      } else if (inIsland) {
        gapCount++;
        if (gapCount > maxInternalGap) {
          const endX = x - gapCount;
          if (endX - startX > minIslandW) {
            islands.push([startX, endX]);
          }
          inIsland = false;
          gapCount = 0;
        }
      }
    }
    if (inIsland) {
      const endX = w - 1 - gapCount;
      if (endX - startX > minIslandW) {
        islands.push([startX, endX]);
      }
    }

    let segments: Array<[number, number]>;
    if (expectedColsPerRow && islands.length !== expectedColsPerRow) {
      // Compute column alpha density to find exact minimum-density valleys between figures
      const colDensity = new Uint32Array(w);
      for (let x = 0; x < w; x++) {
        let count = 0;
        for (let y = ry0; y <= ry1; y++) {
          if (data[(y * w + x) * 4 + 3] > 22) count++;
        }
        colDensity[x] = count;
      }

      // Find outer occupied horizontal span
      let spanStart = 0;
      while (spanStart < w && colDensity[spanStart] === 0) spanStart++;
      let spanEnd = w - 1;
      while (spanEnd > spanStart && colDensity[spanEnd] === 0) spanEnd--;

      const spanW = Math.max(1, spanEnd - spanStart + 1);
      const cuts: number[] = [spanStart];
      for (let i = 1; i < expectedColsPerRow; i++) {
        const approx = Math.round(spanStart + (spanW * i) / expectedColsPerRow);
        const searchRad = Math.max(4, Math.round((spanW / expectedColsPerRow) * 0.28));
        const lo = Math.max(cuts[i - 1] + 6, approx - searchRad);
        const hi = Math.min(spanEnd - 6, approx + searchRad);
        let bestX = approx;
        let bestVal = Infinity;
        for (let x = lo; x <= hi; x++) {
          // Slight preference for staying close to expected center when multiple 0-columns exist
          const score = colDensity[x] * 1000 + Math.abs(x - approx);
          if (score < bestVal) {
            bestVal = score;
            bestX = x;
          }
        }
        cuts.push(bestX);
      }
      cuts.push(spanEnd);

      segments = [];
      for (let i = 0; i < expectedColsPerRow; i++) {
        segments.push([cuts[i], cuts[i + 1]]);
      }
    } else {
      segments = islands;
    }

    for (const [x0, x1] of segments) {
      let minX = x1;
      let maxX = x0;
      let minY = ry1;
      let maxY = ry0;
      for (let y = ry0; y <= ry1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (data[(y * w + x) * 4 + 3] > 18) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX > minX && maxY > minY) {
        const pad = 3;
        const sx = Math.max(0, Math.floor(minX / scanScale) - pad);
        const sy = Math.max(0, Math.floor(minY / scanScale) - pad);
        const ex = Math.min(origW, Math.ceil((maxX + 1) / scanScale) + pad);
        const ey = Math.min(origH, Math.ceil((maxY + 1) / scanScale) + pad);
        frames.push(bakeCroppedFrame(img, sx, sy, ex - sx, ey - sy, maxOutputDim));
      }
    }
  }

  return frames;
}

function sliceSingleTrimmed(img: HTMLImageElement | null, maxDim: number): SpriteFrame | null {
  if (!img) return null;
  const list = autoSliceSheet(img, 1, 1, maxDim);
  return list[0] ?? bakeCroppedFrame(img, 0, 0, img.naturalWidth, img.naturalHeight, maxDim);
}

export async function loadAllGameSprites(): Promise<SpriteBank> {
  const [
    heroWalkImg,
    heroHurtImg,
    geltAmberImg,
    geltGoldImg,
    torahPowerImg,
    torahRoyalImg,
    antiocoImg,
    nicanorImg,
    gorgiasImg,
    marmolAImg,
    marmolBImg,
    peltastaImg,
    alquimistaImg,
  ] = await Promise.all([
    loadImage(ASSET_PATHS.heroWalk),
    loadImage(ASSET_PATHS.heroHurt),
    loadImage(ASSET_PATHS.geltAmber),
    loadImage(ASSET_PATHS.geltGold),
    loadImage(ASSET_PATHS.torahPower),
    loadImage(ASSET_PATHS.torahRoyal),
    loadImage(ASSET_PATHS.yevaniAntioco),
    loadImage(ASSET_PATHS.yevaniNicanor),
    loadImage(ASSET_PATHS.yevaniGorgias),
    loadImage(ASSET_PATHS.yevaniMarmolA),
    loadImage(ASSET_PATHS.yevaniMarmolB),
    loadImage(ASSET_PATHS.yevaniPeltasta),
    loadImage(ASSET_PATHS.yevaniAlquimista),
  ]);

  const heroWalk = heroWalkImg ? autoSliceSheet(heroWalkImg, 2, 4, 240) : [];
  const heroHurt = heroHurtImg ? autoSliceSheet(heroHurtImg, 2, 4, 240) : [];

  const antiocoAll = antiocoImg ? autoSliceSheet(antiocoImg, 1, 8, 240) : [];
  const nicanorAll = nicanorImg ? autoSliceSheet(nicanorImg, 1, 7, 240) : [];
  const gorgiasAll = gorgiasImg ? autoSliceSheet(gorgiasImg, 1, 7, 240) : [];
  const marmolA = marmolAImg ? autoSliceSheet(marmolAImg, 1, 3, 240) : [];
  const marmolB = marmolBImg ? autoSliceSheet(marmolBImg, 1, 2, 240) : [];
  const peltastaAll = peltastaImg ? autoSliceSheet(peltastaImg, 1, 5, 240) : [];
  const alquimistaAll = alquimistaImg ? autoSliceSheet(alquimistaImg, 1, 8, 240) : [];

  const antiocoWalk = antiocoAll.length >= 4 ? antiocoAll.slice(2) : antiocoAll;
  const nicanorWalk = nicanorAll.length >= 4 ? nicanorAll.slice(2) : nicanorAll;
  const gorgiasWalk = gorgiasAll.length >= 4 ? gorgiasAll.slice(2) : gorgiasAll;
  const marmolWalk = [...marmolA, ...marmolB];

  const alquimistaWalk =
    alquimistaAll.length >= 8
      ? [alquimistaAll[0], alquimistaAll[1], alquimistaAll[2], alquimistaAll[3], alquimistaAll[6], alquimistaAll[7]]
      : alquimistaAll;

  return {
    loaded: true,
    heroWalk,
    heroHurt,
    geltAmber: sliceSingleTrimmed(geltAmberImg, 96),
    geltGold: sliceSingleTrimmed(geltGoldImg, 108),
    torahPower: sliceSingleTrimmed(torahPowerImg, 160),
    torahRoyal: sliceSingleTrimmed(torahRoyalImg, 170),
    yevanimWalk: {
      antioco: antiocoWalk,
      nicanor: nicanorWalk,
      gorgias: gorgiasWalk,
      marmol: marmolWalk,
      peltasta: peltastaAll,
      alquimista: alquimistaWalk,
    },
    yevanimPortrait: {
      antioco: antiocoAll[0] ?? null,
      nicanor: nicanorAll[0] ?? null,
      gorgias: gorgiasAll[0] ?? null,
      marmol: marmolA[1] ?? marmolA[0] ?? null,
      peltasta: peltastaAll[2] ?? peltastaAll[0] ?? null,
      alquimista: alquimistaAll[0] ?? null,
    },
  };
}
