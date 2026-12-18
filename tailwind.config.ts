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
        cream: {
          50: "#FDFCFA",
          100: "#FAF7F1",
          200: "#F3EDE0",
          300: "#E8DEC9",
        },
        skysoft: {
          50: "#F2F8FD",
          100: "#E3F0FA",
          200: "#C8E2F5",
          300: "#9CC9EC",
          400: "#6CAEE0",
          500: "#4A8FC7",
          600: "#3774A8",
          700: "#2B5B85",
          800: "#224A6D",
          900: "#1B3A57",
        },
        ink: {
          900: "#1F2E3D",
          800: "#2D3F50",
          700: "#3D5163",
          600: "#506476",
          500: "#64788A",
          400: "#8B9DAD",
        },
      },
      fontFamily: {
        sans: ["'Pretendard Variable'", "Pretendard", "'Noto Sans KR'", "'Apple SD Gothic Neo'", "system-ui", "sans-serif"],
        serif: ["'Noto Serif KR'", "AppleMyungjo", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(43, 91, 133, 0.10)",
        card: "0 2px 14px -4px rgba(43, 91, 133, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
