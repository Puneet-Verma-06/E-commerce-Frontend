/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E5C76B',
          dark: '#A07C30',
        },
        surface: '#111111',
        card: '#181818',
        'card-hover': '#202020',
        border: '#2a2a2a',
        muted: '#888888',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      animation: {
        marquee: 'marquee 35s linear infinite',
        'fade-in-up': 'fadeInUp 0.7s ease-out both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        'slide-down': 'slideDown 0.3s ease-out both',
        'slide-left': 'slideLeft 0.3s ease-out both',
        'zoom-in': 'zoomIn 0.4s ease-out both',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideLeft: {
          from: { opacity: '0', transform: 'translateX(100%)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        zoomIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #A07C30 0%, #C9A84C 50%, #E5C76B 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0a0a0a 0%, #181818 100%)',
      },
      boxShadow: {
        gold: '0 0 30px rgba(201,168,76,0.25)',
        'gold-sm': '0 0 15px rgba(201,168,76,0.15)',
        'gold-md': '0 0 25px rgba(201,168,76,0.20)',
        card: '0 20px 60px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
