import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        wordmark: ["var(--font-barlow-condensed)", "var(--font-anton)", "sans-serif"],
        brand: ["var(--font-michroma)", "var(--font-dm-sans)", "sans-serif"],
        archivo: ["var(--font-archivo-black)", "Impact", "sans-serif"],
        display: ["var(--font-archivo-black)", "var(--font-anton)", "sans-serif"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      colors: {
        space: {
          DEFAULT: "#0B0B0D",
          elevated: "#141416",
          card: "#141416",
          subtle: "#1C1C20",
        },
        mellow: {
          DEFAULT: "#F2EFE9",
          dim: "#D8D4CC",
        },
        signal: {
          DEFAULT: "#FF3B30",
          hover: "#E63228",
          soft: "rgba(255, 59, 48, 0.14)",
          crimson: "#FF3B30",
        },
        mid: {
          DEFAULT: "#8A8A8E",
          dark: "#5C5C62",
        },
        // Functional gameplay color retained strictly for Reaction Time's green "go" signal
        mint: {
          DEFAULT: "#34D399",
          bright: "#6EE7B7",
          dim: "#10B981",
        },
      },
      boxShadow: {
        pill: "0 12px 32px -12px rgba(0, 0, 0, 0.72), inset 0 1px 0 0 rgba(242, 239, 233, 0.08)",
        card: "0 20px 44px -18px rgba(0, 0, 0, 0.78), inset 0 1px 0 0 rgba(242, 239, 233, 0.07)",
        carousel: "0 28px 60px -20px rgba(0, 0, 0, 0.85), inset 0 1px 0 0 rgba(242, 239, 233, 0.08)",
        emboss:
          "inset 1px 1px 1px rgba(242, 239, 233, 0.22), inset -1px -2px 4px rgba(0, 0, 0, 0.65), 0 10px 22px -8px rgba(0, 0, 0, 0.8)",
        panel: "0 22px 52px -18px rgba(0, 0, 0, 0.82)",
      },
    },
  },
  plugins: [],
};

export default config;
