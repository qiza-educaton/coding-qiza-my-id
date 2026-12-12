import type {
  BackdropId,
  GameBlockCategory,
  GameBlockDefinition,
  GameBlockInstance,
  GameBlockParamDef,
  GameBlockType,
  GameParamValue,
  SpriteCharacterKind,
  SpriteRole,
} from '../types/gameStudio';

export interface GameCategoryMeta {
  id: GameBlockCategory;
  label: string;
  bgColor: string;
  borderColor: string;
  dotColor: string;
}

export const GAME_BLOCK_CATEGORIES: GameCategoryMeta[] = [
  {
    id: 'kejadian',
    label: 'Kejadian',
    bgColor: '#F59E0B',
    borderColor: '#D97706',
    dotColor: '#F59E0B',
  },
  {
    id: 'gerak',
    label: 'Gerak',
    bgColor: '#4C97FF',
    borderColor: '#3373CC',
    dotColor: '#4C97FF',
  },
  {
    id: 'tampilan_suara',
    label: 'Suara',
    bgColor: '#9966FF',
    borderColor: '#774DCB',
    dotColor: '#9966FF',
  },
  {
    id: 'kontrol',
    label: 'Kontrol',
    bgColor: '#FFAB19',
    borderColor: '#CF8B17',
    dotColor: '#FFAB19',
  },
  {
    id: 'skor_nyawa',
    label: 'Skor',
    bgColor: '#FF8C1A',
    borderColor: '#DB6E00',
    dotColor: '#FF8C1A',
  },
];

export const BACKDROP_META: Record<
  BackdropId,
  { label: string; bgGradient: string; gridColor: string }
> = {
  meadow: {
    label: 'Padang Hijau',
    bgGradient: 'linear-gradient(180deg, #DBEAFE 0%, #EFF6FF 45%, #DCFCE7 100%)',
    gridColor: 'rgba(16, 185, 129, 0.14)',
  },
  space: {
    label: 'Luar Angkasa',
    bgGradient: 'linear-gradient(180deg, #0F172A 0%, #1E1B4B 60%, #312E81 100%)',
    gridColor: 'rgba(148, 163, 184, 0.16)',
  },
  ocean: {
    label: 'Bawah Laut',
    bgGradient: 'linear-gradient(180deg, #E0F2FE 0%, #7DD3FC 45%, #0284C7 100%)',
    gridColor: 'rgba(255, 255, 255, 0.2)',
  },
  arena: {
    label: 'Arena Labirin',
    bgGradient: 'linear-gradient(180deg, #F8FAFC 0%, #E2E8F0 100%)',
    gridColor: 'rgba(100, 116, 139, 0.16)',
  },
  night_city: {
    label: 'Kota Malam',
    bgGradient: 'linear-gradient(180deg, #1E293B 0%, #334155 68%, #0F172A 100%)',
    gridColor: 'rgba(248, 250, 252, 0.12)',
  },
};

export const SPRITE_CATALOG: {
  kind: SpriteCharacterKind;
  defaultName: string;
  defaultRole: SpriteRole;
}[] = [
  { kind: 'robot', defaultName: 'Robot QIZA', defaultRole: 'player' },
  { kind: 'rocket', defaultName: 'Roket', defaultRole: 'player' },
  { kind: 'cat', defaultName: 'Kucing', defaultRole: 'player' },
  { kind: 'coin', defaultName: 'Koin Emas', defaultRole: 'collectible' },
  { kind: 'star', defaultName: 'Bintang', defaultRole: 'collectible' },
  { kind: 'meteor', defaultName: 'Meteor', defaultRole: 'enemy' },
  { kind: 'alien', defaultName: 'Alien', defaultRole: 'enemy' },
  { kind: 'laser', defaultName: 'Laser', defaultRole: 'projectile' },
  { kind: 'trophy', defaultName: 'Piala Finish', defaultRole: 'goal' },
];

const TARGET_OPTIONS = [
  { value: 'player', label: 'Pemain' },
  { value: 'collectible', label: 'Koin / Bintang' },
  { value: 'enemy', label: 'Musuh / Rintangan' },
  { value: 'projectile', label: 'Laser' },
  { value: 'goal', label: 'Piala Finish' },
];

