import { useState } from 'react';
import { CheckCircle2, Coins, FolderOpen, Gamepad2, Lock, Plus, Sparkles, X } from 'lucide-react';
import { getAllTemplates } from '../data/gameTemplates';
import type { GameTemplateDefinition, SavedGameSummary } from '../types/gameStudio';
import { GameSpriteIcon } from './GameSpriteIcon';

interface GameTemplateModalProps {
  open: boolean;
  unlockedTemplates: string[];
  savedGames: SavedGameSummary[];
  onClose: () => void;
  onSelectTemplate: (tpl: GameTemplateDefinition) => void;
  onLoadSavedGame: (saved: SavedGameSummary) => void;
}

export function GameTemplateModal({
  open,
  unlockedTemplates,
  savedGames,
  onClose,
  onSelectTemplate,
  onLoadSavedGame,
}: GameTemplateModalProps) {
  const [activeTab, setActiveTab] = useState<'templates' | 'saved'>('templates');

  if (!open) return null;

  const allTemplates = getAllTemplates();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-tpl-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 id="game-tpl-modal-title" className="font-display text-lg font-bold text-slate-900">
                Pilih Template atau Game Saya
              </h2>
              <p className="text-xs text-slate-500">
                3 Template gratis untuk QIZA PRO + 2 Template Spesial (10 Kredit)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-200 flex items-center gap-4 shrink-0 bg-slate-50/70">
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'templates'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Template Game ({allTemplates.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`pb-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Game Tersimpan ({savedGames.length})</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto panel-scroll flex-1">
          {activeTab === 'templates' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {allTemplates.map((tpl) => {
                const isPremium = tpl.tier === 'premium_credit';
                const isUnlocked = !isPremium || unlockedTemplates.includes(tpl.id);
                const leadSprite = tpl.project.sprites[0]?.kind ?? 'robot';

                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tpl)}
                    className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                      isUnlocked
                        ? 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-md'
                        : 'bg-amber-50/50 border-amber-200 hover:border-amber-400 hover:shadow-md'
                    }`}
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border border-black/10"
                      style={{ backgroundColor: `${tpl.accentColor}15` }}
                    >
                      {tpl.id === 'blank_canvas' ? (
                        <Plus className="w-6 h-6 text-sky-600" />
                      ) : (
                        <GameSpriteIcon kind={leadSprite} className="w-9 h-9" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-slate-900 truncate">
                          {tpl.title}
                        </span>
                        {isPremium ? (
                          isUnlocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Terbuka
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 shrink-0">
                              <Lock className="w-3 h-3" />
                              {tpl.creditCost} Kredit
                            </span>
                          )
                        ) : (
                          <span className="text-[11px] font-bold text-blue-700 shrink-0">
                            QIZA PRO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tpl.subtitle}</p>
                      <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold text-slate-400">
                        <span>{tpl.project.sprites.length} Karakter</span>
                        <span>·</span>
                        <span>{isUnlocked ? 'Klik untuk Pakai' : `Buka pakai ${tpl.creditCost} Kredit`}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : savedGames.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-display text-sm font-bold text-slate-700">
                Belum Ada Game Tersimpan
              </p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Ubah atau buat game di Studio Game lalu klik tombol <strong>Simpan (10 Kredit)</strong> untuk menyimpannya di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {savedGames.map((sg) => (
                <button
                  key={sg.id}
                  type="button"
                  onClick={() => onLoadSavedGame(sg)}
                  className="text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex items-start gap-3.5 cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                    <GameSpriteIcon
                      kind={sg.project.sprites[0]?.kind ?? 'robot'}
                      className="w-8 h-8"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 truncate">
                      {sg.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {sg.spriteCount} Karakter · Disimpan{' '}
                      {new Date(sg.updatedAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">
                      <Coins className="w-3 h-3 text-amber-500" />
                      <span>Klik untuk Buka / Mainkan</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
