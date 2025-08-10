/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{astro,html,js,jsx,ts,tsx}',
    './netlify/functions/**/*.{ts,js}'
  ],
  theme: {
    extend: {
      colors: {
        positive: '#10b981',
        negative: '#ef4444',
        neutral: '#6b7280'
      }
    }
  },
  plugins: []
};


