/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'table-bg': '#1a2634',
        'cell-bg': '#2d3e4f',
        'cell-border': '#3d5166',
        'accent': '#4fd1c5',
      },
    },
  },
  plugins: [],
}
