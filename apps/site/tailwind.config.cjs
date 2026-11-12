/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@portfolioforge/themes/tailwind-preset')],
  content: ['./app/**/*.{ts,tsx}', '../../packages/*/src/**/*.{ts,tsx}']
};
