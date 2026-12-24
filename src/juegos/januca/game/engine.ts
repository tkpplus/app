import {
  BONUS_TORAH_POS,
  DIFFICULTY_CONFIGS,
  HOUSE_CENTER_POS,
  HOUSE_EXIT_TARGET,
  HOUSE_GATE_POS,
  PLAYER_SPAWN,
  buildMazeForNight,
  isWalkableForPlayer,
  isWalkableForYevani,
} from './maze';
import type {
  DifficultyId,
  Direction,
  GridPos,
  HudSnapshot,
  SimulationState,
  TileKind,
  YevaniState,
} from './types';

export const DIR_VECTORS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
  none: { dx: 0, dy: 0 },
};

const OPPOSITE_DIR: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  none: 'none',
};

const CARDINAL_DIRS: Direction[] = ['up', 'left', 'down', 'right'];

export function createYevanimRoster(night: number, difficulty: DifficultyId): YevaniState[] {
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  const nightSpeedBonus = Math.min(1.2, (night - 1) * 0.16);
  const baseSpeed = cfg.yevaniSpeed + nightSpeedBonus;

  const roster: YevaniState[] = [
    {
      id: 'antioco',
      name: 'General Antíoco',
      role: 'Cazador directo (BFS)',
      x: HOUSE_EXIT_TARGET.col + 0.5,
      y: HOUSE_EXIT_TARGET.row + 0.5,
      dir: 'left',
      facingX: -1,
      mode: 'chase',
      homeCol: HOUSE_CENTER_POS.col,
      homeRow: HOUSE_CENTER_POS.row,
      scatterTarget: { col: 25, row: 1 },
      releaseDelay: 0,
      walkDist: 0,
      speed: baseSpeed * 1.04,
      accentColor: '#e06d38',
      telegraphTimer: 0,
    },
    {
      id: 'nicanor',
      name: 'Comandante Nicanor',
      role: 'Emboscador táctico',
      x: HOUSE_CENTER_POS.col - 1 + 0.5,
      y: HOUSE_CENTER_POS.row + 0.5,
      dir: 'right',
      facingX: 1,
      mode: 'in_house',
      homeCol: HOUSE_CENTER_POS.col - 1,
      homeRow: HOUSE_CENTER_POS.row,
      scatterTarget: { col: 1, row: 1 },
      releaseDelay: Math.max(0.8, 1.8 - night * 0.12),
      walkDist: 0,
      speed: baseSpeed * 1.01,
      accentColor: '#4f74b3',
      telegraphTimer: 0,
    },
    {
      id: 'gorgias',
      name: 'Centurión Gorgias',
      role: 'Flanqueador en pinza',
      x: HOUSE_CENTER_POS.col + 1 + 0.5,
      y: HOUSE_CENTER_POS.row + 0.5,
      dir: 'left',
      facingX: -1,
      mode: 'in_house',
      homeCol: HOUSE_CENTER_POS.col + 1,
      homeRow: HOUSE_CENTER_POS.row,
      scatterTarget: { col: 25, row: 13 },
      releaseDelay: Math.max(1.8, 3.4 - night * 0.2),
      walkDist: 0,
      speed: baseSpeed * 0.98,
      accentColor: '#479960',
      telegraphTimer: 0,
    },
    {
      id: 'marmol',
      name: 'Hoplita de Mármol',
      role: 'Centinela patrullero',
      x: HOUSE_CENTER_POS.col + 2 + 0.5,
      y: HOUSE_CENTER_POS.row + 0.5,
      dir: 'left',
      facingX: -1,
      mode: 'in_house',
      homeCol: HOUSE_CENTER_POS.col + 2,
      homeRow: HOUSE_CENTER_POS.row,
      scatterTarget: { col: 1, row: 13 },
      releaseDelay: Math.max(2.8, 5.0 - night * 0.25),
      walkDist: 0,
      speed: baseSpeed * 0.95,
      accentColor: '#ded9c8',
      telegraphTimer: 0,
    },
  ];

  // 5th elite Yevani on Night 2+ or Macabeo difficulty
  if (night >= 2 || cfg.extraEnemyOnNight1) {
    const isAlchemist = night % 2 === 1 && night >= 3;
    roster.push({
      id: isAlchemist ? 'alquimista' : 'peltasta',
      name: isAlchemist ? 'Alquimista del Fuego' : 'Peltasta Veloz',
      role: isAlchemist ? 'Guardián de ánforas' : 'Interceptador de Torá',
      x: HOUSE_CENTER_POS.col - 2 + 0.5,
      y: HOUSE_CENTER_POS.row + 0.5,
      dir: 'right',
      facingX: 1,
      mode: 'in_house',
      homeCol: HOUSE_CENTER_POS.col - 2,
      homeRow: HOUSE_CENTER_POS.row,
      scatterTarget: { col: 13, row: 1 },
      releaseDelay: Math.max(3.8, 6.4 - night * 0.3),
      walkDist: 0,
      speed: baseSpeed * 1.06,
      accentColor: isAlchemist ? '#3ec97c' : '#d17341',
      telegraphTimer: 0,
    });
  }

  return roster;
}

