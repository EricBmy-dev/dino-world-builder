import { soundSynth } from './audio';
import { TRAIL_MAP } from './cosmetics';
import { computeModifierCoinMultiplier } from './modifiers';
import {
  drawAlphaBoss,
  drawBiomeBanner,
  drawCoin,
  drawDino,
  drawFloatingCallouts,
  drawFrenzyOverlay,
  drawGhostDino,
  drawGround,
  drawObstacle,
  drawParticles,
  drawSpecialEventOverlay,
  drawWeatherOverlay,
  drawWorldHazard,
  drawWorldSkyAndParallax,
} from './sprites';
import { getDailyChallengeSeed, getDailyChallengeWorld } from './titles';
import {
  AlphaBossState,
  CoinPickup,
  DinoState,
  FloatingCallout,
  FrenzyPhase,
  GameMode,
  GameState,
  GhostSample,
  HatId,
  HazardAlertKind,
  Hitbox,
  Obstacle,
  ObstacleKind,
  Particle,
  RunModifierId,
  RunStats,
  SceneryProp,
  SkinId,
  SpecialEventKind,
  SpecialEventStatus,
  TrailId,
  WorldConfig,
  WorldHazard,
  WorldId,
} from './types';
import { WORLDS } from './worlds';

const BASE_GRAVITY = 2150;
const JUMP_VELOCITY = 710;
const PARTICLE_POOL_SIZE = 72;
const RELAY_STEP_SCORE = 450;
const FRENZY_STEP_SCORE = 600;
const FRENZY_WARNING_DURATION = 2.2;
const FRENZY_ACTIVE_DURATION = 8.5;
const SPECIAL_EVENT_STEP_SCORE = 1000;
const STARFALL_WARNING_DURATION = 1.6;
const STARFALL_ACTIVE_DURATION = 8.0;
const BOSS_WARNING_DURATION = 1.8;
const BOSS_TELEGRAPH_DURATION = 0.82;
const BOSS_TOTAL_PASSES = 3;
const GHOST_SAMPLE_STEP = 0.1;
const MAX_GHOST_SAMPLES = 1800;

export interface EngineCallbacks {
  onScoreChange: (score: number, milestoneActive: boolean) => void;
  onRunCoinsChange: (coins: number) => void;
  onDifficultyChange: (tier: number, speedMultiplier: number) => void;
  onShieldChange: (active: boolean) => void;
  onComboChange: (combo: number, nearMissCount: number, timerRatio: number) => void;
  onHazardChange: (alert: HazardAlertKind) => void;
  onFrenzyChange: (phase: FrenzyPhase, timerRatio: number, waveCount: number) => void;
  onSpecialEventChange: (status: SpecialEventStatus) => void;
  onActiveWorldChange: (world: WorldConfig) => void;
  onGameOver: (stats: RunStats, recordedGhost: GhostSample[]) => void;
}

export interface EngineLocalizedLabels {
  worldNames: Record<WorldId, string>;
  nearMiss: string;
  overtake: string;
  ghost: string;
  frenzyCleared: string;
  starfallClear: string;
  alphaDefeated: string;
  alphaDuck: string;
  alphaJump: string;
}

