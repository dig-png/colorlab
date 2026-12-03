import { useEffect, useState } from 'react'
import { usePaywall } from '../hooks/usePaywall'
import { useToastStore } from '../store/toastStore'
import { useTrollStore } from '../store/trollStore'
import styles from './FortuneWheel.module.css'

interface Sector {
  label: string
  short: string
}

const SECTORS: Sector[] = [
  { label: 'отдать телефон', short: 'телефон' },
  { label: 'установить бэкдор', short: 'бэкдор' },
  { label: 'переписать на Blazor', short: 'Blazor' },
  { label: 'съездить на лыжи', short: 'лыжи' },
  { label: 'повайбкодить', short: 'вайбкод' },
  { label: 'купить курсы по кибербезу', short: 'курсы' },
]

const SPIN_MS = 3200

/**
 * Колесо фортуны с абсурдными призами. Появляется само через 25 секунд после загрузки
 * и затем раз в две минуты. Закрыть его нельзя: единственный выход — забрать приз,
 * а для этого нужна подписка.
 */
export function FortuneWheel() {
  const open = useTrollStore((state) => state.wheelOpen)
  const spinning = useTrollStore((state) => state.wheelSpinning)
  const result = useTrollStore((state) => state.wheelResult)
  const close = useTrollStore((state) => state.closeWheel)
  const beginSpin = useTrollStore((state) => state.beginSpin)
  const endSpin = useTrollStore((state) => state.endSpin)
  const ask = usePaywall()
  const show = useToastStore((state) => state.show)
  const [angle, setAngle] = useState(0)

  useEffect(() => {
    const first = window.setTimeout(() => useTrollStore.getState().openWheel(), 25000)
    const repeat = window.setInterval(() => {
      const state = useTrollStore.getState()
      if (!state.wheelOpen && !state.paywallOpen) state.openWheel()
    }, 120000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(repeat)
    }
  }, [])

  if (!open) return null

  const spin = () => {
    if (spinning) return
    const index = Math.floor(Math.random() * SECTORS.length)
    const desired = (360 - (index * 60 + 30) + 360) % 360
    setAngle((prev) => prev + 360 * 5 + ((desired - (prev % 360) + 360) % 360))
    beginSpin(SECTORS[index].label)
    window.setTimeout(() => endSpin(), SPIN_MS)
  }

  return (
    <div className="overlay">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="wheel-title">
        <p className={styles.eyebrow}>Только сегодня</p>
        <h2 className={styles.title} id="wheel-title">
          Колесо фортуны
        </h2>
        <p className={styles.lead}>
          Крутите бесплатно! Приз нужно забрать сегодня — и оформить подписку. Закрыть колесо
          нельзя.
        </p>

        <div className={styles.wheelBox}>
          <span className={styles.pointer} aria-hidden="true" />
          <div
            className={styles.wheel}
            style={{
              transform: `rotate(${angle}deg)`,
              transitionDuration: spinning ? `${SPIN_MS}ms` : '0ms',
            }}
          >
            {SECTORS.map((sector, index) => {
              // Подписи расставляем по кругу обычной тригонометрией: текст остаётся
              // горизонтальным, пока колесо не начали крутить.
              const radians = ((index * 60 + 30) * Math.PI) / 180
              return (
                <span
                  key={sector.label}
                  className={styles.sectorText}
                  style={{
                    left: `${50 + Math.sin(radians) * 36}%`,
                    top: `${50 - Math.cos(radians) * 36}%`,
                  }}
                >
                  {sector.short}
                </span>
              )
            })}
          </div>
        </div>

        <p className={styles.result} aria-live="polite">
          {spinning
            ? 'Крутится…'
            : result
              ? `Ваш приз: ${result}`
              : 'Нажмите «Крутить» — вдруг повезёт'}
        </p>

        <div className={styles.actions}>
          {result && !spinning ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                ask(`приз «${result}»`, () => {
                  show(`Приз «${result}» добавлен в корзину`)
                  close()
                })
              }
            >
              Забрать приз
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={spin} disabled={spinning}>
              {spinning ? 'Крутится…' : 'Крутить'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
