import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Flag,
  Play,
  Plus,
  X,
} from 'lucide-react';
import { playBlockSound } from '../engine/soundEffects';

interface SpotlightTutorialProps {
  open: boolean;
  muted?: boolean;
  onClose: (markSeen?: boolean) => void;
}

interface TourStep {
  id: string;
  selector: string;
  title: string;
  caption: string;
  preferredSide: 'right' | 'bottom' | 'left' | 'top';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'palette',
    selector: '[data-tour="palette"]',
    title: '1. Pilih Blok',
    caption: 'Klik blok warna di sini',
    preferredSide: 'right',
  },
  {
    id: 'workspace',
    selector: '[data-tour="workspace-blocks"]',
    title: '2. Atur Angka',
    caption: 'Tekan + untuk ubah angka',
    preferredSide: 'bottom',
  },
  {
    id: 'run',
    selector: '[data-tour="btn-run"]',
    title: '3. Jalankan',
    caption: 'Klik tombol hijau ini',
    preferredSide: 'bottom',
  },
  {
    id: 'stage',
    selector: '[data-tour="stage-grid"]',
    title: '4. Lihat Robot',
    caption: 'Robot jalan ke bendera',
    preferredSide: 'left',
  },
  {
    id: 'missions',
    selector: '[data-tour="mission-tabs"]',
    title: '5. Misi 1 · 2 · 3',
    caption: 'Selesaikan 3 misi tiap level',
    preferredSide: 'left',
  },
];

