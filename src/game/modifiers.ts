import { RunModifierId } from './types';

export interface RunModifierDef {
  id: RunModifierId;
  bonusPct: number;
  accentColor: string;
}

export const RUN_MODIFIERS: RunModifierDef[] = [
  {
    id: 'turbo-15',
    bonusPct: 35,
    accentColor: '#F59E0B',
  },
  {
    id: 'inverted-gravity',
    bonusPct: 50,
    accentColor: '#0EA5E9',
  },
  {
    id: 'chaos-waves',
    bonusPct: 40,
    accentColor: '#A855F7',
  },
  {
    id: 'hardcore-zero-error',
    bonusPct: 100,
    accentColor: '#EF4444',
  },
];

export const MODIFIER_MAP: Record<RunModifierId, RunModifierDef> = RUN_MODIFIERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<RunModifierId, RunModifierDef>
);

export function isValidModifierId(value: string): value is RunModifierId {
  return Boolean((MODIFIER_MAP as Record<string, RunModifierDef | undefined>)[value]);
}

export function sanitizeModifiers(raw: unknown): RunModifierId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<RunModifierId>();
  for (const item of raw) {
    if (typeof item === 'string' && isValidModifierId(item)) {
      seen.add(item);
    }
  }
  return Array.from(seen);
}

export function computeModifierBonusPct(modifiers: RunModifierId[]): number {
  let total = 0;
  for (const id of modifiers) {
    total += MODIFIER_MAP[id]?.bonusPct ?? 0;
  }
  return total;
}

export function computeModifierCoinMultiplier(modifiers: RunModifierId[]): number {
  return 1 + computeModifierBonusPct(modifiers) / 100;
}
