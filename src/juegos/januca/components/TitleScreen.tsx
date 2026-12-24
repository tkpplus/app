import React from 'react';
import { BookOpen, Music, Play, Volume2, VolumeX } from 'lucide-react';
import { ARENA_THEMES, DIFFICULTY_CONFIGS } from '../game/maze';
import { MUSIC_THEME_OPTIONS } from '../game/audio';
import type { SpriteBank } from '../game/sprites';
import type { ArenaThemeId, DifficultyId, MusicThemeId } from '../game/types';
import { SpritePortrait } from './SpritePortrait';
import { ChanukahTitleLockup, TorahKidsLogo } from './TorahKidsLogo';

interface TitleScreenProps {
  sprites: SpriteBank | null;
  difficulty: DifficultyId;
  onSelectDifficulty: (d: DifficultyId) => void;
  arenaTheme: ArenaThemeId;
  onSelectArenaTheme: (t: ArenaThemeId) => void;
  musicTheme: MusicThemeId;
  onSelectMusicTheme: (m: MusicThemeId) => void;
  muted: boolean;
  musicPreviewActive: boolean;
  onToggleMute: () => void;
  onPreviewMusic: () => void;
  onStartGame: () => void;
  onOpenRules: () => void;
  bestScore: number;
}

const DIFFICULTIES: DifficultyId[] = ['aprendiz', 'clasico', 'macabeo'];
const ARENAS: ArenaThemeId[] = ['attic', 'jerusalem', 'bronze'];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  sprites,
  difficulty,
  onSelectDifficulty,
  arenaTheme,
  onSelectArenaTheme,
  musicTheme,
  onSelectMusicTheme,
  muted,
  musicPreviewActive,
  onToggleMute,
  onPreviewMusic,
  onStartGame,
  onOpenRules,
  bestScore,
}) => {
  const currentDiff = DIFFICULTY_CONFIGS[difficulty];
  const currentArena = ARENA_THEMES[arenaTheme];

  return (
    <main className="portada fixed inset-0 z-20 flex flex-col justify-between px-4 sm:px-8 lg:px-14 py-7 sm:py-8 overflow-y-auto">
      {/* Top Brand Header: Official Torah Kids Puppets Logo + Récord + Audio */}
      <div className="w-full max-w-[1260px] mx-auto flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <TorahKidsLogo />
          <div className="hidden md:flex flex-col text-left">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffe18c]">
              Torah Kids Puppets
            </span>
            <span className="text-xs text-[#e5d5b5]/85 mt-0.5">
              Teatro de Fieltro &amp; Ánfora Griega
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          {bestScore > 0 && (
            <div className="hidden sm:flex items-baseline gap-2 px-3 py-1.5 rounded-lg bg-[#0d182b]/85 border border-[#f5c75d]/30 text-xs text-[#e8d2a6]">
              <span className="uppercase tracking-wider text-[#d99d66]">Récord</span>
              <span className="font-mono-num text-base font-bold text-[#ffe699]">
                {bestScore.toLocaleString('es-ES')}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold text-[#f7ecd2] bg-[#132138]/92 border border-[#d88950]/55 hover:border-[#f5c75d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#e07a5f]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#f5c75d]" />
            )}
            <span>{muted ? 'Silencio' : 'Audio'}</span>
          </button>
        </div>
      </div>

      {/* Center 2-Column Hero & Pre-Game Atelier */}
      <div className="w-full max-w-[1260px] mx-auto my-auto py-3 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Focal Column: Title Lockup, Synopsis & Primary CTA */}
        <section className="lg:col-span-6 flex flex-col items-start text-left">
          <ChanukahTitleLockup />

          <p className="mt-3.5 max-w-[46ch] text-[15px] sm:text-base leading-relaxed text-[#f4ead5] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
            Guía a nuestro amigo de fieltro por el laberinto a pantalla completa, recoge monedas de{' '}
            <strong className="text-[#ffe38a] font-semibold">Janucá Gelt</strong> y activa los{' '}
            <strong className="text-[#9ad8ff] font-semibold">Rollos de Torá</strong> para ahuyentar a los Yevanim e iluminar las 8 Noches.
          </p>

          {/* Primary + Secondary Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartGame}
              className="group relative inline-flex items-center gap-3 px-7 py-3.5 rounded-xl bg-[#d4722c] hover:bg-[#e58438] active:scale-[0.98] text-[#fff9ea] font-display text-lg font-extrabold tracking-wide border-2 border-[#ffe18c] shadow-[0_10px_28px_rgba(180,83,42,0.55)] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Jugar Ahora</span>
            </button>

            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#14233c]/92 hover:bg-[#1e3357] text-[#f5e7c6] font-semibold text-sm border border-[#d88950]/55 hover:border-[#f5c75d] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-[#f5c75d]" />
              <span>Personajes y Reglas</span>
            </button>
          </div>

          {/* Flat control-hint line cleanly over calm left negative space */}
          <p className="mt-2.5 text-xs font-medium tracking-wide text-[#f0e2c4]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            Flechas o WASD para moverte, P para pausar, M para el sonido
          </p>
        </section>

        {/* Right Column: Tactile Felt & Amphora Pre-Game Showcase & Setup Plaque */}
        <section className="lg:col-span-6 w-full flex lg:justify-end">
          <div className="amphora-plaque w-full max-w-[530px] rounded-2xl p-5 sm:p-6">
            {/* Puppet Cast & Collectibles Mini-Stage */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#f5c75d]/22">
              <div className="flex items-center gap-3.5">
                <div className="relative flex items-center justify-center w-[78px] h-[78px] rounded-xl bg-[#0e192c] border border-[#f5c75d]/40 shrink-0">
                  <SpritePortrait
                    frame={sprites?.heroWalk[0]}
                    size={70}
                    alt="Protagonista de Torah Kids Puppets"
                  />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#ffe69a] leading-tight">
                    Los personajes
                  </h2>
                  <p className="text-xs text-[#d6c5a3] mt-0.5">
                    Junta guelt y rollos de la Torá, y evita a los yevanim
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <SpritePortrait frame={sprites?.geltAmber} size={28} alt="Moneda Hanukkah Gelt" />
                    <SpritePortrait frame={sprites?.geltGold} size={28} alt="Moneda Gelt Dorada" />
                    <SpritePortrait frame={sprites?.torahPower} size={30} alt="Rollo de Torá" />
                    <SpritePortrait frame={sprites?.torahRoyal} size={30} alt="Sefer Torá Real" />
                  </div>
                </div>
              </div>

              {/* 4 Yevanim portraits framed in tidy felt niches */}
              <div className="grid grid-cols-4 gap-1.5 shrink-0">
                <div className="w-12 h-14 rounded-lg bg-[#0e192c] border border-[#d88950]/40 flex items-center justify-center">
                  <SpritePortrait frame={sprites?.yevanimPortrait.antioco} size={46} alt="General Antíoco" />
                </div>
                <div className="w-12 h-14 rounded-lg bg-[#0e192c] border border-[#d88950]/40 flex items-center justify-center">
                  <SpritePortrait frame={sprites?.yevanimPortrait.nicanor} size={46} alt="Comandante Nicanor" />
                </div>
                <div className="w-12 h-14 rounded-lg bg-[#0e192c] border border-[#d88950]/40 flex items-center justify-center">
                  <SpritePortrait frame={sprites?.yevanimPortrait.gorgias} size={46} alt="Centurión Gorgias" />
                </div>
                <div className="w-12 h-14 rounded-lg bg-[#0e192c] border border-[#d88950]/40 flex items-center justify-center">
                  <SpritePortrait frame={sprites?.yevanimPortrait.marmol} size={46} alt="Hoplita de Mármol" />
                </div>
              </div>
            </div>

            {/* Interactive Controls Stack */}
            <div className="mt-4 space-y-3.5">
              {/* 1. Difficulty Segmented Control */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#e6b779]">
                    Dificultad
                  </span>
                  <span className="text-xs text-[#cbb998] truncate">{currentDiff.description}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0e182a] border border-[#f5c75d]/20">
                  {DIFFICULTIES.map((id) => {
                    const active = difficulty === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectDifficulty(id)}
                        className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#c96730] text-[#fff9eb] shadow-sm'
                            : 'text-[#d1c09e] hover:text-[#fff3d6] hover:bg-[#192945]'
                        }`}
                      >
                        {DIFFICULTY_CONFIGS[id].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Arena Felt & Amphora Palette Picker */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#e6b779]">
                    Tapiz de Fieltro y Ánfora
                  </span>
                  <span className="text-xs text-[#cbb998] truncate">{currentArena.subtitle}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0e182a] border border-[#f5c75d]/20">
                  {ARENAS.map((id) => {
                    const t = ARENA_THEMES[id];
                    const active = arenaTheme === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectArenaTheme(id)}
                        className={`flex items-center justify-center gap-2 py-2 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#223557] text-[#ffe9a6] ring-1 ring-[#f5c75d]/70'
                            : 'text-[#d1c09e] hover:text-[#fff3d6] hover:bg-[#192945]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-sm border border-white/30 shrink-0"
                          style={{ backgroundColor: t.wallTerracotta }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Dynamic Jewish Chanukah Soundtrack Picker */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#e6b779]">
                    Música
                  </span>
                  <button
                    type="button"
                    onClick={onPreviewMusic}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffe38a] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>{musicPreviewActive ? 'Detener música' : 'Escuchar tema'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0e182a] border border-[#f5c75d]/20">
                  {MUSIC_THEME_OPTIONS.map((opt) => {
                    const active = musicTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onSelectMusicTheme(opt.id)}
                        className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap truncate ${
                          active
                            ? 'bg-[#223557] text-[#ffe9a6] ring-1 ring-[#f5c75d]/70'
                            : 'text-[#d1c09e] hover:text-[#fff3d6] hover:bg-[#192945]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom spacer preserving unobstructed view of the animated puppet parade track */}
      <div className="h-16 shrink-0" aria-hidden="true" />
    </main>
  );
};
