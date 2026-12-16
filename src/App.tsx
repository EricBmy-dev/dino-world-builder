import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomizeModal } from './components/CustomizeModal';
import { GameHud } from './components/GameHud';
import { LobbyOverlay } from './components/LobbyOverlay';
import { ModifiersModal } from './components/ModifiersModal';
import { GameOverModal, PauseModal } from './components/ModalOverlays';
import { ProfileModal } from './components/ProfileModal';
import { QuestsModal } from './components/QuestsModal';
import { soundSynth } from './game/audio';
import {
  GREED_COSTS,
  HAT_MAP,
  HEADSTART_COST,
  MAGNET_COSTS,
  MAX_BOOST_STACK,
  normalizeHatTint,
  SHIELD_COST,
  SKIN_MAP,
  TRAIL_MAP,
} from './game/cosmetics';
import { DinoEngine, EngineLocalizedLabels } from './game/engine';
import { getTranslations } from './game/i18n';
import {
  ACHIEVEMENTS,
  applyRunToQuestsAndStats,
  countReadyRewards,
  ensureCurrentDailyState,
  evaluateAchievements,
  getTodayDateKey,
} from './game/quests';
import {
  createDefaultProgress,
  GHOSTS_STORAGE_KEY,
  hasLocalStorageCoreSave,
  loadProgressBackupFromIndexedDB,
  loadProgressSync,
  PROGRESS_STORAGE_KEY,
  requestPersistentStorage,
  saveProgress,
} from './game/storage';
import {
  evaluateUnlockedTitles,
  getDailyChallengeSeed,
  getDailyChallengeWorld,
  TITLE_MAP,
} from './game/titles';
import {
  AchievementId,
  AchievementProgress,
  DailyChallengeState,
  DailyQuestState,
  FrenzyPhase,
  GameMode,
  GameState,
  GhostSample,
  HatId,
  HazardAlertKind,
  Language,
  LifetimeStats,
  RunModifierId,
  RunStats,
  SavedProgress,
  SkinId,
  SpecialEventStatus,
  TitleId,
  TrailId,
  WorldConfig,
  WorldId,
} from './game/types';
import { WORLD_MAP, WORLDS } from './game/worlds';

const INITIAL_SPECIAL_EVENT: SpecialEventStatus = {
  kind: 'none',
  phase: 'none',
  timerRatio: 0,
  bossPass: 0,
  bossTotal: 3,
  bossLane: 'none',
};

function buildEngineLabels(lang: Language): EngineLocalizedLabels {
  const t = getTranslations(lang);
  return {
    worldNames: {
      'classic-desert': t.worlds['classic-desert'].name,
      'volcanic-cinder': t.worlds['volcanic-cinder'].name,
      'arctic-glacier': t.worlds['arctic-glacier'].name,
      'kyoto-dusk': t.worlds['kyoto-dusk'].name,
      'lunar-orbit': t.worlds['lunar-orbit'].name,
    },
    nearMiss: t.hud.nearMissPopup,
    overtake: t.hud.overtakePopup,
    ghost: t.hud.ghostTag,
    frenzyCleared: t.hud.frenzyClearedPopup,
    starfallClear: t.hud.starfallPopup,
    alphaDefeated: t.hud.alphaDefeatedPopup,
    alphaDuck: t.hud.alphaBossDuck,
    alphaJump: t.hud.alphaBossJump,
  };
}

