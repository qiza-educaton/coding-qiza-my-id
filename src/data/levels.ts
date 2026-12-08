import levelsJson from './levels.json';
import type { LevelDefinition } from '../types/blocks';

export const LEVELS: LevelDefinition[] = levelsJson as LevelDefinition[];

export interface FutureLevelPreview {
  range: string;
  title: string;
  blocks: string[];
  description: string;
}

export const FUTURE_ROADMAP_11_20: FutureLevelPreview[] = [
  {
    range: 'Level 11–13',
    title: 'Komunikasi Antar Sprite (Broadcast)',
    blocks: ['Siarkan pesan [mulai]', 'Ketika terima pesan [mulai]'],
    description: 'Mengirim sinyal antar karakter untuk membuat animasi dialog dan panggung multi-karakter.',
  },
  {
    range: 'Level 14–16',
    title: 'Kloning & Gelombang Objek',
    blocks: ['Buat klon dari diriku', 'Ketika aku mulai sebagai klon'],
    description: 'Menciptakan banyak target atau rintangan dinamis seperti di game arcade Scratch.',
  },
  {
    range: 'Level 17–20',
    title: 'Operator Matematika & Daftar (List)',
    blocks: ['Tambahkan item ke daftar', 'Panjang daftar / Acak 1–10'],
    description: 'Menyimpan inventori, kuis acak, dan logika game SMP tingkat lanjut.',
  },
];

export function getLevelById(id: number): LevelDefinition {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}
