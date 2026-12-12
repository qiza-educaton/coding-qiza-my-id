import { playBlockSound } from './soundEffects';
import type {
  GameBlockInstance,
  GameKeyName,
  GameProjectData,
  GameRuntimeState,
  RuntimeGameSprite,
} from '../types/gameStudio';

export const STAGE_WIDTH = 360;
export const STAGE_HEIGHT = 260;
const STAGE_PADDING = 22;
const COLLISION_DISTANCE = 30;

export function createInitialGameRuntimeState(project: GameProjectData): GameRuntimeState {
  return {
    status: 'idle',
    score: 0,
    lives: project.initialLives || 3,
    sprites: project.sprites.map((sp) => ({
      id: sp.id,
      name: sp.name,
      kind: sp.kind,
      role: sp.role,
      x: sp.x,
      y: sp.y,
      dir: sp.dir,
      visible: sp.visible,
    })),
  };
}

function clampPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(STAGE_PADDING, Math.min(STAGE_WIDTH - STAGE_PADDING, x)),
    y: Math.max(STAGE_PADDING, Math.min(STAGE_HEIGHT - STAGE_PADDING, y)),
  };
}

function isSpriteTouchingTarget(
  self: RuntimeGameSprite,
  target: string,
  allSprites: RuntimeGameSprite[]
): boolean {
  if (!self.visible) return false;
  return allSprites.some((other) => {
    if (other.id === self.id || !other.visible) return false;
    const matchesTarget =
      other.id === target || other.role === target || other.kind === target;
    if (!matchesTarget) return false;
    const dist = Math.hypot(self.x - other.x, self.y - other.y);
    return dist < COLLISION_DISTANCE;
  });
}

function findTargetSprite(
  self: RuntimeGameSprite,
  target: string,
  allSprites: RuntimeGameSprite[]
): RuntimeGameSprite | undefined {
  return allSprites.find(
    (other) =>
      other.id !== self.id &&
      (other.id === target || other.role === target || other.kind === target)
  );
}

export class GameEngineSession {
  private project: GameProjectData;
  private state: GameRuntimeState;
  private muted: boolean;
  private onChange: (state: GameRuntimeState) => void;
  private pressedKeys = new Set<GameKeyName>();
  private running = false;
  private runToken = 0;
  private tickTimer: number | null = null;
  private activeTasks = new Set<string>();
  private touchCooldowns = new Map<string, number>();

