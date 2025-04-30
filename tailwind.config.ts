import type { Config } from 'tailwindcss'

export default {
  content: ['./app/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Colores principales
        'navy': '#143656',
        'golden': '#f4b000',
        'midnight': '#0b1c2c',
        'steel': '#dce3ec',
        'fog': '#f2f5f9',
        'slate': '#7a8c99',
        'teal': '#267e94',
        'text-dark': '#0f1e2e',
        'text-medium': '#4e5d6c',
        
        // Estados hover
        'navy-hover': '#0f2a44',
        'golden-hover': '#d39d00',
        'steel-hover': '#cbd6e1',
        
        // Estados de feedback
        'info': '#b0d6e4',
        'warning': '#f9cd58',
        'error': '#e15a5a',
        'success': '#5cbf7c'
      }
    },
  },
  plugins: [],
} satisfies Config