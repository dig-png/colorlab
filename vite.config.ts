import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { resolveBase } from './scripts/pages-base.ts'
import { spaFallback } from './scripts/spa-404.ts'

// База для GitHub Pages вычисляется из окружения (GITHUB_REPOSITORY / PAGES_BASE):
// сборку можно перенести в другой репозиторий или к другому аккаунту без правок конфига.
// В тестах база всегда `/`, иначе маршруты приложения не совпадут с адресами в jsdom.
export default defineConfig(({ mode }) => ({
  base: mode === 'test' ? '/' : resolveBase(process.env),
  plugins: [react(), spaFallback()],
  test: {
    environment: 'jsdom',
    // threads не создаёт дочерних процессов: тесты запускаются и в песочницах,
    // где нельзя открыть pipe (например, в DSH на Windows).
    pool: 'threads',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
}))
