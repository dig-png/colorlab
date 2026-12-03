import { useEffect, useState } from 'react'
import { usePaywall } from '../hooks/usePaywall'
import { useToastStore } from '../store/toastStore'
import { useTrollStore } from '../store/trollStore'
import { ADS } from './ads'
import styles from './AdRail.module.css'

interface Props {
  side: 'left' | 'right'
}

/** Кричащая полоска фейковой рекламы: баннеры меняются каждые семь секунд. */
export function AdRail({ side }: Props) {
  // Полоски независимы: правая стартует с другого баннера, чтобы не дублировать левую.
  const [index, setIndex] = useState(side === 'left' ? 0 : 2)
  const ask = usePaywall()
  const openWheel = useTrollStore((state) => state.openWheel)
  const show = useToastStore((state) => state.show)
  const ad = ADS[index]

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % ADS.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <aside
      className={`${styles.rail} ${side === 'left' ? styles.left : styles.right}`}
      aria-label={side === 'left' ? 'Реклама слева' : 'Реклама справа'}
    >
      <span className={`${styles.tag} ${side === 'left' ? styles.tagLeft : ''}`}>Реклама</span>
      <button
        key={ad.id}
        type="button"
        className={side === 'left' ? `${styles.banner} ${styles.bannerLeft}` : styles.banner}
        style={{ background: ad.tone }}
        onClick={() => {
          if (ad.casino) {
            openWheel()
            return
          }
          ask('переход по рекламе', () => show('Спасибо за клик! Реклама не открывается.'))
        }}
      >
        {ad.photo ? <img className={styles.photo} src={ad.photo} alt="" /> : null}
        <span className={styles.eyebrow}>{ad.label}</span>
        <strong className={styles.title}>{ad.title}</strong>
        <span className={styles.text}>{ad.text}</span>
        <span className={styles.cta}>{ad.cta} →</span>
      </button>
    </aside>
  )
}
