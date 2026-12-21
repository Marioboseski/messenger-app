/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#0F766E",
        background: "#F4F2EC",
        surface: "#FBFAF7",
        line: "#E5E1D8",
        ink: "#1C1B19",
        muted: "#6B6860",
      },
    },
  },
  plugins: [],
};