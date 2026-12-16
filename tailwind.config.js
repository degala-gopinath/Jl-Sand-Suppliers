/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        jl: { yellow: '#F5C542', black: '#050a35', char: '#10234b', sand: '#D8BE96', ivory: '#F5F2EA', wa: '#25D366' },
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Archivo Black Fallback"', '"Arial Black"', 'Impact', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Jakarta Fallback"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
