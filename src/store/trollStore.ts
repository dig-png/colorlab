import { create } from 'zustand'

/**
 * Состояние тролль-режима: платная подписка и колесо фортуны.
 *
 * Подписка не запоминается: требование оплаты появляется при каждом действии,
 * а колесо нельзя закрыть — только забрать приз.
 */
interface TrollState {
  /** Открыто ли окно с требованием подписки. */
  paywallOpen: boolean
  /** Что именно пытался сделать пользователь. */
  paywallReason: string
  /** Действие, которое выполнится сразу после «покупки». */
  pending: (() => void) | null

  wheelOpen: boolean
  wheelSpinning: boolean
  wheelResult: string | null

  /** Запросить действие: оно выполнится только после «оплаты». */
  ask: (reason: string, action: () => void) => void
  closePaywall: () => void
  purchase: () => void

  openWheel: () => void
  closeWheel: () => void
  beginSpin: (result: string) => void
  endSpin: () => void
}

export const useTrollStore = create<TrollState>()((set, get) => ({
  paywallOpen: false,
  paywallReason: '',
  pending: null,

  wheelOpen: false,
  wheelSpinning: false,
  wheelResult: null,

  ask: (reason, action) => set({ paywallOpen: true, paywallReason: reason, pending: action }),

  closePaywall: () => set({ paywallOpen: false, paywallReason: '', pending: null }),

  purchase: () => {
    const action = get().pending
    set({ paywallOpen: false, paywallReason: '', pending: null })
    action?.()
  },

  openWheel: () => set({ wheelOpen: true, wheelResult: null, wheelSpinning: false }),
  closeWheel: () => set({ wheelOpen: false, wheelSpinning: false }),
  beginSpin: (result) => set({ wheelSpinning: true, wheelResult: result }),
  endSpin: () => set({ wheelSpinning: false }),
}))
