import { describe, expect, it } from 'vitest'
import {
  baseFromRepository,
  countBaseSegments,
  normalizeBase,
  resolveBase,
} from '../../scripts/pages-base.ts'

describe('normalizeBase', () => {
  it('приводит путь к виду /path/', () => {
    expect(normalizeBase('colorlab')).toBe('/colorlab/')
    expect(normalizeBase('/colorlab')).toBe('/colorlab/')
    expect(normalizeBase('/colorlab/')).toBe('/colorlab/')
    expect(normalizeBase('//colorlab//')).toBe('/colorlab/')
  })

  it('пустое значение означает корень сайта', () => {
    expect(normalizeBase('')).toBe('/')
    expect(normalizeBase('   ')).toBe('/')
    expect(normalizeBase(undefined)).toBe('/')
    expect(normalizeBase(null)).toBe('/')
    expect(normalizeBase('/')).toBe('/')
  })

  it('сохраняет вложенный путь', () => {
    expect(normalizeBase('user/repo')).toBe('/user/repo/')
  })
})

describe('baseFromRepository', () => {
  it('project-сайт живёт в /<repo>/', () => {
    expect(baseFromRepository('rotat1ck/colorlab')).toBe('/colorlab/')
    expect(baseFromRepository('someone/troll-lab')).toBe('/troll-lab/')
  })

  it('сайт <owner>.github.io раздаётся из корня', () => {
    expect(baseFromRepository('someone/someone.github.io')).toBe('/')
    expect(baseFromRepository('Someone/Someone.GitHub.io')).toBe('/')
  })

  it('некорректное значение игнорируется', () => {
    expect(baseFromRepository(undefined)).toBeNull()
    expect(baseFromRepository('')).toBeNull()
    expect(baseFromRepository('colorlab')).toBeNull()
    expect(baseFromRepository('/colorlab')).toBeNull()
  })
})

describe('resolveBase', () => {
  it('по умолчанию — корень', () => {
    expect(resolveBase({})).toBe('/')
  })

  it('PAGES_BASE переопределяет имя репозитория', () => {
    expect(resolveBase({ PAGES_BASE: '/lab', GITHUB_REPOSITORY: 'a/colorlab' })).toBe('/lab/')
    expect(resolveBase({ PAGES_BASE: '/', GITHUB_REPOSITORY: 'a/colorlab' })).toBe('/')
  })

  it('пустой PAGES_BASE означает «не задан»', () => {
    expect(resolveBase({ PAGES_BASE: '', GITHUB_REPOSITORY: 'a/colorlab' })).toBe('/colorlab/')
    expect(resolveBase({ PAGES_BASE: '  ' })).toBe('/')
  })

  it('в GitHub Actions база берётся из GITHUB_REPOSITORY', () => {
    expect(resolveBase({ GITHUB_REPOSITORY: 'another-owner/colorlab' })).toBe('/colorlab/')
    expect(resolveBase({ GITHUB_REPOSITORY: 'another-owner/another-name' })).toBe('/another-name/')
    expect(resolveBase({ GITHUB_REPOSITORY: 'another-owner/another-owner.github.io' })).toBe('/')
  })
})

describe('countBaseSegments', () => {
  it('считает сегменты пути базы', () => {
    expect(countBaseSegments('/')).toBe(0)
    expect(countBaseSegments('/colorlab/')).toBe(1)
    expect(countBaseSegments('/colorlab')).toBe(1)
    expect(countBaseSegments('/user/repo/')).toBe(2)
  })
})
