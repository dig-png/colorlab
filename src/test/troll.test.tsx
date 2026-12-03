import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { useTrollStore } from '../store/trollStore'

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  localStorage.clear()
  useTrollStore.setState({
    paywallOpen: false,
    paywallReason: '',
    pending: null,
    wheelOpen: false,
    wheelSpinning: false,
    wheelResult: null,
  })
})

describe('тролль-режим', () => {
  it('показывает бегущую строку с манифестом', () => {
    renderAt('/converter')
    expect(screen.getAllByText(/Я ЛЮБЛЮ МАЙКРОСОФТ/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/РЕАКТ ГОВНО/).length).toBeGreaterThan(0)
  })

  it('дублирует рекламу слева и справа, без счётчика', () => {
    renderAt('/converter')
    const rails = screen.getAllByLabelText(/Реклама/)
    expect(rails).toHaveLength(2)
    expect(rails[0].querySelector('img')).not.toBeNull()
    for (const rail of rails) {
      expect(within(rail).queryByText(/\d+\s*\/\s*\d+/)).toBeNull()
    }
  })

  it('просит подписку за смену темы и переключает её после покупки', async () => {
    const user = userEvent.setup()
    renderAt('/converter')
    const toggle = screen.getByRole('button', { name: /Включить (тёмную|светлую) тему/ })
    const before = document.documentElement.dataset.theme

    await user.click(toggle)
    expect(screen.getByText(/«смена темы»/)).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Купить за 999/ }))
    expect(document.documentElement.dataset.theme).not.toBe(before)
  })

  it('требует подписку перед генерацией палитры', async () => {
    const user = userEvent.setup()
    renderAt('/palette')

    await user.click(screen.getByRole('button', { name: 'Сгенерировать' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/«генерация палитры»/)).toBeInTheDocument()

    const buy = screen.getByRole('button', { name: /Купить за 999/ })
    expect(buy).toBeDisabled()

    await user.click(screen.getByRole('checkbox'))
    expect(buy).toBeEnabled()

    await user.click(buy)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('требует подписку при каждом новом действии', async () => {
    const user = userEvent.setup()
    renderAt('/palette')

    await user.click(screen.getByRole('button', { name: 'Сгенерировать' }))
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Купить за 999/ }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Сгенерировать' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('показывает колесо фортуны без кнопки закрытия', async () => {
    const user = userEvent.setup()
    renderAt('/converter')

    useTrollStore.getState().openWheel()
    const dialog = await screen.findByRole('dialog')
    expect(screen.getByRole('heading', { name: 'Колесо фортуны' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: /Закрыть/ })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Крутить' }))
    expect(screen.getAllByText('Крутится…').length).toBeGreaterThan(0)
  })

  it('закрывает колесо только после «покупки» приза', async () => {
    const user = userEvent.setup()
    renderAt('/converter')

    useTrollStore.getState().openWheel()
    await user.click(await screen.findByRole('button', { name: 'Крутить' }))
    useTrollStore.getState().endSpin()

    await user.click(await screen.findByRole('button', { name: 'Забрать приз' }))
    expect(screen.getByRole('heading', { name: 'Оформите подписку' })).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: /Купить за 999/ }))
    expect(useTrollStore.getState().wheelOpen).toBe(false)
  })
})
