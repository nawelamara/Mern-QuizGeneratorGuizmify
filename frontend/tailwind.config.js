/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Space theme colors
        'space-950': '#020617', // Deepest space
        'space-900': '#0f172a', // Deep space
        'space-800': '#1e293b', // Space
        'space-700': '#334155', // Lighter space
        'space-600': '#475569', // Even lighter space
        
        // Accent colors
        'cosmic-purple': '#6C3CE9', // Primary accent
        'stellar-blue': '#1B9CFC', // Secondary accent
        'nebula-pink': '#FD3A69', // Tertiary accent
        'aurora-green': '#2FDD92', // Success color
      },
      animation: {
        'fadeIn': 'fadeIn 0.5s ease-in-out forwards',
        'fadeOut': 'fadeOut 0.5s ease-in-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        fadeOut: {
          '0%': { opacity: 1, transform: 'translateY(0)' },
          '100%': { opacity: 0, transform: 'translateY(10px)' },
        },
      },
      boxShadow: {
        'glow': '0 0 15px rgba(107, 60, 233, 0.4)',
      }
    },
  },
  plugins: [],
};