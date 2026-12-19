import js from '@eslint/js'

const engineBan = {
  group: [
    'react', 'react-dom', 'react/jsx-runtime',
    '@supabase/**', 'dexie', 'dexie-react-hooks',
    '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
    '**/features/**', '**/adapters/**', '**/ui/**', '**/app/**'
  ],
  message: 'engine نقي: ممنوع استيراد react أو supabase أو dexie أو features أو adapters أو ui أو app'
}

export default [
  js.configs.recommended,
  {
    ignores: ['node_modules/**', 'dist/**', 'coverage/**', '*.config.js']
  },
  // ---------- قواعد عامة ----------
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true }
      },
      globals: {
        window: 'readonly', document: 'readonly', console: 'readonly',
        navigator: 'readonly', crypto: 'readonly', localStorage: 'readonly',
        indexedDB: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly',
        setInterval: 'readonly', clearInterval: 'readonly', fetch: 'readonly',
        AbortController: 'readonly', URL: 'readonly', URLSearchParams: 'readonly'
      }
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
      'eqeqeq': 'error',
      'prefer-const': 'error'
    }
  },
  // ---------- engine: العزل الكامل ----------
  {
    files: ['src/engine/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [engineBan] }]
    }
  },
  // ---------- ports: من engine فقط ----------
  {
    files: ['src/ports/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['react', 'react-dom', '@supabase/**', 'dexie',
            '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
            '@/modes/**', '@/lib/**'],
          message: 'ports عقود فقط: تستورد من engine فقط'
        }]
      }]
    }
  },
  // ---------- features: ممنوع adapters مباشرة، وميزة لا تستورد ميزة إلا عبر index.js ----------
  {
    files: ['src/features/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          {
            group: ['@/adapters/**', '**/adapters/**'],
            message: 'features ممنوع تستورد adapters مباشرة — خدها من الـContext'
          },
          {
            group: ['@/features/**/*', '**/features/**/*'],
            message: 'ميزة لا تستورد من ميزة ثانية إلا عبر index.js تبعها'
          }
        ]
      }]
    }
  },
  // ---------- ui: ممنوع features وadapters ----------
  {
    files: ['src/ui/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['@/features/**', '@/adapters/**', '**/features/**', '**/adapters/**'],
          message: 'ui مكوّنات عامة: ممنوع استيراد features أو adapters'
        }]
      }]
    }
  },
  // ---------- modes: من engine فقط ----------
  {
    files: ['src/modes/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['react', 'react-dom', '@supabase/**', 'dexie',
            '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
            '**/features/**', '**/adapters/**', '**/ui/**', '**/app/**'],
          message: 'modes تستورد من engine فقط'
        }]
      }]
    }
  },
  // ---------- JSX للملفات .jsx ----------
  {
    files: ['src/**/*.jsx'],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true }
      }
    }
  }
]
