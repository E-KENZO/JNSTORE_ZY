/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce7f5',
          200: '#bccfe9',
          300: '#8fadD9',
          400: '#5d85c6',
          500: '#3a6ab0',
          600: '#2d5390',
          700: '#264272',
          800: '#1b2e4f',
          900: '#111d36',
          950: '#0a1226',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
