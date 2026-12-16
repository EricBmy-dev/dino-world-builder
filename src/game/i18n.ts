import {
  AchievementId,
  DailyQuestProgress,
  HazardAlertKind,
  HatId,
  Language,
  RunModifierId,
  SkinId,
  TitleId,
  TrailId,
  WorldConfig,
  WorldId,
} from './types';

export interface WorldText {
  name: string;
  subtitle: string;
  trait: string;
  hazardSummary: string;
}

export interface ItemText {
  name: string;
  description: string;
}

export interface TranslationBundle {
  langCode: string;
  switchLabel: string;
  switchAria: string;
  appTitle: string;
  appSubtitle: string;
  lobby: {
    best: string;
    runs: string;
    shield: string;
    boost: string;
    quests: string;
    shop: string;
    profile: string;
    muted: string;
    soundOn: string;
    muteAria: string;
    unmuteAria: string;
    startRun: string;
    controlsHint: string;
    mobileControlsHint: string;
    selectBiomeAria: 'Select world biome' | string;
    modeSolo: string;
    modeRelay: string;
    modeDaily: string;
    relayTitle: string;
    relayTrait: string;
    relaySummary: string;
    dailyTitle: string;
    dailyTrait: string;
    dailySummary: (worldName: string, dateKey: string) => string;
    ghostReady: string;
    modifiersBtn: string;
    modifiersBonus: (pct: number) => string;
    modifiersNone: string;
  };
  modifiersModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    activeBonus: (pct: number) => string;
    clearAll: string;
    apply: string;
    hardcoreNotice: string;
    items: Record<RunModifierId, { name: string; description: string; bonus: string }>;
  };
  hud: {
    pauseAria: string;
    shieldTitle: string;
    shield: string;
    duck: string;
    jump: string;
    relayTag: string;
    dailyTag: string;
    nearMissTag: string;
    nearMissPopup: string;
    overtakePopup: string;
    ghostTag: string;
    frenzyWarning: string;
    frenzyActive: string;
    frenzyClearedPopup: string;
    starfallWarning: string;
    starfallActive: string;
    starfallPopup: string;
    alphaBossWarning: string;
    alphaBossPass: (pass: number, total: number) => string;
    alphaBossDuck: string;
    alphaBossJump: string;
    alphaDefeatedPopup: string;
    modifiersHud: (pct: number) => string;
    hardcoreTag: string;
    hazards: Record<HazardAlertKind, string>;
    tiers: Record<number, string>;
  };
  pause: {
    title: string;
    score: string;
    resume: string;
    restart: string;
    lobby: string;
  };
  gameOver: {
    title: string;
    newBest: string;
    score: string;
    best: string;
    cleared: string;
    peak: string;
    nearMisses: (count: number, maxCombo: number) => string;
    frenziesCleared: (count: number) => string;
    eventsCleared: (count: number) => string;
    bossesDefeated: (count: number) => string;
    modifierBonus: (pct: number) => string;
    ghostBeaten: string;
    relayLabel: string;
    dailyLabel: string;
    earned: (n: number) => string;
    breakdown: (track: number, bonus: number) => string;
    balance: string;
    playAgain: string;
    quests: string;
    shop: string;
    profile: string;
    lobby: string;
    hotkeyHint: string;
  };
  shop: {
    title: string;
    closeAria: string;
    hatLabel: string;
    trailLabel: string;
    hatTintLabel: string;
    hatTintDefault: string;
    hatTintCustom: string;
    hatTintSelectHint: string;
    tabSkins: string;
    tabHats: string;
    tabTrails: string;
    tabBoosts: string;
    equipped: string;
    equip: string;
    unlock: string;
    level: string;
    permanentUpgrade: string;
    upgrade: string;
    maxLevel: string;
    stocked: string;
    autoNextRun: string;
    full: string;
    buy: string;
    magnetName: string;
    magnetDesc: string;
    greedName: string;
    greedDesc: (pct: number) => string;
    shieldName: string;
    shieldDesc: string;
    headStartName: string;
    headStartDesc: string;
  };
  quests: {
    title: string;
    closeAria: string;
    dailyReset: string;
    tabDaily: string;
    tabAchievements: string;
    claimAll: string;
    claimed: string;
    claim: string;
    locked: string;
  };
  profile: {
    title: string;
    closeAria: string;
    defaultName: string;
    editName: string;
    saveName: string;
    cancelEdit: string;
    namePlaceholder: string;
    memberSince: (date: string) => string;
    runsSummary: (runs: number) => string;
    tabOverview: string;
    tabRecords: string;
    tabTitles: string;
    tabSave: string;
    bestScore: string;
    totalRuns: string;
    totalScore: string;
    totalCoinsEarned: string;
    walletBalance: string;
    obstaclesCleared: string;
    trackCoins: string;
    nearMisses: string;
    bestCombo: string;
    peakSpeed: string;
    relayRuns: string;
    frenziesCleared: string;
    ghostsBeaten: string;
    eventsCleared: string;
    bossesDefeated: string;
    biomesExplored: string;
    collectionTitle: string;
    skinsLabel: string;
    hatsLabel: string;
    trailsLabel: string;
    achievementsLabel: string;
    relayTitle: string;
    relayDesc: string;
    dailyRecordTitle: string;
    dailyDesc: (dateKey: string, worldName: string) => string;
    runsCount: (n: number) => string;
    bestLabel: string;
    ghostSaved: string;
    noGhost: string;
    titlesTitle: string;
    equipTitle: string;
    equippedTitle: string;
    titleLocked: string;
    saveTitle: string;
    saveDescription: string;
    exportBtn: string;
    importBtn: string;
    importSuccess: string;
    importError: string;
    resetBtn: string;
    resetPrompt: string;
    resetConfirmBtn: string;
    resetDone: string;
  };
  worlds: Record<WorldId, WorldText>;
  skins: Record<SkinId, ItemText>;
  hats: Record<HatId, ItemText>;
  trails: Record<TrailId, ItemText>;
  titles: Record<TitleId, ItemText>;
  achievements: Record<AchievementId, ItemText>;
  questTitle: (q: DailyQuestProgress, worldName?: string) => string;
  questDesc: (q: DailyQuestProgress, worldName?: string) => string;
}

