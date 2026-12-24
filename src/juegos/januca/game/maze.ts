import type { ArenaThemeId, ArenaThemePalette, DifficultyConfig, DifficultyId, GridPos, TileKind } from './types';

export const DIFFICULTY_CONFIGS: Record<DifficultyId, DifficultyConfig> = {
  aprendiz: {
    id: 'aprendiz',
    label: 'Aprendiz',
    description: 'Yevanim pausados y Luz de la Torá prolongada',
    playerSpeed: 6.2,
    yevaniSpeed: 4.3,
    frightenedDuration: 9.5,
    lives: 4,
    extraEnemyOnNight1: false,
  },
  clasico: {
    id: 'clasico',
    label: 'Clásico',
    description: 'Ritmo arcade vibrante con IA táctica BFS',
    playerSpeed: 6.6,
    yevaniSpeed: 5.2,
    frightenedDuration: 7.5,
    lives: 3,
    extraEnemyOnNight1: false,
  },
  macabeo: {
    id: 'macabeo',
    label: 'Macabeo',
    description: 'Cinco Yevanim veloces y emboscadas implacables',
    playerSpeed: 6.9,
    yevaniSpeed: 5.9,
    frightenedDuration: 5.5,
    lives: 3,
    extraEnemyOnNight1: true,
  },
};

export const ARENA_THEMES: Record<ArenaThemeId, ArenaThemePalette> = {
  attic: {
    id: 'attic',
    name: 'Ánfora Ática',
    subtitle: 'Fieltro índigo real y cerámica griega terracota',
    feltBase: '#121f36',
    feltFiberLight: '#1c2f4f',
    feltFiberDark: '#0b1424',
    feltStitch: 'rgba(245, 211, 138, 0.25)',
    wallTerracotta: '#b4532a',
    wallShadow: '#4a1c0b',
    wallHighlight: '#eb9a5f',
    meanderStroke: '#1e110a',
    meanderBg: '#e2a362',
    gateGold: '#ffd066',
    accentGold: '#f7ca62',
    sanctuaryGlow: 'rgba(255, 209, 102, 0.28)',
    uiSurface: 'rgba(15, 25, 44, 0.94)',
    uiBorder: '#d67843',
  },
  jerusalem: {
    id: 'jerusalem',
    name: 'Jerusalén',
    subtitle: 'Fieltro azul profundo y piedra dorada del Templo',
    feltBase: '#151c33',
    feltFiberLight: '#212b4d',
    feltFiberDark: '#0c1121',
    feltStitch: 'rgba(250, 226, 168, 0.28)',
    wallTerracotta: '#b99359',
    wallShadow: '#57401c',
    wallHighlight: '#ebd199',
    meanderStroke: '#2a2011',
    meanderBg: '#e5d4b1',
    gateGold: '#ffd970',
    accentGold: '#fad06c',
    sanctuaryGlow: 'rgba(255, 217, 112, 0.30)',
    uiSurface: 'rgba(20, 26, 46, 0.94)',
    uiBorder: '#d1aa67',
  },
  bronze: {
    id: 'bronze',
    name: 'Taller de Fieltro',
    subtitle: 'Fieltro esmeralda oscuro y ánfora de bronce',
    feltBase: '#132422',
    feltFiberLight: '#1e3835',
    feltFiberDark: '#0b1715',
    feltStitch: 'rgba(240, 203, 134, 0.26)',
    wallTerracotta: '#9c5c30',
    wallShadow: '#45240e',
    wallHighlight: '#d89560',
    meanderStroke: '#1a1008',
    meanderBg: '#cf985e',
    gateGold: '#f7c462',
    accentGold: '#f5c25e',
    sanctuaryGlow: 'rgba(245, 194, 94, 0.26)',
    uiSurface: 'rgba(18, 34, 32, 0.94)',
    uiBorder: '#bf7c44',
  },
};

/**
 * Full-Screen Widescreen 27x15 Chanukah Maze Blueprints (1.80:1 aspect ratio).
 * Every single row is strictly 27 characters long, symmetric, 100% connected,
 * with a wide open corridor directly above the central Amphora Barracks gate at (13, 5)!
 *
 * Legend:
 * '#' = Greek Amphora Terracotta Wall
 * '.' = Golden Amber Hanukkah Gelt (10 pts)
 * 'g' = Bright Star-of-David Gelt (25 pts)
 * 'T' = Corner Power Torah Scroll (100 pts + Light of Torah)
 * ' ' = Open felt floor (no coin)
 * '-' = Golden Sanctuary Gate (col 13, row 6)
 * 'H' = Inside Amphora Barracks (cols 11..15, row 7)
 * '=' = Side Warp Tunnel (row 7, cols 0 & 26)
 */
