import { countTotalBlocks } from './blockRegistry';
import type {
  BlockInstance,
  LevelDefinition,
  MissionCheckResult,
  RuntimeSpriteState,
} from '../types/blocks';

export interface MissionEvaluationOutput {
  passed: boolean;
  checks: MissionCheckResult[];
  failureReason?: string;
}

export type LevelMissionEvaluator = (
  level: LevelDefinition,
  state: RuntimeSpriteState,
  blocks: BlockInstance[]
) => MissionEvaluationOutput;

function checkFinish(level: LevelDefinition, state: RuntimeSpriteState): boolean {
  if (!level.finishPos) return true;
  return (
    state.x === level.finishPos.x &&
    state.y === level.finishPos.y &&
    !state.hitObstacle &&
    !state.outOfBounds
  );
}

function getFailureReason(state: RuntimeSpriteState): string | undefined {
  if (state.hitObstacle) {
    return 'Karakter menabrak rintangan batu! Coba periksa belokan atau gunakan blok kondisi.';
  }
  if (state.outOfBounds) {
    return 'Karakter keluar dari batas arena! Kurangi jumlah langkah atau tambahkan blok belok.';
  }
  return undefined;
}

function countCollectedByKind(
  level: LevelDefinition,
  state: RuntimeSpriteState,
  kind: 'coin' | 'target' | 'star'
): number {
  return level.items.filter(
    (item) => item.kind === kind && state.collectedItemIds.includes(item.id)
  ).length;
}

function findBlocksByType(blocks: BlockInstance[], type: BlockInstance['type']): BlockInstance[] {
  const found: BlockInstance[] = [];
  for (const b of blocks) {
    if (b.type === type) found.push(b);
    if (b.children) found.push(...findBlocksByType(b.children, type));
    if (b.elseChildren) found.push(...findBlocksByType(b.elseChildren, type));
  }
  return found;
}

function finalizeChecks(checks: MissionCheckResult[], state: RuntimeSpriteState): MissionEvaluationOutput {
  const failureReason = getFailureReason(state);
  const passed = !state.hitObstacle && !state.outOfBounds && checks.every((c) => c.passed);
  return { passed, checks, failureReason };
}

// Level 1: Urutan Langkah Robot (Misi 1: maju 5 langkah, Misi 2: maju + belok, Misi 3: jalur + "Sampai!")
const evaluateLevel1: LevelMissionEvaluator = (level, state) => {
  const mission = level.activeMissionNumber ?? 3;
  const atFinish = checkFinish(level, state);
  const minTrail = level.goals.minTrailSteps ?? 6;

  if (mission === 1) {
    const walked = !state.usedTeleport && state.trail.length >= minTrail;
    return finalizeChecks(
      [
        {
          id: 'l1m1_move',
          label: 'Robot melangkah maju langkah demi langkah (5 langkah)',
          passed: walked,
        },
        {
          id: 'l1m1_finish',
          label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
          passed: atFinish,
        },
      ],
      state
    );
  }

  const walkedAndTurned = !state.usedTeleport && state.hadManualTurn && state.trail.length >= (level.goals.minTrailSteps ?? 5);
  if (mission === 2) {
    return finalizeChecks(
      [
        {
          id: 'l1m2_move',
          label: 'Menggerakkan robot maju dan berbelok (tanpa lompat koordinat)',
          passed: walkedAndTurned,
        },
        {
          id: 'l1m2_finish',
          label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
          passed: atFinish,
        },
      ],
      state
    );
  }

  const saidSampai = state.spokenTexts.some((t) => t.toLowerCase().includes('sampai'));
  return finalizeChecks(
    [
      {
        id: 'l1_move',
        label: 'Menggerakkan robot menyusuri jalur dan berbelok (tanpa lompat koordinat)',
        passed: !state.usedTeleport && state.hadManualTurn && state.trail.length >= 6,
      },
      {
        id: 'l1_finish',
        label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
        passed: atFinish,
      },
      {
        id: 'l1_say',
        label: 'Mengucapkan pesan "Sampai!"',
        passed: saidSampai,
      },
    ],
    state
  );
};