export function createInitialState(
  difficulty: DifficultyId = 'clasico',
  bestScore = 0,
  night = 1
): SimulationState {
  const cfg = DIFFICULTY_CONFIGS[difficulty];
  const parsed = buildMazeForNight(night);

  return {
    phase: 'title',
    night,
    maxNights: 8,
    difficulty,
    cols: parsed.cols,
    rows: parsed.rows,
    tiles: parsed.tiles,
    totalCollectibles: parsed.totalCollectibles,
    remainingCollectibles: parsed.totalCollectibles,
    coinsCollectedInStage: 0,
    bonusSpawnsTriggered: 0,
    score: 0,
    bestScore,
    lives: cfg.lives,
    maxLives: cfg.lives,
    yevanimBanished: 0,
    torahScrollsCollected: 0,
    geltCollected: 0,
    elapsedSeconds: 0,
    phaseTimer: 0,
    frightenedTimer: 0,
    frightenedMax: cfg.frightenedDuration,
    banishCombo: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    flashAlpha: 0,
    readyTimer: 0.6,
    player: {
      x: PLAYER_SPAWN.col + 0.5,
      y: PLAYER_SPAWN.row + 0.5,
      dir: 'right',
      bufferedDir: 'right',
      facingX: 1,
      walkDist: 0,
      speed: cfg.playerSpeed,
      alive: true,
      hurtTimer: 0,
      invulnTimer: 1.4,
      squashX: 1,
      squashY: 1,
    },
    yevanim: createYevanimRoster(night, difficulty),
    bonusTorah: {
      active: false,
      x: BONUS_TORAH_POS.col + 0.5,
      y: BONUS_TORAH_POS.row + 0.5,
      timer: 0,
      points: 300,
    },
    floatingTexts: [],
    events: [],
  };
}

export function startNewNight(state: SimulationState, nextNight: number): SimulationState {
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  const parsed = buildMazeForNight(nextNight);
  const nextFrightened = Math.max(3.8, cfg.frightenedDuration - (nextNight - 1) * 0.4);

  return {
    ...state,
    phase: 'playing',
    night: nextNight,
    cols: parsed.cols,
    rows: parsed.rows,
    tiles: parsed.tiles,
    totalCollectibles: parsed.totalCollectibles,
    remainingCollectibles: parsed.totalCollectibles,
    coinsCollectedInStage: 0,
    bonusSpawnsTriggered: 0,
    phaseTimer: 0,
    frightenedTimer: 0,
    frightenedMax: nextFrightened,
    banishCombo: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    flashAlpha: 0,
    readyTimer: 0.75,
    player: {
      x: PLAYER_SPAWN.col + 0.5,
      y: PLAYER_SPAWN.row + 0.5,
      dir: 'right',
      bufferedDir: 'right',
      facingX: 1,
      walkDist: 0,
      speed: cfg.playerSpeed + Math.min(0.65, (nextNight - 1) * 0.09),
      alive: true,
      hurtTimer: 0,
      invulnTimer: 1.5,
      squashX: 1,
      squashY: 1,
    },
    yevanim: createYevanimRoster(nextNight, state.difficulty),
    bonusTorah: {
      active: false,
      x: BONUS_TORAH_POS.col + 0.5,
      y: BONUS_TORAH_POS.row + 0.5,
      timer: 0,
      points: 300 + (nextNight - 1) * 100,
    },
    floatingTexts: [],
    events: [],
  };
}

export function setBufferedDirection(state: SimulationState, dir: Direction): void {
  if (dir === 'none') return;
  state.player.bufferedDir = dir;
}

function getWaveMode(phaseTimer: number): 'scatter' | 'chase' {
  // Active hunting bias with brief strategic scatter breathers
  if (phaseTimer < 3.5) return 'chase';
  if (phaseTimer < 8) return 'scatter';
  if (phaseTimer < 28) return 'chase';
  if (phaseTimer < 33) return 'scatter';
  if (phaseTimer < 55) return 'chase';
  if (phaseTimer < 59) return 'scatter';
  return 'chase';
}

/**
 * Finds the nearest walkable tile to a desired tactical coordinate so BFS always has a valid goal.
 */
