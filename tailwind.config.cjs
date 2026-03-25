/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./frontend/index.html", "./frontend/src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102131",
        sand: "#f6f3ea",
        ember: "#d96b2b",
        teal: "#198f86",
        fog: "#dbe3e9",
      },
      boxShadow: {
        panel: "0 22px 60px rgba(16, 33, 49, 0.12)",
      },
      fontFamily: {
        display: ["Space Grotesk", "Avenir Next", "sans-serif"],
        body: ["DM Sans", "Segoe UI", "sans-serif"],
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(217, 107, 43, 0.24), transparent 36%), radial-gradient(circle at bottom right, rgba(25, 143, 134, 0.2), transparent 28%)",
      },
    },
  },
  plugins: [],
};