// Level 2: Perulangan (Loop) Pintar (Misi 1: lurus loop, Misi 2: tangga 2 anak, Misi 3: tangga 3 anak)
const evaluateLevel2: LevelMissionEvaluator = (level, state, blocks) => {
  const mission = level.activeMissionNumber ?? 3;
  const totalStars = level.items.filter((i) => i.kind === 'star').length;
  const collectedStars = countCollectedByKind(level, state, 'star');
  const loops = findBlocksByType(blocks, 'ulangi');
  const totalCount = countTotalBlocks(blocks);

  const hasValidLoop =
    mission === 1
      ? loops.some((l) => Number(l.params.times ?? 0) >= 2 && (l.children?.length ?? 0) >= 1) &&
        blocks.length <= 2 &&
        totalCount <= 4
      : loops.some((l) => Number(l.params.times ?? 0) >= 2 && (l.children?.length ?? 0) >= 2) &&
        blocks.length <= 2 &&
        totalCount <= 7;

  return finalizeChecks(
    [
      {
        id: 'l2_loop',
        label: 'Menggunakan blok [Ulangi >= 2 kali] secara efisien (bukan menumpuk manual)',
        passed: !state.usedTeleport && state.usedLoop && hasValidLoop,
      },
      {
        id: 'l2_stars',
        label: `Mengambil bintang di jalur (${collectedStars}/${totalStars})`,
        passed: collectedStars >= totalStars,
      },
      {
        id: 'l2_finish',
        label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
        passed: checkFinish(level, state),
      },
    ],
    state
  );
};

// Level 3: Pola Persegi & Jejak Gerak (Misi 1: 2 sisi L, Misi 2: 3 sisi U, Misi 3: 4 sisi persegi)
const evaluateLevel3: LevelMissionEvaluator = (level, state, blocks) => {
  const mission = level.activeMissionNumber ?? 3;
  const corners = level.items.filter((i) => i.kind === 'spotlight');
  const visitedCorners = corners.filter((c) => state.visitedSpotlights.includes(c.id)).length;
  const loops = findBlocksByType(blocks, 'ulangi');
  const requiredLoops = mission === 1 ? 2 : mission === 2 ? 3 : 4;
  const requiredWaits = level.goals.minWaits ?? requiredLoops;
  const minSteps = level.goals.minTrailSteps ?? requiredLoops * 3;
  const hasLoopTimes = loops.some((l) => Number(l.params.times ?? 0) >= requiredLoops);

  const pathOk =
    !state.usedTeleport &&
    checkFinish(level, state) &&
    state.trail.length >= minSteps &&
    visitedCorners >= corners.length;

  return finalizeChecks(
    [
      {
        id: 'l3_loop',
        label: `Menggunakan blok [Ulangi ${requiredLoops} kali]`,
        passed: state.usedLoop && hasLoopTimes && !state.usedTeleport,
      },
      {
        id: 'l3_corners',
        label:
          mission === 3
            ? `Melewati 3 sudut persegi & kembali ke awal (${visitedCorners}/${corners.length} sudut)`
            : `Melewati sudut jalur & mencapai Finish (${visitedCorners}/${corners.length} sudut)`,
        passed: pathOk,
      },
      {
        id: 'l3_wait',
        label: `Memberi jeda [Tunggu] di tiap sudut (${state.usedWaitCount}/${requiredWaits})`,
        passed: state.usedWaitCount >= requiredWaits,
      },
    ],
    state
  );
};