function snapToNearestWalkable(
  tiles: TileKind[][],
  targetCol: number,
  targetRow: number,
  canUseGate: boolean
): GridPos {
  const rows = tiles.length;
  const cols = tiles[0].length;
  const c0 = Math.max(0, Math.min(cols - 1, Math.round(targetCol)));
  const r0 = Math.max(0, Math.min(rows - 1, Math.round(targetRow)));
  if (isWalkableForYevani(tiles, c0, r0, canUseGate)) {
    return { col: c0, row: r0 };
  }

  for (let rad = 1; rad <= 6; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = ((c0 + dc) % cols + cols) % cols;
        const nr = r0 + dr;
        if (nr >= 0 && nr < rows && isWalkableForYevani(tiles, nc, nr, canUseGate)) {
          return { col: nc, row: nr };
        }
      }
    }
  }
  return { col: HOUSE_EXIT_TARGET.col, row: HOUSE_EXIT_TARGET.row };
}

/**
 * Exact BFS distance field from a goal tile across the walkable maze graph (including warp tunnels!).
 * Fast on 27x15 (~210 open tiles -> <0.04ms) and eliminates dead-end / wall-oscillation bugs.
 */
function computeBfsDistances(
  tiles: TileKind[][],
  goalCol: number,
  goalRow: number,
  canUseGate: boolean
): Int16Array {
  const rows = tiles.length;
  const cols = tiles[0].length;
  const dist = new Int16Array(rows * cols);
  dist.fill(-1);

  const g = snapToNearestWalkable(tiles, goalCol, goalRow, canUseGate);
  const startIdx = g.row * cols + g.col;
  dist[startIdx] = 0;

  const queue = new Int16Array(rows * cols);
  let head = 0;
  let tail = 0;
  queue[tail++] = startIdx;

  while (head < tail) {
    const idx = queue[head++];
    const r = Math.floor(idx / cols);
    const c = idx - r * cols;
    const nextD = dist[idx] + 1;

    for (const d of CARDINAL_DIRS) {
      const vec = DIR_VECTORS[d];
      const nr = r + vec.dy;
      if (nr < 0 || nr >= rows) continue;
      const nc = ((c + vec.dx) % cols + cols) % cols;
      const nIdx = nr * cols + nc;
      if (dist[nIdx] !== -1) continue;
      if (!isWalkableForYevani(tiles, nc, nr, canUseGate)) continue;
      dist[nIdx] = nextD;
      queue[tail++] = nIdx;
    }
  }

  return dist;
}

/**
 * Distinct smart tactical target calculation per Yevani archetype
 */
export function computeYevaniTarget(
  yevani: YevaniState,
  state: SimulationState
): GridPos {
  if (yevani.mode === 'retreating') {
    return { col: HOUSE_CENTER_POS.col, row: HOUSE_CENTER_POS.row };
  }
  if (yevani.mode === 'exiting') {
    return { col: HOUSE_EXIT_TARGET.col, row: HOUSE_EXIT_TARGET.row };
  }
  if (yevani.mode === 'scatter') {
    return yevani.scatterTarget;
  }

  const pCol = ((Math.floor(state.player.x) % state.cols) + state.cols) % state.cols;
  const pRow = Math.floor(state.player.y);
  const pVec = DIR_VECTORS[state.player.dir];

  switch (yevani.id) {
    case 'antioco':
      // Relentless BFS direct chaser
      return { col: pCol, row: pRow };

    case 'nicanor':
      // Smart Ambusher: targets 4 tiles ahead of the player to cut off intersections
      return snapToNearestWalkable(
        state.tiles,
        pCol + pVec.dx * 4,
        pRow + pVec.dy * 4,
        false
      );

    case 'gorgias': {
      // Smart Flanker: pincer vector from Antíoco through 2 tiles ahead of player
      const chaser = state.yevanim.find((e) => e.id === 'antioco') ?? yevani;
      const pivotCol = pCol + pVec.dx * 2;
      const pivotRow = pRow + pVec.dy * 2;
      const flankCol = pivotCol + (pivotCol - Math.floor(chaser.x));
      const flankRow = pivotRow + (pivotRow - Math.floor(chaser.y));
      return snapToNearestWalkable(state.tiles, flankCol, flankRow, false);
    }

    case 'marmol': {
      // Tactical Sentinel: hunts player via BFS when > 6.5 tiles away, peels off to guard corner when close
      const distSq = (yevani.x - state.player.x) ** 2 + (yevani.y - state.player.y) ** 2;
      if (distSq > 42) {
        return { col: pCol, row: pRow };
      }
      return yevani.scatterTarget;
    }

    case 'peltasta':
    case 'alquimista': {
      // Elite Interceptor: guards nearest remaining Power Torah scroll or cuts behind player
      let nearestTorah: GridPos | null = null;
      let minDist = Infinity;
      for (let r = 0; r < state.rows; r++) {
        for (let c = 0; c < state.cols; c++) {
          if (state.tiles[r][c] === 'torah_power') {
            const d = (c - pCol) ** 2 + (r - pRow) ** 2;
            if (d < minDist) {
              minDist = d;
              nearestTorah = { col: c, row: r };
            }
          }
        }
      }
      if (nearestTorah && minDist < 64) {
        return nearestTorah;
      }
      return snapToNearestWalkable(
        state.tiles,
        pCol - pVec.dx * 3,
        pRow - pVec.dy * 3,
        false
      );
    }
  }
}

