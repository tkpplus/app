import { ARENA_THEMES, HOUSE_CENTER_POS } from './maze';
import {
  bakeMazeCanvas,
  createFeltPatternCanvas,
  type ArtTextureBank,
} from './feltTextures';
import type { SpriteBank, SpriteFrame } from './sprites';
import type { ArenaThemeId, GameEvent, SimulationState } from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'spark' | 'ring' | 'dust';
}

const PARTICLE_POOL_SIZE = 180;

export class FeltAmphoraRenderer {
  private bakedMaze: HTMLCanvasElement | null = null;
  private bakedTheme: ArenaThemeId | null = null;
  private bakedNight = -1;
  private bakedTileSize = -1;
  private bakedMazeHasArt = false;

  private bakedBgCanvas: HTMLCanvasElement | null = null;
  private bakedBgKey = '';

  private particles: Particle[] = [];
  private particleCursor = 0;
  private time = 0;

  constructor() {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        color: '#f5c75d',
        life: 0,
        maxLife: 1,
        kind: 'spark',
      });
    }
  }

  private drawImageCover(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    w: number,
    h: number,
    alignX = 0.55,
    alignY = 0.5
  ): void {
    const iw = img.naturalWidth || 1;
    const ih = img.naturalHeight || 1;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) * alignX;
    const dy = (h - dh) * alignY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  private ensureBakedBackdrop(
    width: number,
    height: number,
    themeId: ArenaThemeId,
    isTitle: boolean,
    art: ArtTextureBank | null
  ): HTMLCanvasElement {
    const hasArt = Boolean(
      isTitle ? art?.titleStage?.naturalWidth : art?.feltFloor?.naturalWidth
    );
    const key = `${width}x${height}|${themeId}|${isTitle ? 't' : 'g'}|${hasArt ? '1' : '0'}`;
    if (this.bakedBgCanvas && this.bakedBgKey === key) {
      return this.bakedBgCanvas;
    }

    const palette = ARENA_THEMES[themeId];
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(width));
    c.height = Math.max(1, Math.round(height));
    const bctx = c.getContext('2d')!;

    if (isTitle) {
      if (art?.titleStage && art.titleStage.naturalWidth > 0) {
        // Draw bespoke generated stitched wool-felt puppet theater stage with Chanukiah & Greek Amphora
        this.drawImageCover(bctx, art.titleStage, c.width, c.height, 0.58, 0.48);

        // Harmonize palette subtly when user toggles between the 3 felt/amphora themes
        if (themeId !== 'attic') {
          bctx.save();
          bctx.globalCompositeOperation = 'color';
          bctx.globalAlpha = 0.34;
          bctx.fillStyle = palette.feltBase;
          bctx.fillRect(0, 0, c.width, c.height);
          bctx.restore();
        }

        // Left-side editorial scrim for crisp legibility of Torah Kids Puppets logo & CTA
        const leftScrim = bctx.createLinearGradient(0, 0, c.width, 0);
        leftScrim.addColorStop(0, 'rgba(7, 13, 25, 0.78)');
        leftScrim.addColorStop(0.46, 'rgba(9, 16, 31, 0.56)');
        leftScrim.addColorStop(0.75, 'rgba(9, 16, 31, 0.22)');
        leftScrim.addColorStop(1, 'rgba(7, 13, 25, 0.38)');
        bctx.fillStyle = leftScrim;
        bctx.fillRect(0, 0, c.width, c.height);

        // Soft bottom stage-floor shading so the live puppet parade stands out cleanly
        const floorFade = bctx.createLinearGradient(0, c.height - 130, 0, c.height);
        floorFade.addColorStop(0, 'rgba(7, 12, 22, 0)');
        floorFade.addColorStop(1, 'rgba(7, 12, 22, 0.72)');
        bctx.fillStyle = floorFade;
        bctx.fillRect(0, c.height - 130, c.width, 130);
      } else {
        const feltTile = createFeltPatternCanvas(palette, art?.feltFloor);
        const pat = bctx.createPattern(feltTile, 'repeat');
        bctx.fillStyle = pat ?? palette.feltBase;
        bctx.fillRect(0, 0, c.width, c.height);
      }

      // Slim, refined top & bottom Greek amphora meander trim bands
      const bandH = 18;
      const drawBand = (by: number) => {
        bctx.fillStyle = palette.wallTerracotta;
        bctx.fillRect(0, by, c.width, bandH);
        bctx.fillStyle = palette.wallHighlight;
        bctx.fillRect(0, by, c.width, 1.5);
        bctx.fillStyle = palette.wallShadow;
        bctx.fillRect(0, by + bandH - 2, c.width, 2);

        bctx.save();
        bctx.strokeStyle = palette.meanderStroke;
        bctx.lineWidth = 1.6;
        bctx.globalAlpha = 0.65;
        const step = 22;
        for (let x = 0; x < c.width + step; x += step) {
          const oy = by + 3.5;
          bctx.beginPath();
          bctx.moveTo(x, oy + 10.5);
          bctx.lineTo(x, oy);
          bctx.lineTo(x + 15, oy);
          bctx.lineTo(x + 15, oy + 8.5);
          bctx.lineTo(x + 5.5, oy + 8.5);
          bctx.lineTo(x + 5.5, oy + 3.5);
          bctx.lineTo(x + 10.5, oy + 3.5);
          bctx.stroke();
        }
        bctx.restore();
      };
      drawBand(0);
      drawBand(c.height - bandH);
    } else {
      // Gameplay full-screen wool felt surface matching the maze board seamlessly
      const feltTile = createFeltPatternCanvas(palette, art?.feltFloor);
      const pat = bctx.createPattern(feltTile, 'repeat');
      bctx.fillStyle = pat ?? palette.feltBase;
      bctx.fillRect(0, 0, c.width, c.height);

      const vig = bctx.createRadialGradient(
        c.width * 0.5,
        c.height * 0.5,
        Math.min(c.width, c.height) * 0.34,
        c.width * 0.5,
        c.height * 0.5,
        Math.max(c.width, c.height) * 0.78
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(3, 7, 15, 0.45)');
      bctx.fillStyle = vig;
      bctx.fillRect(0, 0, c.width, c.height);
    }

    this.bakedBgCanvas = c;
    this.bakedBgKey = key;
    return c;
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    kind: 'spark' | 'ring' | 'dust' = 'spark'
  ): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.kind = kind;
  }

  public emitEvents(events: GameEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'collect_gelt': {
          const count = ev.gold ? 9 : 4;
          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const spd = 1.4 + Math.random() * 2.1;
            this.spawnParticle(
              ev.x,
              ev.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              ev.gold ? 3.8 : 2.5,
              ev.gold ? '#ffe478' : '#f2b84b',
              0.38 + Math.random() * 0.2,
              'spark'
            );
          }
          break;
        }
        case 'collect_torah_power': {
          this.spawnParticle(ev.x, ev.y, 0, 0, 0.35, '#ffe794', 0.55, 'ring');
          for (let i = 0; i < 24; i++) {
            const ang = (Math.PI * 2 * i) / 24;
            const spd = 2.0 + Math.random() * 3.2;
            this.spawnParticle(
              ev.x,
              ev.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              3.6 + Math.random() * 2,
              i % 2 === 0 ? '#ffe794' : '#7dd3fc',
              0.55 + Math.random() * 0.25,
              'spark'
            );
          }
          break;
        }
        case 'collect_bonus_torah': {
          this.spawnParticle(ev.x, ev.y, 0, 0, 0.4, '#8fd3ff', 0.6, 'ring');
          for (let i = 0; i < 18; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.8 + Math.random() * 2.8;
            this.spawnParticle(
              ev.x,
              ev.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              3.4,
              i % 2 === 0 ? '#60a5fa' : '#fde68a',
              0.55,
              'spark'
            );
          }
          break;
        }
        case 'banish_yevani': {
          this.spawnParticle(ev.x, ev.y, 0, 0, 0.38, '#7ee6ff', 0.45, 'ring');
          for (let i = 0; i < 22; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.2 + Math.random() * 3.4;
            this.spawnParticle(
              ev.x,
              ev.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              3.6,
              i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#7dd3fc' : '#f5c75d',
              0.52,
              'spark'
            );
          }
          break;
        }
        case 'player_hurt': {
          for (let i = 0; i < 24; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.6 + Math.random() * 3.0;
            this.spawnParticle(
              ev.x,
              ev.y,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              3.5,
              i % 2 === 0 ? '#e07a5f' : '#f4d38a',
              0.55,
              'dust'
            );
          }
          break;
        }
        default:
          break;
      }
    }
  }

  public updateVisuals(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= clamped;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.kind === 'ring') {
        p.size += clamped * 4.2;
      } else {
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 0.93;
        p.vy *= 0.93;
      }
    }
  }

  private drawSpriteCentered(
    ctx: CanvasRenderingContext2D,
    frame: SpriteFrame,
    cx: number,
    cy: number,
    targetH: number,
    flipX = false,
    scaleX = 1,
    scaleY = 1
  ): void {
    const aspect = frame.sw / Math.max(1, frame.sh);
    const drawH = targetH;
    const drawW = drawH * aspect;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale((flipX ? -1 : 1) * scaleX, scaleY);
    ctx.drawImage(
      frame.img,
      frame.sx,
      frame.sy,
      frame.sw,
      frame.sh,
      -drawW / 2,
      -drawH / 2,
      drawW,
      drawH
    );
    ctx.restore();
  }

  private drawCourtyardChanukiah(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    tileSize: number,
    litNights: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy + tileSize * 0.1);
    const scale = tileSize / 34;
    ctx.scale(scale, scale);

    ctx.strokeStyle = '#f2c763';
    ctx.fillStyle = '#f2c763';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-12, 13);
    ctx.lineTo(12, 13);
    ctx.moveTo(0, 13);
    ctx.lineTo(0, -10);
    ctx.stroke();

    const xs = [-18, -13.5, -9, -4.5, 4.5, 9, 13.5, 18];
    for (let i = 0; i < 4; i++) {
      const r = (i + 1) * 4.5;
      ctx.beginPath();
      ctx.arc(0, -4, r, 0, Math.PI, false);
      ctx.stroke();
    }

    const drawFlame = (fx: number, fy: number, phaseOffset: number, tall = false) => {
      const flicker = Math.sin(this.time * 11 + phaseOffset) * 1.1;
      const h = (tall ? 9 : 6.8) + flicker * 0.5;
      ctx.save();
      ctx.translate(fx, fy);

      ctx.fillStyle = 'rgba(255, 224, 120, 0.38)';
      ctx.beginPath();
      ctx.arc(0, -h * 0.4, tall ? 9.5 : 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff9e2c';
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.quadraticCurveTo(3.2, -h * 0.3, 0, 1);
      ctx.quadraticCurveTo(-3.2, -h * 0.3, 0, -h);
      ctx.fill();

      ctx.fillStyle = '#fff6bf';
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.32, 1.3, h * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawFlame(0, -12, 0, true);

    const candleOrder = [7, 6, 5, 4, 3, 2, 1, 0];
    for (let n = 0; n < Math.min(8, litNights); n++) {
      const bx = xs[candleOrder[n]];
      ctx.fillStyle = '#f8f0d8';
      ctx.fillRect(bx - 1.1, -9, 2.2, 5);
      drawFlame(bx, -9.5, n * 1.3 + 0.7);
    }

    ctx.restore();
  }

  /**
   * Renders the handcrafted felt-theater & Greek amphora title diorama backdrop
   */
  public renderTitleBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    themeId: ArenaThemeId,
    sprites: SpriteBank | null,
    art: ArtTextureBank | null
  ): void {
    const palette = ARENA_THEMES[themeId];
    const bg = this.ensureBakedBackdrop(width, height, themeId, true, art);
    ctx.drawImage(bg, 0, 0, width, height);

    const bandH = 18;

    // Gentle living candlelight flicker over the right-side Chanukiah diorama
    const candlePulse = 0.08 + 0.04 * Math.sin(this.time * 5.2);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(
      width * 0.78,
      height * 0.44,
      10,
      width * 0.78,
      height * 0.44,
      Math.min(width, height) * 0.42
    );
    glow.addColorStop(0, `rgba(255, 210, 110, ${candlePulse * 1.5})`);
    glow.addColorStop(1, 'rgba(255, 165, 50, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Floating warm golden Chanukah dust motes
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const mx = ((i * 197 + this.time * (12 + (i % 5) * 3)) % (width + 40)) - 20;
      const my =
        ((i * 131 - this.time * (8 + (i % 4) * 2) + height * 4) % (height - bandH * 2)) + bandH;
      const alpha = 0.16 + 0.2 * Math.sin(this.time * 2.2 + i);
      ctx.fillStyle = palette.accentGold;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (i % 3) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Scenic animated puppet chase parade along the bottom felt theater track
    if (sprites && sprites.loaded && sprites.heroWalk.length > 0) {
      const trackY = height - bandH - 38;
      const cycleW = width + 540;
      const heroX = ((this.time * 102) % cycleW) - 120;

      ctx.save();
      ctx.strokeStyle = palette.feltStitch;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, trackY + 26);
      ctx.lineTo(width, trackY + 26);
      ctx.stroke();
      ctx.restore();

      if (sprites.geltAmber) {
        for (let i = 0; i < 6; i++) {
          const gx = heroX + 68 + i * 54;
          if (gx > 0 && gx < width) {
            const bob = Math.sin(this.time * 4 + i) * 2.5;
            this.drawSpriteCentered(ctx, sprites.geltAmber, gx, trackY + 6 + bob, 26);
          }
        }
      }

      const heroIdx = Math.floor(this.time * 9) % sprites.heroWalk.length;
      ctx.save();
      ctx.fillStyle = 'rgba(4, 8, 16, 0.46)';
      ctx.beginPath();
      ctx.ellipse(heroX, trackY + 28, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      this.drawSpriteCentered(ctx, sprites.heroWalk[heroIdx], heroX, trackY - 2, 66);

      const paradeIds = ['antioco', 'nicanor', 'gorgias'] as const;
      paradeIds.forEach((id, idx) => {
        const frames = sprites.yevanimWalk[id];
        if (!frames || frames.length === 0) return;
        const yx = heroX - 96 - idx * 80;
        if (yx < -80 || yx > width + 80) return;
        const fIdx = Math.floor(this.time * 8 + idx) % frames.length;
        ctx.save();
        ctx.fillStyle = 'rgba(4, 8, 16, 0.44)';
        ctx.beginPath();
        ctx.ellipse(yx, trackY + 28, 20, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        this.drawSpriteCentered(ctx, frames[fIdx], yx, trackY - 4, 68);
      });
    }
  }

  /**
   * Renders the full-screen 27x15 felt & Greek amphora gameplay maze, sprites, particles & juice
   */
  public renderGameplay(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: SimulationState,
    themeId: ArenaThemeId,
    sprites: SpriteBank | null,
    art: ArtTextureBank | null
  ): void {
    // 1. Full-viewport cached wool felt surface
    const bg = this.ensureBakedBackdrop(width, height, themeId, false, art);
    ctx.drawImage(bg, 0, 0, width, height);

    // Maximize board size to fill the entire screen cleanly below the compact top HUD
    const isNarrow = width < 700;
    const topReserve = isNarrow ? 56 : 52;
    const bottomReserve = isNarrow ? 124 : 6;
    const sideReserve = isNarrow ? 4 : 6;

    const availW = Math.max(200, width - sideReserve * 2);
    const availH = Math.max(200, height - topReserve - bottomReserve);
    const tileSize = Math.max(
      12,
      Math.floor(Math.min(availW / state.cols, availH / state.rows))
    );
    const boardW = tileSize * state.cols;
    const boardH = tileSize * state.rows;
    const originX = Math.floor((width - boardW) / 2);
    const originY = Math.floor(topReserve + (availH - boardH) / 2);

    const hasArt = Boolean(art?.feltFloor?.naturalWidth || art?.amphoraWall?.naturalWidth);

    // Re-bake static maze tapestry when theme, night, tileSize, or art texture bank loads
    if (
      !this.bakedMaze ||
      this.bakedTheme !== themeId ||
      this.bakedNight !== state.night ||
      this.bakedTileSize !== tileSize ||
      this.bakedMazeHasArt !== hasArt
    ) {
      this.bakedMaze = bakeMazeCanvas(state.tiles, tileSize, themeId, art);
      this.bakedTheme = themeId;
      this.bakedNight = state.night;
      this.bakedTileSize = tileSize;
      this.bakedMazeHasArt = hasArt;
    }

    // Camera trauma shake
    const shakeMag = state.shakeTrauma * state.shakeTrauma * 9;
    const shakeX = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;
    const shakeY = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;

    ctx.save();
    ctx.translate(originX + shakeX, originY + shakeY);

    // Crisp dark theatrical frame shadow around the full-screen maze
    ctx.fillStyle = 'rgba(3, 6, 14, 0.52)';
    ctx.fillRect(-4, -3, boardW + 8, boardH + 8);

    // 2. Blit pre-baked wool-felt & Greek amphora maze
    ctx.drawImage(this.bakedMaze, 0, 0);

    // 3. Draw animated 9-branched Chanukiah in center courtyard (lights candles 1..night!)
    this.drawCourtyardChanukiah(
      ctx,
      (HOUSE_CENTER_POS.col + 0.5) * tileSize,
      (HOUSE_CENTER_POS.row + 0.5) * tileSize,
      tileSize,
      state.night
    );

    // 4. Draw Collectibles (Gelt Amber, Gelt Gold, Corner Torah Scrolls)
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 5.2);
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const tile = state.tiles[r][c];
        if (tile !== 'gelt_amber' && tile !== 'gelt_gold' && tile !== 'torah_power') continue;
        const cx = (c + 0.5) * tileSize;
        const cy = (r + 0.5) * tileSize;

        if (tile === 'gelt_amber') {
          if (sprites?.geltAmber) {
            this.drawSpriteCentered(ctx, sprites.geltAmber, cx, cy, tileSize * 0.56);
          } else {
            ctx.fillStyle = '#e8b343';
            ctx.beginPath();
            ctx.arc(cx, cy, tileSize * 0.19, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (tile === 'gelt_gold') {
          const glowR = tileSize * (0.44 + pulse * 0.08);
          ctx.fillStyle = 'rgba(255, 224, 102, 0.25)';
          ctx.beginPath();
          ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
          ctx.fill();

          if (sprites?.geltGold) {
            this.drawSpriteCentered(
              ctx,
              sprites.geltGold,
              cx,
              cy + Math.sin(this.time * 4 + c) * 1.4,
              tileSize * 0.74
            );
          } else {
            ctx.fillStyle = '#ffda55';
            ctx.beginPath();
            ctx.arc(cx, cy, tileSize * 0.26, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (tile === 'torah_power') {
          const haloR = tileSize * (0.74 + pulse * 0.16);
          const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, haloR);
          halo.addColorStop(0, 'rgba(255, 238, 160, 0.7)');
          halo.addColorStop(0.55, 'rgba(135, 206, 250, 0.26)');
          halo.addColorStop(1, 'rgba(135, 206, 250, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
          ctx.fill();

          const bob = Math.sin(this.time * 4.5 + r) * 2.4;
          if (sprites?.torahPower) {
            this.drawSpriteCentered(ctx, sprites.torahPower, cx, cy + bob, tileSize * 1.08);
          } else {
            ctx.fillStyle = '#fff3c4';
            ctx.fillRect(
              cx - tileSize * 0.24,
              cy - tileSize * 0.32,
              tileSize * 0.48,
              tileSize * 0.64
            );
          }
        }
      }
    }

    // 5. Bonus Royal Blue Sefer Torah in sanctuary corridor
    if (state.bonusTorah.active) {
      const bx = state.bonusTorah.x * tileSize;
      const by = state.bonusTorah.y * tileSize;
      const bob = Math.sin(this.time * 5) * 2.8;
      const halo = ctx.createRadialGradient(bx, by, 2, bx, by, tileSize * 0.95);
      halo.addColorStop(0, 'rgba(110, 195, 255, 0.72)');
      halo.addColorStop(1, 'rgba(110, 195, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, tileSize * 0.95, 0, Math.PI * 2);
      ctx.fill();

      if (sprites?.torahRoyal) {
        this.drawSpriteCentered(ctx, sprites.torahRoyal, bx, by + bob, tileSize * 1.18);
      }
    }

    // 6. Draw Yevanim Enemies
    const frightenedBlink =
      state.frightenedTimer > 0 &&
      state.frightenedTimer < 2.1 &&
      Math.floor(this.time * 10) % 2 === 0;

    for (const yev of state.yevanim) {
      const yx = yev.x * tileSize;
      const yy = yev.y * tileSize;
      const frames = sprites?.yevanimWalk[yev.id] ?? [];

      ctx.save();
      ctx.fillStyle = 'rgba(4, 8, 16, 0.48)';
      ctx.beginPath();
      ctx.ellipse(yx, yy + tileSize * 0.38, tileSize * 0.36, tileSize * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();

      if (yev.mode === 'frightened') {
        const stunHalo = ctx.createRadialGradient(yx, yy, 2, yx, yy, tileSize * 0.72);
        stunHalo.addColorStop(
          0,
          frightenedBlink ? 'rgba(255, 250, 220, 0.78)' : 'rgba(96, 185, 255, 0.68)'
        );
        stunHalo.addColorStop(1, 'rgba(56, 130, 246, 0)');
        ctx.fillStyle = stunHalo;
        ctx.beginPath();
        ctx.arc(yx, yy, tileSize * 0.72, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = frightenedBlink ? '#ffffff' : '#7dd3fc';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(
          yx,
          yy + tileSize * 0.38,
          tileSize * 0.42,
          tileSize * 0.16,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      } else if (yev.mode !== 'retreating') {
        ctx.strokeStyle = yev.accentColor;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(
          yx,
          yy + tileSize * 0.38,
          tileSize * 0.38,
          tileSize * 0.14,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      if (yev.telegraphTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#ffe588';
        ctx.globalAlpha = Math.min(1, yev.telegraphTimer * 2);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(
          yx,
          yy,
          tileSize * (0.55 + (0.45 - yev.telegraphTimer) * 0.6),
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      if (frames.length > 0) {
        const frameIdx = Math.floor(yev.walkDist * 4.2) % frames.length;
        const bob = Math.abs(Math.sin(yev.walkDist * 4.2)) * -2.4;
        const jitterX = yev.mode === 'frightened' ? Math.sin(this.time * 34 + yx) * 1.6 : 0;

        ctx.save();
        if (yev.mode === 'retreating') {
          ctx.globalAlpha = 0.38;
        } else if (yev.mode === 'frightened') {
          ctx.globalAlpha = frightenedBlink ? 0.95 : 0.88;
          ctx.filter = frightenedBlink
            ? 'brightness(1.45) saturate(0.4)'
            : 'hue-rotate(175deg) brightness(1.12) saturate(1.15)';
        }

        this.drawSpriteCentered(
          ctx,
          frames[frameIdx],
          yx + jitterX,
          yy - tileSize * 0.1 + bob,
          tileSize * 1.18,
          yev.facingX < 0
        );
        ctx.restore();
      } else {
        ctx.fillStyle = yev.mode === 'frightened' ? '#60a5fa' : yev.accentColor;
        ctx.beginPath();
        ctx.arc(yx, yy, tileSize * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. Draw Hero Puppet (Torah Kids Puppets boy!)
    const p = state.player;
    const px = p.x * tileSize;
    const py = p.y * tileSize;

    if (state.frightenedTimer > 0 && p.alive) {
      const auraR = tileSize * (0.82 + pulse * 0.14);
      const aura = ctx.createRadialGradient(px, py, 2, px, py, auraR);
      aura.addColorStop(0, 'rgba(255, 236, 148, 0.58)');
      aura.addColorStop(1, 'rgba(255, 210, 80, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.fillStyle = 'rgba(4, 8, 16, 0.52)';
    ctx.beginPath();
    ctx.ellipse(px, py + tileSize * 0.38, tileSize * 0.38, tileSize * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!p.alive && sprites && sprites.heroHurt.length > 0) {
      const progress = Math.max(0, Math.min(0.999, 1 - p.hurtTimer / 1.35));
      const hurtIdx = Math.floor(progress * sprites.heroHurt.length);
      this.drawSpriteCentered(
        ctx,
        sprites.heroHurt[hurtIdx],
        px,
        py - tileSize * 0.06,
        tileSize * 1.24,
        p.facingX < 0
      );
    } else if (sprites && sprites.heroWalk.length > 0) {
      const blinkHide = p.invulnTimer > 0 && Math.floor(this.time * 16) % 2 === 0;
      if (!blinkHide) {
        const walkIdx = Math.floor(p.walkDist * 4.8) % sprites.heroWalk.length;
        const bob = Math.abs(Math.sin(p.walkDist * 4.8)) * -2.6;
        this.drawSpriteCentered(
          ctx,
          sprites.heroWalk[walkIdx],
          px,
          py - tileSize * 0.08 + bob,
          tileSize * 1.18,
          p.facingX < 0,
          p.squashX,
          p.squashY
        );
      }
    } else {
      ctx.fillStyle = '#f5c75d';
      ctx.beginPath();
      ctx.arc(px, py, tileSize * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Pooled Particles
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const pt = this.particles[i];
      if (!pt.active) continue;
      const tRatio = Math.max(0, pt.life / pt.maxLife);
      const sx = pt.x * tileSize;
      const sy = pt.y * tileSize;

      ctx.save();
      ctx.globalAlpha = tRatio;
      if (pt.kind === 'ring') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.6 * tRatio;
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * tileSize, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * (0.45 + tRatio * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 9. Floating Score Popups
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.max(13, Math.round(tileSize * 0.42))}px "JetBrains Mono", monospace`;
    for (const ft of state.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.5);
      const fx = ft.x * tileSize;
      const fy = ft.y * tileSize;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(10, 15, 26, 0.9)';
      ctx.strokeText(ft.text, fx, fy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, fx, fy);
    }
    ctx.restore();

    // 10. Ready Banner positioned cleanly in the open row-9 corridor below the courtyard
    if (state.readyTimer > 0 && state.phase === 'playing') {
      ctx.save();
      const rx = (HOUSE_CENTER_POS.col + 0.5) * tileSize;
      const ry = 9.5 * tileSize;
      ctx.font = `800 ${Math.max(15, Math.round(tileSize * 0.48))}px "Fraunces", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = 'rgba(11, 18, 32, 0.94)';
      const label = `¡NOCHE ${state.night} — LISTO!`;
      ctx.strokeText(label, rx, ry);
      ctx.fillStyle = '#ffe588';
      ctx.fillText(label, rx, ry);
      ctx.restore();
    }

    // Hit / Power-up emissive flash overlay
    if (state.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 240, 190, ${state.flashAlpha})`;
      ctx.fillRect(0, 0, boardW, boardH);
    }

    ctx.restore();
  }
}
