import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  Crosshair,
  Flag,
  HelpCircle,
  Lightbulb,
  Medal,
  MessageCircle,
  Palette,
  Repeat,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  CostumeType,
  Direction,
  LevelDefinition,
  MissionCheckResult,
  RuntimeSpriteState,
  TileColor,
} from '../types/blocks';

interface StagePanelProps {
  level: LevelDefinition;
  currentMissionNumber: 1 | 2 | 3;
  completedMissions: number[];
  spriteState: RuntimeSpriteState;
  isRunning: boolean;
  missionResult: {
    evaluated: boolean;
    passed: boolean;
    checks: MissionCheckResult[];
    failureReason?: string;
    earnedStars: number;
  };
  muted: boolean;
  onToggleMute: () => void;
  onSelectMission: (missionNumber: 1 | 2 | 3) => void;
  onNextLevel: () => void;
  onOpenScratchBridge: () => void;
  onOpenTutorial: () => void;
  logs: string[];
}

function getColorTileClasses(color: TileColor): string {
  switch (color) {
    case 'kuning':
      return 'bg-yellow-200 border-yellow-400 text-yellow-900';
    case 'merah':
      return 'bg-red-200 border-red-400 text-red-900';
    case 'hijau':
      return 'bg-emerald-200 border-emerald-400 text-emerald-900';
    case 'biru':
      return 'bg-sky-200 border-sky-400 text-sky-900';
  }
}

function QizaBotSprite({
  dir,
  costume,
}: {
  dir: Direction;
  costume: CostumeType;
}) {
  const bodyColor =
    costume === 'juara'
      ? '#F28C38'
      : costume === 'beraksi'
        ? '#2563EB'
        : costume === 'senang'
          ? '#059669'
          : '#1E73BE';

  return (
    <div
      className="relative w-11 h-11 flex items-center justify-center transition-transform duration-200"
      style={{ transform: `rotate(${dir}deg)` }}
    >
      <svg viewBox="0 0 48 48" className="w-10 h-10 drop-shadow-sm" aria-label="Robot QIZA">
        {costume === 'juara' && (
          <path
            d="M14 10 L18 3 L24 8 L30 3 L34 10 Z"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.5"
          />
        )}
        <rect x="8" y="10" width="30" height="28" rx="9" fill={bodyColor} stroke="#0F172A" strokeWidth="2" />
        <rect x="13" y="15" width="21" height="14" rx="5" fill="#F8FAFC" />
        {costume === 'senang' || costume === 'juara' ? (
          <>
            <path d="M18 22 Q20 19 22 22" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M26 22 Q28 19 30 22" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="20" cy="22" r="2.2" fill="#0F172A" />
            <circle cx="28" cy="22" r="2.2" fill="#0F172A" />
          </>
        )}
        <polygon points="39,20 46,24 39,28" fill="#F28C38" stroke="#0F172A" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function GoldCoinIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`${className} drop-shadow-sm`} aria-label="Koin Emas">
      <circle cx="16" cy="16" r="11" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="#FDE047" strokeWidth="1.5" />
      <text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E">
        K
      </text>
    </svg>
  );
}

