import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const restrict = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default tseslint.config(
  { ignores: ['**/dist/**', '**/.next/**', '**/next-env.d.ts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // One thing, one word. See docs/naming.md.
  {
    rules: {
      'no-restricted-syntax': [
        'error',
        ...['Identifier[name=', 'Literal[value=', 'JSXText[value='].map(
          (node) => ({
            selector: `${node}/compan(y|ies)|super[ _-]?admin/i]`,
            message: 'Use "tenant" and "admin". See docs/naming.md.',
          }),
        ),
        {
          selector:
            'TemplateElement[value.raw=/compan(y|ies)|super[ _-]?admin/i]',
          message: 'Use "tenant" and "admin". See docs/naming.md.',
        },
      ],
    },
  },
  // One file, one purpose. See docs/code-structure.md.
  { rules: { 'max-classes-per-file': ['error', 1] } },
  {
    // A module may never import another module. Share through contracts or events.
    files: ['modules/**/*.ts'],
    rules: restrict([
      {
        group: ['@ops/module-*'],
        message: 'Modules must not import each other.',
      },
    ]),
  },
  {
    files: ['packages/**/*.{ts,tsx}'],
    rules: restrict([
      {
        group: ['@ops/module-*'],
        message: 'Shared packages must not depend on modules.',
      },
    ]),
  },
  {
    files: ['apps/web/**/*.{ts,tsx}', 'apps/admin/**/*.{ts,tsx}'],
    rules: restrict([
      {
        group: ['@ops/module-*', '@ops/db', '@ops/events'],
        message: 'Frontends reach the backend only through @ops/api-client.',
      },
    ]),
  },
);
