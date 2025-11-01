module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  plugins: ['@typescript-eslint','react','import'],
  extends: ['eslint:recommended','plugin:react/recommended','plugin:@typescript-eslint/recommended','prettier'],
  settings: { react: { version: '18.0' } },
  env: { browser: true, es2021: true },
  rules: { 'react/react-in-jsx-scope': 'off' }
};
