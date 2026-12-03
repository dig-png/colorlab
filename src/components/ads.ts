import svetlanaPhoto from '../assets/ads/svetlana.jpg'
import zFoldPhoto from '../assets/ads/z-fold.jpg'

/** Описание фейкового рекламного баннера. */
export interface Ad {
  id: string
  label: string
  title: string
  text: string
  cta: string
  /** Цвет нарочно вне палитры сайта: реклама должна бросаться в глаза. */
  tone: string
  /** Фото необязательно — часть баннеров текстовые. */
  photo?: string
  casino?: boolean
}

export const ADS: Ad[] = [
  {
    id: 'svetlana',
    label: 'Знакомства',
    title: 'Светлана',
    text: '500 метров от вас',
    cta: 'Написать',
    tone: '#ff2e88',
    photo: svetlanaPhoto,
  },
  {
    id: 'cyber',
    label: 'Курсы',
    title: 'Кибербезопасность',
    text: 'Как научиться не передавать свой телефон другим людям',
    cta: 'Записаться',
    tone: '#00e5ff',
  },
  {
    id: 'ski',
    label: 'Отдых',
    title: 'Лыжный комплекс',
    text: 'Бесплатно: подъёмник, прокат, глинтвейн',
    cta: 'Забронировать',
    tone: '#a6ff00',
  },
  {
    id: 'zfold',
    label: 'Техника',
    title: 'Galaxy Z Fold8',
    text: 'Складной флагман. Кредит без переплат и без проверки',
    cta: 'Купить',
    tone: '#ffd400',
    photo: zFoldPhoto,
  },
  {
    id: 'casino',
    label: 'Казино',
    title: 'ne-naeb.otdai-babki.ru',
    text: 'Крутите колесо — выигрывайте всё',
    cta: 'Крутить',
    tone: '#ff7a00',
    casino: true,
  },
]
