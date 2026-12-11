import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "sans-serif"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      colors: {
        onyx: {
          DEFAULT: "#01010D",
          surface: "#08081A",
          elevated: "#0F0F26",
          border: "#1E1E3F",
        },
        indigo: {
          electric: "#6331FB",
          deep: "#3B18B8",
          glow: "#7B52FF",
        },
        mint: {
          DEFAULT: "#88F9C0",
          bright: "#A8FFD2",
          dim: "#4CC98B",
        },
        chalk: {
          DEFAULT: "#F5F5FA",
          muted: "#9A9AB8",
          subtle: "#5E5E80",
        },
        signal: {
          crimson: "#F43F5E",
        },
      },
      boxShadow: {
        indigo: "0 24px 80px -16px rgba(99, 49, 251, 0.45)",
        "indigo-soft": "0 16px 48px -12px rgba(99, 49, 251, 0.25)",
        mint: "0 12px 36px -8px rgba(136, 249, 192, 0.35)",
        panel: "0 24px 60px -20px rgba(0, 0, 0, 0.75)",
      },
    },
  },
  plugins: [],
};

export default config;