export default function App() {
  const initialProgress = useRef<SavedProgress>(loadProgressSync());

  const [playerName, setPlayerName] = useState<string>(initialProgress.current.playerName);
  const [profileCreatedAt, setProfileCreatedAt] = useState<string>(
    initialProgress.current.profileCreatedAt
  );
  const [language, setLanguage] = useState<Language>(initialProgress.current.language);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedMode, setSelectedMode] = useState<GameMode>(initialProgress.current.selectedMode);
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>(
    initialProgress.current.selectedWorld
  );
  const [selectedModifiers, setSelectedModifiers] = useState<RunModifierId[]>(
    initialProgress.current.selectedModifiers
  );
  const [activeWorld, setActiveWorld] = useState<WorldConfig>(
    initialProgress.current.selectedMode === 'relay'
      ? WORLDS[0]
      : initialProgress.current.selectedMode === 'daily'
      ? getDailyChallengeWorld(initialProgress.current.dailyChallenge.dateKey)
      : WORLD_MAP[initialProgress.current.selectedWorld]
  );
  const [highScores, setHighScores] = useState<Record<WorldId, number>>(
    initialProgress.current.highScores
  );
  const [relayHighScore, setRelayHighScore] = useState<number>(
    initialProgress.current.relayHighScore
  );
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeState>(
    initialProgress.current.dailyChallenge
  );
  const [ghostRuns, setGhostRuns] = useState<Partial<Record<string, GhostSample[]>>>(
    initialProgress.current.ghostRuns
  );
  const [totalRuns, setTotalRuns] = useState<number>(initialProgress.current.totalRuns);
  const [muted, setMuted] = useState<boolean>(initialProgress.current.muted);

  const [coins, setCoins] = useState<number>(initialProgress.current.coins);
  const [selectedSkin, setSelectedSkin] = useState<SkinId>(initialProgress.current.selectedSkin);
  const [selectedHat, setSelectedHat] = useState<HatId>(initialProgress.current.selectedHat);
  const [selectedTrail, setSelectedTrail] = useState<TrailId>(
    initialProgress.current.selectedTrail
  );
  const [selectedTitle, setSelectedTitle] = useState<TitleId>(
    initialProgress.current.selectedTitle
  );
  const [hatTints, setHatTints] = useState<Partial<Record<HatId, string>>>(
    initialProgress.current.hatTints ?? {}
  );
  const [unlockedSkins, setUnlockedSkins] = useState<SkinId[]>(
    initialProgress.current.unlockedSkins
  );
  const [unlockedHats, setUnlockedHats] = useState<HatId[]>(
    initialProgress.current.unlockedHats
  );
  const [unlockedTrails, setUnlockedTrails] = useState<TrailId[]>(
    initialProgress.current.unlockedTrails
  );
  const [unlockedTitles, setUnlockedTitles] = useState<TitleId[]>(
    initialProgress.current.unlockedTitles
  );
  const [magnetLevel, setMagnetLevel] = useState<number>(initialProgress.current.magnetLevel);
  const [coinGreedLevel, setCoinGreedLevel] = useState<number>(
    initialProgress.current.coinGreedLevel
  );
  const [shieldCharges, setShieldCharges] = useState<number>(
    initialProgress.current.shieldCharges
  );
  const [headStartCharges, setHeadStartCharges] = useState<number>(
    initialProgress.current.headStartCharges
  );
  const [dailyState, setDailyState] = useState<DailyQuestState>(
    initialProgress.current.dailyState
  );
  const [lifetimeStats, setLifetimeStats] = useState<LifetimeStats>(
    initialProgress.current.lifetimeStats
  );
  const [achievements, setAchievements] = useState<Record<AchievementId, AchievementProgress>>(
    initialProgress.current.achievements
  );

  const [showCustomize, setShowCustomize] = useState<boolean>(false);
  const [showQuests, setShowQuests] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [showModifiers, setShowModifiers] = useState<boolean>(false);

  const [score, setScore] = useState<number>(0);
  const [runCoins, setRunCoins] = useState<number>(0);
  const [difficultyTier, setDifficultyTier] = useState<number>(1);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);
  const [milestoneActive, setMilestoneActive] = useState<boolean>(false);
  const [shieldActive, setShieldActive] = useState<boolean>(false);
  const [combo, setCombo] = useState<number>(0);
  const [comboTimerRatio, setComboTimerRatio] = useState<number>(0);
  const [hazardAlert, setHazardAlert] = useState<HazardAlertKind>('none');
  const [frenzyPhase, setFrenzyPhase] = useState<FrenzyPhase>('none');
  const [frenzyTimerRatio, setFrenzyTimerRatio] = useState<number>(0);
  const [frenzyWaveCount, setFrenzyWaveCount] = useState<number>(0);
  const [specialEvent, setSpecialEvent] = useState<SpecialEventStatus>(INITIAL_SPECIAL_EVENT);
  const [lastRunStats, setLastRunStats] = useState<RunStats | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DinoEngine | null>(null);
  const playerNameRef = useRef<string>(playerName);
  const profileCreatedAtRef = useRef<string>(profileCreatedAt);
  const languageRef = useRef<Language>(language);
  const gameStateRef = useRef<GameState>(gameState);
  const selectedModeRef = useRef<GameMode>(selectedMode);
  const selectedWorldIdRef = useRef<WorldId>(selectedWorldId);
  const selectedModifiersRef = useRef<RunModifierId[]>(selectedModifiers);
  const activeWorldRef = useRef<WorldConfig>(activeWorld);
  const highScoresRef = useRef<Record<WorldId, number>>(highScores);
  const relayHighScoreRef = useRef<number>(relayHighScore);
  const dailyChallengeRef = useRef<DailyChallengeState>(dailyChallenge);
  const ghostRunsRef = useRef<Partial<Record<string, GhostSample[]>>>(ghostRuns);
  const mutedRef = useRef<boolean>(muted);
  const totalRunsRef = useRef<number>(totalRuns);
  const coinsRef = useRef<number>(coins);
  const selectedSkinRef = useRef<SkinId>(selectedSkin);
  const selectedHatRef = useRef<HatId>(selectedHat);
  const selectedTrailRef = useRef<TrailId>(selectedTrail);
  const selectedTitleRef = useRef<TitleId>(selectedTitle);
  const hatTintsRef = useRef<Partial<Record<HatId, string>>>(hatTints);
  const unlockedSkinsRef = useRef<SkinId[]>(unlockedSkins);
  const unlockedHatsRef = useRef<HatId[]>(unlockedHats);
  const unlockedTrailsRef = useRef<TrailId[]>(unlockedTrails);
  const unlockedTitlesRef = useRef<TitleId[]>(unlockedTitles);
  const magnetLevelRef = useRef<number>(magnetLevel);
  const coinGreedLevelRef = useRef<number>(coinGreedLevel);
  const shieldChargesRef = useRef<number>(shieldCharges);
  const headStartChargesRef = useRef<number>(headStartCharges);
  const dailyStateRef = useRef<DailyQuestState>(dailyState);
  const lifetimeStatsRef = useRef<LifetimeStats>(lifetimeStats);
  const achievementsRef = useRef<Record<AchievementId, AchievementProgress>>(achievements);
  const showModalOverlayRef = useRef<boolean>(
    showCustomize || showQuests || showProfile || showModifiers
  );
  const gameOverTimestampRef = useRef<number>(0);

  playerNameRef.current = playerName;
  profileCreatedAtRef.current = profileCreatedAt;
  languageRef.current = language;
  gameStateRef.current = gameState;
  selectedModeRef.current = selectedMode;
  selectedWorldIdRef.current = selectedWorldId;
  selectedModifiersRef.current = selectedModifiers;
  activeWorldRef.current = activeWorld;
  highScoresRef.current = highScores;
  relayHighScoreRef.current = relayHighScore;
  dailyChallengeRef.current = dailyChallenge;
  ghostRunsRef.current = ghostRuns;
  mutedRef.current = muted;
  totalRunsRef.current = totalRuns;
  coinsRef.current = coins;
  selectedSkinRef.current = selectedSkin;
  selectedHatRef.current = selectedHat;
  selectedTrailRef.current = selectedTrail;
  selectedTitleRef.current = selectedTitle;
  hatTintsRef.current = hatTints;
  unlockedSkinsRef.current = unlockedSkins;
  unlockedHatsRef.current = unlockedHats;
  unlockedTrailsRef.current = unlockedTrails;
  unlockedTitlesRef.current = unlockedTitles;
  magnetLevelRef.current = magnetLevel;
  coinGreedLevelRef.current = coinGreedLevel;
  shieldChargesRef.current = shieldCharges;
  headStartChargesRef.current = headStartCharges;
  dailyStateRef.current = dailyState;
  lifetimeStatsRef.current = lifetimeStats;
  achievementsRef.current = achievements;
  showModalOverlayRef.current = showCustomize || showQuests || showProfile || showModifiers;

  useEffect(() => {
    document.documentElement.lang = language;
    engineRef.current?.setLocalizedLabels(buildEngineLabels(language));
  }, [language]);

  const currentSoloWorld = WORLD_MAP[selectedWorldId];
  const dailyWorld = getDailyChallengeWorld(dailyChallenge.dateKey);
  const lobbyDisplayWorld =
    selectedMode === 'relay'
      ? WORLDS[0]
      : selectedMode === 'daily'
      ? dailyWorld
      : currentSoloWorld;
  const activeHighScore =
    selectedMode === 'relay'
      ? relayHighScore
      : selectedMode === 'daily'
      ? dailyChallenge.highScore
      : (highScores[selectedWorldId] ?? 0);
  const activeGhostKey =
    selectedMode === 'relay' ? 'relay' : selectedMode === 'daily' ? 'daily' : selectedWorldId;
  const hasGhost = (ghostRuns[activeGhostKey]?.length ?? 0) >= 2;
  const readyRewards = countReadyRewards(dailyState, achievements);

  const buildProgressSnapshot = useCallback(
    (overrides?: Partial<SavedProgress>): SavedProgress => ({
      playerName: overrides?.playerName ?? playerNameRef.current,
      profileCreatedAt: overrides?.profileCreatedAt ?? profileCreatedAtRef.current,
      language: overrides?.language ?? languageRef.current,
      selectedMode: overrides?.selectedMode ?? selectedModeRef.current,
      selectedWorld: overrides?.selectedWorld ?? selectedWorldIdRef.current,
      selectedModifiers: overrides?.selectedModifiers ?? selectedModifiersRef.current,
      highScores: overrides?.highScores ?? highScoresRef.current,
      relayHighScore: overrides?.relayHighScore ?? relayHighScoreRef.current,
      dailyChallenge: overrides?.dailyChallenge ?? dailyChallengeRef.current,
      ghostRuns: overrides?.ghostRuns ?? ghostRunsRef.current,
      muted: overrides?.muted ?? mutedRef.current,
      totalRuns: overrides?.totalRuns ?? totalRunsRef.current,
      coins: overrides?.coins ?? coinsRef.current,
      selectedSkin: overrides?.selectedSkin ?? selectedSkinRef.current,
      selectedHat: overrides?.selectedHat ?? selectedHatRef.current,
      selectedTrail: overrides?.selectedTrail ?? selectedTrailRef.current,
      selectedTitle: overrides?.selectedTitle ?? selectedTitleRef.current,
      hatTints: overrides?.hatTints ?? hatTintsRef.current,
      unlockedSkins: overrides?.unlockedSkins ?? unlockedSkinsRef.current,
      unlockedHats: overrides?.unlockedHats ?? unlockedHatsRef.current,
      unlockedTrails: overrides?.unlockedTrails ?? unlockedTrailsRef.current,
      unlockedTitles: overrides?.unlockedTitles ?? unlockedTitlesRef.current,
      magnetLevel: overrides?.magnetLevel ?? magnetLevelRef.current,
      coinGreedLevel: overrides?.coinGreedLevel ?? coinGreedLevelRef.current,
      shieldCharges: overrides?.shieldCharges ?? shieldChargesRef.current,
      headStartCharges: overrides?.headStartCharges ?? headStartChargesRef.current,
      dailyState: overrides?.dailyState ?? dailyStateRef.current,
      lifetimeStats: overrides?.lifetimeStats ?? lifetimeStatsRef.current,
      achievements: overrides?.achievements ?? achievementsRef.current,
    }),
    []
  );

  const persist = useCallback(
    (overrides?: Partial<SavedProgress>) => {
      saveProgress(buildProgressSnapshot(overrides));
    },
    [buildProgressSnapshot]
  );

  const applyRestoredProgress = useCallback((data: SavedProgress) => {
    playerNameRef.current = data.playerName;
    profileCreatedAtRef.current = data.profileCreatedAt;
    languageRef.current = data.language;
    selectedModeRef.current = data.selectedMode;
    selectedWorldIdRef.current = data.selectedWorld;
    selectedModifiersRef.current = data.selectedModifiers;
    highScoresRef.current = data.highScores;
    relayHighScoreRef.current = data.relayHighScore;
    dailyChallengeRef.current = data.dailyChallenge;
    ghostRunsRef.current = data.ghostRuns;
    mutedRef.current = data.muted;
    totalRunsRef.current = data.totalRuns;
    coinsRef.current = data.coins;
    selectedSkinRef.current = data.selectedSkin;
    selectedHatRef.current = data.selectedHat;
    selectedTrailRef.current = data.selectedTrail;
    selectedTitleRef.current = data.selectedTitle;
    hatTintsRef.current = data.hatTints ?? {};
    unlockedSkinsRef.current = data.unlockedSkins;
    unlockedHatsRef.current = data.unlockedHats;
    unlockedTrailsRef.current = data.unlockedTrails;
    unlockedTitlesRef.current = data.unlockedTitles;
    magnetLevelRef.current = data.magnetLevel;
    coinGreedLevelRef.current = data.coinGreedLevel;
    shieldChargesRef.current = data.shieldCharges;
    headStartChargesRef.current = data.headStartCharges;
    dailyStateRef.current = data.dailyState;
    lifetimeStatsRef.current = data.lifetimeStats;
    achievementsRef.current = data.achievements;

    const soloWorld = WORLD_MAP[data.selectedWorld];
    const restoredDailyWorld = getDailyChallengeWorld(data.dailyChallenge.dateKey);
    const targetWorld =
      data.selectedMode === 'relay'
        ? WORLDS[0]
        : data.selectedMode === 'daily'
        ? restoredDailyWorld
        : soloWorld;
    activeWorldRef.current = targetWorld;

    setPlayerName(data.playerName);
    setProfileCreatedAt(data.profileCreatedAt);
    setLanguage(data.language);
    setSelectedMode(data.selectedMode);
    setSelectedWorldId(data.selectedWorld);
    setSelectedModifiers(data.selectedModifiers);
    setActiveWorld(targetWorld);
    setHighScores(data.highScores);
    setRelayHighScore(data.relayHighScore);
    setDailyChallenge(data.dailyChallenge);
    setGhostRuns(data.ghostRuns);
    setMuted(data.muted);
    setTotalRuns(data.totalRuns);
    setCoins(data.coins);
    setSelectedSkin(data.selectedSkin);
    setSelectedHat(data.selectedHat);
    setSelectedTrail(data.selectedTrail);
    setSelectedTitle(data.selectedTitle);
    setHatTints(data.hatTints ?? {});
    setUnlockedSkins(data.unlockedSkins);
    setUnlockedHats(data.unlockedHats);
    setUnlockedTrails(data.unlockedTrails);
    setUnlockedTitles(data.unlockedTitles);
    setMagnetLevel(data.magnetLevel);
    setCoinGreedLevel(data.coinGreedLevel);
    setShieldCharges(data.shieldCharges);
    setHeadStartCharges(data.headStartCharges);
    setDailyState(data.dailyState);
    setLifetimeStats(data.lifetimeStats);
    setAchievements(data.achievements);

    soundSynth.setMuted(data.muted);
    const modeBest =
      data.selectedMode === 'relay'
        ? data.relayHighScore
        : data.selectedMode === 'daily'
        ? data.dailyChallenge.highScore
        : (data.highScores[data.selectedWorld] ?? 0);
    const modeGhost =
      data.ghostRuns[
        data.selectedMode === 'relay'
          ? 'relay'
          : data.selectedMode === 'daily'
          ? 'daily'
          : data.selectedWorld
      ] ?? [];
    engineRef.current?.setLocalizedLabels(buildEngineLabels(data.language));
    engineRef.current?.setDailyChallenge(
      getDailyChallengeSeed(data.dailyChallenge.dateKey),
      restoredDailyWorld
    );
    engineRef.current?.setCosmetics(
      data.selectedSkin,
      data.selectedHat,
      data.selectedTrail,
      (data.hatTints ?? {})[data.selectedHat] ?? null
    );
    engineRef.current?.setUpgrades(data.magnetLevel, data.coinGreedLevel);
    engineRef.current?.setWorld(soloWorld, data.highScores[data.selectedWorld] ?? 0);
    engineRef.current?.setGameMode(data.selectedMode, modeBest, modeGhost);
  }, []);

  // Request durable browser storage, restore IndexedDB backup if localStorage was wiped, and sync tabs
  useEffect(() => {
    let cancelled = false;
    requestPersistentStorage();

    // Ensure initial localStorage sync if an existing user already had data or ensure daily rollover persists
    if (hasLocalStorageCoreSave()) {
      saveProgress(initialProgress.current);
    }

    void loadProgressBackupFromIndexedDB().then((backup) => {
      if (cancelled || !backup) return;
      if (!hasLocalStorageCoreSave()) {
        if (gameStateRef.current !== 'PLAYING') {
          applyRestoredProgress(backup);
          saveProgress(backup);
        }
        return;
      }

      // If localStorage kept core records but missed ghost trajectories, recover ghosts from IndexedDB
      const currentGhosts = ghostRunsRef.current;
      const mergedGhosts: Partial<Record<string, GhostSample[]>> = { ...currentGhosts };
      let recoveredGhost = false;
      for (const [k, samples] of Object.entries(backup.ghostRuns)) {
        if ((!mergedGhosts[k] || mergedGhosts[k]!.length < 2) && samples && samples.length >= 2) {
          mergedGhosts[k] = samples;
          recoveredGhost = true;
        }
      }
      if (recoveredGhost) {
        ghostRunsRef.current = mergedGhosts;
        setGhostRuns(mergedGhosts);
        const key =
          selectedModeRef.current === 'relay'
            ? 'relay'
            : selectedModeRef.current === 'daily'
            ? 'daily'
            : selectedWorldIdRef.current;
        engineRef.current?.setGhostRun(mergedGhosts[key] ?? []);
        persist({ ghostRuns: mergedGhosts });
      }
    });

    const onStorageSync = (e: StorageEvent) => {
      if (e.key !== PROGRESS_STORAGE_KEY && e.key !== GHOSTS_STORAGE_KEY) return;
      if (gameStateRef.current === 'PLAYING') return;
      const fresh = loadProgressSync();
      applyRestoredProgress(fresh);
    };

    const onPageHide = () => {
      persist();
    };

    window.addEventListener('storage', onStorageSync);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      cancelled = true;
      window.removeEventListener('storage', onStorageSync);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [applyRestoredProgress, persist]);

  // Initialize isolated 60fps Canvas Engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    soundSynth.setMuted(mutedRef.current);
    const startSoloWorld = WORLD_MAP[selectedWorldIdRef.current];
    const startMode = selectedModeRef.current;
    const startDailyWorld = getDailyChallengeWorld(dailyChallengeRef.current.dateKey);
    const startGhostKey =
      startMode === 'relay' ? 'relay' : startMode === 'daily' ? 'daily' : startSoloWorld.id;
    const startHighScore =
      startMode === 'relay'
        ? relayHighScoreRef.current
        : startMode === 'daily'
        ? dailyChallengeRef.current.highScore
        : (highScoresRef.current[startSoloWorld.id] ?? 0);
    const startGhost = ghostRunsRef.current[startGhostKey] ?? [];

    const engine = new DinoEngine(
      canvas,
      startSoloWorld,
      startMode,
      startHighScore,
      selectedSkinRef.current,
      selectedHatRef.current,
      selectedTrailRef.current,
      magnetLevelRef.current,
      coinGreedLevelRef.current,
      startGhost,
      {
        onScoreChange: (nextScore, isMilestone) => {
          setScore(nextScore);
          setMilestoneActive(isMilestone);
        },
        onRunCoinsChange: (nextRunCoins) => {
          setRunCoins(nextRunCoins);
        },
        onDifficultyChange: (nextTier, nextMult) => {
          setDifficultyTier(nextTier);
          setSpeedMultiplier(nextMult);
        },
        onShieldChange: (active) => {
          setShieldActive(active);
        },
        onComboChange: (nextCombo, _nearMissCount, timerRatio) => {
          setCombo(nextCombo);
          setComboTimerRatio(timerRatio);
        },
        onHazardChange: (alert) => {
          setHazardAlert(alert);
        },
        onFrenzyChange: (phase, timerRatio, waveCount) => {
          setFrenzyPhase(phase);
          setFrenzyTimerRatio(timerRatio);
          setFrenzyWaveCount(waveCount);
        },
        onSpecialEventChange: (status) => {
          setSpecialEvent(status);
        },
        onActiveWorldChange: (world) => {
          activeWorldRef.current = world;
          setActiveWorld(world);
        },
        onGameOver: (stats, recordedGhost) => {
          gameOverTimestampRef.current = performance.now();
          const isRelay = stats.mode === 'relay';
          const isDaily = stats.mode === 'daily';
          const wId = selectedWorldIdRef.current;
          const today = getTodayDateKey();
          const sameDailyDate = dailyChallengeRef.current.dateKey === today;

          const prevBest = isRelay
            ? relayHighScoreRef.current
            : isDaily
            ? sameDailyDate
              ? dailyChallengeRef.current.highScore
              : 0
            : (highScoresRef.current[wId] ?? 0);
          const isNewBest = stats.score > prevBest && stats.score > 0;

          const nextScores =
            isRelay || isDaily
              ? highScoresRef.current
              : {
                  ...highScoresRef.current,
                  [wId]: Math.max(prevBest, stats.score),
                };
          const nextRelayBest = isRelay
            ? Math.max(prevBest, stats.score)
            : relayHighScoreRef.current;
          const nextDailyChallenge: DailyChallengeState = isDaily
            ? {
                dateKey: today,
                highScore: Math.max(prevBest, stats.score),
                runs: (sameDailyDate ? dailyChallengeRef.current.runs : 0) + 1,
              }
            : sameDailyDate
            ? dailyChallengeRef.current
            : { dateKey: today, highScore: 0, runs: 0 };

          const ghostKey = isRelay ? 'relay' : isDaily ? 'daily' : wId;
          let nextGhostRuns = { ...ghostRunsRef.current };
          if (!sameDailyDate && nextGhostRuns.daily) {
            delete nextGhostRuns.daily;
          }
          if (isNewBest && recordedGhost.length >= 2) {
            nextGhostRuns = {
              ...nextGhostRuns,
              [ghostKey]: recordedGhost,
            };
            engineRef.current?.setGhostRun(recordedGhost);
          } else if (!sameDailyDate && isDaily) {
            engineRef.current?.setGhostRun([]);
          }

          const nextRuns = totalRunsRef.current + 1;
          const nextCoins = coinsRef.current + stats.totalCoinsEarned;
          const questWorldId = isRelay
            ? activeWorldRef.current.id
            : isDaily
            ? getDailyChallengeWorld(today).id
            : wId;

          const questEval = applyRunToQuestsAndStats(
            dailyStateRef.current,
            lifetimeStatsRef.current,
            achievementsRef.current,
            questWorldId,
            stats,
            nextRuns,
            unlockedSkinsRef.current,
            unlockedHatsRef.current,
            unlockedTrailsRef.current
          );
          const nextUnlockedTitles = evaluateUnlockedTitles(
            unlockedTitlesRef.current,
            questEval.nextLifetime,
            nextRuns,
            unlockedSkinsRef.current,
            unlockedHatsRef.current,
            unlockedTrailsRef.current
          );

          highScoresRef.current = nextScores;
          relayHighScoreRef.current = nextRelayBest;
          dailyChallengeRef.current = nextDailyChallenge;
          ghostRunsRef.current = nextGhostRuns;
          totalRunsRef.current = nextRuns;
          coinsRef.current = nextCoins;
          unlockedTitlesRef.current = nextUnlockedTitles;

          setHighScores(nextScores);
          setRelayHighScore(nextRelayBest);
          setDailyChallenge(nextDailyChallenge);
          setGhostRuns(nextGhostRuns);
          setTotalRuns(nextRuns);
          setCoins(nextCoins);
          setDailyState(questEval.nextDaily);
          setLifetimeStats(questEval.nextLifetime);
          setAchievements(questEval.nextAchievements);
          setUnlockedTitles(nextUnlockedTitles);
          setShieldActive(false);
          setCombo(0);
          setComboTimerRatio(0);
          setHazardAlert('none');
          setFrenzyPhase('none');
          setFrenzyTimerRatio(0);
          setFrenzyWaveCount(0);
          setSpecialEvent(INITIAL_SPECIAL_EVENT);
          setLastRunStats({
            ...stats,
            isNewBest,
          });
          setGameState('GAME_OVER');
          persist({
            highScores: nextScores,
            relayHighScore: nextRelayBest,
            dailyChallenge: nextDailyChallenge,
            ghostRuns: nextGhostRuns,
            totalRuns: nextRuns,
            coins: nextCoins,
            dailyState: questEval.nextDaily,
            lifetimeStats: questEval.nextLifetime,
            achievements: questEval.nextAchievements,
            unlockedTitles: nextUnlockedTitles,
          });
        },
      },
      hatTintsRef.current[selectedHatRef.current] ?? null
    );

    engine.setLocalizedLabels(buildEngineLabels(languageRef.current));
    engine.setDailyChallenge(
      getDailyChallengeSeed(dailyChallengeRef.current.dateKey),
      startDailyWorld
    );
    if (startMode === 'relay' || startMode === 'daily') {
      engine.setGameMode(startMode, startHighScore, startGhost);
    } else {
      soundSynth.setPitchScale(startSoloWorld.audioPitchOffset);
    }

    engineRef.current = engine;
    engine.startLoop();

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.stopLoop();
      engineRef.current = null;
    };
  }, [persist]);

  const handleSelectMode = useCallback(
    (mode: GameMode) => {
      selectedModeRef.current = mode;
      setSelectedMode(mode);
      const today = getTodayDateKey();
      const sameDailyDate = dailyChallengeRef.current.dateKey === today;
      let curDaily = dailyChallengeRef.current;
      let curGhosts = ghostRunsRef.current;
      if (!sameDailyDate) {
        curDaily = { dateKey: today, highScore: 0, runs: 0 };
        dailyChallengeRef.current = curDaily;
        setDailyChallenge(curDaily);
        if (curGhosts.daily) {
          curGhosts = { ...curGhosts };
          delete curGhosts.daily;
          ghostRunsRef.current = curGhosts;
          setGhostRuns(curGhosts);
        }
      }
      const nextDailyWorld = getDailyChallengeWorld(today);
      engineRef.current?.setDailyChallenge(getDailyChallengeSeed(today), nextDailyWorld);

      const targetWorld =
        mode === 'relay'
          ? WORLDS[0]
          : mode === 'daily'
          ? nextDailyWorld
          : WORLD_MAP[selectedWorldIdRef.current];
      activeWorldRef.current = targetWorld;
      setActiveWorld(targetWorld);
      const modeBest =
        mode === 'relay'
          ? relayHighScoreRef.current
          : mode === 'daily'
          ? curDaily.highScore
          : (highScoresRef.current[selectedWorldIdRef.current] ?? 0);
      const modeGhost =
        curGhosts[mode === 'relay' ? 'relay' : mode === 'daily' ? 'daily' : selectedWorldIdRef.current] ??
        [];
      engineRef.current?.setGameMode(mode, modeBest, modeGhost);
      soundSynth.playSelect();
      persist({ selectedMode: mode, dailyChallenge: curDaily, ghostRuns: curGhosts });
    },
    [persist]
  );

  const handleSelectWorld = useCallback(
    (worldId: WorldId) => {
      selectedWorldIdRef.current = worldId;
      setSelectedWorldId(worldId);
      const world = WORLD_MAP[worldId];
      activeWorldRef.current = world;
      setActiveWorld(world);
      const worldBest = highScoresRef.current[worldId] ?? 0;
      const worldGhost = ghostRunsRef.current[worldId] ?? [];
      engineRef.current?.setWorld(world, worldBest);
      engineRef.current?.setGhostRun(worldGhost);
      soundSynth.playSelect();
      persist({ selectedWorld: worldId });
    },
    [persist]
  );

  const handleSelectOrUnlockSkin = useCallback(
    (skinId: SkinId) => {
      const skin = SKIN_MAP[skinId];
      if (!skin) return;

      if (unlockedSkinsRef.current.includes(skinId)) {
        selectedSkinRef.current = skinId;
        setSelectedSkin(skinId);
        engineRef.current?.setCosmetics(
          skinId,
          selectedHatRef.current,
          selectedTrailRef.current,
          hatTintsRef.current[selectedHatRef.current] ?? null
        );
        soundSynth.playSelect();
        persist({ selectedSkin: skinId });
        return;
      }

      if (coinsRef.current < skin.cost) return;

      const nextCoins = coinsRef.current - skin.cost;
      const nextUnlocked = [...unlockedSkinsRef.current, skinId];
      const achEval = evaluateAchievements(
        achievementsRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        nextUnlocked,
        unlockedHatsRef.current,
        unlockedTrailsRef.current
      );
      const nextUnlockedTitles = evaluateUnlockedTitles(
        unlockedTitlesRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        nextUnlocked,
        unlockedHatsRef.current,
        unlockedTrailsRef.current
      );

      coinsRef.current = nextCoins;
      unlockedSkinsRef.current = nextUnlocked;
      selectedSkinRef.current = skinId;
      achievementsRef.current = achEval.next;
      unlockedTitlesRef.current = nextUnlockedTitles;

      setCoins(nextCoins);
      setUnlockedSkins(nextUnlocked);
      setSelectedSkin(skinId);
      setAchievements(achEval.next);
      setUnlockedTitles(nextUnlockedTitles);
      engineRef.current?.setCosmetics(
        skinId,
        selectedHatRef.current,
        selectedTrailRef.current,
        hatTintsRef.current[selectedHatRef.current] ?? null
      );
      soundSynth.playUnlock();
      persist({
        coins: nextCoins,
        unlockedSkins: nextUnlocked,
        selectedSkin: skinId,
        achievements: achEval.next,
        unlockedTitles: nextUnlockedTitles,
      });
    },
    [persist]
  );

  const handleSelectOrUnlockHat = useCallback(
    (hatId: HatId) => {
      const hat = HAT_MAP[hatId];
      if (!hat) return;

      if (unlockedHatsRef.current.includes(hatId)) {
        selectedHatRef.current = hatId;
        setSelectedHat(hatId);
        engineRef.current?.setCosmetics(
          selectedSkinRef.current,
          hatId,
          selectedTrailRef.current,
          hatTintsRef.current[hatId] ?? null
        );
        soundSynth.playSelect();
        persist({ selectedHat: hatId });
        return;
      }

      if (coinsRef.current < hat.cost) return;

      const nextCoins = coinsRef.current - hat.cost;
      const nextUnlocked = [...unlockedHatsRef.current, hatId];
      const achEval = evaluateAchievements(
        achievementsRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        unlockedSkinsRef.current,
        nextUnlocked,
        unlockedTrailsRef.current
      );
      const nextUnlockedTitles = evaluateUnlockedTitles(
        unlockedTitlesRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        unlockedSkinsRef.current,
        nextUnlocked,
        unlockedTrailsRef.current
      );

      coinsRef.current = nextCoins;
      unlockedHatsRef.current = nextUnlocked;
      selectedHatRef.current = hatId;
      achievementsRef.current = achEval.next;
      unlockedTitlesRef.current = nextUnlockedTitles;

      setCoins(nextCoins);
      setUnlockedHats(nextUnlocked);
      setSelectedHat(hatId);
      setAchievements(achEval.next);
      setUnlockedTitles(nextUnlockedTitles);
      engineRef.current?.setCosmetics(
        selectedSkinRef.current,
        hatId,
        selectedTrailRef.current,
        hatTintsRef.current[hatId] ?? null
      );
      soundSynth.playUnlock();
      persist({
        coins: nextCoins,
        unlockedHats: nextUnlocked,
        selectedHat: hatId,
        achievements: achEval.next,
        unlockedTitles: nextUnlockedTitles,
      });
    },
    [persist]
  );

  const handleSetHatTint = useCallback(
    (hatId: HatId, tint: string | null) => {
      if (hatId === 'none' || !HAT_MAP[hatId] || !unlockedHatsRef.current.includes(hatId)) return;
      const cleanTint = normalizeHatTint(tint);
      const nextTints: Partial<Record<HatId, string>> = { ...hatTintsRef.current };
      if (cleanTint) {
        nextTints[hatId] = cleanTint;
      } else {
        delete nextTints[hatId];
      }
      hatTintsRef.current = nextTints;
      setHatTints(nextTints);
      if (selectedHatRef.current === hatId) {
        engineRef.current?.setCosmetics(
          selectedSkinRef.current,
          hatId,
          selectedTrailRef.current,
          cleanTint
        );
      }
      soundSynth.playSelect();
      persist({ hatTints: nextTints });
    },
    [persist]
  );

  const handleSelectOrUnlockTrail = useCallback(
    (trailId: TrailId) => {
      const trail = TRAIL_MAP[trailId];
      if (!trail) return;

      if (unlockedTrailsRef.current.includes(trailId)) {
        selectedTrailRef.current = trailId;
        setSelectedTrail(trailId);
        engineRef.current?.setCosmetics(
          selectedSkinRef.current,
          selectedHatRef.current,
          trailId,
          hatTintsRef.current[selectedHatRef.current] ?? null
        );
        soundSynth.playSelect();
        persist({ selectedTrail: trailId });
        return;
      }

      if (coinsRef.current < trail.cost) return;

      const nextCoins = coinsRef.current - trail.cost;
      const nextUnlocked = [...unlockedTrailsRef.current, trailId];
      const achEval = evaluateAchievements(
        achievementsRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        unlockedSkinsRef.current,
        unlockedHatsRef.current,
        nextUnlocked
      );
      const nextUnlockedTitles = evaluateUnlockedTitles(
        unlockedTitlesRef.current,
        lifetimeStatsRef.current,
        totalRunsRef.current,
        unlockedSkinsRef.current,
        unlockedHatsRef.current,
        nextUnlocked
      );

      coinsRef.current = nextCoins;
      unlockedTrailsRef.current = nextUnlocked;
      selectedTrailRef.current = trailId;
      achievementsRef.current = achEval.next;
      unlockedTitlesRef.current = nextUnlockedTitles;

      setCoins(nextCoins);
      setUnlockedTrails(nextUnlocked);
      setSelectedTrail(trailId);
      setAchievements(achEval.next);
      setUnlockedTitles(nextUnlockedTitles);
      engineRef.current?.setCosmetics(
        selectedSkinRef.current,
        selectedHatRef.current,
        trailId,
        hatTintsRef.current[selectedHatRef.current] ?? null
      );
      soundSynth.playUnlock();
      persist({
        coins: nextCoins,
        unlockedTrails: nextUnlocked,
        selectedTrail: trailId,
        achievements: achEval.next,
        unlockedTitles: nextUnlockedTitles,
      });
    },
    [persist]
  );

  const handleBuyMagnetUpgrade = useCallback(() => {
    const lvl = magnetLevelRef.current;
    if (lvl >= MAGNET_COSTS.length) return;
    const cost = MAGNET_COSTS[lvl];
    if (coinsRef.current < cost) return;

    const nextCoins = coinsRef.current - cost;
    const nextLvl = lvl + 1;
    coinsRef.current = nextCoins;
    magnetLevelRef.current = nextLvl;
    setCoins(nextCoins);
    setMagnetLevel(nextLvl);
    engineRef.current?.setUpgrades(nextLvl, coinGreedLevelRef.current);
    soundSynth.playUnlock();
    persist({ coins: nextCoins, magnetLevel: nextLvl });
  }, [persist]);

  const handleBuyGreedUpgrade = useCallback(() => {
    const lvl = coinGreedLevelRef.current;
    if (lvl >= GREED_COSTS.length) return;
    const cost = GREED_COSTS[lvl];
    if (coinsRef.current < cost) return;

    const nextCoins = coinsRef.current - cost;
    const nextLvl = lvl + 1;
    coinsRef.current = nextCoins;
    coinGreedLevelRef.current = nextLvl;
    setCoins(nextCoins);
    setCoinGreedLevel(nextLvl);
    engineRef.current?.setUpgrades(magnetLevelRef.current, nextLvl);
    soundSynth.playUnlock();
    persist({ coins: nextCoins, coinGreedLevel: nextLvl });
  }, [persist]);

  const handleBuyShield = useCallback(() => {
    if (shieldChargesRef.current >= MAX_BOOST_STACK) return;
    if (coinsRef.current < SHIELD_COST) return;

    const nextCoins = coinsRef.current - SHIELD_COST;
    const nextCharges = shieldChargesRef.current + 1;
    coinsRef.current = nextCoins;
    shieldChargesRef.current = nextCharges;
    setCoins(nextCoins);
    setShieldCharges(nextCharges);
    soundSynth.playUnlock();
    persist({ coins: nextCoins, shieldCharges: nextCharges });
  }, [persist]);

  const handleBuyHeadStart = useCallback(() => {
    if (headStartChargesRef.current >= MAX_BOOST_STACK) return;
    if (coinsRef.current < HEADSTART_COST) return;

    const nextCoins = coinsRef.current - HEADSTART_COST;
    const nextCharges = headStartChargesRef.current + 1;
    coinsRef.current = nextCoins;
    headStartChargesRef.current = nextCharges;
    setCoins(nextCoins);
    setHeadStartCharges(nextCharges);
    soundSynth.playUnlock();
    persist({ coins: nextCoins, headStartCharges: nextCharges });
  }, [persist]);

  const handleClaimQuest = useCallback(
    (questId: string) => {
      const curDaily = ensureCurrentDailyState(dailyStateRef.current);
      const target = curDaily.quests.find((q) => q.id === questId);
      if (!target || target.claimed || target.progress < target.target) return;

      const nextDaily: DailyQuestState = {
        ...curDaily,
        quests: curDaily.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
      };
      const nextCoins = coinsRef.current + target.reward;
      dailyStateRef.current = nextDaily;
      coinsRef.current = nextCoins;
      setDailyState(nextDaily);
      setCoins(nextCoins);
      soundSynth.playUnlock();
      persist({ dailyState: nextDaily, coins: nextCoins });
    },
    [persist]
  );

  const handleClaimAchievement = useCallback(
    (achievementId: AchievementId) => {
      const status = achievementsRef.current[achievementId];
      const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
      if (!def || !status || !status.unlocked || status.claimed) return;

      const nextAchievements: Record<AchievementId, AchievementProgress> = {
        ...achievementsRef.current,
        [achievementId]: { ...status, claimed: true },
      };
      const nextCoins = coinsRef.current + def.reward;
      achievementsRef.current = nextAchievements;
      coinsRef.current = nextCoins;
      setAchievements(nextAchievements);
      setCoins(nextCoins);
      soundSynth.playUnlock();
      persist({ achievements: nextAchievements, coins: nextCoins });
    },
    [persist]
  );

  const handleClaimAll = useCallback(() => {
    let rewardSum = 0;
    const curDaily = ensureCurrentDailyState(dailyStateRef.current);
    const nextQuests = curDaily.quests.map((q) => {
      if (q.progress >= q.target && !q.claimed) {
        rewardSum += q.reward;
        return { ...q, claimed: true };
      }
      return q;
    });
    const nextDaily: DailyQuestState = { ...curDaily, quests: nextQuests };

    const nextAchievements = { ...achievementsRef.current };
    for (const def of ACHIEVEMENTS) {
      const st = nextAchievements[def.id];
      if (st?.unlocked && !st.claimed) {
        rewardSum += def.reward;
        nextAchievements[def.id] = { ...st, claimed: true };
      }
    }

    if (rewardSum === 0) return;

    const nextCoins = coinsRef.current + rewardSum;
    dailyStateRef.current = nextDaily;
    achievementsRef.current = nextAchievements;
    coinsRef.current = nextCoins;
    setDailyState(nextDaily);
    setAchievements(nextAchievements);
    setCoins(nextCoins);
    soundSynth.playUnlock();
    persist({
      dailyState: nextDaily,
      achievements: nextAchievements,
      coins: nextCoins,
    });
  }, [persist]);

  const handleStartRun = useCallback(() => {
    const today = getTodayDateKey();
    if (dailyChallengeRef.current.dateKey !== today) {
      const rolledDaily: DailyChallengeState = { dateKey: today, highScore: 0, runs: 0 };
      dailyChallengeRef.current = rolledDaily;
      setDailyChallenge(rolledDaily);
      const nextGhosts = { ...ghostRunsRef.current };
      if (nextGhosts.daily) {
        delete nextGhosts.daily;
        ghostRunsRef.current = nextGhosts;
        setGhostRuns(nextGhosts);
      }
      const nextDailyWorld = getDailyChallengeWorld(today);
      engineRef.current?.setDailyChallenge(getDailyChallengeSeed(today), nextDailyWorld);
      if (selectedModeRef.current === 'daily') {
        engineRef.current?.setGameMode('daily', 0, []);
      }
      persist({ dailyChallenge: rolledDaily, ghostRuns: nextGhosts });
    }

    const isHardcore = selectedModifiersRef.current.includes('hardcore-zero-error');
    const useShield = !isHardcore && shieldChargesRef.current > 0;
    const useHeadStart = !isHardcore && headStartChargesRef.current > 0;
    const nextShieldCharges = useShield ? shieldChargesRef.current - 1 : shieldChargesRef.current;
    const nextHeadStartCharges = useHeadStart
      ? headStartChargesRef.current - 1
      : headStartChargesRef.current;

    if (useShield || useHeadStart) {
      shieldChargesRef.current = nextShieldCharges;
      headStartChargesRef.current = nextHeadStartCharges;
      setShieldCharges(nextShieldCharges);
      setHeadStartCharges(nextHeadStartCharges);
      persist({
        shieldCharges: nextShieldCharges,
        headStartCharges: nextHeadStartCharges,
      });
    }

    setShowCustomize(false);
    setShowQuests(false);
    setShowProfile(false);
    setShowModifiers(false);
    setScore(0);
    setRunCoins(0);
    setMilestoneActive(false);
    setShieldActive(useShield);
    setCombo(0);
    setComboTimerRatio(0);
    setHazardAlert('none');
    setFrenzyPhase('none');
    setFrenzyTimerRatio(0);
    setFrenzyWaveCount(0);
    setSpecialEvent(INITIAL_SPECIAL_EVENT);
    const resetWorld =
      selectedModeRef.current === 'relay'
        ? WORLDS[0]
        : selectedModeRef.current === 'daily'
        ? getDailyChallengeWorld(today)
        : WORLD_MAP[selectedWorldIdRef.current];
    activeWorldRef.current = resetWorld;
    setActiveWorld(resetWorld);
    setLastRunStats(null);
    setGameState('PLAYING');
    engineRef.current?.startNewRun(useShield, useHeadStart, selectedModifiersRef.current);
    soundSynth.playSelect();
  }, [persist]);

  const handleToggleModifier = useCallback(
    (id: RunModifierId) => {
      const current = selectedModifiersRef.current;
      const next = current.includes(id)
        ? current.filter((m) => m !== id)
        : [...current, id];
      selectedModifiersRef.current = next;
      setSelectedModifiers(next);
      soundSynth.playSelect();
      persist({ selectedModifiers: next });
    },
    [persist]
  );

  const handleClearModifiers = useCallback(() => {
    selectedModifiersRef.current = [];
    setSelectedModifiers([]);
    soundSynth.playSelect();
    persist({ selectedModifiers: [] });
  }, [persist]);

  const handlePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      engineRef.current?.clearInputs();
      engineRef.current?.setGameState('PAUSED');
      setGameState('PAUSED');
    }
  }, []);

  const handleResume = useCallback(() => {
    if (gameStateRef.current === 'PAUSED') {
      engineRef.current?.setGameState('PLAYING');
      setGameState('PLAYING');
    }
  }, []);

  const handleReturnLobby = useCallback(() => {
    setShowCustomize(false);
    setShowQuests(false);
    setShowProfile(false);
    setShowModifiers(false);
    setScore(0);
    setRunCoins(0);
    setMilestoneActive(false);
    setShieldActive(false);
    setCombo(0);
    setComboTimerRatio(0);
    setHazardAlert('none');
    setFrenzyPhase('none');
    setFrenzyTimerRatio(0);
    setFrenzyWaveCount(0);
    setSpecialEvent(INITIAL_SPECIAL_EVENT);
    const lobbyWorld =
      selectedModeRef.current === 'relay'
        ? WORLDS[0]
        : selectedModeRef.current === 'daily'
        ? getDailyChallengeWorld(dailyChallengeRef.current.dateKey)
        : WORLD_MAP[selectedWorldIdRef.current];
    activeWorldRef.current = lobbyWorld;
    setActiveWorld(lobbyWorld);
    setLastRunStats(null);
    setGameState('TITLE_MENU');
    engineRef.current?.setGameState('TITLE_MENU');
    soundSynth.playSelect();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    soundSynth.setMuted(nextMuted);
    if (!nextMuted) {
      soundSynth.playSelect();
    }
    persist({ muted: nextMuted });
  }, [persist]);

  const handleToggleLanguage = useCallback(() => {
    const nextLang: Language = languageRef.current === 'fr' ? 'en' : 'fr';
    languageRef.current = nextLang;
    setLanguage(nextLang);
    soundSynth.playSelect();
    persist({ language: nextLang });
  }, [persist]);

  const handleOpenQuests = useCallback(() => {
    soundSynth.playSelect();
    const rolled = ensureCurrentDailyState(dailyStateRef.current);
    if (rolled.dateKey !== dailyStateRef.current.dateKey) {
      dailyStateRef.current = rolled;
      setDailyState(rolled);
      persist({ dailyState: rolled });
    }
    setShowQuests(true);
  }, [persist]);

  const handleUpdatePlayerName = useCallback(
    (name: string) => {
      const cleaned = name.trim().slice(0, 24);
      playerNameRef.current = cleaned;
      setPlayerName(cleaned);
      soundSynth.playSelect();
      persist({ playerName: cleaned });
    },
    [persist]
  );

  const handleSelectTitle = useCallback(
    (titleId: TitleId) => {
      if (!TITLE_MAP[titleId] || !unlockedTitlesRef.current.includes(titleId)) return;
      selectedTitleRef.current = titleId;
      setSelectedTitle(titleId);
      soundSynth.playSelect();
      persist({ selectedTitle: titleId });
    },
    [persist]
  );

  const handleImportSave = useCallback(
    (imported: SavedProgress) => {
      applyRestoredProgress(imported);
      saveProgress(imported);
      soundSynth.playUnlock();
    },
    [applyRestoredProgress]
  );

  const handleResetProgress = useCallback(() => {
    const fresh: SavedProgress = {
      ...createDefaultProgress(),
      language: languageRef.current,
      muted: mutedRef.current,
    };
    applyRestoredProgress(fresh);
    saveProgress(fresh);
    setLastRunStats(null);
    setGameState('TITLE_MENU');
    engineRef.current?.setGameState('TITLE_MENU');
    soundSynth.playSelect();
  }, [applyRestoredProgress]);

  // Global keyboard & blur bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showModalOverlayRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShowCustomize(false);
          setShowQuests(false);
          setShowProfile(false);
          setShowModifiers(false);
        }
        return;
      }

      const state = gameStateRef.current;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
      }

      if (state === 'TITLE_MENU') {
        if (e.repeat) return;
        if (e.code === 'Enter' || e.code === 'Space') {
          handleStartRun();
          return;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (selectedModeRef.current !== 'world') {
            handleSelectMode('world');
          }
          const idx = WORLDS.findIndex((w) => w.id === selectedWorldIdRef.current);
          const next = WORLDS[(idx + 1) % WORLDS.length];
          handleSelectWorld(next.id);
          return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (selectedModeRef.current !== 'world') {
            handleSelectMode('world');
          }
          const idx = WORLDS.findIndex((w) => w.id === selectedWorldIdRef.current);
          const prev = WORLDS[(idx - 1 + WORLDS.length) % WORLDS.length];
          handleSelectWorld(prev.id);
          return;
        }
        return;
      }

      if (state === 'PLAYING') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (!e.repeat) handlePause();
          return;
        }
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (!e.repeat) {
            engineRef.current?.handleJumpDown();
          }
          return;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          engineRef.current?.handleDuckDown();
          return;
        }
        return;
      }

      if (state === 'PAUSED') {
        if (e.repeat) return;
        if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Enter' || e.code === 'Space') {
          handleResume();
        }
        return;
      }

      if (state === 'GAME_OVER') {
        if (e.repeat) return;
        if (e.code === 'Space' || e.code === 'Enter') {
          if (performance.now() - gameOverTimestampRef.current > 240) {
            handleStartRun();
          }
        } else if (e.code === 'Escape') {
          handleReturnLobby();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engineRef.current?.handleJumpUp();
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        engineRef.current?.handleDuckUp();
      }
    };

    const onBlur = () => {
      engineRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    handlePause,
    handleResume,
    handleReturnLobby,
    handleSelectMode,
    handleSelectWorld,
    handleStartRun,
  ]);

  const uiWorld =
    gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'GAME_OVER'
      ? activeWorld
      : lobbyDisplayWorld;

  return (
    <main
      className="relative w-screen h-dvh overflow-hidden select-none"
      style={{ backgroundColor: uiWorld.palette.skyTop }}
    >
      {/* Isolated 60fps Canvas Viewport */}
      <div
        className="absolute inset-0 touch-none"
        onMouseDown={() => {
          if (gameState === 'PLAYING') {
            engineRef.current?.handleJumpDown();
          }
        }}
        onMouseUp={() => {
          if (gameState === 'PLAYING') {
            engineRef.current?.handleJumpUp();
          }
        }}
        onTouchStart={(e) => {
          if (gameState === 'PLAYING') {
            e.preventDefault();
            engineRef.current?.handleJumpDown();
          }
        }}
        onTouchEnd={(e) => {
          if (gameState === 'PLAYING') {
            e.preventDefault();
            engineRef.current?.handleJumpUp();
          }
        }}
        onTouchCancel={() => {
          if (gameState === 'PLAYING') {
            engineRef.current?.handleJumpUp();
          }
        }}
      >
        <canvas ref={canvasRef} className="block w-full h-full touch-none" />
      </div>

      {/* Lobby / Title Screen */}
      {gameState === 'TITLE_MENU' && (
        <LobbyOverlay
          language={language}
          selectedMode={selectedMode}
          selectedWorld={lobbyDisplayWorld}
          dailyWorld={dailyWorld}
          dailyChallenge={dailyChallenge}
          selectedTitle={selectedTitle}
          selectedModifiers={selectedModifiers}
          highScores={highScores}
          relayHighScore={relayHighScore}
          hasGhost={hasGhost}
          totalRuns={totalRuns}
          coins={coins}
          readyRewards={readyRewards}
          shieldCharges={shieldCharges}
          headStartCharges={headStartCharges}
          muted={muted}
          onSelectMode={handleSelectMode}
          onSelectWorld={handleSelectWorld}
          onStartRun={handleStartRun}
          onOpenModifiers={() => {
            soundSynth.playSelect();
            setShowModifiers(true);
          }}
          onOpenCustomize={() => {
            soundSynth.playSelect();
            setShowCustomize(true);
          }}
          onOpenQuests={handleOpenQuests}
          onOpenProfile={() => {
            soundSynth.playSelect();
            setShowProfile(true);
          }}
          onToggleMute={handleToggleMute}
          onToggleLanguage={handleToggleLanguage}
        />
      )}

      {/* Active Play HUD */}
      {gameState === 'PLAYING' && (
        <GameHud
          language={language}
          mode={selectedMode}
          world={activeWorld}
          score={score}
          highScore={activeHighScore}
          runCoins={runCoins}
          difficultyTier={difficultyTier}
          speedMultiplier={speedMultiplier}
          milestoneActive={milestoneActive}
          shieldActive={shieldActive}
          combo={combo}
          comboTimerRatio={comboTimerRatio}
          hazardAlert={hazardAlert}
          frenzyPhase={frenzyPhase}
          frenzyTimerRatio={frenzyTimerRatio}
          frenzyWaveCount={frenzyWaveCount}
          specialEvent={specialEvent}
          activeModifiers={selectedModifiers}
          muted={muted}
          onPause={handlePause}
          onToggleMute={handleToggleMute}
          onTouchJumpStart={() => engineRef.current?.handleJumpDown()}
          onTouchJumpEnd={() => engineRef.current?.handleJumpUp()}
          onTouchDuckStart={() => engineRef.current?.handleDuckDown()}
          onTouchDuckEnd={() => engineRef.current?.handleDuckUp()}
        />
      )}

      {/* Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseModal
          language={language}
          world={activeWorld}
          score={score}
          onResume={handleResume}
          onRestart={handleStartRun}
          onReturnLobby={handleReturnLobby}
          onToggleLanguage={handleToggleLanguage}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'GAME_OVER' &&
        lastRunStats &&
        !showCustomize &&
        !showQuests &&
        !showProfile && (
          <GameOverModal
            language={language}
            world={activeWorld}
            stats={lastRunStats}
            highScore={activeHighScore}
            totalCoins={coins}
            readyRewards={readyRewards}
            onPlayAgain={handleStartRun}
            onOpenCustomize={() => {
              soundSynth.playSelect();
              setShowCustomize(true);
            }}
            onOpenQuests={handleOpenQuests}
            onOpenProfile={() => {
              soundSynth.playSelect();
              setShowProfile(true);
            }}
            onReturnLobby={handleReturnLobby}
          />
        )}

      {/* Dino Shop Modal */}
      {showCustomize && (
        <CustomizeModal
          language={language}
          world={uiWorld}
          coins={coins}
          selectedSkin={selectedSkin}
          selectedHat={selectedHat}
          selectedTrail={selectedTrail}
          hatTints={hatTints}
          unlockedSkins={unlockedSkins}
          unlockedHats={unlockedHats}
          unlockedTrails={unlockedTrails}
          magnetLevel={magnetLevel}
          coinGreedLevel={coinGreedLevel}
          shieldCharges={shieldCharges}
          headStartCharges={headStartCharges}
          onClose={() => {
            soundSynth.playSelect();
            setShowCustomize(false);
          }}
          onSelectOrUnlockSkin={handleSelectOrUnlockSkin}
          onSelectOrUnlockHat={handleSelectOrUnlockHat}
          onSetHatTint={handleSetHatTint}
          onSelectOrUnlockTrail={handleSelectOrUnlockTrail}
          onBuyMagnetUpgrade={handleBuyMagnetUpgrade}
          onBuyGreedUpgrade={handleBuyGreedUpgrade}
          onBuyShield={handleBuyShield}
          onBuyHeadStart={handleBuyHeadStart}
        />
      )}

      {/* Daily Quests & Achievements Modal */}
      {showQuests && (
        <QuestsModal
          language={language}
          world={uiWorld}
          coins={coins}
          dailyState={dailyState}
          lifetimeStats={lifetimeStats}
          totalRuns={totalRuns}
          unlockedSkins={unlockedSkins}
          unlockedHats={unlockedHats}
          unlockedTrails={unlockedTrails}
          achievements={achievements}
          onClose={() => {
            soundSynth.playSelect();
            setShowQuests(false);
          }}
          onClaimQuest={handleClaimQuest}
          onClaimAchievement={handleClaimAchievement}
          onClaimAll={handleClaimAll}
        />
      )}

      {/* Player Profile & Career Stats Modal */}
      {showProfile && (
        <ProfileModal
          language={language}
          world={uiWorld}
          playerName={playerName}
          profileCreatedAt={profileCreatedAt}
          coins={coins}
          selectedSkin={selectedSkin}
          selectedHat={selectedHat}
          selectedTrail={selectedTrail}
          selectedTitle={selectedTitle}
          hatTints={hatTints}
          unlockedSkins={unlockedSkins}
          unlockedHats={unlockedHats}
          unlockedTrails={unlockedTrails}
          unlockedTitles={unlockedTitles}
          highScores={highScores}
          relayHighScore={relayHighScore}
          dailyChallenge={dailyChallenge}
          dailyWorld={dailyWorld}
          ghostRuns={ghostRuns}
          totalRuns={totalRuns}
          lifetimeStats={lifetimeStats}
          achievements={achievements}
          fullProgressSnapshot={buildProgressSnapshot}
          onUpdatePlayerName={handleUpdatePlayerName}
          onSelectTitle={handleSelectTitle}
          onImportSave={handleImportSave}
          onResetProgress={handleResetProgress}
          onClose={() => {
            soundSynth.playSelect();
            setShowProfile(false);
          }}
        />
      )}

      {/* Run Modifiers Modal */}
      {showModifiers && (
        <ModifiersModal
          language={language}
          world={uiWorld}
          selectedModifiers={selectedModifiers}
          onToggleModifier={handleToggleModifier}
          onClearModifiers={handleClearModifiers}
          onClose={() => {
            soundSynth.playSelect();
            setShowModifiers(false);
          }}
        />
      )}
    </main>
  );
}
