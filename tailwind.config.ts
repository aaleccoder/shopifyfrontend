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
      }
    },
  },
  plugins: [],
} satisfies Config