import { HatId, SkinId, TrailId } from './types';

export interface DinoSkinConfig {
  id: SkinId;
  name: string;
  description: string;
  cost: number;
  primary: string;
  accent: string;
  eye: string;
  /** If true, uses the active world's native dino colors & world gear */
  useWorldNative?: boolean;
}

export interface DinoHatConfig {
  id: HatId;
  name: string;
  description: string;
  cost: number;
  swatchPrimary: string;
  swatchAccent: string;
}

export interface DinoTrailConfig {
  id: TrailId;
  name: string;
  description: string;
  cost: number;
  colorPrimary: string;
  colorSecondary: string;
}

export const DINO_SKINS: DinoSkinConfig[] = [
  {
    id: 'biome-classic',
    name: 'Biome Native',
    description: 'Adapts colors & gear to each world',
    cost: 0,
    primary: '#535353',
    accent: '#F97316',
    eye: '#FFFFFF',
    useWorldNative: true,
  },
  {
    id: 'jade-emerald',
    name: 'Jade Raptor',
    description: 'Deep emerald scales with mint crest',
    cost: 15,
    primary: '#059669',
    accent: '#6EE7B7',
    eye: '#ECFDF5',
  },
  {
    id: 'golden-rex',
    name: 'Gilded Rex',
    description: 'Burnished gold plating & amber trim',
    cost: 25,
    primary: '#D97706',
    accent: '#FDE047',
    eye: '#451A03',
  },
  {
    id: 'frost-mint',
    name: 'Glacier Mint',
    description: 'Arctic sky hide with snow-white spines',
    cost: 28,
    primary: '#0284C7',
    accent: '#E0F2FE',
    eye: '#082F49',
  },
  {
    id: 'crimson-ash',
    name: 'Crimson Scale',
    description: 'Scarlet hide with coral ridges',
    cost: 35,
    primary: '#DC2626',
    accent: '#FCA5A5',
    eye: '#FEF2F2',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    description: 'Warm tangerine hide with plum crest',
    cost: 42,
    primary: '#EA580C',
    accent: '#9D174D',
    eye: '#FFF7ED',
  },
  {
    id: 'cyber-cobalt',
    name: 'Cobalt Steel',
    description: 'Electric blue armor with cyan trim',
    cost: 50,
    primary: '#2563EB',
    accent: '#38BDF8',
    eye: '#EFF6FF',
  },
  {
    id: 'midnight-plum',
    name: 'Shadow Plum',
    description: 'Deep twilight violet with lavender spine',
    cost: 60,
    primary: '#5B21B6',
    accent: '#C4B5FD',
    eye: '#F5F3FF',
  },
  {
    id: 'obsidian-ghost',
    name: 'Phantom Bone',
    description: 'Ivory fossil finish with rose eyes',
    cost: 75,
    primary: '#E2E8F0',
    accent: '#64748B',
    eye: '#F43F5E',
  },
  {
    id: 'prismatic-gold',
    name: 'Solar Obsidian',
    description: 'Jet-black obsidian with molten gold plates',
    cost: 95,
    primary: '#18181B',
    accent: '#FACC15',
    eye: '#FACC15',
  },
];

