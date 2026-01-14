/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hubspot: {
          orange: '#ff7a59',
          coral: '#ff8f73',
          dark: '#33475b',
          light: '#f5f8fa',
          blue: '#0091ae',
          teal: '#00bda5'
        }
      },
      fontFamily: {
        sans: ['Lexend', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
