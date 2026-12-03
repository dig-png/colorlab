import { useEffect, useState } from 'react'
import { usePaywall } from '../hooks/usePaywall'
import { useToastStore } from '../store/toastStore'
import { ADS, type Ad } from './ads'
import styles from './FullscreenAd.module.css'

const CLOSE_DELAY = 5

/**
 * Реклама на весь экран: вылезает сама и не закрывается, пока не пройдёт пять секунд.
 * Крестика нет — только кнопка с обратным отсчётом.
 */
export function FullscreenAd() {
  const [ad, setAd] = useState<Ad | null>(null)
  const [seconds, setSeconds] = useState(CLOSE_DELAY)
  const ask = usePaywall()
  const show = useToastStore((state) => state.show)

  useEffect(() => {
    const open = () => {
      setAd(ADS[Math.floor(Math.random() * ADS.length)])
      setSeconds(CLOSE_DELAY)
    }
    const first = window.setTimeout(open, 35000)
    const repeat = window.setInterval(open, 70000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(repeat)
    }
  }, [])

  useEffect(() => {
    if (!ad || seconds <= 0) return
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [ad, seconds])

  if (!ad) return null

  const canClose = seconds <= 0

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Реклама">
      <div className={styles.card} style={{ background: ad.tone }}>
        <span className={styles.tag}>Реклама</span>
        {ad.photo ? (
          <img className={styles.photo} src={ad.photo} alt="" />
        ) : (
          <div className={styles.placeholder}>{ad.label}</div>
        )}
        <h2 className={styles.title}>{ad.title}</h2>
        <p className={styles.text}>{ad.text}</p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cta}
            onClick={() =>
              ask(`переход по рекламе «${ad.title}»`, () => {
                show('Спасибо за клик! Реклама не открывается.')
                setAd(null)
              })
            }
          >
            {ad.cta}
          </button>
          <button
            type="button"
            className={styles.close}
            disabled={!canClose}
            onClick={() => setAd(null)}
          >
            {canClose ? 'Закрыть' : `Закрыть через ${seconds} с`}
          </button>
        </div>
      </div>
    </div>
  )
}
