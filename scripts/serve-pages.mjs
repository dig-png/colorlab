import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'

/**
 * Локальная эмуляция GitHub Pages для собранного `dist/`.
 *
 * GitHub Pages раздаёт сайт из подкаталога `/<repo>/` и на неизвестный путь отдаёт
 * `404.html` со статусом 404 — обычный `vite preview` так не умеет и не показывает,
 * работают ли глубокие ссылки (`/converter?hex=...`).
 *
 * Запуск: `PAGES_BASE=/colorlab npm run preview:pages`
 */

const port = Number(process.env.PORT ?? 4174)
const root = join(process.cwd(), 'dist')
const base = `/${(process.env.PAGES_BASE ?? '/').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '')

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

function send(res, status, body, type) {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
  res.end(body)
}

createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)

  if (base && pathname !== base && !pathname.startsWith(`${base}/`)) {
    return send(res, 404, `Сайт раздаётся из ${base}/`, types['.html'])
  }

  let relative = pathname.slice(base.length) || '/'
  if (relative.endsWith('/')) relative += 'index.html'

  const file = normalize(join(root, relative))
  if (!file.startsWith(`${root}${sep}`)) {
    return send(res, 403, 'forbidden', types['.html'])
  }

  try {
    const body = await readFile(file)
    send(res, 200, body, types[extname(file)] ?? 'application/octet-stream')
  } catch {
    // Как на GitHub Pages: неизвестный путь отдаёт 404.html с кодом 404.
    const body = await readFile(join(root, '404.html'))
    send(res, 404, body, types['.html'])
  }
}).listen(port, () => {
  console.log(`GitHub Pages emulation: http://127.0.0.1:${port}${base}/`)
})
