import { useState } from 'react'
import { CupSoda } from 'lucide-react'

function resolveImageUrl(src) {
  if (!src) return ''
  if (/^(https?:|data:|blob:)/.test(src)) return src
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const cleanPath = String(src).replace(/^\/+/, '')
  return `${base}/${cleanPath}`
}

function getInitials(label = '') {
  const words = String(label)
    .replace(/^(es|jus|mix|smoothie)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'RJ'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

export function JuiceImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  fit = 'contain',
  showPlaceholderLabel = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const url = resolveImageUrl(src)
  const hasImage = Boolean(url) && failedSrc !== url

  return (
    <div
      className={`relative overflow-hidden ${
        hasImage ? 'bg-[#044A24]' : 'bg-[#EEF3EE]'
      } ${className}`}
    >
      {hasImage ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(url)}
          className={`w-full h-full ${
            fit === 'cover' ? 'object-cover object-center' : 'object-contain object-center'
          } transition-transform duration-300 ${imgClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-3 text-center select-none"
        >
          <div className="w-11 h-11 rounded-2xl bg-white/90 border border-[#14532D]/10 text-[#14532D]/75 flex items-center justify-center shadow-2xs">
            {showPlaceholderLabel ? (
              <CupSoda className="w-5 h-5" />
            ) : (
              <span className="text-xs font-extrabold tracking-wide">{getInitials(alt)}</span>
            )}
          </div>
          {showPlaceholderLabel && (
            <span className="text-[11px] font-medium text-[#14532D]/70 leading-tight line-clamp-2 max-w-[120px]">
              Foto segera hadir
            </span>
          )}
        </div>
      )}
    </div>
  )
}
