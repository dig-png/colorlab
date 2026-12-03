import styles from './Marquee.module.css'

const PHRASE = 'РЕАКТ ГОВНО, Я ЛЮБЛЮ МАЙКРОСОФТ, Я ЛЮБЛЮ МАЙКРОСОФТ, Я ЛЮБЛЮ МАЙКРОСОФТ'

/**
 * Бегущая строка в самом низу сайта. Текст продублирован, чтобы лента
 * прокручивалась без разрыва; для скринридеров она скрыта.
 */
export function Marquee() {
  return (
    <div className={styles.marquee} aria-hidden="true">
      <div className={styles.track}>
        <span className={styles.group}>{PHRASE} ✦ </span>
        <span className={styles.group}>{PHRASE} ✦ </span>
      </div>
    </div>
  )
}
