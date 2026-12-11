import { useEffect, useState } from 'react';
import { Blocks, Lock, Plus, Sparkles } from 'lucide-react';
import { BLOCK_CATEGORIES, BLOCK_DEFINITIONS } from '../engine/blockRegistry';
import type { BlockCategory, BlockDefinition, BlockType, LevelDefinition } from '../types/blocks';
import { BlockTypeIcon, CategoryIcon, getShortCategoryLabel } from './blockVisuals';

interface BlockPaletteProps {
  level: LevelDefinition;
  activeContainerId: string | null;
  onAddBlock: (type: BlockType) => void;
}

function renderTemplatePreview(def: BlockDefinition): string {
  let out = def.template;
  for (const p of def.params) {
    const val = p.options
      ? p.options.find((o) => o.value === String(p.defaultValue))?.label ?? String(p.defaultValue)
      : String(p.defaultValue);
    out = out.replace(`{${p.key}}`, `[${val}]`);
  }
  return out;
}

export function BlockPalette({ level, activeContainerId, onAddBlock }: BlockPaletteProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlockCategory>('gerak');
  const [showAllBlocks, setShowAllBlocks] = useState(false);

  useEffect(() => {
    if (!level.allowedCategories.includes(selectedCategory) && level.allowedCategories.length > 0) {
      setSelectedCategory(level.allowedCategories[0]);
    }
  }, [level.id, level.allowedCategories, selectedCategory]);

  const blocksInCategory = BLOCK_DEFINITIONS.filter((b) => b.category === selectedCategory);
  const currentCatMeta = BLOCK_CATEGORIES.find((c) => c.id === selectedCategory) ?? BLOCK_CATEGORIES[0];

  const isBlockAllowedInLevel = (def: BlockDefinition): boolean => {
    if (def.phase === 'level_11_20') return false;
    if (showAllBlocks) return true;
    if (level.allowedBlocks && level.allowedBlocks.length > 0) {
      return level.allowedBlocks.includes(def.type);
    }
    return level.allowedCategories.includes(def.category);
  };

  return (
    <aside
      data-tour="palette"
      className="bg-white border-r border-slate-200 flex flex-col h-full min-h-0 select-none"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Blocks className="w-4 h-4 text-blue-600 shrink-0" />
          <h2 className="font-display text-sm font-bold text-slate-900 truncate">
            {activeContainerId ? 'Pilih Isi Wadah' : 'Pilih Blok'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowAllBlocks((v) => !v)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
        >
          {showAllBlocks ? 'Level Ini' : 'Semua'}
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Visual Category Rail */}
        <div className="w-[82px] bg-slate-50 border-r border-slate-200 p-2 flex flex-col gap-1.5 overflow-y-auto panel-scroll shrink-0">
          {BLOCK_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const isRecommended = level.allowedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative flex flex-col items-center justify-center text-center gap-1.5 px-1.5 py-2.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm ring-2 ring-blue-500/30'
                    : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                } ${!isRecommended && cat.id !== 'lanjutan_11_20' ? 'opacity-55' : ''}`}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm shrink-0"
                  style={{ backgroundColor: cat.dotColor }}
                >
                  <CategoryIcon category={cat.id} className="w-4 h-4" />
                </span>
                <span className="leading-tight whitespace-nowrap">{getShortCategoryLabel(cat.id)}</span>
              </button>
            );
          })}
        </div>

        {/* Visual Blocks Column */}
        <div
          data-tour="palette-blocks"
          className="flex-1 p-3 overflow-y-auto panel-scroll flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-800">{currentCatMeta.label}</h3>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: currentCatMeta.dotColor }}
              aria-hidden="true"
            />
          </div>

          {selectedCategory === 'lanjutan_11_20' && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="font-semibold text-slate-800">Terbuka di Level 11–20</span>
            </div>
          )}

          {blocksInCategory.map((def) => {
            const allowed = isBlockAllowedInLevel(def);
            const isFuture = def.phase === 'level_11_20';

            return (
              <div
                key={def.type}
                draggable={allowed && !isFuture}
                onDragStart={(e) => {
                  if (!allowed || isFuture) return;
                  e.dataTransfer.setData('application/x-qiza-new-block', def.type);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => {
                  if (allowed && !isFuture) {
                    onAddBlock(def.type);
                  }
                }}
                role={allowed && !isFuture ? 'button' : undefined}
                tabIndex={allowed && !isFuture ? 0 : -1}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && allowed && !isFuture) {
                    e.preventDefault();
                    onAddBlock(def.type);
                  }
                }}
                className={`group relative rounded-xl px-3 py-2.5 text-xs font-bold transition-transform ${
                  isFuture
                    ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                    : allowed
                      ? 'text-white shadow-sm cursor-grab active:cursor-grabbing hover:translate-x-0.5'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-65'
                }`}
                style={
                  !isFuture && allowed
                    ? {
                        backgroundColor: currentCatMeta.bgColor,
                        borderBottom: `3px solid ${currentCatMeta.borderColor}`,
                      }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-md bg-black/15 flex items-center justify-center shrink-0">
                      <BlockTypeIcon type={def.type} className="w-3.5 h-3.5" />
                    </span>
                    <span className="leading-snug">{renderTemplatePreview(def)}</span>
                  </div>
                  {isFuture || !allowed ? (
                    <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  ) : (
                    <Plus className="w-4 h-4 shrink-0 opacity-90 group-hover:scale-110 transition-transform" />
                  )}
                </div>
                {isFuture && def.minLevel && (
                  <div className="mt-1 text-[10px] text-slate-500 font-medium pl-8">
                    Level {def.minLevel}+
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
