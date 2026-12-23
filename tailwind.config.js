/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Named after the picture house they come from. Contrast on `velvet`:
      // chalk 15:1, haze 9:1, ticket 11:1, rose 8:1.
      colors: {
        velvet: {
          DEFAULT: '#24102b', // page
          raised: '#341a3c', // panels, controls
          line: '#5b3a64', // borders
        },
        ticket: {
          DEFAULT: '#f7c948', // the one accent: tickets, primary actions, current page
          deep: '#e5b02a',
        },
        chalk: '#f6edf4', // main text
        haze: '#cdb5d1', // secondary text
        rose: '#ff9aa8', // errors only
      },
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', 'system-ui', 'sans-serif'],
        display: ['"Hepta Slab Variable"', 'Rockwell', 'Georgia', 'serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        // The stub slides back into place when another film is picked.
        stub: {
          '0%': { transform: 'translateX(14px) rotate(1.5deg)' },
          '100%': { transform: 'none' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        stub: 'stub 0.35s cubic-bezier(0.2, 0.9, 0.3, 1)',
        'toast-in': 'toast-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
