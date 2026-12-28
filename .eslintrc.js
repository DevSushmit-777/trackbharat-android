module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
  },
  extends: 'eslint:recommended',
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'error',
    'eqeqeq': 'error',
    'curly': 'error',
    'semi': 'error',
  },
  ignorePatterns: ['node_modules/', 'www/assets/', 'www/*.js', 'android/'],
};
