import {
  AchievementId,
  AchievementProgress,
  DailyQuestProgress,
  DailyQuestState,
  HatId,
  LifetimeStats,
  RunStats,
  SkinId,
  TrailId,
  WorldId,
} from './types';
import { WORLD_MAP, WORLDS } from './worlds';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  reward: number;
  getValue: (stats: LifetimeStats, totalRuns: number, cosmeticCount: number) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-run',
    title: 'First Steps',
    description: 'Complete your first run in any world',
    target: 1,
    reward: 10,
    getValue: (_stats, totalRuns) => totalRuns,
  },
  {
    id: 'score-100',
    title: 'Century Sprinter',
    description: 'Reach a score of 100 in a single run',
    target: 100,
    reward: 15,
    getValue: (stats) => stats.bestSingleScore,
  },
  {
    id: 'score-500',
    title: 'Skyline Survivor',
    description: 'Reach a score of 500 in a single run',
    target: 500,
    reward: 35,
    getValue: (stats) => stats.bestSingleScore,
  },
  {
    id: 'score-1000',
    title: 'Apex Legend',
    description: 'Reach a score of 1,000 in a single run',
    target: 1000,
    reward: 65,
    getValue: (stats) => stats.bestSingleScore,
  },
  {
    id: 'all-worlds',
    title: 'Biome Explorer',
    description: 'Complete at least one run in all 5 worlds',
    target: 5,
    reward: 40,
    getValue: (stats) => stats.worldsPlayed.length,
  },
  {
    id: 'coins-50',
    title: 'Track Collector',
    description: 'Pick up 50 coins directly on the track',
    target: 50,
    reward: 25,
    getValue: (stats) => stats.totalTrackCoins,
  },
  {
    id: 'obstacles-150',
    title: 'Hurdle Master',
    description: 'Clear 150 total obstacles across runs',
    target: 150,
    reward: 30,
    getValue: (stats) => stats.totalObstaclesCleared,
  },
  {
    id: 'cosmetics-3',
    title: 'Dressed to Dash',
    description: 'Unlock 3 extra skins or hats',
    target: 3,
    reward: 30,
    getValue: (_stats, _totalRuns, cosmeticCount) => cosmeticCount,
  },
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createDailyState(dateKey: string = getTodayDateKey()): DailyQuestState {
  const seed = hashDateKey(dateKey);
  const featuredWorld = WORLDS[seed % WORLDS.length];

  const pool: DailyQuestProgress[] = [
    {
      id: `${dateKey}-single-score`,
      kind: 'single-score',
      title: 'High Velocity',
      description: 'Score 220 or more in a single run',
      target: 220,
      progress: 0,
      reward: 18,
      claimed: false,
    },
    {
      id: `${dateKey}-track-coins`,
      kind: 'track-coins',
      title: 'Gold Rush',
      description: 'Collect 12 track coins today',
      target: 12,
      progress: 0,
      reward: 16,
      claimed: false,
    },
    {
      id: `${dateKey}-clear-obstacles`,
      kind: 'clear-obstacles',
      title: 'Clean Stride',
      description: 'Clear 25 obstacles today',
      target: 25,
      progress: 0,
      reward: 16,
      claimed: false,
    },
    {
      id: `${dateKey}-total-score`,
      kind: 'total-score',
      title: 'Daily Marathon',
      description: 'Accumulate 550 total score today',
      target: 550,
      progress: 0,
      reward: 20,
      claimed: false,
    },
    {
      id: `${dateKey}-worlds-today`,
      kind: 'worlds-today',
      title: 'Horizon Hopper',
      description: 'Run in 2 different worlds today',
      target: 2,
      progress: 0,
      reward: 18,
      claimed: false,
    },
    {
      id: `${dateKey}-world-score`,
      kind: 'world-score',
      title: `${featuredWorld.name} Tour`,
      description: `Score 140+ in ${featuredWorld.name}`,
      target: 140,
      progress: 0,
      reward: 22,
      claimed: false,
      targetWorldId: featuredWorld.id,
    },
  ];

  // Deterministically pick 3 distinct quests for the day
  const picked: DailyQuestProgress[] = [];
  const remaining = [...pool];
  let cur = seed;
  for (let i = 0; i < 3; i++) {
    cur = (Math.imul(cur, 1664525) + 1013904223) >>> 0;
    const idx = cur % remaining.length;
    picked.push(remaining.splice(idx, 1)[0]);
  }

  return {
    dateKey,
    quests: picked,
    worldsPlayedToday: [],
  };
}

