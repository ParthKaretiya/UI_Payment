import type { Contact } from '../types/payment'

export const INITIAL_BALANCE = 12480.2

export const CONTACTS: Contact[] = [
  {
    id: 'maria',
    name: 'Maria Christopher',
    firstName: 'Maria',
    handle: '@mariac',
    phone: '+1 (415) 890-3312',
    variant: 'maria',
    recent: true,
  },
  {
    id: 'daniel',
    name: 'Daniel Vance',
    firstName: 'Daniel',
    handle: '@danielv',
    phone: '+1 (415) 402-1190',
    variant: 'daniel',
    recent: true,
  },
  {
    id: 'hannah',
    name: 'Hannah Brooks',
    firstName: 'Hannah',
    handle: '@hannahb',
    phone: '+1 (646) 712-9043',
    variant: 'hannah',
    recent: true,
  },
  {
    id: 'jonah',
    name: 'Jonah Park',
    firstName: 'Jonah',
    handle: '@jonahp',
    phone: '+1 (212) 558-8731',
    variant: 'jonah',
    recent: true,
  },
  {
    id: 'rosie',
    name: 'Rosie Miller',
    firstName: 'Rosie',
    handle: '@rosiem',
    phone: '+1 (310) 644-2981',
    variant: 'rosie',
    recent: true,
  },
  {
    id: 'arthur',
    name: 'Arthur Hayes',
    firstName: 'Arthur',
    handle: '@arthurh',
    phone: '+1 (650) 319-7720',
    variant: 'arthur',
    recent: false,
  },
]