export const DINO_HATS: DinoHatConfig[] = [
  {
    id: 'none',
    name: 'No Hat',
    description: 'Classic bare dino silhouette',
    cost: 0,
    swatchPrimary: '#94A3B8',
    swatchAccent: '#CBD5E1',
  },
  {
    id: 'cap',
    name: 'Arcade Cap',
    description: 'Crimson & white visor cap',
    cost: 12,
    swatchPrimary: '#DC2626',
    swatchAccent: '#F8FAFC',
  },
  {
    id: 'bandana',
    name: 'Ninja Bandana',
    description: 'Crimson headband with trailing tails',
    cost: 18,
    swatchPrimary: '#B91C1C',
    swatchAccent: '#FCA5A5',
  },
  {
    id: 'tophat',
    name: 'Dapper Top Hat',
    description: 'Tall ink-black cylinder with band',
    cost: 22,
    swatchPrimary: '#1E293B',
    swatchAccent: '#E11D48',
  },
  {
    id: 'strawhat',
    name: 'Sun Straw Hat',
    description: 'Wide woven straw brim with ribbon',
    cost: 26,
    swatchPrimary: '#EAB308',
    swatchAccent: '#B91C1C',
  },
  {
    id: 'propeller',
    name: 'Propeller Beanie',
    description: 'Spinning rotor cap in flight',
    cost: 30,
    swatchPrimary: '#2563EB',
    swatchAccent: '#FACC15',
  },
  {
    id: 'viking',
    name: 'Viking Helm',
    description: 'Forged iron helm with ivory horns',
    cost: 38,
    swatchPrimary: '#64748B',
    swatchAccent: '#FEF3C7',
  },
  {
    id: 'headphones',
    name: 'Studio Headphones',
    description: 'Padded over-ear cans with teal cups',
    cost: 42,
    swatchPrimary: '#334155',
    swatchAccent: '#14B8A6',
  },
  {
    id: 'crown',
    name: 'Royal Crown',
    description: 'Three-point gold crown with ruby',
    cost: 50,
    swatchPrimary: '#F59E0B',
    swatchAccent: '#EF4444',
  },
  {
    id: 'wizard',
    name: 'Starlight Wizard',
    description: 'Tall indigo point hat with gold band',
    cost: 65,
    swatchPrimary: '#4338CA',
    swatchAccent: '#FDE047',
  },
  {
    id: 'halo',
    name: 'Golden Halo',
    description: 'Luminous floating gold ring overhead',
    cost: 75,
    swatchPrimary: '#FACC15',
    swatchAccent: '#FEF08A',
  },
];

export const DINO_TRAILS: DinoTrailConfig[] = [
  {
    id: 'none',
    name: 'Classic Dust',
    description: 'Native biome footsteps',
    cost: 0,
    colorPrimary: '#94A3B8',
    colorSecondary: '#CBD5E1',
  },
  {
    id: 'ember-sparks',
    name: 'Ember Sparks',
    description: 'Glowing cinder sparks behind every stride',
    cost: 22,
    colorPrimary: '#F97316',
    colorSecondary: '#FACC15',
  },
  {
    id: 'frost-crystals',
    name: 'Frost Mist',
    description: 'Crisp icy cyan and snow crystals',
    cost: 30,
    colorPrimary: '#38BDF8',
    colorSecondary: '#E0F2FE',
  },
  {
    id: 'sakura-wind',
    name: 'Sakura Drift',
    description: 'Swirling cherry blossom petals',
    cost: 38,
    colorPrimary: '#F472B6',
    colorSecondary: '#FBCFE8',
  },
  {
    id: 'gold-glitter',
    name: 'Midas Dust',
    description: 'Shimmering golden coin-dust trail',
    cost: 55,
    colorPrimary: '#F59E0B',
    colorSecondary: '#FDE047',
  },
  {
    id: 'starlight-wake',
    name: 'Starlight Wake',
    description: 'Cosmic cyan & violet star motes',
    cost: 80,
    colorPrimary: '#22D3EE',
    colorSecondary: '#A78BFA',
  },
];

export const MAGNET_COSTS = [35, 70, 120];
export const GREED_COSTS = [45, 90, 150];
export const SHIELD_COST = 20;
export const HEADSTART_COST = 25;
export const MAX_BOOST_STACK = 3;

export const SKIN_MAP: Record<SkinId, DinoSkinConfig> = DINO_SKINS.reduce(
  (acc, skin) => {
    acc[skin.id] = skin;
    return acc;
  },
  {} as Record<SkinId, DinoSkinConfig>
);

export const HAT_MAP: Record<HatId, DinoHatConfig> = DINO_HATS.reduce(
  (acc, hat) => {
    acc[hat.id] = hat;
    return acc;
  },
  {} as Record<HatId, DinoHatConfig>
);

export const TRAIL_MAP: Record<TrailId, DinoTrailConfig> = DINO_TRAILS.reduce(
  (acc, trail) => {
    acc[trail.id] = trail;
    return acc;
  },
  {} as Record<TrailId, DinoTrailConfig>
);

export interface HatTintPreset {
  id: string;
  hex: string;
}

