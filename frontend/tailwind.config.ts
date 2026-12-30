import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#172B4D',
          deep: '#10213A',
          light: '#243F6B',
        },
        accent: {
          DEFAULT: '#3478F6',
          hover: '#2463DC',
          soft: '#EEF4FF',
        },
        surface: {
          DEFAULT: '#F7F9FC',
          card: '#FFFFFF',
        },
        ink: {
          primary: '#172033',
          secondary: '#68758A',
          muted: '#94A3B8',
        },
        borderc: {
          DEFAULT: '#E5EAF1',
          strong: '#CBD5E1',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-jakarta)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 33, 58, 0.04), 0 4px 16px rgba(16, 33, 58, 0.04)',
        'card-hover': '0 4px 12px rgba(16, 33, 58, 0.06), 0 16px 32px rgba(16, 33, 58, 0.08)',
        elevated: '0 12px 40px rgba(16, 33, 58, 0.12)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.35s ease-out',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
