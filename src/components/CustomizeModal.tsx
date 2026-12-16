import { useState } from 'react';
import { Check, Lock, Magnet, Palette, Rocket, RotateCcw, Shield, TrendingUp, X } from 'lucide-react';
import {
  DINO_HATS,
  DINO_SKINS,
  DINO_TRAILS,
  GREED_COSTS,
  HAT_TINT_PRESETS,
  HEADSTART_COST,
  MAGNET_COSTS,
  MAX_BOOST_STACK,
  normalizeHatTint,
  resolveHatColors,
  SHIELD_COST,
  SKIN_MAP,
  TRAIL_MAP,
} from '../game/cosmetics';
import { getTranslations } from '../game/i18n';
import { HatId, Language, SkinId, TrailId, WorldConfig } from '../game/types';

export function CoinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="9" cy="9" r="8" fill="#F59E0B" />
      <circle cx="9" cy="9" r="5.8" fill="#FDE047" />
      <rect x="8" y="5.5" width="2" height="7" fill="#D97706" />
    </svg>
  );
}

export function DinoPreviewSvg({
  world,
  skinId,
  hatId,
  trailId,
  hatTint = null,
}: {
  world: WorldConfig;
  skinId: SkinId;
  hatId: HatId;
  trailId: TrailId;
  hatTint?: string | null;
}) {
  const skin = SKIN_MAP[skinId];
  const trail = TRAIL_MAP[trailId];
  const useWorldColors = !skin || skin.useWorldNative;
  const primary = useWorldColors ? world.palette.dinoPrimary : skin.primary;
  const accent = useWorldColors ? world.palette.dinoAccent : skin.accent;
  const eye = useWorldColors ? world.palette.dinoEye : skin.eye;

  return (
    <svg
      width="88"
      height="88"
      viewBox="-14 -24 72 78"
      fill="none"
      aria-hidden="true"
    >
      {/* Ground line */}
      <rect x="-10" y="48" width="64" height="2" fill={world.palette.groundLine} opacity="0.45" />
      {/* Trail preview motes */}
      {trailId !== 'none' && trail && (
        <>
          <rect x="-10" y="38" width="4" height="4" fill={trail.colorPrimary} />
          <rect x="-5" y="33" width="3" height="3" fill={trail.colorSecondary} />
          <rect x="-12" y="42" width="3" height="3" fill={trail.colorSecondary} />
          <rect x="-2" y="41" width="4" height="4" fill={trail.colorPrimary} />
        </>
      )}
      {/* Tail */}
      <rect x="0" y="16" width="10" height="12" fill={primary} />
      <rect x="-4" y="12" width="6" height="10" fill={primary} />
      {/* Neck & Body */}
      <rect x="14" y="12" width="14" height="22" fill={primary} />
      <rect x="8" y="18" width="18" height="18" fill={primary} />
      {/* Head & Snout */}
      <rect x="20" y="0" width="22" height="16" fill={primary} />
      <rect x="22" y="-2" width="18" height="4" fill={primary} />
      <rect x="20" y="15" width="16" height="4" fill={primary} />
      {/* Arm */}
      <rect x="28" y="22" width="7" height="3" fill={primary} />
      <rect x="33" y="22" width="2" height="6" fill={primary} />
      {/* Accent dorsal plates */}
      {!useWorldColors && (
        <>
          <rect x="11" y="12" width="4" height="5" fill={accent} />
          <rect x="6" y="19" width="4" height="5" fill={accent} />
          <rect x="2" y="25" width="4" height="5" fill={accent} />
          <rect x="22" y="20" width="4" height="13" fill={accent} />
        </>
      )}
      {/* Legs */}
      <rect x="12" y="36" width="5" height="12" fill={primary} />
      <rect x="12" y="46" width="8" height="2" fill={primary} />
      <rect x="22" y="36" width="5" height="12" fill={primary} />
      <rect x="22" y="46" width="8" height="2" fill={primary} />
      {/* Eye */}
      <rect x="26" y="4" width="4" height="4" fill={eye} />
      {/* Hat Preview */}
      <HatGlyph hatId={hatId} offsetX={20} offsetY={-2} hatTint={hatTint} />
    </svg>
  );
}

