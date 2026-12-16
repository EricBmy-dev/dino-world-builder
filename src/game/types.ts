export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Language = 'fr' | 'en';

export type GameMode = 'world' | 'relay' | 'daily';

export type FrenzyPhase = 'none' | 'warning' | 'active';

export type RunModifierId =
  | 'turbo-15'
  | 'inverted-gravity'
  | 'chaos-waves'
  | 'hardcore-zero-error';

export type SpecialEventKind = 'none' | 'starfall' | 'alpha-boss';

export interface SpecialEventStatus {
  kind: SpecialEventKind;
  phase: 'none' | 'warning' | 'active';
  timerRatio: number;
  bossPass: number;
  bossTotal: number;
  bossLane: 'none' | 'high' | 'low';
}

export interface AlphaBossState {
  active: boolean;
  phase: 'warning' | 'telegraph' | 'swoop';
  pass: number;
  totalPasses: number;
  lane: 'high' | 'low';
  x: number;
  y: number;
  width: number;
  height: number;
  timer: number;
  maxTimer: number;
  flapTimer: number;
  flapFrame: number;
  hitPlayerThisPass: boolean;
}

export type HazardAlertKind =
  | 'none'
  | 'sandstorm'
  | 'eruption'
  | 'tailwind'
  | 'headwind'
  | 'sakura-wind'
  | 'meteor';

export type WorldId =
  | 'classic-desert'
  | 'volcanic-cinder'
  | 'arctic-glacier'
  | 'kyoto-dusk'
  | 'lunar-orbit';

export type ObstacleKind =
  | 'ground-small'
  | 'ground-tall'
  | 'ground-cluster'
  | 'air-flyer';

export interface WorldPalette {
  skyTop: string;
  skyBottom: string;
  /** Used during night cycle in Classic Desert or deep atmosphere */
  nightSkyTop: string;
  nightSkyBottom: string;
  groundFill: string;
  groundLine: string;
  groundDetail: string;
  dinoPrimary: string;
  dinoAccent: string;
  dinoEye: string;
  obstaclePrimary: string;
  obstacleSecondary: string;
  flyerPrimary: string;
  flyerAccent: string;
  parallaxFar: string;
  parallaxMid: string;
  particleColor: string;
  particleAlt: string;
  uiSurface: string;
  uiSurfaceBorder: string;
  uiText: string;
  uiMuted: string;
  uiAccent: string;
  uiAccentText: string;
  isDarkTheme: boolean;
}

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  trait: string;
  hazardSummary: string;
  gravityScale: number;
  jumpScale: number;
  baseSpeed: number;
  maxSpeed: number;
  hasDayNightCycle: boolean;
  audioPitchOffset: number;
  palette: WorldPalette;
}

export interface Hitbox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DinoState {
  x: number;
  y: number; // height above ground (0 = grounded)
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  isDucking: boolean;
  isDead: boolean;
  runFrame: number;
  runTimer: number;
  squashX: number;
  squashY: number;
  jumpHoldTime: number;
  jumpBufferTimer: number;
}

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  variant: number; // 0, 1, 2 for visual variation
  x: number;
  y: number; // height above ground (0 for ground obstacles, >0 for flyers)
  baseY: number;
  waveAmp: number;
  wavePhase: number;
  speedMult: number;
  width: number;
  height: number;
  flapTimer: number;
  flapFrame: number;
  passed: boolean;
  minClearance: number;
}

export interface WorldHazard {
  id: number;
  kind: 'magma-plume' | 'lunar-meteor' | 'sakura-swirl';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  timer: number;
  maxTimer: number;
  warned: boolean;
  erupted: boolean;
  passed: boolean;
  minClearance: number;
}

export interface GhostSample {
  d: number;
  y: number;
  duck?: boolean;
}

