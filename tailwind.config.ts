import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#130B28",
          muted: "#574D70",
          subtle: "#8A80A3",
        },
        electric: {
          purple: "#7C3AED",
          violet: "#8B5CF6",
          pink: "#EC4899",
          rose: "#FF2E93",
          orange: "#FF6B2C",
          amber: "#FFB800",
          emerald: "#10B981",
        },
      },
      boxShadow: {
        glow: "0 20px 50px -12px rgba(124, 58, 237, 0.25)",
        "glow-pink": "0 20px 50px -12px rgba(236, 72, 153, 0.28)",
        "glow-orange": "0 20px 50px -12px rgba(255, 107, 44, 0.28)",
        card: "0 14px 40px -12px rgba(31, 16, 68, 0.09), 0 2px 10px -2px rgba(31, 16, 68, 0.04)",
        "card-hover": "0 24px 55px -12px rgba(124, 58, 237, 0.18), 0 4px 14px -2px rgba(31, 16, 68, 0.06)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) scale(1)" },
          "50%": { transform: "translateY(-14px) scale(1.03)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.7", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        "float-delayed": "float 9s ease-in-out 2s infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
