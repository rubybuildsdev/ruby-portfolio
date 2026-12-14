interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let audioCtx: AudioContext | null = null;
let muted = false;
let lastHoverTime = 0;

const HOVER_COOLDOWN_MS = 65;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Browser requires a user gesture before resuming audio
    });
  }
  return audioCtx;
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

export function unlockAudioContext(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function withRunningAudio(fn: (ctx: AudioContext, now: number) => void): void {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    fn(ctx, ctx.currentTime);
  } catch {
    // Ignore audio errors
  }
}

function playTone(
  ctx: AudioContext,
  start: number,
  duration: number,
  type: OscillatorType,
  startFreq: number,
  endFreq: number | null,
  peakGain: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, start);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration * 0.8);
  }

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.01, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.005);
}

export function playHoverSound(): void {
  if (muted) return;

  const nowMs = performance.now();
  if (nowMs - lastHoverTime < HOVER_COOLDOWN_MS) return;
  lastHoverTime = nowMs;

  withRunningAudio((ctx, now) => {
    playTone(ctx, now, 0.032, 'sine', 880, 1320, 0.025);
  });
}

export function playKeyClickSound(): void {
  withRunningAudio((ctx, now) => {
    playTone(ctx, now, 0.02, 'square', 800, null, 0.025);
  });
}

export function playModalOpenSound(): void {
  withRunningAudio((ctx, now) => {
    playTone(ctx, now, 0.085, 'triangle', 520, 980, 0.035);
  });
}

export function playSuccessSound(): void {
  withRunningAudio((ctx, now) => {
    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((freq, idx) => {
      playTone(ctx, now + idx * 0.055, 0.09, 'sine', freq, null, 0.03);
    });
  });
}

export function playErrorSound(): void {
  withRunningAudio((ctx, now) => {
    playTone(ctx, now, 0.12, 'sawtooth', 190, 110, 0.03);
  });
}