function StepVisualIllustration({ stepId }: { stepId: string }) {
  if (stepId === 'palette') {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center gap-3">
        <div className="bg-[#4C97FF] border-b-[3px] border-[#3373CC] text-white rounded-lg px-3 py-2 text-xs font-bold flex items-center gap-2 shadow-sm">
          <ArrowRight className="w-3.5 h-3.5" />
          <span>Maju 1</span>
        </div>
        <ArrowRight className="w-4 h-4 text-orange-500 animate-pulse" />
        <div className="w-8 h-8 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50 flex items-center justify-center text-blue-600">
          <Plus className="w-4 h-4" />
        </div>
      </div>
    );
  }

  if (stepId === 'workspace') {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
        <div className="bg-[#4C97FF] border-b-[3px] border-[#3373CC] text-white rounded-lg px-3 py-2 text-xs font-bold flex items-center gap-2 shadow-sm">
          <span>Maju</span>
          <span className="inline-flex items-center bg-white text-slate-900 rounded px-1.5 py-0.5 gap-1.5 font-mono">
            <span className="text-slate-400">-</span>
            <span className="text-blue-700 font-extrabold">5</span>
            <span className="bg-amber-300 text-slate-900 rounded px-1 animate-pulse">+</span>
          </span>
        </div>
      </div>
    );
  }

  if (stepId === 'run') {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#16A34A] shadow-md ring-4 ring-emerald-200">
          <Play className="w-4 h-4 fill-current" />
          <span>Jalankan</span>
        </div>
      </div>
    );
  }

  if (stepId === 'stage') {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[#1E73BE] text-white flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
            <rect x="6" y="7" width="18" height="18" rx="5" fill="#1E73BE" stroke="#0F172A" strokeWidth="1.5" />
            <rect x="9" y="10" width="12" height="8" rx="3" fill="#fff" />
            <circle cx="13" cy="14" r="1.4" fill="#0F172A" />
            <circle cx="18" cy="14" r="1.4" fill="#0F172A" />
          </svg>
        </div>
        <span className="w-2 h-2 rounded-full bg-blue-400" />
        <span className="w-2 h-2 rounded-full bg-blue-400" />
        <ArrowRight className="w-4 h-4 text-emerald-600 animate-pulse" />
        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center justify-center">
          <Flag className="w-4 h-4 text-emerald-600 fill-emerald-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center gap-2">
      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>1</span>
      </span>
      <span className="px-2.5 py-1.5 rounded-lg bg-[#1E73BE] text-white text-[11px] font-bold">
        2
      </span>
      <span className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-[11px] font-bold">
        3
      </span>
    </div>
  );
}

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function SpotlightTutorial({ open, muted = false, onClose }: SpotlightTutorialProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const currentStep = TOUR_STEPS[stepIdx];
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const measureTarget = useCallback(() => {
    if (!open || typeof window === 'undefined') return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector(currentStep.selector) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      left: Math.max(4, r.left - pad),
      top: Math.max(4, r.top - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: Math.min(window.innerHeight - 8, r.height + pad * 2),
    });
  }, [currentStep.selector, open]);

  useEffect(() => {
    if (!open) {
      setStepIdx(0);
      return;
    }
    const el = document.querySelector(currentStep.selector) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [currentStep.selector, open]);

  useLayoutEffect(() => {
    if (!open) return;
    measureTarget();
    const raf = window.requestAnimationFrame(measureTarget);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    const el = document.querySelector(currentStep.selector);
    const observer = el && 'ResizeObserver' in window ? new ResizeObserver(measureTarget) : null;
    if (el && observer) observer.observe(el);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
      observer?.disconnect();
    };
  }, [currentStep.selector, measureTarget, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose(true);
      } else if (e.key === 'ArrowRight') {
        if (isLast) {
          onClose(true);
        } else {
          playBlockSound('tutorial', muted);
          setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
        }
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        playBlockSound('tutorial', muted);
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLast, muted, onClose, open, stepIdx]);

  if (!open) return null;

  const cardWidth = Math.min(296, viewport.width - 24);
  const cardHeight = 250;
  const margin = 16;

  let cardLeft = (viewport.width - cardWidth) / 2;
  let cardTop = (viewport.height - cardHeight) / 2;
  let arrowSide: 'left' | 'right' | 'top' | 'bottom' = 'top';

  if (targetRect) {
    const canRight = targetRect.left + targetRect.width + margin + cardWidth <= viewport.width - 12;
    const canLeft = targetRect.left - margin - cardWidth >= 12;
    const canBottom = targetRect.top + targetRect.height + margin + cardHeight <= viewport.height - 12;
    const canTop = targetRect.top - margin - cardHeight >= 12;

    let chosenSide: 'right' | 'left' | 'bottom' | 'top' = currentStep.preferredSide;
    if (chosenSide === 'right' && !canRight) chosenSide = canLeft ? 'left' : canBottom ? 'bottom' : 'top';
    if (chosenSide === 'left' && !canLeft) chosenSide = canRight ? 'right' : canBottom ? 'bottom' : 'top';
    if (chosenSide === 'bottom' && !canBottom) chosenSide = canTop ? 'top' : canRight ? 'right' : 'left';
    if (chosenSide === 'top' && !canTop) chosenSide = canBottom ? 'bottom' : canRight ? 'right' : 'left';

    if (chosenSide === 'right') {
      cardLeft = targetRect.left + targetRect.width + margin;
      cardTop = targetRect.top + Math.min(60, Math.max(0, targetRect.height / 2 - cardHeight / 2));
      arrowSide = 'left';
    } else if (chosenSide === 'left') {
      cardLeft = targetRect.left - cardWidth - margin;
      cardTop = targetRect.top + Math.min(60, Math.max(0, targetRect.height / 2 - cardHeight / 2));
      arrowSide = 'right';
    } else if (chosenSide === 'bottom') {
      cardLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
      cardTop = targetRect.top + targetRect.height + margin;
      arrowSide = 'top';
    } else {
      cardLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
      cardTop = targetRect.top - cardHeight - margin;
      arrowSide = 'bottom';
    }

    cardLeft = Math.max(12, Math.min(viewport.width - cardWidth - 12, cardLeft));
    cardTop = Math.max(12, Math.min(viewport.height - cardHeight - 12, cardTop));
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spotlight-title"
    >
      {/* SVG Spotlight Mask Backdrop */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        onClick={() => onClose(true)}
      >
        <defs>
          <mask id="qiza-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.58)"
          mask="url(#qiza-spotlight-mask)"
        />
      </svg>

      {/* Glowing Highlight Border around Real Target */}
      {targetRect && (
        <div
          className="fixed pointer-events-none rounded-[14px] ring-4 ring-[#FACC15] shadow-[0_0_0_2px_rgba(242,140,56,0.9)] transition-all duration-200"
          style={{
            left: targetRect.left,
            top: targetRect.top,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Compact Visual Coachmark Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed bg-white rounded-2xl border-2 border-amber-300 shadow-2xl p-4 space-y-3 transition-all duration-200"
        style={{
          width: cardWidth,
          left: cardLeft,
          top: cardTop,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-full bg-[#F28C38] text-white flex items-center justify-center shrink-0">
              {arrowSide === 'left' && <ArrowLeft className="w-3.5 h-3.5" />}
              {arrowSide === 'right' && <ArrowRight className="w-3.5 h-3.5" />}
              {arrowSide === 'top' && <ArrowUp className="w-3.5 h-3.5" />}
              {arrowSide === 'bottom' && <ArrowDown className="w-3.5 h-3.5" />}
            </span>
            <h3 id="spotlight-title" className="font-display text-sm font-bold text-slate-900 truncate">
              {currentStep.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onClose(true)}
            aria-label="Tutup panduan"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <StepVisualIllustration stepId={currentStep.id} />

        <p className="text-xs font-bold text-slate-700 text-center">
          {currentStep.caption}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            {TOUR_STEPS.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                aria-label={`Langkah ${idx + 1}`}
                onClick={() => {
                  playBlockSound('tutorial', muted);
                  setStepIdx(idx);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx ? 'w-5 bg-[#1E73BE]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => {
                  playBlockSound('tutorial', muted);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                aria-label="Sebelumnya"
                className="p-2 rounded-lg text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  playBlockSound('tutorial', muted);
                  setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#1E73BE] hover:bg-blue-700 cursor-pointer"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playBlockSound('menang', muted);
                  onClose(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#16A34A] hover:bg-green-700 cursor-pointer"
              >
                <span>Mulai!</span>
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
