import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['dist', 'node_modules', '.specify', '.speckit', 'coverage'],
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx', 'tests/**/*.ts', 'tests/**/*.tsx'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      eslintConfigPrettier,
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.vitest,
      },
    },
    rules: {
      // Constitution Principle II: no `any` anywhere.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Explicit over implicit.
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    // Constitution Principle III: core/ is pure domain logic — no React/store.
    files: ['src/core/**/*.ts', 'src/core/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'core modules must not import React (Constitution Principle III)',
            },
            {
              name: 'react-dom',
              message: 'core modules must not import react-dom (Constitution Principle III)',
            },
            {
              name: 'zustand',
              message: 'core modules must be pure and must not import the UI store (Constitution Principle III)',
            },
          ],
        },
      ],
    },
  }
);
