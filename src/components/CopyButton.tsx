import { usePaywall } from '../hooks/usePaywall'
import { copyText } from '../lib/clipboard'
import { useToastStore } from '../store/toastStore'

interface Props {
  text: string
  label?: string
  className?: string
  toast?: string
}

export function CopyButton({ text, label = 'Копировать', className = 'btn', toast }: Props) {
  const show = useToastStore((state) => state.show)
  const ask = usePaywall()

  return (
    <button
      type="button"
      className={className}
      onClick={() =>
        ask('копирование', async () => {
          const copied = await copyText(text)
          show(copied ? (toast ?? 'Скопировано в буфер обмена') : 'Не удалось скопировать')
        })
      }
    >
      {label}
    </button>
  )
}