export interface FloatingCallout {
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export type SkinId =
  | 'biome-classic'
  | 'jade-emerald'
  | 'golden-rex'
  | 'frost-mint'
  | 'crimson-ash'
  | 'sunset-coral'
  | 'cyber-cobalt'
  | 'midnight-plum'
  | 'obsidian-ghost'
  | 'prismatic-gold';

export type HatId =
  | 'none'
  | 'cap'
  | 'bandana'
  | 'tophat'
  | 'strawhat'
  | 'propeller'
  | 'viking'
  | 'headphones'
  | 'crown'
  | 'wizard'
  | 'halo';

export type TrailId =
  | 'none'
  | 'ember-sparks'
  | 'frost-crystals'
  | 'sakura-wind'
  | 'gold-glitter'
  | 'starlight-wake';

export interface CoinPickup {
  id: number;
  x: number;
  y: number; // height above ground
  radius: number;
  collected: boolean;
  bobOffset: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'dust' | 'ambient' | 'burst';
  rotation: number;
  vRot: number;
}

export interface SceneryProp {
  x: number;
  yRatio: number; // 0..1 of sky height
  speedFactor: number;
  scale: number;
  variant: number;
}

export interface RunStats {
  mode: GameMode;
  score: number;
  obstaclesCleared: number;
  peakSpeed: number;
  peakMultiplier: number;
  difficultyTier: number;
  isNewBest: boolean;
  coinsCollected: number;
  distanceBonusCoins: number;
  totalCoinsEarned: number;
  nearMissCount: number;
  maxCombo: number;
  biomesVisited: number;
  frenziesCleared: number;
  frenzyBonusCoins: number;
  beatGhost: boolean;
  eventsCleared: number;
  bossesDefeated: number;
  modifiers: RunModifierId[];
}

export type DailyQuestKind =
  | 'single-score'
  | 'total-score'
  | 'track-coins'
  | 'clear-obstacles'
  | 'worlds-today'
  | 'world-score';

export interface DailyQuestProgress {
  id: string;
  kind: DailyQuestKind;
  title: string;
  description: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
  targetWorldId?: WorldId;
}

export interface DailyQuestState {
  dateKey: string;
  quests: DailyQuestProgress[];
  worldsPlayedToday: WorldId[];
}

export type AchievementId =
  | 'first-run'
  | 'score-100'
  | 'score-500'
  | 'score-1000'
  | 'all-worlds'
  | 'coins-50'
  | 'obstacles-150'
  | 'cosmetics-3';

export interface AchievementProgress {
  unlocked: boolean;
  claimed: boolean;
}

export type TitleId =
  | 'rookie'
  | 'acrobat'
  | 'frenzy-survivor'
  | 'ghost-slayer'
  | 'world-hopper'
  | 'relay-champion'
  | 'daily-challenger'
  | 'apex-dino';

export interface DailyChallengeState {
  dateKey: string;
  highScore: number;
  runs: number;
}

export interface LifetimeStats {
  totalObstaclesCleared: number;
  totalTrackCoins: number;
  bestSingleScore: number;
  worldsPlayed: WorldId[];
  totalScore: number;
  totalNearMisses: number;
  bestCombo: number;
  totalCoinsEarned: number;
  peakSpeed: number;
  peakMultiplier: number;
  relayRuns: number;
  worldRuns: Record<WorldId, number>;
  totalFrenziesCleared: number;
  totalGhostsBeaten: number;
  dailyRuns: number;
  bestRelayScore: number;
  bestDailyScore: number;
  totalEventsCleared?: number;
  totalBossesDefeated?: number;
}

export interface SavedProgress {
  playerName: string;
  profileCreatedAt: string;
  language: Language;
  selectedMode: GameMode;
  selectedWorld: WorldId;
  selectedModifiers: RunModifierId[];
  muted: boolean;
  highScores: Record<WorldId, number>;
  relayHighScore: number;
  dailyChallenge: DailyChallengeState;
  ghostRuns: Partial<Record<string, GhostSample[]>>;
  totalRuns: number;
  coins: number;
  selectedSkin: SkinId;
  selectedHat: HatId;
  selectedTrail: TrailId;
  selectedTitle: TitleId;
  hatTints?: Partial<Record<HatId, string>>;
  unlockedSkins: SkinId[];
  unlockedHats: HatId[];
  unlockedTrails: TrailId[];
  unlockedTitles: TitleId[];
  magnetLevel: number;
  coinGreedLevel: number;
  shieldCharges: number;
  headStartCharges: number;
  dailyState: DailyQuestState;
  lifetimeStats: LifetimeStats;
  achievements: Record<AchievementId, AchievementProgress>;
}
