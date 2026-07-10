/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        abyss: {
          950: '#020810',
          900: '#061018',
          800: '#0a1a28',
          700: '#0e2438',
          600: '#143048',
        },
        cyan: {
          glow: '#5eead4',
          soft: '#67e8f9',
          dim: '#22d3ee',
          deep: '#0891b2',
        },
        bio: {
          green: '#4ade80',
          blue: '#38bdf8',
          violet: '#a78bfa',
          pink: '#f472b6',
        },
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(94, 234, 212, 0.08)',
        panel: '0 4px 24px rgba(2, 8, 16, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        scan: 'scan 1.5s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
