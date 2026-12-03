import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom не реализует прокрутку, а Layout вызывает scrollTo при смене маршрута.
window.scrollTo = () => {}

// Testing Library не включает автоочистку без глобальных afterEach,
// поэтому размонтируем приложение между тестами вручную.
afterEach(() => {
  cleanup()
})