export const GAME_BLOCK_DEFINITIONS: GameBlockDefinition[] = [
  // KEJADIAN
  {
    type: 'on_start',
    category: 'kejadian',
    label: 'Ketika Mulai',
    template: 'Ketika Mulai (▶)',
    isContainer: true,
    isHatBlock: true,
    params: [],
  },
  {
    type: 'on_key',
    category: 'kejadian',
    label: 'Ketika Tombol Ditekan',
    template: 'Ketika tombol {key} ditekan',
    isContainer: true,
    isHatBlock: true,
    params: [
      {
        key: 'key',
        label: 'Tombol',
        type: 'select',
        defaultValue: 'right',
        options: [
          { value: 'right', label: 'Panah Kanan →' },
          { value: 'left', label: 'Panah Kiri ←' },
          { value: 'up', label: 'Panah Atas ↑' },
          { value: 'down', label: 'Panah Bawah ↓' },
          { value: 'space', label: 'Spasi / Lompat' },
        ],
      },
    ],
  },

  // GERAK
  {
    type: 'move_steps',
    category: 'gerak',
    label: 'Maju Langkah',
    template: 'Maju {steps} langkah',
    params: [{ key: 'steps', label: 'Langkah', type: 'number', defaultValue: 8, min: 1, max: 40 }],
  },
  {
    type: 'change_x',
    category: 'gerak',
    label: 'Geser Kanan/Kiri (X)',
    template: 'Geser X sebesar {dx}',
    params: [{ key: 'dx', label: 'X', type: 'number', defaultValue: 10, min: -40, max: 40 }],
  },
  {
    type: 'change_y',
    category: 'gerak',
    label: 'Geser Atas/Bawah (Y)',
    template: 'Geser Y sebesar {dy}',
    params: [{ key: 'dy', label: 'Y', type: 'number', defaultValue: -10, min: -80, max: 80 }],
  },
  {
    type: 'point_dir',
    category: 'gerak',
    label: 'Hadap Arah',
    template: 'Hadap arah {dir}',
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
    type: 'turn_deg',
    category: 'gerak',
    label: 'Putar Arah',
    template: 'Putar {deg} derajat',
    params: [
      {
        key: 'deg',
        label: 'Derajat',
        type: 'select',
        defaultValue: '90',
        options: [
          { value: '90', label: 'Kanan 90°' },
          { value: '-90', label: 'Kiri 90°' },
          { value: '180', label: 'Balik 180°' },
        ],
      },
    ],
  },
  {
    type: 'go_to_xy',
    category: 'gerak',
    label: 'Pergi ke Posisi X, Y',
    template: 'Ke posisi x: {x} y: {y}',
    params: [
      { key: 'x', label: 'X', type: 'number', defaultValue: 180, min: 20, max: 340 },
      { key: 'y', label: 'Y', type: 'number', defaultValue: 130, min: 20, max: 240 },
    ],
  },
  {
    type: 'go_to_random',
    category: 'gerak',
    label: 'Pergi ke Posisi Acak',
    template: 'Pergi ke posisi acak',
    params: [],
  },
  {
    type: 'go_to_sprite',
    category: 'gerak',
    label: 'Pergi ke Karakter',
    template: 'Pergi ke {target}',
    params: [
      {
        key: 'target',
        label: 'Target',
        type: 'select',
        defaultValue: 'player',
        options: TARGET_OPTIONS,
      },
    ],
  },
  {
    type: 'bounce_edge',
    category: 'gerak',
    label: 'Pantul di Tepi',
    template: 'Pantul jika sentuh tepi',
    params: [],
  },

  // TAMPILAN & SUARA
  {
    type: 'say_msg',
    category: 'tampilan_suara',
    label: 'Ucapkan Teks',
    template: 'Ucapkan {text}',
    params: [{ key: 'text', label: 'Teks', type: 'text', defaultValue: 'Mantap!' }],
  },
  {
    type: 'play_sfx',
    category: 'tampilan_suara',
    label: 'Mainkan Suara',
    template: 'Suara {sound}',
    params: [
      {
        key: 'sound',
        label: 'Suara',
        type: 'select',
        defaultValue: 'koin',
        options: [
          { value: 'koin', label: 'Koin!' },
          { value: 'melompat', label: 'Lompat!' },
          { value: 'meow', label: 'Laser / Meow!' },
          { value: 'menang', label: 'Menang!' },
          { value: 'gagal', label: 'Kena Musuh!' },
        ],
      },
    ],
  },
  {
    type: 'show_sprite',
    category: 'tampilan_suara',
    label: 'Tampilkan Karakter',
    template: 'Tampilkan',
    params: [],
  },
  {
    type: 'hide_sprite',
    category: 'tampilan_suara',
    label: 'Sembunyikan Karakter',
    template: 'Sembunyikan',
    params: [],
  },

  // KONTROL
  {
    type: 'forever',
    category: 'kontrol',
    label: 'Selamanya',
    template: 'Selamanya (Terus Jalan)',
    isContainer: true,
    params: [],
  },
  {
    type: 'repeat_times',
    category: 'kontrol',
    label: 'Ulangi N Kali',
    template: 'Ulangi {times} kali',
    isContainer: true,
    params: [{ key: 'times', label: 'Kali', type: 'number', defaultValue: 4, min: 1, max: 30 }],
  },
  {
    type: 'wait_sec',
    category: 'kontrol',
    label: 'Tunggu Detik',
    template: 'Tunggu {sec} detik',
    params: [{ key: 'sec', label: 'Detik', type: 'number', defaultValue: 0.25, min: 0.1, max: 3 }],
  },
  {
    type: 'if_touching',
    category: 'kontrol',
    label: 'Jika Menyentuh',
    template: 'Jika menyentuh {target}',
    isContainer: true,
    params: [
      {
        key: 'target',
        label: 'Target',
        type: 'select',
        defaultValue: 'player',
        options: TARGET_OPTIONS,
      },
    ],
  },
  {
    type: 'if_score_reach',
    category: 'kontrol',
    label: 'Jika Skor Mencapai',
    template: 'Jika Skor >= {target}',
    isContainer: true,
    params: [{ key: 'target', label: 'Skor', type: 'number', defaultValue: 50, min: 10, max: 500 }],
  },

  // SKOR & NYAWA
  {
    type: 'change_score',
    category: 'skor_nyawa',
    label: 'Ubah Skor',
    template: 'Ubah Skor {delta}',
    params: [{ key: 'delta', label: 'Skor', type: 'number', defaultValue: 10, min: -50, max: 100 }],
  },
  {
    type: 'set_score',
    category: 'skor_nyawa',
    label: 'Atur Skor',
    template: 'Atur Skor ke {value}',
    params: [{ key: 'value', label: 'Nilai', type: 'number', defaultValue: 0, min: 0, max: 500 }],
  },
  {
    type: 'change_lives',
    category: 'skor_nyawa',
    label: 'Ubah Nyawa',
    template: 'Ubah Nyawa {delta}',
    params: [{ key: 'delta', label: 'Nyawa', type: 'number', defaultValue: -1, min: -3, max: 5 }],
  },
  {
    type: 'win_game',
    category: 'skor_nyawa',
    label: 'Menang Game',
    template: 'Menang! ({text})',
    params: [{ key: 'text', label: 'Pesan', type: 'text', defaultValue: 'Kamu Menang!' }],
  },
  {
    type: 'game_over',
    category: 'skor_nyawa',
    label: 'Game Over',
    template: 'Game Over! ({text})',
    params: [{ key: 'text', label: 'Pesan', type: 'text', defaultValue: 'Coba Lagi!' }],
  },
];

export function getGameBlockDefinition(type: GameBlockType): GameBlockDefinition | undefined {
  return GAME_BLOCK_DEFINITIONS.find((b) => b.type === type);
}

export function getGameCategoryMeta(category: GameBlockCategory): GameCategoryMeta {
  return GAME_BLOCK_CATEGORIES.find((c) => c.id === category) ?? GAME_BLOCK_CATEGORIES[0];
}

export function createGameBlockInstance(
  type: GameBlockType,
  paramOverrides?: Record<string, GameParamValue>
): GameBlockInstance {
  const def = getGameBlockDefinition(type);
  const params: Record<string, GameParamValue> = {};
  if (def) {
    def.params.forEach((p: GameBlockParamDef) => {
      params[p.key] = paramOverrides?.[p.key] ?? p.defaultValue;
    });
  }
  return {
    id: `gb_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`,
    type,
    params,
    children: def?.isContainer ? [] : undefined,
  };
}

export function cloneGameBlockTree(blocks: GameBlockInstance[]): GameBlockInstance[] {
  return JSON.parse(JSON.stringify(blocks)) as GameBlockInstance[];
}
