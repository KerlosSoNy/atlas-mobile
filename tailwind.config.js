// Neutral tokens read CSS variables from global.css so they switch with the app theme
// (light / dark). Brand colours stay fixed.
const v = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Atlas brand tokens (mirrors atlas/src/app/globals.css)
        primary: '#D7141A',
        secondary: '#02AF66',
        danger: '#EF4444',
        warning: '#E3C205',
        background: v('background'),
        page: v('page'),
        surface: v('surface'),
        ink: v('ink'),
        muted: v('muted'),
        'icon-muted': v('icon-muted'),
        line: v('line'),
        'red-soft': v('red-soft'),
        'red-soft-line': '#EF9FA1',
        green: '#02AF66',
        'green-soft': v('green-soft'),
        success: '#00A991',
        yellow: '#E3C205',
        'soft-copy': { DEFAULT: '#175CD3', bg: v('soft-copy-bg') },
        'hard-copy': { DEFAULT: v('hard-copy'), bg: v('hard-copy-bg') },
        text: {
          primary: v('ink'),
          secondary: v('muted'),
          tertiary: v('icon-muted'),
        },
      },
      fontFamily: {
        // Add custom fonts if needed
      },
    },
  },
  plugins: [],
};
