// Brand-colored SVG icons for each platform.
// Inline SVGs — no external dependencies.

type Props = {
  platform:
    | 'YouTube'
    | 'LinkedIn'
    | 'Instagram'
    | 'TikTok'
    | 'X'
    | 'Facebook'
    | 'GoogleAds'
    | 'FacebookAds'
    | 'OutboundEmail'
    | 'InboundEmail'
    | 'LeadMagnet'
  size?: number
  className?: string
}

export default function PlatformIcon({ platform, size = 18, className = '' }: Props) {
  const props = { width: size, height: size, className, 'aria-hidden': true }
  switch (platform) {
    case 'YouTube':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <path
            d="M23.5 6.5a3 3 0 0 0-2.1-2.1C19.5 4 12 4 12 4s-7.5 0-9.4.5A3 3 0 0 0 .5 6.5C0 8.4 0 12 0 12s0 3.6.5 5.5a3 3 0 0 0 2.1 2.1C4.5 20 12 20 12 20s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.6 24 12 24 12s0-3.6-.5-5.5z"
            fill="#FF0000"
          />
          <path d="M9.6 15.5V8.5l6.3 3.5-6.3 3.5z" fill="#fff" />
        </svg>
      )

    case 'LinkedIn':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="3" fill="#0A66C2" />
          <path
            d="M7.5 9.5h-3v9h3v-9zm-1.5-1.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM19.5 18.5h-3v-4.4c0-1 0-2.4-1.5-2.4s-1.7 1.2-1.7 2.3v4.5h-3v-9h2.9v1.2h.04c.4-.7 1.4-1.5 2.9-1.5 3.1 0 3.7 2 3.7 4.7v4.6z"
            fill="#fff"
          />
        </svg>
      )

    case 'Instagram':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFD600" />
              <stop offset="25%" stopColor="#FF7A00" />
              <stop offset="50%" stopColor="#FF0069" />
              <stop offset="75%" stopColor="#D300C5" />
              <stop offset="100%" stopColor="#7638FA" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
          <rect
            x="5.5"
            y="5.5"
            width="13"
            height="13"
            rx="4"
            stroke="#fff"
            strokeWidth="1.7"
            fill="none"
          />
          <circle cx="12" cy="12" r="3" stroke="#fff" strokeWidth="1.7" fill="none" />
          <circle cx="16.5" cy="7.5" r="0.8" fill="#fff" />
        </svg>
      )

    case 'TikTok':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="4" fill="#000" />
          {/* cyan layer offset */}
          <path
            d="M16 7.5v3.2a5.6 5.6 0 0 1-3.4-1.2v5.5a4.4 4.4 0 1 1-4.4-4.4c.3 0 .5 0 .8.07v3.1a1.4 1.4 0 1 0 1 1.34v-9h2.7a3.4 3.4 0 0 0 3.3 3.4z"
            fill="#25F4EE"
            transform="translate(-1 1)"
          />
          {/* pink layer offset */}
          <path
            d="M16 7.5v3.2a5.6 5.6 0 0 1-3.4-1.2v5.5a4.4 4.4 0 1 1-4.4-4.4c.3 0 .5 0 .8.07v3.1a1.4 1.4 0 1 0 1 1.34v-9h2.7a3.4 3.4 0 0 0 3.3 3.4z"
            fill="#FE2C55"
            transform="translate(1 -1)"
          />
          <path
            d="M16 7.5v3.2a5.6 5.6 0 0 1-3.4-1.2v5.5a4.4 4.4 0 1 1-4.4-4.4c.3 0 .5 0 .8.07v3.1a1.4 1.4 0 1 0 1 1.34v-9h2.7a3.4 3.4 0 0 0 3.3 3.4z"
            fill="#fff"
          />
        </svg>
      )

    case 'X':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="4" fill="#000" />
          <path
            d="M14.4 10.5L19.5 5h-1.7l-4.4 4.8L9.7 5H5l5.3 7.2L5 19h1.7l4.6-5.1L15.3 19H20l-5.6-8.5zm-1.6 1.8l-.5-.7L7.4 6.2h2.3l3.3 4.5.5.7 4.5 6.2H15.7l-3-4.3z"
            fill="#fff"
          />
        </svg>
      )

    case 'Facebook':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="4" fill="#1877F2" />
          <path
            d="M14.5 13h2.3l.4-2.6h-2.7V8.7c0-.7.2-1.2 1.2-1.2h1.5V5.1a16.5 16.5 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.1H9v2.6h2.3v6.6h2.7V13z"
            fill="#fff"
          />
        </svg>
      )

    case 'GoogleAds':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          {/* Yellow bar (left) */}
          <path
            d="M11.34 4.71L4.96 15.81a3.18 3.18 0 105.51 3.18l6.38-11.1a3.18 3.18 0 10-5.51-3.18z"
            fill="#FBBC04"
          />
          {/* Blue bar (right, overlapping) */}
          <path
            d="M19.04 15.81L12.66 4.71a3.18 3.18 0 00-5.51 3.18l6.38 11.1a3.18 3.18 0 005.51-3.18z"
            fill="#4285F4"
          />
          {/* Green circle (bottom-left) */}
          <circle cx="6.36" cy="17.39" r="3.18" fill="#34A853" />
        </svg>
      )

    case 'FacebookAds':
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="4" fill="#1877F2" />
          <path
            d="M14.5 13h2.3l.4-2.6h-2.7V8.7c0-.7.2-1.2 1.2-1.2h1.5V5.1a16.5 16.5 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.1H9v2.6h2.3v6.6h2.7V13z"
            fill="#fff"
          />
        </svg>
      )

    case 'OutboundEmail':
      // Inspired by Instantly.ai — purple/blue gradient with paper-plane mark
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="outbound-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#outbound-grad)" />
          <path
            d="M19 5L4 11l5.5 1.7L11 19l3-7 5-7z"
            fill="#fff"
            strokeLinejoin="round"
          />
          <path d="M9.5 12.7L19 5l-7 8.5" stroke="#3B82F6" strokeWidth="0.7" fill="none" strokeOpacity="0.4" />
        </svg>
      )

    case 'InboundEmail':
      // Inspired by GoHighLevel — orange/red gradient flame mark with inbox
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="inbound-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6A00" />
              <stop offset="100%" stopColor="#FF2D55" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#inbound-grad)" />
          {/* Inbox shape */}
          <path
            d="M5 9h14v8a1 1 0 01-1 1H6a1 1 0 01-1-1V9z"
            stroke="#fff"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Down arrow into inbox */}
          <path
            d="M12 4v6m0 0l-2.5-2.5M12 10l2.5-2.5"
            stroke="#fff"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M5 13h4l1 2h4l1-2h4"
            stroke="#fff"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'LeadMagnet':
      // Horseshoe magnet with attraction lines — amber/red gradient
      return (
        <svg {...props} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="magnet-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#magnet-grad)" />
          {/* Horseshoe magnet body */}
          <path
            d="M7 7v6a5 5 0 1010 0V7"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Red poles */}
          <rect x="6" y="6.3" width="3" height="2.4" rx="0.4" fill="#DC2626" />
          <rect x="15" y="6.3" width="3" height="2.4" rx="0.4" fill="#1E293B" />
          {/* Attraction lines */}
          <path
            d="M5 18l-1.5 1.5M12 19v2M19 18l1.5 1.5"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
        </svg>
      )
  }
}
