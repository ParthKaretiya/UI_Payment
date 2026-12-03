export type AvatarVariant = 'maria' | 'daniel' | 'hannah' | 'jonah' | 'rosie' | 'arthur'

export interface Contact {
  id: string
  name: string
  firstName: string
  handle: string
  phone: string
  variant: AvatarVariant
  recent?: boolean
}

export type SendStatus = 'idle' | 'sending' | 'sent'
