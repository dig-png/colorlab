import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { useColorStore } from '../store/colorStore'
import { useLibraryStore } from '../store/libraryStore'

function Boom(): never {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    localStorage.clear()
    useColorStore.getState().reset()
    useLibraryStore.getState().reset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('«Сбросить данные» очищает и localStorage, и состояние сторов', async () => {
    useColorStore.getState().setColor('#123456')
    useLibraryStore
      .getState()
      .add({ name: 'Тест', tags: [], colors: ['#111111', '#222222', '#333333'] })

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Сбросить данные' }))

    expect(useLibraryStore.getState().palettes).toEqual([])
    expect(useColorStore.getState().color).toBe('#3b82f6')
    expect(localStorage.getItem('colorlab:library')).toBeNull()
    expect(localStorage.getItem('colorlab:settings')).toBeNull()
  })
})
