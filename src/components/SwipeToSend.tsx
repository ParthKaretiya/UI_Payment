import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { SendStatus } from '../types/payment'

interface SwipeToSendProps {
  amountLabel: string
  recipientFirstName?: string
  disabled: boolean
  disabledLabel?: string
  status: SendStatus
  onSwipeComplete: () => void
}

function PixelArrowIcon({ muted = false }: { muted?: boolean }) {
  return (
    <svg
      width="16"
      height="14"
      viewBox="0 0 16 14"
      fill="currentColor"
      aria-hidden="true"
      className={muted ? 'text-[#B4B4B8]' : 'text-[#111111]'}
    >
      {/* Crisp 5-column pixel-stepped arrow matching reference */}
      <rect x="2" y="6" width="2" height="2" rx="0.3" />
      <rect x="4.5" y="6" width="2" height="2" rx="0.3" />
      <rect x="7" y="6" width="2" height="2" rx="0.3" />
      <rect x="9.5" y="6" width="2" height="2" rx="0.3" />
      <rect x="12" y="6" width="2" height="2" rx="0.3" />
      <rect x="9.5" y="3.5" width="2" height="2" rx="0.3" />
      <rect x="7" y="1" width="2" height="2" rx="0.3" />
      <rect x="9.5" y="8.5" width="2" height="2" rx="0.3" />
      <rect x="7" y="11" width="2" height="2" rx="0.3" />
    </svg>
  )
}

function PixelChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      width="7"
      height="11"
      viewBox="0 0 7 11"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="0.5" y="0.5" width="1.8" height="1.8" rx="0.3" />
      <rect x="2.5" y="2.5" width="1.8" height="1.8" rx="0.3" />
      <rect x="4.5" y="4.5" width="1.8" height="1.8" rx="0.3" />
      <rect x="2.5" y="6.5" width="1.8" height="1.8" rx="0.3" />
      <rect x="0.5" y="8.5" width="1.8" height="1.8" rx="0.3" />
    </svg>
  )
}

function FloatingDollarBill({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="18"
        rx="2.5"
        fill="#DCFCE7"
        stroke="#4ADE80"
        strokeWidth="1.2"
      />
      <rect
        x="3.5"
        y="3.5"
        width="29"
        height="13"
        rx="1.5"
        stroke="#22C55E"
        strokeWidth="0.9"
      />
      <circle cx="18" cy="10" r="3.8" fill="#BBF7D0" stroke="#16A34A" strokeWidth="1" />
      <text
        x="18"
        y="12.2"
        textAnchor="middle"
        fontSize="6.5"
        fontWeight="700"
        fill="#15803D"
      >
        $
      </text>
    </svg>
  )
}

