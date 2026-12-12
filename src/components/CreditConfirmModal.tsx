import { useEffect, useState } from 'react';
import { Coins, ExternalLink, Lock, Save, Sparkles, X } from 'lucide-react';

interface CreditConfirmModalProps {
  open: boolean;
  actionType: 'save_game' | 'unlock_template';
  itemTitle: string;
  currentCredits: number;
  creditCost: number;
  portalUrl?: string;
  isSubmitting?: boolean;
  errorMessage?: string;
  allowTitleEdit?: boolean;
  onClose: () => void;
  onConfirm: (finalTitle: string) => void;
}

export function CreditConfirmModal({
  open,
  actionType,
  itemTitle,
  currentCredits,
  creditCost,
  portalUrl = 'https://qiza.my.id',
  isSubmitting = false,
  errorMessage,
  allowTitleEdit = false,
  onClose,
  onConfirm,
}: CreditConfirmModalProps) {
  const [title, setTitle] = useState(itemTitle);

  useEffect(() => {
    if (open) {
      setTitle(itemTitle);
    }
  }, [open, itemTitle]);

  if (!open) return null;

  const hasEnoughCredits = currentCredits >= creditCost;
  const remainingCredits = Math.max(0, currentCredits - creditCost);
  const isFramed = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credit-confirm-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              {actionType === 'save_game' ? (
                <Save className="w-4 h-4 text-amber-600" />
              ) : (
                <Sparkles className="w-4 h-4 text-amber-600" />
              )}
            </div>
            <div>
              <h2 id="credit-confirm-title" className="font-display text-base font-bold text-slate-900">
                {actionType === 'save_game' ? 'Konfirmasi Simpan Game' : 'Buka Template Spesial'}
              </h2>
              <p className="text-xs text-slate-500">
                Membutuhkan <strong className="text-amber-700">{creditCost} Kredit</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {allowTitleEdit ? (
            <div className="space-y-1.5">
              <label htmlFor="game-save-title" className="block text-xs font-bold text-slate-700">
                Judul Game Kamu
              </label>
              <input
                id="game-save-title"
                type="text"
                value={title}
                maxLength={50}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Petualangan Robot"
                className="w-full px-3 py-2 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Template Dipilih</div>
              <div className="font-display text-sm font-bold text-slate-900 mt-0.5">{itemTitle}</div>
            </div>
          )}

          {/* Ringkasan Saldo Kredit */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-700">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                Saldo Kredit Saat Ini
              </span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{currentCredits} Kredit</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-medium">
                {actionType === 'save_game' ? 'Biaya Simpan Game' : 'Biaya Buka Template'}
              </span>
              <span className="font-mono font-bold text-amber-700 tabular-nums">-{creditCost} Kredit</span>
            </div>
            <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between">
              <span className="font-bold text-slate-900">Sisa Kredit Setelahnya</span>
              <span className="font-mono font-bold text-emerald-700 tabular-nums">{remainingCredits} Kredit</span>
            </div>
          </div>

          {!hasEnoughCredits && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
              <Lock className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">Kredit Tidak Cukup</div>
                <p className="leading-relaxed">
                  Saldo kamu {currentCredits} kredit, sedangkan aksi ini membutuhkan {creditCost} kredit. Silakan isi kredit di Portal QIZA.
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
              {errorMessage}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Batal
            </button>

            {hasEnoughCredits ? (
              <button
                type="button"
                disabled={isSubmitting || (allowTitleEdit && !title.trim())}
                onClick={() => onConfirm(title.trim() || itemTitle)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? 'Memproses...'
                    : actionType === 'save_game'
                      ? `Simpan (-${creditCost} Kredit)`
                      : `Buka Template (-${creditCost} Kredit)`}
                </span>
              </button>
            ) : (
              <a
                href={portalUrl}
                target={isFramed ? '_blank' : undefined}
                rel={isFramed ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700"
              >
                <span>Isi Kredit di Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
