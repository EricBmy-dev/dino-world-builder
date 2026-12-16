import {
  AlertTriangle,
  Check,
  FlipVertical,
  Gauge,
  RotateCcw,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { computeModifierBonusPct, RUN_MODIFIERS } from '../game/modifiers';
import { Language, RunModifierId, WorldConfig } from '../game/types';

interface ModifiersModalProps {
  language: Language;
  world: WorldConfig;
  selectedModifiers: RunModifierId[];
  onToggleModifier: (id: RunModifierId) => void;
  onClearModifiers: () => void;
  onClose: () => void;
}

function ModifierIcon({ id, color }: { id: RunModifierId; color: string }) {
  switch (id) {
    case 'turbo-15':
      return <Gauge className="w-4 h-4 shrink-0" style={{ color }} />;
    case 'inverted-gravity':
      return <FlipVertical className="w-4 h-4 shrink-0" style={{ color }} />;
    case 'chaos-waves':
      return <Sparkles className="w-4 h-4 shrink-0" style={{ color }} />;
    case 'hardcore-zero-error':
      return <Skull className="w-4 h-4 shrink-0" style={{ color }} />;
  }
}

export function ModifiersModal({
  language,
  world,
  selectedModifiers,
  onToggleModifier,
  onClearModifiers,
  onClose,
}: ModifiersModalProps) {
  const p = world.palette;
  const t = getTranslations(language);
  const bonusPct = computeModifierBonusPct(selectedModifiers);
  const hasHardcore = selectedModifiers.includes('hardcore-zero-error');

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-black/45">
      <div
        className="w-full max-w-lg max-h-[92dvh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: p.uiSurface,
          borderColor: p.uiSurfaceBorder,
          color: p.uiText,
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modifiers-title"
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 border-b shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <div className="min-w-0">
            <h2 id="modifiers-title" className="font-display text-base sm:text-lg tracking-tight">
              {t.modifiersModal.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
              {t.modifiersModal.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modifiersModal.closeAria}
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border transition-transform duration-150 active:scale-95 cursor-pointer shrink-0"
            style={{
              borderColor: p.uiSurfaceBorder,
              color: p.uiText,
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Bonus Readout */}
        <div
          className="px-4 py-2.5 sm:px-5 border-b flex items-center justify-between gap-2 text-xs font-mono tabular-nums shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <span
            className="font-sans font-semibold"
            style={{ color: bonusPct > 0 ? p.uiAccent : p.uiMuted }}
          >
            {t.modifiersModal.activeBonus(bonusPct)}
          </span>
          {selectedModifiers.length > 0 && (
            <span className="font-bold" style={{ color: '#F59E0B' }}>
              ×{(1 + bonusPct / 100).toFixed(2).replace(/\.00$/, '')}
            </span>
          )}
        </div>

        {/* Modifier Cards List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {RUN_MODIFIERS.map((mod) => {
            const active = selectedModifiers.includes(mod.id);
            const itemText = t.modifiersModal.items[mod.id];

            return (
              <button
                key={mod.id}
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => onToggleModifier(mod.id)}
                className="w-full text-left rounded-xl border p-3.5 sm:p-4 flex items-start justify-between gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer"
                style={{
                  borderColor: active ? mod.accentColor : p.uiSurfaceBorder,
                  boxShadow: active ? `inset 0 0 0 1px ${mod.accentColor}` : 'none',
                }}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className="w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-0.5"
                    style={{ borderColor: active ? mod.accentColor : p.uiSurfaceBorder }}
                  >
                    <ModifierIcon id={mod.id} color={active ? mod.accentColor : p.uiMuted} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold">{itemText.name}</span>
                      <span
                        className="text-xs font-mono font-bold tabular-nums"
                        style={{ color: mod.accentColor }}
                      >
                        {itemText.bonus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed" style={{ color: p.uiMuted }}>
                      {itemText.description}
                    </p>
                  </div>
                </div>

                <div
                  className="w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-1"
                  style={{
                    backgroundColor: active ? mod.accentColor : 'transparent',
                    borderColor: active ? mod.accentColor : p.uiSurfaceBorder,
                    color: '#FFFFFF',
                  }}
                >
                  {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
              </button>
            );
          })}

          {hasHardcore && (
            <div
              className="rounded-lg border px-3.5 py-2.5 flex items-start gap-2.5 text-xs leading-relaxed"
              style={{
                borderColor: '#EF4444',
                color: p.uiText,
              }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#EF4444' }} />
              <span>{t.modifiersModal.hardcoreNotice}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className="px-4 py-3 sm:px-5 sm:py-3.5 border-t flex items-center justify-between gap-2.5 shrink-0"
          style={{ borderColor: p.uiSurfaceBorder }}
        >
          <button
            type="button"
            disabled={selectedModifiers.length === 0}
            onClick={onClearModifiers}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-transform duration-150 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-default whitespace-nowrap"
            style={{
              borderColor: p.uiSurfaceBorder,
              color: p.uiMuted,
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.modifiersModal.clearAll}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: p.uiAccent,
              color: p.uiAccentText,
            }}
          >
            <Check className="w-4 h-4" />
            <span>{t.modifiersModal.apply}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
