import type confetti from "canvas-confetti";

type ConfettiOptions = Parameters<typeof confetti>[0];

export async function fireConfetti(options?: ConfettiOptions) {
  if (typeof window === "undefined") return;

  const { default: launchConfetti } = await import("canvas-confetti");
  launchConfetti(options);
}
