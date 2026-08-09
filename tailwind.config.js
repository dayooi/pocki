/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F2EDE3',
          deep: '#E8E1D3',
          edge: '#DBD2C0',
        },
        ink: {
          DEFAULT: '#1B4FA8',
          soft: '#3E6FC0',
          wash: '#C7D6EE',
        },
        pencil: {
          DEFAULT: '#2B2A28',
          soft: '#6B655C',
          faint: '#A29A8D',
        },
        blush: {
          DEFAULT: '#EFA4B8',
          deep: '#E2607F',
          wash: '#F8DCE3',
        },
        register: {
          screen: '#D7DCA8',
          body: '#C9C6BE',
          shade: '#A9A69E',
        },
        belt: {
          DEFAULT: '#B9BCC0',
          dark: '#5F646A',
        },
      },
      fontFamily: {
        // SF Pro Rounded on Apple devices via `ui-rounded`; Nunito elsewhere.
        rounded: [
          'ui-rounded',
          '"SF Pro Rounded"',
          '-apple-system-rounded',
          '"Nunito Variable"',
          'system-ui',
          'sans-serif',
        ],
      },
      boxShadow: {
        sticker: '0 6px 14px rgba(43, 42, 40, 0.22)',
        lift: '0 10px 24px rgba(43, 42, 40, 0.16)',
      },
      keyframes: {
        'belt-scroll': {
          from: { backgroundPositionX: '0px' },
          to: { backgroundPositionX: '-72px' },
        },
        'sparkle-pop': {
          '0%': { opacity: '0', transform: 'scale(0.4)' },
          '45%': { opacity: '1', transform: 'scale(1.08)' },
          '100%': { opacity: '0', transform: 'scale(1.3)' },
        },
        'gentle-bob': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
      animation: {
        'belt-scroll': 'belt-scroll 900ms linear infinite',
        'sparkle-pop': 'sparkle-pop 700ms ease-out forwards',
        'gentle-bob': 'gentle-bob 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
