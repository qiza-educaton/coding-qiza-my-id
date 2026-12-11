import { useState } from 'react';
import {
  ArrowRight,
  Blocks,
  CheckCircle2,
  ChevronLeft,
  Flag,
  HelpCircle,
  Layers,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';

interface TutorialModalProps {
  open: boolean;
  onClose: (markSeen?: boolean) => void;
}

const TUTORIAL_STEPS = [
  {
    step: 1,
    title: 'Pilih Blok dari Palet Kiri',
    badge: 'Panel Kiri · Palet Blok',
    icon: Blocks,
    accent: 'bg-blue-50 text-blue-700 border-blue-200',
    description:
      'Di sebelah kiri ada blok berwarna sesuai fungsinya (Gerak, Tampilan/Suara, Kontrol, dan Variabel). Klik sekali atau seret blok ke area tengah untuk memasukkannya ke programmu.',
    exampleTitle: 'Contoh di Level 1 Misi 1:',
    exampleBody: 'Kamu cukup memakai blok biru [Maju N langkah] agar Robot QIZA berjalan ke kanan.',
  },
  {
    step: 2,
    title: 'Susun & Ubah Angka di Panel Tengah',
    badge: 'Panel Tengah · Area Blok',
    icon: SlidersHorizontal,
    accent: 'bg-amber-50 text-amber-800 border-amber-200',
    description:
      'Semua blok disusun dari atas ke bawah di bawah topi kuning "Ketika Bendera Hijau diklik". Kamu bisa langsung mengklik kotak angka putih di dalam blok untuk mengubah jumlah langkahnya.',
    exampleTitle: 'Cara mengatur urutan:',
    exampleBody: 'Gunakan tombol panah atas/bawah untuk menggeser urutan blok, atau tombol tempat sampah untuk menghapus blok.',
  },
  {
    step: 3,
    title: 'Tekan "Jalankan" & Lihat Stage Kanan',
    badge: 'Panel Kanan · Panggung Visual',
    icon: Play,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description:
      'Setelah susunan blokmu siap, tekan tombol hijau "Jalankan". Robot QIZA di panggung kanan akan bergerak langkah demi langkah menuju Bendera Finish!',
    exampleTitle: 'Cek kriteria berhasil:',
    exampleBody: 'Jika ada kesalahan, klik "Reset" untuk mengembalikan robot ke posisi awal dan perbaiki susunan blokmu.',
  },
  {
    step: 4,
    title: 'Selesaikan 3 Misi di Setiap Level',
    badge: 'Kurikulum Bertahap · 10 Level × 3 Misi',
    icon: Layers,
    accent: 'bg-orange-50 text-orange-800 border-orange-200',
    description:
      'Setiap level punya 3 misi berurutan dari yang paling mudah hingga tantangan penuh. Selesaikan Misi 1, Misi 2, lalu Misi 3 untuk menuntaskan satu level!',
    exampleTitle: 'Tips belajar:',
    exampleBody: 'Jika bingung, klik tombol "Petunjuk" di sebelah kanan atau tekan "Contoh Awal" di toolbar tengah.',
  },
];

export function TutorialModal({ open, onClose }: TutorialModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  if (!open) return null;

  const current = TUTORIAL_STEPS[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === TUTORIAL_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 id="tutorial-modal-title" className="font-display text-base font-bold text-slate-900">
                Panduan Singkat Coding Blok
              </h2>
              <p className="text-[11px] text-slate-500">
                Langkah {current.step} dari {TUTORIAL_STEPS.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup tutorial"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold ${current.accent}`}>
              <Icon className="w-3.5 h-3.5" />
              <span>{current.badge}</span>
            </span>

            <div className="flex items-center gap-1.5">
              {TUTORIAL_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  aria-label={`Langkah ${s.step}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === stepIdx ? 'w-6 bg-[#1E73BE]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-xl font-bold text-slate-900">{current.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{current.description}</p>
          </div>

          {/* Visual mini-preview */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              {isLast ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Flag className="w-4 h-4 text-blue-600 shrink-0" />
              )}
              <span>{current.exampleTitle}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{current.exampleBody}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onClose(true)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Lewati Tutorial
          </button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Sebelumnya</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(TUTORIAL_STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700 cursor-pointer"
              >
                <span>Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStepIdx(0);
                  onClose(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
              >
                <span>Mulai Misi 1</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
