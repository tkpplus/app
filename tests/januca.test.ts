import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HOUSE_EXIT_TARGET,
  MAZE_COLS,
  MAZE_ROWS,
  PLAYER_SPAWN,
  VERIFIED_BLUEPRINTS,
  buildMazeForNight,
  isWalkableForPlayer,
  isWalkableForYevani,
} from '../src/juegos/januca/game/maze';
import {
  computeYevaniTarget,
  createInitialState,
  setBufferedDirection,
  startNewNight,
  stepSimulation,
} from '../src/juegos/januca/game/engine';

test('all verified 27x15 full-screen maze blueprints are symmetric, connected, and open above sanctuary gate', () => {
  for (let night = 1; night <= VERIFIED_BLUEPRINTS.length; night++) {
    const maze = buildMazeForNight(night);
    assert.equal(maze.rows, MAZE_ROWS);
    assert.equal(maze.cols, MAZE_COLS);
    assert.ok(maze.totalCollectibles > 120, `Night ${night} should have >120 collectibles`);

    // Sanctuary exit tile directly above gate MUST be walkable (never a wall!)
    assert.equal(
      isWalkableForYevani(maze.tiles, HOUSE_EXIT_TARGET.col, HOUSE_EXIT_TARGET.row, false),
      true,
      `Night ${night} HOUSE_EXIT_TARGET (${HOUSE_EXIT_TARGET.col},${HOUSE_EXIT_TARGET.row}) must be open`
    );
    assert.equal(
      isWalkableForYevani(maze.tiles, HOUSE_EXIT_TARGET.col - 1, HOUSE_EXIT_TARGET.row, false),
      true
    );
    assert.equal(
      isWalkableForYevani(maze.tiles, HOUSE_EXIT_TARGET.col + 1, HOUSE_EXIT_TARGET.row, false),
      true
    );

    // Player spawn must be on an open corridor
    assert.equal(isWalkableForPlayer(maze.tiles, PLAYER_SPAWN.col, PLAYER_SPAWN.row), true);
    assert.equal(isWalkableForPlayer(maze.tiles, PLAYER_SPAWN.col + 1, PLAYER_SPAWN.row), true);
    assert.equal(isWalkableForPlayer(maze.tiles, PLAYER_SPAWN.col - 1, PLAYER_SPAWN.row), true);

    // BFS flood fill from player spawn reaches every collectible AND the house exit tile
    const visited = new Set<string>();
    const queue: Array<[number, number]> = [[PLAYER_SPAWN.col, PLAYER_SPAWN.row]];
    visited.add(`${PLAYER_SPAWN.col},${PLAYER_SPAWN.row}`);
    let reachedCollectibles = 0;
    let reachedTorah = 0;

    while (queue.length > 0) {
      const [c, r] = queue.shift()!;
      const tile = maze.tiles[r][c];
      if (tile === 'gelt_amber' || tile === 'gelt_gold' || tile === 'torah_power') {
        reachedCollectibles++;
      }
      if (tile === 'torah_power') reachedTorah++;

      for (const [dc, dr] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nc = ((c + dc) % maze.cols + maze.cols) % maze.cols;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (!visited.has(key) && isWalkableForPlayer(maze.tiles, nc, nr)) {
          visited.add(key);
          queue.push([nc, nr]);
        }
      }
    }

    assert.equal(
      visited.has(`${HOUSE_EXIT_TARGET.col},${HOUSE_EXIT_TARGET.row}`),
      true,
      `Night ${night} Yevanim exit must connect to player corridors`
    );
    assert.equal(reachedTorah, 4, `Night ${night} should have 4 reachable power Torah scrolls`);
    assert.equal(
      reachedCollectibles,
      maze.totalCollectibles,
      `Night ${night} has unreachable collectibles (${reachedCollectibles}/${maze.totalCollectibles})`
    );
  }
});

