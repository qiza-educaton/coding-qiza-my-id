import { ArrowRight, CheckCircle2, Compass, ExternalLink, Layers, Medal, Sparkles, X } from 'lucide-react';
import { collectUsedBlockTypes, getBlockDefinition } from '../engine/blockRegistry';
import type { BlockInstance } from '../types/blocks';

interface ScratchBridgeModalProps {
  open: boolean;
  onClose: () => void;
  completedLevels: number[];
  currentLevelId: number;
  currentBlocks: BlockInstance[];
  fase1BadgeEarned?: boolean;
}

const BLOCK_MAPPING = [
  { qiza: 'Maju N langkah & Gerak ke X, Y', scratch: 'move (10) steps / go to x: y:', category: 'Motion (Biru)' },
  { qiza: 'Belok kanan / kiri 90°', scratch: 'turn right / left (90) degrees', category: 'Motion (Biru)' },
  { qiza: 'Ucapkan Teks & Kostum', scratch: 'say [...] / switch costume to [...]', category: 'Looks (Ungu)' },
  { qiza: 'Bunyikan suara', scratch: 'start sound [...]', category: 'Sound (Magenta)' },
  { qiza: 'Ulangi N kali & Tunggu', scratch: 'repeat (N) & wait (N) seconds', category: 'Control (Oranye)' },
  { qiza: 'Jika warna / rintangan ... Sebaliknya', scratch: 'if <touching color?> then ... else', category: 'Control + Sensing' },
  { qiza: 'Set / Ubah Skor & Waktu', scratch: 'set [var] to / change [var] by', category: 'Variables (Jingga)' },
];

export function ScratchBridgeModal({
  open,
  onClose,
  completedLevels,
  currentLevelId,
  currentBlocks,
  fase1BadgeEarned,
}: ScratchBridgeModalProps) {
  if (!open) return null;

  const reachedMilestone1 = completedLevels.includes(5) || currentLevelId >= 5;
  const reachedMilestone2 = Boolean(fase1BadgeEarned || completedLevels.includes(10));
  const usedBlockTypes = collectUsedBlockTypes(currentBlocks);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scratch-bridge-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-[#F28C38]" />
            </div>
            <div>
              <h2 id="scratch-bridge-title" className="font-display text-lg font-bold text-slate-900">
                Lanjutkan ke Scratch (scratch.mit.edu)
              </h2>
              <p className="text-xs text-slate-500">
                Ringkasan blok yang telah kamu kuasai &amp; panduan proyek lanjutan di Scratch MIT
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup panduan Scratch"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto panel-scroll space-y-6">
          {/* Milestone & Fase 1 Badge Banner */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {reachedMilestone2 && (
                <div className="w-11 h-11 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
                  <Medal className="w-6 h-6 text-[#F28C38]" />
                </div>
              )}
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-500">
                  {reachedMilestone2
                    ? 'Lencana Kelulusan Fase 1: Master Blok QIZA'
                    : 'Status Kesiapan Siswa'}
                </div>
                <div className="font-display text-base font-bold text-slate-900">
                  {reachedMilestone2
                    ? 'Lulus Level 1–10! Siap Berkreasi di Scratch & Level 11–20'
                    : reachedMilestone1
                      ? 'Milestone Level 5+ Tercapai — Siap Coba Proyek Awal Scratch!'
                      : `Sudah menyelesaikan ${completedLevels.length}/10 level — Terus lanjutkan hingga Level 10!`}
                </div>
              </div>
            </div>
            <a
              href="https://scratch.mit.edu/projects/editor/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-white bg-[#F28C38] hover:bg-orange-600 transition-colors whitespace-nowrap"
            >
              <span>Buka Editor Scratch MIT</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Ringkasan Blok yang Sedang/Sudah Dipakai */}
          {usedBlockTypes.length > 0 && (
            <div className="p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Ringkasan Blok pada Proyek Level {currentLevelId}</span>
              </div>
              <div className="text-xs text-slate-600 leading-relaxed">
                {usedBlockTypes
                  .map((t) => {
                    const def = getBlockDefinition(t);
                    return def ? `${def.label} (${def.scratchEquivalent})` : t;
                  })
                  .join(' · ')}
              </div>
            </div>
          )}

          {/* Kamus Terjemahan Blok */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Kamus Blok QIZA → Scratch Asli</span>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Blok di QIZA Coding</th>
                    <th className="py-2.5 px-3 font-semibold">Padanan di scratch.mit.edu</th>
                    <th className="py-2.5 px-3 font-semibold">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {BLOCK_MAPPING.map((row) => (
                    <tr key={row.qiza} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-semibold text-slate-800">{row.qiza}</td>
                      <td className="py-2 px-3 font-mono text-blue-700">{row.scratch}</td>
                      <td className="py-2 px-3 text-slate-500">{row.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Guided Projects */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
              <Sparkles className="w-4 h-4 text-orange-500" />
              <span>2 Ide Proyek Lanjutan untuk Dicoba di Scratch</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-blue-700">Proyek 1 · Terbuka di Level 5</div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Game Kejar Koin &amp; Sensor Warna
                </h4>
                <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Pilih backdrop <strong>Space</strong> dan sprite <strong>Rocketship</strong> + <strong>Star</strong>.</li>
                  <li>Gunakan <code className="font-mono bg-slate-100 px-1 rounded">forever</code> dan <code className="font-mono bg-slate-100 px-1 rounded">if touching color ... then ... else</code>.</li>
                  <li>Tambahkan variabel <code className="font-mono bg-slate-100 px-1 rounded">Skor</code> &amp; <code className="font-mono bg-slate-100 px-1 rounded">Waktu</code> seperti di Level 6–7!</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-orange-600">Proyek 2 · Terbuka di Level 10</div>
                <h4 className="font-display text-base font-bold text-slate-900">
                  Cerita Interaktif Multi-Karakter
                </h4>
                <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>Tambahkan 2 sprite dan hubungkan aksinya dengan <code className="font-mono bg-slate-100 px-1 rounded">broadcast [mulai]</code>.</li>
                  <li>Buat musuh atau koin muncul berulang menggunakan <code className="font-mono bg-slate-100 px-1 rounded">create clone of myself</code>.</li>
                  <li>Simpan daftar skor terbaik memakai <code className="font-mono bg-slate-100 px-1 rounded">List</code> (pengantar Level 11–20!).</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <a
              href="https://scratch.mit.edu/ideas"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>Lihat tutorial resmi Scratch Ideas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
