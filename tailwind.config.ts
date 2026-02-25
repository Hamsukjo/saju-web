import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#3182F6",
          kakao: "#FEE500",
          naver: "#18A53A",
        },
        bg: {
          base: "#F2F4F6",
          surface: "#fbfcfc",
        },
        white: "#fbfcfc",
        text: {
          primary: "#191F28",
          secondary: "#8B95A1",
          tertiary: "#B0B8C1",
        },
        border: {
          DEFAULT: "#E5E8EB",
        },
      },
      borderRadius: {
        xl: "16px",
        "2xl": "24px",
      },
      boxShadow: {
        card: "0 4px 20px rgba(0, 0, 0, 0.05)",
      },
      fontFamily: {
        sans: ["var(--font-pretendard)", "Pretendard", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
