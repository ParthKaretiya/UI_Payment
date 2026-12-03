import { Check, ChevronLeft, ScanLine, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ContactAvatar } from './components/ContactAvatar'
import { IPhoneKeypad } from './components/IPhoneKeypad'
import { RecipientCard } from './components/RecipientCard'
import { CONTACTS, INITIAL_BALANCE } from './data/mockPaymentData'
import type { AvatarVariant, Contact, SendStatus } from './types/payment'

interface SentNotification {
  id: number
  amount: string
  recipientName: string
  variant: AvatarVariant
}

function IOSStatusBar() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between px-7 pb-2 pt-3.5 text-[#111111]"
    >
      <span className="text-[14px] font-semibold tracking-[-0.02em]">9:41</span>

      <div className="flex items-center gap-1.5">
        {/* Cellular signal bars */}
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.5" y="5" width="3" height="6" rx="0.8" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" />
          <rect x="13.5" y="0" width="3" height="11" rx="0.8" />
        </svg>
        {/* Wi-Fi icon */}
        <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
          <path
            d="M7.5 9.8a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2Z"
            fill="currentColor"
          />
          <path
            d="M4.6 6.8a4.2 4.2 0 0 1 5.8 0"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M2.2 4.3a7.6 7.6 0 0 1 10.6 0"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        {/* Battery icon */}
        <div className="flex items-center gap-0.5">
          <div className="flex h-[11.5px] w-[22px] items-center rounded-[3.2px] border border-black/35 p-[1.5px]">
            <div className="h-full w-[85%] rounded-[1.5px] bg-[#111111]" />
          </div>
          <div className="h-[4px] w-[1.5px] rounded-r-sm bg-black/40" />
        </div>
      </div>
    </div>
  )
}

function formatDisplayAmount(raw: string): string {
  if (!raw) return '0.00'
  const [intPartRaw, decPart] = raw.split('.')
  const intNum = parseInt(intPartRaw || '0', 10)
  const intFormatted = Number.isNaN(intNum)
    ? '0'
    : intNum.toLocaleString('en-US')

  if (raw.includes('.')) {
    const paddedDec = (decPart ?? '').padEnd(2, '0').slice(0, 2)
    return `${intFormatted}.${paddedDec}`
  }

  return `${intFormatted}.00`
}

