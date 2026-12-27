export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#06150f',
        forest: '#0c2419',
        emerald2: '#123324',
        parchment: '#f4ebd8',
        ivory: '#f6f0e3',
        cream: '#efe5d1',
        brass: '#cfa968',
        champagne: '#e3c790',
        sage: '#9db4a3',
        ink: '#242016',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
