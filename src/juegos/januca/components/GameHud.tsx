import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Direction, HudSnapshot } from '../game/types';
import { OFFICIAL_LOGO_URL } from './TorahKidsLogo';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onDirectionInput: (dir: Direction) => void;
}

/**
 * Custom code-authored SVG Chanukah flame vitality socket (Full vs Empty hollow socket)
 */
const VitalityFlameSocket: React.FC<{ full: boolean }> = ({ full }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="10"
      fill={full ? '#2b1b10' : '#0f1829'}
      stroke={full ? '#f5c75d' : '#4a5a75'}
      strokeWidth="1.8"
    />
    {full ? (
      <>
        <path
          d="M12 4.5 C15.6 9.4 15.3 14.8 12 17.6 C8.7 14.8 8.4 9.4 12 4.5 Z"
          fill="#ff9e2c"
        />
        <ellipse cx="12" cy="13.2" rx="1.9" ry="3.2" fill="#fff5bf" />
      </>
    ) : (
      <path
        d="M12 6.5 C14.5 10.2 14.3 14.1 12 16.2 C9.7 14.1 9.5 10.2 12 6.5 Z"
        fill="none"
        stroke="#4a5a75"
        strokeWidth="1.4"
        strokeDasharray="2 2"
      />
    )}
  </svg>
);

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onDirectionInput,
}) => {
  const collected = Math.max(0, hud.totalCollectibles - hud.remainingCollectibles);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between px-2 py-1.5 sm:px-3 sm:py-1.5">
      {/* Ultra-Compact Top Perimeter Bar leaving maximum vertical space for the full-screen 27x15 maze */}
      <div className="w-full flex items-center justify-between gap-2">
        {/* Top-Left Cluster: Mini Logo + Score, Best & Vitality */}
        <div className="flex items-center gap-2.5 sm:gap-4 px-2.5 sm:px-3.5 py-1 rounded-xl bg-[#111d32]/94 border border-[#c96f40]/75 shadow-[0_4px_14px_rgba(4,8,16,0.5)]">
          <img
            src={OFFICIAL_LOGO_URL}
            alt="Torah Kids Puppets"
            referrerPolicy="no-referrer"
            className="hidden lg:block h-8 w-auto object-contain shrink-0"
          />

          <div className="flex items-baseline gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#d99d66]">
              Puntos
            </span>
            <span
              data-testid="hud-score"
              className="font-mono-num text-lg sm:text-xl font-bold text-[#ffe696] leading-none text-stroke-dark"
            >
              {hud.score}
            </span>
          </div>

          <div className="hidden sm:block h-5 w-px bg-[#f5c75d]/22" aria-hidden="true" />

          <div className="hidden sm:flex items-baseline gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#b9a585]">
              Récord
            </span>
            <span className="font-mono-num text-sm font-bold text-[#f3e6cc] leading-none">
              {hud.bestScore}
            </span>
          </div>

          <div className="h-5 w-px bg-[#f5c75d]/22" aria-hidden="true" />

          <div
            className="flex items-center gap-1"
            aria-label={`Vidas: ${hud.lives} de ${hud.maxLives}`}
          >
            {Array.from({ length: hud.maxLives }).map((_, i) => (
              <VitalityFlameSocket key={i} full={i < hud.lives} />
            ))}
          </div>
        </div>

        {/* Top-Center Cluster: Night of Chanukah Candles + Active Torah Power Timer */}
        <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-[#111d32]/94 border border-[#c96f40]/75 shadow-[0_4px_14px_rgba(4,8,16,0.5)]">
          <span className="font-display text-sm font-bold text-[#ffe69a] whitespace-nowrap">
            Noche {hud.night}/{hud.maxNights}
          </span>
          <span className="text-xs text-[#cbb894] font-mono-num whitespace-nowrap">
            Gelt {collected}/{hud.totalCollectibles}
          </span>

          {/* 8 mini Chanukiah candles */}
          <div className="flex items-end gap-1" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, idx) => {
              const lit = idx < hud.night;
              return (
                <span
                  key={idx}
                  className={`block w-1.5 rounded-t-full ${
                    lit ? 'h-3.5 bg-[#ffbe42] shadow-[0_0_6px_#ffbe42]' : 'h-2 bg-[#394b6b]'
                  }`}
                />
              );
            })}
          </div>

          {hud.frightenedRatio > 0 && (
            <div className="flex items-center gap-2 pl-2 border-l border-[#7dd3fc]/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8fd3ff] whitespace-nowrap">
                Luz Torá {hud.frightenedSeconds.toFixed(1)}s
              </span>
              <div className="w-20 h-1.5 rounded-full bg-[#0b1322] overflow-hidden border border-[#7dd3fc]/40">
                <div
                  className="h-full bg-[#7dd3fc] origin-left transition-transform duration-75"
                  style={{ transform: `scaleX(${hud.frightenedRatio})` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Right Utility Controls (compact clickable square SVG icon buttons) */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Activar audio [M]' : 'Silenciar audio [M]'}
            title="Audio [M]"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#111d32]/94 border border-[#c96f40]/75 hover:border-[#ffe38a] text-[#f5e7c6] transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#e07a5f]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#ffe38a]" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pausar juego [P]"
            title="Pausa [P]"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#111d32]/94 border border-[#c96f40]/75 hover:border-[#ffe38a] text-[#f5e7c6] transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Reiniciar partida [R]"
            title="Reiniciar [R]"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[#111d32]/94 border border-[#c96f40]/75 hover:border-[#ffe38a] text-[#f5e7c6] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Compact Light-of-Torah indicator + Touch D-Pad (shown only on narrow screens) */}
      <div className="md:hidden w-full flex flex-col items-center gap-1 pb-1">
        {hud.frightenedRatio > 0 && (
          <div className="px-3 py-1 rounded-lg bg-[#111d32]/95 border border-[#7dd3fc]/60 text-[11px] font-bold text-[#9ad8ff]">
            Luz de Torá {hud.frightenedSeconds.toFixed(1)}s
          </div>
        )}

        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 w-[150px]">
          <div />
          <button
            type="button"
            tabIndex={-1}
            aria-label="Mover arriba"
            onPointerDown={() => onDirectionInput('up')}
            className="h-10 rounded-xl bg-[#1a2b48]/95 border border-[#d88950]/70 active:bg-[#c96730] flex items-center justify-center text-[#ffe69a]"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            tabIndex={-1}
            aria-label="Mover izquierda"
            onPointerDown={() => onDirectionInput('left')}
            className="h-10 rounded-xl bg-[#1a2b48]/95 border border-[#d88950]/70 active:bg-[#c96730] flex items-center justify-center text-[#ffe69a]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Mover abajo"
            onPointerDown={() => onDirectionInput('down')}
            className="h-10 rounded-xl bg-[#1a2b48]/95 border border-[#d88950]/70 active:bg-[#c96730] flex items-center justify-center text-[#ffe69a]"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Mover derecha"
            onPointerDown={() => onDirectionInput('right')}
            className="h-10 rounded-xl bg-[#1a2b48]/95 border border-[#d88950]/70 active:bg-[#c96730] flex items-center justify-center text-[#ffe69a]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
