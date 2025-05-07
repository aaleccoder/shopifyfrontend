import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary Colors
        'navy': '#143656',
        'navy-dark': 'var(--color-navy-dark)',
        'golden': 'var(--color-golden)',
        'midnight': 'var(--color-midnight)',
        'steel': 'var(--color-steel)',
        'fog': 'var(--color-fog)',
        'slate': 'var(--color-slate)',
        'teal': 'var(--color-teal)',
        'text-dark': 'var(--color-text-dark)',
        'text-medium': 'var(--color-text-medium)',
        'white': 'var(--color-white)',
        
        // States and Hover
        'navy-hover': 'var(--color-navy-hover)',
        'golden-hover': 'var(--color-golden-hover)',
        'steel-hover': 'var(--color-steel-hover)',
        
        // Feedback States
        'info': 'var(--color-info)',
        'warning': 'var(--color-warning)',
        'error': 'var(--color-error)',
        'success': 'var(--color-success)',
        
        // Semantic Colors
        'dark': 'var(--color-dark)',
        'light': 'var(--color-light)',
        'primary': 'var(--color-primary)',
        'primary-dark': 'var(--color-primary-dark)',
        'secondary': 'var(--color-secondary)',
        'accent': 'var(--color-accent)',
        'background': 'var(--color-background)',
        'text': 'var(--color-text)',
        'text-light': 'var(--color-text-light)',
        
        // Navigation
        'navbar': 'var(--color-navbar)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'subtle-scale-pulse': {
          '0%, 100%': { transform: 'scale(1)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' },
          '50%': { transform: 'scale(1.015)', boxShadow: '0 10px 36px rgba(0,0,0,0.14)' },
        }
      },
      animation: {
        'fadeIn': 'fadeIn 0.2s ease-out',
        'subtle-scale-pulse': 'subtle-scale-pulse 2.5s ease-in-out infinite'
      }
    },
  },
  plugins: [],
} satisfies Config