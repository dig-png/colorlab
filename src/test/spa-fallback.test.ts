import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import fallbackTemplate from '../../scripts/spa-404.html?raw'
import { countBaseSegments } from '../../scripts/pages-base.ts'

/**
 * Тесты проверяют связку двух встроенных скриптов, которая отвечает за глубокие ссылки
 * на GitHub Pages: `404.html` переписывает путь в query, `index.html` возвращает его
 * в адресную строку до старта приложения. Скрипты берутся из настоящих файлов, поэтому
 * тест ловит рассинхронизацию шаблона и приложения.
 */

interface FakeLocation {
  protocol: string
  host: string
  pathname: string
  search: string
  hash: string
  replaced: string | null
  replace(url: string): void
}

interface FakeWindow {
  location: FakeLocation
  history?: { replaceState(state: unknown, title: string, url: string): void }
}

function fakeLocation(href: string): FakeLocation {
  const url = new URL(href)
  return {
    protocol: url.protocol,
    host: url.host,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    replaced: null,
    replace(next: string) {
      this.replaced = next
    },
  }
}

function extractScript(html: string, marker: string): string {
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1])
  const block = blocks.find((code) => code.includes(marker))
  if (!block) throw new Error(`Не найден встроенный скрипт с «${marker}»`)
  return block
}

/** Проигрывает 404.html и возвращает адрес, на который она перенаправила. */
function runFallback(path: string, base: string): string {
  const segments = String(countBaseSegments(base))
  const html = fallbackTemplate.replaceAll('__SPA_SEGMENTS__', segments)
  const script = extractScript(html, 'pathSegmentsToKeep')
  const location = fakeLocation(`https://example.github.io${path}`)
  const fakeWindow: FakeWindow = { location }
  new Function('window', script)(fakeWindow)
  if (!location.replaced) throw new Error('404.html не выполнила редирект')
  return location.replaced
}

/** Проигрывает восстановление адреса из index.html и возвращает итоговый путь. */
function runRestore(redirectUrl: string): string {
  const script = extractScript(indexHtml, 'history.replaceState')
  const location = fakeLocation(redirectUrl)
  let restored: string | null = null
  const fakeWindow: FakeWindow = {
    location,
    history: {
      replaceState(_state: unknown, _title: string, url: string) {
        restored = url
      },
    },
  }
  new Function('window', script)(fakeWindow)
  if (restored === null) throw new Error('index.html не восстановила адрес')
  return restored
}

function expectRoundTrip(base: string, path: string, expected = path): void {
  expect(runRestore(runFallback(path, base))).toBe(expected)
}

describe('SPA-фолбэк для GitHub Pages', () => {
  it('шаблон содержит плейсхолдер для числа сегментов', () => {
    expect(fallbackTemplate).toContain('__SPA_SEGMENTS__')
  })

  it('project-сайт: маршруты и query восстанавливаются', () => {
    expectRoundTrip('/colorlab/', '/colorlab/converter')
    expectRoundTrip('/colorlab/', '/colorlab/palette?hex=%23ff8800')
    expectRoundTrip('/colorlab/', '/colorlab/library?tag=%D1%82%D1%91%D0%BF%D0%BB%D0%B0%D1%8F')
    expectRoundTrip('/colorlab/', '/colorlab/library?tag=warm&sort=name')
  })

  it('project-сайт: вложенные пути и якорь', () => {
    expectRoundTrip('/colorlab/', '/colorlab/some/deep/path')
    expectRoundTrip('/colorlab/', '/colorlab/converter#main')
    // Адрес без завершающего слеша восстанавливается как корень сайта.
    expectRoundTrip('/colorlab/', '/colorlab', '/colorlab/')
  })

  it('корень сайта (<user>.github.io) работает без сегмента репозитория', () => {
    expectRoundTrip('/', '/converter')
    expectRoundTrip('/', '/contrast?fg=%23ffffff&bg=%23000000')
    expectRoundTrip('/', '/a/b/c')
    expectRoundTrip('/', '/unknown')
  })

  it('вложенная база (ручной PAGES_BASE) учитывает все сегменты', () => {
    expectRoundTrip('/owner/repo/', '/owner/repo/palette')
    expectRoundTrip('/owner/repo/', '/owner/repo/library?tag=x')
    expectRoundTrip('/owner/repo/', '/owner/repo/a/b')
  })
})
