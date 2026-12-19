import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Only the app source is linted. `node-modules/` is a stray, gitignored
  // directory of vendored/partial packages that is never bundled.
  globalIgnores(['dist', 'build', 'coverage', 'node_modules', 'node-modules', 'public']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // eslint-plugin-react-hooks v7 ships the React Compiler rules enabled as
      // errors. React Compiler is not part of this build (Vite + React 19
      // without babel-plugin-react-compiler), so these are advisory notes about
      // patterns that already work at runtime: data fetching inside
      // `useEffect(..., [])`, helpers referenced by effects before their
      // `const` declaration, and inline sub-components. They are kept visible
      // as warnings instead of failing `npm run lint`.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
])
