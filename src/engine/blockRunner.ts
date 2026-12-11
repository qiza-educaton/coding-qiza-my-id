import type {
  BlockInstance,
  BlockType,
  ConditionType,
  CostumeType,
  Direction,
  GridPoint,
  LevelDefinition,
  RuntimeSpriteState,
  SoundType,
  TileColor,
} from '../types/blocks';
import { evaluateMissionByLevel, type MissionEvaluationOutput } from './missionEvaluators';
import { playBlockSound } from './soundEffects';

export interface ExecutionCallbacks {
  onStateChange: (state: RuntimeSpriteState) => void;
  onActiveBlock: (blockId: string | null) => void;
  onLog?: (message: string) => void;
}

export interface ExecutionContext {
  level: LevelDefinition;
  state: RuntimeSpriteState;
  muted: boolean;
  isCancelled: () => boolean;
  callbacks: ExecutionCallbacks;
}

export type BlockExecutor = (block: BlockInstance, ctx: ExecutionContext) => Promise<void>;

const MAX_EXECUTION_STEPS = 240;

export function createInitialRuntimeState(level: LevelDefinition): RuntimeSpriteState {
  return {
    x: level.startPos.x,
    y: level.startPos.y,
    dir: level.startDir,
    costume: 'normal',
    speech: null,
    trail: [{ x: level.startPos.x, y: level.startPos.y }],
    collectedItemIds: [],
    visitedSpotlights: [],
    visitedColorTiles: [],
    variables: {},
    initializedVariables: [],
    initialVariableValues: {},
    changedVariables: {},
    spokenTexts: [],
    playedSounds: [],
    usedWaitCount: 0,
    usedLoop: false,
    usedCondition: false,
    usedIfElse: false,
    usedColorCondition: false,
    triggeredColorCondition: false,
    triggeredColorTiles: [],
    triggeredIfTrueCount: 0,
    triggeredIfFalseCount: 0,
    checkedObstacleCondition: false,
    triggeredTargetCondition: false,
    triggeredTargetConditionCount: 0,
    checkedTimerCondition: false,
    saidAfterTimerCheck: false,
    usedTeleport: false,
    hadManualTurn: false,
    broadcastLog: [],
    clones: [],
    lists: {},
    hitObstacle: false,
    outOfBounds: false,
    stepCount: 0,
  };
}

function getDeltaFromDir(dir: Direction): GridPoint {
  switch (dir) {
    case 0:
      return { x: 1, y: 0 };
    case 90:
      return { x: 0, y: 1 };
    case 180:
      return { x: -1, y: 0 };
    case 270:
      return { x: 0, y: -1 };
  }
}

function isObstacleAt(level: LevelDefinition, x: number, y: number): boolean {
  return level.obstacles.some((o) => o.x === x && o.y === y);
}

function isInsideGrid(level: LevelDefinition, x: number, y: number): boolean {
  return x >= 0 && x < level.gridCols && y >= 0 && y < level.gridRows;
}

function sleep(ms: number, isCancelled: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (isCancelled() || Date.now() - start >= ms) {
        clearInterval(timer);
        resolve();
      }
    }, 30);
  });
}

function collectTileInteractions(ctx: ExecutionContext): void {
  const { level, state } = ctx;
  for (const item of level.items) {
    if (item.x === state.x && item.y === state.y) {
      if (
        (item.kind === 'coin' || item.kind === 'target' || item.kind === 'star') &&
        !state.collectedItemIds.includes(item.id)
      ) {
        state.collectedItemIds = [...state.collectedItemIds, item.id];
        playBlockSound('koin', ctx.muted);
        const label =
          item.kind === 'coin' ? 'Koin emas' : item.kind === 'target' ? 'Target' : 'Bintang';
        ctx.callbacks.onLog?.(`${label} terkumpul! (${state.collectedItemIds.length})`);
      }
      if (item.kind === 'spotlight' && !state.visitedSpotlights.includes(item.id)) {
        state.visitedSpotlights = [...state.visitedSpotlights, item.id];
      }
    }
  }

  const colorTile = level.colorTiles?.find((t) => t.x === state.x && t.y === state.y);
  if (colorTile && !state.visitedColorTiles.includes(colorTile.color)) {
    state.visitedColorTiles = [...state.visitedColorTiles, colorTile.color];
  }
}

