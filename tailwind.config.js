/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        // Small laptops and phones held sideways.
        short: { raw: '(max-height: 860px)' },
      },
      colors: {
        brand: {
          DEFAULT: '#e50914',
          dark: '#b20710',
          glow: '#ff2a36',
        },
        surface: {
          DEFAULT: '#0b0b0f',
          raised: '#14141a',
          card: '#1c1c24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', 'Inter', 'sans-serif'],
      },
      keyframes: {
        'page-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        // Slow drift across a still picture.
        drift: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.09) translateX(-1%)' },
        },
        settle: {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(48px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        deal: {
          '0%': { opacity: '0', transform: 'translateY(60px) rotate(-7deg) scale(0.9)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        tick: {
          '0%': { transform: 'scale(0.3)' },
          '60%': { transform: 'scale(1.35)' },
          '100%': { transform: 'scale(1)' },
        },
        fill: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'page-in': 'page-in 0.45s ease-out',
        'fade-in': 'fade-in 0.25s ease-out',
        // "backwards" hides items during their delay without leaving a stacking
        // context behind, so an enlarged card still sits above its neighbours.
        rise: 'page-in 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) backwards',
        'slide-in': 'slide-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) backwards',
        deal: 'deal 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.15) backwards',
        drift: 'drift 12s ease-out forwards',
        settle: 'settle 1.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
        tick: 'tick 0.35s ease-out',
        fill: 'fill 9s linear forwards',
        'pop-in': 'pop-in 0.25s ease-out',
        'toast-in': 'toast-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
