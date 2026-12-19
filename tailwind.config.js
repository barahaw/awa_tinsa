import { join } from 'path'

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // اللون البنفسجي الغامق (بقالة)
        primary: '#4a148c',
        primaryDark: '#1a001f',
        primaryLight: '#7b1fa2',
        // الأخضر (لللحال الأخرى)
        success: '#2e7d32',
        successLight: '#4caf50',
        // الأصفر (للبقالة)
        warning: '#ff9800',
        warningLight: '#ffb74d',
      },
      fontFamily: {
        // خط عربي واضح
        arabic: ['"Cairo"', 'sans-serif'],
        sans: ['"Cairo"', 'system-ui', 'sans-serif'],
      },
      direction: 'rtl',
    },
  },
 plugins: [],
}