function evaluateCondition(condition: ConditionType, ctx: ExecutionContext): boolean {
  const { level, state } = ctx;
  if (condition === 'ada_rintangan_depan' || condition === 'menyentuh_rintangan') {
    state.checkedObstacleCondition = true;
    const delta = getDeltaFromDir(state.dir);
    const nx = state.x + delta.x;
    const ny = state.y + delta.y;
    return !isInsideGrid(level, nx, ny) || isObstacleAt(level, nx, ny);
  }
  if (condition === 'menyentuh_koin') {
    return level.items.some((item) => item.kind === 'coin' && item.x === state.x && item.y === state.y);
  }
  if (condition === 'menyentuh_target') {
    const hit = level.items.some((item) => item.kind === 'target' && item.x === state.x && item.y === state.y);
    if (hit) {
      state.triggeredTargetCondition = true;
      state.triggeredTargetConditionCount += 1;
    }
    return hit;
  }
  if (condition === 'di_atas_bintang') {
    return level.items.some((item) => item.kind === 'star' && item.x === state.x && item.y === state.y);
  }
  if (condition === 'di_atas_finish') {
    return Boolean(level.finishPos && state.x === level.finishPos.x && state.y === level.finishPos.y);
  }
  if (condition === 'waktu_sama_dengan_0') {
    state.checkedTimerCondition = true;
    return (state.variables.waktu ?? 0) === 0;
  }
  if (condition === 'waktu_lebih_dari_0') {
    state.checkedTimerCondition = true;
    return (state.variables.waktu ?? 0) > 0;
  }
  if (condition === 'skor_lebih_dari_0') {
    return (state.variables.skor ?? 0) > 0;
  }
  return false;
}

