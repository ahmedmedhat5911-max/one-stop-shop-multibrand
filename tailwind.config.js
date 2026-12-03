/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: {
          50: '#fdf5f6',
          100: '#f9e6e8',
          200: '#f0c6cb',
          300: '#a84a55',
          400: '#8c2434',
          500: '#7a1f2b',
          600: '#6b1626',
          700: '#5c1220',
          800: '#4a0f1a',
          900: '#3d0e14',
          950: '#2b070d',
        },
        gold: {
          100: '#faf3dd',
          200: '#f4e4b8',
          300: '#e6c566',
          400: '#d4af37',
          500: '#b8942e',
          600: '#8f7322',
        },
        cream: '#f8f3ea',
      },
      fontFamily: {
        display: ['Amiri', 'serif'],
        body: ['Tajawal', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease-out both',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
      },
    },
  },
  plugins: [],
};
