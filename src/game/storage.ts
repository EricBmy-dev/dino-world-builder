import {
  GREED_COSTS,
  HAT_MAP,
  MAGNET_COSTS,
  MAX_BOOST_STACK,
  normalizeHatTint,
  SKIN_MAP,
  TRAIL_MAP,
} from './cosmetics';
import { sanitizeModifiers } from './modifiers';
import {
  createDailyState,
  createDefaultAchievements,
  createDefaultLifetimeStats,
  createDefaultWorldRuns,
  ensureCurrentDailyState,
  evaluateAchievements,
  getTodayDateKey,
} from './quests';
import {
  DailyChallengeState,
  GameMode,
  GhostSample,
  HatId,
  Language,
  LifetimeStats,
  SavedProgress,
  SkinId,
  TitleId,
  TrailId,
  WorldId,
} from './types';
import { evaluateUnlockedTitles, TITLE_MAP } from './titles';
import { WORLD_MAP } from './worlds';

export const PROGRESS_STORAGE_KEY = 'dino-offline-progress-v1';
export const GHOSTS_STORAGE_KEY = 'dino-offline-ghosts-v1';

const IDB_NAME = 'dino-offline-browser-save';
const IDB_VERSION = 1;
const IDB_STORE = 'saves';
const IDB_KEY = 'player-progress';

const DEFAULT_HIGH_SCORES: Record<WorldId, number> = {
  'classic-desert': 0,
  'volcanic-cinder': 0,
  'arctic-glacier': 0,
  'kyoto-dusk': 0,
  'lunar-orbit': 0,
};

export function createDefaultProgress(): SavedProgress {
  return {
    playerName: '',
    profileCreatedAt: getTodayDateKey(),
    language: 'fr',
    selectedMode: 'world',
    selectedWorld: 'classic-desert',
    selectedModifiers: [],
    muted: false,
    highScores: { ...DEFAULT_HIGH_SCORES },
    relayHighScore: 0,
    dailyChallenge: {
      dateKey: getTodayDateKey(),
      highScore: 0,
      runs: 0,
    },
    ghostRuns: {},
    totalRuns: 0,
    coins: 0,
    selectedSkin: 'biome-classic',
    selectedHat: 'none',
    selectedTrail: 'none',
    selectedTitle: 'rookie',
    hatTints: {},
    unlockedSkins: ['biome-classic'],
    unlockedHats: ['none'],
    unlockedTrails: ['none'],
    unlockedTitles: ['rookie'],
    magnetLevel: 0,
    coinGreedLevel: 0,
    shieldCharges: 0,
    headStartCharges: 0,
    dailyState: createDailyState(),
    lifetimeStats: createDefaultLifetimeStats(),
    achievements: createDefaultAchievements(),
  };
}

function sanitizeGhostSamples(raw: unknown): GhostSample[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned: GhostSample[] = [];
  for (const item of raw) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as GhostSample).d === 'number' &&
      typeof (item as GhostSample).y === 'number'
    ) {
      const sample: GhostSample = {
        d: Math.round((item as GhostSample).d * 10) / 10,
        y: Math.round((item as GhostSample).y * 10) / 10,
      };
      if ((item as GhostSample).duck) {
        sample.duck = true;
      }
      cleaned.push(sample);
      if (cleaned.length >= 1800) break;
    }
  }
  return cleaned.length >= 2 ? cleaned : null;
}

function sanitizeGhostMap(raw: unknown): Partial<Record<string, GhostSample[]>> {
  const ghostRuns: Partial<Record<string, GhostSample[]>> = {};
  if (raw && typeof raw === 'object') {
    for (const [k, val] of Object.entries(raw as Record<string, unknown>)) {
      const cleaned = sanitizeGhostSamples(val);
      if (cleaned) {
        ghostRuns[k] = cleaned;
      }
    }
  }
  return ghostRuns;
}

