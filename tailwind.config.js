/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cotton: '#FAFAF7',
        laundry: {
          50: '#F0F9FD',
          100: '#D6EFF9',
          200: '#B0E0F4',
          300: '#7EC8E3',
          400: '#4BB5D6',
          500: '#2A9CC2',
          600: '#1D7DA0',
        },
        warmgray: {
          50: '#F5F3F0',
          100: '#E8E4DF',
          200: '#D5CFC8',
          300: '#B8B0A6',
        },
        charcoal: '#2D2D2D',
        incident: '#FEE2E2',
        'incident-dark': '#DC2626',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
