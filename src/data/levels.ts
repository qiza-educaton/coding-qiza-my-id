import levelsJson from './levels.json';
import type { LevelDefinition, LevelMission } from '../types/blocks';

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

export function getMissionByNumber(level: LevelDefinition, missionNumber: number): LevelMission | undefined {
  return level.missions?.find((m) => m.missionNumber === missionNumber) ?? level.missions?.[0];
}

export function resolveLevelMission(levelId: number, missionNumber = 1): LevelDefinition {
  const base = getLevelById(levelId);
  const mission = getMissionByNumber(base, missionNumber);
  if (!mission) {
    return { ...base, activeMissionNumber: 1 };
  }

  return {
    ...base,
    activeMissionNumber: mission.missionNumber,
    activeMissionTitle: mission.title,
    tutorialTip: mission.tutorialTip,
    gridCols: mission.gridCols,
    gridRows: mission.gridRows,
    startPos: mission.startPos,
    startDir: mission.startDir,
    finishPos: mission.finishPos,
    obstacles: mission.obstacles,
    colorTiles: mission.colorTiles,
    items: mission.items,
    allowedCategories: mission.allowedCategories ?? base.allowedCategories,
    allowedBlocks: mission.allowedBlocks ?? base.allowedBlocks,
    availableBlockLabels: mission.availableBlockLabels ?? base.availableBlockLabels,
    starterBlocks: mission.starterBlocks,
    hint: mission.hint,
    goalDescription: mission.goalDescription,
    successCriteriaSummary: mission.successCriteriaSummary,
    goals: mission.goals,
  };
}

export function getMissionStorageKey(levelId: number, missionNumber: number): string {
  return `${levelId}:${missionNumber}`;
}