export class DinoEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private world: WorldConfig;
  private selectedSoloWorld: WorldConfig;
  private dailyWorld: WorldConfig = getDailyChallengeWorld();
  private dailySeed = getDailyChallengeSeed();
  private prngState = 1;
  private callbacks: EngineCallbacks;

  private mode: GameMode = 'world';
  private relayIndex = 0;
  private biomesVisited = 1;
  private biomeBannerAlpha = 0;

  private labels: EngineLocalizedLabels = {
    worldNames: {
      'classic-desert': 'Désert Chrome',
      'volcanic-cinder': "Caldeira d'Obsidienne",
      'arctic-glacier': 'Toundra Glaciaire',
      'kyoto-dusk': 'Crépuscule de Kyoto',
      'lunar-orbit': 'Cratère Lunaire',
    },
    nearMiss: 'FRÔLÉ',
    overtake: 'DÉPASSÉ !',
    ghost: 'RECORD',
    frenzyCleared: 'FRÉNÉSIE !',
    starfallClear: 'ÉTOILES DORÉES !',
    alphaDefeated: 'COFFRE BOSS +15',
    alphaDuck: 'BAISSER !',
    alphaJump: 'SAUTER !',
  };

  private gameState: GameState = 'TITLE_MENU';
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private timeSec = 0;
  private runTimeSec = 0;

  private width = 1200;
  private height = 720;
  private dpr = 1;
  private groundY = 520;

  private speed = 420;
  private peakSpeed = 420;
  private scrollDist = 0;
  private distanceScore = 0;
  private lastReportedScore = -1;
  private lastMilestoneHundred = 0;
  private milestoneFlashTimer = 0;
  private obstaclesCleared = 0;
  private highScore = 0;

  private nightBlend = 0;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private flashAlpha = 0;

  private nextObstacleDist = 360;
  private obstacleIdCounter = 1;
  private coinIdCounter = 1;
  private hazardIdCounter = 1;
  private ambientSpawnTimer = 0;
  private difficultyTier = 1;
  private lastReportedMult = 1.0;
  private queuedHighFlyer = false;

  private runCoins = 0;
  private skinId: SkinId = 'biome-classic';
  private hatId: HatId = 'none';
  private hatTint: string | null = null;
  private trailId: TrailId = 'none';
  private magnetLevel = 0;
  private coinGreedLevel = 0;
  private shieldActive = false;
  private invulnerableTimer = 0;
  private headStartTimer = 0;

  // Near-miss & streak combo state
  private nearMissCombo = 0;
  private nearMissCount = 0;
  private maxCombo = 0;
  private comboTimer = 0;
  private lastReportedCombo = 0;
  private callouts: FloatingCallout[] = [];

  // World-specific hazard state
  private hazards: WorldHazard[] = [];
  private hazardCooldown = 8;
  private activeHazardAlert: HazardAlertKind = 'none';
  private weatherAlertTimer = 0;

  // Ghost runner state
  private ghostPlayback: GhostSample[] = [];
  private ghostRecording: GhostSample[] = [];
  private ghostSampleAccum = 0;
  private wasGhostAhead: boolean | null = null;
  private hadGhostAtStart = false;

  // Frenzy wave state
  private frenzyPhase: FrenzyPhase = 'none';
  private frenzyTimer = 0;
  private frenzyWaveCount = 0;
  private frenziesCleared = 0;
  private frenzyBonusCoins = 0;
  private nextFrenzyScore = FRENZY_STEP_SCORE;

  // Run Modifiers & 1,000-pt Special Events (Starfall / Alpha Boss)
  private activeModifiers: RunModifierId[] = [];
  private specialEventKind: SpecialEventKind = 'none';
  private specialEventPhase: 'none' | 'warning' | 'active' = 'none';
  private specialEventTimer = 0;
  private nextEventScore = SPECIAL_EVENT_STEP_SCORE;
  private eventCycleIndex = 0;
  private starfallCoinTimer = 0;
  private eventsCleared = 0;
  private bossesDefeated = 0;
  private alphaBoss: AlphaBossState = {
    active: false,
    phase: 'warning',
    pass: 0,
    totalPasses: BOSS_TOTAL_PASSES,
    lane: 'high',
    x: 0,
    y: 34,
    width: 82,
    height: 42,
    timer: 0,
    maxTimer: BOSS_WARNING_DURATION,
    flapTimer: 0,
    flapFrame: 0,
    hitPlayerThisPass: false,
  };

  private heldJump = false;
  private heldDuck = false;
  private lobbyHopTimer = 3.6;

  private dino: DinoState;
  private obstacles: Obstacle[] = [];
  private coins: CoinPickup[] = [];
  private particles: Particle[] = [];
  private sceneryProps: SceneryProp[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    initialWorld: WorldConfig,
    initialMode: GameMode,
    initialHighScore: number,
    initialSkin: SkinId,
    initialHat: HatId,
    initialTrail: TrailId,
    magnetLevel: number,
    coinGreedLevel: number,
    initialGhost: GhostSample[],
    callbacks: EngineCallbacks,
    initialHatTint: string | null = null
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.world = initialWorld;
    this.selectedSoloWorld = initialWorld;
    this.mode = initialMode;
    this.highScore = initialHighScore;
    this.skinId = initialSkin;
    this.hatId = initialHat;
    this.hatTint = initialHatTint;
    this.trailId = initialTrail;
    this.magnetLevel = magnetLevel;
    this.coinGreedLevel = coinGreedLevel;
    this.ghostPlayback = initialGhost;
    this.callbacks = callbacks;

    this.dino = this.createInitialDino();
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        alpha: 1,
        life: 0,
        maxLife: 1,
        color: '#888888',
        kind: 'dust',
        rotation: 0,
        vRot: 0,
      });
    }

    this.initSceneryProps();
    this.resize();
  }

  private createInitialDino(): DinoState {
    return {
      x: 78,
      y: 0,
      vy: 0,
      width: 44,
      height: 48,
      isGrounded: true,
      isDucking: false,
      isDead: false,
      runFrame: 0,
      runTimer: 0,
      squashX: 1,
      squashY: 1,
      jumpHoldTime: 0,
      jumpBufferTimer: 0,
    };
  }

  private initSceneryProps() {
    this.sceneryProps = [];
    for (let i = 0; i < 6; i++) {
      this.sceneryProps.push({
        x: i * 260 + Math.random() * 120,
        yRatio: 0.14 + (i % 3) * 0.11 + Math.random() * 0.05,
        speedFactor: 0.12 + (i % 3) * 0.05,
        scale: 0.75 + (i % 3) * 0.25,
        variant: i % 3,
      });
    }
  }

  public resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    this.height = Math.max(320, Math.floor(rect?.height ?? window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.groundY = Math.round(this.height * 0.74);
    this.dino.x = this.width < 640 ? 44 : Math.min(120, Math.round(this.width * 0.11));
  }

  public setLocalizedLabels(labels: EngineLocalizedLabels) {
    this.labels = labels;
  }

  public setDailyChallenge(seed: number, dailyWorld: WorldConfig) {
    this.dailySeed = seed >>> 0 || 1;
    this.dailyWorld = dailyWorld;
    if (this.mode === 'daily' && this.gameState === 'TITLE_MENU') {
      this.world = dailyWorld;
      soundSynth.setPitchScale(dailyWorld.audioPitchOffset);
    }
  }

  public setWorld(world: WorldConfig, highScore: number) {
    this.selectedSoloWorld = world;
    this.world = world;
    this.highScore = highScore;
    soundSynth.setPitchScale(world.audioPitchOffset);
    for (const pt of this.particles) {
      if (pt.kind === 'ambient') pt.active = false;
    }
  }

  public setGameMode(mode: GameMode, highScore: number, ghostSamples: GhostSample[]) {
    this.mode = mode;
    this.highScore = highScore;
    this.ghostPlayback = ghostSamples;
    if (mode === 'relay') {
      this.world = WORLDS[0];
    } else if (mode === 'daily') {
      this.world = this.dailyWorld;
    } else {
      this.world = this.selectedSoloWorld;
    }
    soundSynth.setPitchScale(this.world.audioPitchOffset);
    for (const pt of this.particles) {
      if (pt.kind === 'ambient') pt.active = false;
    }
  }

  public setGhostRun(ghostSamples: GhostSample[]) {
    this.ghostPlayback = ghostSamples;
  }

  public setHighScore(highScore: number) {
    this.highScore = highScore;
  }

  public setCosmetics(
    skinId: SkinId,
    hatId: HatId,
    trailId: TrailId,
    hatTint: string | null = null
  ) {
    this.skinId = skinId;
    this.hatId = hatId;
    this.trailId = trailId;
    this.hatTint = hatTint;
  }

  public setUpgrades(magnetLevel: number, coinGreedLevel: number) {
    this.magnetLevel = magnetLevel;
    this.coinGreedLevel = coinGreedLevel;
  }

  public setGameState(nextState: GameState) {
    this.gameState = nextState;
    if (nextState === 'TITLE_MENU') {
      if (this.mode === 'world') {
        this.world = this.selectedSoloWorld;
      } else if (this.mode === 'daily') {
        this.world = this.dailyWorld;
      } else {
        this.world = WORLDS[0];
      }
      soundSynth.setPitchScale(this.world.audioPitchOffset);
      this.resetEntities(false, false, false);
    }
  }

  public startNewRun(
    useShield = false,
    useHeadStart = false,
    modifiers: RunModifierId[] = []
  ) {
    this.prngState = this.dailySeed >>> 0 || 1;
    this.activeModifiers = [...modifiers];
    const hasHardcore = this.activeModifiers.includes('hardcore-zero-error');
    const effectiveShield = hasHardcore ? false : useShield;
    const effectiveHeadStart = hasHardcore ? false : useHeadStart;

    if (this.mode === 'relay') {
      this.world = WORLDS[0];
      this.relayIndex = 0;
      this.biomesVisited = 1;
      soundSynth.setPitchScale(this.world.audioPitchOffset);
      this.callbacks.onActiveWorldChange(this.world);
    } else if (this.mode === 'daily') {
      this.world = this.dailyWorld;
      this.biomesVisited = 1;
      soundSynth.setPitchScale(this.world.audioPitchOffset);
      this.callbacks.onActiveWorldChange(this.world);
    } else {
      this.world = this.selectedSoloWorld;
      this.biomesVisited = 1;
      soundSynth.setPitchScale(this.world.audioPitchOffset);
      this.callbacks.onActiveWorldChange(this.world);
    }

    this.resetEntities(true, effectiveShield, effectiveHeadStart);
    if (this.mode === 'relay' || this.mode === 'daily') {
      this.biomeBannerAlpha = 1.45;
    }
    this.gameState = 'PLAYING';
  }

  private rand(): number {
    if (this.mode !== 'daily') {
      return Math.random();
    }
    let t = (this.prngState += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  private emitSpecialEventStatus() {
    let ratio = 0;
    if (this.specialEventKind === 'starfall') {
      const denom =
        this.specialEventPhase === 'warning'
          ? STARFALL_WARNING_DURATION
          : STARFALL_ACTIVE_DURATION;
      ratio = denom > 0 ? Math.max(0, Math.min(1, this.specialEventTimer / denom)) : 0;
    } else if (this.specialEventKind === 'alpha-boss') {
      if (this.specialEventPhase === 'warning') {
        ratio = Math.max(0, Math.min(1, this.specialEventTimer / BOSS_WARNING_DURATION));
      } else if (this.specialEventPhase === 'active') {
        ratio =
          this.alphaBoss.phase === 'telegraph' && this.alphaBoss.maxTimer > 0
            ? Math.max(0, Math.min(1, this.alphaBoss.timer / this.alphaBoss.maxTimer))
            : 1;
      }
    }

    this.callbacks.onSpecialEventChange({
      kind: this.specialEventKind,
      phase: this.specialEventPhase,
      timerRatio: ratio,
      bossPass: this.alphaBoss.active ? this.alphaBoss.pass : 0,
      bossTotal: this.alphaBoss.totalPasses,
      bossLane: this.alphaBoss.active ? this.alphaBoss.lane : 'none',
    });
  }

  private resetEntities(forPlay: boolean, useShield: boolean, useHeadStart: boolean) {
    if (!forPlay) {
      this.activeModifiers = [];
    }
    const hasTurbo = forPlay && this.activeModifiers.includes('turbo-15');
    const hasChaos = forPlay && this.activeModifiers.includes('chaos-waves');

    this.dino = this.createInitialDino();
    this.dino.x = this.width < 640 ? 44 : Math.min(120, Math.round(this.width * 0.11));
    this.obstacles = [];
    this.coins = [];
    this.hazards = [];
    this.callouts = [];
    this.speed = hasTurbo ? this.world.baseSpeed * 1.5 : this.world.baseSpeed;
    this.peakSpeed = this.speed;
    this.scrollDist = 0;
    this.distanceScore = 0;
    this.runTimeSec = 0;
    this.lobbyHopTimer = 3.2 + Math.random() * 2.0;
    this.lastReportedScore = 0;
    this.lastMilestoneHundred = 0;
    this.milestoneFlashTimer = 0;
    this.obstaclesCleared = 0;
    this.runCoins = 0;
    this.difficultyTier = 1;
    this.lastReportedMult = hasTurbo ? 1.5 : 1.0;
    this.queuedHighFlyer = false;
    this.shieldActive = forPlay && useShield;
    this.headStartTimer = forPlay && useHeadStart ? 1.75 : 0;
    this.invulnerableTimer = forPlay && useHeadStart ? 2.25 : 0;
    this.nightBlend = 0;
    this.hitstopTimer = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
    this.biomeBannerAlpha = 0;
    this.nextObstacleDist = forPlay ? (useHeadStart ? 560 : 460) : 999999;
    this.heldJump = false;
    this.heldDuck = false;

    this.nearMissCombo = 0;
    this.nearMissCount = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.lastReportedCombo = 0;

    this.frenzyPhase = 'none';
    this.frenzyTimer = 0;
    this.frenzyWaveCount = 0;
    this.frenziesCleared = 0;
    this.frenzyBonusCoins = 0;
    this.nextFrenzyScore = FRENZY_STEP_SCORE;

    this.specialEventKind = 'none';
    this.specialEventPhase = 'none';
    this.specialEventTimer = 0;
    this.nextEventScore = SPECIAL_EVENT_STEP_SCORE;
    this.eventCycleIndex = 0;
    this.starfallCoinTimer = 0;
    this.eventsCleared = 0;
    this.bossesDefeated = 0;
    this.alphaBoss.active = false;
    this.alphaBoss.pass = 0;

    this.hazardCooldown = (7 + this.rand() * 4) * (hasChaos ? 0.65 : 1.0);
    this.weatherAlertTimer = 0;
    this.setHazardAlert('none');

    this.ghostRecording = forPlay ? [{ d: 0, y: 0 }] : [];
    this.ghostSampleAccum = 0;
    this.wasGhostAhead = null;
    this.hadGhostAtStart = forPlay && this.ghostPlayback.length >= 2;

    for (const pt of this.particles) {
      if (pt.kind !== 'ambient') pt.active = false;
    }

    this.callbacks.onScoreChange(0, false);
    this.callbacks.onRunCoinsChange(0);
    this.callbacks.onDifficultyChange(1, hasTurbo ? 1.5 : 1.0);
    this.callbacks.onShieldChange(this.shieldActive);
    this.callbacks.onComboChange(0, 0, 0);
    this.callbacks.onFrenzyChange('none', 0, 0);
    this.emitSpecialEventStatus();
  }

  private setHazardAlert(next: HazardAlertKind) {
    if (this.activeHazardAlert !== next) {
      this.activeHazardAlert = next;
      this.callbacks.onHazardChange(next);
    }
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public handleJumpDown() {
    this.heldJump = true;
    if (this.gameState !== 'PLAYING' || this.dino.isDead) return;
    this.dino.jumpBufferTimer = 0.11;
  }

  public handleJumpUp() {
    this.heldJump = false;
  }

  public handleDuckDown() {
    this.heldDuck = true;
  }

  public handleDuckUp() {
    this.heldDuck = false;
  }

  public clearInputs() {
    this.heldJump = false;
    this.heldDuck = false;
  }

  private spawnCallout(text: string, x: number, y: number, color: string) {
    this.callouts.push({
      text,
      x,
      y,
      vy: -44,
      life: 0,
      maxLife: 0.95,
      color,
    });
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    maxLife: number,
    color: string,
    kind: 'dust' | 'ambient' | 'burst',
    vRot = 0
  ) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (!pt.active) {
        pt.active = true;
        pt.x = x;
        pt.y = y;
        pt.vx = vx;
        pt.vy = vy;
        pt.size = size;
        pt.alpha = 1;
        pt.life = 0;
        pt.maxLife = maxLife;
        pt.color = color;
        pt.kind = kind;
        pt.rotation = Math.random() * Math.PI * 2;
        pt.vRot = vRot;
        return;
      }
    }
  }

  private spawnDustBurst(x: number, y: number, count: number) {
    const p = this.world.palette;
    for (let i = 0; i < count; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 18,
        y - Math.random() * 6,
        -60 - Math.random() * 140,
        -25 - Math.random() * 80,
        2.5 + Math.random() * 3.5,
        0.24 + Math.random() * 0.2,
        i % 2 === 0 ? p.particleColor : p.particleAlt,
        'dust'
      );
    }
  }

  private spawnImpactBurst(x: number, y: number) {
    const p = this.world.palette;
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.2;
      const spd = 90 + Math.random() * 240;
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd - 60,
        3 + Math.random() * 4,
        0.38 + Math.random() * 0.25,
        i % 2 === 0 ? p.dinoAccent : p.obstacleSecondary,
        'burst',
        (Math.random() - 0.5) * 8
      );
    }
  }

  private updateAmbientParticles(dt: number, activeSpeed: number) {
    this.ambientSpawnTimer -= dt;
    if (this.ambientSpawnTimer <= 0) {
      const p = this.world.palette;
      if (this.world.id === 'volcanic-cinder') {
        this.ambientSpawnTimer = 0.08;
        this.spawnParticle(
          Math.random() * (this.width + 120),
          this.groundY + 6,
          -activeSpeed * 0.25 - Math.random() * 40,
          -45 - Math.random() * 75,
          2.5 + Math.random() * 3,
          1.4 + Math.random() * 1.2,
          Math.random() > 0.4 ? p.particleColor : p.particleAlt,
          'ambient',
          2
        );
      } else if (this.world.id === 'arctic-glacier') {
        const windPush =
          this.activeHazardAlert === 'tailwind'
            ? 140
            : this.activeHazardAlert === 'headwind'
            ? -140
            : 0;
        this.ambientSpawnTimer = 0.07;
        this.spawnParticle(
          Math.random() * (this.width + 160),
          -8,
          -activeSpeed * 0.22 - 20 - Math.random() * 40 + windPush,
          45 + Math.random() * 55,
          2.5 + Math.random() * 3,
          2.8,
          Math.random() > 0.3 ? p.particleColor : p.particleAlt,
          'ambient',
          1.5
        );
      } else if (this.world.id === 'kyoto-dusk') {
        this.ambientSpawnTimer = 0.14;
        this.spawnParticle(
          Math.random() * (this.width + 180),
          -8,
          -activeSpeed * 0.32 - 30 - Math.random() * 45,
          32 + Math.random() * 35,
          4 + Math.random() * 3,
          3.2,
          Math.random() > 0.3 ? p.particleColor : p.particleAlt,
          'ambient',
          3.5
        );
      } else if (this.world.id === 'lunar-orbit') {
        this.ambientSpawnTimer = 0.16;
        this.spawnParticle(
          this.width + 10,
          Math.random() * (this.groundY - 30) + 15,
          -activeSpeed * 0.55 - Math.random() * 90,
          (Math.random() - 0.5) * 12,
          2 + Math.random() * 2,
          2.2,
          Math.random() > 0.5 ? p.particleColor : p.particleAlt,
          'ambient'
        );
      } else {
        this.ambientSpawnTimer = 0.25;
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (!pt.active) continue;
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        pt.active = false;
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rotation += pt.vRot * dt;
      if (pt.kind === 'burst') {
        pt.vy += 650 * dt;
      }
      const progress = pt.life / pt.maxLife;
      pt.alpha = pt.kind === 'ambient' ? Math.sin(progress * Math.PI) * 0.85 : 1 - progress;
    }
  }

  private updateCallouts(dt: number) {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.y += c.vy * dt;
      if (c.life >= c.maxLife) {
        this.callouts.splice(i, 1);
      }
    }
  }

  private sampleGhostAtCurrentTime(): { d: number; y: number; duck: boolean } | null {
    const arr = this.ghostPlayback;
    if (arr.length < 2) return null;
    const rawIdx = this.runTimeSec / GHOST_SAMPLE_STEP;
    const idx = Math.floor(rawIdx);
    if (idx >= arr.length - 1) {
      const last = arr[arr.length - 1];
      const prev = arr[arr.length - 2];
      const extraSteps = rawIdx - (arr.length - 1);
      const stepDist = last.d - prev.d;
      return {
        d: last.d + stepDist * extraSteps,
        y: last.y,
        duck: Boolean(last.duck),
      };
    }
    const frac = rawIdx - idx;
    const a = arr[idx];
    const b = arr[idx + 1];
    return {
      d: a.d + (b.d - a.d) * frac,
      y: a.y + (b.y - a.y) * frac,
      duck: Boolean(a.duck),
    };
  }

  private update(dt: number) {
    this.timeSec += dt;

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.biomeBannerAlpha > 0) {
      this.biomeBannerAlpha = Math.max(0, this.biomeBannerAlpha - dt * 0.72);
    }

    if (this.gameState === 'PAUSED') {
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      if (this.hitstopTimer <= 0) {
        this.hitstopTimer = 0;
        const finalScore = Math.floor(this.distanceScore);
        const isNewBest = finalScore > this.highScore;
        if (isNewBest) {
          this.highScore = finalScore;
        }
        this.gameState = 'GAME_OVER';
        const baseBonus = finalScore / 30;
        const distanceBonusCoins = Math.floor(baseBonus * (1 + this.coinGreedLevel * 0.25));
        const modMult = computeModifierCoinMultiplier(this.activeModifiers);
        const totalCoinsEarned = Math.round((this.runCoins + distanceBonusCoins) * modMult);
        const peakMultiplier = Number((this.peakSpeed / this.world.baseSpeed).toFixed(1));
        this.callbacks.onGameOver(
          {
            mode: this.mode,
            score: finalScore,
            obstaclesCleared: this.obstaclesCleared,
            peakSpeed: Math.round(this.peakSpeed),
            peakMultiplier,
            difficultyTier: this.difficultyTier,
            isNewBest,
            coinsCollected: this.runCoins,
            distanceBonusCoins,
            totalCoinsEarned,
            nearMissCount: this.nearMissCount,
            maxCombo: this.maxCombo,
            biomesVisited: this.biomesVisited,
            frenziesCleared: this.frenziesCleared,
            frenzyBonusCoins: this.frenzyBonusCoins,
            beatGhost: this.hadGhostAtStart && isNewBest,
            eventsCleared: this.eventsCleared,
            bossesDefeated: this.bossesDefeated,
            modifiers: [...this.activeModifiers],
          },
          this.ghostRecording
        );
      }
      return;
    }

    // Lobby idle live camera pan + playful micro-hops & subtle squash/dust
    if (this.gameState === 'TITLE_MENU') {
      const idleSpeed = 165;
      this.scrollDist += idleSpeed * dt;

      if (this.dino.isGrounded) {
        this.lobbyHopTimer -= dt;
        if (this.lobbyHopTimer <= 0) {
          this.lobbyHopTimer = 4.2 + Math.random() * 2.6;
          this.dino.isGrounded = false;
          this.dino.vy = 290 * this.world.jumpScale;
          this.dino.squashX = 0.91;
          this.dino.squashY = 1.1;
          this.spawnDustBurst(this.dino.x + 16, this.groundY, 3);
        }
      } else {
        this.dino.vy -= BASE_GRAVITY * this.world.gravityScale * dt;
        this.dino.y += this.dino.vy * dt;
        if (this.dino.y <= 0) {
          this.dino.y = 0;
          this.dino.vy = 0;
          this.dino.isGrounded = true;
          this.dino.squashX = 1.11;
          this.dino.squashY = 0.89;
          this.spawnDustBurst(this.dino.x + 18, this.groundY, 3);
        }
      }

      this.dino.squashX += (1 - this.dino.squashX) * Math.min(1, dt * 14);
      this.dino.squashY += (1 - this.dino.squashY) * Math.min(1, dt * 14);

      this.dino.runTimer += dt;
      if (this.dino.runTimer >= 0.14) {
        this.dino.runTimer = 0;
        this.dino.runFrame = this.dino.runFrame === 0 ? 1 : 0;
        if (this.dino.isGrounded) {
          this.dino.squashX = Math.max(this.dino.squashX, 1.025);
          this.dino.squashY = Math.min(this.dino.squashY, 0.975);
        }
        if (this.trailId !== 'none') {
          this.spawnTrailParticle(idleSpeed);
        } else if (this.dino.isGrounded && Math.random() > 0.65) {
          this.spawnParticle(
            this.dino.x + 14,
            this.groundY - 2,
            -idleSpeed * 0.45,
            -16 - Math.random() * 18,
            2,
            0.22,
            this.world.palette.groundDetail,
            'dust'
          );
        }
      }
      this.updateSceneryProps(dt, idleSpeed);
      this.updateAmbientParticles(dt, idleSpeed);
      this.updateParticles(dt);
      return;
    }

    if (this.gameState === 'GAME_OVER') {
      this.updateParticles(dt);
      this.updateCallouts(dt);
      return;
    }

    // PLAYING state
    this.runTimeSec += dt;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    // Combo decay timer
    if (this.nearMissCombo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboTimer = 0;
        this.nearMissCombo = 0;
        this.lastReportedCombo = 0;
        this.callbacks.onComboChange(0, this.nearMissCount, 0);
      } else {
        this.callbacks.onComboChange(
          this.nearMissCombo,
          this.nearMissCount,
          Math.max(0, this.comboTimer / 5.5)
        );
      }
    }

    const preScore = Math.floor(this.distanceScore);
    const nextTier =
      preScore >= 850 ? 5 : preScore >= 500 ? 4 : preScore >= 250 ? 3 : preScore >= 100 ? 2 : 1;

    const hasTurbo = this.activeModifiers.includes('turbo-15');
    const hasChaos = this.activeModifiers.includes('chaos-waves');
    const hasHardcore = this.activeModifiers.includes('hardcore-zero-error');

    if (this.headStartTimer > 0) {
      this.headStartTimer = Math.max(0, this.headStartTimer - dt);
      this.speed = this.world.baseSpeed * 2.25;
      if (Math.random() > 0.35) {
        this.spawnParticle(
          this.dino.x + 12,
          this.groundY - this.dino.y - 18 - Math.random() * 14,
          -this.speed * 0.45,
          (Math.random() - 0.5) * 35,
          3.5,
          0.26,
          Math.random() > 0.5 ? '#38BDF8' : '#FDE047',
          'dust'
        );
      }
      if (this.headStartTimer === 0) {
        const cap = this.world.maxSpeed + (hasTurbo ? 160 : 0);
        const floor = hasTurbo ? this.world.baseSpeed * 1.5 : this.world.baseSpeed + 95;
        this.speed = Math.min(cap, floor);
      }
    } else {
      const effectiveMaxSpeed =
        this.world.maxSpeed + (nextTier >= 4 ? 70 : 0) + (hasTurbo ? 160 : 0);
      const speedRamp = (9 + nextTier * 1.8) * (hasHardcore ? 1.12 : 1.0);
      this.speed = Math.min(effectiveMaxSpeed, this.speed + speedRamp * dt);
    }

    const sandstormMult = this.activeHazardAlert === 'sandstorm' ? 1.12 : 1.0;
    const frenzySpeedMult = this.frenzyPhase === 'active' ? 1.1 : 1.0;
    const effectiveSpeed = this.speed * sandstormMult * frenzySpeedMult;

    if (effectiveSpeed > this.peakSpeed) {
      this.peakSpeed = effectiveSpeed;
    }

    this.scrollDist += effectiveSpeed * dt;
    this.distanceScore += (effectiveSpeed / 44) * dt;
    const currentIntScore = Math.floor(this.distanceScore);

    // Frenzy / Rush Wave progression every 600 points (defers if a 1,000-pt Special Event is active)
    if (
      this.frenzyPhase === 'none' &&
      this.specialEventPhase === 'none' &&
      currentIntScore >= this.nextFrenzyScore
    ) {
      this.frenzyPhase = 'warning';
      this.frenzyTimer = FRENZY_WARNING_DURATION;
      soundSynth.playFrenzyWarning();
      this.callbacks.onFrenzyChange('warning', 1, this.frenzyWaveCount + 1);
    } else if (this.frenzyPhase === 'warning') {
      this.frenzyTimer -= dt;
      if (this.frenzyTimer <= 0) {
        this.frenzyPhase = 'active';
        this.frenzyTimer = FRENZY_ACTIVE_DURATION;
        this.frenzyWaveCount += 1;
        this.flashAlpha = 0.2;
        soundSynth.playBiomeShift();
        this.callbacks.onFrenzyChange('active', 1, this.frenzyWaveCount);
      } else {
        this.callbacks.onFrenzyChange(
          'warning',
          Math.max(0, this.frenzyTimer / FRENZY_WARNING_DURATION),
          this.frenzyWaveCount + 1
        );
      }
    } else if (this.frenzyPhase === 'active') {
      this.frenzyTimer -= dt;
      if (this.frenzyTimer <= 0) {
        this.frenzyPhase = 'none';
        this.frenzyTimer = 0;
        this.frenziesCleared += 1;
        this.nextFrenzyScore = Math.max(
          this.nextFrenzyScore + FRENZY_STEP_SCORE,
          (Math.floor(this.distanceScore / FRENZY_STEP_SCORE) + 1) * FRENZY_STEP_SCORE
        );
        this.distanceScore += 75;
        this.runCoins += 6;
        this.frenzyBonusCoins += 6;
        this.callbacks.onRunCoinsChange(this.runCoins);
        this.callbacks.onFrenzyChange('none', 0, this.frenzyWaveCount);
        this.spawnCallout(
          `${this.labels.frenzyCleared} +6`,
          this.dino.x + 36,
          this.groundY - this.dino.y - 72,
          '#FDE047'
        );
        soundSynth.playFrenzyClear();
        for (let p = 0; p < 12; p++) {
          const ang = (Math.PI * 2 * p) / 12;
          this.spawnParticle(
            this.dino.x + 22,
            this.groundY - this.dino.y - 24,
            Math.cos(ang) * 140,
            Math.sin(ang) * 140 - 40,
            4,
            0.42,
            p % 2 === 0 ? '#FDE047' : '#F59E0B',
            'burst'
          );
        }
      } else {
        this.callbacks.onFrenzyChange(
          'active',
          Math.max(0, this.frenzyTimer / FRENZY_ACTIVE_DURATION),
          this.frenzyWaveCount
        );
      }
    }

    // Ghost Runner sample recording & overtake callout
    this.ghostSampleAccum += dt;
    if (
      this.ghostSampleAccum >= GHOST_SAMPLE_STEP &&
      this.ghostRecording.length < MAX_GHOST_SAMPLES
    ) {
      this.ghostSampleAccum -= GHOST_SAMPLE_STEP;
      this.ghostRecording.push({
        d: Math.round(this.scrollDist),
        y: Math.round(this.dino.y),
        ...(this.dino.isDucking ? { duck: true } : {}),
      });
    }

    const ghostState = this.sampleGhostAtCurrentTime();
    if (ghostState) {
      const isGhostAhead = ghostState.d > this.scrollDist + 6;
      if (this.wasGhostAhead === true && !isGhostAhead && this.runTimeSec > 2.5) {
        this.spawnCallout(
          this.labels.overtake,
          this.dino.x + 28,
          this.groundY - this.dino.y - 68,
          '#38BDF8'
        );
      }
      this.wasGhostAhead = isGhostAhead;
    }

    // Biome Relay Mode ("Tour du Monde") seamless biome shifts every 450 points
    if (this.mode === 'relay') {
      const targetStep = Math.floor(currentIntScore / RELAY_STEP_SCORE);
      const targetIdx = targetStep % WORLDS.length;
      if (targetIdx !== this.relayIndex) {
        this.relayIndex = targetIdx;
        this.biomesVisited = Math.min(WORLDS.length, targetStep + 1);
        this.world = WORLDS[targetIdx];
        soundSynth.setPitchScale(this.world.audioPitchOffset);
        soundSynth.playBiomeShift();
        this.flashAlpha = 0.22;
        this.biomeBannerAlpha = 1.65;
        this.weatherAlertTimer = 0;
        this.setHazardAlert('none');
        for (const pt of this.particles) {
          if (pt.kind === 'ambient') pt.active = false;
        }
        this.callbacks.onActiveWorldChange(this.world);
      }
    }

    const roundedMult = Math.round((effectiveSpeed / this.world.baseSpeed) * 10) / 10;
    if (nextTier !== this.difficultyTier || roundedMult !== this.lastReportedMult) {
      this.difficultyTier = nextTier;
      this.lastReportedMult = roundedMult;
      this.callbacks.onDifficultyChange(nextTier, roundedMult);
    }

    // Classic day/night cycle every 700 points
    if (this.world.hasDayNightCycle) {
      const cyclePos = currentIntScore % 950;
      const targetNight = cyclePos >= 700 ? 1 : 0;
      this.nightBlend += (targetNight - this.nightBlend) * Math.min(1, dt * 2.5);
    } else {
      this.nightBlend = 0;
    }

    // Milestone chime every 100 points
    const currentHundred = Math.floor(currentIntScore / 100);
    if (currentHundred > this.lastMilestoneHundred && currentIntScore >= 100) {
      this.lastMilestoneHundred = currentHundred;
      this.milestoneFlashTimer = 1.05;
      soundSynth.playMilestone();
    }
    if (this.milestoneFlashTimer > 0) {
      this.milestoneFlashTimer = Math.max(0, this.milestoneFlashTimer - dt);
    }

    if (currentIntScore !== this.lastReportedScore) {
      this.lastReportedScore = currentIntScore;
      this.callbacks.onScoreChange(currentIntScore, this.milestoneFlashTimer > 0);
    }

    // Dino Physics & Jump Buffering
    if (this.dino.jumpBufferTimer > 0) {
      this.dino.jumpBufferTimer = Math.max(0, this.dino.jumpBufferTimer - dt);
    }

    this.dino.isDucking = this.heldDuck && this.dino.isGrounded;
    this.dino.width = this.dino.isDucking ? 58 : 44;
    this.dino.height = this.dino.isDucking ? 30 : 48;

    if (this.dino.isGrounded && this.dino.jumpBufferTimer > 0 && !this.heldDuck) {
      this.dino.isGrounded = false;
      this.dino.isDucking = false;
      this.dino.vy = JUMP_VELOCITY * this.world.jumpScale;
      this.dino.jumpBufferTimer = 0;
      this.dino.squashX = 0.84;
      this.dino.squashY = 1.18;
      this.spawnDustBurst(this.dino.x + 18, this.groundY, 6);
      soundSynth.playJump();
    }

    if (!this.dino.isGrounded) {
      let gravity = BASE_GRAVITY * this.world.gravityScale;
      if (this.activeHazardAlert === 'tailwind') {
        gravity *= 0.88;
      } else if (this.activeHazardAlert === 'headwind') {
        gravity *= 1.12;
      }
      if (this.heldDuck) {
        gravity *= 2.85;
      } else if (!this.heldJump && this.dino.vy > 180) {
        gravity *= 2.25;
      }
      this.dino.vy -= gravity * dt;
      this.dino.y += this.dino.vy * dt;

      if (this.dino.y <= 0) {
        this.dino.y = 0;
        this.dino.vy = 0;
        this.dino.isGrounded = true;
        this.dino.squashX = 1.18;
        this.dino.squashY = 0.84;
        this.spawnDustBurst(this.dino.x + 20, this.groundY, 5);
        soundSynth.playLand();
      }
    }

    this.dino.squashX += (1 - this.dino.squashX) * Math.min(1, dt * 16);
    this.dino.squashY += (1 - this.dino.squashY) * Math.min(1, dt * 16);

    // Run cycle animation & Equipped Trail
    const strideRate = Math.max(0.055, 0.115 - (effectiveSpeed - this.world.baseSpeed) * 0.00009);
    this.dino.runTimer += dt;
    if (this.dino.runTimer >= strideRate) {
      this.dino.runTimer = 0;
      this.dino.runFrame = this.dino.runFrame === 0 ? 1 : 0;
      if (this.trailId !== 'none') {
        this.spawnTrailParticle(effectiveSpeed);
      } else if (this.dino.isGrounded && Math.random() > 0.45) {
        this.spawnParticle(
          this.dino.x + 14,
          this.groundY - 2,
          -effectiveSpeed * 0.38,
          -15 - Math.random() * 25,
          2.5,
          0.22,
          this.world.palette.particleColor,
          'dust'
        );
      }
    }

    // Scenery, Ambient Particles & Callouts
    this.updateSceneryProps(dt, effectiveSpeed);
    this.updateAmbientParticles(dt, effectiveSpeed);
    this.updateParticles(dt);
    this.updateCallouts(dt);

    // World-Specific Hazard Spawner & Weather Timer
    if (this.weatherAlertTimer > 0) {
      this.weatherAlertTimer = Math.max(0, this.weatherAlertTimer - dt);
      if (this.weatherAlertTimer === 0 && this.hazards.length === 0) {
        this.setHazardAlert('none');
      }
    }

    this.hazardCooldown -= dt;
    if (
      this.hazardCooldown <= 0 &&
      currentIntScore >= (hasChaos ? 35 : 60) &&
      this.headStartTimer <= 0 &&
      this.specialEventKind !== 'alpha-boss' &&
      this.nextObstacleDist > 120
    ) {
      this.triggerWorldHazard();
    }

    // Obstacle Spawning (paused during Alpha Boss sweeps; slightly relaxed during Golden Starfall)
    const isBossEncounter = this.specialEventKind === 'alpha-boss';
    if (!isBossEncounter) {
      this.nextObstacleDist -= effectiveSpeed * dt;
      if (this.nextObstacleDist <= 0) {
        const spawned = this.spawnObstacle(currentIntScore);
        const tierTighten = (this.difficultyTier - 1) * 16;
        const rawMinGap = Math.max(200, 268 - tierTighten) + effectiveSpeed * 0.31;
        const rawMaxGap = rawMinGap + Math.max(95, 225 - (this.difficultyTier - 1) * 28);
        const frenzyTighten = this.frenzyPhase === 'active' ? 0.78 : 1.0;
        const chaosTighten = hasChaos ? 0.82 : 1.0;
        const starfallRelax =
          this.specialEventKind === 'starfall' && this.specialEventPhase === 'active' ? 1.25 : 1.0;
        const gapScale = frenzyTighten * chaosTighten * starfallRelax;
        const minGap = Math.max(175 + effectiveSpeed * 0.22, rawMinGap * gapScale);
        const maxGap = Math.max(minGap + 55, rawMaxGap * gapScale);

        if (
          (this.difficultyTier >= 3 || this.frenzyPhase === 'active') &&
          spawned.kind !== 'air-flyer' &&
          this.rand() < (this.frenzyPhase === 'active' ? 0.38 : 0.28)
        ) {
          this.queuedHighFlyer = true;
          this.nextObstacleDist = Math.max(205, 230 + (effectiveSpeed - this.world.baseSpeed) * 0.16);
        } else {
          this.nextObstacleDist = minGap + this.rand() * (maxGap - minGap);
        }
      }
    }

    // Obstacle Movement, Near-Miss Tracking & Collision
    const dinoBoxes = this.getDinoHitboxes();
    const dinoLeftBound = this.dino.x - 16;
    const dinoRightBound = this.dino.x + this.dino.width + 16;

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      const obsSpeed = effectiveSpeed * obs.speedMult;
      obs.x -= obsSpeed * dt;

      if (obs.kind === 'air-flyer') {
        if (obs.waveAmp > 0) {
          obs.y = obs.baseY + Math.sin(this.timeSec * 3.6 + obs.wavePhase) * obs.waveAmp;
        }
        obs.flapTimer += dt;
        if (obs.flapTimer >= 0.14) {
          obs.flapTimer = 0;
          obs.flapFrame = obs.flapFrame === 0 ? 1 : 0;
        }
      }

      const obsBox = this.getObstacleHitbox(obs);
      if (this.invulnerableTimer <= 0 && this.checkAnyCollision(dinoBoxes, obsBox)) {
        if (this.shieldActive) {
          this.shatterShield(obs.x + obs.width * 0.5, this.groundY - obs.y - obs.height * 0.5);
          this.obstacles.splice(i, 1);
          continue;
        }
        this.triggerCollision();
        return;
      }

      if (!obs.passed && obs.x < dinoRightBound && obs.x + obs.width > dinoLeftBound) {
        const clearance = this.getMinBoxDistance(dinoBoxes, obsBox);
        if (clearance < obs.minClearance) {
          obs.minClearance = clearance;
        }
      }

      if (!obs.passed && obs.x + obs.width < this.dino.x) {
        obs.passed = true;
        this.obstaclesCleared += 1;
        if (obs.minClearance > 0 && obs.minClearance <= 24) {
          this.registerNearMiss();
        }
      }

      if (obs.x + obs.width < -60) {
        this.obstacles.splice(i, 1);
      }
    }

    // Update World Hazards & Collision
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      if (h.kind === 'magma-plume') {
        h.x -= effectiveSpeed * dt;
        h.timer -= dt;
        if (!h.erupted) {
          if (Math.random() > 0.35) {
            this.spawnParticle(
              h.x + Math.random() * h.width,
              this.groundY - 2,
              -effectiveSpeed * 0.3,
              -40 - Math.random() * 55,
              3,
              0.3,
              '#FB923C',
              'dust'
            );
          }
          if (h.timer <= 0) {
            h.erupted = true;
            h.height = 46;
            for (let k = 0; k < 8; k++) {
              this.spawnParticle(
                h.x + h.width * 0.5,
                this.groundY - 12,
                -effectiveSpeed * 0.25 + (Math.random() - 0.5) * 80,
                -120 - Math.random() * 140,
                3.5,
                0.36,
                k % 2 === 0 ? '#FDE047' : '#F97316',
                'burst'
              );
            }
          }
        } else {
          const hBox: Hitbox = {
            x: h.x + 4,
            y: this.groundY - h.height + 6,
            w: Math.max(8, h.width - 8),
            h: Math.max(10, h.height - 6),
          };
          if (this.invulnerableTimer <= 0 && this.checkAnyCollision(dinoBoxes, hBox)) {
            if (this.shieldActive) {
              this.shatterShield(h.x + h.width * 0.5, this.groundY - h.height * 0.5);
              this.hazards.splice(i, 1);
              if (this.hazards.length === 0 && this.weatherAlertTimer <= 0) {
                this.setHazardAlert('none');
              }
              continue;
            }
            this.triggerCollision();
            return;
          }
          if (!h.passed && h.x < dinoRightBound && h.x + h.width > dinoLeftBound) {
            const clearance = this.getMinBoxDistance(dinoBoxes, hBox);
            if (clearance < h.minClearance) h.minClearance = clearance;
          }
        }
        if (!h.passed && h.x + h.width < this.dino.x) {
          h.passed = true;
          if (h.erupted && h.minClearance > 0 && h.minClearance <= 26) {
            this.registerNearMiss();
          }
        }
      } else if (h.kind === 'lunar-meteor') {
        if (h.y > 0) {
          h.x += h.vx * dt;
          h.y += h.vy * dt;
          if (Math.random() > 0.3) {
            this.spawnParticle(
              h.x + h.width * 0.5,
              this.groundY - h.y - h.height * 0.5,
              -h.vx * 0.2,
              40,
              3,
              0.25,
              '#38BDF8',
              'dust'
            );
          }
          if (h.y <= 0) {
            h.y = 0;
            h.erupted = true;
            this.shakeTimer = Math.max(this.shakeTimer, 0.14);
            this.shakeIntensity = 3.5;
            this.spawnDustBurst(h.x + h.width * 0.5, this.groundY, 8);
          }
        } else {
          h.x -= effectiveSpeed * dt;
        }
        const hBox: Hitbox = {
          x: h.x + 3,
          y: this.groundY - h.y - h.height + 3,
          w: Math.max(8, h.width - 6),
          h: Math.max(8, h.height - 6),
        };
        if (this.invulnerableTimer <= 0 && this.checkAnyCollision(dinoBoxes, hBox)) {
          if (this.shieldActive) {
            this.shatterShield(h.x + h.width * 0.5, this.groundY - h.y - h.height * 0.5);
            this.hazards.splice(i, 1);
            if (this.hazards.length === 0 && this.weatherAlertTimer <= 0) {
              this.setHazardAlert('none');
            }
            continue;
          }
          this.triggerCollision();
          return;
        }
        if (!h.passed && h.x < dinoRightBound && h.x + h.width > dinoLeftBound) {
          const clearance = this.getMinBoxDistance(dinoBoxes, hBox);
          if (clearance < h.minClearance) h.minClearance = clearance;
        }
        if (!h.passed && h.x + h.width < this.dino.x) {
          h.passed = true;
          if (h.minClearance > 0 && h.minClearance <= 26) {
            this.registerNearMiss();
          }
        }
      } else if (h.kind === 'sakura-swirl') {
        h.x -= effectiveSpeed * 1.12 * dt;
        h.y = 66 + Math.sin(this.timeSec * 5 + h.id) * 14;
        if (Math.random() > 0.3) {
          this.spawnParticle(
            h.x,
            this.groundY - h.y,
            -effectiveSpeed * 0.4,
            (Math.random() - 0.5) * 40,
            4,
            0.45,
            '#F472B6',
            'ambient',
            4
          );
        }
      }

      if (h.x + h.width < -80) {
        this.hazards.splice(i, 1);
        if (this.hazards.length === 0 && this.weatherAlertTimer <= 0) {
          this.setHazardAlert('none');
        }
      }
    }

    // Coin Movement, Magnet Pull & Pickup
    const dinoLeft = this.dino.x - 4;
    const dinoRight = this.dino.x + this.dino.width + 4;
    const dinoTop = this.groundY - this.dino.y - this.dino.height - 4;
    const dinoBottom = this.groundY - this.dino.y + 4;
    const dinoCenterX = this.dino.x + this.dino.width * 0.5;
    const dinoCenterY = this.groundY - this.dino.y - this.dino.height * 0.5;
    const magnetRadius =
      this.magnetLevel === 1 ? 80 : this.magnetLevel === 2 ? 130 : this.magnetLevel >= 3 ? 185 : 0;

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.x -= effectiveSpeed * dt;
      if (!coin.collected) {
        let coinY = this.groundY - coin.y;
        if (magnetRadius > 0) {
          const mdx = dinoCenterX - coin.x;
          const mdy = dinoCenterY - coinY;
          const distSq = mdx * mdx + mdy * mdy;
          if (distSq < magnetRadius * magnetRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const pullSpeed = 480 + this.magnetLevel * 140;
            coin.x += (mdx / dist) * pullSpeed * dt;
            coin.y -= (mdy / dist) * pullSpeed * dt;
            coinY = this.groundY - coin.y;
          }
        }

        const nearestX = Math.max(dinoLeft, Math.min(coin.x, dinoRight));
        const nearestY = Math.max(dinoTop, Math.min(coinY, dinoBottom));
        const dx = coin.x - nearestX;
        const dy = coinY - nearestY;
        if (dx * dx + dy * dy <= (coin.radius + 3) * (coin.radius + 3)) {
          coin.collected = true;
          this.runCoins += 1;
          this.callbacks.onRunCoinsChange(this.runCoins);
          soundSynth.playCoin();
          for (let p = 0; p < 6; p++) {
            const ang = (Math.PI * 2 * p) / 6;
            this.spawnParticle(
              coin.x,
              coinY,
              Math.cos(ang) * 90,
              Math.sin(ang) * 90 - 20,
              3.5,
              0.3,
              p % 2 === 0 ? '#FDE047' : '#F59E0B',
              'burst'
            );
          }
        }
      }
      if (coin.collected || coin.x < -40) {
        this.coins.splice(i, 1);
      }
    }

    // 1,000-pt Special Events (Golden Starfall & Alpha Pterodactyl Mini-Boss)
    this.updateSpecialEvents(dt, currentIntScore, effectiveSpeed, dinoBoxes);
  }

  private startNextBossPass(passNum: number) {
    const lane: 'high' | 'low' =
      passNum === 2
        ? this.alphaBoss.lane === 'high'
          ? 'low'
          : 'high'
        : this.rand() < 0.5
        ? 'high'
        : 'low';
    this.alphaBoss.active = true;
    this.alphaBoss.pass = passNum;
    this.alphaBoss.totalPasses = BOSS_TOTAL_PASSES;
    this.alphaBoss.lane = lane;
    this.alphaBoss.phase = 'telegraph';
    this.alphaBoss.x = this.width - 10;
    this.alphaBoss.y = lane === 'high' ? 34 : 8;
    this.alphaBoss.width = 82;
    this.alphaBoss.height = lane === 'high' ? 42 : 38;
    this.alphaBoss.timer = BOSS_TELEGRAPH_DURATION;
    this.alphaBoss.maxTimer = BOSS_TELEGRAPH_DURATION;
    this.alphaBoss.flapTimer = 0;
    this.alphaBoss.flapFrame = 0;
    this.alphaBoss.hitPlayerThisPass = false;
    soundSynth.playBossAlert();
    this.emitSpecialEventStatus();
  }

  private updateSpecialEvents(
    dt: number,
    currentIntScore: number,
    effectiveSpeed: number,
    dinoBoxes: Hitbox[]
  ) {
    if (
      this.specialEventPhase === 'none' &&
      this.frenzyPhase === 'none' &&
      currentIntScore >= this.nextEventScore
    ) {
      const nextKind: SpecialEventKind =
        this.eventCycleIndex % 2 === 0 ? 'starfall' : 'alpha-boss';
      this.specialEventKind = nextKind;
      this.specialEventPhase = 'warning';

      if (nextKind === 'starfall') {
        this.specialEventTimer = STARFALL_WARNING_DURATION;
        soundSynth.playFrenzyWarning();
      } else {
        this.specialEventTimer = BOSS_WARNING_DURATION;
        this.nextObstacleDist = Math.max(this.nextObstacleDist, 420);
        soundSynth.playBossAlert();
      }
      this.emitSpecialEventStatus();
      return;
    }

    if (this.specialEventPhase === 'warning') {
      this.specialEventTimer -= dt;
      if (this.specialEventTimer <= 0) {
        this.specialEventPhase = 'active';
        this.flashAlpha = 0.22;
        if (this.specialEventKind === 'starfall') {
          this.specialEventTimer = STARFALL_ACTIVE_DURATION;
          this.starfallCoinTimer = 0.04;
          soundSynth.playBiomeShift();
        } else {
          this.specialEventTimer = 0;
          this.startNextBossPass(1);
        }
      }
      this.emitSpecialEventStatus();
      return;
    }

    if (this.specialEventPhase !== 'active') return;

    if (this.specialEventKind === 'starfall') {
      this.specialEventTimer -= dt;
      this.starfallCoinTimer -= dt;
      if (this.starfallCoinTimer <= 0) {
        this.starfallCoinTimer = 0.22;
        const arcPhase = (STARFALL_ACTIVE_DURATION - this.specialEventTimer) * 2.4;
        const yPos = Math.round(54 + Math.sin(arcPhase) * 34);
        this.coins.push({
          id: this.coinIdCounter++,
          x: this.width + 24,
          y: yPos,
          radius: 9,
          collected: false,
          bobOffset: arcPhase,
        });
        if (this.rand() < 0.45) {
          this.coins.push({
            id: this.coinIdCounter++,
            x: this.width + 52,
            y: Math.max(20, Math.min(92, yPos + (yPos > 55 ? -28 : 28))),
            radius: 9,
            collected: false,
            bobOffset: arcPhase + 0.8,
          });
        }
        // Golden star particle shower
        this.spawnParticle(
          this.width * (0.25 + this.rand() * 0.75),
          14,
          -effectiveSpeed * 0.55,
          170 + this.rand() * 90,
          3.5,
          0.95,
          this.rand() > 0.4 ? '#FDE047' : '#F59E0B',
          'ambient',
          3
        );
      }

      if (this.specialEventTimer <= 0) {
        this.specialEventKind = 'none';
        this.specialEventPhase = 'none';
        this.specialEventTimer = 0;
        this.eventsCleared += 1;
        this.distanceScore += 100;
        this.nextEventScore = Math.max(
          this.nextEventScore + SPECIAL_EVENT_STEP_SCORE,
          (Math.floor(this.distanceScore / SPECIAL_EVENT_STEP_SCORE) + 1) * SPECIAL_EVENT_STEP_SCORE
        );
        this.eventCycleIndex += 1;
        this.spawnCallout(
          `${this.labels.starfallClear} +100`,
          this.dino.x + 36,
          this.groundY - this.dino.y - 72,
          '#FDE047'
        );
        soundSynth.playFrenzyClear();
        for (let p = 0; p < 12; p++) {
          const ang = (Math.PI * 2 * p) / 12;
          this.spawnParticle(
            this.dino.x + 22,
            this.groundY - this.dino.y - 24,
            Math.cos(ang) * 140,
            Math.sin(ang) * 140 - 30,
            4,
            0.44,
            p % 2 === 0 ? '#FDE047' : '#F59E0B',
            'burst'
          );
        }
      }
      this.emitSpecialEventStatus();
    } else if (this.specialEventKind === 'alpha-boss' && this.alphaBoss.active) {
      if (this.alphaBoss.phase === 'telegraph') {
        this.alphaBoss.x = this.width - 10;
        this.alphaBoss.timer -= dt;
        if (this.alphaBoss.timer <= 0) {
          this.alphaBoss.phase = 'swoop';
          this.alphaBoss.x = this.width + 24;
        }
        this.emitSpecialEventStatus();
        return;
      }

      // Swoop pass
      this.alphaBoss.flapTimer += dt;
      if (this.alphaBoss.flapTimer >= 0.1) {
        this.alphaBoss.flapTimer = 0;
        this.alphaBoss.flapFrame = this.alphaBoss.flapFrame === 0 ? 1 : 0;
      }

      const bossSpeed = Math.max(effectiveSpeed * 1.55, 760);
      this.alphaBoss.x -= bossSpeed * dt;

      if (Math.random() > 0.35) {
        this.spawnParticle(
          this.alphaBoss.x + this.alphaBoss.width,
          this.groundY - this.alphaBoss.y - this.alphaBoss.height * 0.5,
          -bossSpeed * 0.25,
          (Math.random() - 0.5) * 45,
          3.5,
          0.26,
          Math.random() > 0.5 ? '#EF4444' : '#FACC15',
          'dust'
        );
      }

      const bossBox: Hitbox = {
        x: this.alphaBoss.x + 8,
        y: this.groundY - this.alphaBoss.y - this.alphaBoss.height + 6,
        w: Math.max(16, this.alphaBoss.width - 18),
        h: Math.max(14, this.alphaBoss.height - 10),
      };

      if (
        !this.alphaBoss.hitPlayerThisPass &&
        this.invulnerableTimer <= 0 &&
        this.checkAnyCollision(dinoBoxes, bossBox)
      ) {
        this.alphaBoss.hitPlayerThisPass = true;
        if (this.shieldActive) {
          this.shatterShield(
            this.alphaBoss.x + this.alphaBoss.width * 0.5,
            this.groundY - this.alphaBoss.y - this.alphaBoss.height * 0.5
          );
        } else {
          this.triggerCollision();
          return;
        }
      }

      if (this.alphaBoss.x + this.alphaBoss.width < -60) {
        if (this.alphaBoss.pass < this.alphaBoss.totalPasses) {
          this.startNextBossPass(this.alphaBoss.pass + 1);
        } else {
          // Alpha Boss Defeated -> Award Coin Chest (+15 coins + 150 score)
          this.alphaBoss.active = false;
          this.specialEventKind = 'none';
          this.specialEventPhase = 'none';
          this.specialEventTimer = 0;
          this.bossesDefeated += 1;
          this.eventsCleared += 1;
          this.runCoins += 15;
          this.distanceScore += 150;
          this.callbacks.onRunCoinsChange(this.runCoins);
          this.nextObstacleDist = 360;
          this.nextEventScore = Math.max(
            this.nextEventScore + SPECIAL_EVENT_STEP_SCORE,
            (Math.floor(this.distanceScore / SPECIAL_EVENT_STEP_SCORE) + 1) *
              SPECIAL_EVENT_STEP_SCORE
          );
          this.eventCycleIndex += 1;
          this.spawnCallout(
            this.labels.alphaDefeated,
            this.dino.x + 40,
            this.groundY - this.dino.y - 74,
            '#FDE047'
          );
          soundSynth.playChestReward();
          for (let p = 0; p < 18; p++) {
            const ang = (Math.PI * 2 * p) / 18;
            this.spawnParticle(
              this.dino.x + 24,
              this.groundY - this.dino.y - 26,
              Math.cos(ang) * 180,
              Math.sin(ang) * 180 - 50,
              4.5,
              0.52,
              p % 3 === 0 ? '#FDE047' : p % 3 === 1 ? '#F59E0B' : '#EF4444',
              'burst'
            );
          }
          this.emitSpecialEventStatus();
        }
      }
    }
  }

  private triggerWorldHazard() {
    const frenzyFactor = this.frenzyPhase === 'active' ? 0.65 : 1.0;
    const chaosFactor = this.activeModifiers.includes('chaos-waves') ? 0.65 : 1.0;
    const cooldownFactor = frenzyFactor * chaosFactor;
    if (this.world.id === 'classic-desert') {
      this.weatherAlertTimer = 3.6;
      this.setHazardAlert('sandstorm');
      this.hazardCooldown = (16 + this.rand() * 6) * cooldownFactor;
    } else if (this.world.id === 'volcanic-cinder') {
      const startX = this.width + 60;
      this.hazards.push({
        id: this.hazardIdCounter++,
        kind: 'magma-plume',
        x: startX,
        y: 0,
        vx: 0,
        vy: 0,
        width: 28,
        height: 46,
        timer: 0.72,
        maxTimer: 0.72,
        warned: true,
        erupted: false,
        passed: false,
        minClearance: 999,
      });
      this.setHazardAlert('eruption');
      this.hazardCooldown = (10 + this.rand() * 5) * cooldownFactor;
      this.nextObstacleDist = Math.max(this.nextObstacleDist, 230);
    } else if (this.world.id === 'arctic-glacier') {
      const dir: HazardAlertKind = this.rand() < 0.5 ? 'tailwind' : 'headwind';
      this.weatherAlertTimer = 3.8;
      this.setHazardAlert(dir);
      this.hazardCooldown = (14 + this.rand() * 5) * cooldownFactor;
    } else if (this.world.id === 'kyoto-dusk') {
      const sx = this.width + 45;
      this.hazards.push({
        id: this.hazardIdCounter++,
        kind: 'sakura-swirl',
        x: sx,
        y: 66,
        vx: 0,
        vy: 0,
        width: 36,
        height: 36,
        timer: 4,
        maxTimer: 4,
        warned: false,
        erupted: true,
        passed: true,
        minClearance: 999,
      });
      // Boost active flyers wave slightly & spawn 2 trailing coins
      for (const obs of this.obstacles) {
        if (obs.kind === 'air-flyer') {
          obs.waveAmp = Math.max(obs.waveAmp, 12);
        }
      }
      for (let c = 0; c < 2; c++) {
        this.coins.push({
          id: this.coinIdCounter++,
          x: sx + 32 + c * 28,
          y: 66,
          radius: 9,
          collected: false,
          bobOffset: c * 0.6,
        });
      }
      this.weatherAlertTimer = 3.2;
      this.setHazardAlert('sakura-wind');
      this.hazardCooldown = (12 + this.rand() * 5) * cooldownFactor;
    } else if (this.world.id === 'lunar-orbit') {
      const startY = Math.max(180, this.groundY * 0.66);
      const vx = -this.speed * 0.72;
      const vy = -255;
      this.hazards.push({
        id: this.hazardIdCounter++,
        kind: 'lunar-meteor',
        x: this.width + 20,
        y: startY,
        vx,
        vy,
        width: 24,
        height: 24,
        timer: 4,
        maxTimer: 4,
        warned: true,
        erupted: true,
        passed: false,
        minClearance: 999,
      });
      this.setHazardAlert('meteor');
      this.hazardCooldown = (9.5 + this.rand() * 5) * cooldownFactor;
      this.nextObstacleDist = Math.max(this.nextObstacleDist, 220);
    }
  }

  private registerNearMiss() {
    this.nearMissCount += 1;
    this.nearMissCombo = Math.min(5, this.nearMissCombo + 1);
    this.maxCombo = Math.max(this.maxCombo, this.nearMissCombo);
    this.comboTimer = 5.5;

    const bonusPoints = 10 * this.nearMissCombo;
    this.distanceScore += bonusPoints;

    if (this.nearMissCombo >= 2) {
      this.runCoins += 1;
      this.callbacks.onRunCoinsChange(this.runCoins);
    }

    const label = `${this.labels.nearMiss} ×${this.nearMissCombo} +${bonusPoints}`;
    this.spawnCallout(label, this.dino.x + 28, this.groundY - this.dino.y - 58, '#FACC15');
    soundSynth.playNearMiss(this.nearMissCombo);

    if (this.nearMissCombo !== this.lastReportedCombo) {
      this.lastReportedCombo = this.nearMissCombo;
    }
    this.callbacks.onComboChange(this.nearMissCombo, this.nearMissCount, 1);
  }

  private getMinBoxDistance(boxes: Hitbox[], target: Hitbox): number {
    let minD = 999;
    for (const b of boxes) {
      const dx = Math.max(0, Math.max(target.x - (b.x + b.w), b.x - (target.x + target.w)));
      const dy = Math.max(0, Math.max(target.y - (b.y + b.h), b.y - (target.y + target.h)));
      const d = Math.hypot(dx, dy);
      if (d < minD) minD = d;
    }
    return minD;
  }

  private updateSceneryProps(dt: number, activeSpeed: number) {
    for (const prop of this.sceneryProps) {
      prop.x -= activeSpeed * prop.speedFactor * dt;
      if (prop.x < -120) {
        prop.x = this.width + 60 + Math.random() * 180;
        prop.yRatio = 0.12 + Math.random() * 0.28;
      }
    }
  }

  private spawnObstacle(score: number): Obstacle {
    const tier = this.difficultyTier;
    const hasChaos = this.activeModifiers.includes('chaos-waves');
    const canSpawnFlyer = score >= (hasChaos ? 45 : 85);
    const canSpawnCluster = score >= (hasChaos ? 40 : 75);
    const inFrenzy = this.frenzyPhase === 'active';

    let kind: ObstacleKind = 'ground-small';
    let forceHighFlyer = false;

    if (this.queuedHighFlyer) {
      this.queuedHighFlyer = false;
      kind = 'air-flyer';
      forceHighFlyer = true;
    } else {
      const flyerChance = canSpawnFlyer
        ? Math.min(0.52, (inFrenzy ? 0.28 : hasChaos ? 0.24 : 0.16) + (tier - 1) * 0.07)
        : 0;
      const clusterChance = canSpawnCluster ? Math.min(0.32, 0.14 + (tier - 1) * 0.04) : 0;
      const roll = this.rand();

      if (roll < flyerChance) {
        kind = 'air-flyer';
      } else if (roll < flyerChance + clusterChance) {
        kind = 'ground-cluster';
      } else if (roll < flyerChance + clusterChance + 0.34) {
        kind = 'ground-tall';
      } else {
        kind = 'ground-small';
      }
    }

    let width = 28;
    let height = 38;
    let y = 0;
    let waveAmp = 0;
    let speedMult = 1.0;
    const variant = Math.floor(this.rand() * 3);

    if (kind === 'ground-small') {
      width = variant === 1 ? 38 : 26;
      height = 36;
    } else if (kind === 'ground-tall') {
      width = 30;
      height = 52;
    } else if (kind === 'ground-cluster') {
      width = 62;
      height = 44;
    } else if (kind === 'air-flyer') {
      width = 46;
      height = 30;
      if (forceHighFlyer) {
        y = this.rand() < 0.5 ? 74 : 98;
      } else {
        const altitudes = tier >= 3 ? [18, 38, 74, 98, 86] : [18, 38, 72];
        y = altitudes[Math.floor(this.rand() * altitudes.length)];
      }
      const isHigh = y >= 70;
      speedMult = isHigh ? 1.1 + (tier - 1) * 0.025 : 1.06 + (tier - 1) * 0.015;
      waveAmp = isHigh && (tier >= 3 || inFrenzy) ? 6 + this.rand() * 5 : 0;
    }

    const obsX = this.width + 40;
    const obs: Obstacle = {
      id: this.obstacleIdCounter++,
      kind,
      variant,
      x: obsX,
      y,
      baseY: y,
      waveAmp,
      wavePhase: this.rand() * Math.PI * 2,
      speedMult,
      width,
      height,
      flapTimer: 0,
      flapFrame: 0,
      passed: false,
      minClearance: 999,
    };
    this.obstacles.push(obs);

    if (this.rand() < 0.62) {
      if (kind === 'air-flyer') {
        const coinY = y >= 36 ? 20 : 94;
        for (let c = 0; c < 2; c++) {
          this.coins.push({
            id: this.coinIdCounter++,
            x: obsX + 10 + c * 28,
            y: coinY,
            radius: 9,
            collected: false,
            bobOffset: c * 0.7,
          });
        }
      } else if (this.rand() < 0.6) {
        const peakY = height + 44;
        this.coins.push(
          {
            id: this.coinIdCounter++,
            x: obsX - 18,
            y: peakY - 14,
            radius: 9,
            collected: false,
            bobOffset: 0,
          },
          {
            id: this.coinIdCounter++,
            x: obsX + width * 0.5,
            y: peakY,
            radius: 9,
            collected: false,
            bobOffset: 0.6,
          },
          {
            id: this.coinIdCounter++,
            x: obsX + width + 18,
            y: peakY - 14,
            radius: 9,
            collected: false,
            bobOffset: 1.2,
          }
        );
      } else {
        for (let c = 0; c < 3; c++) {
          this.coins.push({
            id: this.coinIdCounter++,
            x: obsX + width + 95 + c * 28,
            y: 22,
            radius: 9,
            collected: false,
            bobOffset: c * 0.5,
          });
        }
      }
    }

    return obs;
  }

  private getDinoHitboxes(): Hitbox[] {
    const footY = this.groundY - this.dino.y;
    if (this.dino.isDucking && this.dino.isGrounded) {
      return [
        {
          x: this.dino.x + 8,
          y: footY - 25,
          w: 44,
          h: 21,
        },
      ];
    }
    return [
      {
        x: this.dino.x + 21,
        y: footY - 45,
        w: 19,
        h: 15,
      },
      {
        x: this.dino.x + 9,
        y: footY - 32,
        w: 20,
        h: 28,
      },
    ];
  }

  private getObstacleHitbox(obs: Obstacle): Hitbox {
    const baseY = this.groundY - obs.y;
    return {
      x: obs.x + 5,
      y: baseY - obs.height + 5,
      w: Math.max(8, obs.width - 10),
      h: Math.max(10, obs.height - 8),
    };
  }

  private checkAnyCollision(boxes: Hitbox[], target: Hitbox): boolean {
    for (const b of boxes) {
      if (
        b.x < target.x + target.w &&
        b.x + b.w > target.x &&
        b.y < target.y + target.h &&
        b.y + b.h > target.y
      ) {
        return true;
      }
    }
    return false;
  }

  private spawnTrailParticle(activeSpeed: number) {
    const trail = TRAIL_MAP[this.trailId];
    if (!trail || this.trailId === 'none') return;
    const footY = this.groundY - this.dino.y;
    for (let k = 0; k < 2; k++) {
      this.spawnParticle(
        this.dino.x + 8 + Math.random() * 10,
        footY - 4 - Math.random() * 12,
        -activeSpeed * 0.35 - Math.random() * 35,
        -12 - Math.random() * 32,
        3 + Math.random() * 2.5,
        0.3 + Math.random() * 0.16,
        k === 0 ? trail.colorPrimary : trail.colorSecondary,
        'dust',
        (Math.random() - 0.5) * 6
      );
    }
  }

  private shatterShield(cx: number, cy: number) {
    this.shieldActive = false;
    this.invulnerableTimer = 1.25;
    this.shakeTimer = 0.24;
    this.shakeIntensity = 6;
    this.flashAlpha = 0.28;
    this.callbacks.onShieldChange(false);
    soundSynth.playUnlock();

    for (let p = 0; p < 14; p++) {
      const ang = (Math.PI * 2 * p) / 14;
      const spd = 110 + Math.random() * 140;
      this.spawnParticle(
        cx,
        cy,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 40,
        3.5 + Math.random() * 2.5,
        0.38,
        p % 2 === 0 ? '#38BDF8' : '#E0F2FE',
        'burst',
        4
      );
    }
  }

  private triggerCollision() {
    this.dino.isDead = true;
    this.hitstopTimer = 0.065;
    this.shakeTimer = 0.32;
    this.shakeIntensity = 9;
    this.flashAlpha = 0.36;
    this.spawnImpactBurst(this.dino.x + 24, this.groundY - this.dino.y - 24);
    soundSynth.playCrash();
  }

  private render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (this.shakeTimer > 0) {
      const decay = this.shakeTimer / 0.32;
      const dx = (Math.random() - 0.5) * 2 * this.shakeIntensity * decay;
      const dy = (Math.random() - 0.5) * 2 * this.shakeIntensity * decay;
      ctx.translate(dx, dy);
    }

    const isInverted =
      this.gameState !== 'TITLE_MENU' && this.activeModifiers.includes('inverted-gravity');
    if (isInverted) {
      const ceilingY = Math.max(88, Math.round(this.height * 0.21));
      const mirrorPivot = ceilingY + this.groundY;
      // Seamless backdrop fill for bottom strip below mirrored sky
      ctx.fillStyle = this.world.hasDayNightCycle && this.nightBlend > 0.5
        ? this.world.palette.nightSkyTop
        : this.world.palette.skyTop;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.save();
      ctx.translate(0, mirrorPivot);
      ctx.scale(1, -1);
    }

    drawWorldSkyAndParallax(
      ctx,
      this.world,
      this.width,
      this.groundY,
      this.scrollDist,
      this.nightBlend,
      this.timeSec,
      this.sceneryProps
    );

    drawWeatherOverlay(ctx, this.activeHazardAlert, this.width, this.groundY, this.timeSec);
    drawFrenzyOverlay(ctx, this.frenzyPhase, this.width, this.groundY, this.timeSec);
    drawSpecialEventOverlay(
      ctx,
      {
        kind: this.specialEventKind,
        phase: this.specialEventPhase,
        timerRatio: 0,
        bossPass: this.alphaBoss.pass,
        bossTotal: this.alphaBoss.totalPasses,
        bossLane: this.alphaBoss.active ? this.alphaBoss.lane : 'none',
      },
      this.width,
      this.groundY,
      this.timeSec
    );

    drawGround(
      ctx,
      this.world,
      this.width,
      this.height,
      this.groundY,
      this.scrollDist,
      this.nightBlend
    );

    // Draw Ghost Runner silhouette behind obstacles and Dino
    if (this.gameState === 'PLAYING' || this.gameState === 'PAUSED') {
      const ghost = this.sampleGhostAtCurrentTime();
      if (ghost) {
        const ghostX = this.dino.x + (ghost.d - this.scrollDist);
        if (ghostX >= -60 && ghostX <= this.width + 60) {
          drawGhostDino(
            ctx,
            ghostX,
            ghost.y,
            ghost.duck,
            this.world,
            this.groundY,
            this.timeSec,
            this.labels.ghost,
            isInverted
          );
        } else if (ghostX > this.width + 60) {
          const leadMeters = Math.max(1, Math.round((ghost.d - this.scrollDist) / 44));
          ctx.save();
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillStyle = this.world.palette.isDarkTheme ? '#38BDF8' : '#0284C7';
          ctx.globalAlpha = 0.78;
          if (isInverted) {
            ctx.translate(this.width - 18, this.groundY - 72);
            ctx.scale(1, -1);
            ctx.fillText(`${this.labels.ghost} +${leadMeters}m →`, 0, 0);
          } else {
            ctx.fillText(`${this.labels.ghost} +${leadMeters}m →`, this.width - 18, this.groundY - 72);
          }
          ctx.restore();
        }
      }
    }

    for (let i = 0; i < this.hazards.length; i++) {
      drawWorldHazard(ctx, this.hazards[i], this.groundY, this.timeSec);
    }

    for (let i = 0; i < this.obstacles.length; i++) {
      drawObstacle(ctx, this.obstacles[i], this.world, this.groundY, this.nightBlend, this.timeSec);
    }

    if (this.alphaBoss.active) {
      drawAlphaBoss(
        ctx,
        this.alphaBoss,
        this.world,
        this.groundY,
        this.timeSec,
        this.labels.alphaDuck,
        this.labels.alphaJump,
        isInverted
      );
    }

    for (let i = 0; i < this.coins.length; i++) {
      drawCoin(ctx, this.coins[i], this.groundY, this.timeSec);
    }

    drawDino(
      ctx,
      this.dino,
      this.world,
      this.groundY,
      this.nightBlend,
      this.skinId,
      this.hatId,
      this.timeSec,
      this.shieldActive,
      this.invulnerableTimer > 0,
      this.gameState === 'TITLE_MENU',
      this.hatTint
    );
    drawParticles(ctx, this.particles);
    drawFloatingCallouts(ctx, this.callouts, isInverted);

    if (isInverted) {
      ctx.restore();
    }

    if (this.biomeBannerAlpha > 0) {
      drawBiomeBanner(
        ctx,
        this.world,
        this.labels.worldNames[this.world.id],
        this.width,
        this.groundY,
        this.biomeBannerAlpha
      );
    }

    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
