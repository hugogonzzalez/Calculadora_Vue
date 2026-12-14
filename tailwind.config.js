/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        // Colores neón propios: text-neon-pink, ring-neon-cyan, bg-neon-yellow...
        neon: {
          pink: '#ff2bd6',
          green: '#39ff14',
          cyan: '#00f0ff',
          yellow: '#f5ff00',
          orange: '#ff8a00',
          violet: '#b026ff',
        },
        fondo: '#07070d',
        panel: '#11111c',
      },
    },
  },
  plugins: [],
}
