import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { CastRulesModal, GameStatusModal } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { ChanukahAudioEngine } from './game/audio';
import {
  createInitialState,
  extractHudSnapshot,
  setBufferedDirection,
  startNewNight,
  stepSimulation,
} from './game/engine';
import { loadGeneratedArtTextures, type ArtTextureBank } from './game/feltTextures';
import { FeltAmphoraRenderer } from './game/renderer';
import { loadAllGameSprites, type SpriteBank } from './game/sprites';
import type {
  ArenaThemeId,
  DifficultyId,
  Direction,
  GamePhase,
  HudSnapshot,
  MusicThemeId,
  SimulationState,
} from './game/types';

const BEST_SCORE_KEY = 'tkp_chanukah_best_score_v1';

function readSavedBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.round(score)));
  } catch {
    // Ignore storage quota errors
  }
}

function syncBodyDatasetState(phase: GamePhase): void {
  if (phase === 'title') {
    document.body.dataset.state = 'title';
  } else if (phase === 'playing') {
    document.body.dataset.state = 'playing';
  } else if (phase === 'paused') {
    document.body.dataset.state = 'paused';
  } else {
    document.body.dataset.state = 'gameover';
  }
}

export default function App() {
  const [difficulty, setDifficulty] = useState<DifficultyId>('clasico');
  const [arenaTheme, setArenaTheme] = useState<ArenaThemeId>('attic');
  const [musicTheme, setMusicTheme] = useState<MusicThemeId>('sevivon');
  const [muted, setMuted] = useState(false);
  const [musicPreviewActive, setMusicPreviewActive] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [sprites, setSprites] = useState<SpriteBank | null>(null);

  const initialBest = typeof window !== 'undefined' ? readSavedBest() : 0;
  const simRef = useRef<SimulationState>(createInitialState('clasico', initialBest, 1));
  const [hud, setHud] = useState<HudSnapshot>(() => extractHudSnapshot(simRef.current));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<FeltAmphoraRenderer | null>(null);
  const audioRef = useRef<ChanukahAudioEngine | null>(null);
  const spritesRef = useRef<SpriteBank | null>(null);
  const artRef = useRef<ArtTextureBank | null>(null);
  const arenaThemeRef = useRef<ArenaThemeId>(arenaTheme);
  const difficultyRef = useRef<DifficultyId>(difficulty);
  const rulesOpenRef = useRef<boolean>(rulesOpen);
  const keysHeldRef = useRef<Set<string>>(new Set());
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Keep refs synced without tearing down the 60fps loop
  arenaThemeRef.current = arenaTheme;
  difficultyRef.current = difficulty;
  rulesOpenRef.current = rulesOpen;

  const getAudio = useCallback((): ChanukahAudioEngine => {
    if (!audioRef.current) {
      audioRef.current = new ChanukahAudioEngine();
    }
    return audioRef.current;
  }, []);

  const commitHud = useCallback((state: SimulationState) => {
    syncBodyDatasetState(state.phase);
    if (state.bestScore > readSavedBest()) {
      saveBestScore(state.bestScore);
    }
    setHud(extractHudSnapshot(state));
  }, []);

  const handleStartGame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setRulesOpen(false);
    setMusicPreviewActive(false);
    keysHeldRef.current.clear();

    const best = Math.max(simRef.current.bestScore, readSavedBest());
    const next = createInitialState(difficultyRef.current, best, 1);
    next.phase = 'playing';
    simRef.current = next;
    syncBodyDatasetState('playing');
    setHud(extractHudSnapshot(next));

    const audio = getAudio();
    audio.unlock();
    audio.setTheme(musicTheme);
    audio.setDynamicState({ powerMode: false, intensity: 0 });
    audio.startMusic();
    audio.playUiClick();
  }, [getAudio, musicTheme]);

  const handleNextNight = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    keysHeldRef.current.clear();
    const nextNight = Math.min(simRef.current.maxNights, simRef.current.night + 1);
    const next = startNewNight(simRef.current, nextNight);
    simRef.current = next;
    commitHud(next);

    const audio = getAudio();
    audio.setDynamicState({ powerMode: false, intensity: 0 });
    audio.setPaused(false);
    audio.startMusic();
    audio.playUiClick();
  }, [commitHud, getAudio]);

  const handlePause = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'playing') return;
    s.phase = 'paused';
    keysHeldRef.current.clear();
    getAudio().setPaused(true);
    commitHud(s);
  }, [commitHud, getAudio]);

  const handleResume = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const s = simRef.current;
    if (s.phase !== 'paused') return;
    s.phase = 'playing';
    keysHeldRef.current.clear();
    getAudio().setPaused(false);
    getAudio().playUiClick();
    commitHud(s);
  }, [commitHud, getAudio]);

  const handleReturnTitle = useCallback(() => {
    keysHeldRef.current.clear();
    setMusicPreviewActive(false);
    const best = Math.max(simRef.current.bestScore, readSavedBest());
    const next = createInitialState(difficultyRef.current, best, 1);
    next.phase = 'title';
    simRef.current = next;
    getAudio().stopMusic();
    commitHud(next);
  }, [commitHud, getAudio]);

  const handleToggleMute = useCallback(() => {
    const audio = getAudio();
    audio.unlock();
    const nextMuted = !audio.isMuted();
    audio.setMuted(nextMuted);
    setMuted(nextMuted);
  }, [getAudio]);

  const handleSelectMusicTheme = useCallback(
    (nextTheme: MusicThemeId) => {
      setMusicTheme(nextTheme);
      const audio = getAudio();
      audio.unlock();
      audio.setTheme(nextTheme);
      audio.playUiClick();
    },
    [getAudio]
  );

  const handlePreviewMusic = useCallback(() => {
    const audio = getAudio();
    audio.unlock();
    if (musicPreviewActive) {
      audio.stopMusic();
      setMusicPreviewActive(false);
    } else {
      audio.setTheme(musicTheme);
      audio.setDynamicState({ powerMode: false, intensity: 0 });
      audio.startMusic();
      setMusicPreviewActive(true);
    }
  }, [getAudio, musicPreviewActive, musicTheme]);

  const handleDirectionInput = useCallback((dir: Direction) => {
    if (simRef.current.phase === 'playing') {
      setBufferedDirection(simRef.current, dir);
    }
  }, []);

  // Load all user-provided spritesheets and bespoke generated felt/amphora art assets once on mount
  useEffect(() => {
    let active = true;
    void loadAllGameSprites().then((bank) => {
      if (!active) return;
      spritesRef.current = bank;
      setSprites(bank);
    });
    void loadGeneratedArtTextures().then((artBank) => {
      if (!active) return;
      artRef.current = artBank;
    });
    return () => {
      active = false;
    };
  }, []);

  // Lock body scroll only while the embedded game is mounted & honor ?autostart=1
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    syncBodyDatasetState(simRef.current.phase);
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const next = createInitialState(difficultyRef.current, readSavedBest(), 1);
      next.phase = 'playing';
      simRef.current = next;
      commitHud(next);
    }
    return () => {
      document.body.style.overflow = prevOverflow;
      audioRef.current?.stopMusic();
    };
  }, [commitHud]);

  // Unified Window Keyboard & Focus-Loss Hygiene
  useEffect(() => {
    const mapKeyToDir = (key: string): Direction => {
      switch (key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          return 'up';
        case 'ArrowDown':
        case 's':
        case 'S':
          return 'down';
        case 'ArrowLeft':
        case 'a':
        case 'A':
          return 'left';
        case 'ArrowRight':
        case 'd':
        case 'D':
          return 'right';
        default:
          return 'none';
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const phase = simRef.current.phase;

      if (e.key === 'Escape' && rulesOpenRef.current) {
        e.preventDefault();
        setRulesOpen(false);
        return;
      }

      if (phase === 'title' && !rulesOpenRef.current) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phase === 'playing') {
          e.preventDefault();
          handlePause();
        } else if (phase === 'paused') {
          e.preventDefault();
          handleResume();
        }
        return;
      }

      if ((e.key === 'r' || e.key === 'R') && (phase === 'playing' || phase === 'paused')) {
        e.preventDefault();
        handleStartGame();
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && phase === 'stage_clear') {
        e.preventDefault();
        handleNextNight();
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && (phase === 'gameover' || phase === 'victory')) {
        e.preventDefault();
        handleStartGame();
        return;
      }

      const dir = mapKeyToDir(e.key);
      if (dir !== 'none') {
        e.preventDefault();
        keysHeldRef.current.add(e.key);
        if (phase === 'playing') {
          setBufferedDirection(simRef.current, dir);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.key);
    };

    const clearHeld = () => {
      keysHeldRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', clearHeld);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeld);
      document.removeEventListener('visibilitychange', clearHeld);
    };
  }, [handleNextNight, handlePause, handleResume, handleStartGame, handleToggleMute]);

  // Isolated 60fps Canvas Loop (mounted once, decoupled from React re-renders)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!rendererRef.current) {
      rendererRef.current = new FeltAmphoraRenderer();
    }
    const renderer = rendererRef.current;

    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    let forceRedraw = true;

    const resize = () => {
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      forceRedraw = true;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);

    let rafId = 0;
    let lastTime = performance.now();
    let lastDrawTime = 0;
    let lastRenderedPhase: GamePhase | null = null;
    let lastRenderedTheme: ArenaThemeId | null = null;
    let lastSpritesLoaded = false;
    let lastArtLoaded = false;
    let hudAccumulator = 0;
    let lastHudKey = '';

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const state = simRef.current;
      const spritesNowLoaded = Boolean(spritesRef.current?.loaded);
      const artNowLoaded = Boolean(artRef.current);
      const themeChanged = lastRenderedTheme !== arenaThemeRef.current;
      const phaseChanged = lastRenderedPhase !== state.phase;
      const spritesJustLoaded = spritesNowLoaded && !lastSpritesLoaded;
      const artJustLoaded = artNowLoaded && !lastArtLoaded;

      if (state.phase === 'title') {
        const shouldDrawTitle =
          forceRedraw ||
          themeChanged ||
          phaseChanged ||
          spritesJustLoaded ||
          artJustLoaded ||
          (!rulesOpenRef.current && now - lastDrawTime >= 33);

        if (shouldDrawTitle) {
          renderer.updateVisuals(Math.min(0.05, Math.max(dt, (now - lastDrawTime) / 1000)));
          renderer.renderTitleBackdrop(
            ctx,
            cssW,
            cssH,
            arenaThemeRef.current,
            spritesRef.current,
            artRef.current
          );
          lastDrawTime = now;
          lastRenderedPhase = state.phase;
          lastRenderedTheme = arenaThemeRef.current;
          lastSpritesLoaded = spritesNowLoaded;
          lastArtLoaded = artNowLoaded;
          forceRedraw = false;
        }
      } else if (state.phase === 'playing') {
        renderer.updateVisuals(dt);
        stepSimulation(state, dt);

        if (state.events.length > 0) {
          renderer.emitEvents(state.events);
          const audio = audioRef.current;
          if (audio) {
            for (const ev of state.events) {
              if (ev.type === 'collect_gelt') audio.playGelt(ev.gold);
              else if (ev.type === 'collect_torah_power') audio.playTorahPower();
              else if (ev.type === 'collect_bonus_torah') audio.playBonusTorah();
              else if (ev.type === 'banish_yevani') audio.playBanishYevani(ev.combo);
              else if (ev.type === 'player_hurt') audio.playHurt();
              else if (ev.type === 'stage_clear' || ev.type === 'victory') {
                audio.setPaused(true);
                audio.playStageClear();
              } else if (ev.type === 'game_over') {
                audio.stopMusic();
              }
            }
          }
        }

        if (audioRef.current) {
          const progress =
            1 - state.remainingCollectibles / Math.max(1, state.totalCollectibles);
          audioRef.current.setDynamicState({
            powerMode: state.frightenedTimer > 0,
            intensity: progress,
          });
        }

        renderer.renderGameplay(
          ctx,
          cssW,
          cssH,
          state,
          arenaThemeRef.current,
          spritesRef.current,
          artRef.current
        );
        lastDrawTime = now;
        lastRenderedPhase = state.phase;
        lastRenderedTheme = arenaThemeRef.current;
        lastSpritesLoaded = spritesNowLoaded;
        lastArtLoaded = artNowLoaded;
        forceRedraw = false;

        hudAccumulator += dt;
        const hudKey = `${state.phase}|${state.score}|${state.lives}|${state.night}|${state.remainingCollectibles}|${Math.round(state.frightenedTimer * 10)}|${state.bonusTorah.active}`;
        if (hudKey !== lastHudKey && (hudAccumulator >= 0.08 || state.phase !== 'playing')) {
          lastHudKey = hudKey;
          hudAccumulator = 0;
          commitHud(state);
        }
      } else {
        // Paused / Stage Clear / Victory / Game Over: draw static frame once on state change or resize
        if (forceRedraw || themeChanged || phaseChanged || spritesJustLoaded || artJustLoaded) {
          renderer.renderGameplay(
            ctx,
            cssW,
            cssH,
            state,
            arenaThemeRef.current,
            spritesRef.current,
            artRef.current
          );
          lastDrawTime = now;
          lastRenderedPhase = state.phase;
          lastRenderedTheme = arenaThemeRef.current;
          lastSpritesLoaded = spritesNowLoaded;
          lastArtLoaded = artNowLoaded;
          forceRedraw = false;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [commitHud]);

  // Touch swipe handlers on canvas for smooth mobile play
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.hypot(dx, dy) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleDirectionInput(dx > 0 ? 'right' : 'left');
    } else {
      handleDirectionInput(dy > 0 ? 'down' : 'up');
    }
  };

  return (
    <div className="januca-game-root relative w-screen h-screen overflow-hidden bg-[#0e1624] select-none">
      {/* Isolated Full-Viewport 2D Felt & Greek Amphora Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="fixed inset-0 w-full h-full block"
      />

      {/* Aesthetic Pre-Game Title Screen */}
      {hud.phase === 'title' && (
        <TitleScreen
          sprites={sprites}
          difficulty={difficulty}
          onSelectDifficulty={(d) => {
            setDifficulty(d);
            getAudio().playUiClick();
          }}
          arenaTheme={arenaTheme}
          onSelectArenaTheme={(t) => {
            setArenaTheme(t);
            getAudio().playUiClick();
          }}
          musicTheme={musicTheme}
          onSelectMusicTheme={handleSelectMusicTheme}
          muted={muted}
          musicPreviewActive={musicPreviewActive}
          onToggleMute={handleToggleMute}
          onPreviewMusic={handlePreviewMusic}
          onStartGame={handleStartGame}
          onOpenRules={() => {
            getAudio().playUiClick();
            setRulesOpen(true);
          }}
          bestScore={hud.bestScore}
        />
      )}

      {/* Active World-Matched Perimeter HUD */}
      {hud.phase !== 'title' && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleStartGame}
          onDirectionInput={handleDirectionInput}
        />
      )}

      {/* Outcome / Pause Modals */}
      <GameStatusModal
        hud={hud}
        musicTheme={musicTheme}
        onSelectMusicTheme={handleSelectMusicTheme}
        onResume={handleResume}
        onNextNight={handleNextNight}
        onRestart={handleStartGame}
        onReturnTitle={handleReturnTitle}
      />

      {/* Pre-Game Cast & Rules Guide Modal */}
      <CastRulesModal
        open={rulesOpen}
        sprites={sprites}
        onClose={() => setRulesOpen(false)}
      />
    </div>
  );
}
