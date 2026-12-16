import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Flame,
  Pause,
  Shield,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { computeModifierBonusPct } from '../game/modifiers';
import {
  FrenzyPhase,
  GameMode,
  HazardAlertKind,
  Language,
  RunModifierId,
  SpecialEventStatus,
  WorldConfig,
} from '../game/types';
import { CoinIcon } from './CustomizeModal';

interface GameHudProps {
  language: Language;
  mode: GameMode;
  world: WorldConfig;
  score: number;
  highScore: number;
  runCoins: number;
  difficultyTier: number;
  speedMultiplier: number;
  milestoneActive: boolean;
  shieldActive: boolean;
  combo: number;
  comboTimerRatio: number;
  hazardAlert: HazardAlertKind;
  frenzyPhase: FrenzyPhase;
  frenzyTimerRatio: number;
  frenzyWaveCount: number;
  specialEvent: SpecialEventStatus;
  activeModifiers: RunModifierId[];
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onTouchJumpStart: () => void;
  onTouchJumpEnd: () => void;
  onTouchDuckStart: () => void;
  onTouchDuckEnd: () => void;
}

export function GameHud({
  language,
  mode,
  world,
  score,
  highScore,
  runCoins,
  difficultyTier,
  speedMultiplier,
  milestoneActive,
  shieldActive,
  combo,
  comboTimerRatio,
  hazardAlert,
  frenzyPhase,
  frenzyTimerRatio,
  frenzyWaveCount,
  specialEvent,
  activeModifiers,
  muted,
  onPause,
  onToggleMute,
  onTouchJumpStart,
  onTouchJumpEnd,
  onTouchDuckStart,
  onTouchDuckEnd,
}: GameHudProps) {
  const p = world.palette;
  const t = getTranslations(language);
  const worldName = t.worlds[world.id].name;
  const formattedScore = String(score).padStart(5, '0');
  const formattedHigh = String(Math.max(highScore, score)).padStart(5, '0');
  const tierLabel = t.hud.tiers[difficultyTier] ?? t.hud.tiers[1];
  const hazardText = hazardAlert !== 'none' ? t.hud.hazards[hazardAlert] : '';
  const modifierBonusPct = computeModifierBonusPct(activeModifiers);
  const isHardcore = activeModifiers.includes('hardcore-zero-error');
  const hasSecondaryAlerts =
    combo > 0 ||
    frenzyPhase !== 'none' ||
    specialEvent.kind !== 'none' ||
    Boolean(hazardText) ||
    modifierBonusPct > 0;

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-6 pt-[max(0.75rem,env(safe-area-inset-top))] pointer-events-none select-none">
      {/* Top Perimeter HUD */}
      <div className="w-full max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Pause, Mute, Mode/World/Speed, Shield */}
          <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto min-w-0">
            <button
              type="button"
              onClick={onPause}
              onTouchStart={(e) => e.stopPropagation()}
              aria-label={t.hud.pauseAria}
              className="inline-flex items-center justify-center min-w-[42px] min-h-[42px] px-2.5 rounded-lg border text-xs font-medium transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: p.uiSurface,
                borderColor: p.uiSurfaceBorder,
                color: p.uiText,
              }}
            >
              <Pause className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              onTouchStart={(e) => e.stopPropagation()}
              aria-label={muted ? t.lobby.unmuteAria : t.lobby.muteAria}
              className="inline-flex items-center justify-center min-w-[42px] min-h-[42px] px-2.5 rounded-lg border text-xs font-medium transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: p.uiSurface,
                borderColor: p.uiSurfaceBorder,
                color: p.uiText,
              }}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Compact mobile mode + speed indicator */}
            <span
              className="sm:hidden inline-flex items-center gap-1.5 text-xs font-mono tabular-nums ml-0.5 truncate"
              style={{ color: p.uiMuted }}
            >
              {mode === 'relay' && (
                <span className="font-sans font-semibold truncate" style={{ color: p.uiAccent }}>
                  {t.hud.relayTag}
                </span>
              )}
              {mode === 'daily' && (
                <span className="font-sans font-semibold truncate" style={{ color: p.uiAccent }}>
                  {t.hud.dailyTag}
                </span>
              )}
              <span className="shrink-0" style={{ color: p.uiText }}>
                {speedMultiplier.toFixed(1)}x
              </span>
            </span>

            {/* Desktop full world & tier readout */}
            <span className="hidden sm:inline text-xs font-medium ml-1 truncate" style={{ color: p.uiMuted }}>
              {mode === 'relay' && (
                <>
                  <span className="font-semibold" style={{ color: p.uiAccent }}>
                    {t.hud.relayTag}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              {mode === 'daily' && (
                <>
                  <span className="font-semibold" style={{ color: p.uiAccent }}>
                    {t.hud.dailyTag}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                </>
              )}
              <span>{worldName}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums" style={{ color: p.uiText }}>
                {speedMultiplier.toFixed(1)}x
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{tierLabel}</span>
            </span>

            {shieldActive && (
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold ml-0.5 sm:ml-1 shrink-0"
                style={{ color: '#0EA5E9' }}
                title={t.hud.shieldTitle}
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.hud.shield}</span>
              </span>
            )}
          </div>

          {/* Right: Run Coins + Classic Tabular Score Counter */}
          <div
            className="font-mono font-bold text-base sm:text-xl tracking-wider tabular-nums flex items-center gap-3 sm:gap-5 shrink-0"
            style={{ color: p.uiText }}
          >
            <span className="inline-flex items-center gap-1 text-sm sm:text-base">
              <CoinIcon size={15} />
              <span>+{runCoins}</span>
            </span>
            <span className="hidden sm:inline" style={{ color: p.uiMuted }}>
              HI {formattedHigh}
            </span>
            <span
              className="transition-opacity duration-150"
              style={{
                color: milestoneActive ? p.uiAccent : p.uiText,
                opacity: milestoneActive ? 1 : 0.95,
              }}
            >
              {formattedScore}
            </span>
          </div>
        </div>

        {/* Dedicated Secondary Row for Transient Alerts (prevents narrow-screen crowding) */}
        {hasSecondaryAlerts && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {combo > 0 && (
              <span className="inline-flex flex-col" style={{ color: '#F59E0B' }}>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums leading-none">
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    ×{combo} {t.hud.nearMissTag}
                  </span>
                </span>
                <span
                  className="mt-1 h-[2px] w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: p.uiSurfaceBorder }}
                >
                  <span
                    className="block h-full transition-none"
                    style={{
                      width: `${Math.round(comboTimerRatio * 100)}%`,
                      backgroundColor: '#F59E0B',
                    }}
                  />
                </span>
              </span>
            )}

            {frenzyPhase !== 'none' && (
              <span className="inline-flex flex-col" style={{ color: '#F59E0B' }}>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums leading-none">
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {frenzyPhase === 'warning'
                      ? t.hud.frenzyWarning
                      : `${t.hud.frenzyActive} #${frenzyWaveCount}`}
                  </span>
                </span>
                <span
                  className="mt-1 h-[2px] w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: p.uiSurfaceBorder }}
                >
                  <span
                    className="block h-full transition-none"
                    style={{
                      width: `${Math.round(frenzyTimerRatio * 100)}%`,
                      backgroundColor: '#F59E0B',
                    }}
                  />
                </span>
              </span>
            )}

            {specialEvent.kind === 'starfall' && specialEvent.phase !== 'none' && (
              <span className="inline-flex flex-col" style={{ color: '#FACC15' }}>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums leading-none">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {specialEvent.phase === 'warning'
                      ? t.hud.starfallWarning
                      : t.hud.starfallActive}
                  </span>
                </span>
                <span
                  className="mt-1 h-[2px] w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: p.uiSurfaceBorder }}
                >
                  <span
                    className="block h-full transition-none"
                    style={{
                      width: `${Math.round(specialEvent.timerRatio * 100)}%`,
                      backgroundColor: '#FACC15',
                    }}
                  />
                </span>
              </span>
            )}

            {specialEvent.kind === 'alpha-boss' && specialEvent.phase !== 'none' && (
              <span className="inline-flex flex-col" style={{ color: '#EF4444' }}>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums leading-none">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {specialEvent.phase === 'warning'
                      ? t.hud.alphaBossWarning
                      : `${t.hud.alphaBossPass(specialEvent.bossPass, specialEvent.bossTotal)} · ${
                          specialEvent.bossLane === 'high'
                            ? t.hud.alphaBossDuck
                            : t.hud.alphaBossJump
                        }`}
                  </span>
                </span>
                <span
                  className="mt-1 h-[2px] w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: p.uiSurfaceBorder }}
                >
                  <span
                    className="block h-full transition-none"
                    style={{
                      width: `${Math.round(specialEvent.timerRatio * 100)}%`,
                      backgroundColor: '#EF4444',
                    }}
                  />
                </span>
              </span>
            )}

            {hazardText && (
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: p.uiAccent }}
              >
                <Wind className="w-3.5 h-3.5 shrink-0" />
                <span>{hazardText}</span>
              </span>
            )}

            {isHardcore && (
              <span
                className="inline-flex items-center gap-1 text-xs font-mono font-bold"
                style={{ color: '#EF4444' }}
              >
                <Skull className="w-3.5 h-3.5 shrink-0" />
                <span>{t.hud.hardcoreTag}</span>
              </span>
            )}

            {modifierBonusPct > 0 && (
              <span
                className="inline-flex items-center text-xs font-mono font-bold tabular-nums"
                style={{ color: p.uiAccent }}
              >
                {t.hud.modifiersHud(modifierBonusPct)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Touch Controls for Mobile & Touch Tablets */}
      <div className="hidden max-sm:flex [@media(pointer:coarse)]:flex items-end justify-between gap-4 w-full pointer-events-auto pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTouchDuckStart();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTouchDuckEnd();
          }}
          onTouchCancel={(e) => {
            e.stopPropagation();
            onTouchDuckEnd();
          }}
          className="min-w-[116px] min-h-[56px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 touch-none select-none"
          style={{
            backgroundColor: p.uiSurface,
            borderColor: p.uiSurfaceBorder,
            color: p.uiText,
          }}
        >
          <ArrowDown className="w-4 h-4 shrink-0" />
          <span>{t.hud.duck}</span>
        </button>

        <button
          type="button"
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTouchJumpStart();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onTouchJumpEnd();
          }}
          onTouchCancel={(e) => {
            e.stopPropagation();
            onTouchJumpEnd();
          }}
          className="min-w-[128px] min-h-[56px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 active:scale-95 touch-none select-none"
          style={{
            backgroundColor: p.uiAccent,
            color: p.uiAccentText,
          }}
        >
          <ArrowUp className="w-4 h-4 shrink-0" />
          <span>{t.hud.jump}</span>
        </button>
      </div>
    </div>
  );
}
