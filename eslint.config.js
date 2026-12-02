// Configuração do ESLint (flat config). As fronteiras da arquitetura limpa viram regras:
// as dependências apontam para dentro, e o motor não depende de ninguém.
import js from '@eslint/js'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const RELATIVE = String.raw`\.{1,2}/`

/** Só permite imports relativos e os módulos listados (regex), em `src/`. */
const onlyImports = (allowed, message) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          regex:
            allowed.length === 0 ? `^(?!${RELATIVE})` : `^(?!${RELATIVE}|(${allowed.join('|')})$)`,
          message,
        },
      ],
    },
  ],
})

/** Proíbe pacotes internos específicos (e sempre os imports profundos). */
const forbidPackages = (names, message) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        { group: names.map((name) => `@five-weave/${name}`), message },
        { group: ['@five-weave/*/*'], message: 'Importe só a entrada do pacote.' },
      ],
    },
  ],
})

/** Pacotes puros: sem I/O, sem relógio, sem aleatoriedade fora do PRNG com semente. */
const pureRules = {
  'no-restricted-globals': [
    'error',
    ...[
      'window',
      'document',
      'navigator',
      'localStorage',
      'sessionStorage',
      'fetch',
      'crypto',
      'performance',
      'process',
      'console',
      'setTimeout',
      'setInterval',
      'Date',
    ].map((name) => ({ name, message: 'Pacote puro: sem I/O, relógio ou APIs de ambiente.' })),
  ],
  'no-restricted-properties': [
    'error',
    { object: 'Math', property: 'random', message: 'Use o PRNG com semente; nunca Math.random.' },
  ],
}

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/',
      '**/dist/',
      '**/coverage/',
      '**/.wrangler/',
      '**/worker-configuration.d.ts',
      '**/test-results/',
      '**/playwright-report/',
      'docs/',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  svelte.configs.recommended,
  svelte.configs.prettier,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.svelte'],
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ['**/*.js', '**/*.mjs'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['apps/web/src/**'],
    languageOptions: { globals: globals.browser },
  },

  // Fronteiras entre pacotes (só no código de produção, em src/).
  {
    files: ['packages/engine/src/**'],
    rules: { ...pureRules, ...onlyImports([], 'O motor não depende de nenhum pacote.') },
  },
  {
    files: ['packages/content/src/**'],
    rules: {
      ...pureRules,
      ...onlyImports(['@five-weave/engine', 'zod(/.*)?'], 'content só depende do motor e do Zod.'),
    },
  },
  {
    files: ['packages/bots/src/**'],
    rules: {
      ...pureRules,
      ...onlyImports(
        ['@five-weave/engine', '@five-weave/content'],
        'Bots só usam o motor e o conteúdo (e só a SeatView).',
      ),
    },
  },
  {
    files: ['packages/protocol/src/**'],
    rules: onlyImports(
      ['@five-weave/engine', '@five-weave/content', '@five-weave/kit', 'zod(/.*)?'],
      'protocol só depende do motor, do conteúdo, do kit e do Zod.',
    ),
  },
  {
    files: ['packages/kit/src/**'],
    rules: forbidPackages(
      ['engine', 'content', 'bots', 'sim', 'web', 'server'],
      'O kit é agnóstico de jogo: conhece só a GameDefinition.',
    ),
  },
  {
    files: ['packages/sim/src/**'],
    rules: forbidPackages(['web', 'server'], 'A simulação não depende dos apps.'),
  },
  {
    files: ['apps/web/src/**'],
    rules: forbidPackages(['server', 'sim'], 'O app web não depende do servidor nem da simulação.'),
  },
  {
    // A interface só desenha a visão e envia ações: nunca calcula regra nem roda a partida.
    // Só o sandbox de desenvolvimento faz o papel do servidor.
    files: ['apps/web/src/**'],
    ignores: ['apps/web/src/sandbox/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@five-weave/engine',
              importNames: [
                'newGame',
                'transition',
                'legalMoves',
                'playableCells',
                'cutTargets',
                'isDead',
                'isStuck',
                'newSeams',
                'viewFor',
              ],
              message:
                'A interface só desenha a visão (SeatView/TableView); regras ficam no motor.',
            },
            {
              name: '@five-weave/bots',
              message: 'Bots rodam no servidor (ou no sandbox), nunca na interface.',
            },
          ],
          patterns: [
            {
              group: ['@five-weave/server', '@five-weave/sim'],
              message: 'O app web não depende do servidor nem da simulação.',
            },
            { group: ['@five-weave/*/*'], message: 'Importe só a entrada do pacote.' },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/server/src/**'],
    rules: forbidPackages(['web', 'sim'], 'O servidor não depende do app web nem da simulação.'),
  },
)
