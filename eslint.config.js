import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import layerImports from './tools/eslint/layer-imports.js';

// Import boundaries between layers and external services.
const aiSdk = {
  group: ['openai', 'openai/*'],
  message: 'Solo modules/ai puede importar el SDK de IA.',
};
const prismaClient = {
  group: ['@prisma/*', '**/database/generated/**'],
  message: 'Prisma solo se usa en repositorios y en database.',
};
const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default defineConfig([
  globalIgnores(['**/dist/**', '**/coverage/**', '**/generated/**', 'docs/**']),
  {
    files: ['**/*.{js,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
  // Later blocks override earlier ones for the files they match.
  {
    files: ['apps/api/src/**/*.{ts,tsx}'],
    rules: restrictImports(aiSdk, prismaClient),
  },
  {
    files: ['apps/api/src/database/**/*.ts', 'apps/api/src/**/*.repository.ts'],
    rules: restrictImports(aiSdk),
  },
  {
    files: ['apps/api/src/modules/ai/**/*.ts'],
    rules: restrictImports(prismaClient),
  },
  {
    files: ['apps/api/src/modules/ai/**/*.repository.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: { orbita: { rules: { 'layer-imports': layerImports } } },
    rules: { 'orbita/layer-imports': 'error' },
  },
  prettier,
]);