export function createDefaultAchievements(): Record<AchievementId, AchievementProgress> {
  return {
    'first-run': { unlocked: false, claimed: false },
    'score-100': { unlocked: false, claimed: false },
    'score-500': { unlocked: false, claimed: false },
    'score-1000': { unlocked: false, claimed: false },
    'all-worlds': { unlocked: false, claimed: false },
    'coins-50': { unlocked: false, claimed: false },
    'obstacles-150': { unlocked: false, claimed: false },
    'cosmetics-3': { unlocked: false, claimed: false },
  };
}

export function createDefaultWorldRuns(): Record<WorldId, number> {
  return {
    'classic-desert': 0,
    'volcanic-cinder': 0,
    'arctic-glacier': 0,
    'kyoto-dusk': 0,
    'lunar-orbit': 0,
  };
}

export function createDefaultLifetimeStats(): LifetimeStats {
  return {
    totalObstaclesCleared: 0,
    totalTrackCoins: 0,
    bestSingleScore: 0,
    worldsPlayed: [],
    totalScore: 0,
    totalNearMisses: 0,
    bestCombo: 0,
    totalCoinsEarned: 0,
    peakSpeed: 0,
    peakMultiplier: 1,
    relayRuns: 0,
    worldRuns: createDefaultWorldRuns(),
    totalFrenziesCleared: 0,
    totalGhostsBeaten: 0,
    dailyRuns: 0,
    bestRelayScore: 0,
    bestDailyScore: 0,
    totalEventsCleared: 0,
    totalBossesDefeated: 0,
  };
}

export function ensureCurrentDailyState(state?: DailyQuestState): DailyQuestState {
  const today = getTodayDateKey();
  if (!state || state.dateKey !== today || !Array.isArray(state.quests) || state.quests.length === 0) {
    return createDailyState(today);
  }
  return {
    dateKey: state.dateKey,
    quests: state.quests.map((q) => ({
      ...q,
      title:
        q.targetWorldId && WORLD_MAP[q.targetWorldId]
          ? `${WORLD_MAP[q.targetWorldId].name} Tour`
          : q.title,
    })),
    worldsPlayedToday: Array.isArray(state.worldsPlayedToday) ? state.worldsPlayedToday : [],
  };
}

export function getUnlockedCosmeticCount(
  unlockedSkins: SkinId[],
  unlockedHats: HatId[],
  unlockedTrails: TrailId[] = []
): number {
  const extraSkins = unlockedSkins.filter((s) => s !== 'biome-classic').length;
  const extraHats = unlockedHats.filter((h) => h !== 'none').length;
  const extraTrails = unlockedTrails.filter((t) => t !== 'none').length;
  return extraSkins + extraHats + extraTrails;
}

export function evaluateAchievements(
  current: Record<AchievementId, AchievementProgress>,
  stats: LifetimeStats,
  totalRuns: number,
  unlockedSkins: SkinId[],
  unlockedHats: HatId[],
  unlockedTrails: TrailId[] = []
): { next: Record<AchievementId, AchievementProgress>; newlyUnlockedCount: number } {
  const cosmeticCount = getUnlockedCosmeticCount(unlockedSkins, unlockedHats, unlockedTrails);
  const next = { ...current };
  let newlyUnlockedCount = 0;

  for (const def of ACHIEVEMENTS) {
    const prev = next[def.id] ?? { unlocked: false, claimed: false };
    const val = def.getValue(stats, totalRuns, cosmeticCount);
    const shouldUnlock = prev.unlocked || val >= def.target;
    if (shouldUnlock && !prev.unlocked) {
      newlyUnlockedCount += 1;
    }
    next[def.id] = {
      unlocked: shouldUnlock,
      claimed: prev.claimed,
    };
  }

  return { next, newlyUnlockedCount };
}

