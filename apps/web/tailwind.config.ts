import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      lavender: "#EDE4FF",
      mint: "#DDF7E3",
      babyBlue: "#DDF0FF",
      softPink: "#FFD9EC",
      warmCream: "#FFF9E8",
      navyText: "#1E2340",
    },
    extend: {
      boxShadow: {
        soft: "0 10px 30px rgba(30, 35, 64, 0.12)",
        glow: "0 0 0 6px rgba(237, 228, 255, 0.35)",
      },
      borderRadius: {
        xl: "1.25rem",
        "2xl": "1.5rem",
      },
      screens: {
        xs: "360px",
      },
    },
  },
  plugins: [],
};

export default config;

