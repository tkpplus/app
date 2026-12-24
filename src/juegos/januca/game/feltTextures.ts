import { ARENA_THEMES, HOUSE_CENTER_POS } from './maze';
import type { ArenaThemeId, ArenaThemePalette, TileKind } from './types';

export const GENERATED_ART_PATHS = {
  titleStage: '/juegos/januca/title_chanukah_stage_1796521540412.webp',
  feltFloor: '/juegos/januca/felt_floor_tile_1796521541405.webp',
  amphoraWall: '/juegos/januca/amphora_wall_tile_1796521542868.webp',
  sanctuaryCarpet: '/juegos/januca/sanctuary_carpet_art_1796521541317.webp',
} as const;

export interface ArtTextureBank {
  titleStage: HTMLImageElement | null;
  feltFloor: HTMLImageElement | null;
  amphoraWall: HTMLImageElement | null;
  sanctuaryCarpet: HTMLImageElement | null;
}

function loadArtImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function loadGeneratedArtTextures(): Promise<ArtTextureBank> {
  const [titleStage, feltFloor, amphoraWall, sanctuaryCarpet] = await Promise.all([
    loadArtImage(GENERATED_ART_PATHS.titleStage),
    loadArtImage(GENERATED_ART_PATHS.feltFloor),
    loadArtImage(GENERATED_ART_PATHS.amphoraWall),
    loadArtImage(GENERATED_ART_PATHS.sanctuaryCarpet),
  ]);
  return { titleStage, feltFloor, amphoraWall, sanctuaryCarpet };
}

/**
 * Builds a high-resolution tileable felt floor pattern using the generated macro
 * wool-felt image tinted cleanly to match the selected arena palette.
 */
export function createFeltPatternCanvas(
  palette: ArenaThemePalette,
  feltImg?: HTMLImageElement | null
): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  if (feltImg && feltImg.naturalWidth > 0) {
    ctx.drawImage(feltImg, 0, 0, size, size);
    // Subtle palette tint harmonizer so all 3 themes retain crisp real wool fibers
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = palette.id === 'attic' ? 0.25 : 0.72;
    ctx.fillStyle = palette.feltBase;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    // Gentle darkening veil so coins, Torah scrolls & puppets pop with maximum readability
    ctx.fillStyle = 'rgba(7, 13, 24, 0.32)';
    ctx.fillRect(0, 0, size, size);
  } else {
    ctx.fillStyle = palette.feltBase;
    ctx.fillRect(0, 0, size, size);
  }

  return c;
}

/**
 * Builds a crisp tileable Greek terracotta amphora pottery pattern from our generated
 * Attic red-figure ceramic texture tinted cleanly for each theme.
 */