export function hydrateProgress(
  parsed: Partial<SavedProgress> | null | undefined,
  ghostOverrides?: Partial<Record<string, GhostSample[]>>
): SavedProgress {
  if (!parsed || typeof parsed !== 'object') {
    return createDefaultProgress();
  }

  const validLanguage: Language =
    parsed.language === 'en' || parsed.language === 'fr' ? parsed.language : 'fr';
  const validMode: GameMode =
    parsed.selectedMode === 'relay' || parsed.selectedMode === 'daily'
      ? parsed.selectedMode
      : 'world';
  const validWorld =
    parsed.selectedWorld && WORLD_MAP[parsed.selectedWorld]
      ? parsed.selectedWorld
      : 'classic-desert';
  const validSkin =
    parsed.selectedSkin && SKIN_MAP[parsed.selectedSkin] ? parsed.selectedSkin : 'biome-classic';
  const validHat = parsed.selectedHat && HAT_MAP[parsed.selectedHat] ? parsed.selectedHat : 'none';
  const validTrail =
    parsed.selectedTrail && TRAIL_MAP[parsed.selectedTrail] ? parsed.selectedTrail : 'none';

  const unlockedSkins: SkinId[] = Array.isArray(parsed.unlockedSkins)
    ? Array.from(
        new Set<SkinId>(['biome-classic', ...parsed.unlockedSkins.filter((s) => Boolean(SKIN_MAP[s]))])
      )
    : ['biome-classic'];
  const unlockedHats: HatId[] = Array.isArray(parsed.unlockedHats)
    ? Array.from(new Set<HatId>(['none', ...parsed.unlockedHats.filter((h) => Boolean(HAT_MAP[h]))]))
    : ['none'];
  const unlockedTrails: TrailId[] = Array.isArray(parsed.unlockedTrails)
    ? Array.from(
        new Set<TrailId>(['none', ...parsed.unlockedTrails.filter((t) => Boolean(TRAIL_MAP[t]))])
      )
    : ['none'];

  const magnetLevel =
    typeof parsed.magnetLevel === 'number'
      ? Math.min(MAGNET_COSTS.length, Math.max(0, Math.floor(parsed.magnetLevel)))
      : 0;
  const coinGreedLevel =
    typeof parsed.coinGreedLevel === 'number'
      ? Math.min(GREED_COSTS.length, Math.max(0, Math.floor(parsed.coinGreedLevel)))
      : 0;
  const shieldCharges =
    typeof parsed.shieldCharges === 'number'
      ? Math.min(MAX_BOOST_STACK, Math.max(0, Math.floor(parsed.shieldCharges)))
      : 0;
  const headStartCharges =
    typeof parsed.headStartCharges === 'number'
      ? Math.min(MAX_BOOST_STACK, Math.max(0, Math.floor(parsed.headStartCharges)))
      : 0;

  const totalRuns = typeof parsed.totalRuns === 'number' && parsed.totalRuns >= 0 ? parsed.totalRuns : 0;
  const highScores: Record<WorldId, number> = {
    ...DEFAULT_HIGH_SCORES,
    ...(parsed.highScores ?? {}),
  };
  for (const key of Object.keys(DEFAULT_HIGH_SCORES) as WorldId[]) {
    if (typeof highScores[key] !== 'number' || highScores[key] < 0) {
      highScores[key] = 0;
    }
  }

  const relayHighScore =
    typeof parsed.relayHighScore === 'number' && parsed.relayHighScore >= 0
      ? parsed.relayHighScore
      : 0;

  const today = getTodayDateKey();
  const rawDaily = parsed.dailyChallenge;
  const isSameDaily = rawDaily && rawDaily.dateKey === today;
  const dailyChallenge: DailyChallengeState = {
    dateKey: today,
    highScore:
      isSameDaily && typeof rawDaily.highScore === 'number' && rawDaily.highScore >= 0
        ? rawDaily.highScore
        : 0,
    runs:
      isSameDaily && typeof rawDaily.runs === 'number' && rawDaily.runs >= 0
        ? rawDaily.runs
        : 0,
  };

  const ghostRuns = {
    ...sanitizeGhostMap(parsed.ghostRuns),
    ...sanitizeGhostMap(ghostOverrides),
  };
  if (!isSameDaily && ghostRuns['daily']) {
    delete ghostRuns['daily'];
  }

  const defaultLife = createDefaultLifetimeStats();
  const parsedLife = parsed.lifetimeStats;
  const worldRuns = {
    ...createDefaultWorldRuns(),
    ...(parsedLife?.worldRuns ?? {}),
  };
  for (const key of Object.keys(DEFAULT_HIGH_SCORES) as WorldId[]) {
    if (typeof worldRuns[key] !== 'number' || worldRuns[key] < 0) {
      worldRuns[key] = 0;
    }
  }

  const lifetimeStats: LifetimeStats = {
    totalObstaclesCleared:
      typeof parsedLife?.totalObstaclesCleared === 'number' && parsedLife.totalObstaclesCleared >= 0
        ? parsedLife.totalObstaclesCleared
        : defaultLife.totalObstaclesCleared,
    totalTrackCoins:
      typeof parsedLife?.totalTrackCoins === 'number' && parsedLife.totalTrackCoins >= 0
        ? parsedLife.totalTrackCoins
        : defaultLife.totalTrackCoins,
    bestSingleScore:
      typeof parsedLife?.bestSingleScore === 'number' && parsedLife.bestSingleScore >= 0
        ? parsedLife.bestSingleScore
        : Math.max(...Object.values(highScores), relayHighScore),
    worldsPlayed: Array.isArray(parsedLife?.worldsPlayed)
      ? parsedLife.worldsPlayed.filter((w) => Boolean(WORLD_MAP[w]))
      : defaultLife.worldsPlayed,
    totalScore:
      typeof parsedLife?.totalScore === 'number' && parsedLife.totalScore >= 0
        ? parsedLife.totalScore
        : Math.max(...Object.values(highScores), relayHighScore),
    totalNearMisses:
      typeof parsedLife?.totalNearMisses === 'number' && parsedLife.totalNearMisses >= 0
        ? parsedLife.totalNearMisses
        : 0,
    bestCombo:
      typeof parsedLife?.bestCombo === 'number' && parsedLife.bestCombo >= 0
        ? parsedLife.bestCombo
        : 0,
    totalCoinsEarned:
      typeof parsedLife?.totalCoinsEarned === 'number' && parsedLife.totalCoinsEarned >= 0
        ? parsedLife.totalCoinsEarned
        : typeof parsed.coins === 'number' && parsed.coins >= 0
        ? parsed.coins
        : 0,
    peakSpeed:
      typeof parsedLife?.peakSpeed === 'number' && parsedLife.peakSpeed >= 0
        ? parsedLife.peakSpeed
        : 0,
    peakMultiplier:
      typeof parsedLife?.peakMultiplier === 'number' && parsedLife.peakMultiplier >= 1
        ? parsedLife.peakMultiplier
        : 1,
    relayRuns:
      typeof parsedLife?.relayRuns === 'number' && parsedLife.relayRuns >= 0
        ? parsedLife.relayRuns
        : 0,
    worldRuns,
    totalFrenziesCleared:
      typeof parsedLife?.totalFrenziesCleared === 'number' && parsedLife.totalFrenziesCleared >= 0
        ? parsedLife.totalFrenziesCleared
        : 0,
    totalGhostsBeaten:
      typeof parsedLife?.totalGhostsBeaten === 'number' && parsedLife.totalGhostsBeaten >= 0
        ? parsedLife.totalGhostsBeaten
        : 0,
    dailyRuns:
      typeof parsedLife?.dailyRuns === 'number' && parsedLife.dailyRuns >= 0
        ? parsedLife.dailyRuns
        : 0,
    bestRelayScore:
      typeof parsedLife?.bestRelayScore === 'number' && parsedLife.bestRelayScore >= 0
        ? Math.max(parsedLife.bestRelayScore, relayHighScore)
        : relayHighScore,
    bestDailyScore:
      typeof parsedLife?.bestDailyScore === 'number' && parsedLife.bestDailyScore >= 0
        ? Math.max(parsedLife.bestDailyScore, dailyChallenge.highScore)
        : dailyChallenge.highScore,
    totalEventsCleared:
      typeof parsedLife?.totalEventsCleared === 'number' && parsedLife.totalEventsCleared >= 0
        ? parsedLife.totalEventsCleared
        : 0,
    totalBossesDefeated:
      typeof parsedLife?.totalBossesDefeated === 'number' && parsedLife.totalBossesDefeated >= 0
        ? parsedLife.totalBossesDefeated
        : 0,
  };

  const baseAch = {
    ...createDefaultAchievements(),
    ...(parsed.achievements ?? {}),
  };
  const achEvaluated = evaluateAchievements(
    baseAch,
    lifetimeStats,
    totalRuns,
    unlockedSkins,
    unlockedHats,
    unlockedTrails
  );

  const unlockedTitles = evaluateUnlockedTitles(
    Array.isArray(parsed.unlockedTitles) ? parsed.unlockedTitles : [],
    lifetimeStats,
    totalRuns,
    unlockedSkins,
    unlockedHats,
    unlockedTrails
  );
  const validTitle: TitleId =
    parsed.selectedTitle && TITLE_MAP[parsed.selectedTitle] && unlockedTitles.includes(parsed.selectedTitle)
      ? parsed.selectedTitle
      : 'rookie';

  const playerName =
    typeof parsed.playerName === 'string' ? parsed.playerName.trim().slice(0, 24) : '';
  const profileCreatedAt =
    typeof parsed.profileCreatedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.profileCreatedAt)
      ? parsed.profileCreatedAt
      : getTodayDateKey();

  const hatTints: Partial<Record<HatId, string>> = {};
  if (parsed.hatTints && typeof parsed.hatTints === 'object') {
    for (const [key, rawColor] of Object.entries(parsed.hatTints)) {
      const hKey = key as HatId;
      if (hKey !== 'none' && HAT_MAP[hKey]) {
        const validHex = normalizeHatTint(rawColor);
        if (validHex) {
          hatTints[hKey] = validHex;
        }
      }
    }
  }

  return {
    playerName,
    profileCreatedAt,
    language: validLanguage,
    selectedMode: validMode,
    selectedWorld: validWorld,
    selectedModifiers: sanitizeModifiers(parsed.selectedModifiers),
    muted: Boolean(parsed.muted),
    highScores,
    relayHighScore,
    dailyChallenge,
    ghostRuns,
    totalRuns,
    coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : 0,
    selectedSkin: unlockedSkins.includes(validSkin) ? validSkin : 'biome-classic',
    selectedHat: unlockedHats.includes(validHat) ? validHat : 'none',
    selectedTrail: unlockedTrails.includes(validTrail) ? validTrail : 'none',
    selectedTitle: validTitle,
    hatTints,
    unlockedSkins,
    unlockedHats,
    unlockedTrails,
    unlockedTitles,
    magnetLevel,
    coinGreedLevel,
    shieldCharges,
    headStartCharges,
    dailyState: ensureCurrentDailyState(parsed.dailyState),
    lifetimeStats,
    achievements: achEvaluated.next,
  };
}