export function App() {
  const [rawAmount, setRawAmount] = useState('248')
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle')
  const [scanPulse, setScanPulse] = useState(false)
  const [sentNotification, setSentNotification] =
    useState<SentNotification | null>(null)
  const [isDismissingNotification, setIsDismissingNotification] =
    useState(false)
  const notifyTimerRef = useRef<number | null>(null)
  const notifyExitTimerRef = useRef<number | null>(null)

  const numericAmount = parseFloat(rawAmount) || 0
  const formattedAmount = formatDisplayAmount(rawAmount)
  const isInsufficientBalance = numericAmount > balance
  const canSend =
    Boolean(selectedContact) && numericAmount > 0 && !isInsufficientBalance
  const disabledLabel = !selectedContact
    ? 'Pick someone first'
    : isInsufficientBalance
      ? 'Insufficient balance'
      : 'Enter an amount'

  const handleDigit = useCallback(
    (digit: string) => {
      if (sendStatus !== 'idle') return
      setRawAmount((prev) => {
        if (prev.includes('.')) {
          const [, dec = ''] = prev.split('.')
          if (dec.length >= 2) return prev
          return prev + digit
        }
        if (prev === '0') return digit
        if (prev.length >= 6) return prev
        return prev + digit
      })
    },
    [sendStatus]
  )

  const handleDecimal = useCallback(() => {
    if (sendStatus !== 'idle') return
    setRawAmount((prev) => {
      if (prev.includes('.')) return prev
      return prev ? `${prev}.` : '0.'
    })
  }, [sendStatus])

  const handleBackspace = useCallback(() => {
    if (sendStatus !== 'idle') return
    setRawAmount((prev) => (prev.length > 0 ? prev.slice(0, -1) : ''))
  }, [sendStatus])

  // Allow keyboard typing as well as iPhone keypad taps
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return
      }
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key)
      } else if (e.key === '.') {
        handleDecimal()
      } else if (e.key === 'Backspace') {
        handleBackspace()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleDigit, handleDecimal, handleBackspace])

  const dismissNotificationSmoothly = useCallback(() => {
    if (notifyTimerRef.current !== null) {
      window.clearTimeout(notifyTimerRef.current)
      notifyTimerRef.current = null
    }
    if (notifyExitTimerRef.current !== null) {
      window.clearTimeout(notifyExitTimerRef.current)
    }
    setIsDismissingNotification(true)
    notifyExitTimerRef.current = window.setTimeout(() => {
      setSentNotification(null)
      setIsDismissingNotification(false)
      notifyExitTimerRef.current = null
    }, 270)
  }, [])

  const handleSwipeComplete = () => {
    if (!canSend || !selectedContact || sendStatus !== 'idle') return
    const currentRecipient = selectedContact
    const currentFormattedAmount = formattedAmount
    setSendStatus('sending')

    window.setTimeout(() => {
      setBalance((prev) => Math.max(0, Number((prev - numericAmount).toFixed(2))))
      setSendStatus('sent')

      if (notifyTimerRef.current !== null) {
        window.clearTimeout(notifyTimerRef.current)
      }
      if (notifyExitTimerRef.current !== null) {
        window.clearTimeout(notifyExitTimerRef.current)
      }
      setIsDismissingNotification(false)
      setSentNotification({
        id: Date.now(),
        amount: currentFormattedAmount,
        recipientName: currentRecipient.name,
        variant: currentRecipient.variant,
      })
      notifyTimerRef.current = window.setTimeout(() => {
        dismissNotificationSmoothly()
      }, 3800)

      window.setTimeout(() => {
        setSendStatus('idle')
        setSelectedContact(null)
      }, 1350)
    }, 1450)
  }

  useEffect(() => {
    return () => {
      if (notifyTimerRef.current !== null) {
        window.clearTimeout(notifyTimerRef.current)
      }
      if (notifyExitTimerRef.current !== null) {
        window.clearTimeout(notifyExitTimerRef.current)
      }
    }
  }, [])

  const amountLength = formattedAmount.length
  const amountSizeClass =
    amountLength >= 10
      ? 'text-[46px]'
      : amountLength >= 8
        ? 'text-[56px]'
        : 'text-[68px]'

  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[#E5E5E7] sm:p-5">
      {/* iPhone Bezel + Screen Container */}
      <main className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-gradient-to-b from-[#F9F9FB] via-[#F5F5F7] to-[#F3F4F6] sm:h-[832px] sm:w-[393px] sm:rounded-[52px] sm:border-[8px] sm:border-white sm:shadow-[0_28px_70px_rgba(0,0,0,0.12)] sm:ring-1 sm:ring-black/[0.06]">
        {/* iOS Liquid Glass Top Money Sent Notification Banner */}
        {sentNotification && (
          <div
            key={sentNotification.id}
            role="status"
            aria-live="polite"
            className={`ios-glass-notification absolute left-3.5 right-3.5 top-3 z-40 flex items-center justify-between gap-3 overflow-hidden rounded-[24px] px-3.5 py-2.5 ${
              isDismissingNotification ? 'animate-notify-up' : 'animate-notify-down'
            }`}
          >
            {/* Subtle iOS glass color refraction behind notification */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 -z-10 opacity-60"
            >
              <div className="absolute left-2 top-0 h-14 w-20 rounded-full bg-sky-300/35 blur-xl" />
              <div className="absolute left-24 top-1 h-14 w-24 rounded-full bg-emerald-300/30 blur-xl" />
              <div className="absolute right-4 top-0 h-14 w-20 rounded-full bg-amber-200/35 blur-xl" />
            </div>

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative shrink-0">
                <ContactAvatar
                  variant={sentNotification.variant}
                  name={sentNotification.recipientName}
                  className="h-9 w-9 ring-1 ring-white/80"
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-[1.5px] border-white bg-[#111111] text-white">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-[13px] font-semibold leading-tight text-[#111111]">
                    Money sent
                  </p>
                  <span className="text-[11px] text-[#71717A]">· Just now</span>
                </div>
                <p className="truncate text-[12px] text-[#3F3F46]">
                  ${sentNotification.amount} sent to {sentNotification.recipientName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissNotificationSmoothly}
              aria-label="Dismiss notification"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#52525B] transition-all duration-200 hover:bg-black/[0.12] hover:text-[#111111] active:scale-90"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <IOSStatusBar />

        {/* Header with iOS Glass Circular Buttons */}
        <header className="flex items-center justify-between px-5 pb-1 pt-2">
          <button
            type="button"
            onClick={() => {
              if (sendStatus === 'idle' && selectedContact) {
                setSelectedContact(null)
              }
            }}
            aria-label="Back"
            className="ios-glass-btn flex h-10 w-10 items-center justify-center rounded-full text-[#111111] transition hover:bg-white active:scale-95"
          >
            <ChevronLeft className="h-5 w-5 stroke-[2]" />
          </button>

          <h1 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111111]">
            Send money
          </h1>

          <button
            type="button"
            onClick={() => {
              setScanPulse(true)
              window.setTimeout(() => setScanPulse(false), 600)
            }}
            aria-label="Scan QR code"
            className={`ios-glass-btn flex h-10 w-10 items-center justify-center rounded-full text-[#111111] transition hover:bg-white active:scale-95 ${
              scanPulse ? 'ring-2 ring-[#111111]' : ''
            }`}
          >
            <ScanLine className="h-[18px] w-[18px] stroke-[2]" />
          </button>
        </header>

        {/* Hero Amount Display — Larger & Vertically Centered $ */}
        <section
          aria-label="Amount"
          className="flex flex-col items-center justify-center px-4 pb-5 pt-5"
        >
          <div className="flex items-center justify-center gap-1.5">
            <span className="text-[38px] font-semibold leading-none text-[#9A9A9E]">
              $
            </span>
            <span
              className={`font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#111111] transition-all duration-150 ${amountSizeClass}`}
            >
              {formattedAmount}
            </span>
            <span
              aria-hidden="true"
              className="animate-caret ml-0.5 h-[52px] w-[2.5px] rounded-full bg-[#111111]"
            />
          </div>

          <p className="mt-2.5 text-[12.5px] font-normal tracking-[-0.01em] text-[#8E8E93]">
            {isInsufficientBalance ? (
              <span className="font-medium text-[#111111]">
                Insufficient balance · $
                {balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                available
              </span>
            ) : (
              <>
                Balance $
                {balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                · No fee
              </>
            )}
          </p>
        </section>

        {/* Middle Recipient & Swipe Card */}
        <div className="px-4">
          <RecipientCard
            contacts={CONTACTS}
            selectedContact={selectedContact}
            onSelectContact={setSelectedContact}
            amountLabel={formattedAmount}
            canSend={canSend}
            disabledLabel={disabledLabel}
            sendStatus={sendStatus}
            onSwipeComplete={handleSwipeComplete}
          />
        </div>

        {/* Bottom iPhone Numeric Keypad */}
        <IPhoneKeypad
          onDigit={handleDigit}
          onDecimal={handleDecimal}
          onBackspace={handleBackspace}
          disabled={sendStatus !== 'idle'}
        />

        {/* iPhone Home Indicator */}
        <div className="flex justify-center pb-2.5 pt-1" aria-hidden="true">
          <div className="h-[4.5px] w-[124px] rounded-full bg-[#111111]/85" />
        </div>
      </main>
    </div>
  )
}

export default App