export function applyRunToQuestsAndStats(
  dailyState: DailyQuestState,
  lifetimeStats: LifetimeStats,
  achievements: Record<AchievementId, AchievementProgress>,
  worldId: WorldId,
  stats: RunStats,
  totalRunsAfter: number,
  unlockedSkins: SkinId[],
  unlockedHats: HatId[],
  unlockedTrails: TrailId[] = []
): {
  nextDaily: DailyQuestState;
  nextLifetime: LifetimeStats;
  nextAchievements: Record<AchievementId, AchievementProgress>;
  newlyCompletedCount: number;
} {
  const currentDaily = ensureCurrentDailyState(dailyState);
  const worldsToday = currentDaily.worldsPlayedToday.includes(worldId)
    ? currentDaily.worldsPlayedToday
    : [...currentDaily.worldsPlayedToday, worldId];

  let newlyCompletedCount = 0;

  const nextQuests = currentDaily.quests.map((q) => {
    const wasDone = q.progress >= q.target;
    let nextProgress = q.progress;

    switch (q.kind) {
      case 'single-score':
        nextProgress = Math.max(q.progress, stats.score);
        break;
      case 'total-score':
        nextProgress = Math.min(q.target, q.progress + stats.score);
        break;
      case 'track-coins':
        nextProgress = Math.min(q.target, q.progress + stats.coinsCollected);
        break;
      case 'clear-obstacles':
        nextProgress = Math.min(q.target, q.progress + stats.obstaclesCleared);
        break;
      case 'worlds-today':
        nextProgress = Math.min(q.target, worldsToday.length);
        break;
      case 'world-score':
        if (q.targetWorldId === worldId) {
          nextProgress = Math.max(q.progress, stats.score);
        }
        break;
    }

    const clamped = Math.min(q.target, nextProgress);
    if (!wasDone && clamped >= q.target) {
      newlyCompletedCount += 1;
    }

    return {
      ...q,
      progress: clamped,
    };
  });

  const nextDaily: DailyQuestState = {
    dateKey: currentDaily.dateKey,
    quests: nextQuests,
    worldsPlayedToday: worldsToday,
  };

  const worldsPlayed = lifetimeStats.worldsPlayed.includes(worldId)
    ? lifetimeStats.worldsPlayed
    : [...lifetimeStats.worldsPlayed, worldId];

  const nextWorldRuns: Record<WorldId, number> = {
    ...createDefaultWorldRuns(),
    ...(lifetimeStats.worldRuns ?? {}),
  };
  if (stats.mode === 'world') {
    nextWorldRuns[worldId] = (nextWorldRuns[worldId] ?? 0) + 1;
  }

  const nextLifetime: LifetimeStats = {
    totalObstaclesCleared: lifetimeStats.totalObstaclesCleared + stats.obstaclesCleared,
    totalTrackCoins: lifetimeStats.totalTrackCoins + stats.coinsCollected,
    bestSingleScore: Math.max(lifetimeStats.bestSingleScore, stats.score),
    worldsPlayed,
    totalScore: (lifetimeStats.totalScore ?? 0) + stats.score,
    totalNearMisses: (lifetimeStats.totalNearMisses ?? 0) + stats.nearMissCount,
    bestCombo: Math.max(lifetimeStats.bestCombo ?? 0, stats.maxCombo),
    totalCoinsEarned: (lifetimeStats.totalCoinsEarned ?? 0) + stats.totalCoinsEarned,
    peakSpeed: Math.max(lifetimeStats.peakSpeed ?? 0, stats.peakSpeed),
    peakMultiplier: Math.max(lifetimeStats.peakMultiplier ?? 1, stats.peakMultiplier),
    relayRuns: (lifetimeStats.relayRuns ?? 0) + (stats.mode === 'relay' ? 1 : 0),
    worldRuns: nextWorldRuns,
    totalFrenziesCleared: (lifetimeStats.totalFrenziesCleared ?? 0) + stats.frenziesCleared,
    totalGhostsBeaten: (lifetimeStats.totalGhostsBeaten ?? 0) + (stats.beatGhost ? 1 : 0),
    dailyRuns: (lifetimeStats.dailyRuns ?? 0) + (stats.mode === 'daily' ? 1 : 0),
    bestRelayScore: Math.max(
      lifetimeStats.bestRelayScore ?? 0,
      stats.mode === 'relay' ? stats.score : 0
    ),
    bestDailyScore: Math.max(
      lifetimeStats.bestDailyScore ?? 0,
      stats.mode === 'daily' ? stats.score : 0
    ),
    totalEventsCleared: (lifetimeStats.totalEventsCleared ?? 0) + stats.eventsCleared,
    totalBossesDefeated: (lifetimeStats.totalBossesDefeated ?? 0) + stats.bossesDefeated,
  };

  const achResult = evaluateAchievements(
    achievements,
    nextLifetime,
    totalRunsAfter,
    unlockedSkins,
    unlockedHats,
    unlockedTrails
  );
  newlyCompletedCount += achResult.newlyUnlockedCount;

  return {
    nextDaily,
    nextLifetime,
    nextAchievements: achResult.next,
    newlyCompletedCount,
  };
}

export function countReadyRewards(
  dailyState: DailyQuestState,
  achievements: Record<AchievementId, AchievementProgress>
): number {
  const readyQuests = dailyState.quests.filter(
    (q) => q.progress >= q.target && !q.claimed
  ).length;
  const readyAch = Object.values(achievements).filter(
    (a) => a.unlocked && !a.claimed
  ).length;
  return readyQuests + readyAch;
}
