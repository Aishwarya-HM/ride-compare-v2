/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        brand: {
          50:'var(--color-brand-50)', 100:'var(--color-brand-100)',
          200:'var(--color-brand-200)', 300:'var(--color-brand-300)',
          400:'var(--color-brand-400)', 500:'var(--color-brand-500)',
          600:'var(--color-brand-600)', 700:'var(--color-brand-700)',
          800:'var(--color-brand-800)', 900:'var(--color-brand-900)',
        },
      },
      maxWidth: { content: '1280px' },
    },
  },
  plugins: [],
};
