/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        handpan: {
          body: '#1b1b2f',
          ding: '#e8e3d3',
          accent: '#2d1b69',
        },
      },
    },
  },
  plugins: [],
};
