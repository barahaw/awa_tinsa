import js from '@eslint/js'
import globals from 'globals'
import reactPlugin from 'eslint-plugin-react'

const engineBan = {
  group: [
    'react', 'react-dom', 'react/jsx-runtime',
    '@supabase/**', 'dexie', 'dexie-react-hooks',
    '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
    '**/features/**', '**/adapters/**', '**/ui/**', '**/app/**'
  ],
  message: 'engine is pure: no react/supabase/dexie/features/adapters/ui/app imports'
}

export default [
  js.configs.recommended,
  {
    ignores: ['node_modules/**', 'dist/**', 'coverage/**', '*.config.js']
  },
  // ---------- general ----------
  {
    files: ['src/**/*.{js,jsx}'],
    plugins: { react: reactPlugin },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        ...globals.browser,
        ...globals.es2021
      }
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...reactPlugin.configs.flat.recommended.rules,
      ...reactPlugin.configs.flat['jsx-runtime'].rules,
      'react/prop-types': 'off',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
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
  // ---------- ports: engine only ----------
  {
    files: ['src/ports/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['react', 'react-dom', '@supabase/**', 'dexie',
            '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
            '@/modes/**', '@/lib/**'],
          message: 'ports are contracts: import engine only'
        }]
      }]
    }
  },
  // ---------- features: no adapters direct, no cross-feature imports except index.js ----------
  {
    files: ['src/features/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [
          {
            group: ['@/adapters/**', '**/adapters/**'],
            message: 'features must not import adapters directly; use context'
          },
          {
            group: ['@/features/**/*', '**/features/**/*'],
            message: 'features must not import other features except via index.js'
          }
        ]
      }]
    }
  },
  // ---------- ui: no features/adapters ----------
  {
    files: ['src/ui/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['@/features/**', '@/adapters/**', '**/features/**', '**/adapters/**'],
          message: 'ui components must not import features or adapters'
        }]
      }]
    }
  },
  // ---------- modes: engine only ----------
  {
    files: ['src/modes/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['react', 'react-dom', '@supabase/**', 'dexie',
            '@/features/**', '@/adapters/**', '@/ui/**', '@/app/**',
            '**/features/**', '**/adapters/**', '**/ui/**', '**/app/**'],
          message: 'modes may import engine only'
        }]
      }]
    }
  }
]