function createAmphoraPatternCanvas(
  palette: ArenaThemePalette,
  amphoraImg?: HTMLImageElement | null
): HTMLCanvasElement {
  const size = 192;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  if (amphoraImg && amphoraImg.naturalWidth > 0) {
    ctx.drawImage(amphoraImg, 0, 0, size, size);
    if (palette.id !== 'attic') {
      ctx.save();
      ctx.globalCompositeOperation = 'color';
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = palette.wallTerracotta;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = palette.wallTerracotta;
    ctx.fillRect(0, 0, size, size);
  }

  return c;
}

/**
 * Pre-bakes the complete full-screen stitched wool felt floor + sculpted Greek
 * terracotta amphora pottery walls + embroidered sanctuary carpet medallion.
 */
export function bakeMazeCanvas(
  tiles: TileKind[][],
  tileSize: number,
  themeId: ArenaThemeId,
  art?: ArtTextureBank | null
): HTMLCanvasElement {
  const palette = ARENA_THEMES[themeId];
  const rows = tiles.length;
  const cols = tiles[0].length;
  const width = cols * tileSize;
  const height = rows * tileSize;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Real macro stitched wool-felt floor surface
  const feltTile = createFeltPatternCanvas(palette, art?.feltFloor);
  const feltPattern = ctx.createPattern(feltTile, 'repeat');
  ctx.fillStyle = feltPattern ?? palette.feltBase;
  ctx.fillRect(0, 0, width, height);

  // 2. Delicate gold embroidery guide stitches along walkable corridor centerlines
  ctx.save();
  ctx.strokeStyle = palette.feltStitch;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 6]);
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (tiles[r][c] !== 'wall') {
        const cx = c * tileSize + tileSize * 0.5;
        const cy = r * tileSize + tileSize * 0.5;
        if (tiles[r][c + 1] !== 'wall') {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + tileSize, cy);
          ctx.stroke();
        }
        if (tiles[r + 1][c] !== 'wall') {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx, cy + tileSize);
          ctx.stroke();
        }
      }
    }
  }
  ctx.restore();

  // 3. Central Sanctuary Carpet Medallion inside the Amphora Courtyard
  const centerX = (HOUSE_CENTER_POS.col + 0.5) * tileSize;
  const centerY = (HOUSE_CENTER_POS.row + 0.5) * tileSize;

  if (art?.sanctuaryCarpet && art.sanctuaryCarpet.naturalWidth > 0) {
    const carpetW = tileSize * 5.0;
    const carpetH = tileSize * 1.45;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(centerX - carpetW / 2, centerY - carpetH / 2, carpetW, carpetH, 8);
    ctx.clip();
    ctx.globalAlpha = 0.55;
    const sw = art.sanctuaryCarpet.naturalWidth * 0.5;
    const sh = art.sanctuaryCarpet.naturalHeight * 0.45;
    ctx.drawImage(
      art.sanctuaryCarpet,
      art.sanctuaryCarpet.naturalWidth * 0.25,
      art.sanctuaryCarpet.naturalHeight * 0.28,
      sw,
      sh,
      centerX - carpetW / 2,
      centerY - carpetH / 2,
      carpetW,
      carpetH
    );
    ctx.restore();
  }

  const glow = ctx.createRadialGradient(
    centerX,
    centerY,
    tileSize * 0.3,
    centerX,
    centerY,
    tileSize * 4.5
  );
  glow.addColorStop(0, palette.sanctuaryGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 4. Sculpted Attic Greek Amphora Pottery Walls (using real generated amphora texture!)
  const amphoraTile = createAmphoraPatternCanvas(palette, art?.amphoraWall);
  const amphoraPattern = ctx.createPattern(amphoraTile, 'repeat');

  const isWall = (c: number, r: number) =>
    r >= 0 && r < rows && c >= 0 && c < cols && tiles[r][c] === 'wall';

  // Deep realistic drop shadow cast by 3D pottery walls onto the wool felt
  ctx.save();
  ctx.fillStyle = 'rgba(3, 7, 15, 0.58)';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (tiles[r][c] !== 'wall') continue;
      ctx.fillRect(c * tileSize + 4, r * tileSize + 5, tileSize, tileSize);
    }
  }
  ctx.restore();

  // Connected rounded pottery wall blocks with rich Greek meander clay surface & gold stitching
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (tiles[r][c] !== 'wall') continue;

      const x = c * tileSize;
      const y = r * tileSize;
      const up = isWall(c, r - 1);
      const down = isWall(c, r + 1);
      const left = isWall(c - 1, r);
      const right = isWall(c + 1, r);

      const inset = 2;
      const rx = left ? x : x + inset;
      const ry = up ? y : y + inset;
      const rw = tileSize - (left ? 0 : inset) - (right ? 0 : inset);
      const rh = tileSize - (up ? 0 : inset) - (down ? 0 : inset);
      const rad = Math.max(5, tileSize * 0.24);

      const tl = !up && !left ? rad : 0;
      const tr = !up && !right ? rad : 0;
      const br = !down && !right ? rad : 0;
      const bl = !down && !left ? rad : 0;

      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, [tl, tr, br, bl]);
      ctx.fillStyle = amphoraPattern ?? palette.wallTerracotta;
      ctx.fill();

      // Tactile 3D ceramic bevels & warm kiln highlight
      ctx.save();
      ctx.clip();
      if (!up) {
        ctx.fillStyle = palette.wallHighlight;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(rx, ry, rw, 4);
      }
      if (!left) {
        ctx.fillStyle = palette.wallHighlight;
        ctx.globalAlpha = 0.4;
        ctx.fillRect(rx, ry, 3, rh);
      }
      if (!down) {
        ctx.fillStyle = palette.wallShadow;
        ctx.globalAlpha = 0.78;
        ctx.fillRect(rx, ry + rh - 5, rw, 5);
      }
      if (!right) {
        ctx.fillStyle = palette.wallShadow;
        ctx.globalAlpha = 0.62;
        ctx.fillRect(rx + rw - 4, ry, 4, rh);
      }
      ctx.restore();

      // Crisp hand-sewn golden border outline framing every exposed wall edge
      ctx.save();
      ctx.strokeStyle = palette.meanderBg;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.6;
      if (!up) {
        ctx.beginPath();
        ctx.moveTo(rx + tl * 0.5, ry + 1);
        ctx.lineTo(rx + rw - tr * 0.5, ry + 1);
        ctx.stroke();
      }
      if (!down) {
        ctx.beginPath();
        ctx.moveTo(rx + bl * 0.5, ry + rh - 1);
        ctx.lineTo(rx + rw - br * 0.5, ry + rh - 1);
        ctx.stroke();
      }
      if (!left) {
        ctx.beginPath();
        ctx.moveTo(rx + 1, ry + tl * 0.5);
        ctx.lineTo(rx + 1, ry + rh - bl * 0.5);
        ctx.stroke();
      }
      if (!right) {
        ctx.beginPath();
        ctx.moveTo(rx + rw - 1, ry + tr * 0.5);
        ctx.lineTo(rx + rw - 1, ry + rh - br * 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 5. Golden Sanctuary Portal Gate & Warp Tunnel Chevrons
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = tiles[r][c];
      const x = c * tileSize;
      const y = r * tileSize;

      if (tile === 'gate') {
        ctx.fillStyle = palette.gateGold;
        ctx.fillRect(x, y + tileSize * 0.36, tileSize, tileSize * 0.28);
        ctx.strokeStyle = '#5c310e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y + tileSize * 0.36, tileSize, tileSize * 0.28);
      } else if (tile === 'tunnel') {
        ctx.save();
        ctx.fillStyle = palette.accentGold;
        ctx.globalAlpha = 0.42;
        const dir = c < cols / 2 ? -1 : 1;
        const cx = x + tileSize * 0.5;
        const cy = y + tileSize * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx + dir * 7, cy);
        ctx.lineTo(cx - dir * 5, cy - 6);
        ctx.lineTo(cx - dir * 5, cy + 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  return canvas;
}