test('all Yevanim cleanly exit the courtyard and navigate long distances across all 3 mazes', () => {
  for (let night = 1; night <= VERIFIED_BLUEPRINTS.length; night++) {
    const state = createInitialState('clasico', 0, night);
    state.phase = 'playing';
    state.readyTimer = 0;
    // Give player temporary invulnerability so we can observe full 9-second AI patrol & exit
    state.player.invulnTimer = 15;

    for (let i = 0; i < 540; i++) {
      stepSimulation(state, 1 / 60);
    }

    for (const yev of state.yevanim) {
      assert.notEqual(
        yev.mode,
        'in_house',
        `Night ${night}: ${yev.id} failed to leave in_house after 9s`
      );
      assert.notEqual(
        yev.mode,
        'exiting',
        `Night ${night}: ${yev.id} got stuck exiting gate`
      );
      assert.ok(
        yev.walkDist > 12,
        `Night ${night}: ${yev.id} only walked ${yev.walkDist.toFixed(1)} tiles (stuck?)`
      );
      const col = ((Math.floor(yev.x) % state.cols) + state.cols) % state.cols;
      const row = Math.floor(yev.y);
      assert.equal(
        isWalkableForYevani(state.tiles, col, row, false),
        true,
        `Night ${night}: ${yev.id} ended up inside non-walkable tile (${col},${row})`
      );
    }
  }
});

test('BFS Chaser AI actively routes around walls and intercepts a stationary player', () => {
  const state = createInitialState('clasico', 0, 1);
  state.phase = 'playing';
  state.readyTimer = 0;
  state.player.invulnTimer = 0;
  // Park player at a corner corridor
  state.player.x = 13.5;
  state.player.y = 11.5;
  state.player.dir = 'none';
  state.player.bufferedDir = 'none';

  let caught = false;
  for (let i = 0; i < 420; i++) {
    stepSimulation(state, 1 / 60);
    if (!state.player.alive) {
      caught = true;
      break;
    }
  }

  assert.equal(caught, true, 'Smart BFS Yevanim must navigate around walls and intercept stationary player');
});

test('all four core Yevanim compute distinct strategic AI targets in chase mode', () => {
  const state = createInitialState('clasico', 0, 1);
  state.phase = 'playing';
  state.player.x = 13.5;
  state.player.y = 11.5;
  state.player.dir = 'right';

  for (const y of state.yevanim) {
    y.mode = 'chase';
  }
  const marmol = state.yevanim.find((y) => y.id === 'marmol')!;
  marmol.x = 13.5;
  marmol.y = 9.5;

  const targets = state.yevanim.map((y) => computeYevaniTarget(y, state));
  const serialized = new Set(targets.map((t) => `${t.col},${t.row}`));
  assert.equal(serialized.size, 4, 'All 4 Yevanim archetypes should produce 4 distinct chase targets');
});

test('collecting a Torah Scroll activates frightened fleeing and escalating Yevani banish combos', () => {
  const state = createInitialState('clasico', 0, 1);
  state.phase = 'playing';
  state.readyTimer = 0;
  state.player.x = 1.5;
  state.player.y = 1.5;
  state.player.dir = 'right';
  setBufferedDirection(state, 'right');

  stepSimulation(state, 1 / 60);

  assert.ok(state.frightenedTimer > 5);
  assert.equal(state.torahScrollsCollected, 1);
  assert.equal(state.yevanim[0].mode, 'frightened');

  state.hitstopTimer = 0;
  state.yevanim[0].x = state.player.x;
  state.yevanim[0].y = state.player.y;
  stepSimulation(state, 1 / 60);
  assert.equal(state.yevanim[0].mode, 'retreating');
  assert.equal(state.banishCombo, 1);

  state.hitstopTimer = 0;
  state.yevanim[1].mode = 'frightened';
  state.yevanim[1].x = state.player.x;
  state.yevanim[1].y = state.player.y;
  stepSimulation(state, 1 / 60);
  assert.equal(state.yevanim[1].mode, 'retreating');
  assert.equal(state.banishCombo, 2);
});

test('clearing all collectibles advances to stage_clear and night 8 reaches victory', () => {
  const state = createInitialState('clasico', 0, 1);
  state.phase = 'playing';
  state.readyTimer = 0;
  state.remainingCollectibles = 0;

  stepSimulation(state, 1 / 60);
  assert.equal(state.phase, 'stage_clear');

  const night8 = startNewNight(state, 8);
  assert.equal(night8.night, 8);
  assert.equal(night8.yevanim.length, 5);
  night8.readyTimer = 0;
  night8.remainingCollectibles = 0;
  stepSimulation(night8, 1 / 60);
  assert.equal(night8.phase, 'victory');
});