const BLOCK_EXECUTORS: Partial<Record<BlockType, BlockExecutor>> = {
  maju: async (block, ctx) => {
    const rawSteps = Number(block.params.steps ?? 1);
    const steps = Math.max(1, Math.min(12, Number.isFinite(rawSteps) ? Math.floor(rawSteps) : 1));
    for (let i = 0; i < steps; i++) {
      if (ctx.isCancelled() || ctx.state.hitObstacle || ctx.state.outOfBounds) return;
      const delta = getDeltaFromDir(ctx.state.dir);
      const nx = ctx.state.x + delta.x;
      const ny = ctx.state.y + delta.y;

      if (!isInsideGrid(ctx.level, nx, ny)) {
        ctx.state.outOfBounds = true;
        playBlockSound('tabrak', ctx.muted);
        ctx.callbacks.onStateChange({ ...ctx.state });
        ctx.callbacks.onLog?.('Ups! Karakter keluar dari batas arena.');
        return;
      }

      if (isObstacleAt(ctx.level, nx, ny)) {
        ctx.state.hitObstacle = true;
        playBlockSound('tabrak', ctx.muted);
        ctx.callbacks.onStateChange({ ...ctx.state });
        ctx.callbacks.onLog?.('Ups! Karakter menabrak rintangan batu.');
        return;
      }

      ctx.state.x = nx;
      ctx.state.y = ny;
      ctx.state.trail = [...ctx.state.trail, { x: nx, y: ny }];
      playBlockSound('langkah', ctx.muted);
      collectTileInteractions(ctx);
      ctx.callbacks.onStateChange({ ...ctx.state });
      await sleep(220, ctx.isCancelled);
    }
  },

  putar_kanan: async (block, ctx) => {
    const deg = Number(block.params.deg ?? 90);
    const normalized = Number.isFinite(deg) ? deg : 90;
    ctx.state.dir = (((ctx.state.dir + normalized) % 360 + 360) % 360) as Direction;
    ctx.state.hadManualTurn = true;
    playBlockSound('belok', ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(160, ctx.isCancelled);
  },

  putar_kiri: async (block, ctx) => {
    const deg = Number(block.params.deg ?? 90);
    const normalized = Number.isFinite(deg) ? deg : 90;
    ctx.state.dir = (((ctx.state.dir - normalized) % 360 + 360) % 360) as Direction;
    ctx.state.hadManualTurn = true;
    playBlockSound('belok', ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(160, ctx.isCancelled);
  },

  hadap_arah: async (block, ctx) => {
    const dir = Number(block.params.dir ?? 0);
    if (dir === 0 || dir === 90 || dir === 180 || dir === 270) {
      ctx.state.dir = dir;
      ctx.state.hadManualTurn = true;
      playBlockSound('belok', ctx.muted);
    }
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(160, ctx.isCancelled);
  },

  ke_posisi: async (block, ctx) => {
    const tx = Math.max(0, Math.min(ctx.level.gridCols - 1, Math.floor(Number(block.params.x ?? 0))));
    const ty = Math.max(0, Math.min(ctx.level.gridRows - 1, Math.floor(Number(block.params.y ?? 0))));
    if (isObstacleAt(ctx.level, tx, ty)) {
      ctx.state.hitObstacle = true;
      playBlockSound('tabrak', ctx.muted);
      ctx.callbacks.onStateChange({ ...ctx.state });
      return;
    }
    ctx.state.usedTeleport = true;
    ctx.state.x = tx;
    ctx.state.y = ty;
    ctx.state.trail = [...ctx.state.trail, { x: tx, y: ty }];
    playBlockSound('melompat', ctx.muted);
    collectTileInteractions(ctx);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(240, ctx.isCancelled);
  },

  katakan: async (block, ctx) => {
    const text = String(block.params.text ?? 'Sampai!').slice(0, 60);
    const sec = Math.max(0.4, Math.min(4, Number(block.params.sec ?? 1)));
    ctx.state.speech = text;
    ctx.state.spokenTexts = [...ctx.state.spokenTexts, text];
    if (ctx.state.checkedTimerCondition) {
      ctx.state.saidAfterTimerCheck = true;
    }
    playBlockSound('bicara', ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(sec * 650, ctx.isCancelled);
    if (!ctx.isCancelled()) {
      ctx.state.speech = null;
      ctx.callbacks.onStateChange({ ...ctx.state });
    }
  },

  ganti_kostum: async (block, ctx) => {
    const costume = String(block.params.costume ?? 'juara') as CostumeType;
    ctx.state.costume = costume;
    playBlockSound('kostum', ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(180, ctx.isCancelled);
  },

  mainkan_suara: async (block, ctx) => {
    const sound = String(block.params.sound ?? 'koin') as SoundType;
    ctx.state.playedSounds = [...ctx.state.playedSounds, sound];
    playBlockSound(sound, ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(220, ctx.isCancelled);
  },

  tunggu: async (block, ctx) => {
    const sec = Math.max(0.2, Math.min(3, Number(block.params.sec ?? 0.5)));
    ctx.state.usedWaitCount += 1;
    playBlockSound('tunggu', ctx.muted);
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(sec * 550, ctx.isCancelled);
  },

  ulangi: async (block, ctx) => {
    const rawTimes = Number(block.params.times ?? 1);
    const times = Math.max(1, Math.min(18, Number.isFinite(rawTimes) ? Math.floor(rawTimes) : 1));
    ctx.state.usedLoop = true;
    ctx.callbacks.onStateChange({ ...ctx.state });
    const children = block.children ?? [];
    for (let i = 0; i < times; i++) {
      if (ctx.isCancelled() || ctx.state.hitObstacle || ctx.state.outOfBounds) return;
      await executeBlockList(children, ctx);
    }
  },

  jika_warna: async (block, ctx) => {
    const targetColor = String(block.params.color ?? 'kuning') as TileColor;
    ctx.state.usedColorCondition = true;
    ctx.state.usedCondition = true;
    const tile = ctx.level.colorTiles?.find((t) => t.x === ctx.state.x && t.y === ctx.state.y);
    if (tile && tile.color === targetColor) {
      ctx.state.triggeredColorCondition = true;
      if (!ctx.state.triggeredColorTiles.includes(targetColor)) {
        ctx.state.triggeredColorTiles = [...ctx.state.triggeredColorTiles, targetColor];
      }
      playBlockSound('warna', ctx.muted);
      ctx.callbacks.onLog?.(`Sensor warna mendeteksi petak ${targetColor}!`);
      ctx.callbacks.onStateChange({ ...ctx.state });
      await executeBlockList(block.children ?? [], ctx);
    } else {
      ctx.callbacks.onStateChange({ ...ctx.state });
    }
  },

  jika_maka: async (block, ctx) => {
    const condition = String(block.params.condition ?? 'ada_rintangan_depan') as ConditionType;
    ctx.state.usedCondition = true;
    const result = evaluateCondition(condition, ctx);
    ctx.callbacks.onStateChange({ ...ctx.state });
    if (result) {
      await executeBlockList(block.children ?? [], ctx);
    }
  },

  jika_maka_sebaliknya: async (block, ctx) => {
    const condition = String(block.params.condition ?? 'ada_rintangan_depan') as ConditionType;
    ctx.state.usedCondition = true;
    ctx.state.usedIfElse = true;
    const result = evaluateCondition(condition, ctx);
    ctx.callbacks.onStateChange({ ...ctx.state });
    if (result) {
      ctx.state.triggeredIfTrueCount += 1;
      await executeBlockList(block.children ?? [], ctx);
    } else {
      ctx.state.triggeredIfFalseCount += 1;
      await executeBlockList(block.elseChildren ?? [], ctx);
    }
  },

  atur_variabel: async (block, ctx) => {
    const name = String(block.params.name ?? 'skor');
    const val = Number(block.params.value ?? 0);
    const cleanVal = Number.isFinite(val) ? val : 0;
    ctx.state.variables = {
      ...ctx.state.variables,
      [name]: cleanVal,
    };
    if (!ctx.state.initializedVariables.includes(name)) {
      ctx.state.initializedVariables = [...ctx.state.initializedVariables, name];
      ctx.state.initialVariableValues = {
        ...ctx.state.initialVariableValues,
        [name]: cleanVal,
      };
    }
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(120, ctx.isCancelled);
  },

  ubah_variabel: async (block, ctx) => {
    const name = String(block.params.name ?? 'skor');
    const delta = Number(block.params.delta ?? 1);
    const cleanDelta = Number.isFinite(delta) ? delta : 0;
    const current = ctx.state.variables[name] ?? 0;
    ctx.state.variables = {
      ...ctx.state.variables,
      [name]: current + cleanDelta,
    };
    const prevDeltas = ctx.state.changedVariables[name] ?? [];
    ctx.state.changedVariables = {
      ...ctx.state.changedVariables,
      [name]: [...prevDeltas, cleanDelta],
    };
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(120, ctx.isCancelled);
  },

  // === Extensible Level 11-20 Executors ===
  siarkan_pesan: async (block, ctx) => {
    const msg = String(block.params.msg ?? 'mulai_misi');
    ctx.state.broadcastLog = [...ctx.state.broadcastLog, msg];
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(140, ctx.isCancelled);
  },

  klon_diri: async (_block, ctx) => {
    ctx.state.clones = [...ctx.state.clones, { x: ctx.state.x, y: ctx.state.y }];
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(140, ctx.isCancelled);
  },

  tambah_daftar: async (block, ctx) => {
    const listName = String(block.params.listName ?? 'koleksi');
    const item = String(block.params.item ?? 'Item');
    const existing = ctx.state.lists[listName] ?? [];
    ctx.state.lists = {
      ...ctx.state.lists,
      [listName]: [...existing, item],
    };
    ctx.callbacks.onStateChange({ ...ctx.state });
    await sleep(140, ctx.isCancelled);
  },
};

export function registerBlockExecutor(type: BlockType, executor: BlockExecutor): void {
  BLOCK_EXECUTORS[type] = executor;
}

async function executeBlockList(blocks: BlockInstance[], ctx: ExecutionContext): Promise<void> {
  for (const block of blocks) {
    if (ctx.isCancelled() || ctx.state.hitObstacle || ctx.state.outOfBounds) return;
    if (ctx.state.stepCount >= MAX_EXECUTION_STEPS) {
      ctx.callbacks.onLog?.('Batas maksimum langkah eksekusi tercapai.');
      return;
    }

    ctx.state.stepCount += 1;
    ctx.callbacks.onActiveBlock(block.id);
    const executor = BLOCK_EXECUTORS[block.type];
    if (executor) {
      await executor(block, ctx);
    }
  }
}

export async function runProgram(
  blocks: BlockInstance[],
  level: LevelDefinition,
  muted: boolean,
  isCancelled: () => boolean,
  callbacks: ExecutionCallbacks
): Promise<RuntimeSpriteState> {
  const initialState = createInitialRuntimeState(level);
  callbacks.onStateChange({ ...initialState });

  const ctx: ExecutionContext = {
    level,
    state: initialState,
    muted,
    isCancelled,
    callbacks,
  };

  await sleep(100, isCancelled);
  await executeBlockList(blocks, ctx);
  callbacks.onActiveBlock(null);
  return { ...ctx.state };
}

export function evaluateLevelMission(
  level: LevelDefinition,
  state: RuntimeSpriteState,
  blocks: BlockInstance[] = []
): MissionEvaluationOutput {
  return evaluateMissionByLevel(level, state, blocks);
}
