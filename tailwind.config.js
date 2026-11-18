/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,mjs}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9ecff',
          200: '#bcdeff',
          300: '#8ec8ff',
          400: '#59a9ff',
          500: '#3186fb',
          600: '#1b66f0',
          700: '#1450dc',
          800: '#1743b2',
          900: '#193c8c',
        },
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d5d9e2',
          300: '#b0b8c8',
          400: '#8491a8',
          500: '#64738d',
          600: '#4f5c74',
          700: '#404a5e',
          800: '#383f4f',
          900: '#12161f',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'ui-serif', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18, 22, 31, 0.06), 0 8px 24px -12px rgba(18, 22, 31, 0.18)',
      },
    },
  },
  plugins: [],
};
