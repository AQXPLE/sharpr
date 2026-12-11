import confetti from "canvas-confetti";

// Disciplined studio palette: Tropical Mint, Electric Indigo, Chalk White
const SHARPR_PALETTE = ["#88F9C0", "#6331FB", "#F5F5FA", "#4CC98B", "#7B52FF"];

export function firePersonalBestConfetti() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { x: 0.25, y: 0.6 },
      colors: SHARPR_PALETTE,
      scalar: 0.95,
    });
    setTimeout(() => {
      confetti({
        particleCount: 65,
        spread: 70,
        origin: { x: 0.75, y: 0.6 },
        colors: SHARPR_PALETTE,
        scalar: 0.95,
      });
    }, 130);
  } catch {
    // Ignore canvas errors in headless environments
  }
}

export function fireStreakCelebration() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 50,
      spread: 60,
      startVelocity: 36,
      origin: { x: 0.5, y: 0.55 },
      colors: ["#88F9C0", "#6331FB", "#F5F5FA"],
    });
  } catch {
    // Ignore
  }
}

export function fireMicroCelebration() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 32,
      spread: 48,
      startVelocity: 26,
      origin: { x: 0.5, y: 0.65 },
      colors: ["#88F9C0", "#6331FB", "#F5F5FA"],
      scalar: 0.85,
    });
  } catch {
    // Ignore
  }
}
