import { getTodayDateKey } from './quests';
import {
  HatId,
  LifetimeStats,
  SkinId,
  TitleId,
  TrailId,
  WorldConfig,
} from './types';
import { WORLDS } from './worlds';

export interface RunnerTitleDef {
  id: TitleId;
  target: number;
  getValue: (stats: LifetimeStats, totalRuns: number, cosmeticCount: number) => number;
}

export const RUNNER_TITLES: RunnerTitleDef[] = [
  {
    id: 'rookie',
    target: 0,
    getValue: () => 1,
  },
  {
    id: 'acrobat',
    target: 10,
    getValue: (stats) => stats.totalNearMisses,
  },
  {
    id: 'frenzy-survivor',
    target: 3,
    getValue: (stats) => stats.totalFrenziesCleared,
  },
  {
    id: 'ghost-slayer',
    target: 1,
    getValue: (stats) => stats.totalGhostsBeaten,
  },
  {
    id: 'world-hopper',
    target: 5,
    getValue: (stats) => stats.worldsPlayed.length,
  },
  {
    id: 'relay-champion',
    target: 900,
    getValue: (stats) => stats.bestRelayScore,
  },
  {
    id: 'daily-challenger',
    target: 3,
    getValue: (stats) => stats.dailyRuns,
  },
  {
    id: 'apex-dino',
    target: 1000,
    getValue: (stats, _runs, cosmeticCount) =>
      cosmeticCount >= 4 ? stats.bestSingleScore : Math.min(999, stats.bestSingleScore),
  },
];

export const TITLE_MAP: Record<TitleId, RunnerTitleDef> = RUNNER_TITLES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TitleId, RunnerTitleDef>
);

export function evaluateUnlockedTitles(
  currentUnlocked: TitleId[],
  stats: LifetimeStats,
  totalRuns: number,
  unlockedSkins: SkinId[],
  unlockedHats: HatId[],
  unlockedTrails: TrailId[]
): TitleId[] {
  const cosmeticCount =
    unlockedSkins.filter((s) => s !== 'biome-classic').length +
    unlockedHats.filter((h) => h !== 'none').length +
    unlockedTrails.filter((t) => t !== 'none').length;

  const set = new Set<TitleId>(['rookie', ...currentUnlocked.filter((id) => Boolean(TITLE_MAP[id]))]);
  for (const def of RUNNER_TITLES) {
    if (def.target === 0 || def.getValue(stats, totalRuns, cosmeticCount) >= def.target) {
      set.add(def.id);
    }
  }
  return Array.from(set);
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyChallengeSeed(dateKey: string = getTodayDateKey()): number {
  return (hashString(`daily-challenge-${dateKey}`) ^ 0x9e3779b9) >>> 0 || 1;
}

export function getDailyChallengeWorld(dateKey: string = getTodayDateKey()): WorldConfig {
  const seed = hashString(`daily-world-${dateKey}`);
  return WORLDS[seed % WORLDS.length];
}
