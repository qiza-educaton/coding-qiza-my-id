export type BackdropId = 'meadow' | 'space' | 'ocean' | 'arena' | 'night_city';

export type SpriteCharacterKind =
  | 'robot'
  | 'rocket'
  | 'cat'
  | 'coin'
  | 'star'
  | 'meteor'
  | 'alien'
  | 'laser'
  | 'trophy';

export type SpriteRole = 'player' | 'collectible' | 'enemy' | 'projectile' | 'goal';

export type GameKeyName = 'up' | 'down' | 'left' | 'right' | 'space';

export type GameBlockCategory =
  | 'kejadian'
  | 'gerak'
  | 'tampilan_suara'
  | 'kontrol'
  | 'skor_nyawa';

export type GameBlockType =
  // Kejadian (Events)
  | 'on_start'
  | 'on_key'
  // Gerak (Motion)
  | 'move_steps'
  | 'change_x'
  | 'change_y'
  | 'point_dir'
  | 'turn_deg'
  | 'go_to_xy'
  | 'go_to_random'
  | 'go_to_sprite'
  | 'bounce_edge'
  // Tampilan & Suara
  | 'say_msg'
  | 'play_sfx'
  | 'show_sprite'
  | 'hide_sprite'
  // Kontrol
  | 'forever'
  | 'repeat_times'
  | 'wait_sec'
  | 'if_touching'
  | 'if_score_reach'
  // Skor & Nyawa
  | 'change_score'
  | 'set_score'
  | 'change_lives'
  | 'win_game'
  | 'game_over';

export type GameParamValue = string | number;

export interface GameBlockParamDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'select';
  defaultValue: GameParamValue;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
}

export interface GameBlockDefinition {
  type: GameBlockType;
  category: GameBlockCategory;
  label: string;
  template: string;
  isContainer?: boolean;
  isHatBlock?: boolean;
  params: GameBlockParamDef[];
}

export interface GameBlockInstance {
  id: string;
  type: GameBlockType;
  params: Record<string, GameParamValue>;
  children?: GameBlockInstance[];
}

export interface GameSpriteConfig {
  id: string;
  name: string;
  kind: SpriteCharacterKind;
  role: SpriteRole;
  x: number;
  y: number;
  dir: 0 | 90 | 180 | 270;
  visible: boolean;
  scripts: GameBlockInstance[];
}

export interface GameProjectData {
  id?: string;
  title: string;
  templateId: string;
  backdrop: BackdropId;
  initialLives: number;
  sprites: GameSpriteConfig[];
  updatedAt?: string;
}

export interface SavedGameSummary {
  id: string;
  title: string;
  templateId: string;
  backdrop: BackdropId;
  spriteCount: number;
  updatedAt: string;
  project: GameProjectData;
}

export interface GameTemplateDefinition {
  id: string;
  title: string;
  subtitle: string;
  tier: 'pro_included' | 'premium_credit';
  creditCost: number;
  backdrop: BackdropId;
  accentColor: string;
  project: GameProjectData;
}

export interface RuntimeGameSprite {
  id: string;
  name: string;
  kind: SpriteCharacterKind;
  role: SpriteRole;
  x: number;
  y: number;
  dir: 0 | 90 | 180 | 270;
  visible: boolean;
  speech?: string;
  speechUntil?: number;
}

export interface GameRuntimeState {
  status: 'idle' | 'playing' | 'won' | 'gameover';
  statusMessage?: string;
  score: number;
  lives: number;
  sprites: RuntimeGameSprite[];
}
