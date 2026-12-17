
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],

  theme: {
    extend: {
      colors: {
        jl: {
          yellow: '#C99524',
          black: '#FFFFFF',
          char: '#F7F3ED',
          sand: '#D8C3A5',
          ivory: '#242424',
          wa: '#25D366',

          primary: '#C99524',
          secondary: '#242424',
          background: '#F7F3ED',
          accent: '#E5BE65',
          sandstone: '#D8C3A5',
          white: '#FFFFFF',
        },
      },

      fontFamily: {
        display: [
          '"Playfair Display"',
          'Georgia',
          'serif',
        ],
        lux: [
          'Cinzel',
          '"Playfair Display"',
          'Georgia',
          'serif',
        ],
        body: [
          '"Plus Jakarta Sans"',
          '"Jakarta Fallback"',
          'system-ui',
          'sans-serif',
        ],

        sans: [
          '"Plus Jakarta Sans"',
          '"Jakarta Fallback"',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },

  plugins: [],
}
