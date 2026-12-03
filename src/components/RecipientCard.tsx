import { Plus, Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Contact, SendStatus } from '../types/payment'
import { ContactAvatar } from './ContactAvatar'
import { SwipeToSend } from './SwipeToSend'

interface RecipientCardProps {
  contacts: Contact[]
  selectedContact: Contact | null
  onSelectContact: (contact: Contact | null) => void
  amountLabel: string
  canSend: boolean
  disabledLabel: string
  sendStatus: SendStatus
  onSwipeComplete: () => void
}

function GlassAmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-3 -z-10 overflow-hidden rounded-[36px] opacity-75"
    >
      <div className="absolute -left-2 top-2 h-24 w-28 rounded-full bg-sky-300/35 blur-2xl" />
      <div className="absolute left-16 top-4 h-24 w-28 rounded-full bg-amber-300/35 blur-2xl" />
      <div className="absolute right-10 top-6 h-20 w-24 rounded-full bg-lime-300/30 blur-2xl" />
      <div className="absolute right-0 top-10 h-20 w-20 rounded-full bg-sky-200/35 blur-2xl" />
    </div>
  )
}

export function RecipientCard({
  contacts,
  selectedContact,
  onSelectContact,
  amountLabel,
  canSend,
  disabledLabel,
  sendStatus,
  onSwipeComplete,
}: RecipientCardProps) {
  const [isChooserOpen, setIsChooserOpen] = useState(false)
  const [isClosingChooser, setIsClosingChooser] = useState(false)
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [leavingContactId, setLeavingContactId] = useState<string | null>(null)
  const [isClosingSelected, setIsClosingSelected] = useState(false)

  const baseCardRef = useRef<HTMLElement | null>(null)
  const chooserCardRef = useRef<HTMLElement | null>(null)
  const [wrapperHeight, setWrapperHeight] = useState<number | undefined>(undefined)

  const transitionTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current)
      }
    }
  }, [])

  const chooserActive = !selectedContact && isChooserOpen

  // Smoothly track active card height so the keypad below glides instead of snapping
  useLayoutEffect(() => {
    const targetEl =
      chooserActive && !isClosingChooser
        ? chooserCardRef.current
        : baseCardRef.current

    if (!targetEl) return

    const updateHeight = () => {
      setWrapperHeight(targetEl.offsetHeight)
    }

    updateHeight()

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeight)
      observer.observe(targetEl)
      return () => observer.disconnect()
    }
  }, [chooserActive, isClosingChooser, selectedContact, showAll, query])

  const filteredContacts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = showAll || q ? contacts : contacts.slice(0, 5)
    if (!q) return base
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    )
  }, [contacts, query, showAll])

  // Avatars shown in the compact overlapping pill
  const stackedContacts = useMemo(() => {
    if (!selectedContact) {
      return contacts.slice(1, 5)
    }
    return contacts.filter((c) => c.id !== selectedContact.id).slice(0, 4)
  }, [contacts, selectedContact])

  const clearPendingTimer = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current)
      transitionTimerRef.current = null
    }
  }

  const handleOpenChooser = () => {
    if (isChooserOpen || isClosingChooser) return
    clearPendingTimer()
    setIsClosingChooser(false)
    setIsChooserOpen(true)
  }

  const handleCloseChooser = () => {
    if (!isChooserOpen || isClosingChooser) return
    clearPendingTimer()
    setIsClosingChooser(true)
    transitionTimerRef.current = window.setTimeout(() => {
      setIsClosingChooser(false)
      setIsChooserOpen(false)
      setQuery('')
      transitionTimerRef.current = null
    }, 260)
  }

  const handleChooseContact = (contact: Contact) => {
    if (leavingContactId) return
    clearPendingTimer()
    setLeavingContactId(contact.id)

    transitionTimerRef.current = window.setTimeout(() => {
      setQuery('')
      setLeavingContactId(null)
      setIsChooserOpen(false)
      onSelectContact(contact)
      transitionTimerRef.current = null
    }, 180)
  }

  const handleDeselectContact = () => {
    if (sendStatus !== 'idle' || isClosingSelected) return
    clearPendingTimer()
    setIsClosingSelected(true)

    transitionTimerRef.current = window.setTimeout(() => {
      setIsClosingSelected(false)
      setIsChooserOpen(false)
      onSelectContact(null)
      transitionTimerRef.current = null
    }, 180)
  }

  const isLeavingChooser = leavingContactId !== null
  const applyRightFade = !showAll && !query.trim() && filteredContacts.length >= 5

  return (
    <div
      style={wrapperHeight !== undefined ? { height: `${wrapperHeight}px` } : undefined}
      className="relative transition-[height] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
    >
      <GlassAmbientBackdrop />

      {/* Base Send to Card (stays visible underneath frosted glass during Frame 2-4 expansion) */}
      <section
        ref={baseCardRef}
        key={selectedContact ? 'selected-card-view' : 'unselected-card-view'}
        aria-label="Send money card"
        aria-hidden={chooserActive}
        className={`ios-glass-card overflow-hidden rounded-[28px] px-4 pb-4 pt-4 transition-[transform,opacity,filter] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
          chooserActive && !isClosingChooser
            ? 'pointer-events-none absolute inset-x-0 top-0 z-10 scale-[0.985] opacity-95 blur-[3.5px]'
            : chooserActive && isClosingChooser
              ? 'pointer-events-none absolute inset-x-0 top-0 z-10 scale-100 opacity-100 blur-0'
              : isClosingSelected
                ? 'relative z-10 scale-[0.92] opacity-0'
                : 'animate-card-reveal relative z-10 scale-100 opacity-100'
        }`}
      >
        {/* Top Send to row */}
        <div className="mb-3.5 flex items-center justify-between px-0.5">
          <span className="text-[13px] font-normal text-[#71717A]">Send to</span>
          {selectedContact && (
            <span
              key={`name-${selectedContact.id}`}
              className="animate-chooser-zoom-in text-[13px] font-medium tracking-[-0.01em] text-[#111111]"
            >
              {selectedContact.name}
            </span>
          )}
        </div>

        {/* Stacked contacts pill + Add (+) button or Selected recipient avatar */}
        <div className="mb-4 flex items-center justify-between px-0.5">
          <div
            className="animate-stack-zoom-in inline-flex items-center -space-x-2.5 rounded-full border border-black/[0.05] bg-[#EFEFF2]/90 p-1 backdrop-blur-md"
            aria-label="Quick switch recipient"
          >
            {stackedContacts.map((contact) => (
              <button
                key={contact.id}
                type="button"
                disabled={sendStatus !== 'idle' || isClosingSelected || chooserActive}
                onClick={() => onSelectContact(contact)}
                title={`Send to ${contact.name}`}
                className="rounded-full ring-2 ring-white transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:z-10 hover:scale-105 active:scale-90 disabled:pointer-events-none"
              >
                <ContactAvatar
                  variant={contact.variant}
                  name={contact.name}
                  className="h-[42px] w-[42px]"
                />
              </button>
            ))}
          </div>

          {selectedContact ? (
            <div
              key={`selected-avatar-${selectedContact.id}`}
              className="animate-avatar-zoom-pop relative"
            >
              <div className="rounded-full bg-[#EFEFF2]/95 p-1 ring-1 ring-black/[0.04]">
                <ContactAvatar
                  variant={selectedContact.variant}
                  name={selectedContact.name}
                  className="h-[46px] w-[46px]"
                />
              </div>
              <button
                type="button"
                disabled={sendStatus !== 'idle' || isClosingSelected}
                onClick={handleDeselectContact}
                aria-label={`Deselect ${selectedContact.name}`}
                className="absolute -right-0.5 -top-0.5 flex h-[19px] w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#1C1C1E] text-white transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-110 active:scale-90 disabled:opacity-40"
              >
                <X className="h-2.5 w-2.5 stroke-[2.8]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleOpenChooser}
              aria-label="Add recipient"
              className="group rounded-full bg-[#E5E5E7] p-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-105 active:scale-90"
            >
              <span className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#111111] text-white ring-1 ring-white/50 shadow-sm transition-colors duration-200 group-hover:bg-[#1C1C1E]">
                <Plus className="h-5 w-5 stroke-[1.75]" />
              </span>
            </button>
          )}
        </div>

        {/* Swipe-to-send interactive pill */}
        <div className="animate-swipe-slide-up">
          <SwipeToSend
            amountLabel={amountLabel}
            recipientFirstName={selectedContact?.firstName ?? ''}
            disabled={!canSend}
            disabledLabel={disabledLabel}
            status={sendStatus}
            onSwipeComplete={onSwipeComplete}
          />
        </div>
      </section>

      {/* Frosted Glass Choose Recipient Overlay expanding from the (+) button */}
      {chooserActive && (
        <section
          ref={chooserCardRef}
          key="chooser-glass-overlay"
          aria-label="Choose recipient"
          style={{ transformOrigin: '86% 42%' }}
          className={`ios-glass-chooser relative z-20 overflow-hidden rounded-[28px] px-4 pb-4 pt-4 transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
            isClosingChooser
              ? 'scale-[0.44] opacity-0'
              : isLeavingChooser
                ? 'scale-[0.9] opacity-0'
                : 'animate-glass-expand'
          }`}
        >
          {/* Specular liquid-glass sheen + soft colorful bokeh refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[28px]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/55 via-transparent to-white/25" />
            <div className="absolute -left-2 top-3 h-20 w-24 rounded-full bg-sky-300/35 blur-2xl" />
            <div className="absolute left-16 top-5 h-20 w-24 rounded-full bg-amber-300/35 blur-2xl" />
            <div className="absolute right-8 top-4 h-16 w-20 rounded-full bg-emerald-200/30 blur-2xl" />
          </div>

          <div
            className={`transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
              isLeavingChooser ? 'scale-95 opacity-0' : ''
            }`}
          >
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h2 className="text-[15.5px] font-medium tracking-[-0.015em] text-[#111111]">
                  Choose recipient
                </h2>
                <p className="mt-0.5 text-[12px] font-normal text-[#71717A]">
                  Tap a face to send ${amountLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseChooser}
                aria-label="Close recipient chooser"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/55 text-[#52525B] shadow-xs backdrop-blur-md transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white/80 hover:text-[#111111] active:scale-90"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Frosted glass search input */}
            <div className="relative mb-3.5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, @tag or phone"
                aria-label="Search name, tag or phone"
                className="h-10 w-full rounded-full border border-white/85 bg-white/60 pl-9.5 pr-9 text-[13px] text-[#111111] placeholder:text-[#71717A] ring-1 ring-black/[0.04] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03),0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md transition-all duration-200 focus:border-black/15 focus:bg-white/85 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#8E8E93] transition hover:bg-black/5 hover:text-[#111111] active:scale-90"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Recent / See all header */}
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <span className="text-[12px] font-medium text-[#71717A]">
                {query.trim() ? 'Results' : 'Recent'}
              </span>
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-[12px] font-medium text-[#111111] transition hover:opacity-65 active:scale-95"
              >
                {showAll ? 'Show less' : 'See all'}
              </button>
            </div>
          </div>

          {/* Left-to-right staggered faces reveal + zoom-out on tap */}
          {filteredContacts.length > 0 ? (
            <div
              className={`no-scrollbar -mx-1 flex items-start gap-2.5 overflow-x-auto px-1 pb-0.5 ${
                applyRightFade && !isLeavingChooser
                  ? '[mask-image:linear-gradient(to_right,black_78%,transparent_100%)]'
                  : ''
              }`}
            >
              {filteredContacts.map((contact, idx) => {
                const isPicked = leavingContactId === contact.id
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => handleChooseContact(contact)}
                    style={{
                      animationDelay: isLeavingChooser ? '0ms' : `${85 + idx * 55}ms`,
                      transitionDelay: isLeavingChooser ? `${idx * 14}ms` : '0ms',
                    }}
                    className={`group flex w-[56px] shrink-0 flex-col items-center gap-1.5 transition-[transform,opacity,filter] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] focus:outline-none ${
                      isLeavingChooser
                        ? isPicked
                          ? 'scale-105 opacity-0'
                          : 'scale-[0.68] opacity-0 blur-[1px]'
                        : 'animate-face-stagger'
                    }`}
                  >
                    <div className="relative">
                      <ContactAvatar
                        variant={contact.variant}
                        name={contact.name}
                        className="h-[48px] w-[48px] ring-1 ring-black/[0.07] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105 group-active:scale-90"
                      />
                    </div>
                    <span
                      className={`max-w-full truncate text-[11.5px] ${
                        idx === 0
                          ? 'font-semibold text-[#111111]'
                          : 'font-medium text-[#6B7280] group-hover:text-[#111111]'
                      }`}
                    >
                      {contact.firstName}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="py-4 text-center text-xs text-[#8E8E93]">
              No contacts found matching &ldquo;{query}&rdquo;
            </p>
          )}
        </section>
      )}
    </div>
  )
}
