import { CheckCircle2, Lock, Sparkles, Star, X } from 'lucide-react';
import { FUTURE_ROADMAP_11_20, LEVELS } from '../data/levels';
import type { StudentProfile } from '../types/blocks';

interface LevelCatalogModalProps {
  open: boolean;
  onClose: () => void;
  currentLevelId: number;
  completedLevels: number[];
  completedMissionsByLevel?: Record<number, number[]>;
  starsByLevel: Record<number, number>;
  fase1BadgeEarned?: boolean;
  student: StudentProfile | null;
  onSelectLevel: (levelId: number) => void;
}

export function LevelCatalogModal({
  open,
  onClose,
  currentLevelId,
  completedLevels,
  completedMissionsByLevel = {},
  starsByLevel,
  fase1BadgeEarned,
  student,
  onSelectLevel,
}: LevelCatalogModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="catalog-title" className="font-display text-xl font-bold text-slate-900">
              Peta Belajar Level 1–10 (3 Misi per Level)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Selesaikan 3 misi bertahap di setiap level · {completedLevels.length} dari 10 level tuntas
              {fase1BadgeEarned ? ' · Lencana Kelulusan Fase 1 Diraih' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup katalog level"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto panel-scroll space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3.5">
            {LEVELS.map((lvl) => {
              const isCompleted = completedLevels.includes(lvl.id);
              const doneMissionsCount = (completedMissionsByLevel[lvl.id] ?? []).length;
              const isCurrent = lvl.id === currentLevelId;
              const stars = starsByLevel[lvl.id] ?? 0;
              const isTrialLocked = student?.plan === 'FREE_TRIAL' && lvl.id > 3;

              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    onSelectLevel(lvl.id);
                    onClose();
                  }}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                    isCurrent
                      ? 'bg-blue-50/70 border-blue-400 ring-1 ring-blue-300'
                      : isCompleted
                        ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-800">
                        Level {lvl.id} · {lvl.difficulty}
                      </span>
                      {isTrialLocked ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <Lock className="w-3.5 h-3.5" />
                          <span>PRO_AKTIF</span>
                        </span>
                      ) : isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>3/3 Misi Selesai</span>
                        </span>
                      ) : lvl.isMilestone ? (
                        <span className="inline-flex items-center gap-1 text-orange-600 font-semibold">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{doneMissionsCount}/3 Misi · Milestone</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 font-medium">{doneMissionsCount}/3 Misi</span>
                      )}
                    </div>

                    <div className="font-display text-base font-bold text-slate-900">
                      {lvl.title}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{lvl.subtitle} — {lvl.concept}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500 font-medium">
                      {isCurrent ? 'Sedang dibuka' : isTrialLocked ? 'Cek akses Portal QIZA' : 'Buka Level'}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Roadmap Level 11-20 */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Kurikulum Lanjutan: Level 11–20 (Segera Hadir)
              </h3>
              <p className="text-xs text-slate-500">
                Arsitektur mesin blok sudah mendukung fitur lanjutan berikut untuk tahap berikutnya.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {FUTURE_ROADMAP_11_20.map((item) => (
                <div
                  key={item.range}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                >
                  <div className="text-xs font-bold text-slate-700">{item.range}</div>
                  <div className="font-display text-sm font-bold text-slate-900">{item.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  <div className="pt-1 text-[11px] font-mono text-slate-500">
                    {item.blocks.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
