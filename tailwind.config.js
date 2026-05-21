/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        panel: '#0f1115',
        panel2: '#161a22',
        border: '#252a35',
        accent: '#7c9eff',
      },
    },
  },
  plugins: [],
};
