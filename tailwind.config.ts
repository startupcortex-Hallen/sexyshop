import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        wine: {
          50: '#fbf3f5',
          100: '#f7e6ea',
          200: '#efc9d2',
          300: '#e2a1b0',
          400: '#cf6f88',
          500: '#b24664',
          600: '#962f4f',
          700: '#7a1f41',
          800: '#5e1532',
          900: '#431026',
          950: '#2a0817',
        },
        ink: {
          DEFAULT: '#171114',
          soft: '#3a2e33',
          muted: '#6f6267',
        },
        blush: '#f6e7e9',
        cream: '#fbf7f4',
        sand: '#f1e8e1',
        rosegold: '#c9939c',
        gold: '#c2a06b',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -18px rgba(42, 8, 23, 0.25)',
        card: '0 2px 18px -8px rgba(42, 8, 23, 0.18)',
        lift: '0 22px 50px -22px rgba(42, 8, 23, 0.4)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        'fade-up': 'fade-up 0.5s ease-out both',
        'slide-in-right': 'slide-in-right 0.3s ease-out both',
        'soft-pulse': 'soft-pulse 1.6s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
