import type { BlockCategory, BlockDefinition, BlockInstance, BlockParamValue, BlockType } from '../types/blocks';

export interface CategoryMeta {
  id: BlockCategory;
  label: string;
  description: string;
  bgColor: string;
  borderColor: string;
  dotColor: string;
  textColor: string;
}

export const BLOCK_CATEGORIES: CategoryMeta[] = [
  {
    id: 'gerak',
    label: 'Gerak',
    description: 'Menggerakkan, memutar, dan memindahkan posisi karakter',
    bgColor: '#4C97FF',
    borderColor: '#3373CC',
    dotColor: '#4C97FF',
    textColor: '#FFFFFF',
  },
  {
    id: 'tampilan_suara',
    label: 'Tampilan & Suara',
    description: 'Menampilkan pesan teks, kostum, dan efek suara',
    bgColor: '#9966FF',
    borderColor: '#774DCB',
    dotColor: '#9966FF',
    textColor: '#FFFFFF',
  },
  {
    id: 'kontrol',
    label: 'Kontrol',
    description: 'Jeda waktu, perulangan, warna, dan percabangan jika-maka',
    bgColor: '#FFAB19',
    borderColor: '#CF8B17',
    dotColor: '#FFAB19',
    textColor: '#FFFFFF',
  },
  {
    id: 'variabel',
    label: 'Variabel',
    description: 'Mengatur dan mengubah variabel Skor atau Waktu',
    bgColor: '#FF8C1A',
    borderColor: '#DB6E00',
    dotColor: '#FF8C1A',
    textColor: '#FFFFFF',
  },
  {
    id: 'lanjutan_11_20',
    label: 'Level 11–20',
    description: 'Blok lanjutan: Siaran Pesan, Kloning & Daftar',
    bgColor: '#64748B',
    borderColor: '#475569',
    dotColor: '#64748B',
    textColor: '#FFFFFF',
  },
];

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  // === GERAK ===
  {
    type: 'maju',
    category: 'gerak',
    label: 'Maju N langkah',
    template: 'Maju {steps} langkah',
    phase: 'level_1_10',
    scratchEquivalent: 'move (10) steps',
    params: [
      { key: 'steps', label: 'Langkah', type: 'number', defaultValue: 1, min: 1, max: 8 },
    ],
  },
  {
    type: 'putar_kanan',
    category: 'gerak',
    label: 'Belok Kanan',
    template: 'Belok kanan {deg} derajat',
    phase: 'level_1_10',
    scratchEquivalent: 'turn right (90) degrees',
    params: [
      {
        key: 'deg',
        label: 'Derajat',
        type: 'select',
        defaultValue: 90,
        options: [
          { value: '90', label: '90°' },
          { value: '180', label: '180°' },
        ],
      },
    ],
  },
  {
    type: 'putar_kiri',
    category: 'gerak',
    label: 'Belok Kiri',
    template: 'Belok kiri {deg} derajat',
    phase: 'level_1_10',
    scratchEquivalent: 'turn left (90) degrees',
    params: [
      {
        key: 'deg',
        label: 'Derajat',
        type: 'select',
        defaultValue: 90,
        options: [
          { value: '90', label: '90°' },
          { value: '180', label: '180°' },
        ],
      },
    ],
  },
  {
    type: 'hadap_arah',
    category: 'gerak',
    label: 'Hadap arah',
    template: 'Hadap ke arah {dir}',
    phase: 'level_1_10',
    scratchEquivalent: 'point in direction (90)',
    params: [
      {
        key: 'dir',
        label: 'Arah',
        type: 'select',
        defaultValue: '0',
        options: [
          { value: '0', label: 'Kanan (→)' },
          { value: '90', label: 'Bawah (↓)' },
          { value: '180', label: 'Kiri (←)' },
          { value: '270', label: 'Atas (↑)' },
        ],
      },
    ],
  },
  {
    type: 'ke_posisi',
    category: 'gerak',
    label: 'Gerak ke posisi X, Y',
    template: 'Gerak ke posisi x: {x} y: {y}',
    phase: 'level_1_10',
    scratchEquivalent: 'go to x: (0) y: (0)',
    params: [
      { key: 'x', label: 'X', type: 'number', defaultValue: 0, min: 0, max: 7 },
      { key: 'y', label: 'Y', type: 'number', defaultValue: 0, min: 0, max: 5 },
    ],
  },

  // === TAMPILAN & SUARA ===
  {
    type: 'katakan',
    category: 'tampilan_suara',
    label: 'Ucapkan Teks',
    template: 'Ucapkan {text} selama {sec} detik',
    phase: 'level_1_10',
    scratchEquivalent: 'say [Sampai!] for (1) seconds',
    params: [
      { key: 'text', label: 'Teks', type: 'text', defaultValue: 'Sampai!' },
      { key: 'sec', label: 'Detik', type: 'number', defaultValue: 1, min: 0.5, max: 4 },
    ],
  },
  {
    type: 'ganti_kostum',
    category: 'tampilan_suara',
    label: 'Ganti kostum',
    template: 'Ganti kostum ke {costume}',
    phase: 'level_1_10',
    scratchEquivalent: 'switch costume to [juara]',
    params: [
      {
        key: 'costume',
        label: 'Kostum',
        type: 'select',
        defaultValue: 'juara',
        options: [
          { value: 'normal', label: 'Normal' },
          { value: 'senang', label: 'Senang' },
          { value: 'beraksi', label: 'Beraksi' },
          { value: 'juara', label: 'Juara' },
        ],
      },
    ],
  },
  {
    type: 'mainkan_suara',
    category: 'tampilan_suara',
    label: 'Mainkan suara',
    template: 'Bunyikan suara {sound}',
    phase: 'level_1_10',
    scratchEquivalent: 'start sound [Coin]',
    params: [
      {
        key: 'sound',
        label: 'Suara',
        type: 'select',
        defaultValue: 'koin',
        options: [
          { value: 'melompat', label: 'Melompat' },
          { value: 'koin', label: 'Koin Emas' },
          { value: 'meow', label: 'Meow QIZA' },
          { value: 'menang', label: 'Fanfare Menang' },
        ],
      },
    ],
  },

  // === KONTROL ===
  {
    type: 'tunggu',
    category: 'kontrol',
    label: 'Tunggu N detik',
    template: 'Tunggu {sec} detik',
    phase: 'level_1_10',
    scratchEquivalent: 'wait (1) seconds',
    params: [
      { key: 'sec', label: 'Detik', type: 'number', defaultValue: 0.5, min: 0.2, max: 3 },
    ],
  },
  {
    type: 'ulangi',
    category: 'kontrol',
    label: 'Ulangi N kali',
    template: 'Ulangi {times} kali',
    isContainer: true,
    phase: 'level_1_10',
    scratchEquivalent: 'repeat (4)',
    params: [
      { key: 'times', label: 'Jumlah', type: 'number', defaultValue: 4, min: 1, max: 15 },
    ],
  },
  {
    type: 'jika_warna',
    category: 'kontrol',
    label: 'Jika menyentuh warna',
    template: 'Jika menyentuh warna {color} maka',
    isContainer: true,
    phase: 'level_1_10',
    scratchEquivalent: 'if <touching color [#FACC15]?> then',
    params: [
      {
        key: 'color',
        label: 'Warna',
        type: 'select',
        defaultValue: 'kuning',
        options: [
          { value: 'kuning', label: 'Kuning' },
          { value: 'merah', label: 'Merah' },
          { value: 'hijau', label: 'Hijau' },
          { value: 'biru', label: 'Biru' },
        ],
      },
    ],
  },
  {
    type: 'jika_maka',
    category: 'kontrol',
    label: 'Jika maka',
    template: 'Jika {condition} maka',
    isContainer: true,
    phase: 'level_1_10',
    scratchEquivalent: 'if <condition> then',
    params: [
      {
        key: 'condition',
        label: 'Kondisi',
        type: 'select',
        defaultValue: 'ada_rintangan_depan',
        options: [
          { value: 'ada_rintangan_depan', label: 'ada rintangan di depan' },
          { value: 'menyentuh_rintangan', label: 'menyentuh rintangan' },
          { value: 'menyentuh_koin', label: 'menyentuh koin' },
          { value: 'menyentuh_target', label: 'menyentuh target' },
          { value: 'waktu_sama_dengan_0', label: 'Waktu = 0' },
          { value: 'waktu_lebih_dari_0', label: 'Waktu > 0' },
          { value: 'skor_lebih_dari_0', label: 'Skor > 0' },
          { value: 'di_atas_finish', label: 'di atas finish' },
        ],
      },
    ],
  },
  {
    type: 'jika_maka_sebaliknya',
    category: 'kontrol',
    label: 'Jika maka ... Sebaliknya ...',
    template: 'Jika {condition} maka',
    isContainer: true,
    hasElseBranch: true,
    phase: 'level_1_10',
    scratchEquivalent: 'if <condition> then ... else ...',
    params: [
      {
        key: 'condition',
        label: 'Kondisi',
        type: 'select',
        defaultValue: 'ada_rintangan_depan',
        options: [
          { value: 'ada_rintangan_depan', label: 'ada rintangan di depan' },
          { value: 'menyentuh_rintangan', label: 'menyentuh rintangan' },
          { value: 'waktu_sama_dengan_0', label: 'Waktu = 0' },
          { value: 'menyentuh_target', label: 'menyentuh target' },
          { value: 'menyentuh_koin', label: 'menyentuh koin' },
        ],
      },
    ],
  },

  // === VARIABEL ===
  {
    type: 'atur_variabel',
    category: 'variabel',
    label: 'Set Variabel ke N',
    template: 'Set {name} ke {value}',
    phase: 'level_1_10',
    scratchEquivalent: 'set [skor] to (0)',
    params: [
      {
        key: 'name',
        label: 'Variabel',
        type: 'select',
        defaultValue: 'skor',
        options: [
          { value: 'skor', label: 'Skor' },
          { value: 'waktu', label: 'Waktu' },
        ],
      },
      { key: 'value', label: 'Nilai', type: 'number', defaultValue: 0, min: -100, max: 999 },
    ],
  },
  {
    type: 'ubah_variabel',
    category: 'variabel',
    label: 'Ubah Variabel sebesar N',
    template: 'Ubah {name} sebesar {delta}',
    phase: 'level_1_10',
    scratchEquivalent: 'change [skor] by (1)',
    params: [
      {
        key: 'name',
        label: 'Variabel',
        type: 'select',
        defaultValue: 'skor',
        options: [
          { value: 'skor', label: 'Skor' },
          { value: 'waktu', label: 'Waktu' },
        ],
      },
      { key: 'delta', label: 'Sebesar', type: 'number', defaultValue: 1, min: -50, max: 100 },
    ],
  },

  // === ARSITEKTUR EKSTENSIBEL LEVEL 11-20 ===
  {
    type: 'siarkan_pesan',
    category: 'lanjutan_11_20',
    label: 'Siarkan pesan (Broadcast)',
    template: 'Siarkan pesan {msg}',
    phase: 'level_11_20',
    minLevel: 11,
    scratchEquivalent: 'broadcast [mulai_misi]',
    params: [
      { key: 'msg', label: 'Pesan', type: 'text', defaultValue: 'mulai_misi' },
    ],
  },
  {
    type: 'ketika_terima_pesan',
    category: 'lanjutan_11_20',
    label: 'Ketika menerima pesan',
    template: 'Ketika terima {msg}',
    isContainer: true,
    phase: 'level_11_20',
    minLevel: 11,
    scratchEquivalent: 'when I receive [mulai_misi]',
    params: [
      { key: 'msg', label: 'Pesan', type: 'text', defaultValue: 'mulai_misi' },
    ],
  },
  {
    type: 'klon_diri',
    category: 'lanjutan_11_20',
    label: 'Buat klon diriku',
    template: 'Buat klon dari diriku',
    phase: 'level_11_20',
    minLevel: 13,
    scratchEquivalent: 'create clone of [myself]',
    params: [],
  },
  {
    type: 'tambah_daftar',
    category: 'lanjutan_11_20',
    label: 'Tambah ke daftar (List)',
    template: 'Tambahkan {item} ke daftar {listName}',
    phase: 'level_11_20',
    minLevel: 15,
    scratchEquivalent: 'add [item] to [daftar_misi]',
    params: [
      { key: 'item', label: 'Item', type: 'text', defaultValue: 'Koin Emas' },
      { key: 'listName', label: 'Daftar', type: 'text', defaultValue: 'koleksi' },
    ],
  },
];

