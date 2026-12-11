import { BookOpen, Compass, ExternalLink, HelpCircle, Layers, LogOut } from 'lucide-react';
import type { StudentProfile } from '../types/blocks';

interface HeaderBarProps {
  student: StudentProfile | null;
  isDemo: boolean;
  currentLevelId: number;
  currentMissionNumber: number;
  completedCount: number;
  onOpenCatalog: () => void;
  onOpenScratchBridge: () => void;
  onOpenTutorial: () => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
}

export function HeaderBar({
  student,
  isDemo,
  currentLevelId,
  currentMissionNumber,
  completedCount,
  onOpenCatalog,
  onOpenScratchBridge,
  onOpenTutorial,
  onOpenAuthModal,
  onLogout,
}: HeaderBarProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-4 lg:px-6 h-16 flex items-center justify-between gap-6 shrink-0">
      {/* Zone 1: Brand Wordmark + QIZA Logo */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
          <img
            src="/assets/aistudio/Logo-QIZA_70dd00ab.png"
            alt="Logo QIZA Education"
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain"
          />
        </div>
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          QIZA Coding Blok
        </span>
      </div>

      {/* Zone 2: Clean Navigation Links & Student Identity Metadata */}
      <nav className="hidden md:flex items-center gap-5 min-w-0">
        <button
          type="button"
          onClick={onOpenCatalog}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Layers className="w-4 h-4 text-blue-600" />
          <span>
            Level {currentLevelId}/10 · Misi {currentMissionNumber}/3 ({completedCount} selesai)
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenTutorial}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          <span>Tutorial</span>
        </button>

        <button
          type="button"
          onClick={onOpenScratchBridge}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4 text-orange-500" />
          <span>Lanjutkan ke Scratch</span>
        </button>

        {student && (
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 border-l border-slate-200 pl-6 truncate">
            <span className="font-semibold text-slate-800 truncate max-w-[140px]">{student.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{student.user_id}</span>
            <span aria-hidden="true">·</span>
            <span>{student.jenjang} Kelas {student.kelas}</span>
            <span aria-hidden="true">·</span>
            <span className={student.plan === 'PRO_AKTIF' ? 'text-blue-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {student.plan}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{student.credits} Kredit</span>
            {isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">Mode Latihan</span>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Zone 3: Primary Action */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCatalog}
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Lvl {currentLevelId}</span>
        </button>

        {student ? (
          <>
            <a
              href="https://qiza.my.id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E73BE] rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Portal QIZA</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar atau ganti akun siswa"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Ganti akun siswa"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#F28C38] rounded-lg hover:bg-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Masuk Portal QIZA
          </button>
        )}
      </div>
    </header>
  );
}