function HatGlyph({
  hatId,
  offsetX = 0,
  offsetY = 0,
  hatTint = null,
}: {
  hatId: HatId;
  offsetX?: number;
  offsetY?: number;
  hatTint?: string | null;
}) {
  const colors = resolveHatColors(hatId, hatTint);
  return (
    <g transform={`translate(${offsetX}, ${offsetY})`}>
      {hatId === 'cap' && (
        <>
          <rect x="2" y="-7" width="17" height="7" fill={colors.primary} />
          <rect x="6" y="-6" width="6" height="4" fill={colors.accent} />
          <rect x="2" y="-2" width="24" height="3" fill={colors.secondary} />
        </>
      )}
      {hatId === 'bandana' && (
        <>
          <rect x="-1" y="2" width="22" height="4" fill={colors.primary} />
          <rect x="-10" y="1" width="9" height="3" fill={colors.primary} />
          <rect x="-8" y="5" width="7" height="2.5" fill={colors.primary} />
        </>
      )}
      {hatId === 'tophat' && (
        <>
          <rect x="-1" y="-3" width="22" height="3" fill={colors.primary} />
          <rect x="3" y="-16" width="14" height="13" fill={colors.primary} />
          <rect x="3" y="-6" width="14" height="3" fill={colors.accent} />
        </>
      )}
      {hatId === 'strawhat' && (
        <>
          <rect x="-4" y="-3" width="28" height="3" fill={colors.primary} />
          <rect x="3" y="-10" width="14" height="7" fill={colors.primary} />
          <rect x="3" y="-5" width="14" height="2.5" fill={colors.accent} />
        </>
      )}
      {hatId === 'propeller' && (
        <>
          <rect x="2" y="-7" width="16" height="7" fill={colors.primary} />
          <rect x="7" y="-7" width="6" height="7" fill={colors.secondary} />
          <rect x="9" y="-11" width="2" height="4" fill={colors.detail} />
          <rect x="2" y="-12.5" width="16" height="2.5" fill={colors.accent} />
        </>
      )}
      {hatId === 'viking' && (
        <>
          <rect x="1" y="-8" width="18" height="8" fill={colors.primary} />
          <rect x="1" y="-3" width="18" height="3" fill={colors.secondary} />
          <rect x="-4" y="-11" width="5" height="4" fill={colors.accent} />
          <rect x="-5" y="-15" width="3" height="5" fill={colors.accent} />
          <rect x="18" y="-11" width="5" height="4" fill={colors.accent} />
          <rect x="21" y="-15" width="3" height="5" fill={colors.accent} />
        </>
      )}
      {hatId === 'headphones' && (
        <>
          <rect x="3" y="-4" width="14" height="3.5" fill={colors.primary} />
          <rect x="2" y="-1" width="3" height="9" fill={colors.primary} />
          <rect x="1" y="5" width="7" height="9" fill={colors.accent} />
          <rect x="2.5" y="6.5" width="4" height="6" fill={colors.secondary} />
        </>
      )}
      {hatId === 'crown' && (
        <>
          <rect x="2" y="-6" width="16" height="6" fill={colors.primary} />
          <rect x="2" y="-11" width="3.5" height="5" fill={colors.primary} />
          <rect x="8" y="-12" width="4" height="6" fill={colors.primary} />
          <rect x="14.5" y="-11" width="3.5" height="5" fill={colors.primary} />
          <rect x="8.5" y="-5" width="3" height="3" fill={colors.accent} />
        </>
      )}
      {hatId === 'wizard' && (
        <>
          <rect x="-2" y="-3" width="24" height="3" fill={colors.primary} />
          <polygon points="2,-3 10,-21 18,-3" fill={colors.primary} />
          <rect x="3" y="-6" width="14" height="2.5" fill={colors.accent} />
          <rect x="9" y="-14" width="2.5" height="2.5" fill={colors.accent} />
        </>
      )}
      {hatId === 'halo' && (
        <ellipse cx="10" cy="-10" rx="10" ry="3" stroke={colors.primary} strokeWidth="2.5" fill="none" />
      )}
    </g>
  );
}

