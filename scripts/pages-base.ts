/**
 * Правила вычисления base для сборки.
 *
 * Имя репозитория не должно быть зашито в код: один и тот же коммит может оказаться
 * в другой копии репозитория (другой аккаунт, другое имя), а GitHub Pages раздаёт
 * project-сайт по адресу `/<repo>/`. Поэтому база выводится из окружения сборки.
 */

/** Окружение сборки: `process.env` или его подмножество (например, в тестах). */
export type BuildEnv = Record<string, string | undefined>

const ROOT = '/'

/**
 * Приводит base к каноническому виду `/path/`.
 *
 * Пустая строка и `/` означают корень сайта. Значение должно быть путём,
 * а не полным URL.
 */
export function normalizeBase(value: string | undefined | null): string {
  const trimmed = (value ?? '').trim()
  if (!trimmed) return ROOT
  const collapsed = `/${trimmed}`.replace(/\/{2,}/g, '/')
  return collapsed.endsWith('/') ? collapsed : `${collapsed}/`
}

/**
 * Выводит base из `GITHUB_REPOSITORY` (`owner/repo`) — переменной, которую
 * GitHub Actions задаёт автоматически.
 *
 * Возвращает `null`, если переменная не задана или имеет неожиданный формат.
 */
export function baseFromRepository(repository: string | undefined): string | null {
  const [owner, repo] = (repository ?? '').split('/')
  if (!owner || !repo) return null
  // Сайт вида `<owner>.github.io` раздаётся из корня домена.
  if (/^[^/]+\.github\.io$/i.test(repo)) return ROOT
  return normalizeBase(repo)
}

/**
 * Вычисляет base сборки по приоритетам:
 *
 * 1. `PAGES_BASE` — ручное переопределение (свой домен, нестандартный подкаталог);
 * 2. `GITHUB_REPOSITORY` — имя репозитория в GitHub Actions;
 * 3. `/` — локальная сборка и предпросмотр.
 */
export function resolveBase(env: BuildEnv): string {
  const explicit = (env.PAGES_BASE ?? '').trim()
  if (explicit) return normalizeBase(explicit)

  const fromRepository = baseFromRepository(env.GITHUB_REPOSITORY)
  if (fromRepository) return fromRepository

  return ROOT
}

/**
 * Сколько сегментов пути занимает base: `/` → 0, `/colorlab/` → 1.
 *
 * Нужно для SPA-фолбэка на GitHub Pages: `404.html` сохраняет в query столько
 * сегментов пути, сколько не относится к base.
 */
export function countBaseSegments(base: string): number {
  return normalizeBase(base).split('/').filter(Boolean).length
}
