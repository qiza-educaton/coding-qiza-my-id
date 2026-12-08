import { useState } from 'react';
import { ArrowRight, Clock, ExternalLink, KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';

interface PortalAuthModalProps {
  mode: 'onboarding' | 'sso_error' | 'sso_expired' | 'level_locked';
  errorMessage?: string;
  errorCode?: string;
  lockedLevel?: number;
  portalUrl?: string;
  onDemoLogin: (preset: 'sd_pro' | 'smp_pro' | 'sd_trial') => Promise<void>;
  onManualSsoValidate: (token: string, level: number) => Promise<void>;
  onCloseLockedModal?: () => void;
}

export function PortalAuthModal({
  mode,
  errorMessage,
  errorCode,
  lockedLevel,
  portalUrl = 'https://qiza.my.id',
  onDemoLogin,
  onManualSsoValidate,
  onCloseLockedModal,
}: PortalAuthModalProps) {
  const [tokenInput, setTokenInput] = useState('');
  const [levelInput, setLevelInput] = useState(1);
  const [busy, setBusy] = useState(false);

  const handleDemo = async (preset: 'sd_pro' | 'smp_pro' | 'sd_trial') => {
    setBusy(true);
    try {
      await onDemoLogin(preset);
    } finally {
      setBusy(false);
    }
  };

  const handleSsoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setBusy(true);
    try {
      await onManualSsoValidate(tokenInput.trim(), levelInput);
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'level_locked') {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="locked-modal-title"
      >
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
              <Lock className="w-6 h-6 text-amber-600" />
            </div>
            <span className="font-mono text-[11px] font-semibold text-amber-800">
              {errorCode || 'LOCKED_NEEDS_UPGRADE'}
            </span>
          </div>
          <div className="space-y-1.5">
            <h2 id="locked-modal-title" className="font-display text-lg font-bold text-slate-900">
              Level {lockedLevel} Terkunci — Perlu Upgrade PRO_AKTIF
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {errorMessage ||
                'Akun FREE_TRIAL hanya dapat mengakses Level 1–3. Tingkatkan ke paket PRO_AKTIF atau tambah kredit belajar di Portal Utama QIZA untuk membuka seluruh Level 1–10.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            {onCloseLockedModal && (
              <button
                type="button"
                onClick={onCloseLockedModal}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                Kembali ke Level Terbuka
              </button>
            )}
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700"
            >
              <span>Kembali ke Portal Utama</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const isExpiredOrError = mode === 'sso_expired' || mode === 'sso_error';

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full max-w-2xl overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-200 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/Logo-QIZA_70dd00ab.png"
              alt="Logo QIZA Education"
              referrerPolicy="no-referrer"
              className="w-11 h-11 object-contain"
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-blue-700">
              coding.qiza.my.id · Terhubung dengan portal.qiza.my.id
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
              QIZA Coding Blok Visual
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Belajar logika pemrograman bergaya Scratch untuk siswa SD &amp; SMP
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {isExpiredOrError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-red-900">
                <Clock className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-display font-bold text-sm text-red-900">
                    {mode === 'sso_expired'
                      ? 'Sesi / Tiket SSO Telah Kedaluwarsa'
                      : 'Validasi Tiket SSO Portal QIZA Gagal'}
                  </div>
                  <p className="leading-relaxed">
                    {errorMessage ||
                      'Tiket masuk Anda dari Portal QIZA sudah berakhir atau tidak berlaku. Silakan kembali ke Portal Utama QIZA untuk memulai sesi baru.'}
                  </p>
                  {errorCode && (
                    <div className="font-mono text-[11px] text-red-700">Kode: {errorCode}</div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700"
                >
                  <span>Kembali ke Portal Utama (qiza.my.id)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Quick Demo Student Profiles for Immediate Exploration */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Masuk Cepat Mode Latihan Siswa</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('sd_pro')}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-left transition-colors cursor-pointer disabled:opacity-50"
              >
                <div className="text-xs font-bold text-blue-700">SD · PRO_AKTIF</div>
                <div className="font-display text-sm font-bold text-slate-900 mt-1">Alya Putri</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">QZ-SD-2026-105</div>
                <div className="text-[11px] text-slate-600 mt-2 flex items-center gap-1 font-semibold">
                  <span>Buka Level 1–10</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('smp_pro')}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-left transition-colors cursor-pointer disabled:opacity-50"
              >
                <div className="text-xs font-bold text-blue-700">SMP · PRO_AKTIF</div>
                <div className="font-display text-sm font-bold text-slate-900 mt-1">Raka Pratama</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">QZ-SMP-2026-208</div>
                <div className="text-[11px] text-slate-600 mt-2 flex items-center gap-1 font-semibold">
                  <span>Buka Level 1–10</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('sd_trial')}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-left transition-colors cursor-pointer disabled:opacity-50"
              >
                <div className="text-xs font-bold text-amber-700">SD · FREE_TRIAL</div>
                <div className="font-display text-sm font-bold text-slate-900 mt-1">Bima Santoso</div>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">QZ-SD-2026-312</div>
                <div className="text-[11px] text-slate-600 mt-2 flex items-center gap-1 font-semibold">
                  <span>Akses Level 1–3</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            </div>
          </div>

          {/* Direct Portal SSO Validation Form */}
          <form onSubmit={handleSsoSubmit} className="pt-5 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
                <KeyRound className="w-4 h-4 text-[#F28C38]" />
                <span>Masuk dengan Token SSO Portal QIZA</span>
              </div>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Buka qiza.my.id</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs text-slate-500">
              Siswa yang datang dari Portal Utama otomatis tervalidasi lewat rute{' '}
              <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">/sso-callback?token=...&amp;level=1</code>.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Tempel ssoToken dari portal.qiza.my.id..."
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
              />
              <select
                value={levelInput}
                onChange={(e) => setLevelInput(Number(e.target.value))}
                aria-label="Pilih Level Tujuan"
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white font-semibold"
              >
                {Array.from({ length: 10 }, (_, idx) => idx + 1).map((n) => (
                  <option key={n} value={n}>
                    Level {n}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={busy || !tokenInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700 disabled:opacity-45 cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Validasi SSO</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
