/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'soc-bg': '#0B1220',
        'soc-sidebar': '#111827',
        'soc-card': '#1E293B',
        'soc-blue': '#3B82F6',
        'soc-green': '#22C55E',
        'soc-yellow': '#F59E0B',
        'soc-red': '#EF4444',
        'soc-text': '#F8FAFC',
        'soc-muted': '#94A3B8',
      },
      borderRadius: {
        'soc-card': '16px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
