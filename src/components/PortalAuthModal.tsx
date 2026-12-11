import { useEffect, useState } from 'react';
import { Clock, ExternalLink, Lock, ShieldAlert } from 'lucide-react';

interface PortalAuthModalProps {
  mode: 'onboarding' | 'sso_error' | 'sso_expired' | 'level_locked';
  errorMessage?: string;
  errorCode?: string;
  lockedLevel?: number;
  portalUrl?: string;
  onCloseLockedModal?: () => void;
}

export function PortalAuthModal({
  mode,
  errorMessage,
  errorCode,
  lockedLevel,
  portalUrl = 'https://qiza.my.id',
  onCloseLockedModal,
}: PortalAuthModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [redirectPaused, setRedirectPaused] = useState(false);

  const isTopWindow = typeof window !== 'undefined' && window.self === window.top;
  const shouldAutoRedirect = mode === 'onboarding' && isTopWindow && !redirectPaused;

  useEffect(() => {
    if (!shouldAutoRedirect) return;
    if (secondsLeft <= 0) {
      window.location.replace(portalUrl);
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [portalUrl, secondsLeft, shouldAutoRedirect]);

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
              Level {lockedLevel} Terkunci
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {errorMessage ||
                'Level ini memerlukan paket PRO_AKTIF di Portal Utama QIZA untuk membuka seluruh Level 1–10.'}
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
              <span>Buka Portal QIZA</span>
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm w-full max-w-md overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/Logo-QIZA_70dd00ab.png"
              alt="Logo QIZA Education"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-blue-700">coding.qiza.my.id</div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              QIZA Coding Blok
            </h1>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {isExpiredOrError ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-red-900">
                {mode === 'sso_expired' ? (
                  <Clock className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="font-display font-bold text-sm text-red-900">
                    {mode === 'sso_expired'
                      ? 'Sesi Login Sudah Berakhir'
                      : 'Gagal Terhubung ke Portal QIZA'}
                  </div>
                  <p className="leading-relaxed">
                    {errorMessage ||
                      'Silakan buka kembali aplikasi Coding Blok melalui Portal Utama QIZA.'}
                  </p>
                  {errorCode && (
                    <div className="font-mono text-[11px] text-red-700">Kode: {errorCode}</div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-2 py-2">
              <p className="font-display text-base font-bold text-slate-900">
                Masuk Lewat Portal QIZA
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {shouldAutoRedirect
                  ? `Mengalihkan otomatis ke qiza.my.id dalam ${secondsLeft} detik...`
                  : 'Aplikasi ini dibuka melalui akun siswa di Portal Utama QIZA.'}
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            <a
              href={portalUrl}
              target={isTopWindow ? '_self' : '_blank'}
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-[#1E73BE] hover:bg-blue-700 transition-colors shadow-sm"
            >
              <span>{isExpiredOrError ? 'Kembali ke Portal QIZA' : 'Buka Portal QIZA Sekarang'}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            {shouldAutoRedirect && (
              <button
                type="button"
                onClick={() => setRedirectPaused(true)}
                className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Tetap di halaman ini
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
