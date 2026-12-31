/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101114",
        coal: "#191a1f",
        gold: "#f5c542",
        "gold-soft": "#fff4c7"
      },
      boxShadow: {
        soft: "0 12px 35px rgba(16,17,20,.07)"
      }
    }
  },
  plugins: []
};