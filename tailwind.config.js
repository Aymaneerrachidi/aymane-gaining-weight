/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#07080C',
        surface: '#0C1220',
        card:    '#101828',
        border:  '#1A2540',
        orange:  '#FF6B2B',
        cyan:    '#00D9FF',
        green:   '#3DFFA0',
        red:     '#FF3B5C',
        text:    '#E8F0FF',
        muted:   '#4A5880',
      },
      fontFamily: {
        display: ['Bebas Neue', 'sans-serif'],
        body:    ['Outfit', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'spin-slow':  'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in':    'fadeIn 0.4s ease forwards',
        'slide-up':   'slideUp 0.4s ease forwards',
        'glow':       'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        glow:    { from: { boxShadow: '0 0 10px rgba(255,107,43,0.3)' }, to: { boxShadow: '0 0 25px rgba(255,107,43,0.7)' } },
      },
    },
  },
  plugins: [],
}