export function getBlockDefinition(type: BlockType): BlockDefinition | undefined {
  return BLOCK_DEFINITIONS.find((b) => b.type === type);
}

export function getCategoryMeta(category: BlockCategory): CategoryMeta {
  return BLOCK_CATEGORIES.find((c) => c.id === category) ?? BLOCK_CATEGORIES[0];
}

export function createBlockInstance(type: BlockType, overrides?: Record<string, BlockParamValue>): BlockInstance {
  const def = getBlockDefinition(type);
  const params: Record<string, BlockParamValue> = {};
  if (def) {
    for (const p of def.params) {
      params[p.key] = overrides?.[p.key] ?? p.defaultValue;
    }
  }
  return {
    id: `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    type,
    params,
    children: def?.isContainer ? [] : undefined,
    elseChildren: def?.hasElseBranch ? [] : undefined,
  };
}

export function countTotalBlocks(blocks: BlockInstance[]): number {
  let count = 0;
  for (const blk of blocks) {
    count += 1;
    if (blk.children && blk.children.length > 0) {
      count += countTotalBlocks(blk.children);
    }
    if (blk.elseChildren && blk.elseChildren.length > 0) {
      count += countTotalBlocks(blk.elseChildren);
    }
  }
  return count;
}

export function collectUsedBlockTypes(blocks: BlockInstance[]): BlockType[] {
  const types = new Set<BlockType>();
  for (const blk of blocks) {
    types.add(blk.type);
    if (blk.children) {
      for (const t of collectUsedBlockTypes(blk.children)) types.add(t);
    }
    if (blk.elseChildren) {
      for (const t of collectUsedBlockTypes(blk.elseChildren)) types.add(t);
    }
  }
  return Array.from(types);
}
