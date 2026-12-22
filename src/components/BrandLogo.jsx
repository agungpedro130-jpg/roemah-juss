import { useState } from 'react'

export function BrandLogo({ size = 40, showWordmark = true, subtitle = '' }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="relative flex items-center justify-center rounded-xl bg-white border border-orange-100 shadow-xs overflow-hidden shrink-0"
        style={{ width: size, height: size }}
      >
        {!imgFailed ? (
          <img
            src={import.meta.env.BASE_URL + 'logo.png'}
            alt="Logo Roemah Juss"
            className="w-full h-full object-contain p-0.5"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full p-1.5"
            aria-label="Roemah Juss Icon"
          >
            <circle cx="32" cy="36" r="22" fill="#F97316" />
            <circle cx="32" cy="36" r="17" fill="#FDBA74" />
            <circle cx="32" cy="36" r="14" fill="#F97316" />
            <path d="M32 22 L32 50 M18 36 L46 36 M22 26 L42 46 M42 26 L22 46" stroke="#FFF7ED" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M32 14 C36 6, 48 6, 48 14 C42 18, 36 18, 32 14 Z" fill="#16A34A" />
          </svg>
        )}
      </div>
      {showWordmark && (
        <div className="leading-tight">
          <div className="font-extrabold tracking-tight text-[#18181B] text-base sm:text-lg flex items-center gap-1">
            <span>Roemah</span>
            <span className="text-[#14532D]">Jus</span>
          </div>
          {subtitle && (
            <p className="text-[11px] font-medium text-[#64748B] -mt-0.5">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  )
}
