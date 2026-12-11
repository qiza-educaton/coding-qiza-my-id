import type { SoundType } from '../types/blocks';

export type SoundEffectName =
  | SoundType
  | 'tabrak'
  | 'klik'
  | 'tambah_blok'
  | 'hapus'
  | 'ubah_angka'
  | 'langkah'
  | 'belok'
  | 'bicara'
  | 'kostum'
  | 'warna'
  | 'tunggu'
  | 'mulai'
  | 'gagal'
  | 'tutorial';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextCtor) {
        audioCtx = new AudioContextCtor();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function unlockAudioContext(): void {
  getAudioContext();
}

function playTone(
  ctx: AudioContext,
  options: {
    type?: OscillatorType;
    startFreq: number;
    endFreq?: number;
    startTime: number;
    duration: number;
    volume?: number;
    ramp?: 'exp' | 'linear';
  }
): void {
  const {
    type = 'sine',
    startFreq,
    endFreq,
    startTime,
    duration,
    volume = 0.1,
    ramp = 'exp',
  } = options;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== undefined) {
    if (ramp === 'linear') {
      osc.frequency.linearRampToValueAtTime(endFreq, startTime + duration * 0.85);
    } else {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration * 0.85);
    }
  }
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

export function playBlockSound(sound: SoundEffectName, muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (sound) {
    case 'melompat':
      playTone(ctx, { type: 'sine', startFreq: 290, endFreq: 660, startTime: now, duration: 0.18, volume: 0.13 });
      return;

    case 'koin':
      playTone(ctx, { type: 'triangle', startFreq: 987.77, startTime: now, duration: 0.09, volume: 0.14 });
      playTone(ctx, { type: 'triangle', startFreq: 1318.51, startTime: now + 0.07, duration: 0.18, volume: 0.14 });
      return;

    case 'meow':
      playTone(ctx, {
        type: 'triangle',
        startFreq: 520,
        endFreq: 760,
        startTime: now,
        duration: 0.11,
        volume: 0.13,
        ramp: 'linear',
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 760,
        endFreq: 420,
        startTime: now + 0.11,
        duration: 0.19,
        volume: 0.13,
        ramp: 'linear',
      });
      return;

    case 'menang': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        playTone(ctx, {
          type: 'triangle',
          startFreq: freq,
          startTime: now + idx * 0.085,
          duration: 0.24,
          volume: 0.13,
        });
      });
      return;
    }

    case 'tabrak':
      playTone(ctx, { type: 'sawtooth', startFreq: 180, endFreq: 85, startTime: now, duration: 0.2, volume: 0.1 });
      return;

    case 'klik':
      playTone(ctx, { type: 'sine', startFreq: 560, endFreq: 680, startTime: now, duration: 0.06, volume: 0.07 });
      return;

    case 'tambah_blok':
      playTone(ctx, { type: 'triangle', startFreq: 420, endFreq: 640, startTime: now, duration: 0.09, volume: 0.1 });
      return;

    case 'hapus':
      playTone(ctx, { type: 'sine', startFreq: 380, endFreq: 190, startTime: now, duration: 0.11, volume: 0.08 });
      return;

    case 'ubah_angka':
      playTone(ctx, { type: 'sine', startFreq: 720, endFreq: 840, startTime: now, duration: 0.055, volume: 0.07 });
      return;

    case 'langkah':
      playTone(ctx, { type: 'sine', startFreq: 340, endFreq: 420, startTime: now, duration: 0.07, volume: 0.08 });
      return;

    case 'belok':
      playTone(ctx, { type: 'triangle', startFreq: 460, endFreq: 580, startTime: now, duration: 0.08, volume: 0.08 });
      return;

    case 'bicara':
      playTone(ctx, { type: 'sine', startFreq: 620, endFreq: 880, startTime: now, duration: 0.08, volume: 0.09 });
      playTone(ctx, { type: 'sine', startFreq: 880, startTime: now + 0.07, duration: 0.08, volume: 0.08 });
      return;

    case 'kostum':
      playTone(ctx, { type: 'triangle', startFreq: 587.33, startTime: now, duration: 0.1, volume: 0.1 });
      playTone(ctx, { type: 'triangle', startFreq: 880, startTime: now + 0.07, duration: 0.14, volume: 0.1 });
      return;

    case 'warna':
      playTone(ctx, { type: 'sine', startFreq: 783.99, startTime: now, duration: 0.09, volume: 0.1 });
      playTone(ctx, { type: 'sine', startFreq: 1046.5, startTime: now + 0.06, duration: 0.14, volume: 0.1 });
      return;

    case 'tunggu':
      playTone(ctx, { type: 'sine', startFreq: 660, startTime: now, duration: 0.045, volume: 0.05 });
      return;

    case 'mulai':
      playTone(ctx, { type: 'triangle', startFreq: 440, startTime: now, duration: 0.08, volume: 0.1 });
      playTone(ctx, { type: 'triangle', startFreq: 659.25, startTime: now + 0.07, duration: 0.14, volume: 0.11 });
      return;

    case 'gagal':
      playTone(ctx, { type: 'triangle', startFreq: 330, endFreq: 260, startTime: now, duration: 0.13, volume: 0.09 });
      playTone(ctx, { type: 'triangle', startFreq: 247, endFreq: 196, startTime: now + 0.13, duration: 0.18, volume: 0.09 });
      return;

    case 'tutorial':
      playTone(ctx, { type: 'sine', startFreq: 659.25, startTime: now, duration: 0.08, volume: 0.07 });
      playTone(ctx, { type: 'sine', startFreq: 880, startTime: now + 0.06, duration: 0.11, volume: 0.07 });
      return;
  }
}
