/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F7F2',
        forest: '#243D32',
        'forest-dark': '#1B2F26',
        terracotta: '#D77A50',
        'terracotta-dark': '#C1673F',
        charcoal: '#292C29',
        muted: '#73766F',
        border: '#EAE8E0',
        surface: '#FFFFFF',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      maxWidth: {
        content: '1200px',
      },
      borderRadius: {
        card: '8px',
        control: '6px',
      },
      boxShadow: {
        subtle: '0 2px 12px rgba(41, 44, 41, 0.04)',
        elevated: '0 10px 30px rgba(41, 44, 41, 0.08)',
      },
    },
  },
  plugins: [],
};
