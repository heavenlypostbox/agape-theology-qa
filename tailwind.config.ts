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
        // Warm parchment & linen tones matching the felt study illustration
        cream: {
          50: "#FDFBF7",
          100: "#FAF6EE",
          200: "#F2E9DA",
          300: "#E4D6C0",
        },
        // Slate denim blue & warm study accents harmonized with the plaid shirt & books
        skysoft: {
          50: "#F4F7FA",
          100: "#E8EFF5",
          200: "#D2DEE9",
          300: "#AFC3D6",
          400: "#7E9BB5",
          500: "#5A7A97",
          600: "#46637E",
          700: "#364E65",
          800: "#2B3F52",
          900: "#2E231B",
        },
        // Rich walnut wood & espresso ink tones for refined readability
        ink: {
          900: "#2E231B",
          800: "#3F3025",
          700: "#544234",
          600: "#6B5747",
          500: "#7E6A59",
          400: "#9E8A78",
        },
        amberlamp: {
          50: "#FDF7EA",
          100: "#F9ECCE",
          400: "#D49B4B",
          600: "#A87028",
        },
      },
      fontFamily: {
        sans: ["'Noto Sans KR'", "'Apple SD Gothic Neo'", "system-ui", "sans-serif"],
        serif: ["'Noto Serif KR'", "AppleMyungjo", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 12px 34px -14px rgba(59, 42, 30, 0.14)",
        card: "0 3px 16px -6px rgba(59, 42, 30, 0.08)",
        frame: "0 18px 40px -16px rgba(46, 35, 27, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