const FR_BUNDLE: TranslationBundle = {
  langCode: 'FR',
  switchLabel: 'FR',
  switchAria: 'Changer de langue (Français / Anglais)',
  appTitle: 'DINO HORS LIGNE',
  appSubtitle: "Aucune connexion Internet · Choisissez un biome et foncez vers l'horizon",
  lobby: {
    best: 'Record',
    runs: 'Courses',
    shield: 'Bouclier',
    boost: 'Boost',
    quests: 'Quêtes',
    shop: 'Boutique',
    profile: 'Profil',
    muted: 'Muet',
    soundOn: 'Son Activé',
    muteAria: 'Couper le son',
    unmuteAria: 'Activer le son',
    startRun: 'Lancer la Course',
    controlsHint: "Espace / Haut Sauter · Bas S'accroupir · Échap Pause",
    mobileControlsHint: 'Touchez pour Sauter · Maintenez Baisser',
    selectBiomeAria: 'Sélectionner un biome',
    modeSolo: 'Biome Libre',
    modeRelay: 'Tour du Monde',
    modeDaily: 'Défi du Jour',
    relayTitle: 'Tour du Monde',
    relayTrait: 'Relais tous les 450 pts',
    relaySummary: 'Les 5 biomes en relais continu · Fantôme du record actif',
    dailyTitle: 'Défi du Jour',
    dailyTrait: 'Parcours fixé du jour',
    dailySummary: (worldName, dateKey) =>
      `${worldName} (${dateKey}) · Même parcours à chaque essai aujourd'hui`,
    ghostReady: 'Fantôme prêt',
    modifiersBtn: 'Modificateurs',
    modifiersBonus: (pct) => `+${pct}% Pièces`,
    modifiersNone: 'Standard',
  },
  modifiersModal: {
    title: 'MODIFICATEURS DE COURSE',
    subtitle: 'Pimentez vos courses avec des règles extrêmes et cumulez les bonus de pièces.',
    closeAria: 'Fermer les modificateurs',
    activeBonus: (pct) => (pct > 0 ? `Multiplicateur actif : +${pct}% pièces` : 'Aucun modificateur actif'),
    clearAll: 'Tout désactiver',
    apply: 'Valider',
    hardcoreNotice: 'Mode Sans Erreur actif : vos boucliers et départs supersoniques en stock sont préservés mais désactivés.',
    items: {
      'turbo-15': {
        name: 'Vitesse ×1,5',
        description: 'Démarrez directement à 150 % de vitesse avec un plafond de pointe relevé.',
        bonus: '+35% pièces',
      },
      'inverted-gravity': {
        name: 'Gravité Inversée',
        description: 'Courez tête en bas le long du plafond et sautez vers le bas pour esquiver.',
        bonus: '+50% pièces',
      },
      'chaos-waves': {
        name: 'Chaos Météo',
        description: 'Dangers de biome plus fréquents, oiseaux précoces et intervalles resserrés.',
        bonus: '+40% pièces',
      },
      'hardcore-zero-error': {
        name: 'Zéro Erreur (Hardcore)',
        description: 'Aucun bouclier ni départ boosté autorisé : 1 seul impact fatal, montée en vitesse accrue.',
        bonus: '×2 pièces (+100%)',
      },
    },
  },
  hud: {
    pauseAria: 'Mettre en pause',
    shieldTitle: 'Bulle Bouclier Active',
    shield: 'Bouclier',
    duck: 'Baisser',
    jump: 'Sauter',
    relayTag: 'Relais',
    dailyTag: 'Défi du Jour',
    nearMissTag: 'Frôlé',
    nearMissPopup: 'FRÔLÉ',
    overtakePopup: 'DÉPASSÉ !',
    ghostTag: 'RECORD',
    frenzyWarning: 'Vague Frénésie Imminente !',
    frenzyActive: 'FRÉNÉSIE',
    frenzyClearedPopup: 'FRÉNÉSIE SURVÉCUE +6',
    starfallWarning: 'Pluie d’Étoiles Dorées !',
    starfallActive: 'PLUIE D’ÉTOILES',
    starfallPopup: 'ÉTOILES DORÉES !',
    alphaBossWarning: 'Ptérodactyle Alpha en approche !',
    alphaBossPass: (pass, total) => `BOSS ALPHA ${pass}/${total}`,
    alphaBossDuck: 'BAISSER !',
    alphaBossJump: 'SAUTER !',
    alphaDefeatedPopup: 'COFFRE BOSS +15',
    modifiersHud: (pct) => `+${pct}% Pièces`,
    hardcoreTag: 'HARDCORE',
    hazards: {
      none: '',
      sandstorm: 'Rafale de Sable',
      eruption: 'Geyser de Lave !',
      tailwind: 'Vent Arrière →',
      headwind: '← Vent Contraire',
      'sakura-wind': 'Tourbillon Sakura',
      meteor: 'Météore Lunaire !',
    },
    tiers: {
      1: 'Échauffement',
      2: 'Montée en Rythme',
      3: 'Embuscade Céleste',
      4: 'Vent Violent',
      5: 'Sprint Ultime',
    },
  },
  pause: {
    title: 'PAUSE',
    score: 'Score',
    resume: 'Reprendre',
    restart: 'Recommencer',
    lobby: 'Salon des Mondes',
  },
  gameOver: {
    title: 'FIN DE PARTIE',
    newBest: 'Nouveau Record',
    score: 'Score',
    best: 'Record',
    cleared: 'Franchis',
    peak: 'Pic',
    nearMisses: (count, maxCombo) =>
      maxCombo > 1 ? `${count} Frôlés · Combo ×${maxCombo}` : `${count} Frôlés`,
    frenziesCleared: (count) =>
      count === 1 ? '1 Frénésie survécue' : `${count} Frénésies survécues`,
    eventsCleared: (count) =>
      count === 1 ? '1 Pluie d’étoiles' : `${count} Pluies d’étoiles`,
    bossesDefeated: (count) =>
      count === 1 ? '1 Boss Alpha vaincu' : `${count} Boss Alpha vaincus`,
    modifierBonus: (pct) => `Défi +${pct}% pièces`,
    ghostBeaten: 'Fantôme battu',
    relayLabel: 'Tour du Monde',
    dailyLabel: 'Défi du Jour',
    earned: (n) => `+${n} Gagnées`,
    breakdown: (track, bonus) => `(${track} piste + ${bonus} bonus)`,
    balance: 'Solde',
    playAgain: 'Rejouer',
    quests: 'Quêtes',
    shop: 'Boutique',
    profile: 'Profil',
    lobby: 'Salon des Mondes',
    hotkeyHint: 'Appuyez sur Espace ou Entrée pour rejouer',
  },
  shop: {
    title: 'BOUTIQUE DINO',
    closeAria: 'Fermer la boutique',
    hatLabel: 'Chapeau',
    trailLabel: 'Traînée',
    hatTintLabel: 'Teinte du chapeau',
    hatTintDefault: 'Origine',
    hatTintCustom: 'Couleur personnalisée',
    hatTintSelectHint: 'Équipez un chapeau débloqué pour changer sa couleur.',
    tabSkins: 'Skins',
    tabHats: 'Chapeaux',
    tabTrails: 'Traînées',
    tabBoosts: 'Améliorations & Boosts',
    equipped: 'Équipé',
    equip: 'Équiper',
    unlock: 'Débloquer',
    level: 'Niveau',
    permanentUpgrade: 'Amélioration permanente',
    upgrade: 'Améliorer',
    maxLevel: 'Niveau Max',
    stocked: 'En stock',
    autoNextRun: 'Auto-utilisé au prochain départ',
    full: 'Plein',
    buy: 'Acheter',
    magnetName: 'Aimant à Pièces',
    magnetDesc: 'Attire automatiquement les pièces proches vers votre Dino en course.',
    greedName: 'Avidité Bonus',
    greedDesc: (pct) =>
      `Augmente les pièces bonus de distance en fin de course de +25 % par niveau (+${pct} % actif).`,
    shieldName: 'Bulle Bouclier',
    shieldDesc:
      'Absorbe une collision avec un obstacle lors de votre prochaine course avec brève invulnérabilité.',
    headStartName: 'Départ Supersonique',
    headStartDesc:
      'Lance votre prochaine course avec une brève ruée invincible à haute vitesse.',
  },
  quests: {
    title: 'QUÊTES & SUCCÈS',
    closeAria: 'Fermer les quêtes',
    dailyReset: 'Réinitialisation',
    tabDaily: 'Quêtes du Jour',
    tabAchievements: 'Succès',
    claimAll: 'Tout Réclamer',
    claimed: 'Réclamé',
    claim: 'Réclamer',
    locked: 'Verrouillé',
  },
  profile: {
    title: 'PROFIL & STATS',
    closeAria: 'Fermer le profil',
    defaultName: 'Coureur Dino',
    editName: 'Renommer',
    saveName: 'Enregistrer',
    cancelEdit: 'Annuler',
    namePlaceholder: 'Votre pseudo...',
    memberSince: (date) => `Actif depuis ${date}`,
    runsSummary: (runs) => `${runs} courses`,
    tabOverview: "Vue d'ensemble",
    tabRecords: 'Records',
    tabTitles: 'Titres',
    tabSave: 'Sauvegarde',
    bestScore: 'Meilleur Score',
    totalRuns: 'Courses Jouées',
    totalScore: 'Score Cumulé',
    totalCoinsEarned: 'Pièces Gagnées',
    walletBalance: 'Solde actuel',
    obstaclesCleared: 'Obstacles Franchis',
    trackCoins: 'Pièces sur Piste',
    nearMisses: 'Frôlés Réussis',
    bestCombo: 'Meilleur Combo',
    peakSpeed: 'Vitesse Max',
    relayRuns: 'Tours du Monde',
    frenziesCleared: 'Frénésies Survécues',
    ghostsBeaten: 'Fantômes Battus',
    eventsCleared: 'Pluies d’Étoiles',
    bossesDefeated: 'Boss Alpha Vaincus',
    biomesExplored: 'Biomes Explorés',
    collectionTitle: 'Progression & Collection',
    skinsLabel: 'Skins',
    hatsLabel: 'Chapeaux',
    trailsLabel: 'Traînées',
    achievementsLabel: 'Succès',
    relayTitle: 'Tour du Monde',
    relayDesc: 'Marathon continu à travers les 5 biomes',
    dailyRecordTitle: 'Défi du Jour',
    dailyDesc: (dateKey, worldName) => `${dateKey} · ${worldName}`,
    runsCount: (n) => (n === 1 ? '1 course' : `${n} courses`),
    bestLabel: 'Record',
    ghostSaved: 'Fantôme enregistré',
    noGhost: 'Aucun fantôme',
    titlesTitle: 'Titres de Coureur',
    equipTitle: 'Équiper',
    equippedTitle: 'Équipé',
    titleLocked: 'Verrouillé',
    saveTitle: 'Stockage Local du Navigateur',
    saveDescription:
      'Vos records, pièces, cosmétiques, fantômes, quêtes et statistiques sont enregistrés automatiquement dans votre navigateur (localStorage + IndexedDB), sans compte ni serveur.',
    exportBtn: 'Exporter JSON',
    importBtn: 'Importer JSON',
    importSuccess: 'Sauvegarde importée avec succès.',
    importError: 'Fichier invalide ou corrompu.',
    resetBtn: 'Réinitialiser le profil',
    resetPrompt: 'Effacer définitivement toutes vos données locales sur ce navigateur ?',
    resetConfirmBtn: 'Confirmer la réinitialisation',
    resetDone: 'Profil réinitialisé.',
  },
  worlds: {
    'classic-desert': {
      name: 'Désert Chrome',
      subtitle: 'Encre Originale 1994',
      trait: 'Cycle Jour / Nuit',
      hazardSummary: 'Cactus & Ptérodactyles',
    },
    'volcanic-cinder': {
      name: "Caldeira d'Obsidienne",
      subtitle: 'Basalte Ardent',
      trait: 'Braises Ascendantes',
      hazardSummary: "Pics d'Obsidienne & Drakes",
    },
    'arctic-glacier': {
      name: 'Toundra Glaciaire',
      subtitle: 'Aurore Boréale',
      trait: 'Chute de Neige',
      hazardSummary: 'Pics de Glace & Faucons',
    },
    'kyoto-dusk': {
      name: 'Crépuscule de Kyoto',
      subtitle: 'Vermillon & Sakura',
      trait: 'Pétales Flottants',
      hazardSummary: 'Bambous, Lanternes & Grues',
    },
    'lunar-orbit': {
      name: 'Cratère Lunaire',
      subtitle: 'Mer de la Tranquillité',
      trait: 'Faible Gravité',
      hazardSummary: 'Cristaux, Balises & OVNIs',
    },
  },
  skins: {
    'biome-classic': {
      name: 'Natif du Biome',
      description: "Adapte ses couleurs à chaque monde",
    },
    'jade-emerald': {
      name: 'Raptor de Jade',
      description: 'Écailles émeraude et crête menthe',
    },
    'golden-rex': {
      name: 'Rex Doré',
      description: 'Blindage or bruni et reflets ambre',
    },
    'frost-mint': {
      name: 'Menthe Glaciaire',
      description: 'Peau bleu polaire et épines neige',
    },
    'crimson-ash': {
      name: 'Écaille Pourpre',
      description: 'Écarlate vif et crête corail',
    },
    'sunset-coral': {
      name: 'Corail Couchant',
      description: 'Mandarine chaude et crête prune',
    },
    'cyber-cobalt': {
      name: 'Acier Cobalt',
      description: 'Armure bleu électrique et liseré cyan',
    },
    'midnight-plum': {
      name: 'Prune Nocturne',
      description: 'Violet crépuscule et épine lavande',
    },
    'obsidian-ghost': {
      name: 'Os Fantôme',
      description: 'Finition fossile ivoire et yeux rubis',
    },
    'prismatic-gold': {
      name: 'Obsidienne Solaire',
      description: 'Obsidienne noir de jais et plaques or fondu',
    },
  },
  hats: {
    none: {
      name: 'Sans Chapeau',
      description: 'Silhouette classique sans accessoire',
    },
    cap: {
      name: 'Casquette Arcade',
      description: 'Casquette à visière rouge et blanche',
    },
    bandana: {
      name: 'Bandana Ninja',
      description: 'Bandeau écarlate à rubans flottants',
    },
    tophat: {
      name: 'Haut-de-Forme',
      description: 'Cylindre noir élégant avec ruban',
    },
    strawhat: {
      name: 'Chapeau de Paille',
      description: 'Large bord tressé avec ruban rouge',
    },
    propeller: {
      name: 'Casquette Hélice',
      description: 'Hélice qui tourne en plein saut',
    },
    viking: {
      name: 'Casque Viking',
      description: 'Heaume en fer forgé et cornes ivoire',
    },
    headphones: {
      name: 'Casque Studio',
      description: 'Écouteurs rembourrés couleur sarcelle',
    },
    crown: {
      name: 'Couronne Royale',
      description: 'Couronne en or à trois pointes et rubis',
    },
    wizard: {
      name: 'Chapeau de Mage',
      description: 'Chapeau pointu indigo à bande dorée',
    },
    halo: {
      name: 'Auréole Dorée',
      description: 'Anneau lumineux flottant au-dessus',
    },
  },
  trails: {
    none: {
      name: 'Poussière Classique',
      description: 'Empreintes natives de chaque biome',
    },
    'ember-sparks': {
      name: 'Étincelles de Braise',
      description: 'Gerbe de braises derrière chaque foulée',
    },
    'frost-crystals': {
      name: 'Brume de Givre',
      description: 'Cristaux glacés cyan et neige',
    },
    'sakura-wind': {
      name: 'Brise Sakura',
      description: 'Pétales de cerisier tourbillonnants',
    },
    'gold-glitter': {
      name: 'Poussière de Midas',
      description: 'Traînée scintillante de poussière dorée',
    },
    'starlight-wake': {
      name: 'Sillage Stellaire',
      description: 'Poussière cosmique cyan et violette',
    },
  },
  titles: {
    rookie: {
      name: 'Coureur des Sables',
      description: 'Titre de départ disponible dès votre première course',
    },
    acrobat: {
      name: 'Funambule du Frôlé',
      description: 'Réussissez 10 frôlés d’obstacles au total',
    },
    'frenzy-survivor': {
      name: 'Dompteur de Frénésie',
      description: 'Survivez à 3 vagues de Frénésie',
    },
    'ghost-slayer': {
      name: 'Chasseur de Fantômes',
      description: 'Dépassez votre propre fantôme et battez le record',
    },
    'world-hopper': {
      name: 'Voyageur des 5 Mondes',
      description: 'Terminez au moins une course dans chacun des 5 biomes',
    },
    'relay-champion': {
      name: 'As du Tour du Monde',
      description: 'Atteignez 900 points en mode Tour du Monde',
    },
    'daily-challenger': {
      name: 'Habituel du Jour',
      description: 'Terminez 3 courses en mode Défi du Jour',
    },
    'apex-dino': {
      name: 'Dino Suprême',
      description: 'Atteignez 1 000 pts et débloquez 4 cosmétiques',
    },
  },
  achievements: {
    'first-run': {
      name: 'Premiers Pas',
      description: 'Terminez votre première course dans un monde',
    },
    'score-100': {
      name: 'Sprinteur Centenaire',
      description: 'Atteignez un score de 100 en une course',
    },
    'score-500': {
      name: "Survivant de l'Horizon",
      description: 'Atteignez un score de 500 en une course',
    },
    'score-1000': {
      name: 'Légende Ultime',
      description: 'Atteignez un score de 1 000 en une course',
    },
    'all-worlds': {
      name: 'Explorateur de Biomes',
      description: 'Terminez au moins une course dans les 5 mondes',
    },
    'coins-50': {
      name: 'Collectionneur de Piste',
      description: 'Ramassez 50 pièces directement sur la piste',
    },
    'obstacles-150': {
      name: "Maître de l'Esquive",
      description: 'Franchissez 150 obstacles au total',
    },
    'cosmetics-3': {
      name: 'Prêt pour le Défilé',
      description: 'Débloquez 3 skins, chapeaux ou traînées',
    },
  },
  questTitle: (q, worldName) => {
    switch (q.kind) {
      case 'single-score':
        return 'Haute Vélocité';
      case 'track-coins':
        return 'Ruée vers l’Or';
      case 'clear-obstacles':
        return 'Foulée Nette';
      case 'total-score':
        return 'Marathon du Jour';
      case 'worlds-today':
        return "Sauteur d'Horizons";
      case 'world-score':
        return `Tour · ${worldName ?? ''}`;
    }
  },
  questDesc: (q, worldName) => {
    switch (q.kind) {
      case 'single-score':
        return `Atteignez ${q.target} ou plus en une seule course`;
      case 'track-coins':
        return `Ramassez ${q.target} pièces sur la piste aujourd'hui`;
      case 'clear-obstacles':
        return `Franchissez ${q.target} obstacles aujourd'hui`;
      case 'total-score':
        return `Cumulez ${q.target} points au total aujourd'hui`;
      case 'worlds-today':
        return `Courez dans ${q.target} mondes différents aujourd'hui`;
      case 'world-score':
        return `Faites ${q.target}+ dans ${worldName ?? ''}`;
    }
  },
};