export function hasLocalStorageCoreSave(): boolean {
  try {
    return localStorage.getItem(PROGRESS_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadProgressSync(): SavedProgress {
  try {
    const rawCore = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!rawCore) {
      return createDefaultProgress();
    }
    const parsedCore = JSON.parse(rawCore) as Partial<SavedProgress>;
    let ghostOverrides: Partial<Record<string, GhostSample[]>> | undefined;
    try {
      const rawGhosts = localStorage.getItem(GHOSTS_STORAGE_KEY);
      if (rawGhosts) {
        ghostOverrides = JSON.parse(rawGhosts) as Partial<Record<string, GhostSample[]>>;
      }
    } catch {
      // Ignore corrupt ghost cache; core records remain intact
    }
    return hydrateProgress(parsedCore, ghostOverrides);
  } catch {
    return createDefaultProgress();
  }
}

function writeLocalStorage(progress: SavedProgress) {
  const { ghostRuns, ...core } = progress;
  try {
    // Save core records, coins, skins, quests & achievements first so ghost size never threatens core data
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(core));
  } catch {
    // Ignore storage quota / private-browsing errors
  }

  try {
    const compactGhosts = sanitizeGhostMap(ghostRuns);
    if (Object.keys(compactGhosts).length > 0) {
      localStorage.setItem(GHOSTS_STORAGE_KEY, JSON.stringify(compactGhosts));
    } else {
      localStorage.removeItem(GHOSTS_STORAGE_KEY);
    }
  } catch {
    // If localStorage is full for ghost trajectories, IndexedDB still preserves them
  }
}

function openProgressDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIndexedDB(progress: SavedProgress): Promise<void> {
  const db = await openProgressDB();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(
        {
          ...progress,
          ghostRuns: sanitizeGhostMap(progress.ghostRuns),
        },
        IDB_KEY
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Ignore IndexedDB write failure
  } finally {
    db.close();
  }
}

export async function loadProgressBackupFromIndexedDB(): Promise<SavedProgress | null> {
  const db = await openProgressDB();
  if (!db) return null;
  try {
    const raw = await new Promise<Partial<SavedProgress> | null>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => resolve((req.result as Partial<SavedProgress>) ?? null);
      req.onerror = () => resolve(null);
    });
    if (!raw) return null;
    return hydrateProgress(raw);
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export function saveProgress(progress: SavedProgress) {
  writeLocalStorage(progress);
  void writeIndexedDB(progress);
}

export function requestPersistentStorage() {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      void navigator.storage.persist().catch(() => {
        // Ignore unsupported environments
      });
    }
  } catch {
    // Ignore unsupported environments
  }
}

export function exportProgressJson(progress: SavedProgress): string {
  return JSON.stringify(
    {
      ...progress,
      ghostRuns: sanitizeGhostMap(progress.ghostRuns),
    },
    null,
    2
  );
}

export function parseImportedProgressJson(raw: string): SavedProgress | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SavedProgress> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    if (!parsed.highScores && typeof parsed.totalRuns !== 'number' && typeof parsed.coins !== 'number') {
      return null;
    }
    return hydrateProgress(parsed);
  } catch {
    return null;
  }
}
