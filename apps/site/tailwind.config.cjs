/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@portfolioforge/themes/tailwind-preset')],
  content: [
    './app/**/*.{ts,tsx}',
    '../../packages/*/src/**/*.{ts,tsx}',
    // One 4 MB line of picture data: Tailwind's scan of it never ends.
    '!../../packages/export/src/readme/games-data.ts'
  ]
};
