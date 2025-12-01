/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",   // enable class-based dark mode
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        border: {
          light: "#E2E8F0",
          dark: "#334155",
        },
        bg: {
          light: "#F8FAFC",
          dark: "#0F172A",
        },
        panel: {
          light: "#FFFFFF",
          dark: "#1E293B",
        },
        text: {
          light: "#0F172A",
          dark: "#E2E8F0",
        },
        accent: {
          DEFAULT: "#10B981",
          dark: "#34D399",
        },
      },
      boxShadow: {
        panel: "0 1px 3px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};
