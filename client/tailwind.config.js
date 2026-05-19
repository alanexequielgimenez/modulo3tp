/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        marca: {
          50: "#f8fafc",
          100: "#eef2ff",
          500: "#2563eb",
          700: "#1d4ed8",
          900: "#1e3a8a"
        },
        acento: {
          500: "#f97316",
          700: "#c2410c"
        }
      },
      boxShadow: {
        card: "0 10px 30px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};