interface CustomizeModalProps {
  language: Language;
  world: WorldConfig;
  coins: number;
  selectedSkin: SkinId;
  selectedHat: HatId;
  selectedTrail: TrailId;
  hatTints: Partial<Record<HatId, string>>;
  unlockedSkins: SkinId[];
  unlockedHats: HatId[];
  unlockedTrails: TrailId[];
  magnetLevel: number;
  coinGreedLevel: number;
  shieldCharges: number;
  headStartCharges: number;
  onClose: () => void;
  onSelectOrUnlockSkin: (skinId: SkinId) => void;
  onSelectOrUnlockHat: (hatId: HatId) => void;
  onSetHatTint: (hatId: HatId, tint: string | null) => void;
  onSelectOrUnlockTrail: (trailId: TrailId) => void;
  onBuyMagnetUpgrade: () => void;
  onBuyGreedUpgrade: () => void;
  onBuyShield: () => void;
  onBuyHeadStart: () => void;
}

export function CustomizeModal({
  language,
  world,
  coins,
  selectedSkin,
  selectedHat,
  selectedTrail,
  hatTints,
  unlockedSkins,
  unlockedHats,
  unlockedTrails,
  magnetLevel,
  coinGreedLevel,
  shieldCharges,
  headStartCharges,
  onClose,
  onSelectOrUnlockSkin,
  onSelectOrUnlockHat,
  onSetHatTint,
  onSelectOrUnlockTrail,
  onBuyMagnetUpgrade,
  onBuyGreedUpgrade,
  onBuyShield,
  onBuyHeadStart,
}: CustomizeModalProps) {
  const [tab, setTab] = useState<'skins' | 'hats' | 'trails' | 'boosts'>('skins');
  const p = world.palette;
  const t = getTranslations(language);
  const activeSkinText = t.skins[selectedSkin];
  const activeHatText = t.hats[selectedHat];
  const activeTrailText = t.trails[selectedTrail];
  const activeHatTint = selectedHat !== 'none' ? (normalizeHatTint(hatTints[selectedHat]) ?? null) : null;
  const canTintEquippedHat = selectedHat !== 'none' && unlockedHats.includes(selectedHat);
  const isCustomHexTint =
    activeHatTint !== null && !HAT_TINT_PRESETS.some((preset) => preset.hex === activeHatTint);

  const nextMagnetCost = magnetLevel < 3 ? MAGNET_COSTS[magnetLevel] : null;
  const nextGreedCost = coinGreedLevel < 3 ? GREED_COSTS[coinGreedLevel] : null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-black/45">
      <div
        className="w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: p.uiSurface,
          borderColor: p.uiSurfaceBorder,
          color: p.uiText,
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-title"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div className="min-w-0">
            <h2 id="wardrobe-title" className="font-display text-lg sm:text-xl tracking-tight truncate">
              {t.shop.title}
            </h2>
            <p className="hidden sm:block mt-0.5 text-xs truncate" style={{ color: p.uiMuted }}>
              {activeSkinText.name} · {activeHatText.name} · {activeTrailText.name}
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
              aria-label={t.shop.closeAria}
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

        {/* Live Preview + 4 Category Tabs */}
        <div
          className="flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4 px-4 py-3 sm:px-5 sm:py-4 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden"
              style={{
                backgroundColor: p.skyTop,
                borderColor: p.uiSurfaceBorder,
              }}
            >
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <DinoPreviewSvg
                  world={world}
                  skinId={selectedSkin}
                  hatId={selectedHat}
                  trailId={selectedTrail}
                  hatTint={activeHatTint}
                />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{activeSkinText.name}</div>
              <div className="text-xs mt-0.5 flex items-center gap-1.5 min-w-0" style={{ color: p.uiMuted }}>
                <span className="shrink-0">{t.shop.hatLabel}:</span>
                <span className="truncate" style={{ color: p.uiText }}>
                  {activeHatText.name}
                </span>
                {activeHatTint && (
                  <span
                    className="w-2.5 h-2.5 rounded-sm border shrink-0"
                    style={{
                      backgroundColor: activeHatTint,
                      borderColor: p.uiSurfaceBorder,
                    }}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="text-xs mt-0.5 truncate" style={{ color: p.uiMuted }}>
                {t.shop.trailLabel}: <span style={{ color: p.uiText }}>{activeTrailText.name}</span>
              </div>
            </div>
          </div>

          {/* Segmented Tab Selector */}
          <div
            className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto items-center gap-1 p-1 rounded-lg border shrink-0"
            style={{ borderColor: p.uiSurfaceBorder }}
          >
            <button
              type="button"
              onClick={() => setTab('skins')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate"
              style={{
                backgroundColor: tab === 'skins' ? p.uiAccent : 'transparent',
                color: tab === 'skins' ? p.uiAccentText : p.uiMuted,
              }}
            >
              {t.shop.tabSkins} ({unlockedSkins.length}/{DINO_SKINS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('hats')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate"
              style={{
                backgroundColor: tab === 'hats' ? p.uiAccent : 'transparent',
                color: tab === 'hats' ? p.uiAccentText : p.uiMuted,
              }}
            >
              {t.shop.tabHats} ({unlockedHats.length}/{DINO_HATS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('trails')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate"
              style={{
                backgroundColor: tab === 'trails' ? p.uiAccent : 'transparent',
                color: tab === 'trails' ? p.uiAccentText : p.uiMuted,
              }}
            >
              {t.shop.tabTrails} ({unlockedTrails.length}/{DINO_TRAILS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('boosts')}
              className="min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate"
              style={{
                backgroundColor: tab === 'boosts' ? p.uiAccent : 'transparent',
                color: tab === 'boosts' ? p.uiAccentText : p.uiMuted,
              }}
            >
              {t.shop.tabBoosts}
            </button>
          </div>
        </div>

        {/* Scrollable Content Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto">
          {tab === 'skins' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {DINO_SKINS.map((skin) => {
                const isUnlocked = unlockedSkins.includes(skin.id);
                const isEquipped = selectedSkin === skin.id;
                const canAfford = coins >= skin.cost;
                const skinText = t.skins[skin.id];

                return (
                  <button
                    key={skin.id}
                    type="button"
                    disabled={!isUnlocked && !canAfford}
                    onClick={() => onSelectOrUnlockSkin(skin.id)}
                    className="text-left rounded-xl p-3.5 border transition-all duration-150 flex flex-col justify-between min-h-[112px] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                    style={{
                      borderColor: isEquipped ? p.uiAccent : p.uiSurfaceBorder,
                      boxShadow: isEquipped ? `0 0 0 1px ${p.uiAccent}` : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-md border shrink-0"
                          style={{
                            backgroundColor: skin.useWorldNative
                              ? world.palette.dinoPrimary
                              : skin.primary,
                            borderColor: skin.useWorldNative
                              ? world.palette.dinoAccent
                              : skin.accent,
                            borderWidth: '3px',
                          }}
                        />
                        <span className="text-sm font-semibold truncate">{skinText.name}</span>
                      </div>

                      {isEquipped ? (
                        <Check className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                      ) : !isUnlocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiMuted }} />
                      ) : null}
                    </div>

                    <p className="mt-2 text-xs leading-snug" style={{ color: p.uiMuted }}>
                      {skinText.description}
                    </p>

                    <div
                      className="mt-3 pt-2 border-t flex items-center justify-between text-xs font-mono tabular-nums"
                      style={{ borderColor: p.uiSurfaceBorder }}
                    >
                      {isEquipped ? (
                        <span className="font-sans font-semibold" style={{ color: p.uiAccent }}>
                          {t.shop.equipped}
                        </span>
                      ) : isUnlocked ? (
                        <span className="font-sans font-medium" style={{ color: p.uiText }}>
                          {t.shop.equip}
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 font-semibold"
                          style={{ color: canAfford ? p.uiText : p.uiMuted }}
                        >
                          <CoinIcon size={13} />
                          <span>
                            {t.shop.unlock} · {skin.cost}
                          </span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'hats' && (
            <div className="space-y-4">
              {/* Hat Color Tint Picker */}
              <div
                className="rounded-xl border p-3.5 sm:p-4"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Palette className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {t.shop.hatTintLabel}
                      {canTintEquippedHat ? ` · ${activeHatText.name}` : ''}
                    </span>
                  </div>
                  {canTintEquippedHat && (
                    <span className="font-mono text-xs tabular-nums" style={{ color: p.uiMuted }}>
                      {activeHatTint ?? t.shop.hatTintDefault}
                    </span>
                  )}
                </div>

                {!canTintEquippedHat ? (
                  <p className="mt-2 text-xs" style={{ color: p.uiMuted }}>
                    {t.shop.hatTintSelectHint}
                  </p>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSetHatTint(selectedHat, null)}
                      title={t.shop.hatTintDefault}
                      aria-label={t.shop.hatTintDefault}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: activeHatTint === null ? p.uiAccent : p.uiSurfaceBorder,
                        boxShadow: activeHatTint === null ? `0 0 0 1px ${p.uiAccent}` : 'none',
                        color: activeHatTint === null ? p.uiAccent : p.uiText,
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.shop.hatTintDefault}</span>
                    </button>

                    {HAT_TINT_PRESETS.map((preset) => {
                      const isActive = activeHatTint === preset.hex;
                      const isDarkSwatch = preset.hex === '#1E293B';
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onSetHatTint(selectedHat, preset.hex)}
                          aria-label={`${t.shop.hatTintLabel} ${preset.hex}`}
                          title={preset.hex}
                          className="w-9 h-9 rounded-lg border-2 flex items-center justify-center transition-transform duration-150 active:scale-95 cursor-pointer shrink-0"
                          style={{
                            backgroundColor: preset.hex,
                            borderColor: isActive ? p.uiText : p.uiSurfaceBorder,
                            boxShadow: isActive ? `0 0 0 2px ${p.uiAccent}` : 'none',
                          }}
                        >
                          {isActive && (
                            <Check
                              className="w-4 h-4"
                              style={{ color: isDarkSwatch ? '#F8FAFC' : '#FFFFFF' }}
                            />
                          )}
                        </button>
                      );
                    })}

                    <label
                      className="relative w-9 h-9 rounded-lg border-2 flex items-center justify-center transition-transform duration-150 active:scale-95 cursor-pointer shrink-0 overflow-hidden"
                      style={{
                        backgroundColor: isCustomHexTint && activeHatTint ? activeHatTint : 'transparent',
                        borderColor: isCustomHexTint ? p.uiText : p.uiSurfaceBorder,
                        boxShadow: isCustomHexTint ? `0 0 0 2px ${p.uiAccent}` : 'none',
                        color: isCustomHexTint ? '#FFFFFF' : p.uiText,
                      }}
                      title={t.shop.hatTintCustom}
                      aria-label={t.shop.hatTintCustom}
                    >
                      <Palette className="w-4 h-4 pointer-events-none" />
                      <input
                        type="color"
                        value={activeHatTint ?? '#3B82F6'}
                        onChange={(e) => {
                          const normalized = normalizeHatTint(e.target.value);
                          if (normalized) {
                            onSetHatTint(selectedHat, normalized);
                          }
                        }}
                        aria-label={t.shop.hatTintCustom}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {DINO_HATS.map((hat) => {
                  const isUnlocked = unlockedHats.includes(hat.id);
                  const isEquipped = selectedHat === hat.id;
                  const canAfford = coins >= hat.cost;
                  const hatText = t.hats[hat.id];
                  const savedTint =
                    hat.id !== 'none' && isUnlocked ? (normalizeHatTint(hatTints[hat.id]) ?? null) : null;

                  return (
                    <button
                      key={hat.id}
                      type="button"
                      disabled={!isUnlocked && !canAfford}
                      onClick={() => onSelectOrUnlockHat(hat.id)}
                      className="text-left rounded-xl p-3.5 border transition-all duration-150 flex flex-col justify-between min-h-[112px] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                      style={{
                        borderColor: isEquipped ? p.uiAccent : p.uiSurfaceBorder,
                        boxShadow: isEquipped ? `0 0 0 1px ${p.uiAccent}` : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-7 rounded-md border flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: p.skyTop,
                              borderColor: p.uiSurfaceBorder,
                            }}
                          >
                            {hat.id === 'none' ? (
                              <span className="text-xs font-mono" style={{ color: p.uiMuted }}>
                                —
                              </span>
                            ) : (
                              <svg width="26" height="22" viewBox="-5 -22 30 26" aria-hidden="true">
                                <HatGlyph hatId={hat.id} hatTint={savedTint} />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm font-semibold truncate">{hatText.name}</span>
                        </div>

                        {isEquipped ? (
                          <Check className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                        ) : !isUnlocked ? (
                          <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiMuted }} />
                        ) : null}
                      </div>

                      <p className="mt-2 text-xs leading-snug" style={{ color: p.uiMuted }}>
                        {hatText.description}
                      </p>

                      <div
                        className="mt-3 pt-2 border-t flex items-center justify-between text-xs font-mono tabular-nums"
                        style={{ borderColor: p.uiSurfaceBorder }}
                      >
                        {isEquipped ? (
                          <span className="font-sans font-semibold" style={{ color: p.uiAccent }}>
                            {t.shop.equipped}
                          </span>
                        ) : isUnlocked ? (
                          <span className="font-sans font-medium" style={{ color: p.uiText }}>
                            {t.shop.equip}
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 font-semibold"
                            style={{ color: canAfford ? p.uiText : p.uiMuted }}
                          >
                            <CoinIcon size={13} />
                            <span>
                              {t.shop.unlock} · {hat.cost}
                            </span>
                          </span>
                        )}
                        {savedTint && (
                          <span
                            className="w-3 h-3 rounded-sm border shrink-0"
                            style={{
                              backgroundColor: savedTint,
                              borderColor: p.uiSurfaceBorder,
                            }}
                            title={savedTint}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'trails' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {DINO_TRAILS.map((trail) => {
                const isUnlocked = unlockedTrails.includes(trail.id);
                const isEquipped = selectedTrail === trail.id;
                const canAfford = coins >= trail.cost;
                const trailText = t.trails[trail.id];

                return (
                  <button
                    key={trail.id}
                    type="button"
                    disabled={!isUnlocked && !canAfford}
                    onClick={() => onSelectOrUnlockTrail(trail.id)}
                    className="text-left rounded-xl p-3.5 border transition-all duration-150 flex flex-col justify-between min-h-[112px] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                    style={{
                      borderColor: isEquipped ? p.uiAccent : p.uiSurfaceBorder,
                      boxShadow: isEquipped ? `0 0 0 1px ${p.uiAccent}` : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className="w-3 h-3 rounded-sm"
                            style={{ backgroundColor: trail.colorPrimary }}
                          />
                          <span
                            className="w-2.5 h-2.5 rounded-sm"
                            style={{ backgroundColor: trail.colorSecondary }}
                          />
                        </div>
                        <span className="text-sm font-semibold truncate">{trailText.name}</span>
                      </div>

                      {isEquipped ? (
                        <Check className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                      ) : !isUnlocked ? (
                        <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: p.uiMuted }} />
                      ) : null}
                    </div>

                    <p className="mt-2 text-xs leading-snug" style={{ color: p.uiMuted }}>
                      {trailText.description}
                    </p>

                    <div
                      className="mt-3 pt-2 border-t flex items-center justify-between text-xs font-mono tabular-nums"
                      style={{ borderColor: p.uiSurfaceBorder }}
                    >
                      {isEquipped ? (
                        <span className="font-sans font-semibold" style={{ color: p.uiAccent }}>
                          {t.shop.equipped}
                        </span>
                      ) : isUnlocked ? (
                        <span className="font-sans font-medium" style={{ color: p.uiText }}>
                          {t.shop.equip}
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 font-semibold"
                          style={{ color: canAfford ? p.uiText : p.uiMuted }}
                        >
                          <CoinIcon size={13} />
                          <span>
                            {t.shop.unlock} · {trail.cost}
                          </span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'boosts' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Permanent Upgrade 1: Coin Magnet */}
              <div
                className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Magnet className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                      <h3 className="text-sm font-semibold">{t.shop.magnetName}</h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums" style={{ color: p.uiMuted }}>
                      {t.shop.level} {magnetLevel}/3
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                    {t.shop.magnetDesc}
                  </p>
                </div>

                <div
                  className="pt-2 border-t flex items-center justify-between"
                  style={{ borderColor: p.uiSurfaceBorder }}
                >
                  <span className="text-xs font-mono tabular-nums" style={{ color: p.uiMuted }}>
                    {t.shop.permanentUpgrade}
                  </span>
                  {nextMagnetCost !== null ? (
                    <button
                      type="button"
                      disabled={coins < nextMagnetCost}
                      onClick={onBuyMagnetUpgrade}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono tabular-nums transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: p.uiAccent,
                        color: p.uiAccentText,
                      }}
                    >
                      <CoinIcon size={13} />
                      <span>
                        {t.shop.upgrade} · {nextMagnetCost}
                      </span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold" style={{ color: p.uiAccent }}>
                      {t.shop.maxLevel}
                    </span>
                  )}
                </div>
              </div>

              {/* Permanent Upgrade 2: Coin Bonus Multiplier */}
              <div
                className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                      <h3 className="text-sm font-semibold">{t.shop.greedName}</h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums" style={{ color: p.uiMuted }}>
                      {t.shop.level} {coinGreedLevel}/3
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                    {t.shop.greedDesc(coinGreedLevel * 25)}
                  </p>
                </div>

                <div
                  className="pt-2 border-t flex items-center justify-between"
                  style={{ borderColor: p.uiSurfaceBorder }}
                >
                  <span className="text-xs font-mono tabular-nums" style={{ color: p.uiMuted }}>
                    {t.shop.permanentUpgrade}
                  </span>
                  {nextGreedCost !== null ? (
                    <button
                      type="button"
                      disabled={coins < nextGreedCost}
                      onClick={onBuyGreedUpgrade}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono tabular-nums transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: p.uiAccent,
                        color: p.uiAccentText,
                      }}
                    >
                      <CoinIcon size={13} />
                      <span>
                        {t.shop.upgrade} · {nextGreedCost}
                      </span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold" style={{ color: p.uiAccent }}>
                      {t.shop.maxLevel}
                    </span>
                  )}
                </div>
              </div>

              {/* Single-Run Boost 1: Shield Bubble */}
              <div
                className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 shrink-0" style={{ color: '#38BDF8' }} />
                      <h3 className="text-sm font-semibold">{t.shop.shieldName}</h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums" style={{ color: p.uiMuted }}>
                      {t.shop.stocked} {shieldCharges}/{MAX_BOOST_STACK}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                    {t.shop.shieldDesc}
                  </p>
                </div>

                <div
                  className="pt-2 border-t flex items-center justify-between"
                  style={{ borderColor: p.uiSurfaceBorder }}
                >
                  <span className="text-xs font-mono tabular-nums" style={{ color: p.uiMuted }}>
                    {t.shop.autoNextRun}
                  </span>
                  <button
                    type="button"
                    disabled={coins < SHIELD_COST || shieldCharges >= MAX_BOOST_STACK}
                    onClick={onBuyShield}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono tabular-nums transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: p.uiAccent,
                      color: p.uiAccentText,
                    }}
                  >
                    <CoinIcon size={13} />
                    <span>
                      {shieldCharges >= MAX_BOOST_STACK
                        ? t.shop.full
                        : `${t.shop.buy} · ${SHIELD_COST}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Single-Run Boost 2: Head Start */}
              <div
                className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                style={{ borderColor: p.uiSurfaceBorder }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Rocket className="w-4 h-4 shrink-0" style={{ color: p.uiAccent }} />
                      <h3 className="text-sm font-semibold">{t.shop.headStartName}</h3>
                    </div>
                    <span className="font-mono text-xs tabular-nums" style={{ color: p.uiMuted }}>
                      {t.shop.stocked} {headStartCharges}/{MAX_BOOST_STACK}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                    {t.shop.headStartDesc}
                  </p>
                </div>

                <div
                  className="pt-2 border-t flex items-center justify-between"
                  style={{ borderColor: p.uiSurfaceBorder }}
                >
                  <span className="text-xs font-mono tabular-nums" style={{ color: p.uiMuted }}>
                    {t.shop.autoNextRun}
                  </span>
                  <button
                    type="button"
                    disabled={coins < HEADSTART_COST || headStartCharges >= MAX_BOOST_STACK}
                    onClick={onBuyHeadStart}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold font-mono tabular-nums transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: p.uiAccent,
                      color: p.uiAccentText,
                    }}
                  >
                    <CoinIcon size={13} />
                    <span>
                      {headStartCharges >= MAX_BOOST_STACK
                        ? t.shop.full
                        : `${t.shop.buy} · ${HEADSTART_COST}`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