export const VERIFIED_BLUEPRINTS: string[][] = [
  // Maze A: Templo de Jerusalén (Nights 1, 4, 7)
  [
    '###########################',
    '#T...g.....#...#.....g...T#',
    '#.##.#####.#.#.#.#####.##.#',
    '#....g.....#.#.#.....g....#',
    '#.####.###.#.#.#.###.####.#',
    '#......#....g.g....#......#',
    '####.#.#.###---###.#.#.####',
    '====.  ..# HHHHH #..  .====',
    '####.#.#.#########. #.#.###'.replace('. #.#.###', '.#.#.####'),
    '#....g.#....   ....#.g....#',
    '#.##.#.###.#####.###.#.##.#',
    '#..#.....g..   ..g.....#..#',
    '##.#.###.#.#####.#.###.#.##',
    '#T...g...#...g...#...g...T#',
    '###########################',
  ],
  // Maze B: Patio de las Ánforas (Nights 2, 5, 8)
  [
    '###########################',
    '#T..g...#....g....#...g..T#',
    '#.##.##.#.#######.#.##.##.#',
    '#....g..#....#....#..g....#',
    '#.#####.###..#..###.#####.#',
    '#.......#...g.g...#.......#',
    '###.###.#.###-###.#.###.###',
    '====... ..#HHHHH#.. ...====',
    '###.###.#.#######.#.###.###',
    '#....g..#...   ...#..g....#',
    '#.##.####.#.###.#.####.##.#',
    '#..#..g...#.   .#...g..#..#',
    '#.###.###.#.###.#.###.###.#',
    '#T....g......g......g....T#',
    '###########################',
  ],
  // Maze C: Fortaleza Macabea (Nights 3, 6)
  [
    '###########################',
    '#T...g...#...g...#...g...T#',
    '#.##.###.#.#####.#.###.##.#',
    '#.#..g.......#.......g..#.#',
    '#.#.####.###.#.###.####.#.#',
    '#......#....g.g....#......#',
    '####.#.#.###---###.#.#.####',
    '====.  ..# HHHHH #..  .====',
    '####.#.#.#########.#.#.####',
    '#....#.#....   ....#.#....#',
    '#.##.#.###.#####.###.#.##.#',
    '#....g......   ......g....#',
    '#.######.###.#.###.######.#',
    '#T...g.......#.......g...T#',
    '###########################',
  ],
];

export const MAZE_COLS = 27;
export const MAZE_ROWS = 15;
export const PLAYER_SPAWN: GridPos = { col: 13, row: 11 };
export const BONUS_TORAH_POS: GridPos = { col: 13, row: 9 };
export const HOUSE_EXIT_TARGET: GridPos = { col: 13, row: 5 };
export const HOUSE_GATE_POS: GridPos = { col: 13, row: 6 };
export const HOUSE_CENTER_POS: GridPos = { col: 13, row: 7 };

export interface ParsedMaze {
  cols: number;
  rows: number;
  tiles: TileKind[][];
  totalCollectibles: number;
}

export function buildMazeForNight(night: number): ParsedMaze {
  const idx = (Math.max(1, night) - 1) % VERIFIED_BLUEPRINTS.length;
  const blueprint = VERIFIED_BLUEPRINTS[idx];
  const rows = blueprint.length;
  const cols = blueprint[0].length;
  let totalCollectibles = 0;

  const tiles: TileKind[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowArr: TileKind[] = [];
    const line = blueprint[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c] ?? '#';
      switch (ch) {
        case '#':
          rowArr.push('wall');
          break;
        case '.':
          rowArr.push('gelt_amber');
          totalCollectibles++;
          break;
        case 'g':
          rowArr.push('gelt_gold');
          totalCollectibles++;
          break;
        case 'T':
          rowArr.push('torah_power');
          totalCollectibles++;
          break;
        case '-':
          rowArr.push('gate');
          break;
        case 'H':
          rowArr.push('house');
          break;
        case '=':
          rowArr.push('tunnel');
          break;
        default:
          rowArr.push('floor');
          break;
      }
    }
    tiles.push(rowArr);
  }

  return { cols, rows, tiles, totalCollectibles };
}

export function isWalkableForPlayer(tiles: TileKind[][], col: number, row: number): boolean {
  const rows = tiles.length;
  const cols = tiles[0].length;
  if (row < 0 || row >= rows) return false;
  const wrappedCol = ((col % cols) + cols) % cols;
  const tile = tiles[row][wrappedCol];
  return tile !== 'wall' && tile !== 'gate' && tile !== 'house';
}

export function isWalkableForYevani(
  tiles: TileKind[][],
  col: number,
  row: number,
  canUseGate: boolean
): boolean {
  const rows = tiles.length;
  const cols = tiles[0].length;
  if (row < 0 || row >= rows) return false;
  const wrappedCol = ((col % cols) + cols) % cols;
  const tile = tiles[row][wrappedCol];
  if (tile === 'wall') return false;
  if (tile === 'gate' || tile === 'house') return canUseGate;
  return true;
}
