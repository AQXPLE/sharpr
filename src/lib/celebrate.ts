import confetti from "canvas-confetti";

const SHARPR_COLORS = ["#7C3AED", "#EC4899", "#FF6B2C", "#FFB800", "#10B981", "#A855F7"];

export function firePersonalBestConfetti() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { x: 0.25, y: 0.6 },
      colors: SHARPR_COLORS,
      scalar: 1.05,
    });
    setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { x: 0.75, y: 0.6 },
        colors: SHARPR_COLORS,
        scalar: 1.05,
      });
    }, 140);
  } catch {
    // Ignore canvas errors in headless environments
  }
}

export function fireStreakCelebration() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 55,
      spread: 65,
      startVelocity: 38,
      origin: { x: 0.5, y: 0.55 },
      colors: ["#FF6B2C", "#FFB800", "#EC4899", "#7C3AED"],
    });
  } catch {
    // Ignore
  }
}

export function fireMicroCelebration() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 35,
      spread: 50,
      startVelocity: 28,
      origin: { x: 0.5, y: 0.65 },
      colors: SHARPR_COLORS,
      scalar: 0.85,
    });
  } catch {
    // Ignore
  }
}