const EN_BUNDLE: TranslationBundle = {
  langCode: 'EN',
  switchLabel: 'EN',
  switchAria: 'Switch language (English / French)',
  appTitle: 'DINO OFFLINE',
  appSubtitle: 'No internet connection · Choose a biome and sprint across the horizon',
  lobby: {
    best: 'Best',
    runs: 'Runs',
    shield: 'Shield',
    boost: 'Boost',
    quests: 'Quests',
    shop: 'Shop',
    profile: 'Profile',
    muted: 'Muted',
    soundOn: 'Sound On',
    muteAria: 'Mute sound',
    unmuteAria: 'Unmute sound',
    startRun: 'Start Run',
    controlsHint: 'Space / Up Jump · Down Duck · Esc Pause',
    mobileControlsHint: 'Tap to Jump · Hold Duck to Slide',
    selectBiomeAria: 'Select world biome',
    modeSolo: 'Single Biome',
    modeRelay: 'Tour du Monde',
    modeDaily: 'Daily Run',
    relayTitle: 'Tour du Monde',
    relayTrait: 'Shifts every 450 pts',
    relaySummary: 'All 5 biomes in one escalating relay · Personal-best ghost active',
    dailyTitle: 'Daily Run',
    dailyTrait: 'Seeded daily track',
    dailySummary: (worldName, dateKey) =>
      `${worldName} (${dateKey}) · Same deterministic layout every attempt today`,
    ghostReady: 'Ghost active',
    modifiersBtn: 'Modifiers',
    modifiersBonus: (pct) => `+${pct}% Coins`,
    modifiersNone: 'Standard',
  },
  modifiersModal: {
    title: 'RUN MODIFIERS',
    subtitle: 'Stack optional hardcore twists before starting to boost your coin rewards.',
    closeAria: 'Close modifiers',
    activeBonus: (pct) => (pct > 0 ? `Active multiplier: +${pct}% coins` : 'No active modifiers'),
    clearAll: 'Reset All',
    apply: 'Done',
    hardcoreNotice: 'Zero-Error Hardcore active: stocked Shields and Head Starts are preserved and disabled.',
    items: {
      'turbo-15': {
        name: 'Turbo ×1.5',
        description: 'Start immediately at 150% pace with a raised top speed cap.',
        bonus: '+35% coins',
      },
      'inverted-gravity': {
        name: 'Inverted Gravity',
        description: 'Run upside-down along the ceiling and jump downward to dodge.',
        bonus: '+50% coins',
      },
      'chaos-waves': {
        name: 'Chaos Waves',
        description: 'More frequent world hazards, earlier flyers, and tighter obstacle gaps.',
        bonus: '+40% coins',
      },
      'hardcore-zero-error': {
        name: 'Zero Error (Hardcore)',
        description: 'Disables Shield and Head Start protection: 1 fatal hit, faster ramp, double coins.',
        bonus: '×2 coins (+100%)',
      },
    },
  },
  hud: {
    pauseAria: 'Pause game',
    shieldTitle: 'Shield Bubble Active',
    shield: 'Shield',
    duck: 'Duck',
    jump: 'Jump',
    relayTag: 'Relay',
    dailyTag: 'Daily Run',
    nearMissTag: 'Near Miss',
    nearMissPopup: 'NEAR MISS',
    overtakePopup: 'OVERTAKE!',
    ghostTag: 'BEST',
    frenzyWarning: 'Frenzy Wave Incoming!',
    frenzyActive: 'FRENZY',
    frenzyClearedPopup: 'FRENZY CLEARED +6',
    starfallWarning: 'Golden Starfall Incoming!',
    starfallActive: 'GOLDEN STARFALL',
    starfallPopup: 'STARFALL!',
    alphaBossWarning: 'Alpha Pterodactyl Incoming!',
    alphaBossPass: (pass, total) => `ALPHA BOSS ${pass}/${total}`,
    alphaBossDuck: 'DUCK!',
    alphaBossJump: 'JUMP!',
    alphaDefeatedPopup: 'BOSS CHEST +15',
    modifiersHud: (pct) => `+${pct}% Coins`,
    hardcoreTag: 'HARDCORE',
    hazards: {
      none: '',
      sandstorm: 'Sandstorm Gust',
      eruption: 'Lava Plume!',
      tailwind: 'Tailwind →',
      headwind: '← Headwind',
      'sakura-wind': 'Sakura Swirl',
      meteor: 'Lunar Meteor!',
    },
    tiers: {
      1: 'Warm-Up',
      2: 'Rising Tide',
      3: 'Sky Ambush',
      4: 'Gale Force',
      5: 'Apex Sprint',
    },
  },
  pause: {
    title: 'PAUSED',
    score: 'Score',
    resume: 'Resume',
    restart: 'Restart Run',
    lobby: 'World Lobby',
  },
  gameOver: {
    title: 'GAME OVER',
    newBest: 'New World Best',
    score: 'Score',
    best: 'Best',
    cleared: 'Cleared',
    peak: 'Peak',
    nearMisses: (count, maxCombo) =>
      maxCombo > 1 ? `${count} Near Misses · ×${maxCombo} Combo` : `${count} Near Misses`,
    frenziesCleared: (count) =>
      count === 1 ? '1 Frenzy Cleared' : `${count} Frenzies Cleared`,
    eventsCleared: (count) =>
      count === 1 ? '1 Starfall Cleared' : `${count} Starfalls Cleared`,
    bossesDefeated: (count) =>
      count === 1 ? '1 Alpha Boss Defeated' : `${count} Alpha Bosses Defeated`,
    modifierBonus: (pct) => `Challenge +${pct}% coins`,
    ghostBeaten: 'Ghost Beaten',
    relayLabel: 'Tour du Monde',
    dailyLabel: 'Daily Run',
    earned: (n) => `+${n} Earned`,
    breakdown: (track, bonus) => `(${track} track + ${bonus} bonus)`,
    balance: 'Balance',
    playAgain: 'Play Again',
    quests: 'Quests',
    shop: 'Shop',
    profile: 'Profile',
    lobby: 'World Lobby',
    hotkeyHint: 'Press Space or Enter to play again',
  },
  shop: {
    title: 'DINO SHOP',
    closeAria: 'Close shop',
    hatLabel: 'Hat',
    trailLabel: 'Trail',
    hatTintLabel: 'Hat Color Tint',
    hatTintDefault: 'Original',
    hatTintCustom: 'Custom color',
    hatTintSelectHint: 'Equip an unlocked hat below to customize its tint.',
    tabSkins: 'Skins',
    tabHats: 'Hats',
    tabTrails: 'Trails',
    tabBoosts: 'Upgrades & Boosts',
    equipped: 'Equipped',
    equip: 'Equip',
    unlock: 'Unlock',
    level: 'Level',
    permanentUpgrade: 'Permanent Upgrade',
    upgrade: 'Upgrade',
    maxLevel: 'Max Level',
    stocked: 'Stocked',
    autoNextRun: 'Auto-used next run',
    full: 'Full',
    buy: 'Buy',
    magnetName: 'Coin Magnet',
    magnetDesc: 'Automatically pulls nearby track coins toward your Dino during runs.',
    greedName: 'Bonus Greed',
    greedDesc: (pct) =>
      `Boosts end-of-run distance bonus coins by +25% per level (+${pct}% active).`,
    shieldName: 'Shield Bubble',
    shieldDesc: 'Absorbs one obstacle collision on your next run with brief invulnerability.',
    headStartName: 'Supersonic Start',
    headStartDesc: 'Launches your next run with a brief invincible dash straight to higher pace.',
  },
  quests: {
    title: 'QUESTS & ACHIEVEMENTS',
    closeAria: 'Close quests',
    dailyReset: 'Daily Reset',
    tabDaily: 'Daily Quests',
    tabAchievements: 'Achievements',
    claimAll: 'Claim All',
    claimed: 'Claimed',
    claim: 'Claim',
    locked: 'Locked',
  },
  profile: {
    title: 'PROFILE & STATS',
    closeAria: 'Close profile',
    defaultName: 'Dino Runner',
    editName: 'Rename',
    saveName: 'Save',
    cancelEdit: 'Cancel',
    namePlaceholder: 'Your runner name...',
    memberSince: (date) => `Active since ${date}`,
    runsSummary: (runs) => `${runs} runs`,
    tabOverview: 'Overview',
    tabRecords: 'Records',
    tabTitles: 'Titles',
    tabSave: 'Save Data',
    bestScore: 'Best Score',
    totalRuns: 'Total Runs',
    totalScore: 'Cumulative Score',
    totalCoinsEarned: 'Total Coins Earned',
    walletBalance: 'Current balance',
    obstaclesCleared: 'Obstacles Cleared',
    trackCoins: 'Track Coins Picked Up',
    nearMisses: 'Near Misses',
    bestCombo: 'Best Combo',
    peakSpeed: 'Peak Speed',
    relayRuns: 'Tour du Monde Runs',
    frenziesCleared: 'Frenzies Cleared',
    ghostsBeaten: 'Ghosts Beaten',
    eventsCleared: 'Starfalls Cleared',
    bossesDefeated: 'Alpha Bosses Defeated',
    biomesExplored: 'Biomes Explored',
    collectionTitle: 'Collection & Progress',
    skinsLabel: 'Skins',
    hatsLabel: 'Hats',
    trailsLabel: 'Trails',
    achievementsLabel: 'Achievements',
    relayTitle: 'Tour du Monde',
    relayDesc: 'Continuous marathon across all 5 biomes',
    dailyRecordTitle: 'Daily Run',
    dailyDesc: (dateKey, worldName) => `${dateKey} · ${worldName}`,
    runsCount: (n) => (n === 1 ? '1 run' : `${n} runs`),
    bestLabel: 'Best',
    ghostSaved: 'Ghost saved',
    noGhost: 'No ghost yet',
    titlesTitle: 'Runner Titles',
    equipTitle: 'Equip',
    equippedTitle: 'Equipped',
    titleLocked: 'Locked',
    saveTitle: 'Browser-Only Storage',
    saveDescription:
      'Your records, coins, cosmetics, ghost replays, quests, and career stats are stored automatically in this browser (localStorage + IndexedDB) with no account or server required.',
    exportBtn: 'Export JSON',
    importBtn: 'Import JSON',
    importSuccess: 'Save backup imported successfully.',
    importError: 'Invalid or corrupted save file.',
    resetBtn: 'Reset Local Data',
    resetPrompt: 'Permanently erase all local records, coins, and unlocks on this browser?',
    resetConfirmBtn: 'Confirm Reset',
    resetDone: 'Profile data reset.',
  },
  worlds: {
    'classic-desert': {
      name: 'Chrome Desert',
      subtitle: 'Original 1994 Ink',
      trait: 'Day / Night Cycle',
      hazardSummary: 'Cacti & Pterodactyls',
    },
    'volcanic-cinder': {
      name: 'Obsidian Caldera',
      subtitle: 'Smoldering Basalt',
      trait: 'Rising Embers',
      hazardSummary: 'Obsidian Spires & Fire Drakes',
    },
    'arctic-glacier': {
      name: 'Glacial Tundra',
      subtitle: 'Aurora Borealis',
      trait: 'Crisp Snowfall',
      hazardSummary: 'Glacial Spikes & Ice Falcons',
    },
    'kyoto-dusk': {
      name: 'Kyoto Twilight',
      subtitle: 'Vermilion & Sakura',
      trait: 'Drifting Petals',
      hazardSummary: 'Bamboo, Lanterns & Cranes',
    },
    'lunar-orbit': {
      name: 'Lunar Crater',
      subtitle: 'Sea of Tranquility',
      trait: 'Low-G Float',
      hazardSummary: 'Moon Crystals, Beacons & UFOs',
    },
  },
  skins: {
    'biome-classic': {
      name: 'Biome Native',
      description: 'Adapts colors & gear to each world',
    },
    'jade-emerald': {
      name: 'Jade Raptor',
      description: 'Deep emerald scales with mint crest',
    },
    'golden-rex': {
      name: 'Gilded Rex',
      description: 'Burnished gold plating & amber trim',
    },
    'frost-mint': {
      name: 'Glacier Mint',
      description: 'Arctic sky hide with snow-white spines',
    },
    'crimson-ash': {
      name: 'Crimson Scale',
      description: 'Scarlet hide with coral ridges',
    },
    'sunset-coral': {
      name: 'Sunset Coral',
      description: 'Warm tangerine hide with plum crest',
    },
    'cyber-cobalt': {
      name: 'Cobalt Steel',
      description: 'Electric blue armor with cyan trim',
    },
    'midnight-plum': {
      name: 'Shadow Plum',
      description: 'Deep twilight violet with lavender spine',
    },
    'obsidian-ghost': {
      name: 'Phantom Bone',
      description: 'Ivory fossil finish with rose eyes',
    },
    'prismatic-gold': {
      name: 'Solar Obsidian',
      description: 'Jet-black obsidian with molten gold plates',
    },
  },
  hats: {
    none: {
      name: 'No Hat',
      description: 'Classic bare dino silhouette',
    },
    cap: {
      name: 'Arcade Cap',
      description: 'Crimson & white visor cap',
    },
    bandana: {
      name: 'Ninja Bandana',
      description: 'Crimson headband with trailing tails',
    },
    tophat: {
      name: 'Dapper Top Hat',
      description: 'Tall ink-black cylinder with band',
    },
    strawhat: {
      name: 'Sun Straw Hat',
      description: 'Wide woven straw brim with ribbon',
    },
    propeller: {
      name: 'Propeller Beanie',
      description: 'Spinning rotor cap in flight',
    },
    viking: {
      name: 'Viking Helm',
      description: 'Forged iron helm with ivory horns',
    },
    headphones: {
      name: 'Studio Headphones',
      description: 'Padded over-ear cans with teal cups',
    },
    crown: {
      name: 'Royal Crown',
      description: 'Three-point gold crown with ruby',
    },
    wizard: {
      name: 'Starlight Wizard',
      description: 'Tall indigo point hat with gold band',
    },
    halo: {
      name: 'Golden Halo',
      description: 'Luminous floating gold ring overhead',
    },
  },
  trails: {
    none: {
      name: 'Classic Dust',
      description: 'Native biome footsteps',
    },
    'ember-sparks': {
      name: 'Ember Sparks',
      description: 'Glowing cinder sparks behind every stride',
    },
    'frost-crystals': {
      name: 'Frost Mist',
      description: 'Crisp icy cyan and snow crystals',
    },
    'sakura-wind': {
      name: 'Sakura Drift',
      description: 'Swirling cherry blossom petals',
    },
    'gold-glitter': {
      name: 'Midas Dust',
      description: 'Shimmering golden coin-dust trail',
    },
    'starlight-wake': {
      name: 'Starlight Wake',
      description: 'Cosmic cyan & violet star motes',
    },
  },
  titles: {
    rookie: {
      name: 'Sand Runner',
      description: 'Starter title unlocked from your very first run',
    },
    acrobat: {
      name: 'Slipstream Acrobat',
      description: 'Perform 10 total obstacle near misses',
    },
    'frenzy-survivor': {
      name: 'Frenzy Survivor',
      description: 'Survive 3 Frenzy speed waves',
    },
    'ghost-slayer': {
      name: 'Ghost Slayer',
      description: 'Overtake your own Ghost Runner and set a new record',
    },
    'world-hopper': {
      name: 'Five-Biome Voyager',
      description: 'Finish at least one run in all 5 worlds',
    },
    'relay-champion': {
      name: 'Tour du Monde Ace',
      description: 'Reach a score of 900 in Tour du Monde mode',
    },
    'daily-challenger': {
      name: 'Daily Challenger',
      description: 'Complete 3 Daily Run attempts',
    },
    'apex-dino': {
      name: 'Apex Dino',
      description: 'Score 1,000+ in one run and unlock 4 cosmetics',
    },
  },
  achievements: {
    'first-run': {
      name: 'First Steps',
      description: 'Complete your first run in any world',
    },
    'score-100': {
      name: 'Century Sprinter',
      description: 'Reach a score of 100 in a single run',
    },
    'score-500': {
      name: 'Skyline Survivor',
      description: 'Reach a score of 500 in a single run',
    },
    'score-1000': {
      name: 'Apex Legend',
      description: 'Reach a score of 1,000 in a single run',
    },
    'all-worlds': {
      name: 'Biome Explorer',
      description: 'Complete at least one run in all 5 worlds',
    },
    'coins-50': {
      name: 'Track Collector',
      description: 'Pick up 50 coins directly on the track',
    },
    'obstacles-150': {
      name: 'Hurdle Master',
      description: 'Clear 150 total obstacles across runs',
    },
    'cosmetics-3': {
      name: 'Dressed to Dash',
      description: 'Unlock 3 extra skins, hats, or trails',
    },
  },
  questTitle: (q, worldName) => {
    switch (q.kind) {
      case 'single-score':
        return 'High Velocity';
      case 'track-coins':
        return 'Gold Rush';
      case 'clear-obstacles':
        return 'Clean Stride';
      case 'total-score':
        return 'Daily Marathon';
      case 'worlds-today':
        return 'Horizon Hopper';
      case 'world-score':
        return `${worldName ?? ''} Tour`;
    }
  },
  questDesc: (q, worldName) => {
    switch (q.kind) {
      case 'single-score':
        return `Score ${q.target} or more in a single run`;
      case 'track-coins':
        return `Collect ${q.target} track coins today`;
      case 'clear-obstacles':
        return `Clear ${q.target} obstacles today`;
      case 'total-score':
        return `Accumulate ${q.target} total score today`;
      case 'worlds-today':
        return `Run in ${q.target} different worlds today`;
      case 'world-score':
        return `Score ${q.target}+ in ${worldName ?? ''}`;
    }
  },
};

export function getTranslations(lang: Language): TranslationBundle {
  return lang === 'fr' ? FR_BUNDLE : EN_BUNDLE;
}

export function getLocalizedWorld(world: WorldConfig, lang: Language): WorldText {
  return getTranslations(lang).worlds[world.id];
}
