import {
  Volume2,
  VolumeX,
  Play,
  ShoppingBag,
  Award,
  Languages,
  Route,
  MapPin,
  User,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { computeModifierBonusPct } from '../game/modifiers';
import {
  DailyChallengeState,
  GameMode,
  Language,
  RunModifierId,
  TitleId,
  WorldConfig,
  WorldId,
} from '../game/types';
import { WORLDS } from '../game/worlds';
import { CoinIcon } from './CustomizeModal';
import { TitleLockup, WorldEmblem } from './WorldEmblem';

interface LobbyOverlayProps {
  language: Language;
  selectedMode: GameMode;
  selectedWorld: WorldConfig;
  dailyWorld: WorldConfig;
  dailyChallenge: DailyChallengeState;
  selectedTitle: TitleId;
  selectedModifiers: RunModifierId[];
  highScores: Record<WorldId, number>;
  relayHighScore: number;
  hasGhost: boolean;
  totalRuns: number;
  coins: number;
  readyRewards: number;
  shieldCharges: number;
  headStartCharges: number;
  muted: boolean;
  onSelectMode: (mode: GameMode) => void;
  onSelectWorld: (worldId: WorldId) => void;
  onStartRun: () => void;
  onOpenModifiers: () => void;
  onOpenCustomize: () => void;
  onOpenQuests: () => void;
  onOpenProfile: () => void;
  onToggleMute: () => void;
  onToggleLanguage: () => void;
}

export function LobbyOverlay({
  language,
  selectedMode,
  selectedWorld,
  dailyWorld,
  dailyChallenge,
  selectedTitle,
  selectedModifiers,
  highScores,
  relayHighScore,
  hasGhost,
  totalRuns,
  coins,
  readyRewards,
  shieldCharges,
  headStartCharges,
  muted,
  onSelectMode,
  onSelectWorld,
  onStartRun,
  onOpenModifiers,
  onOpenCustomize,
  onOpenQuests,
  onOpenProfile,
  onToggleMute,
  onToggleLanguage,
}: LobbyOverlayProps) {
  const p = selectedWorld.palette;
  const t = getTranslations(language);
  const modifierBonusPct = computeModifierBonusPct(selectedModifiers);
  const activeWorldText = t.worlds[selectedWorld.id];
  const dailyWorldText = t.worlds[dailyWorld.id];
  const activeTitleText = t.titles[selectedTitle];
  const activeBest =
    selectedMode === 'relay'
      ? relayHighScore
      : selectedMode === 'daily'
      ? dailyChallenge.highScore
      : (highScores[selectedWorld.id] ?? 0);
  const modeLabel =
    selectedMode === 'relay'
      ? t.lobby.relayTitle
      : selectedMode === 'daily'
      ? `${t.lobby.dailyTitle} · ${dailyWorldText.name}`
      : activeWorldText.name;

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-6 overflow-y-auto pointer-events-none">
      {/* Top Perimeter Bar (two clean non-overflowing rows on mobile, single row on sm+) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 w-full max-w-6xl mx-auto shrink-0">
        <div className="flex items-center justify-between gap-2 w-full sm:w-auto min-w-0">
          <div
            className="min-w-0 text-xs sm:text-sm font-mono tabular-nums flex items-center gap-x-1.5 sm:gap-x-2 pointer-events-auto"
            style={{ color: p.uiMuted }}
          >
            <span className="truncate font-sans font-medium" style={{ color: p.uiText }}>
              {modeLabel}
            </span>
            <span className="shrink-0" aria-hidden="true">
              ·
            </span>
            <span className="whitespace-nowrap shrink-0">
              <span className="hidden sm:inline">{t.lobby.best} </span>
              {String(activeBest).padStart(5, '0')}
            </span>
            <span className="shrink-0" aria-hidden="true">
              ·
            </span>
            <span
              className="inline-flex items-center gap-1 sm:gap-1.5 font-bold whitespace-nowrap shrink-0"
              style={{ color: p.uiText }}
            >
              <CoinIcon size={14} />
              <span>{coins}</span>
            </span>
            <span className="hidden lg:inline shrink-0" aria-hidden="true">
              ·
            </span>
            <span
              className="hidden lg:inline font-sans font-semibold truncate"
              style={{ color: p.uiAccent }}
            >
              {activeTitleText.name}
            </span>
          </div>

          {/* Mobile compact Language + Mute controls in top-right */}
          <div className="flex sm:hidden items-center gap-1.5 pointer-events-auto shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={t.switchAria}
              className="inline-flex items-center justify-center gap-1 min-w-[42px] min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-semibold border active:scale-95 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: p.uiSurface,
                borderColor: p.uiSurfaceBorder,
                color: p.uiText,
              }}
            >
              <span>{t.switchLabel}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? t.lobby.unmuteAria : t.lobby.muteAria}
              className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] px-2 rounded-lg border active:scale-95 cursor-pointer"
              style={{
                backgroundColor: p.uiSurface,
                borderColor: p.uiSurfaceBorder,
                color: p.uiText,
              }}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Actions: 3 equal ergonomic buttons on mobile, full action bar on sm+ */}
        <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:flex sm:items-center pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[40px] px-2 sm:px-3.5 py-2 rounded-lg text-xs font-semibold border transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <User className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiAccent }} />
            <span className="truncate">{t.lobby.profile}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQuests}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[40px] px-2 sm:px-3.5 py-2 rounded-lg text-xs font-semibold border transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: readyRewards > 0 ? p.uiAccent : p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <Award className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiAccent }} />
            <span className="truncate">
              {readyRewards > 0 ? `${t.lobby.quests} (${readyRewards})` : t.lobby.quests}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[40px] px-2 sm:px-3.5 py-2 rounded-lg text-xs font-semibold border transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiAccent }} />
            <span className="truncate">{t.lobby.shop}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t.switchAria}
            title={t.switchAria}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <Languages className="w-3.5 h-3.5" style={{ color: p.uiAccent }} />
            <span>{t.switchLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.lobby.unmuteAria : t.lobby.muteAria}
            className="hidden sm:inline-flex items-center gap-2 min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium border transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? t.lobby.muted : t.lobby.soundOn}</span>
          </button>
        </div>
      </div>

      {/* Top breathing room before title */}
      <div className="flex-[0.3] min-h-[10px] sm:min-h-[18px]" aria-hidden="true" />

      {/* Title Lockup */}
      <div className="flex flex-col items-center max-w-5xl w-full mx-auto shrink-0">
        <TitleLockup
          textColor={p.uiText}
          mutedColor={p.uiMuted}
          accentColor={p.uiAccent}
          title={t.appTitle}
          subtitle={t.appSubtitle}
        />
      </div>

      {/* Breathing room that lowers the race choices without covering Tino's runway */}
      <div className="flex-[0.55] min-h-[18px] sm:min-h-[32px]" aria-hidden="true" />

      {/* Race Choices: Mode Switch & World Cards */}
      <div className="flex flex-col items-center max-w-5xl w-full mx-auto shrink-0">
        {/* Mode Switch: Single Biome vs Tour du Monde Relay vs Daily Challenge */}
        <div
          className="inline-flex flex-wrap justify-center items-center gap-1 p-1 rounded-lg border pointer-events-auto max-w-full"
          style={{
            backgroundColor: p.uiSurface,
            borderColor: p.uiSurfaceBorder,
          }}
        >
          <button
            type="button"
            onClick={() => onSelectMode('world')}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: selectedMode === 'world' ? p.uiAccent : 'transparent',
              color: selectedMode === 'world' ? p.uiAccentText : p.uiMuted,
            }}
          >
            <MapPin className="w-3.5 h-3.5 hidden sm:inline" />
            <span>{t.lobby.modeSolo}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('relay')}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums"
            style={{
              backgroundColor: selectedMode === 'relay' ? p.uiAccent : 'transparent',
              color: selectedMode === 'relay' ? p.uiAccentText : p.uiMuted,
            }}
          >
            <Route className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="font-sans">{t.lobby.modeRelay}</span>
            <span className="hidden sm:inline opacity-80">
              · {String(relayHighScore).padStart(5, '0')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('daily')}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap font-mono tabular-nums"
            style={{
              backgroundColor: selectedMode === 'daily' ? p.uiAccent : 'transparent',
              color: selectedMode === 'daily' ? p.uiAccentText : p.uiMuted,
            }}
          >
            <Calendar className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="font-sans">{t.lobby.modeDaily}</span>
            <span className="hidden sm:inline opacity-80">
              · {String(dailyChallenge.highScore).padStart(5, '0')}
            </span>
          </button>
        </div>

        {/* World Selector: Snap-scroll strip on mobile so Start CTA stays above the fold; Grid on sm+ */}
        <div
          className="mt-3 sm:mt-3.5 w-full pointer-events-auto"
          role="radiogroup"
          aria-label={t.lobby.selectBiomeAria}
        >
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pt-1.5 pb-2 px-1 -mx-1 sm:pt-0 sm:pb-0 sm:px-0 sm:mx-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-3 sm:overflow-visible">
            {WORLDS.map((world, idx) => {
              const isSelected =
                selectedMode === 'world'
                  ? world.id === selectedWorld.id
                  : selectedMode === 'daily'
                  ? world.id === dailyWorld.id
                  : idx === 0;
              const best = highScores[world.id] ?? 0;
              const wt = t.worlds[world.id];
              const cardBorderColor =
                selectedMode === 'relay'
                  ? p.uiAccent
                  : isSelected
                  ? p.uiAccent
                  : p.uiSurfaceBorder;
              const cardOpacity =
                selectedMode === 'relay' ? 0.92 : selectedMode === 'daily' && !isSelected ? 0.5 : 1;

              return (
                <button
                  key={world.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    if (selectedMode !== 'world') {
                      onSelectMode('world');
                    }
                    onSelectWorld(world.id);
                  }}
                  className="group text-left rounded-xl p-2.5 sm:p-3 border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 min-h-[44px] w-[44vw] min-w-[144px] max-w-[172px] shrink-0 snap-start sm:w-auto sm:min-w-0 sm:max-w-none"
                  style={{
                    backgroundColor: p.uiSurface,
                    borderColor: cardBorderColor,
                    opacity: cardOpacity,
                    boxShadow: isSelected
                      ? `inset 0 0 0 1px ${p.uiAccent}, 0 6px 16px -6px rgba(0,0,0,0.18)`
                      : '0 2px 6px -2px rgba(0,0,0,0.08)',
                    transform:
                      selectedMode !== 'relay' && isSelected ? 'translateY(-2px)' : 'translateY(0)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <WorldEmblem worldId={world.id} />
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{ color: isSelected ? p.uiAccent : p.uiMuted }}
                    >
                      {selectedMode === 'relay'
                        ? `#${idx + 1}`
                        : selectedMode === 'daily'
                        ? isSelected
                          ? String(dailyChallenge.highScore).padStart(5, '0')
                          : '—'
                        : String(best).padStart(5, '0')}
                    </span>
                  </div>

                  <div className="mt-2">
                    <div
                      className="text-[13px] sm:text-sm font-semibold leading-tight truncate"
                      style={{ color: p.uiText }}
                    >
                      {wt.name}
                    </div>
                    <div
                      className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs leading-snug truncate"
                      style={{ color: p.uiMuted }}
                    >
                      {wt.trait}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Open Canvas Corridor for Running Dino (Tino stays clearly visible on the horizon line) */}
      <div className="flex-1 min-h-[68px] sm:min-h-[84px]" aria-hidden="true" />

      {/* Lower Ground Zone: Obstacle Summary + Start Run CTA + Controls Footer */}
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center gap-2 sm:gap-2.5 shrink-0 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        <p
          className="text-[11px] sm:text-xs font-medium text-center max-w-xl leading-snug px-2"
          style={{ color: p.uiText, opacity: 0.85 }}
        >
          {selectedMode === 'relay'
            ? t.lobby.relaySummary
            : selectedMode === 'daily'
            ? t.lobby.dailySummary(dailyWorldText.name, dailyChallenge.dateKey)
            : activeWorldText.hazardSummary}
        </p>

        <div className="pointer-events-auto flex items-center justify-center gap-2 w-full max-w-md sm:w-auto">
          <button
            type="button"
            onClick={onStartRun}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[44px] px-5 sm:px-7 py-2.5 rounded-lg font-display text-sm sm:text-base tracking-wide transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: p.uiAccent,
              color: p.uiAccentText,
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t.lobby.startRun}</span>
          </button>

          <button
            type="button"
            onClick={onOpenModifiers}
            className="inline-flex items-center justify-center gap-1.5 min-h-[46px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-lg border text-xs font-semibold transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: p.uiSurface,
              borderColor: modifierBonusPct > 0 ? '#F59E0B' : p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <SlidersHorizontal
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: modifierBonusPct > 0 ? '#F59E0B' : p.uiAccent }}
            />
            <span className={modifierBonusPct > 0 ? 'hidden sm:inline' : ''}>
              {t.lobby.modifiersBtn}
            </span>
            {modifierBonusPct > 0 && (
              <span className="font-mono font-bold tabular-nums" style={{ color: '#F59E0B' }}>
                +{modifierBonusPct}%
              </span>
            )}
          </button>
        </div>

        <div
          className="w-full flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-center"
          style={{ color: p.uiMuted }}
        >
          <span className="hidden sm:inline">{t.lobby.controlsHint}</span>
          <span className="sm:hidden">{t.lobby.mobileControlsHint}</span>
          {totalRuns > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {totalRuns} {t.lobby.runs}
              </span>
            </>
          )}
          {hasGhost && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold" style={{ color: '#0EA5E9' }}>
                {t.lobby.ghostReady}
              </span>
            </>
          )}
          {shieldCharges > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold" style={{ color: p.uiAccent }}>
                {shieldCharges} {t.lobby.shield}
              </span>
            </>
          )}
          {headStartCharges > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold" style={{ color: p.uiAccent }}>
                {headStartCharges} {t.lobby.boost}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
