/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        /* Backward-compatible aliases */
        gold: '#C9A24B',
        dark: '#0B0B0C',
        card: '#141416',
        border: '#2A2A2E',
        /* Design system tokens */
        bg: '#0B0B0C',
        'bg-elevated': '#141416',
        surface: '#1A1A1D',
        'surface-elevated': '#222226',
        ivory: '#F5F3EF',
        accent: '#C9A24B',
        'accent-hover': '#D9B35C',
        'accent-dark': '#8A6F2E',
        text: '#F5F3EF',
        'text-secondary': '#A8A39A',
        'text-muted': '#6B6660',
        'border-strong': '#3A3A3F',
        success: '#4A7C59',
        error: '#A84A3F',
        'error-light': '#F0A79C',
        warning: '#B8862F',
        'warning-light': '#E6BC6A',
        info: '#4A6B7C',
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        xl: '24px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,0.4)',
        md: '0 4px 12px rgba(0,0,0,0.45)',
        lg: '0 12px 32px rgba(0,0,0,0.55)',
        accent: '0 4px 16px rgba(201,162,75,0.18)',
      },
      letterSpacing: {
        tight: '-0.02em',
        wide: '0.08em',
        widest: '0.18em',
      },
    },
  },
  plugins: [],
}
