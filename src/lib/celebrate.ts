import confetti from "canvas-confetti";

// Disciplined Space Black / Mellow White / Signal Red palette
const SIGNAL_PALETTE = ["#FF3B30", "#F2EFE9", "#FF6E66", "#8A8A8E"];

export function firePersonalBestConfetti() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { x: 0.25, y: 0.6 },
      colors: SIGNAL_PALETTE,
      scalar: 0.95,
    });
    setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { x: 0.75, y: 0.6 },
        colors: SIGNAL_PALETTE,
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
      particleCount: 48,
      spread: 60,
      startVelocity: 36,
      origin: { x: 0.5, y: 0.55 },
      colors: ["#FF3B30", "#F2EFE9", "#8A8A8E"],
    });
  } catch {
    // Ignore
  }
}

export function fireMicroCelebration() {
  if (typeof window === "undefined") return;

  try {
    confetti({
      particleCount: 30,
      spread: 48,
      startVelocity: 26,
      origin: { x: 0.5, y: 0.65 },
      colors: ["#FF3B30", "#F2EFE9", "#8A8A8E"],
      scalar: 0.85,
    });
  } catch {
    // Ignore
  }
}
