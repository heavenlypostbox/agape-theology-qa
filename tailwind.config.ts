import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm oatmeal linen & needle-felt cream canvas
        cream: {
          50: "#FFFDF9",
          100: "#F9F3E9",
          200: "#F1E4D1",
          300: "#E2CFB5",
        },
        // Primary accent remapped to Warm Felt Walnut / Chestnut Wood (from desk, shelves & books)
        skysoft: {
          50: "#FAF4EB",
          100: "#F2E5D3",
          200: "#E3CEB2",
          300: "#CCA981",
          400: "#A67C52",
          500: "#7D5636",
          600: "#5F3F26",
          700: "#4C311D",
          800: "#3D2616",
          900: "#2F1D11",
        },
        // Warm espresso & felt-brown typography
        ink: {
          900: "#2F1E12",
          800: "#422C1D",
          700: "#593E2B",
          600: "#6F533E",
          500: "#856953",
          400: "#A68D77",
        },
        // Oil-lamp warm amber gold & felt terracotta accents
        amberlamp: {
          50: "#FDF6E7",
          100: "#F8E7C2",
          400: "#D4943A",
          600: "#A66B1F",
        },
      },
      fontFamily: {
        sans: [
          "'Pretendard Variable'",
          "Pretendard",
          "'Noto Sans KR'",
          "'Apple SD Gothic Neo'",
          "system-ui",
          "sans-serif",
        ],
        serif: ["'Noto Serif KR'", "AppleMyungjo", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 12px 32px -14px rgba(66, 44, 29, 0.16)",
        card: "0 3px 14px -6px rgba(66, 44, 29, 0.09)",
        frame: "0 18px 40px -16px rgba(47, 30, 18, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
