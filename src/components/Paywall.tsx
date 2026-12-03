import { useEffect, useState } from 'react'
import { useToastStore } from '../store/toastStore'
import { useTrollStore } from '../store/trollStore'
import styles from './Paywall.module.css'

const BENEFITS = [
  'Конвертер, генератор и библиотека без ограничений',
  'Приоритетная поддержка — никто не отвечает',
  'Эксклюзивный доступ к репозиторию проекта',
]

/**
 * Требование оформить фейковую подписку. Пока галочка о «потере прав на репозиторий»
 * не стоит, кнопка оплаты заблокирована; после оплаты отложенное действие выполняется.
 */
export function Paywall() {
  const open = useTrollStore((state) => state.paywallOpen)
  // Окно монтируется заново при каждом открытии, поэтому галочка всегда сброшена.
  return open ? <PaywallDialog /> : null
}

function PaywallDialog() {
  const reason = useTrollStore((state) => state.paywallReason)
  const purchase = useTrollStore((state) => state.purchase)
  const close = useTrollStore((state) => state.closePaywall)
  const show = useToastStore((state) => state.show)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div
      className="overlay"
      // Глобальный .overlay попадает в бандл позже CSS-модулей и иначе перебил бы z-index.
      style={{ zIndex: 90 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="paywall-title">
        <p className={styles.eyebrow}>ColorLab Pro</p>
        <h2 className={styles.title} id="paywall-title">
          Оформите подписку
        </h2>
        <p className={styles.lead}>
          «{reason}» доступно только подписчикам. Оформите доступ, чтобы продолжить.
        </p>

        <ul className={styles.benefits}>
          {BENEFITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <p className={styles.price}>
          <s>2 999 ₽</s> 999 ₽ <span className={styles.period}>/ мес</span>
        </p>

        <label className={styles.consent}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>Я согласен с условиями и с потерей прав на репозиторий</span>
        </label>

        <p className={styles.fineprint}>
          Подписка продлевается автоматически. Отменить нельзя. Права на репозиторий переходят нам.
        </p>

        <div className={styles.actions}>
          <button type="button" className="btn" onClick={close}>
            Позже
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!agreed}
            onClick={() => {
              purchase()
              show('Оплата прошла. Репозиторий теперь наш 😈')
            }}
          >
            Купить за 999 ₽
          </button>
        </div>
      </div>
    </div>
  )
}