export function chooseNextDirection(
  yevani: YevaniState,
  state: SimulationState,
  canUseGate: boolean
): Direction {
  const col = ((Math.floor(yevani.x) % state.cols) + state.cols) % state.cols;
  const row = Math.floor(yevani.y);
  const opp = OPPOSITE_DIR[yevani.dir];

  const validDirs: Direction[] = [];
  for (const d of CARDINAL_DIRS) {
    if (d === opp) continue;
    const vec = DIR_VECTORS[d];
    if (isWalkableForYevani(state.tiles, col + vec.dx, row + vec.dy, canUseGate)) {
      validDirs.push(d);
    }
  }

  if (validDirs.length === 0) {
    if (opp !== 'none') {
      const vec = DIR_VECTORS[opp];
      if (isWalkableForYevani(state.tiles, col + vec.dx, row + vec.dy, canUseGate)) {
        return opp;
      }
    }
    for (const d of CARDINAL_DIRS) {
      const vec = DIR_VECTORS[d];
      if (isWalkableForYevani(state.tiles, col + vec.dx, row + vec.dy, canUseGate)) {
        return d;
      }
    }
    return 'none';
  }

  if (validDirs.length === 1) {
    return validDirs[0];
  }

  // Frightened mode: maximize real BFS graph distance away from player!
  if (yevani.mode === 'frightened') {
    const pCol = ((Math.floor(state.player.x) % state.cols) + state.cols) % state.cols;
    const pRow = Math.floor(state.player.y);
    const playerDist = computeBfsDistances(state.tiles, pCol, pRow, false);

    let bestDir = validDirs[0];
    let bestScore = -999;
    for (const d of validDirs) {
      const vec = DIR_VECTORS[d];
      const nc = ((col + vec.dx) % state.cols + state.cols) % state.cols;
      const nr = row + vec.dy;
      const dVal = playerDist[nr * state.cols + nc];
      const score = dVal >= 0 ? dVal : -1;
      if (score > bestScore) {
        bestScore = score;
        bestDir = d;
      }
    }
    return bestDir;
  }

  // Exact BFS shortest path to tactical target!
  const target = computeYevaniTarget(yevani, state);
  const distMap = computeBfsDistances(state.tiles, target.col, target.row, canUseGate);

  let bestDir = validDirs[0];
  let bestBfs = Infinity;
  let bestEuclid = Infinity;

  for (const d of validDirs) {
    const vec = DIR_VECTORS[d];
    const nc = ((col + vec.dx) % state.cols + state.cols) % state.cols;
    const nr = row + vec.dy;
    const bfsD = distMap[nr * state.cols + nc];
    const effD = bfsD >= 0 ? bfsD : 9999;
    const euclid = (nc - target.col) ** 2 + (nr - target.row) ** 2;

    if (effD < bestBfs || (effD === bestBfs && euclid < bestEuclid)) {
      bestBfs = effD;
      bestEuclid = euclid;
      bestDir = d;
    }
  }

  return bestDir;
}

function wrapHorizontal(x: number, cols: number): number {
  if (x < 0) return x + cols;
  if (x >= cols) return x - cols;
  return x;
}

