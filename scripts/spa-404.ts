import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { countBaseSegments } from './pages-base.ts'

/** Шаблон страницы-фолбэка, который при сборке попадает в `dist/404.html`. */
const TEMPLATE_PATH = 'scripts/spa-404.html'

/** Плейсхолдер, который заменяется на число сегментов base. */
const SEGMENTS_PLACEHOLDER = '__SPA_SEGMENTS__'

/**
 * GitHub Pages не знает о history-роутинге и отдаёт `404.html` на неизвестные пути.
 *
 * Плагин подставляет в шаблон число сегментов base, чтобы после редиректа приложение
 * восстановило исходный маршрут. Количество сегментов зависит от адреса сайта, поэтому
 * файл генерируется при сборке, а не лежит готовым в `public/`.
 */
export function spaFallback(): Plugin {
  let root = process.cwd()
  let base = '/'

  return {
    name: 'colorlab:spa-404',
    apply: 'build',
    configResolved(config) {
      root = config.root
      base = config.base
    },
    generateBundle() {
      const template = readFileSync(resolve(root, TEMPLATE_PATH), 'utf8')
      const segments = String(countBaseSegments(base))
      const source = template.replaceAll(SEGMENTS_PLACEHOLDER, segments)
      this.emitFile({ type: 'asset', fileName: '404.html', source })
    },
  }
}
