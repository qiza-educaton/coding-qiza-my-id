import { useEffect, useState } from 'react';
import { Lock, Plus, Sparkles } from 'lucide-react';
import {
  BLOCK_CATEGORIES,
  BLOCK_DEFINITIONS,
} from '../engine/blockRegistry';
import type { BlockCategory, BlockDefinition, BlockType, LevelDefinition } from '../types/blocks';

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
    <aside className="bg-white border-r border-slate-200 flex flex-col h-full min-h-0 select-none">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900">Palet Blok</h2>
          <p className="text-xs text-slate-500">
            {activeContainerId ? 'Klik blok untuk dimasukkan ke wadah' : 'Klik atau seret blok ke tengah'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAllBlocks((v) => !v)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
        >
          {showAllBlocks ? 'Filter Level' : 'Semua Blok'}
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Category Rail (Left side of Left Panel, authentic Scratch style) */}
        <div className="w-[104px] bg-slate-50 border-r border-slate-200 p-2 flex flex-col gap-1.5 overflow-y-auto panel-scroll shrink-0">
          {BLOCK_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const isRecommended = level.allowedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex flex-col items-center justify-center text-center gap-1.5 px-2 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                  style={{ backgroundColor: cat.dotColor }}
                  aria-hidden="true"
                />
                <span className="leading-tight">{cat.label}</span>
                {cat.id !== 'lanjutan_11_20' && isRecommended && (
                  <span className="text-[10px] text-blue-600 font-medium">Dipakai</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Blocks List */}
        <div className="flex-1 p-3 overflow-y-auto panel-scroll flex flex-col gap-2.5">
          <div className="pb-1">
            <h3 className="text-xs font-bold text-slate-800">{currentCatMeta.label}</h3>
            <p className="text-[11px] text-slate-500 leading-snug">{currentCatMeta.description}</p>
          </div>

          {selectedCategory === 'lanjutan_11_20' && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Sparkles className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Siap untuk Level 11–20</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                Blok komunikasi antar sprite, kloning objek, dan daftar (list) sudah terdaftar di mesin Block Runner dan akan terbuka pada kurikulum lanjutan.
              </p>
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
                className={`group relative rounded-lg px-3 py-2.5 text-xs font-semibold transition-transform ${
                  isFuture
                    ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                    : allowed
                      ? 'text-white shadow-sm cursor-grab active:cursor-grabbing hover:translate-x-0.5'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed opacity-70'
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
                  <span className="leading-snug">{renderTemplatePreview(def)}</span>
                  {isFuture || !allowed ? (
                    <Lock className="w-3.5 h-3.5 shrink-0 opacity-70" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 shrink-0 opacity-85 group-hover:scale-110 transition-transform" />
                  )}
                </div>
                {def.isContainer && !isFuture && (
                  <div className="mt-1 text-[10px] opacity-90 font-normal">
                    {def.hasElseBranch
                      ? 'Blok percabangan (Maka & Sebaliknya)'
                      : 'Blok wadah (bisa diisi blok di dalamnya)'}
                  </div>
                )}
                {isFuture && def.minLevel && (
                  <div className="mt-1 text-[10px] text-slate-500 font-normal">
                    Terbuka mulai Level {def.minLevel} · Scratch: {def.scratchEquivalent}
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