function stepPlayer(state: SimulationState, dt: number): void {
  const p = state.player;
  if (!p.alive) return;

  const damp = 1 - Math.exp(-14 * dt);
  p.squashX += (1 - p.squashX) * damp;
  p.squashY += (1 - p.squashY) * damp;

  if (p.invulnTimer > 0) {
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  }

  const col = ((Math.floor(p.x) % state.cols) + state.cols) % state.cols;
  const row = Math.floor(p.y);
  const centerX = col + 0.5;
  const centerY = row + 0.5;

  if (p.bufferedDir !== 'none' && p.bufferedDir === OPPOSITE_DIR[p.dir]) {
    p.dir = p.bufferedDir;
    if (p.dir === 'left') p.facingX = -1;
    if (p.dir === 'right') p.facingX = 1;
    p.squashX = 0.88;
    p.squashY = 1.12;
  }

  // Generous cornering window so turns feel effortless
  const turnTolerance = 0.26;
  if (p.bufferedDir !== 'none' && p.bufferedDir !== p.dir) {
    const bVec = DIR_VECTORS[p.bufferedDir];
    const alignedX = Math.abs(p.x - centerX) <= turnTolerance;
    const alignedY = Math.abs(p.y - centerY) <= turnTolerance;
    if (alignedX && alignedY && isWalkableForPlayer(state.tiles, col + bVec.dx, row + bVec.dy)) {
      p.x = centerX;
      p.y = centerY;
      p.dir = p.bufferedDir;
      if (p.dir === 'left') p.facingX = -1;
      if (p.dir === 'right') p.facingX = 1;
      p.squashX = 1.12;
      p.squashY = 0.9;
    }
  }

  const vec = DIR_VECTORS[p.dir];
  const stepDist = p.speed * dt;
  const nextX = p.x + vec.dx * stepDist;
  const nextY = p.y + vec.dy * stepDist;

  if (vec.dx !== 0) {
    p.y += (centerY - p.y) * Math.min(1, 20 * dt);
  } else if (vec.dy !== 0) {
    p.x += (centerX - p.x) * Math.min(1, 20 * dt);
  }

  const aheadCol = col + vec.dx;
  const aheadRow = row + vec.dy;
  const canMoveAhead = isWalkableForPlayer(state.tiles, aheadCol, aheadRow);

  if (!canMoveAhead) {
    if (vec.dx > 0 && nextX > centerX) {
      p.x = centerX;
      return;
    }
    if (vec.dx < 0 && nextX < centerX) {
      p.x = centerX;
      return;
    }
    if (vec.dy > 0 && nextY > centerY) {
      p.y = centerY;
      return;
    }
    if (vec.dy < 0 && nextY < centerY) {
      p.y = centerY;
      return;
    }
  }

  const prevX = p.x;
  const prevY = p.y;
  p.x = wrapHorizontal(nextX, state.cols);
  p.y = nextY;

  const moved = Math.hypot(p.x - prevX, p.y - prevY);
  if (moved < 2) {
    p.walkDist += moved;
  }

  if (p.dir === 'left') p.facingX = -1;
  if (p.dir === 'right') p.facingX = 1;
}

function handleCollectibles(state: SimulationState): void {
  const col = ((Math.floor(state.player.x) % state.cols) + state.cols) % state.cols;
  const row = Math.floor(state.player.y);
  if (row < 0 || row >= state.rows) return;

  const tile = state.tiles[row][col];
  if (tile === 'gelt_amber' || tile === 'gelt_gold' || tile === 'torah_power') {
    const cx = col + 0.5;
    const cy = row + 0.5;
    const dist = Math.hypot(state.player.x - cx, state.player.y - cy);
    if (dist > 0.46) return;

    state.tiles[row][col] = 'floor';
    state.remainingCollectibles = Math.max(0, state.remainingCollectibles - 1);
    state.coinsCollectedInStage++;

    if (tile === 'gelt_amber' || tile === 'gelt_gold') {
      const isGold = tile === 'gelt_gold';
      const points = isGold ? 25 : 10;
      state.score += points;
      state.geltCollected++;
      state.player.squashX = 1.09;
      state.player.squashY = 0.93;
      state.events.push({ type: 'collect_gelt', x: cx, y: cy, points, gold: isGold });
      if (isGold) {
        state.floatingTexts.push({
          x: cx,
          y: cy - 0.3,
          text: `+${points}`,
          color: '#ffd966',
          life: 0.75,
          maxLife: 0.75,
        });
      }
    } else if (tile === 'torah_power') {
      const points = 100;
      state.score += points;
      state.torahScrollsCollected++;
      state.frightenedTimer = state.frightenedMax;
      state.banishCombo = 0;
      state.hitstopTimer = 0.04;
      state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.35);
      state.flashAlpha = 0.25;

      for (const yev of state.yevanim) {
        if (yev.mode === 'chase' || yev.mode === 'scatter' || yev.mode === 'frightened') {
          yev.mode = 'frightened';
          const opp = OPPOSITE_DIR[yev.dir];
          const yCol = ((Math.floor(yev.x) % state.cols) + state.cols) % state.cols;
          const yRow = Math.floor(yev.y);
          if (opp !== 'none') {
            const v = DIR_VECTORS[opp];
            if (isWalkableForYevani(state.tiles, yCol + v.dx, yRow + v.dy, false)) {
              yev.dir = opp;
            }
          }
          yev.telegraphTimer = 0.35;
        }
      }

      state.events.push({ type: 'collect_torah_power', x: cx, y: cy, points });
      state.floatingTexts.push({
        x: cx,
        y: cy - 0.35,
        text: '¡LUZ DE TORÁ!',
        color: '#ffe899',
        life: 1.15,
        maxLife: 1.15,
      });
    }

    if (state.score > state.bestScore) {
      state.bestScore = state.score;
    }

    const progress = state.coinsCollectedInStage / Math.max(1, state.totalCollectibles);
    if (
      !state.bonusTorah.active &&
      ((state.bonusSpawnsTriggered === 0 && progress >= 0.32) ||
        (state.bonusSpawnsTriggered === 1 && progress >= 0.66))
    ) {
      state.bonusSpawnsTriggered++;
      state.bonusTorah.active = true;
      state.bonusTorah.timer = 12.0;
      state.events.push({
        type: 'bonus_spawn',
        x: state.bonusTorah.x,
        y: state.bonusTorah.y,
      });
    }
  }

  if (state.bonusTorah.active) {
    const dist = Math.hypot(
      state.player.x - state.bonusTorah.x,
      state.player.y - state.bonusTorah.y
    );
    if (dist < 0.62) {
      const pts = state.bonusTorah.points;
      state.bonusTorah.active = false;
      state.score += pts;
      state.torahScrollsCollected++;
      if (state.score > state.bestScore) state.bestScore = state.score;
      state.hitstopTimer = 0.035;
      state.events.push({
        type: 'collect_bonus_torah',
        x: state.bonusTorah.x,
        y: state.bonusTorah.y,
        points: pts,
      });
      state.floatingTexts.push({
        x: state.bonusTorah.x,
        y: state.bonusTorah.y - 0.35,
        text: `+${pts} TORÁ`,
        color: '#8fd3ff',
        life: 1.25,
        maxLife: 1.25,
      });
    }
  }
}

