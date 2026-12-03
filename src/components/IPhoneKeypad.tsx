import { Delete } from 'lucide-react'

interface IPhoneKeypadProps {
  onDigit: (digit: string) => void
  onDecimal: () => void
  onBackspace: () => void
  disabled?: boolean
}

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
] as const

export function IPhoneKeypad({
  onDigit,
  onDecimal,
  onBackspace,
  disabled = false,
}: IPhoneKeypadProps) {
  return (
    <section
      aria-label="Numeric keypad"
      className="mt-2 flex flex-1 flex-col justify-start px-6 pt-5"
    >
      <div className="grid grid-cols-3 gap-x-5 gap-y-4">
        {KEY_ROWS.flat().map((key) => {
          if (key === 'back') {
            return (
              <button
                key="back"
                type="button"
                disabled={disabled}
                onClick={onBackspace}
                aria-label="Backspace"
                className="flex h-[52px] items-center justify-center rounded-2xl text-[#111111] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-black/[0.04] active:scale-[0.88] active:bg-black/[0.08] disabled:opacity-40"
              >
                <Delete className="h-[22px] w-[22px] stroke-[1.75]" />
              </button>
            )
          }

          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => (key === '.' ? onDecimal() : onDigit(key))}
              className="flex h-[52px] items-center justify-center rounded-2xl text-[28px] font-normal tracking-tight tabular-nums text-[#111111] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-black/[0.04] active:scale-[0.88] active:bg-black/[0.08] disabled:opacity-40"
            >
              {key}
            </button>
          )
        })}
      </div>
    </section>
  )
}
