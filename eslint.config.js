import babelParser from '@babel/eslint-parser';

const rules = {
  'no-constant-binary-expression': 'error',
  'no-debugger': 'error',
  'no-dupe-keys': 'error',
  'no-unreachable': 'error',
};

export default [
  { ignores: ['dist/**', 'dist-regression/**', 'playwright-report/**', 'test-results/**'] },
  {
    files: ['**/*.js'],
    rules: { ...rules, 'no-undef': 'error', 'no-unused-vars': ['error', { args: 'none' }] },
    languageOptions: {
      globals: { console: 'readonly', process: 'readonly', structuredClone: 'readonly' },
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          babelrc: false,
          configFile: false,
          parserOpts: { plugins: ['typescript', 'jsx'] },
        },
      },
    },
    rules,
  },
];