function stepYevanim(state: SimulationState, dt: number): void {
  const waveMode = getWaveMode(state.phaseTimer);
  const remainingRatio = state.remainingCollectibles / Math.max(1, state.totalCollectibles);
  const tensionBoost = remainingRatio < 0.25 ? 1.14 : remainingRatio < 0.5 ? 1.06 : 1.0;

  for (const yev of state.yevanim) {
    if (yev.telegraphTimer > 0) {
      yev.telegraphTimer = Math.max(0, yev.telegraphTimer - dt);
    }

    if (yev.mode === 'in_house') {
      yev.releaseDelay -= dt;
      yev.walkDist += dt * 1.8;
      if (yev.releaseDelay <= 0) {
        yev.mode = 'exiting';
        yev.telegraphTimer = 0.4;
      }
      continue;
    }

    if (yev.mode === 'exiting') {
      const gateX = HOUSE_GATE_POS.col + 0.5;
      const exitY = HOUSE_EXIT_TARGET.row + 0.5;
      const moveSpeed = yev.speed * 0.95 * dt;

      if (Math.abs(yev.x - gateX) > 0.06) {
        const sign = yev.x < gateX ? 1 : -1;
        const step = Math.min(moveSpeed, Math.abs(gateX - yev.x));
        yev.x += sign * step;
        yev.facingX = sign > 0 ? 1 : -1;
        yev.walkDist += step;
      } else {
        yev.x = gateX;
        const step = Math.min(moveSpeed, Math.abs(yev.y - exitY));
        yev.y -= step;
        yev.walkDist += step;
        if (yev.y <= exitY + 0.03) {
          yev.y = exitY;
          yev.mode = state.frightenedTimer > 0 ? 'frightened' : waveMode;
          yev.dir = chooseNextDirection(yev, state, false);
          if (yev.dir === 'none') yev.dir = yev.homeCol <= HOUSE_CENTER_POS.col ? 'left' : 'right';
          yev.facingX = yev.dir === 'right' ? 1 : -1;
        }
      }
      continue;
    }

    if (yev.mode === 'chase' || yev.mode === 'scatter') {
      if (yev.mode !== waveMode) {
        yev.mode = waveMode;
        const opp = OPPOSITE_DIR[yev.dir];
        const cNow = ((Math.floor(yev.x) % state.cols) + state.cols) % state.cols;
        const rNow = Math.floor(yev.y);
        if (opp !== 'none') {
          const ov = DIR_VECTORS[opp];
          if (isWalkableForYevani(state.tiles, cNow + ov.dx, rNow + ov.dy, false)) {
            yev.dir = opp;
          }
        }
      }
    }

    const canUseGate = yev.mode === 'retreating';
    const inTunnel =
      state.tiles[Math.floor(yev.y)]?.[((Math.floor(yev.x) % state.cols) + state.cols) % state.cols] ===
      'tunnel';

    let speedMult = tensionBoost;
    if (yev.mode === 'frightened') speedMult = 0.64;
    else if (yev.mode === 'retreating') speedMult = 1.9;
    else if (inTunnel) speedMult *= 0.74;

    let remainingMove = yev.speed * speedMult * dt;
    let safetyIter = 0;

    // Exact segment-by-segment tile center stepping: guaranteed zero wall clipping or stalling!
    while (remainingMove > 0.0001 && safetyIter < 4) {
      safetyIter++;
      const col = ((Math.floor(yev.x) % state.cols) + state.cols) % state.cols;
      const row = Math.floor(yev.y);
      const centerX = col + 0.5;
      const centerY = row + 0.5;

      // Retreating Yevani reaches home barracks -> revive
      if (yev.mode === 'retreating') {
        if (
          Math.hypot(
            yev.x - (HOUSE_CENTER_POS.col + 0.5),
            yev.y - (HOUSE_CENTER_POS.row + 0.5)
          ) < 0.35
        ) {
          yev.x = HOUSE_CENTER_POS.col + 0.5;
          yev.y = HOUSE_CENTER_POS.row + 0.5;
          yev.mode = 'in_house';
          yev.releaseDelay = 1.5;
          break;
        }
      }

      if (yev.dir === 'none') {
        yev.dir = chooseNextDirection(yev, state, canUseGate);
        if (yev.dir === 'none') break;
      }

      const vec = DIR_VECTORS[yev.dir];
      // Distance to current tile center along heading (positive if heading towards center)
      const toCenter =
        vec.dx !== 0 ? (centerX - yev.x) * vec.dx : (centerY - yev.y) * vec.dy;

      if (toCenter > 0.0001) {
        if (remainingMove >= toCenter) {
          yev.x = centerX;
          yev.y = centerY;
          yev.walkDist += toCenter;
          remainingMove -= toCenter;
          // At exact tile center: pick smart BFS next direction!
          yev.dir = chooseNextDirection(yev, state, canUseGate);
        } else {
          yev.x = wrapHorizontal(yev.x + vec.dx * remainingMove, state.cols);
          yev.y += vec.dy * remainingMove;
          yev.walkDist += remainingMove;
          remainingMove = 0;
        }
      } else {
        // Already at or past center -> ensure next tile is walkable; if at center choose direction
        if (Math.abs(yev.x - centerX) < 0.002 && Math.abs(yev.y - centerY) < 0.002) {
          yev.dir = chooseNextDirection(yev, state, canUseGate);
        }
        const nVec = DIR_VECTORS[yev.dir];
        if (
          yev.dir === 'none' ||
          !isWalkableForYevani(state.tiles, col + nVec.dx, row + nVec.dy, canUseGate)
        ) {
          yev.x = centerX;
          yev.y = centerY;
          yev.dir = chooseNextDirection(yev, state, canUseGate);
          break;
        }

        // Advance smoothly towards boundary of next tile center
        const distToNextEdge =
          nVec.dx > 0
            ? col + 1.001 - yev.x
            : nVec.dx < 0
              ? yev.x - (col - 0.001)
              : nVec.dy > 0
                ? row + 1.001 - yev.y
                : yev.y - (row - 0.001);

        const step = Math.min(remainingMove, Math.max(0.01, distToNextEdge));
        yev.x = wrapHorizontal(yev.x + nVec.dx * step, state.cols);
        yev.y += nVec.dy * step;
        // Keep neatly aligned on perpendicular axis
        if (nVec.dx !== 0) yev.y = centerY;
        else if (nVec.dy !== 0) yev.x = centerX;
        yev.walkDist += step;
        remainingMove -= step;
      }
    }

    if (yev.dir === 'left') yev.facingX = -1;
    if (yev.dir === 'right') yev.facingX = 1;
  }
}

