import arthurImg from '../assets/avatars/arthur.jpg'
import danielImg from '../assets/avatars/daniel.jpg'
import hannahImg from '../assets/avatars/hannah.jpg'
import jonahImg from '../assets/avatars/jonah.jpg'
import mariaImg from '../assets/avatars/maria.jpg'
import rosieImg from '../assets/avatars/rosie.jpg'
import type { AvatarVariant } from '../types/payment'

const AVATAR_SRC: Record<AvatarVariant, string> = {
  maria: mariaImg,
  daniel: danielImg,
  hannah: hannahImg,
  jonah: jonahImg,
  rosie: rosieImg,
  arthur: arthurImg,
}

interface ContactAvatarProps {
  variant: AvatarVariant
  name: string
  className?: string
}

export function ContactAvatar({
  variant,
  name,
  className = 'h-12 w-12',
}: ContactAvatarProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-full bg-[#E5E7EB] ${className}`}
    >
      <img
        src={AVATAR_SRC[variant]}
        alt={name}
        loading="eager"
        className="h-full w-full object-cover object-center"
      />
    </div>
  )
}
