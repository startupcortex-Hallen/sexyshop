import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        wine: {
          50: '#fdf0f6',
          100: '#fad6e5',
          200: '#f7b7d2',
          300: '#f392bf',
          400: '#f062a5',
          500: '#e83e8c',
          600: '#cc2d74',
          700: '#c72c70',
          800: '#b3245f',
          900: '#3b1c2b',
          950: '#24131d',
        },
        ink: {
          DEFAULT: '#292329',
          soft: '#4b3f46',
          muted: '#6f636a',
        },
        blush: '#fce4ec',
        cream: '#f5f3f4',
        sand: '#ffffff',
        rosegold: '#f7b7d2',
        gold: '#c2a06b',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -18px rgba(36, 19, 29, 0.25)',
        card: '0 2px 18px -8px rgba(36, 19, 29, 0.18)',
        lift: '0 22px 50px -22px rgba(36, 19, 29, 0.4)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'page-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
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
        'page-in': 'page-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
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
