import React from 'react';
import { ArrowRight, Home, Play, RotateCcw, Trophy, X } from 'lucide-react';
import { MUSIC_THEME_OPTIONS } from '../game/audio';
import { GENERATED_ART_PATHS } from '../game/feltTextures';
import type { SpriteBank } from '../game/sprites';
import type { HudSnapshot, MusicThemeId } from '../game/types';
import { SpritePortrait } from './SpritePortrait';
import { TorahKidsLogo } from './TorahKidsLogo';

interface StatusModalProps {
  hud: HudSnapshot;
  musicTheme: MusicThemeId;
  onSelectMusicTheme: (m: MusicThemeId) => void;
  onResume: () => void;
  onNextNight: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const GameStatusModal: React.FC<StatusModalProps> = ({
  hud,
  musicTheme,
  onSelectMusicTheme,
  onResume,
  onNextNight,
  onRestart,
  onReturnTitle,
}) => {
  if (hud.phase === 'title' || hud.phase === 'playing') return null;

  const isPaused = hud.phase === 'paused';
  const isStageClear = hud.phase === 'stage_clear';
  const isVictory = hud.phase === 'victory';
  const isGameOver = hud.phase === 'gameover';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070d18]/78"
      role="dialog"
      aria-modal="true"
      aria-label={
        isPaused
          ? 'Juego en pausa'
          : isStageClear
            ? `Noche ${hud.night} completada`
            : isVictory
              ? 'Victoria de Janucá'
              : 'Fin de la partida'
      }
    >
      <div className="amphora-plaque w-full max-w-[460px] rounded-2xl p-6 sm:p-7 text-center overflow-hidden">
        {isPaused && (
          <>
            <div className="flex justify-center mb-3">
              <TorahKidsLogo compact />
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[#ffe69a]">Juego en Pausa</h2>
            <p className="mt-1.5 text-sm text-[#d6c5a3]">
              Noche {hud.night} de {hud.maxNights}, Puntos {hud.score}
            </p>

            <div className="mt-5 text-left">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#e6b779] mb-2">
                Cambiar Banda Sonora de Janucá
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#0e182a] border border-[#f5c75d]/20">
                {MUSIC_THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectMusicTheme(opt.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer truncate ${
                      musicTheme === opt.id
                        ? 'bg-[#c96730] text-[#fff9eb]'
                        : 'text-[#d1c09e] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#d4722c] hover:bg-[#e38136] text-[#fff9ea] font-display text-base font-extrabold border-2 border-[#ffe18c] transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Continuar</span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onRestart}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#182844] hover:bg-[#22375c] text-[#f5e7c6] text-sm font-bold border border-[#d88950]/50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reiniciar</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnTitle}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#182844] hover:bg-[#22375c] text-[#f5e7c6] text-sm font-bold border border-[#d88950]/50 transition-colors cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>Menú</span>
                </button>
              </div>
            </div>
          </>
        )}

        {(isStageClear || isVictory) && (
          <>
            <div className="-mx-6 sm:-mx-7 -mt-6 sm:-mt-7 mb-4 h-28 relative overflow-hidden border-b border-[#f5c75d]/30">
              <img
                src={GENERATED_ART_PATHS.sanctuaryCarpet}
                alt="Tapiz del Templo de Janucá"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121e33] via-[#121e33]/35 to-transparent" />
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#c96730] border-2 border-[#ffe18c] shadow-lg">
                <Trophy className="w-5 h-5 text-[#fff6cf]" />
              </div>
            </div>

            <h2 className="font-display text-3xl font-extrabold text-[#ffe69a]">
              {isVictory ? '¡Milagro de las 8 Noches!' : `¡Noche ${hud.night} Iluminada!`}
            </h2>
            <p className="mt-1.5 text-sm text-[#e0d2b4]">
              {isVictory
                ? 'Encendiste toda la Janukiá y protegiste la luz de la Torá.'
                : 'La vela brilla en el Templo. Prepárate para la siguiente noche.'}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Puntos</div>
                <div className="font-mono-num text-xl font-bold text-[#ffe696] mt-0.5">{hud.score}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Yevanim</div>
                <div className="font-mono-num text-xl font-bold text-[#9ad8ff] mt-0.5">
                  {hud.yevanimBanished}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Tiempo</div>
                <div className="font-mono-num text-xl font-bold text-[#f3e6cc] mt-0.5">
                  {hud.elapsedSeconds}s
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={isVictory ? onRestart : onNextNight}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#d4722c] hover:bg-[#e38136] text-[#fff9ea] font-display text-base font-extrabold border-2 border-[#ffe18c] transition-colors cursor-pointer"
              >
                <span>{isVictory ? 'Jugar de Nuevo' : `Ir a la Noche ${hud.night + 1}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#182844] hover:bg-[#22375c] text-[#f5e7c6] text-sm font-bold border border-[#d88950]/50 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Menú Principal</span>
              </button>
            </div>
          </>
        )}

        {isGameOver && (
          <>
            <div className="flex justify-center mb-3">
              <TorahKidsLogo compact />
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[#f5b48a]">
              Fin de la Partida
            </h2>
            <p className="mt-1.5 text-sm text-[#d8c7a7]">
              Alcanzaste la Noche {hud.night} de Janucá recogiendo {hud.geltCollected} monedas de Gelt.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Puntos</div>
                <div className="font-mono-num text-xl font-bold text-[#ffe696] mt-0.5">{hud.score}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Récord</div>
                <div className="font-mono-num text-xl font-bold text-[#f3e6cc] mt-0.5">
                  {hud.bestScore}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#d99d66]">Torá</div>
                <div className="font-mono-num text-xl font-bold text-[#9ad8ff] mt-0.5">
                  {hud.torahScrollsCollected}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={onRestart}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#d4722c] hover:bg-[#e38136] text-[#fff9ea] font-display text-base font-extrabold border-2 border-[#ffe18c] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Intentar de Nuevo</span>
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#182844] hover:bg-[#22375c] text-[#f5e7c6] text-sm font-bold border border-[#d88950]/50 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Menú Principal</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface CastRulesModalProps {
  open: boolean;
  sprites: SpriteBank | null;
  onClose: () => void;
}

export const CastRulesModal: React.FC<CastRulesModalProps> = ({ open, sprites, onClose }) => {
  if (!open) return null;

  const yevanimList = [
    {
      name: 'General Antíoco',
      role: 'Cazador directo, Calcula la ruta óptima real por el laberinto para atraparte.',
      frame: sprites?.yevanimPortrait.antioco,
    },
    {
      name: 'Comandante Nicanor',
      role: 'Emboscador, Anticipa 4 casillas delante de ti para cortarte la salida.',
      frame: sprites?.yevanimPortrait.nicanor,
    },
    {
      name: 'Centurión Gorgias',
      role: 'Flanqueador, Coordina ataques en pinza junto a Antíoco.',
      frame: sprites?.yevanimPortrait.gorgias,
    },
    {
      name: 'Hoplita de Mármol',
      role: 'Patrullero, Avanza de lejos y custodia su flanco cuando te acercas.',
      frame: sprites?.yevanimPortrait.marmol,
    },
    {
      name: 'Peltasta y Alquimista',
      role: 'Élite (Noche 2+ / Macabeo), Protegen los Rollos de Torá.',
      frame: sprites?.yevanimPortrait.alquimista ?? sprites?.yevanimPortrait.peltasta,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070d18]/82"
      role="dialog"
      aria-modal="true"
      aria-label="Personajes y Reglas del Juego"
    >
      <div className="amphora-plaque w-full max-w-[780px] max-h-[88vh] overflow-y-auto rounded-2xl p-6 sm:p-7 text-left">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#f5c75d]/25">
          <div className="flex items-center gap-3.5">
            <TorahKidsLogo compact />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#ffe69a]">
                Personajes y Tesoros de Janucá
              </h2>
              <p className="text-xs sm:text-sm text-[#d6c5a3] mt-0.5">
                Conoce a tu héroe de Torah Kids Puppets, las monedas Gelt y las tácticas de cada Yevaní.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#14223a] hover:bg-[#1f3457] text-[#f5e7c6] border border-[#f5c75d]/30 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Collectibles Scoring Row */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20 flex flex-col items-center text-center">
            <SpritePortrait frame={sprites?.geltAmber} size={48} alt="Gelt Ámbar" />
            <div className="mt-2 text-xs font-bold text-[#ffe69a]">Hanukkah Gelt</div>
            <div className="font-mono-num text-xs text-[#d6c5a3]">+10 pts</div>
          </div>
          <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20 flex flex-col items-center text-center">
            <SpritePortrait frame={sprites?.geltGold} size={48} alt="Gelt Dorado" />
            <div className="mt-2 text-xs font-bold text-[#ffe69a]">Gelt Estrella</div>
            <div className="font-mono-num text-xs text-[#d6c5a3]">+25 pts</div>
          </div>
          <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20 flex flex-col items-center text-center">
            <SpritePortrait frame={sprites?.torahPower} size={50} alt="Rollo de Torá" />
            <div className="mt-2 text-xs font-bold text-[#9ad8ff]">Rollo de Torá</div>
            <div className="text-[11px] text-[#d6c5a3]">+100 pts, ¡Luz!</div>
          </div>
          <div className="p-3 rounded-xl bg-[#0f1a2d] border border-[#f5c75d]/20 flex flex-col items-center text-center">
            <SpritePortrait frame={sprites?.torahRoyal} size={50} alt="Sefer Torá Real" />
            <div className="mt-2 text-xs font-bold text-[#9ad8ff]">Sefer Torá Real</div>
            <div className="font-mono-num text-xs text-[#d6c5a3]">+300+ pts</div>
          </div>
        </div>

        {/* Yevanim Cast List */}
        <h3 className="mt-6 mb-3 text-xs font-bold uppercase tracking-wider text-[#e6b779]">
          Los Yevanim del Laberinto (Ahuyéntalos con un Rollo de Torá: +200 / +400 / +800 / +1600)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {yevanimList.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-3 p-3 rounded-xl bg-[#0f1a2d] border border-[#d88950]/30"
            >
              <SpritePortrait frame={item.frame} size={54} alt={item.name} />
              <div>
                <div className="font-display text-sm font-bold text-[#ffe69a]">{item.name}</div>
                <p className="text-xs text-[#d6c5a3] leading-snug mt-0.5">{item.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#d4722c] hover:bg-[#e38136] text-[#fff9ea] font-display text-sm font-extrabold border border-[#ffe18c] cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
