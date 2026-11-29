/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './client/**/*.tsx'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Libre Baskerville"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#F8E7C0',
        pale: '#F8F0D5',
        ink: '#6B4125',
        terra: '#D4846C',
        gold: '#E0B15A',
      },
    },
  },
  plugins: [],
}