export function StagePanel({
  level,
  currentMissionNumber,
  completedMissions,
  spriteState,
  isRunning,
  missionResult,
  muted,
  onToggleMute,
  onSelectMission,
  onNextLevel,
  onOpenScratchBridge,
  onOpenTutorial,
}: StagePanelProps) {
  const [showHint, setShowHint] = useState(false);

  const variableEntries = Object.entries(spriteState.variables);
  const starCount = level.items.filter((i) => i.kind === 'star').length;
  const coinCount = level.items.filter((i) => i.kind === 'coin').length;
  const targetCount = level.items.filter((i) => i.kind === 'target').length;

  return (
    <aside
      data-tour="stage-panel"
      className="bg-white border-l border-slate-200 flex flex-col h-full min-h-0 overflow-y-auto panel-scroll"
    >
      {/* Compact Stage Header with Sound Toggle */}
      <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-blue-700">
            Level {level.id} · Misi {currentMissionNumber}/3
          </div>
          <h2 className="font-display text-sm font-bold text-slate-900 truncate">
            {level.activeMissionTitle || level.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Nyalakan suara' : 'Matikan suara'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer shrink-0 ${
            muted
              ? 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-800'
              : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'
          }`}
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? 'Bisukan' : 'Suara'}</span>
        </button>
      </div>

      {/* Visual Grid Stage */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50/70">
        <div
          data-tour="stage-grid"
          className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2 font-mono tabular-nums">
            <span>
              ({spriteState.x}, {spriteState.y})
            </span>
            <span className="font-semibold text-slate-700">
              {spriteState.dir === 0
                ? '→ Kanan'
                : spriteState.dir === 90
                  ? '↓ Bawah'
                  : spriteState.dir === 180
                    ? '← Kiri'
                    : '↑ Atas'}
            </span>
          </div>

          <div
            className="grid gap-1 mx-auto"
            style={{
              gridTemplateColumns: `repeat(${level.gridCols}, minmax(0, 1fr))`,
              maxWidth: '420px',
            }}
          >
            {Array.from({ length: level.gridRows }).map((_, y) =>
              Array.from({ length: level.gridCols }).map((__, x) => {
                const isObstacle = level.obstacles.some((o) => o.x === x && o.y === y);
                const isFinish = level.finishPos !== null && level.finishPos.x === x && level.finishPos.y === y;
                const isSprite = spriteState.x === x && spriteState.y === y;
                const colorTile = level.colorTiles?.find((t) => t.x === x && t.y === y);
                const collectibleItem = level.items.find(
                  (i) => (i.kind === 'coin' || i.kind === 'target' || i.kind === 'star') && i.x === x && i.y === y
                );
                const spotlightItem = level.items.find((i) => i.kind === 'spotlight' && i.x === x && i.y === y);
                const itemCollected =
                  collectibleItem && spriteState.collectedItemIds.includes(collectibleItem.id);
                const isVisited = spriteState.trail.some((t) => t.x === x && t.y === y);

                return (
                  <div
                    key={`${x}-${y}`}
                    className={`relative aspect-square rounded-md border flex items-center justify-center transition-colors ${
                      isObstacle
                        ? 'bg-slate-200 border-slate-300'
                        : colorTile
                          ? getColorTileClasses(colorTile.color)
                          : isFinish
                            ? 'bg-emerald-50 border-emerald-300'
                            : spotlightItem
                              ? 'bg-amber-50 border-amber-300'
                              : isVisited
                                ? 'bg-blue-50/70 border-blue-200/80'
                                : 'bg-slate-50/60 border-slate-200/80'
                    }`}
                  >
                    {colorTile && !isSprite && (
                      <span className="text-[9px] font-bold uppercase tracking-tight opacity-85">
                        {colorTile.color}
                      </span>
                    )}

                    {isVisited && !isSprite && !isFinish && !collectibleItem && !colorTile && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400/75" aria-hidden="true" />
                    )}

                    {isObstacle && (
                      <svg viewBox="0 0 32 32" className="w-6 h-6 text-slate-600" aria-label="Batu">
                        <path
                          d="M6 25 L4 16 L11 8 L22 7 L28 15 L26 25 Z"
                          fill="#64748B"
                          stroke="#475569"
                          strokeWidth="1.5"
                        />
                        <path d="M10 14 L17 11 L21 15" stroke="#94A3B8" strokeWidth="1.5" fill="none" />
                      </svg>
                    )}

                    {spotlightItem && !isSprite && (
                      <Lightbulb className="w-4 h-4 text-amber-500" aria-label={spotlightItem.label || 'Sudut'} />
                    )}

                    {collectibleItem && !itemCollected && !isSprite && (
                      <>
                        {collectibleItem.kind === 'coin' && <GoldCoinIcon />}
                        {collectibleItem.kind === 'star' && (
                          <Star className="w-5 h-5 text-amber-400 fill-amber-400 drop-shadow-sm" aria-label="Bintang" />
                        )}
                        {collectibleItem.kind === 'target' && (
                          <Crosshair className="w-5 h-5 text-rose-600" aria-label={collectibleItem.label || 'Target'} />
                        )}
                      </>
                    )}

                    {isFinish && !isSprite && (
                      <Flag className="w-5 h-5 text-emerald-600 fill-emerald-500" aria-label="Finish" />
                    )}

                    {isSprite && (
                      <div className="relative z-10 flex items-center justify-center">
                        {spriteState.speech && (
                          <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-white text-slate-900 border border-slate-300 shadow-md rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap z-20">
                            {spriteState.speech}
                          </div>
                        )}
                        <QizaBotSprite dir={spriteState.dir} costume={spriteState.costume} />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {variableEntries.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 text-xs font-mono tabular-nums">
              {variableEntries.map(([k, v]) => (
                <span key={k} className="text-slate-700 capitalize">
                  {k}: <strong className="text-orange-600">{v}</strong>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mission Stepper + Visual Target Icons */}
      <div className="p-3.5 space-y-3 flex-1">
        <div
          data-tour="mission-tabs"
          className="grid grid-cols-3 gap-1.5"
          role="tablist"
          aria-label="Pilih Misi"
        >
          {([1, 2, 3] as const).map((mNum) => {
            const isActive = currentMissionNumber === mNum;
            const isDone = completedMissions.includes(mNum);
            return (
              <button
                key={mNum}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={isRunning}
                onClick={() => onSelectMission(mNum)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                  isActive
                    ? 'bg-[#1E73BE] text-white border-[#1E73BE] shadow-sm'
                    : isDone
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-emerald-600'}`} />
                ) : (
                  <Circle className={`w-3 h-3 shrink-0 ${isActive ? 'text-blue-200' : 'text-slate-400'}`} />
                )}
                <span>Misi {mNum}</span>
              </button>
            );
          })}
        </div>

        {/* Visual Target Strip (Icons First, Minimal Reading) */}
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">Target Misi</span>
            <div className="flex items-center gap-2">
              {level.id === 1 && currentMissionNumber === 1 && (
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800 cursor-pointer"
                >
                  Panduan Visual
                </button>
              )}
              <button
                type="button"
                data-tour="btn-hint"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Tutup' : 'Petunjuk'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-700">
            {level.finishPos && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <Flag className="w-4 h-4 fill-emerald-500 text-emerald-600" />
                <span className="font-mono">
                  ({level.finishPos.x},{level.finishPos.y})
                </span>
              </span>
            )}
            {starCount > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>×{starCount}</span>
              </span>
            )}
            {coinCount > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-800">
                <GoldCoinIcon className="w-4 h-4" />
                <span>×{level.goals.minCoins ?? coinCount}</span>
              </span>
            )}
            {targetCount > 0 && (
              <span className="inline-flex items-center gap-1 text-rose-700">
                <Crosshair className="w-4 h-4 text-rose-600" />
                <span>×{level.goals.minTargets ?? targetCount}</span>
              </span>
            )}
            {level.goals.requireLoop && (
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Repeat className="w-4 h-4 text-amber-600" />
                <span>Ulangi</span>
              </span>
            )}
            {level.colorTiles.length > 0 && (
              <span className="inline-flex items-center gap-1 text-blue-700">
                <Palette className="w-4 h-4 text-blue-600" />
                <span>Warna</span>
              </span>
            )}
            {(level.goals.requireSayText || level.goals.requireAnySay) && (
              <span className="inline-flex items-center gap-1 text-purple-700">
                <MessageCircle className="w-4 h-4 text-purple-600" />
                <span>{level.goals.requireSayText || 'Ucapkan'}</span>
              </span>
            )}
          </div>
        </div>

        {/* Optional Collapsible Text Hint (Hidden by Default for Minimal Text) */}
        {showHint && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1 leading-relaxed">
            <div className="font-bold">{level.goalDescription}</div>
            <div className="text-blue-800">{level.hint}</div>
          </div>
        )}

        {/* Failure Alert */}
        {missionResult.failureReason && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs font-semibold text-red-800">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{missionResult.failureReason}</span>
          </div>
        )}

        {/* Mission Success Celebration */}
        {missionResult.evaluated && missionResult.passed && (() => {
          const effectiveDone = Array.from(new Set([...completedMissions, currentMissionNumber]));
          const allThreeDone = [1, 2, 3].every((m) => effectiveDone.includes(m));
          const missingMission = ([1, 2, 3] as const).find((m) => !effectiveDone.includes(m));

          return (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-900 font-display font-bold text-sm">
                  <Award className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Hebat! Misi {currentMissionNumber} Selesai!</span>
                </div>
                <div className="flex items-center gap-0.5" aria-label={`Meraih ${missionResult.earnedStars} bintang`}>
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= missionResult.earnedStars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {level.id === 10 && allThreeDone && level.badgeTitle && (
                <div className="p-2.5 rounded-lg bg-white border border-amber-300 flex items-center gap-2">
                  <Medal className="w-5 h-5 text-[#F28C38] shrink-0" />
                  <span className="font-display text-xs font-bold text-slate-900">
                    {level.badgeTitle}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {currentMissionNumber < 3 && (
                  <button
                    type="button"
                    onClick={() => onSelectMission((currentMissionNumber + 1) as 1 | 2 | 3)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <span>Misi {currentMissionNumber + 1}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {currentMissionNumber === 3 && missingMission && (
                  <button
                    type="button"
                    onClick={() => onSelectMission(missingMission)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <span>Misi {missingMission}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {allThreeDone && level.id < 10 && (
                  <button
                    type="button"
                    onClick={onNextLevel}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <span>Level {level.id + 1}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {level.isMilestone && allThreeDone && (
                  <button
                    type="button"
                    onClick={onOpenScratchBridge}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#F28C38] hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Ke Scratch</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* Clean Visual Checklist */}
        <ul className="space-y-1.5">
          {missionResult.checks.map((chk) => (
            <li
              key={chk.id}
              className={`flex items-center gap-2 text-xs font-medium px-2.5 py-2 rounded-lg border ${
                chk.passed
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              {chk.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span className="leading-snug">{chk.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
