import { useCallback } from 'react'
import { useTrollStore } from '../store/trollStore'

/**
 * Возвращает обёртку для действий сайта: подписчик выполняет действие сразу,
 * остальные сначала видят требование купить подписку.
 */
export function usePaywall() {
  const ask = useTrollStore((state) => state.ask)
  return useCallback((reason: string, action: () => void) => ask(reason, action), [ask])
}
