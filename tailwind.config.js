module.exports = {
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
        background: '#FFFFFF',
        page: '#F9FAFB',
        surface: '#F9FAFB',
        ink: '#101828',
        muted: '#747982',
        'icon-muted': '#9DA0A7',
        line: '#EAECF0',
        'red-soft': '#FBE8E8',
        'red-soft-line': '#EF9FA1',
        green: '#02AF66',
        'green-soft': '#E6F7F0',
        success: '#00A991',
        yellow: '#E3C205',
        'soft-copy': { DEFAULT: '#175CD3', bg: '#E8EFFB' },
        'hard-copy': { DEFAULT: '#344054', bg: '#EBECEE' },
        text: {
          primary: '#101828',
          secondary: '#747982',
          tertiary: '#9DA0A7',
        },
      },
      fontFamily: {
        // Add custom fonts if needed
      },
    },
  },
  plugins: [],
};