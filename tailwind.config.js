/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand — Figma: Brand/Primary/*
        wimbledon: {
          green: '#006633',
          'green-dark': '#0b2917',
          purple: '#540082',
        },
        // Carbon-derived neutrals from the Figma variable set
        text: {
          primary: '#121619',
          secondary: '#697077',
          muted: '#4a5565',
          oncolour: '#ffffff',
        },
        border: {
          subtle: '#e5e7eb',
          strong: '#dde1e6',
        },
        layer: {
          '01': '#ffffff',
          '02': '#f9fafb',
        },
        neutral: {
          '05': '#f2f4f8',
          '25': '#c1c7cd',
          '40': '#d1d5dc',
        },
        danger: '#da1e28',
      },
      fontFamily: {
        // Gotham is the AELTC brand face; system fallbacks keep metrics close.
        sans: ['AELTC Gotham', 'Montserrat', 'Helvetica Neue', 'Arial', 'sans-serif'],
        serif: ['Adobe Caslon Pro', 'Caslon', 'Georgia', 'serif'],
      },
      letterSpacing: {
        tightest: '-0.03em',
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '8px',
      },
      boxShadow: {
        bottom: '0px 2px 5px 0px rgba(0,0,0,0.15)',
        card: '0px 1px 2px 0px rgba(0,0,0,0.05)',
        panel: '0px 8px 24px 0px rgba(0,0,0,0.12)',
      },
      maxWidth: {
        shell: '1440px',
        content: '1312px',
      },
    },
  },
  plugins: [],
}
