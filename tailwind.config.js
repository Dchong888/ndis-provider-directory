/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7f6",
          100: "#d7ebe8",
          500: "#1f8a7c",
          600: "#17695f",
          700: "#124f47",
        },
      },
    },
  },
  plugins: [],
};