export function SwipeToSend({
  amountLabel,
  recipientFirstName = '',
  disabled,
  disabledLabel = 'Pick someone first',
  status,
  onSwipeComplete,
}: SwipeToSendProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const knobRef = useRef<HTMLDivElement | null>(null)

  const [dragX, setDragX] = useState(0)
  const [maxDrag, setMaxDrag] = useState(210)
  const [isDragging, setIsDragging] = useState(false)
  const startXRef = useRef(0)

  // Measure track and knob widths dynamically so swipe distance is exact
  useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !knobRef.current) return
      const trackWidth = trackRef.current.clientWidth
      const knobWidth = knobRef.current.clientWidth
      const padding = 8 // p-1 on left + right
      setMaxDrag(Math.max(0, trackWidth - knobWidth - padding))
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const progress = maxDrag > 0 ? dragX / maxDrag : 0
  const effectiveX =
    status === 'sending' || status === 'sent'
      ? maxDrag
      : isDragging
        ? dragX
        : 0

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || status !== 'idle') return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    startXRef.current = e.clientX - dragX
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || status !== 'idle') return
    const nextX = Math.max(0, Math.min(maxDrag, e.clientX - startXRef.current))
    setDragX(nextX)
  }

  const finishDrag = () => {
    if (!isDragging) return
    setIsDragging(false)
    if (maxDrag > 0 && dragX >= maxDrag * 0.72) {
      setDragX(0)
      onSwipeComplete()
    } else {
      setDragX(0)
    }
  }

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={
        disabled
          ? disabledLabel
          : `Swipe to send $${amountLabel} to ${recipientFirstName}`
      }
      className={`relative flex h-[58px] w-full items-center overflow-hidden rounded-full p-1 transition-colors duration-200 ${
        disabled ? 'bg-[#E5E5E7]' : 'bg-[#111111]'
      }`}
    >
      {/* Floating green money bills flowing left -> right during 'sending' state */}
      {status === 'sending' && (
        <div
          className="pointer-events-none absolute inset-y-0 left-2 right-[82px] overflow-hidden"
          aria-hidden="true"
        >
          <FloatingDollarBill className="animate-bill-a absolute left-0 top-4 h-5 w-9" />
          <FloatingDollarBill className="animate-bill-b absolute left-0 top-2 h-4 w-7" />
          <FloatingDollarBill className="animate-bill-c absolute left-0 top-6 h-3.5 w-6" />
          <FloatingDollarBill className="animate-bill-d absolute left-0 top-3 h-4.5 w-8" />
        </div>
      )}

      {/* Single-line centered prompt / status text */}
      {status === 'idle' && (
        <div
          className="pointer-events-none absolute inset-y-0 left-[84px] right-4 flex items-center justify-center gap-2 transition-opacity duration-150"
          style={{ opacity: Math.max(0, 1 - progress * 1.65) }}
        >
          <span
            className={`whitespace-nowrap text-[14px] font-medium tracking-[-0.015em] transition-colors duration-200 ${
              disabled ? 'text-[#A1A1AA]' : 'text-white'
            }`}
          >
            {disabled ? disabledLabel : `Swipe to send $${amountLabel}`}
          </span>
          {!disabled && (
            <span className="flex shrink-0 items-center gap-[2px] text-white/75" aria-hidden="true">
              <PixelChevronIcon className="animate-chevron-1" />
              <PixelChevronIcon className="animate-chevron-2" />
              <PixelChevronIcon className="animate-chevron-3" />
            </span>
          )}
        </div>
      )}

      {status === 'sending' && (
        <div className="animate-status-fade pointer-events-none absolute inset-y-0 left-4 right-[84px] flex items-center justify-center">
          <span className="relative z-10 whitespace-nowrap text-[14px] font-medium tracking-[-0.015em] text-white">
            Sending to {recipientFirstName}...
          </span>
        </div>
      )}

      {status === 'sent' && (
        <div className="animate-status-fade pointer-events-none absolute inset-y-0 left-4 right-[84px] flex items-center justify-center">
          <div className="animate-check-pop relative z-10 flex items-center gap-2 text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#111111]">
              <Check className="h-3.5 w-3.5 stroke-[2.8]" />
            </span>
            <span className="whitespace-nowrap text-[14px] font-medium tracking-[-0.015em]">
              Sent ${amountLabel}
            </span>
          </div>
        </div>
      )}

      {/* Draggable white pill knob */}
      <div
        ref={knobRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled && status === 'idle') {
            e.preventDefault()
            onSwipeComplete()
          }
        }}
        style={{
          transform: `translate3d(${effectiveX}px, 0, 0) scale(${isDragging ? 1.03 : 1})`,
          transition: isDragging
            ? 'transform 40ms linear'
            : 'transform 420ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className={`relative z-10 flex h-[50px] w-[78px] shrink-0 touch-none items-center justify-center rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.18)] will-change-transform focus:outline-none ${
          disabled || status !== 'idle'
            ? 'cursor-default'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        {status === 'sent' ? (
          <Check className="h-5 w-5 text-[#111111] stroke-[2.4]" />
        ) : (
          <PixelArrowIcon muted={disabled} />
        )}
      </div>
    </div>
  )
}
