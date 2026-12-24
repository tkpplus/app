export type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'stage_clear'
  | 'victory'
  | 'gameover';

export type DifficultyId = 'aprendiz' | 'clasico' | 'macabeo';

export type ArenaThemeId = 'attic' | 'jerusalem' | 'bronze';

export type MusicThemeId = 'maoz_tzur' | 'sevivon' | 'niggun';

export type YevaniId =
  | 'antioco'
  | 'nicanor'
  | 'gorgias'
  | 'marmol'
  | 'peltasta'
  | 'alquimista';

export type YevaniMode = 'in_house' | 'exiting' | 'chase' | 'scatter' | 'frightened' | 'retreating';

export type TileKind =
  | 'wall'
  | 'floor'
  | 'gelt_amber'
  | 'gelt_gold'
  | 'torah_power'
  | 'house'
  | 'gate'
  | 'tunnel';

export interface GridPos {
  col: number;
  row: number;
}

export interface PlayerState {
  x: number; // in tile coordinates (center = col + 0.5)
  y: number;
  dir: Direction;
  bufferedDir: Direction;
  facingX: 1 | -1;
  walkDist: number;
  speed: number;
  alive: boolean;
  hurtTimer: number; // > 0 plays 8-frame puppet fall animation
  invulnTimer: number;
  squashX: number;
  squashY: number;
}

export interface YevaniState {
  id: YevaniId;
  name: string;
  role: string;
  x: number;
  y: number;
  dir: Direction;
  facingX: 1 | -1;
  mode: YevaniMode;
  homeCol: number;
  homeRow: number;
  scatterTarget: GridPos;
  releaseDelay: number;
  walkDist: number;
  speed: number;
  accentColor: string;
  telegraphTimer: number; // brief glint before reversing or exiting gate
}

export interface BonusTorahState {
  active: boolean;
  x: number;
  y: number;
  timer: number;
  points: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export type GameEvent =
  | { type: 'collect_gelt'; x: number; y: number; points: number; gold: boolean }
  | { type: 'collect_torah_power'; x: number; y: number; points: number }
  | { type: 'collect_bonus_torah'; x: number; y: number; points: number }
  | { type: 'banish_yevani'; x: number; y: number; points: number; combo: number; id: YevaniId }
  | { type: 'player_hurt'; x: number; y: number }
  | { type: 'stage_clear'; night: number }
  | { type: 'victory'; score: number }
  | { type: 'game_over'; score: number }
  | { type: 'bonus_spawn'; x: number; y: number };

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  description: string;
  playerSpeed: number;
  yevaniSpeed: number;
  frightenedDuration: number;
  lives: number;
  extraEnemyOnNight1: boolean;
}

export interface ArenaThemePalette {
  id: ArenaThemeId;
  name: string;
  subtitle: string;
  feltBase: string;
  feltFiberLight: string;
  feltFiberDark: string;
  feltStitch: string;
  wallTerracotta: string;
  wallShadow: string;
  wallHighlight: string;
  meanderStroke: string;
  meanderBg: string;
  gateGold: string;
  accentGold: string;
  sanctuaryGlow: string;
  uiSurface: string;
  uiBorder: string;
}

export interface SimulationState {
  phase: GamePhase;
  night: number; // 1..8 Nights of Chanukah
  maxNights: number;
  difficulty: DifficultyId;
  cols: number;
  rows: number;
  tiles: TileKind[][];
  totalCollectibles: number;
  remainingCollectibles: number;
  coinsCollectedInStage: number;
  bonusSpawnsTriggered: number;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  yevanimBanished: number;
  torahScrollsCollected: number;
  geltCollected: number;
  elapsedSeconds: number;
  phaseTimer: number; // scatter/chase wave clock
  frightenedTimer: number;
  frightenedMax: number;
  banishCombo: number;
  hitstopTimer: number;
  shakeTrauma: number;
  flashAlpha: number;
  readyTimer: number;
  player: PlayerState;
  yevanim: YevaniState[];
  bonusTorah: BonusTorahState;
  floatingTexts: FloatingText[];
  events: GameEvent[];
}

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  night: number;
  maxNights: number;
  remainingCollectibles: number;
  totalCollectibles: number;
  frightenedRatio: number; // 0..1
  frightenedSeconds: number;
  yevanimBanished: number;
  torahScrollsCollected: number;
  geltCollected: number;
  elapsedSeconds: number;
  bonusActive: boolean;
}
