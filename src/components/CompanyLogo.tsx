import { useEffect, useState } from 'react'
import { initials } from '../utils/format'

interface CompanyLogoProps {
  logoUrl?: string | null
  companyName?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: { outer: 'h-9 w-9 rounded-lg text-xs',  img: 'h-9 w-9 rounded-lg p-1' },
  md: { outer: 'h-11 w-11 rounded-xl text-sm', img: 'h-11 w-11 rounded-xl p-1.5' },
  lg: { outer: 'h-16 w-16 rounded-2xl text-lg', img: 'h-16 w-16 rounded-2xl p-2' },
}

/**
 * Route legacy direct Logo.dev / Google favicon URLs through our backend
 * caching proxy (/api/v1/logos/{domain}) so the browser never hammers
 * img.logo.dev on every reload.
 */
function normalizeLogoSrc(raw?: string | null, companyName?: string | null): string | null {
  if (!raw) return null
  let base: string
  const logoDevMatch = /^https?:\/\/img\.logo\.dev\/([a-z0-9.-]+\.[a-z]{2,})/i.exec(raw)
  if (logoDevMatch) base = `/api/v1/logos/${logoDevMatch[1].toLowerCase()}`
  else {
    const gFaviconMatch = /^https?:\/\/www\.google\.com\/s2\/favicons\?[^#]*domain=([a-z0-9.-]+\.[a-z]{2,})/i.exec(raw)
    if (gFaviconMatch) base = `/api/v1/logos/${gFaviconMatch[1].toLowerCase()}`
    else if (raw.startsWith('/api/v1/logos/')) base = raw.split('?')[0]
    else return raw
  }
  const cleanName = companyName?.trim()
  return cleanName ? `${base}?name=${encodeURIComponent(cleanName)}` : base
}

/**
 * Shows the cached company logo when available;
 * falls back to a stylised initials avatar when the image 404s or no URL is provided.
 */
export function CompanyLogo({ logoUrl, companyName, size = 'md', className = '' }: CompanyLogoProps) {
  const src = normalizeLogoSrc(logoUrl, companyName)
  const [error, setError] = useState(false)

  useEffect(() => {
    setError(false)
  }, [src])

  const s = sizeMap[size]
  const name = companyName ?? ''

  if (src && !error) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setError(true)}
        className={`${s.img} shrink-0 bg-white object-contain ring-1 ring-inset ring-slate-200 ${className}`}
      />
    )
  }

  return (
    <div
      className={`${s.outer} shrink-0 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-50 font-bold tracking-tight text-slate-700 ring-1 ring-inset ring-slate-200 ${className}`}
    >
      {initials(name)}
    </div>
  )
}
