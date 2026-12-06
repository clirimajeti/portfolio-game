// Rules the existing code still breaks: run on changed files (`eslint -c eslint.config.suggestions.ts <files>`).
// Move a rule into eslint.config.ts once its open hits reach 0.
import base from './eslint.config'

export default [
  ...base,
  {
    name: 'suggestions',
    files: ['src/**/*.{ts,vue}'],
    ignores: ['src/**/__tests__/**'],
    rules: {
      'no-nested-ternary': 'error',
      complexity: ['error', 10],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
    },
  },
]