// Level 4: Deteksi Warna & Kondisi Jika-Maka (Misi 1: Kuning, Misi 2: Kuning + Teks, Misi 3: Kuning & Merah + Teks)
const evaluateLevel4: LevelMissionEvaluator = (level, state) => {
  const requiredColors = Array.from(new Set(level.colorTiles.map((t) => t.color)));
  const allColorsTriggered = requiredColors.every((c) => state.triggeredColorTiles.includes(c));
  const checks: MissionCheckResult[] = [
    {
      id: 'l4_color',
      label: `Mendeteksi seluruh petak warna dengan [Jika menyentuh warna ...] (${state.triggeredColorTiles.length}/${requiredColors.length})`,
      passed: !state.usedTeleport && state.usedColorCondition && allColorsTriggered,
    },
  ];

  if (level.goals.requireAnySay) {
    checks.push({
      id: 'l4_say',
      label: 'Memberi peringatan/pesan dengan [Ucapkan Teks]',
      passed: state.spokenTexts.length > 0,
    });
  }

  checks.push({
    id: 'l4_finish',
    label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
    passed: checkFinish(level, state),
  });

  return finalizeChecks(checks, state);
};

// Level 5: Menghindari Rintangan dengan Kondisi (Misi 1: 1 belokan, Misi 2: 2 belokan + 1 bintang, Misi 3: penuh + 2 bintang)
const evaluateLevel5: LevelMissionEvaluator = (level, state, blocks) => {
  const totalStars = level.items.filter((i) => i.kind === 'star').length;
  const collectedStars = countCollectedByKind(level, state, 'star');
  const ifElseUsedWithObstacle =
    state.usedIfElse &&
    state.checkedObstacleCondition &&
    state.triggeredIfTrueCount >= 1 &&
    state.triggeredIfFalseCount >= 1;

  const checks: MissionCheckResult[] = [
    {
      id: 'l5_loop',
      label: 'Menggunakan blok [Ulangi N kali] sebagai penggerak utama',
      passed: !state.usedTeleport && state.usedLoop && blocks.length <= 2,
    },
    {
      id: 'l5_ifelse',
      label: 'Percabangan [Jika rintangan maka ... Sebaliknya ...] aktif di kedua cabang',
      passed: ifElseUsedWithObstacle,
    },
  ];

  if (totalStars > 0) {
    checks.push({
      id: 'l5_stars',
      label: `Mengumpulkan bintang aman tanpa menabrak (${collectedStars}/${totalStars})`,
      passed: collectedStars >= totalStars,
    });
  }

  checks.push({
    id: 'l5_finish',
    label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
    passed: checkFinish(level, state),
  });

  return finalizeChecks(checks, state);
};

