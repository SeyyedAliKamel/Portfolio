import { Globe, Mail } from 'lucide-react'
import type { LinkPlatform } from '../types'

export const PLATFORM_OPTIONS: { value: LinkPlatform; label: string }[] = [
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'dribbble', label: 'Dribbble' },
  { value: 'website', label: 'Website' },
  { value: 'email', label: 'Email' },
]

export function PlatformIcon({ platform, size = 16 }: { platform: LinkPlatform; size?: number }) {
  switch (platform) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
          <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.18c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.08V21h-4v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z" />
        </svg>
      )
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
          <path d="M21.94 4.66c.29-1.21-.44-1.69-1.56-1.27L2.63 10.24c-1.18.47-1.17 1.13-.21 1.43l4.55 1.42 10.55-6.65c.5-.31.95-.14.58.19l-8.55 7.72-.33 4.72c.48 0 .69-.22.96-.48l2.31-2.24 4.81 3.55c.89.49 1.52.24 1.74-.82l3.3-15.42Z" />
        </svg>
      )
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
          <path d="M18.24 2h3.3l-7.21 8.24L22.8 22h-6.63l-5.2-6.79L5.03 22H1.72l7.71-8.81L1.2 2h6.8l4.7 6.21L18.24 2Zm-1.16 18h1.83L6.99 3.9H5.03L17.08 20Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
          <path d="M23 7.5a3 3 0 0 0-2.11-2.12C19.03 4.88 12 4.88 12 4.88s-7.03 0-8.89.5A3 3 0 0 0 1 7.5 31.3 31.3 0 0 0 .5 12a31.3 31.3 0 0 0 .5 4.5 3 3 0 0 0 2.11 2.12c1.86.5 8.89.5 8.89.5s7.03 0 8.89-.5A3 3 0 0 0 23 16.5a31.3 31.3 0 0 0 .5-4.5 31.3 31.3 0 0 0-.5-4.5ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z" />
        </svg>
      )
    case 'dribbble':
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M8.5 3.5c3.5 4.5 5.5 10.5 6 17M15.5 3.5c-2.5 5-4.5 10.5-11 13.5" />
        </svg>
      )
    case 'email':
      return <Mail size={size} />
    case 'website':
    default:
      return <Globe size={size} />
  }
}