function handleEntityCollisions(state: SimulationState): void {
  if (!state.player.alive) return;

  for (const yev of state.yevanim) {
    if (yev.mode === 'in_house' || yev.mode === 'retreating') continue;

    const dist = Math.hypot(state.player.x - yev.x, state.player.y - yev.y);
    if (dist > 0.7) continue;

    if (yev.mode === 'frightened') {
      state.banishCombo = Math.min(4, state.banishCombo + 1);
      const pts = 200 * 2 ** (state.banishCombo - 1);
      state.score += pts;
      state.yevanimBanished++;
      if (state.score > state.bestScore) state.bestScore = state.score;

      yev.mode = 'retreating';
      state.hitstopTimer = 0.055;
      state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.45);
      state.flashAlpha = 0.22;

      state.events.push({
        type: 'banish_yevani',
        x: yev.x,
        y: yev.y,
        points: pts,
        combo: state.banishCombo,
        id: yev.id,
      });

      state.floatingTexts.push({
        x: yev.x,
        y: yev.y - 0.35,
        text: `+${pts}`,
        color: '#7ee6ff',
        life: 1.0,
        maxLife: 1.0,
      });
    } else if (state.player.invulnTimer <= 0) {
      state.player.alive = false;
      state.player.hurtTimer = 1.35;
      state.lives = Math.max(0, state.lives - 1);
      state.hitstopTimer = 0.07;
      state.shakeTrauma = 0.85;
      state.flashAlpha = 0.32;
      state.events.push({
        type: 'player_hurt',
        x: state.player.x,
        y: state.player.y,
      });
      return;
    }
  }
}

