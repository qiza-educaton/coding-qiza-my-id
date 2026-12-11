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
    <header className="bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between gap-6 shrink-0">
      {/* Zone 1: Brand */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
          <img
            src="/assets/aistudio/Logo-QIZA_70dd00ab.png"
            alt="Logo QIZA Education"
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain"
          />
        </div>
        <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          QIZA Coding
        </span>
      </div>

      {/* Zone 2: Concise Visual Navigation */}
      <nav className="hidden md:flex items-center gap-5 min-w-0">
        <button
          type="button"
          data-tour="btn-catalog"
          onClick={onOpenCatalog}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Layers className="w-4 h-4 text-blue-600" />
          <span>
            Level {currentLevelId}/10 · Misi {currentMissionNumber}/3
          </span>
          <span className="text-xs font-medium text-slate-400">({completedCount} selesai)</span>
        </button>

        <button
          type="button"
          onClick={onOpenTutorial}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          <span>Panduan</span>
        </button>

        <button
          type="button"
          onClick={onOpenScratchBridge}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4 text-orange-500" />
          <span>Scratch</span>
        </button>

        {student && (
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 border-l border-slate-200 pl-5 truncate">
            <span className="font-semibold text-slate-800 truncate max-w-[140px]">{student.name}</span>
            <span aria-hidden="true">·</span>
            <span className={student.plan === 'PRO_AKTIF' ? 'text-blue-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {student.plan}
            </span>
            {isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Latihan</span>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Zone 3: Primary Action */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCatalog}
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#1E73BE] rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="px-4 py-2 text-xs font-bold text-white bg-[#F28C38] rounded-lg hover:bg-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Masuk
          </button>
        )}
      </div>
    </header>
  );
}
