/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-purple': '#6C5CE7',
        'primary-purple-light': '#A29BFE',
        'secondary-coral': '#FD79A8',
        'secondary-gold': '#FDCB6E',
        'text-primary': '#2D1B69',
        'text-secondary': '#636e72',
        'accent-terracotta': '#E17055',
      },
    },
  },
  plugins: [],
}