function respawnAfterHurt(state: SimulationState): void {
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  state.player.x = PLAYER_SPAWN.col + 0.5;
  state.player.y = PLAYER_SPAWN.row + 0.5;
  state.player.dir = 'right';
  state.player.bufferedDir = 'right';
  state.player.facingX = 1;
  state.player.alive = true;
  state.player.hurtTimer = 0;
  state.player.invulnTimer = 2.0;
  state.player.speed = cfg.playerSpeed + Math.min(0.65, (state.night - 1) * 0.09);
  state.frightenedTimer = 0;
  state.readyTimer = 0.65;
  state.yevanim = createYevanimRoster(state.night, state.difficulty);
}

export function stepSimulation(state: SimulationState, rawDt: number): void {
  state.events = [];
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  if (state.shakeTrauma > 0) {
    state.shakeTrauma = Math.max(0, state.shakeTrauma - dt * 2.2);
  }
  if (state.flashAlpha > 0) {
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 2.4);
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y -= dt * 0.7;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
    }
  }

  if (state.phase !== 'playing') return;

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  if (state.readyTimer > 0) {
    state.readyTimer = Math.max(0, state.readyTimer - dt);
    return;
  }

  if (!state.player.alive) {
    state.player.hurtTimer -= dt;
    if (state.player.hurtTimer <= 0) {
      if (state.lives <= 0) {
        state.phase = 'gameover';
        state.events.push({ type: 'game_over', score: state.score });
      } else {
        respawnAfterHurt(state);
      }
    }
    return;
  }

  state.elapsedSeconds += dt;

  if (state.frightenedTimer > 0) {
    state.frightenedTimer = Math.max(0, state.frightenedTimer - dt);
    if (state.frightenedTimer === 0) {
      const waveMode = getWaveMode(state.phaseTimer);
      for (const yev of state.yevanim) {
        if (yev.mode === 'frightened') {
          yev.mode = waveMode;
        }
      }
    }
  } else {
    state.phaseTimer += dt;
  }

  if (state.bonusTorah.active) {
    state.bonusTorah.timer -= dt;
    if (state.bonusTorah.timer <= 0) {
      state.bonusTorah.active = false;
    }
  }

  stepPlayer(state, dt);
  handleCollectibles(state);
  stepYevanim(state, dt);
  handleEntityCollisions(state);

  if (state.remainingCollectibles <= 0 && state.player.alive) {
    if (state.night >= state.maxNights) {
      state.phase = 'victory';
      state.events.push({ type: 'victory', score: state.score });
    } else {
      state.phase = 'stage_clear';
      state.events.push({ type: 'stage_clear', night: state.night });
    }
  }
}

export function extractHudSnapshot(state: SimulationState): HudSnapshot {
  return {
    phase: state.phase,
    score: Math.round(state.score),
    bestScore: Math.round(state.bestScore),
    lives: state.lives,
    maxLives: state.maxLives,
    night: state.night,
    maxNights: state.maxNights,
    remainingCollectibles: state.remainingCollectibles,
    totalCollectibles: state.totalCollectibles,
    frightenedRatio:
      state.frightenedMax > 0 ? Math.max(0, Math.min(1, state.frightenedTimer / state.frightenedMax)) : 0,
    frightenedSeconds: Number(state.frightenedTimer.toFixed(1)),
    yevanimBanished: state.yevanimBanished,
    torahScrollsCollected: state.torahScrollsCollected,
    geltCollected: state.geltCollected,
    elapsedSeconds: Math.round(state.elapsedSeconds),
    bonusActive: state.bonusTorah.active,
  };
}
