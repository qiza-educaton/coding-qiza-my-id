export type Jenjang = 'SD' | 'SMP';
export type PlanType = 'FREE_TRIAL' | 'PRO_AKTIF';

export interface StudentProfile {
  user_id: string;
  name: string;
  jenjang: Jenjang;
  kelas: string | number;
  email_verified: boolean;
  plan: PlanType;
  credits: number;
}

export interface AuthSession {
  student: StudentProfile;
  isDemo: boolean;
  levelFromSso?: number;
  sessionToken?: string;
}

export type BlockCategory =
  | 'gerak'
  | 'tampilan_suara'
  | 'kontrol'
  | 'variabel'
  | 'lanjutan_11_20';

export type Direction = 0 | 90 | 180 | 270; // 0 = Kanan, 90 = Bawah, 180 = Kiri, 270 = Atas

export type CostumeType = 'normal' | 'senang' | 'beraksi' | 'juara';
export type SoundType = 'melompat' | 'koin' | 'menang' | 'meow';
export type TileColor = 'biru' | 'kuning' | 'merah' | 'hijau';

export type ConditionType =
  | 'ada_rintangan_depan'
  | 'menyentuh_rintangan'
  | 'menyentuh_koin'
  | 'menyentuh_target'
  | 'di_atas_bintang'
  | 'di_atas_finish'
  | 'waktu_sama_dengan_0'
  | 'waktu_lebih_dari_0'
  | 'skor_lebih_dari_0';

export type BlockType =
  // Gerak (Motion)
  | 'maju'
  | 'putar_kanan'
  | 'putar_kiri'
  | 'hadap_arah'
  | 'ke_posisi'
  // Tampilan & Suara (Looks & Sound)
  | 'katakan'
  | 'ganti_kostum'
  | 'mainkan_suara'
  // Kontrol (Control)
  | 'tunggu'
  | 'ulangi'
  | 'jika_maka'
  | 'jika_maka_sebaliknya'
  | 'jika_warna'
  // Variabel (Variables)
  | 'atur_variabel'
  | 'ubah_variabel'
  // Arsitektur Ekstensibel Level 11-20 (Future Blocks)
  | 'siarkan_pesan'
  | 'ketika_terima_pesan'
  | 'klon_diri'
  | 'tambah_daftar';

export type BlockParamValue = string | number;

export interface BlockParamDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'select';
  defaultValue: BlockParamValue;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
}

export interface BlockDefinition {
  type: BlockType;
  category: BlockCategory;
  label: string;
  template: string;
  isContainer?: boolean;
  hasElseBranch?: boolean;
  params: BlockParamDef[];
  minLevel?: number;
  phase: 'level_1_10' | 'level_11_20';
  scratchEquivalent?: string;
}

export interface BlockInstance {
  id: string;
  type: BlockType;
  params: Record<string, BlockParamValue>;
  children?: BlockInstance[];
  elseChildren?: BlockInstance[];
}

export interface GridPoint {
  x: number;
  y: number;
}

export interface ColorTile extends GridPoint {
  color: TileColor;
  label?: string;
}

export interface StageItem extends GridPoint {
  id: string;
  kind: 'coin' | 'target' | 'star' | 'spotlight';
  label?: string;
}

export interface MissionCheckResult {
  id: string;
  label: string;
  passed: boolean;
}

export interface LevelGoalConfig {
  reachFinish?: boolean;
  returnToStart?: boolean;
  minTrailSteps?: number;
  minCoins?: number;
  minTargets?: number;
  requireAllItems?: boolean;
  requireSayText?: string;
  requireAnySay?: boolean;
  requireSound?: boolean;
  requireCostume?: CostumeType;
  requireVariable?: { name: string; minValue: number };
  requireTimerSetup?: boolean;
  requireTimerCheck?: boolean;
  requireWait?: boolean;
  minWaits?: number;
  requireLoop?: boolean;
  requireColorCondition?: boolean;
  requireIfElse?: boolean;
  requireCondition?: boolean;
  requireTeleport?: boolean;
  maxBlocksForThreeStars: number;
}

export interface LevelMission {
  missionNumber: 1 | 2 | 3;
  title: string;
  gridCols: number;
  gridRows: number;
  startPos: GridPoint;
  startDir: Direction;
  finishPos: GridPoint | null;
  obstacles: GridPoint[];
  colorTiles: ColorTile[];
  items: StageItem[];
  allowedCategories?: BlockCategory[];
  allowedBlocks?: BlockType[];
  availableBlockLabels?: string[];
  starterBlocks: BlockInstance[];
  hint: string;
  goalDescription: string;
  successCriteriaSummary: string[];
  goals: LevelGoalConfig;
  tutorialTip?: string;
}

export interface LevelDefinition {
  id: number;
  title: string;
  subtitle: string;
  concept: string;
  jenjangBadge: string;
  difficulty: 'Pemula' | 'Menengah' | 'Tantangan';
  isMilestone?: boolean;
  milestoneLabel?: string;
  badgeTitle?: string;
  activeMissionNumber?: 1 | 2 | 3;
  activeMissionTitle?: string;
  tutorialTip?: string;
  missions?: LevelMission[];
  gridCols: number;
  gridRows: number;
  startPos: GridPoint;
  startDir: Direction;
  finishPos: GridPoint | null;
  obstacles: GridPoint[];
  colorTiles: ColorTile[];
  items: StageItem[];
  allowedCategories: BlockCategory[];
  allowedBlocks?: BlockType[];
  availableBlockLabels: string[];
  starterBlocks: BlockInstance[];
  hint: string;
  goalDescription: string;
  successCriteriaSummary: string[];
  goals: LevelGoalConfig;
}

export interface StudentProgress {
  user_id: string;
  lastLevel: number;
  lastMission?: number;
  completedLevels: number[];
  completedMissionsByLevel?: Record<number, number[]>;
  starsByLevel: Record<number, number>;
  blocksByLevel: Record<string, BlockInstance[]>;
  fase1BadgeEarned?: boolean;
  fase1BadgeEarnedAt?: string;
  updatedAt: string;
}

export interface RuntimeSpriteState {
  x: number;
  y: number;
  dir: Direction;
  costume: CostumeType;
  speech: string | null;
  trail: GridPoint[];
  collectedItemIds: string[];
  visitedSpotlights: string[];
  visitedColorTiles: TileColor[];
  variables: Record<string, number>;
  initializedVariables: string[];
  initialVariableValues: Record<string, number>;
  changedVariables: Record<string, number[]>;
  spokenTexts: string[];
  playedSounds: SoundType[];
  usedWaitCount: number;
  usedLoop: boolean;
  usedCondition: boolean;
  usedIfElse: boolean;
  usedColorCondition: boolean;
  triggeredColorCondition: boolean;
  triggeredColorTiles: TileColor[];
  triggeredIfTrueCount: number;
  triggeredIfFalseCount: number;
  checkedObstacleCondition: boolean;
  triggeredTargetCondition: boolean;
  triggeredTargetConditionCount: number;
  checkedTimerCondition: boolean;
  saidAfterTimerCheck: boolean;
  usedTeleport: boolean;
  hadManualTurn: boolean;
  // Extensible fields for Level 11-20 (Broadcast, Clones, Lists)
  broadcastLog: string[];
  clones: GridPoint[];
  lists: Record<string, string[]>;
  hitObstacle: boolean;
  outOfBounds: boolean;
  stepCount: number;
}
