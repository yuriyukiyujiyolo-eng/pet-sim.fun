import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-up": "fadeUp 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "fade-in": "fadeIn 1.6s ease-out forwards",
        "scroll-hint": "scrollHint 2.4s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
        shake: "shake 0.5s cubic-bezier(.36,.07,.19,.97) both",
        "egg-idle": "eggIdle 3.4s ease-in-out infinite",
        explosion: "explosion 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "screen-flash": "screenFlash 1.4s ease-out forwards",
        "result-reveal": "resultReveal 1.2s ease-out forwards",
        "heart-float": "heartFloat 1.4s ease-out forwards",
        "treat-fly": "treatFly 700ms cubic-bezier(0.4, 0, 0.2, 1) forwards",
        munch: "munch 600ms ease-in-out",
        "ball-bounce": "ballBounce 1.6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scrollHint: {
          "0%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "50%": { transform: "translateY(8px)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        shake: {
          "10%, 90%": { transform: "translate3d(-1px, 0, 0)" },
          "20%, 80%": { transform: "translate3d(2px, 0, 0)" },
          "30%, 50%, 70%": { transform: "translate3d(-4px, 0, 0)" },
          "40%, 60%": { transform: "translate3d(4px, 0, 0)" },
        },
        eggIdle: {
          "0%, 100%": { transform: "translateY(0) rotate(-1deg)" },
          "50%": { transform: "translateY(-6px) rotate(1deg)" },
        },
        explosion: {
          "0%": { transform: "translate(-50%, -50%) scale(0)", opacity: "0" },
          "10%": { transform: "translate(-50%, -50%) scale(0.6)", opacity: "1" },
          "30%": { transform: "translate(-50%, -50%) scale(1.4)", opacity: "1" },
          "60%": { transform: "translate(-50%, -50%) scale(2.6)", opacity: "0.85" },
          "100%": { transform: "translate(-50%, -50%) scale(4)", opacity: "0" },
        },
        screenFlash: {
          "0%": { opacity: "0" },
          "8%": { opacity: "1" },
          "20%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        resultReveal: {
          "0%": { opacity: "0", transform: "scale(0.85)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        heartFloat: {
          "0%": { opacity: "0", transform: "translate(-50%, 0) scale(0.6)" },
          "20%": { opacity: "1", transform: "translate(-50%, -10px) scale(1)" },
          "100%": { opacity: "0", transform: "translate(-50%, -90px) scale(1.5)" },
        },
        treatFly: {
          "0%": { opacity: "1", transform: "translate(0, 0) scale(1) rotate(0deg)" },
          "85%": { opacity: "1", transform: "var(--treat-end) scale(0.6) rotate(360deg)" },
          "100%": { opacity: "0", transform: "var(--treat-end) scale(0.4) rotate(360deg)" },
        },
        munch: {
          "0%, 100%": { transform: "scale(1)" },
          "20%": { transform: "scale(1.08, 0.94)" },
          "40%": { transform: "scale(0.96, 1.04)" },
          "60%": { transform: "scale(1.06, 0.95)" },
        },
        ballBounce: {
          "0%, 100%": { transform: "translate(-50%, 0) scale(1)" },
          "50%": { transform: "translate(-50%, -22px) scale(1.05, 0.95)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
