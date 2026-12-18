import { useState } from 'react'
import { CupSoda } from 'lucide-react'

export function JuiceImage({
  src,
  alt,
  fallbackGradient = 'from-orange-400 to-amber-600',
  className = '',
  imgClassName = '',
}) {
  const [failed, setFailed] = useState(false)
  const showFallback = !src || failed

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${fallbackGradient} ${className}`}>
      {!showFallback ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-white/95 p-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center mb-2">
            <CupSoda className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold line-clamp-2 drop-shadow-xs">{alt}</span>
        </div>
      )}
    </div>
  )
}
