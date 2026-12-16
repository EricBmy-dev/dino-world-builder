import { useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  Crown,
  Download,
  HardDrive,
  Lock,
  Pencil,
  RotateCcw,
  Route,
  Trophy,
  Upload,
  User,
  X,
} from 'lucide-react';
import { DINO_HATS, DINO_SKINS, DINO_TRAILS } from '../game/cosmetics';
import { getTranslations } from '../game/i18n';
import { ACHIEVEMENTS } from '../game/quests';
import { exportProgressJson, parseImportedProgressJson } from '../game/storage';
import { RUNNER_TITLES } from '../game/titles';
import {
  AchievementId,
  AchievementProgress,
  DailyChallengeState,
  GhostSample,
  HatId,
  Language,
  LifetimeStats,
  SavedProgress,
  SkinId,
  TitleId,
  TrailId,
  WorldConfig,
  WorldId,
} from '../game/types';
import { WORLDS } from '../game/worlds';
import { CoinIcon, DinoPreviewSvg } from './CustomizeModal';
import { WorldEmblem } from './WorldEmblem';

interface ProfileModalProps {
  language: Language;
  world: WorldConfig;
  playerName: string;
  profileCreatedAt: string;
  coins: number;
  selectedSkin: SkinId;
  selectedHat: HatId;
  selectedTrail: TrailId;
  selectedTitle: TitleId;
  hatTints: Partial<Record<HatId, string>>;
  unlockedSkins: SkinId[];
  unlockedHats: HatId[];
  unlockedTrails: TrailId[];
  unlockedTitles: TitleId[];
  highScores: Record<WorldId, number>;
  relayHighScore: number;
  dailyChallenge: DailyChallengeState;
  dailyWorld: WorldConfig;
  ghostRuns: Partial<Record<string, GhostSample[]>>;
  totalRuns: number;
  lifetimeStats: LifetimeStats;
  achievements: Record<AchievementId, AchievementProgress>;
  fullProgressSnapshot: () => SavedProgress;
  onUpdatePlayerName: (name: string) => void;
  onSelectTitle: (titleId: TitleId) => void;
  onImportSave: (imported: SavedProgress) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function ProfileModal({
  language,
  world,
  playerName,
  profileCreatedAt,
  coins,
  selectedSkin,
  selectedHat,
  selectedTrail,
  selectedTitle,
  hatTints,
  unlockedSkins,
  unlockedHats,
  unlockedTrails,
  unlockedTitles,
  highScores,
  relayHighScore,
  dailyChallenge,
  dailyWorld,
  ghostRuns,
  totalRuns,
  lifetimeStats,
  achievements,
  fullProgressSnapshot,
  onUpdatePlayerName,
  onSelectTitle,
  onImportSave,
  onResetProgress,
  onClose,
}: ProfileModalProps) {
  const [tab, setTab] = useState<'overview' | 'records' | 'titles' | 'save'>('overview');
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(playerName);
  const [saveNotice, setSaveNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const p = world.palette;
  const t = getTranslations(language);
  const displayName = playerName.trim() || t.profile.defaultName;
  const equippedTitleText = t.titles[selectedTitle];

  const unlockedAchCount = ACHIEVEMENTS.filter((a) => achievements[a.id]?.unlocked).length;
  const extraHatsTotal = DINO_HATS.filter((h) => h.id !== 'none').length;
  const unlockedExtraHats = unlockedHats.filter((h) => h !== 'none').length;
  const extraTrailsTotal = DINO_TRAILS.filter((tr) => tr.id !== 'none').length;
  const unlockedExtraTrails = unlockedTrails.filter((tr) => tr !== 'none').length;
  const unlockedCosmeticsTotal =
    unlockedSkins.filter((s) => s !== 'biome-classic').length +
    unlockedExtraHats +
    unlockedExtraTrails;

  const progressBars = [
    {
      label: t.profile.skinsLabel,
      current: unlockedSkins.length,
      total: DINO_SKINS.length,
    },
    {
      label: t.profile.hatsLabel,
      current: unlockedExtraHats,
      total: extraHatsTotal,
    },
    {
      label: t.profile.trailsLabel,
      current: unlockedExtraTrails,
      total: extraTrailsTotal,
    },
    {
      label: t.profile.achievementsLabel,
      current: unlockedAchCount,
      total: ACHIEVEMENTS.length,
    },
    {
      label: t.profile.biomesExplored,
      current: lifetimeStats.worldsPlayed.length,
      total: WORLDS.length,
    },
  ];

  const handleSaveName = () => {
    onUpdatePlayerName(draftName.trim().slice(0, 24));
    setEditingName(false);
  };

  const handleExport = () => {
    const snapshot = fullProgressSnapshot();
    const json = exportProgressJson(snapshot);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dino-offline-save-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseImportedProgressJson(content);
      if (!parsed) {
        setSaveNotice({ kind: 'err', text: t.profile.importError });
        return;
      }
      onImportSave(parsed);
      setDraftName(parsed.playerName);
      setConfirmReset(false);
      setSaveNotice({ kind: 'ok', text: t.profile.importSuccess });
    };
    reader.onerror = () => {
      setSaveNotice({ kind: 'err', text: t.profile.importError });
    };
    reader.readAsText(file);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-black/45">
      <div
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: p.uiSurface,
          borderColor: p.uiSurfaceBorder,
          color: p.uiText,
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
      >
        {/* Header with Avatar + Editable Local Name */}
        <div
          className="flex items-center justify-between gap-2.5 sm:gap-4 px-4 py-3 sm:px-5 sm:py-4 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
            <div
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden"
              style={{ borderColor: p.uiSurfaceBorder }}
            >
              <div className="scale-[0.54] sm:scale-[0.72] origin-center">
                <DinoPreviewSvg
                  world={world}
                  skinId={selectedSkin}
                  hatId={selectedHat}
                  trailId={selectedTrail}
                  hatTint={hatTints[selectedHat] ?? null}
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              {editingName ? (
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    autoFocus
                    placeholder={t.profile.namePlaceholder}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') {
                        setDraftName(playerName);
                        setEditingName(false);
                      }
                    }}
                    className="h-9 px-2.5 rounded-lg border text-sm font-semibold bg-transparent focus:outline-none flex-1 min-w-[120px] max-w-[180px]"
                    style={{
                      borderColor: p.uiAccent,
                      color: p.uiText,
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: p.uiAccent,
                      color: p.uiAccentText,
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.profile.saveName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(playerName);
                      setEditingName(false);
                    }}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderColor: p.uiSurfaceBorder,
                      color: p.uiMuted,
                    }}
                  >
                    {t.profile.cancelEdit}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2
                    id="profile-title"
                    className="font-display text-lg sm:text-xl tracking-tight truncate"
                  >
                    {displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(playerName);
                      setEditingName(true);
                    }}
                    aria-label={t.profile.editName}
                    title={t.profile.editName}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-transform duration-150 active:scale-95 cursor-pointer shrink-0"
                    style={{
                      borderColor: p.uiSurfaceBorder,
                      color: p.uiMuted,
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <p
                className="mt-1 text-[11px] sm:text-xs font-mono tabular-nums flex items-center flex-wrap gap-x-1.5 sm:gap-x-2"
                style={{ color: p.uiMuted }}
              >
                <span className="font-sans font-semibold" style={{ color: p.uiAccent }}>
                  {equippedTitleText.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.profile.memberSince(profileCreatedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>{t.profile.runsSummary(totalRuns)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="hidden sm:inline-flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums"
              style={{ color: p.uiText }}
            >
              <CoinIcon size={16} />
              <span>{coins}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.profile.closeAria}
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border transition-transform duration-150 active:scale-95 cursor-pointer"
              style={{
                borderColor: p.uiSurfaceBorder,
                color: p.uiText,
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subheader Tabs */}
        <div
          className="px-4 py-2.5 sm:px-5 sm:py-3 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div
            className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 rounded-lg border"
            style={{ borderColor: p.uiSurfaceBorder }}
          >
            <button
              type="button"
              onClick={() => setTab('overview')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'overview' ? p.uiAccent : 'transparent',
                color: tab === 'overview' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.profile.tabOverview}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('records')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'records' ? p.uiAccent : 'transparent',
                color: tab === 'records' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.profile.tabRecords}</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('titles')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'titles' ? p.uiAccent : 'transparent',
                color: tab === 'titles' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t.profile.tabTitles} ({unlockedTitles.length}/{RUNNER_TITLES.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('save')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'save' ? p.uiAccent : 'transparent',
                color: tab === 'save' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.profile.tabSave}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'overview' && (
            <div className="space-y-5">
              {/* Primary 4 KPI Grid */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pb-4 sm:pb-5 border-b"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div className="rounded-lg border p-3 sm:p-3.5" style={{ borderColor: p.uiSurfaceBorder }}>
                  <div className="text-[11px] sm:text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.bestScore}
                  </div>
                  <div
                    className="mt-1 sm:mt-1.5 font-mono font-bold text-lg sm:text-xl tabular-nums"
                    style={{ color: p.uiAccent }}
                  >
                    {String(lifetimeStats.bestSingleScore).padStart(5, '0')}
                  </div>
                </div>

                <div className="rounded-lg border p-3 sm:p-3.5" style={{ borderColor: p.uiSurfaceBorder }}>
                  <div className="text-[11px] sm:text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.totalRuns}
                  </div>
                  <div className="mt-1 sm:mt-1.5 font-mono font-bold text-lg sm:text-xl tabular-nums">
                    {totalRuns.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-lg border p-3 sm:p-3.5" style={{ borderColor: p.uiSurfaceBorder }}>
                  <div className="text-[11px] sm:text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.totalScore}
                  </div>
                  <div className="mt-1 sm:mt-1.5 font-mono font-bold text-lg sm:text-xl tabular-nums">
                    {lifetimeStats.totalScore.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-lg border p-3 sm:p-3.5" style={{ borderColor: p.uiSurfaceBorder }}>
                  <div className="text-[11px] sm:text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.totalCoinsEarned}
                  </div>
                  <div className="mt-1 sm:mt-1.5 font-mono font-bold text-lg sm:text-xl tabular-nums inline-flex items-center gap-1.5">
                    <CoinIcon size={15} />
                    <span>{lifetimeStats.totalCoinsEarned.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Career Precision & Gameplay Breakdown */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-4 pb-5 border-b"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.obstaclesCleared}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalObstaclesCleared.toLocaleString()}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.trackCoins}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalTrackCoins.toLocaleString()}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.nearMisses}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalNearMisses.toLocaleString()}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.bestCombo}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    ×{lifetimeStats.bestCombo}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.peakSpeed}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.peakMultiplier.toFixed(1)}×
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.relayRuns}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.relayRuns}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.frenziesCleared}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalFrenziesCleared}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.ghostsBeaten}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalGhostsBeaten}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.eventsCleared}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {Math.max(0, (lifetimeStats.totalEventsCleared ?? 0) - (lifetimeStats.totalBossesDefeated ?? 0))}
                  </div>
                </div>

                <div>
                  <div className="text-xs" style={{ color: p.uiMuted }}>
                    {t.profile.bossesDefeated}
                  </div>
                  <div className="mt-1 font-mono font-bold text-base tabular-nums">
                    {lifetimeStats.totalBossesDefeated ?? 0}
                  </div>
                </div>
              </div>

              {/* Collection & Exploration Progress Bars */}
              <div>
                <h3 className="text-xs font-semibold mb-3" style={{ color: p.uiMuted }}>
                  {t.profile.collectionTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {progressBars.map((item) => {
                    const pct =
                      item.total > 0
                        ? Math.min(100, Math.round((item.current / item.total) * 100))
                        : 0;
                    return (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">{item.label}</span>
                          <span
                            className="font-mono tabular-nums font-semibold"
                            style={{ color: p.uiMuted }}
                          >
                            {item.current} / {item.total}
                          </span>
                        </div>
                        <div
                          className="h-2 rounded-full overflow-hidden"
                          style={{ backgroundColor: p.uiSurfaceBorder }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: p.uiAccent,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'records' && (
            <div className="space-y-3">
              {/* Tour du Monde Relay Record Row */}
              <div
                className="flex items-center justify-between gap-4 rounded-xl border p-4"
                style={{
                  borderColor: relayHighScore > 0 ? p.uiAccent : p.uiSurfaceBorder,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0"
                    style={{ borderColor: p.uiSurfaceBorder }}
                  >
                    <Route className="w-5 h-5" style={{ color: p.uiAccent }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{t.profile.relayTitle}</div>
                    <div className="text-xs truncate" style={{ color: p.uiMuted }}>
                      {t.profile.relayDesc} · {t.profile.runsCount(lifetimeStats.relayRuns)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className="font-mono font-bold text-lg tabular-nums"
                    style={{ color: relayHighScore > 0 ? p.uiAccent : p.uiText }}
                  >
                    {String(relayHighScore).padStart(5, '0')}
                  </div>
                  <div
                    className="text-xs font-mono"
                    style={{
                      color: (ghostRuns.relay?.length ?? 0) >= 2 ? '#0EA5E9' : p.uiMuted,
                    }}
                  >
                    {(ghostRuns.relay?.length ?? 0) >= 2
                      ? t.profile.ghostSaved
                      : t.profile.noGhost}
                  </div>
                </div>
              </div>

              {/* Today's Daily Challenge Record Row */}
              <div
                className="flex items-center justify-between gap-4 rounded-xl border p-4"
                style={{
                  borderColor: dailyChallenge.highScore > 0 ? p.uiAccent : p.uiSurfaceBorder,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0"
                    style={{ borderColor: p.uiSurfaceBorder }}
                  >
                    <Calendar className="w-5 h-5" style={{ color: p.uiAccent }} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{t.profile.dailyRecordTitle}</div>
                    <div className="text-xs truncate" style={{ color: p.uiMuted }}>
                      {t.profile.dailyDesc(dailyChallenge.dateKey, t.worlds[dailyWorld.id].name)} ·{' '}
                      {t.profile.runsCount(dailyChallenge.runs)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className="font-mono font-bold text-lg tabular-nums"
                    style={{ color: dailyChallenge.highScore > 0 ? p.uiAccent : p.uiText }}
                  >
                    {String(dailyChallenge.highScore).padStart(5, '0')}
                  </div>
                  <div
                    className="text-xs font-mono"
                    style={{
                      color: (ghostRuns.daily?.length ?? 0) >= 2 ? '#0EA5E9' : p.uiMuted,
                    }}
                  >
                    {(ghostRuns.daily?.length ?? 0) >= 2
                      ? t.profile.ghostSaved
                      : t.profile.noGhost}
                  </div>
                </div>
              </div>

              {/* Per-World Records */}
              {WORLDS.map((w) => {
                const wt = t.worlds[w.id];
                const best = highScores[w.id] ?? 0;
                const runs = lifetimeStats.worldRuns[w.id] ?? 0;
                const hasWorldGhost = (ghostRuns[w.id]?.length ?? 0) >= 2;

                return (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-4 rounded-xl border p-4"
                    style={{ borderColor: p.uiSurfaceBorder }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <WorldEmblem worldId={w.id} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{wt.name}</div>
                        <div className="text-xs truncate" style={{ color: p.uiMuted }}>
                          {wt.trait} · {t.profile.runsCount(runs)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-lg tabular-nums">
                        {String(best).padStart(5, '0')}
                      </div>
                      <div
                        className="text-xs font-mono"
                        style={{ color: hasWorldGhost ? '#0EA5E9' : p.uiMuted }}
                      >
                        {hasWorldGhost ? t.profile.ghostSaved : t.profile.noGhost}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'titles' && (
            <div className="space-y-3">
              {RUNNER_TITLES.map((def) => {
                const isUnlocked = unlockedTitles.includes(def.id);
                const isEquipped = selectedTitle === def.id;
                const titleText = t.titles[def.id];
                const rawVal = def.getValue(lifetimeStats, totalRuns, unlockedCosmeticsTotal);
                const targetVal = Math.max(1, def.target);
                const clamped = isUnlocked ? targetVal : Math.min(targetVal, rawVal);
                const pct = Math.min(100, Math.round((clamped / targetVal) * 100));

                return (
                  <div
                    key={def.id}
                    className="rounded-xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                    style={{
                      borderColor: isEquipped ? p.uiAccent : p.uiSurfaceBorder,
                      opacity: isUnlocked ? 1 : 0.85,
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Crown
                          className="w-4 h-4 shrink-0"
                          style={{ color: isUnlocked ? p.uiAccent : p.uiMuted }}
                        />
                        <span className="text-sm font-semibold truncate">{titleText.name}</span>
                      </div>
                      <p className="mt-1 text-xs" style={{ color: p.uiMuted }}>
                        {titleText.description}
                      </p>

                      {def.target > 0 && (
                        <div className="mt-2.5 flex items-center gap-3">
                          <div
                            className="flex-1 h-1.5 rounded-full overflow-hidden max-w-[200px]"
                            style={{ backgroundColor: p.uiSurfaceBorder }}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-200"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: p.uiAccent,
                              }}
                            />
                          </div>
                          <span
                            className="font-mono text-xs tabular-nums"
                            style={{ color: p.uiMuted }}
                          >
                            {clamped} / {targetVal}
                          </span>
                        </div>
                      )}
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        disabled={isEquipped}
                        onClick={() => onSelectTitle(def.id)}
                        className="min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-transform duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default"
                        style={{
                          backgroundColor: isEquipped ? p.uiSurfaceBorder : p.uiAccent,
                          color: isEquipped ? p.uiText : p.uiAccentText,
                        }}
                      >
                        {isEquipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.profile.equippedTitle}</span>
                          </>
                        ) : (
                          <span>{t.profile.equipTitle}</span>
                        )}
                      </button>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-medium shrink-0"
                        style={{ color: p.uiMuted }}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t.profile.titleLocked}</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'save' && (
            <div className="space-y-5">
              <div className="rounded-xl border p-4" style={{ borderColor: p.uiSurfaceBorder }}>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <User className="w-4 h-4" style={{ color: p.uiAccent }} />
                  <span>{t.profile.saveTitle}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                  {t.profile.saveDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: p.uiAccent,
                      color: p.uiAccentText,
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.profile.exportBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-4 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                    style={{
                      borderColor: p.uiSurfaceBorder,
                      color: p.uiText,
                    }}
                  >
                    <Upload className="w-3.5 h-3.5" style={{ color: p.uiAccent }} />
                    <span>{t.profile.importBtn}</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {saveNotice && (
                  <p
                    className="mt-3 text-xs font-medium"
                    style={{ color: saveNotice.kind === 'ok' ? '#10B981' : '#EF4444' }}
                  >
                    {saveNotice.text}
                  </p>
                )}
              </div>

              <div className="rounded-xl border p-4" style={{ borderColor: p.uiSurfaceBorder }}>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[40px] px-4 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                    style={{
                      borderColor: '#EF4444',
                      color: '#EF4444',
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.profile.resetBtn}</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs font-medium" style={{ color: '#EF4444' }}>
                      {t.profile.resetPrompt}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onResetProgress();
                          setDraftName('');
                          setConfirmReset(false);
                          setSaveNotice({ kind: 'ok', text: t.profile.resetDone });
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                        style={{
                          backgroundColor: '#EF4444',
                          color: '#FFFFFF',
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.profile.resetConfirmBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap"
                        style={{
                          borderColor: p.uiSurfaceBorder,
                          color: p.uiText,
                        }}
                      >
                        {t.profile.cancelEdit}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