export const HAT_TINT_PRESETS: HatTintPreset[] = [
  { id: 'crimson', hex: '#EF4444' },
  { id: 'amber', hex: '#F59E0B' },
  { id: 'emerald', hex: '#10B981' },
  { id: 'cyan', hex: '#06B6D4' },
  { id: 'cobalt', hex: '#3B82F6' },
  { id: 'violet', hex: '#8B5CF6' },
  { id: 'sakura', hex: '#EC4899' },
  { id: 'obsidian', hex: '#1E293B' },
];

export function normalizeHatTint(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(trimmed) ? trimmed : null;
}

export function shadeHexColor(hex: string, factor: number): string {
  const clean = normalizeHatTint(hex);
  if (!clean) return hex;
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const adjust = (channel: number) => {
    if (factor >= 0) {
      return Math.min(255, Math.round(channel + (255 - channel) * factor));
    }
    return Math.max(0, Math.round(channel * (1 + factor)));
  };
  const nr = adjust(r).toString(16).padStart(2, '0');
  const ng = adjust(g).toString(16).padStart(2, '0');
  const nb = adjust(b).toString(16).padStart(2, '0');
  return `#${nr}${ng}${nb}`.toUpperCase();
}

export interface ResolvedHatColors {
  primary: string;
  secondary: string;
  accent: string;
  detail: string;
}

export function resolveHatColors(hatId: HatId, tint?: string | null): ResolvedHatColors {
  const cleanTint = normalizeHatTint(tint);
  switch (hatId) {
    case 'cap':
      return {
        primary: cleanTint ?? '#DC2626',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.22) : '#B91C1C',
        accent: '#F8FAFC',
        detail: '#F8FAFC',
      };
    case 'bandana':
      return {
        primary: cleanTint ?? '#B91C1C',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.2) : '#B91C1C',
        accent: cleanTint ? shadeHexColor(cleanTint, 0.35) : '#FCA5A5',
        detail: '#F8FAFC',
      };
    case 'tophat':
      return {
        primary: cleanTint ?? '#1E293B',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.25) : '#0F172A',
        accent: cleanTint ? shadeHexColor(cleanTint, 0.48) : '#E11D48',
        detail: '#F8FAFC',
      };
    case 'strawhat':
      return {
        primary: cleanTint ?? '#EAB308',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.24) : '#CA8A04',
        accent: cleanTint ? shadeHexColor(cleanTint, -0.38) : '#B91C1C',
        detail: '#FEF3C7',
      };
    case 'propeller':
      return {
        primary: cleanTint ?? '#2563EB',
        secondary: cleanTint ? shadeHexColor(cleanTint, 0.36) : '#EF4444',
        accent: '#FACC15',
        detail: '#94A3B8',
      };
    case 'viking':
      return {
        primary: cleanTint ?? '#64748B',
        secondary: cleanTint ? shadeHexColor(cleanTint, 0.25) : '#94A3B8',
        accent: '#FEF3C7',
        detail: '#FEF3C7',
      };
    case 'headphones':
      return {
        primary: '#334155',
        secondary: '#0F172A',
        accent: cleanTint ?? '#14B8A6',
        detail: cleanTint ? shadeHexColor(cleanTint, 0.3) : '#5EEAD4',
      };
    case 'crown':
      return {
        primary: cleanTint ?? '#F59E0B',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.2) : '#D97706',
        accent: cleanTint ? shadeHexColor(cleanTint, 0.45) : '#EF4444',
        detail: '#FEF08A',
      };
    case 'wizard':
      return {
        primary: cleanTint ?? '#4338CA',
        secondary: cleanTint ? shadeHexColor(cleanTint, -0.2) : '#312E81',
        accent: cleanTint ? shadeHexColor(cleanTint, 0.55) : '#FDE047',
        detail: '#FDE047',
      };
    case 'halo':
      return {
        primary: cleanTint ?? '#FACC15',
        secondary: cleanTint ? shadeHexColor(cleanTint, 0.52) : '#FEF08A',
        accent: cleanTint ?? '#FACC15',
        detail: '#FFFFFF',
      };
    default:
      return {
        primary: '#94A3B8',
        secondary: '#64748B',
        accent: '#CBD5E1',
        detail: '#F8FAFC',
      };
  }
}