  constructor(
    project: GameProjectData,
    muted: boolean,
    onChange: (state: GameRuntimeState) => void
  ) {
    this.project = project;
    this.muted = muted;
    this.onChange = onChange;
    this.state = createInitialGameRuntimeState(project);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public setKeyPressed(key: GameKeyName, down: boolean): void {
    if (down) {
      this.pressedKeys.add(key);
    } else {
      this.pressedKeys.delete(key);
    }
  }

  public start(): void {
    this.stop();
    this.runToken += 1;
    const currentRunToken = this.runToken;
    this.running = true;
    this.activeTasks.clear();
    this.touchCooldowns.clear();
    this.state = {
      ...createInitialGameRuntimeState(this.project),
      status: 'playing',
    };
    this.emit();

    // Launch all on_start hat blocks concurrently
    for (const spConfig of this.project.sprites) {
      const startHats = spConfig.scripts.filter((blk) => blk.type === 'on_start');
      for (const hat of startHats) {
        void this.executeBlockList(
          hat.children ?? [],
          spConfig.id,
          currentRunToken,
          `${spConfig.id}:${hat.id}`
        );
      }
      // Also run any loose non-hat blocks on start so beginners don't get stuck
      const looseBlocks = spConfig.scripts.filter(
        (blk) => blk.type !== 'on_start' && blk.type !== 'on_key'
      );
      if (looseBlocks.length > 0) {
        void this.executeBlockList(
          looseBlocks,
          spConfig.id,
          currentRunToken,
          `${spConfig.id}:loose`
        );
      }
    }

    // Input polling tick (~25 FPS) for responsive keyboard + D-pad controls
    this.tickTimer = window.setInterval(() => {
      if (!this.running || this.runToken !== currentRunToken || this.state.status !== 'playing') {
        return;
      }

      // Clear expired speech bubbles
      const now = Date.now();
      let dirty = false;
      for (const sp of this.state.sprites) {
        if (sp.speech && sp.speechUntil && now > sp.speechUntil) {
          sp.speech = undefined;
          sp.speechUntil = undefined;
          dirty = true;
        }
      }
      if (dirty) this.emit();

      // Trigger active key hat blocks
      if (this.pressedKeys.size === 0) return;
      for (const spConfig of this.project.sprites) {
        const keyHats = spConfig.scripts.filter((blk) => blk.type === 'on_key');
        for (const hat of keyHats) {
          const keyName = String(hat.params.key || 'right') as GameKeyName;
          if (!this.pressedKeys.has(keyName)) continue;
          const taskKey = `${spConfig.id}:${hat.id}`;
          if (this.activeTasks.has(taskKey)) continue;
          this.activeTasks.add(taskKey);
          void this.executeBlockList(hat.children ?? [], spConfig.id, currentRunToken, taskKey).finally(
            () => {
              this.activeTasks.delete(taskKey);
            }
          );
        }
      }
    }, 45);
  }

  public stop(): void {
    this.running = false;
    this.runToken += 1;
    this.pressedKeys.clear();
    if (this.tickTimer !== null) {
      window.clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.state.status === 'playing') {
      this.state = { ...this.state, status: 'idle' };
      this.emit();
    }
  }

  public reset(): void {
    this.stop();
    this.state = createInitialGameRuntimeState(this.project);
    this.emit();
  }

  private emit(): void {
    this.onChange({
      ...this.state,
      sprites: this.state.sprites.map((s) => ({ ...s })),
    });
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  private async executeBlockList(
    blocks: GameBlockInstance[],
    spriteId: string,
    token: number,
    scopeKey: string
  ): Promise<void> {
    for (const blk of blocks) {
      if (!this.running || this.runToken !== token || this.state.status !== 'playing') {
        return;
      }
      await this.executeSingleBlock(blk, spriteId, token, scopeKey);
    }
  }

  private async executeSingleBlock(
    blk: GameBlockInstance,
    spriteId: string,
    token: number,
    scopeKey: string
  ): Promise<void> {
    if (!this.running || this.runToken !== token || this.state.status !== 'playing') return;
    const sp = this.state.sprites.find((s) => s.id === spriteId);
    if (!sp) return;

    switch (blk.type) {
      case 'move_steps': {
        const steps = Number(blk.params.steps ?? 6);
        const rad = (sp.dir * Math.PI) / 180;
        sp.x += Math.round(Math.cos(rad) * steps);
        sp.y += Math.round(Math.sin(rad) * steps);
        this.emit();
        break;
      }
      case 'change_x': {
        const dx = Number(blk.params.dx ?? 8);
        const clamped = clampPosition(sp.x + dx, sp.y);
        sp.x = clamped.x;
        this.emit();
        break;
      }
      case 'change_y': {
        const dy = Number(blk.params.dy ?? -8);
        const clamped = clampPosition(sp.x, sp.y + dy);
        sp.y = clamped.y;
        this.emit();
        break;
      }
      case 'point_dir': {
        const d = Number(blk.params.dir ?? 0);
        if (d === 0 || d === 90 || d === 180 || d === 270) {
          sp.dir = d;
        }
        this.emit();
        break;
      }
      case 'turn_deg': {
        const deg = Number(blk.params.deg ?? 90);
        const nextDir = (((sp.dir + deg) % 360) + 360) % 360;
        if (nextDir === 0 || nextDir === 90 || nextDir === 180 || nextDir === 270) {
          sp.dir = nextDir;
        }
        this.emit();
        break;
      }
      case 'go_to_xy': {
        const clamped = clampPosition(Number(blk.params.x ?? 180), Number(blk.params.y ?? 130));
        sp.x = clamped.x;
        sp.y = clamped.y;
        this.emit();
        break;
      }
      case 'go_to_random': {
        sp.x = Math.round(STAGE_PADDING + Math.random() * (STAGE_WIDTH - STAGE_PADDING * 2));
        sp.y = Math.round(STAGE_PADDING + Math.random() * (STAGE_HEIGHT - STAGE_PADDING * 2));
        this.emit();
        break;
      }
      case 'go_to_sprite': {
        const target = String(blk.params.target ?? 'player');
        const other = findTargetSprite(sp, target, this.state.sprites);
        if (other) {
          sp.x = other.x;
          sp.y = other.y;
          this.emit();
        }
        break;
      }
      case 'bounce_edge': {
        let bounced = false;
        if (sp.x <= STAGE_PADDING) {
          sp.x = STAGE_PADDING;
          if (sp.dir === 180) sp.dir = 0;
          bounced = true;
        } else if (sp.x >= STAGE_WIDTH - STAGE_PADDING) {
          sp.x = STAGE_WIDTH - STAGE_PADDING;
          if (sp.dir === 0) sp.dir = 180;
          bounced = true;
        }
        if (sp.y <= STAGE_PADDING) {
          sp.y = STAGE_PADDING;
          if (sp.dir === 270) sp.dir = 90;
          bounced = true;
        } else if (sp.y >= STAGE_HEIGHT - STAGE_PADDING) {
          sp.y = STAGE_HEIGHT - STAGE_PADDING;
          if (sp.dir === 90) sp.dir = 270;
          bounced = true;
        }
        if (bounced) this.emit();
        break;
      }
      case 'say_msg': {
        sp.speech = String(blk.params.text ?? 'Halo!').slice(0, 32);
        sp.speechUntil = Date.now() + 1400;
        this.emit();
        break;
      }
      case 'play_sfx': {
        const sfx = String(blk.params.sound ?? 'koin');
        if (sfx === 'koin') playBlockSound('koin', this.muted);
        else if (sfx === 'melompat') playBlockSound('melompat', this.muted);
        else if (sfx === 'meow') playBlockSound('meow', this.muted);
        else if (sfx === 'menang') playBlockSound('menang', this.muted);
        else playBlockSound('gagal', this.muted);
        break;
      }
      case 'show_sprite': {
        sp.visible = true;
        this.emit();
        break;
      }
      case 'hide_sprite': {
        sp.visible = false;
        this.emit();
        break;
      }
      case 'wait_sec': {
        const sec = Math.max(0.05, Math.min(5, Number(blk.params.sec ?? 0.25)));
        await this.sleep(sec * 1000);
        break;
      }
      case 'forever': {
        let guard = 0;
        while (
          this.running &&
          this.runToken === token &&
          this.state.status === 'playing' &&
          guard < 25000
        ) {
          await this.executeBlockList(blk.children ?? [], spriteId, token, `${scopeKey}:forever`);
          await this.sleep(45);
          guard += 1;
        }
        break;
      }
      case 'repeat_times': {
        const times = Math.max(1, Math.min(50, Number(blk.params.times ?? 4)));
        for (let i = 0; i < times; i += 1) {
          if (!this.running || this.runToken !== token || this.state.status !== 'playing') return;
          await this.executeBlockList(blk.children ?? [], spriteId, token, `${scopeKey}:rep`);
          await this.sleep(45);
        }
        break;
      }
      case 'if_touching': {
        const target = String(blk.params.target ?? 'player');
        const cooldownKey = `${spriteId}:${blk.id}:${target}`;
        const now = Date.now();
        const readyAt = this.touchCooldowns.get(cooldownKey) ?? 0;
        if (now >= readyAt && isSpriteTouchingTarget(sp, target, this.state.sprites)) {
          this.touchCooldowns.set(cooldownKey, now + 380);
          await this.executeBlockList(blk.children ?? [], spriteId, token, `${scopeKey}:touch`);
        }
        break;
      }
      case 'if_score_reach': {
        const targetScore = Number(blk.params.target ?? 50);
        if (this.state.score >= targetScore) {
          await this.executeBlockList(blk.children ?? [], spriteId, token, `${scopeKey}:score`);
        }
        break;
      }
      case 'change_score': {
        this.state.score += Number(blk.params.delta ?? 10);
        this.emit();
        break;
      }
      case 'set_score': {
        this.state.score = Number(blk.params.value ?? 0);
        this.emit();
        break;
      }
      case 'change_lives': {
        this.state.lives = Math.max(0, this.state.lives + Number(blk.params.delta ?? -1));
        if (this.state.lives <= 0) {
          this.state.status = 'gameover';
          this.state.statusMessage = 'Nyawa Habis! Coba Lagi!';
          playBlockSound('gagal', this.muted);
          this.stop();
          this.emit();
          return;
        }
        this.emit();
        break;
      }
      case 'win_game': {
        this.state.status = 'won';
        this.state.statusMessage = String(blk.params.text ?? 'Kamu Menang!');
        this.running = false;
        this.runToken += 1;
        this.pressedKeys.clear();
        if (this.tickTimer !== null) {
          window.clearInterval(this.tickTimer);
          this.tickTimer = null;
        }
        this.emit();
        break;
      }
      case 'game_over': {
        this.state.status = 'gameover';
        this.state.statusMessage = String(blk.params.text ?? 'Game Over!');
        this.running = false;
        this.runToken += 1;
        this.pressedKeys.clear();
        if (this.tickTimer !== null) {
          window.clearInterval(this.tickTimer);
          this.tickTimer = null;
        }
        this.emit();
        break;
      }
    }
  }
}
