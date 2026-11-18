/**
 * Lightweight sound + haptic feedback for dashboard task completion.
 * Uses the Web Audio API (no asset files) and the Vibration API where
 * available. All calls are no-ops on the server and on unsupported devices.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (audioCtx) return audioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  return audioCtx;
}

/**
 * Play a short, pleasant two-note "ding" using an oscillator. Resumes the
 * audio context if the browser suspended it (required after a user gesture).
 */
export function playTaskCompleteSound(): void {
  if (typeof window === "undefined") return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();

  const now = ctx.currentTime;
  const notes = [
    { freq: 660, start: 0, dur: 0.12 },
    { freq: 990, start: 0.09, dur: 0.18 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = n.freq;
    gain.gain.setValueAtTime(0, now + n.start);
    gain.gain.linearRampToValueAtTime(0.18, now + n.start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + n.start);
    osc.stop(now + n.start + n.dur + 0.02);
  }
}

/**
 * Trigger a short haptic vibration on supported mobile devices.
 */
export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof window === "undefined") return;
  const nav = navigator as Navigator & {
    vibrate?: (p: number | number[]) => boolean;
  };
  if (typeof nav.vibrate === "function") {
    try {
      nav.vibrate(pattern);
    } catch {
      /* no-op */
    }
  }
}

/**
 * Fire both sound and haptic feedback together.
 */
export function taskCompleteFeedback(): void {
  playTaskCompleteSound();
  triggerHaptic([12, 30, 12]);
}
