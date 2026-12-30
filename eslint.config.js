import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import tseslint from '@typescript-eslint/eslint-plugin'
import react from '@eslint-react/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

/** Both React plugins check hooks. React's own has the last word, so the other's copies are off. */
const sharedRules = Object.keys(reactHooks.rules).filter((rule) => rule in react.rules)

export default defineConfig([
  globalIgnores(['dist', 'node_modules', 'coverage', 'playwright-report', '.vite']),
  js.configs.recommended,

  // App + test source: browser env
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['**/*.config.ts'],
    extends: [
      tseslint.configs['flat/recommended'],
      react.configs['recommended-typescript'],
      react.configs['disable-naming-convention'],
      reactHooks.configs.flat.recommended,
      jsxA11y.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
    rules: {
      ...Object.fromEntries(sharedRules.map((rule) => [`@eslint-react/${rule}`, 'off'])),
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // The lists here are fixed drawings: nothing is added to one or moves in it.
      '@eslint-react/no-array-index-key': 'off',
    },
  },

  // Build / test config files: node env
  {
    files: ['**/*.config.{ts,js,mjs}'],
    extends: [tseslint.configs['flat/recommended']],
    languageOptions: { globals: globals.node },
  },

  prettier,
])
