/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ff4d4f', // Example colorful primary
        secondary: '#4096ff',
      }
    },
  },
  plugins: [],
}
