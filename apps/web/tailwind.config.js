/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['var(--font-sans)', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
      },
      colors: {
        black:        '#0A0A0A',
        'near-black': '#141414',
        dark:         '#1E1E1E',
        mid:          '#2D2D2D',
        border:       '#333333',
        muted:        '#666666',
        'light-muted':'#888888',
        light:        '#CCCCCC',
        'near-white': '#EBEBEB',
        white:        '#F5F5F5',
        success:      '#2A9D2A',
        warning:      '#E9A825',
        danger:       '#D94040',
      },
    },
  },
  plugins: [],
};
