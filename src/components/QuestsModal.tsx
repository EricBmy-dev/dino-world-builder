import { useState } from 'react';
import { Award, Check, Target, X } from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { ACHIEVEMENTS, getUnlockedCosmeticCount } from '../game/quests';
import {
  AchievementId,
  AchievementProgress,
  DailyQuestState,
  HatId,
  Language,
  LifetimeStats,
  SkinId,
  TrailId,
  WorldConfig,
} from '../game/types';
import { CoinIcon } from './CustomizeModal';

interface QuestsModalProps {
  language: Language;
  world: WorldConfig;
  coins: number;
  dailyState: DailyQuestState;
  lifetimeStats: LifetimeStats;
  totalRuns: number;
  unlockedSkins: SkinId[];
  unlockedHats: HatId[];
  unlockedTrails?: TrailId[];
  achievements: Record<AchievementId, AchievementProgress>;
  onClose: () => void;
  onClaimQuest: (questId: string) => void;
  onClaimAchievement: (achievementId: AchievementId) => void;
  onClaimAll: () => void;
}

export function QuestsModal({
  language,
  world,
  coins,
  dailyState,
  lifetimeStats,
  totalRuns,
  unlockedSkins,
  unlockedHats,
  unlockedTrails = [],
  achievements,
  onClose,
  onClaimQuest,
  onClaimAchievement,
  onClaimAll,
}: QuestsModalProps) {
  const [tab, setTab] = useState<'daily' | 'achievements'>('daily');
  const p = world.palette;
  const t = getTranslations(language);

  const readyDailyCount = dailyState.quests.filter(
    (q) => q.progress >= q.target && !q.claimed
  ).length;
  const readyAchCount = ACHIEVEMENTS.filter(
    (a) => achievements[a.id]?.unlocked && !achievements[a.id]?.claimed
  ).length;
  const totalReady = readyDailyCount + readyAchCount;
  const cosmeticCount = getUnlockedCosmeticCount(unlockedSkins, unlockedHats, unlockedTrails);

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
        aria-labelledby="quests-title"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div className="min-w-0">
            <h2 id="quests-title" className="font-display text-lg sm:text-xl tracking-tight truncate">
              {t.quests.title}
            </h2>
            <p className="mt-0.5 text-xs font-mono tabular-nums truncate" style={{ color: p.uiMuted }}>
              {t.quests.dailyReset} · {dailyState.dateKey}
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              className="inline-flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums"
              style={{ color: p.uiText }}
            >
              <CoinIcon size={16} />
              <span>{coins}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.quests.closeAria}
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

        {/* Subheader Tabs + Claim All */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-4 py-3 sm:px-5 sm:py-3.5 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div
            className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 rounded-lg border"
            style={{ borderColor: p.uiSurfaceBorder }}
          >
            <button
              type="button"
              onClick={() => setTab('daily')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'daily' ? p.uiAccent : 'transparent',
                color: tab === 'daily' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <Target className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t.quests.tabDaily}
                {readyDailyCount > 0 ? ` (${readyDailyCount})` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab('achievements')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5"
              style={{
                backgroundColor: tab === 'achievements' ? p.uiAccent : 'transparent',
                color: tab === 'achievements' ? p.uiAccentText : p.uiMuted,
              }}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t.quests.tabAchievements}
                {readyAchCount > 0 ? ` (${readyAchCount})` : ''}
              </span>
            </button>
          </div>

          {totalReady > 0 && (
            <button
              type="button"
              onClick={onClaimAll}
              className="w-full sm:w-auto min-h-[40px] sm:min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: p.uiAccent,
                color: p.uiAccentText,
              }}
            >
              {t.quests.claimAll} ({totalReady})
            </button>
          )}
        </div>

        {/* Content List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          {tab === 'daily' ? (
            dailyState.quests.map((quest) => {
              const isComplete = quest.progress >= quest.target;
              const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
              const targetWorldName = quest.targetWorldId
                ? t.worlds[quest.targetWorldId]?.name
                : undefined;

              return (
                <div
                  key={quest.id}
                  className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{
                    borderColor: isComplete && !quest.claimed ? p.uiAccent : p.uiSurfaceBorder,
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold truncate">
                        {t.questTitle(quest, targetWorldName)}
                      </h3>
                      <span
                        className="font-mono text-xs tabular-nums shrink-0"
                        style={{ color: p.uiMuted }}
                      >
                        {quest.progress} / {quest.target}
                      </span>
                    </div>

                    <p className="mt-1 text-xs" style={{ color: p.uiMuted }}>
                      {t.questDesc(quest, targetWorldName)}
                    </p>

                    <div
                      className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: p.uiSurfaceBorder }}
                    >
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isComplete ? p.uiAccent : p.uiMuted,
                        }}
                      />
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center justify-end">
                    {quest.claimed ? (
                      <span
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold whitespace-nowrap"
                        style={{ color: p.uiMuted }}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.quests.claimed}</span>
                      </span>
                    ) : isComplete ? (
                      <button
                        type="button"
                        onClick={() => onClaimQuest(quest.id)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap font-mono tabular-nums"
                        style={{
                          backgroundColor: p.uiAccent,
                          color: p.uiAccentText,
                        }}
                      >
                        <CoinIcon size={13} />
                        <span>
                          {t.quests.claim} +{quest.reward}
                        </span>
                      </button>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-mono tabular-nums whitespace-nowrap"
                        style={{ color: p.uiMuted }}
                      >
                        <CoinIcon size={13} />
                        <span>+{quest.reward}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((ach) => {
                const status = achievements[ach.id] ?? { unlocked: false, claimed: false };
                const currentVal = Math.min(
                  ach.target,
                  ach.getValue(lifetimeStats, totalRuns, cosmeticCount)
                );
                const displayVal = status.unlocked ? ach.target : currentVal;
                const pct = Math.min(100, Math.round((displayVal / ach.target) * 100));
                const achText = t.achievements[ach.id];

                return (
                  <div
                    key={ach.id}
                    className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                    style={{
                      borderColor:
                        status.unlocked && !status.claimed ? p.uiAccent : p.uiSurfaceBorder,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold truncate">{achText.name}</h3>
                        <span
                          className="font-mono text-xs tabular-nums shrink-0"
                          style={{ color: p.uiMuted }}
                        >
                          {displayVal}/{ach.target}
                        </span>
                      </div>

                      <p className="mt-1 text-xs leading-snug" style={{ color: p.uiMuted }}>
                        {achText.description}
                      </p>

                      <div
                        className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden"
                        style={{ backgroundColor: p.uiSurfaceBorder }}
                      >
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: status.unlocked ? p.uiAccent : p.uiMuted,
                          }}
                        />
                      </div>
                    </div>

                    <div
                      className="pt-2 border-t flex items-center justify-between"
                      style={{ borderColor: p.uiSurfaceBorder }}
                    >
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums"
                        style={{ color: p.uiText }}
                      >
                        <CoinIcon size={13} />
                        <span>+{ach.reward}</span>
                      </span>

                      {status.claimed ? (
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold"
                          style={{ color: p.uiMuted }}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.quests.claimed}</span>
                        </span>
                      ) : status.unlocked ? (
                        <button
                          type="button"
                          onClick={() => onClaimAchievement(ach.id)}
                          className="min-h-[34px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                          style={{
                            backgroundColor: p.uiAccent,
                            color: p.uiAccentText,
                          }}
                        >
                          {t.quests.claim}
                        </button>
                      ) : (
                        <span className="text-xs" style={{ color: p.uiMuted }}>
                          {t.quests.locked}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
