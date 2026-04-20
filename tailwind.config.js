/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F47920',
          dark: '#D4651A',
          light: '#FEF3E8',
          50: '#FEF9F3',
          100: '#FDDFC5',
          500: '#F47920',
          600: '#D4651A',
        },
        navy: {
          DEFAULT: '#1B2A6B',
          dark: '#0D1B4B',
          light: '#F8F9FF',
          50: '#F8F9FF',
          100: '#EEF1F8',
          200: '#D5DCF0',
          300: '#B3C0E0',
          500: '#3D5494',
          700: '#1B2A6B',
          800: '#142055',
          900: '#0D1B4B',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.25s ease-out',
        'pulse-danger': 'pulseDanger 1.5s ease-in-out infinite',
        'skeleton': 'skeleton 1.5s ease-in-out infinite',
        'bar-fill': 'barFill 0.9s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseDanger: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(220,38,38,0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(220,38,38,0)' },
        },
        skeleton: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        barFill: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--bar-width)' },
        },
      },
      boxShadow: {
        'card': '0 1px 4px rgba(27,42,107,0.08), 0 4px 16px rgba(27,42,107,0.04)',
        'card-hover': '0 4px 12px rgba(27,42,107,0.14), 0 8px 24px rgba(27,42,107,0.08)',
        'sidebar': '2px 0 16px rgba(13,27,75,0.12)',
      },
    },
  },
  plugins: [],
}