// Level 6: Mengumpulkan Koin & Variabel Skor (Misi 1: 2 koin lurus, Misi 2: 3 koin lurus, Misi 3: 3 koin + belok)
const evaluateLevel6: LevelMissionEvaluator = (level, state) => {
  const coins = countCollectedByKind(level, state, 'coin');
  const skor = state.variables.skor ?? 0;
  const initZero =
    state.initializedVariables.includes('skor') && state.initialVariableValues.skor === 0;
  const positiveChanges = (state.changedVariables.skor ?? []).filter((d) => d > 0).length;
  const minCoins = level.goals.minCoins ?? 3;

  return finalizeChecks(
    [
      {
        id: 'l6_init',
        label: 'Mengatur awal [Set Skor ke 0] lalu menambahkannya tiap koin',
        passed: initZero && positiveChanges >= minCoins && state.usedLoop,
      },
      {
        id: 'l6_coins',
        label: `Mengumpulkan minimal ${minCoins} koin (${coins}/${minCoins})`,
        passed: !state.usedTeleport && coins >= minCoins,
      },
      {
        id: 'l6_skor',
        label: `Nilai variabel Skor sesuai koin (Skor = ${skor})`,
        passed: skor >= minCoins && skor === coins,
      },
      {
        id: 'l6_finish',
        label: `Mencapai garis Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
        passed: checkFinish(level, state),
      },
    ],
    state
  );
};

// Level 7: Hitung Mundur & Variabel Timer (Misi 1: timer saja, Misi 2: 3 langkah + cek waktu, Misi 3: 4 langkah + cek waktu)
const evaluateLevel7: LevelMissionEvaluator = (level, state) => {
  const initVal = state.initialVariableValues.waktu;
  const initWaktuValid =
    state.initializedVariables.includes('waktu') && initVal !== undefined && initVal > 0 && initVal <= 15;
  const decrementCount = (state.changedVariables.waktu ?? []).filter((d) => d < 0).length;
  const currentWaktu = state.variables.waktu ?? 0;
  const targets = countCollectedByKind(level, state, 'target');
  const minTargets = level.goals.minTargets ?? 1;

  const checks: MissionCheckResult[] = [
    {
      id: 'l7_timer_setup',
      label: 'Mengatur variabel Waktu awal (1–15) & hitung mundur (-1) dengan jeda [Tunggu]',
      passed: initWaktuValid && decrementCount >= 3 && state.usedWaitCount >= 3,
    },
    {
      id: 'l7_target_before_zero',
      label: `Mengambil target & sampai Finish sebelum waktu habis (Sisa waktu: ${currentWaktu})`,
      passed: !state.usedTeleport && targets >= minTargets && checkFinish(level, state) && currentWaktu > 0,
    },
  ];

  if (level.goals.requireTimerCheck) {
    checks.push({
      id: 'l7_timer_check',
      label: 'Mengecek kondisi variabel Waktu dan mengucapkan status menang/gagal setelah cek',
      passed: state.checkedTimerCondition && state.saidAfterTimerCheck,
    });
  }

  return finalizeChecks(checks, state);
};

// Level 8: Mini-Game Tangkap Target (Misi 1: 1 target, Misi 2: 2 target, Misi 3: 3 target)
const evaluateLevel8: LevelMissionEvaluator = (level, state) => {
  const targets = countCollectedByKind(level, state, 'target');
  const minTargets = level.goals.minTargets ?? 3;
  const skor = state.variables.skor ?? 0;
  const minSkor = level.goals.requireVariable?.minValue ?? minTargets * 10;
  const initZero =
    state.initializedVariables.includes('skor') && state.initialVariableValues.skor === 0;
  const positiveChanges = (state.changedVariables.skor ?? []).filter((d) => d > 0).length;

  return finalizeChecks(
    [
      {
        id: 'l8_teleport',
        label: 'Menggunakan blok [Gerak ke posisi X, Y]',
        passed: state.usedTeleport,
      },
      {
        id: 'l8_condition',
        label: `Mendeteksi [Jika menyentuh target] pada setiap target (${state.triggeredTargetConditionCount}/${minTargets})`,
        passed: state.triggeredTargetConditionCount >= minTargets,
      },
      {
        id: 'l8_targets',
        label: `Menangkap seluruh target (${targets}/${minTargets})`,
        passed: targets >= minTargets,
      },
      {
        id: 'l8_skor',
        label: `Set Skor ke 0 dan ubah Skor tiap tangkap target (Skor: ${skor}/${minSkor})`,
        passed: initZero && positiveChanges >= minTargets && skor >= minSkor,
      },
    ],
    state
  );
};

// Level 9: Logika Gabungan (Misi 1: Loop + koin + pesan, Misi 2: +1 sensor warna, Misi 3: penuh 3 koin & 2 warna)
const evaluateLevel9: LevelMissionEvaluator = (level, state) => {
  const coins = countCollectedByKind(level, state, 'coin');
  const minCoins = level.goals.minCoins ?? 3;
  const skor = state.variables.skor ?? 0;
  const initZero =
    state.initializedVariables.includes('skor') && state.initialVariableValues.skor === 0;
  const positiveChanges = (state.changedVariables.skor ?? []).filter((d) => d > 0).length;
  const requiresColor = level.colorTiles.length > 0;

  return finalizeChecks(
    [
      {
        id: 'l9_combo',
        label: requiresColor
          ? 'Menggabungkan [Ulangi], sensor kondisi/warna aktif, dan [Set Skor ke 0]'
          : 'Menggabungkan [Ulangi], kondisi koin, dan [Set Skor ke 0]',
        passed:
          !state.usedTeleport &&
          state.usedLoop &&
          state.usedCondition &&
          (!requiresColor || (state.usedColorCondition && state.triggeredColorCondition)) &&
          initZero &&
          positiveChanges >= minCoins,
      },
      {
        id: 'l9_coins_skor',
        label: `Mengumpulkan ${minCoins} koin dan Skor = ${skor} (>= ${minCoins})`,
        passed: coins >= minCoins && skor >= minCoins,
      },
      {
        id: 'l9_say',
        label: 'Menampilkan pesan akhir dengan [Ucapkan Teks]',
        passed: state.spokenTexts.length > 0,
      },
      {
        id: 'l9_finish',
        label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
        passed: checkFinish(level, state),
      },
    ],
    state
  );
};

// Level 10: Proyek Mini Interaktif & Milestone ke Scratch (Misi 1: 1 warna/koin, Misi 2: 2 warna/koin, Misi 3: labirin akhir)
const evaluateLevel10: LevelMissionEvaluator = (level, state) => {
  const mission = level.activeMissionNumber ?? 3;
  const coins = countCollectedByKind(level, state, 'coin');
  const minCoins = level.goals.minCoins ?? 3;
  const skor = state.variables.skor ?? 0;
  const initZero =
    state.initializedVariables.includes('skor') && state.initialVariableValues.skor === 0;
  const positiveChanges = (state.changedVariables.skor ?? []).filter((d) => d > 0).length;
  const minColorTriggers = mission === 1 ? 1 : 2;

  return finalizeChecks(
    [
      {
        id: 'l10_logic',
        label: `Menggunakan [Ulangi], deteksi warna (>= ${minColorTriggers} warna), dan [Set Skor ke 0]`,
        passed:
          !state.usedTeleport &&
          state.usedLoop &&
          state.usedCondition &&
          state.triggeredColorTiles.length >= minColorTriggers &&
          initZero &&
          positiveChanges >= minCoins,
      },
      {
        id: 'l10_coins',
        label: `Mengumpulkan ${minCoins} koin dengan variabel Skor >= ${minCoins} (Skor: ${skor})`,
        passed: coins >= minCoins && skor >= minCoins,
      },
      {
        id: 'l10_message',
        label: 'Menampilkan pesan akhir proyek dengan [Ucapkan Teks]',
        passed: state.spokenTexts.length > 0,
      },
      {
        id: 'l10_finish',
        label: `Mencapai Bendera Finish (${level.finishPos?.x}, ${level.finishPos?.y})`,
        passed: checkFinish(level, state),
      },
    ],
    state
  );
};

// Fallback generic evaluator for future Level 11-20
export const evaluateGenericLevel: LevelMissionEvaluator = (level, state) => {
  const checks: MissionCheckResult[] = [];
  if (level.goals.reachFinish && level.finishPos) {
    checks.push({
      id: 'finish',
      label: `Mencapai Bendera Finish (${level.finishPos.x}, ${level.finishPos.y})`,
      passed: checkFinish(level, state),
    });
  }
  if (level.goals.requireVariable) {
    const val = state.variables[level.goals.requireVariable.name] ?? 0;
    checks.push({
      id: 'var',
      label: `Variabel ${level.goals.requireVariable.name} >= ${level.goals.requireVariable.minValue}`,
      passed: val >= level.goals.requireVariable.minValue,
    });
  }
  return finalizeChecks(checks, state);
};

const LEVEL_EVALUATORS: Record<number, LevelMissionEvaluator> = {
  1: evaluateLevel1,
  2: evaluateLevel2,
  3: evaluateLevel3,
  4: evaluateLevel4,
  5: evaluateLevel5,
  6: evaluateLevel6,
  7: evaluateLevel7,
  8: evaluateLevel8,
  9: evaluateLevel9,
  10: evaluateLevel10,
};

export function registerLevelEvaluator(levelId: number, evaluator: LevelMissionEvaluator): void {
  LEVEL_EVALUATORS[levelId] = evaluator;
}

export function evaluateMissionByLevel(
  level: LevelDefinition,
  state: RuntimeSpriteState,
  blocks: BlockInstance[]
): MissionEvaluationOutput {
  const evaluator = LEVEL_EVALUATORS[level.id] ?? evaluateGenericLevel;
  return evaluator(level, state, blocks);
}
