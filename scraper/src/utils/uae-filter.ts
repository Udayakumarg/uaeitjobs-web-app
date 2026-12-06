import { inferEmirate } from './location'

export const UAE_LOCATION_RE =
  /\b(united arab emirates|uae|dubai|abu\s*dhabi|sharjah|ajman|ras[\s-]*al[\s-]*khaimah|fujairah|umm[\s-]*al[\s-]*quwain|al\s+ain)\b/i

export const IT_TITLE_RE =
  /\b(engineer|developer|devops|sre|data|software|cloud|security|cyber|qa|test|analyst|architect|network|system|sysadmin|infrastructure|full.?stack|back.?end|front.?end|mobile|machine learning|ml|ai|ux|ui|database|dba|scrum|technical|programmer|it|digital|erp|sap|platform|product manager|site reliability)\b/i

const EXCLUDED_NON_IT_RE =
  /\b(cabin crew|flight attendant|first officer|receptionist|branch manager|relationship manager|personal banking|wealth management|tell(?:er|ers)|call center|contact centre|customer service|external audit|internal audit|housekeeping|concierge|crane|forklift|electrician|plumber|welder|civil|mechanical|electrical|hvac|quantity surveyor|structural|geotechnical|aircraft|fleet engineer|line maintenance|base maintenance|corporate security officer|physical security|security guard|commercial steel|test fit|design data center)\b/i

const STRICT_IT_OVERRIDE_RE =
  /\b(software|developer|devops|cloud|data engineer|cybersecurity|systems? engineer|network engineer|full.?stack|back.?end|front.?end|sre|it|ict|information technology|sap|erp|ai|machine learning)\b/i

export function isUaeLocation(text: string | null | undefined): boolean {
  return Boolean(text && UAE_LOCATION_RE.test(text))
}

export function isRelevantTechTitle(title: string | null | undefined): boolean {
  if (!title || !IT_TITLE_RE.test(title)) return false
  if (EXCLUDED_NON_IT_RE.test(title) && !STRICT_IT_OVERRIDE_RE.test(title)) return false
  return true
}

export function normalizeUaeLocation(raw: string | null | undefined): {
  location: string
  emirate?: string
} {
  const trimmed = (raw ?? '').trim()
  if (!trimmed) {
    return { location: 'United Arab Emirates, AE', emirate: undefined }
  }
  const emirate = inferEmirate(trimmed)
  const hasAe = /\b(ae|uae|united arab emirates)\b/i.test(trimmed)
  return {
    location: hasAe ? trimmed : `${trimmed}, AE`,
    emirate,
  }
}

export function normalizeJobType(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const t = raw.toLowerCase()
  if (t.includes('intern')) return 'internship'
  if (t.includes('part')) return 'part_time'
  if (t.includes('contract') || t.includes('temp') || t.includes('freelance')) return 'contract'
  if (t.includes('full')) return 'full_time'
  return undefined
}
