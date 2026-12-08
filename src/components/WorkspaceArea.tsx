import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Flag,
  FolderPlus,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { countTotalBlocks, getBlockDefinition, getCategoryMeta } from '../engine/blockRegistry';
import type { BlockInstance, BlockParamValue, BlockType, LevelDefinition } from '../types/blocks';

interface WorkspaceAreaProps {
  level: LevelDefinition;
  blocks: BlockInstance[];
  isRunning: boolean;
  activeBlockId: string | null;
  activeContainerId: string | null;
  onSetActiveContainerId: (id: string | null) => void;
  onRun: () => void;
  onStop: () => void;
  onResetStage: () => void;
  onRestoreStarter: () => void;
  onClearBlocks: () => void;
  onUpdateParam: (blockId: string, key: string, value: BlockParamValue) => void;
  onDeleteBlock: (blockId: string) => void;
  onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
  onDropNewBlock: (type: BlockType, targetContainerId: string | null, index?: number) => void;
  onDropExistingBlock: (draggedId: string, targetContainerId: string | null, index?: number) => void;
}

export function WorkspaceArea({
  level,
  blocks,
  isRunning,
  activeBlockId,
  activeContainerId,
  onSetActiveContainerId,
  onRun,
  onStop,
  onResetStage,
  onRestoreStarter,
  onClearBlocks,
  onUpdateParam,
  onDeleteBlock,
  onMoveBlock,
  onDropNewBlock,
  onDropExistingBlock,
}: WorkspaceAreaProps) {
  const totalBlockCount = countTotalBlocks(blocks);

  const handleDropZone = (
    e: React.DragEvent,
    targetContainerId: string | null,
    index?: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const newType = e.dataTransfer.getData('application/x-qiza-new-block') as BlockType;
    const existingId = e.dataTransfer.getData('application/x-qiza-existing-block');
    if (newType) {
      onDropNewBlock(newType, targetContainerId, index);
    } else if (existingId) {
      onDropExistingBlock(existingId, targetContainerId, index);
    }
  };

  const renderBlockInlineContent = (block: BlockInstance) => {
    const def = getBlockDefinition(block.type);
    if (!def) return <span>{block.type}</span>;

    const parts = def.template.split(/(\{[a-zA-Z0-9_]+\})/g);
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
        {parts.map((part, idx) => {
          const match = part.match(/^\{([a-zA-Z0-9_]+)\}$/);
          if (!match) {
            return <span key={idx}>{part}</span>;
          }
          const paramKey = match[1];
          const paramDef = def.params.find((p) => p.key === paramKey);
          const value = block.params[paramKey] ?? paramDef?.defaultValue ?? '';
          if (!paramDef) return <span key={idx}>{String(value)}</span>;

          if (paramDef.type === 'select' && paramDef.options) {
            return (
              <select
                key={idx}
                aria-label={paramDef.label}
                value={String(value)}
                disabled={isRunning}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const nextVal =
                    paramDef.key === 'deg' || paramDef.key === 'dir'
                      ? Number(e.target.value)
                      : e.target.value;
                  onUpdateParam(block.id, paramKey, nextVal);
                }}
                className="bg-white text-slate-900 rounded-md px-2 py-0.5 text-xs font-semibold border border-black/15 focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
              >
                {paramDef.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            );
          }

          if (paramDef.type === 'number') {
            return (
              <input
                key={idx}
                type="number"
                aria-label={paramDef.label}
                min={paramDef.min}
                max={paramDef.max}
                step={paramDef.key === 'sec' ? 0.5 : 1}
                value={Number(value)}
                disabled={isRunning}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  onUpdateParam(block.id, paramKey, Number.isFinite(parsed) ? parsed : 0);
                }}
                className="w-14 bg-white text-slate-900 text-center font-mono tabular-nums rounded-md px-1.5 py-0.5 text-xs font-semibold border border-black/15 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            );
          }

          return (
            <input
              key={idx}
              type="text"
              aria-label={paramDef.label}
              value={String(value)}
              disabled={isRunning}
              maxLength={40}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onUpdateParam(block.id, paramKey, e.target.value)}
              className="w-28 bg-white text-slate-900 rounded-md px-2 py-0.5 text-xs font-semibold border border-black/15 focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          );
        })}
      </div>
    );
  };

  const renderContainerSlot = (
    containerKey: string,
    items: BlockInstance[],
    depth: number,
    slotLabel?: string
  ) => {
    const isFocused = activeContainerId === containerKey;
    return (
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => handleDropZone(e, containerKey)}
        className={`ml-4 pl-3 pr-2 py-2 mt-0.5 rounded-lg border-2 border-dashed transition-colors ${
          isFocused
            ? 'border-amber-500 bg-amber-50/85'
            : 'border-slate-300 bg-white/85'
        }`}
      >
        {slotLabel && (
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-amber-800">{slotLabel}</span>
            <button
              type="button"
              disabled={isRunning}
              onClick={(e) => {
                e.stopPropagation();
                onSetActiveContainerId(isFocused ? null : containerKey);
              }}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                isFocused
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isFocused ? 'Wadah Aktif' : '+ Isi Cabang'}
            </button>
          </div>
        )}

        {items.length > 0 ? (
          renderBlockList(items, containerKey, depth + 1)
        ) : (
          <button
            type="button"
            disabled={isRunning}
            onClick={(e) => {
              e.stopPropagation();
              onSetActiveContainerId(isFocused ? null : containerKey);
            }}
            className="w-full py-2 text-xs text-slate-500 hover:text-amber-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>
              {isFocused
                ? 'Sekarang klik blok di panel kiri untuk masuk ke sini'
                : 'Seret blok ke sini atau klik "+ Isi"'}
            </span>
          </button>
        )}
      </div>
    );
  };

  const renderBlockList = (list: BlockInstance[], parentContainerId: string | null, depth = 0) => {
    return (
      <div className="flex flex-col gap-1.5">
        {list.map((block, index) => {
          const def = getBlockDefinition(block.type);
          const catMeta = getCategoryMeta(def?.category ?? 'gerak');
          const isExecuting = activeBlockId === block.id;
          const isContainerFocused = activeContainerId === block.id;
          const elseKey = `${block.id}:else`;

          return (
            <div
              key={block.id}
              draggable={!isRunning}
              onDragStart={(e) => {
                e.stopPropagation();
                e.dataTransfer.setData('application/x-qiza-existing-block', block.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => handleDropZone(e, parentContainerId, index)}
              className={`relative rounded-lg transition-transform ${
                isExecuting ? 'ring-4 ring-amber-300 shadow-lg scale-[1.01] z-10' : ''
              }`}
            >
              {/* Main Block Header */}
              <div
                className="rounded-lg px-3 py-2 flex items-center justify-between gap-2 shadow-sm cursor-grab active:cursor-grabbing"
                style={{
                  backgroundColor: catMeta.bgColor,
                  borderBottom: `3px solid ${catMeta.borderColor}`,
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-[11px] font-mono tabular-nums text-white/75 w-4 shrink-0">
                    {index + 1}.
                  </span>
                  {renderBlockInlineContent(block)}
                </div>

                {/* Block Quick Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  {def?.isContainer && (
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetActiveContainerId(isContainerFocused ? null : block.id);
                      }}
                      title={
                        isContainerFocused
                          ? 'Selesai memilih wadah ini'
                          : 'Pilih wadah ini untuk menambah blok dari palet'
                      }
                      className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                        isContainerFocused
                          ? 'bg-white text-amber-700'
                          : 'bg-black/15 text-white hover:bg-black/25'
                      }`}
                    >
                      {isContainerFocused ? 'Wadah Aktif' : '+ Isi'}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isRunning || index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(block.id, 'up');
                    }}
                    title="Geser ke atas"
                    aria-label="Geser blok ke atas"
                    className="p-1 rounded bg-black/15 text-white hover:bg-black/25 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isRunning || index === list.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveBlock(block.id, 'down');
                    }}
                    title="Geser ke bawah"
                    aria-label="Geser blok ke bawah"
                    className="p-1 rounded bg-black/15 text-white hover:bg-black/25 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteBlock(block.id);
                    }}
                    title="Hapus blok"
                    aria-label="Hapus blok"
                    className="p-1 rounded bg-black/15 text-white hover:bg-red-600 disabled:opacity-35 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* C-Block Primary Branch */}
              {def?.isContainer && renderContainerSlot(block.id, block.children ?? [], depth)}

              {/* C-Block Else / Sebaliknya Branch */}
              {def?.hasElseBranch && (
                <div className="mt-1">
                  <div
                    className="ml-4 px-3 py-1 rounded-t-md text-xs font-bold text-white inline-block"
                    style={{ backgroundColor: catMeta.borderColor }}
                  >
                    Sebaliknya
                  </div>
                  {renderContainerSlot(elseKey, block.elseChildren ?? [], depth, 'Jika kondisi TIDAK terpenuhi:')}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section className="flex flex-col h-full min-h-0 bg-slate-50">
      {/* Workspace Action Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          {!isRunning ? (
            <button
              type="button"
              onClick={onRun}
              disabled={blocks.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#16A34A] hover:bg-green-700 disabled:opacity-45 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Jalankan</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Berhenti</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetStage}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-mono tabular-nums">
            <strong className="text-slate-900">{totalBlockCount}</strong> blok
            <span className="text-slate-400"> · target ≤ {level.goals.maxBlocksForThreeStars}</span>
          </span>

          <button
            type="button"
            disabled={isRunning}
            onClick={onRestoreStarter}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            title="Kembalikan susunan blok awal level"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Contoh Awal</span>
          </button>

          <button
            type="button"
            disabled={isRunning || blocks.length === 0}
            onClick={onClearBlocks}
            className="text-xs font-semibold text-slate-500 hover:text-red-600 disabled:opacity-40 cursor-pointer whitespace-nowrap"
          >
            Hapus Semua
          </button>
        </div>
      </div>

      {/* Workspace Canvas */}
      <div
        className="flex-1 overflow-y-auto panel-scroll workspace-dots p-5"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDropZone(e, null)}
        onClick={() => {
          if (activeContainerId) onSetActiveContainerId(null);
        }}
      >
        <div className="max-w-xl mx-auto">
          {/* Scratch Hat Block: When Green Flag Clicked */}
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-t-2xl rounded-b-md bg-[#FFBF00] text-slate-900 font-display font-bold text-sm shadow-sm border-b-2 border-[#CC9900] mb-1.5 select-none">
            <Flag className="w-4 h-4 text-green-700 fill-green-600" />
            <span>Ketika Bendera Hijau diklik</span>
          </div>

          {blocks.length === 0 ? (
            <div className="mt-2 rounded-xl border-2 border-dashed border-slate-300 bg-white/80 p-8 text-center">
              <p className="font-display text-sm font-bold text-slate-700">
                Area Blok Masih Kosong
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                Klik atau seret blok warna dari <strong>Palet Blok</strong> di sebelah kiri untuk menyusun programmu.
              </p>
            </div>
          ) : (
            renderBlockList(blocks, null)
          )}

          {/* Bottom Drop Target */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDropZone(e, null)}
            className="mt-3 py-3 rounded-lg border border-dashed border-slate-300/80 text-center text-[11px] text-slate-400"
          >
            Seret blok ke sini untuk menambahkan di akhir urutan
          </div>
        </div>
      </div>
    </section>
  );
}
