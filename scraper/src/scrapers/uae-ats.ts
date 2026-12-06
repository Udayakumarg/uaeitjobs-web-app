/**
 * Direct UAE employer ATS scraper (plain HTTP JSON APIs — no browser, no WAF).
 *
 * Pulls IT roles straight from verified UAE tech employers' public Greenhouse,
 * Lever, Ashby, Workable, and SmartRecruiters feeds, so `applyUrl` points
 * directly to the company's own ATS application page instead of a middleman.
 */
import axios from 'axios'
import { ScrapedJob } from '../types'
import { blockHtmlToText } from '../utils/html'
import {
  isRelevantTechTitle,
  isUaeLocation,
  normalizeJobType,
  normalizeUaeLocation,
} from '../utils/uae-filter'

const http = axios.create({
  timeout: 15_000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; UAEITJOBS/1.0; +https://www.uaeitjobs.com)',
    Accept: 'application/json',
  },
})

const GREENHOUSE_BOARDS = [
  { token: 'careem',    company: 'Careem' },
  { token: 'tamara',    company: 'Tamara' },
  { token: 'deliveroo', company: 'Deliveroo' },
  { token: 'binance',   company: 'Binance' },
  { token: 'datadog',   company: 'Datadog' },
  { token: 'gitlab',    company: 'GitLab' },
  { token: 'canonical', company: 'Canonical' },
]

const LEVER_BOARDS = [
  { slug: 'aldar', company: 'Aldar Properties' },
]

const ASHBY_BOARDS = [
  { slug: 'LeanTech', company: 'Lean Technologies' },
  { slug: 'thndr',    company: 'Thndr' },
  { slug: 'ziina',    company: 'Ziina' },
  { slug: 'karta',    company: 'Karta' },
]

const WORKABLE_BOARDS = [
  { slug: 'foodics', company: 'Foodics' },
  { slug: 'basetwo', company: 'BaseTwo' },
]

const SMARTRECRUITERS_BOARDS = [
  { slug: 'EtihadAirways5', company: 'Etihad Airways' },
]

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

async function fetchGreenhouse(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  for (const { token, company } of GREENHOUSE_BOARDS) {
    try {
      const { data } = await http.get<{
        jobs?: Array<{
          id: number
          title: string
          absolute_url: string
          updated_at?: string
          first_published?: string
          location?: { name?: string }
          content?: string
        }>
      }>(`https://boards-api.greenhouse.io/v1/boards/${token}/jobs?content=true`)

      let kept = 0
      for (const item of data.jobs ?? []) {
        const rawLoc = item.location?.name ?? ''
        if (!isUaeLocation(rawLoc)) continue
        if (!isRelevantTechTitle(item.title)) continue

        const { location, emirate } = normalizeUaeLocation(rawLoc)
        const html = item.content ? decodeEntities(item.content) : ''
        const description = blockHtmlToText(html) || `${item.title} at ${company} — ${location}`
        jobs.push({
          externalId: `gh_${token}_${item.id}`,
          title: item.title.trim(),
          company,
          description,
          location,
          emirate,
          applyUrl: item.absolute_url,
          publisher: company,
          postedAt: (item.first_published ?? item.updated_at)?.substring(0, 10),
          remoteUae: /remote/i.test(rawLoc),
        })
        kept++
      }
      console.log(`  [ats/greenhouse] ${company}: +${kept} UAE IT jobs`)
    } catch (err) {
      console.warn(`  [ats/greenhouse] ${company} failed:`, (err as Error).message)
    }
  }
  return jobs
}

async function fetchLever(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  for (const { slug, company } of LEVER_BOARDS) {
    try {
      const { data } = await http.get<
        Array<{
          id: string
          text: string
          hostedUrl: string
          createdAt?: number
          workplaceType?: string
          categories?: { location?: string; commitment?: string; allLocations?: string[] }
          description?: string
          descriptionPlain?: string
          lists?: Array<{ text?: string; content?: string }>
        }>
      >(`https://api.lever.co/v0/postings/${slug}?mode=json`)

      let kept = 0
      for (const item of Array.isArray(data) ? data : []) {
        const allLocs = [
          item.categories?.location,
          ...(item.categories?.allLocations ?? []),
        ].filter(Boolean).join(', ')
        const rawLoc = item.categories?.location || allLocs || 'United Arab Emirates'
        // Lever UAE boards like Aldar list "Abu Dhabi" / "Dubai" explicitly; skip clear non-UAE cities if any
        if (!isUaeLocation(allLocs || rawLoc)) continue
        if (!isRelevantTechTitle(item.text)) continue

        const listBlocks = (item.lists ?? [])
          .map(l => `${l.text ?? ''}\n${blockHtmlToText(l.content)}`.trim())
          .filter(Boolean)
        const description = [
          blockHtmlToText(item.description) || item.descriptionPlain?.trim() || '',
          ...listBlocks,
        ].filter(Boolean).join('\n\n') || `${item.text} at ${company}`

        const { location, emirate } = normalizeUaeLocation(rawLoc)
        jobs.push({
          externalId: `lever_${slug}_${item.id}`,
          title: item.text.trim(),
          company,
          description,
          location,
          emirate,
          applyUrl: item.hostedUrl,
          publisher: company,
          jobType: normalizeJobType(item.categories?.commitment),
          postedAt: item.createdAt ? new Date(item.createdAt).toISOString().substring(0, 10) : undefined,
          remoteUae: item.workplaceType === 'remote' || /remote/i.test(rawLoc),
        })
        kept++
      }
      console.log(`  [ats/lever] ${company}: +${kept} UAE IT jobs`)
    } catch (err) {
      console.warn(`  [ats/lever] ${company} failed:`, (err as Error).message)
    }
  }
  return jobs
}

async function fetchAshby(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  for (const { slug, company } of ASHBY_BOARDS) {
    try {
      const { data } = await http.get<{
        jobs?: Array<{
          id: string
          title: string
          location?: string
          secondaryLocations?: Array<{ location?: string }>
          isRemote?: boolean
          employmentType?: string
          publishedAt?: string
          jobUrl: string
          descriptionHtml?: string
          descriptionPlain?: string
        }>
      }>(`https://api.ashbyhq.com/posting-api/job-board/${slug}`)

      let kept = 0
      for (const item of data.jobs ?? []) {
        const locs = [
          item.location ?? '',
          ...(item.secondaryLocations ?? []).map(s => s.location ?? ''),
        ].filter(Boolean)
        const uaeLoc = locs.find(l => isUaeLocation(l))
        if (!uaeLoc) continue
        if (!isRelevantTechTitle(item.title)) continue

        const { location, emirate } = normalizeUaeLocation(uaeLoc)
        const description = blockHtmlToText(item.descriptionHtml)
          || item.descriptionPlain?.trim()
          || `${item.title} at ${company} — ${location}`

        jobs.push({
          externalId: `ashby_${slug}_${item.id}`,
          title: item.title.trim(),
          company,
          description,
          location,
          emirate,
          applyUrl: item.jobUrl,
          publisher: company,
          jobType: normalizeJobType(item.employmentType),
          postedAt: item.publishedAt?.substring(0, 10),
          remoteUae: Boolean(item.isRemote) || /remote/i.test(uaeLoc),
        })
        kept++
      }
      console.log(`  [ats/ashby] ${company}: +${kept} UAE IT jobs`)
    } catch (err) {
      console.warn(`  [ats/ashby] ${company} failed:`, (err as Error).message)
    }
  }
  return jobs
}

async function fetchWorkable(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  for (const { slug, company } of WORKABLE_BOARDS) {
    try {
      const { data } = await http.post<{
        results?: Array<{
          id: number
          shortcode: string
          title: string
          remote?: boolean
          published?: string
          type?: string
          location?: { country?: string; countryCode?: string; city?: string }
        }>
      }>(`https://apply.workable.com/api/v3/accounts/${slug}/jobs`, {
        query: '', location: [], department: [], worktype: [], remote: [],
      })

      let kept = 0
      for (const item of data.results ?? []) {
        const locStr = [item.location?.city, item.location?.country].filter(Boolean).join(', ')
        const isUae = item.location?.countryCode === 'AE' || isUaeLocation(locStr)
        if (!isUae || !isRelevantTechTitle(item.title)) continue

        let description = `${item.title} at ${company}`
        try {
          const det = await http.get<{
            description?: string
            requirements?: string
            benefits?: string
          }>(`https://apply.workable.com/api/v3/accounts/${slug}/jobs/${item.shortcode}`)
          const parts = [det.data.description, det.data.requirements, det.data.benefits]
            .map(p => blockHtmlToText(p))
            .filter(Boolean)
          if (parts.length > 0) description = parts.join('\n\n')
        } catch { /* fallback to title stub */ }

        const { location, emirate } = normalizeUaeLocation(locStr || 'United Arab Emirates')
        jobs.push({
          externalId: `workable_${slug}_${item.shortcode}`,
          title: item.title.trim(),
          company,
          description,
          location,
          emirate,
          applyUrl: `https://apply.workable.com/${slug}/j/${item.shortcode}/`,
          publisher: company,
          jobType: normalizeJobType(item.type),
          postedAt: item.published?.substring(0, 10),
          remoteUae: Boolean(item.remote),
        })
        kept++
      }
      console.log(`  [ats/workable] ${company}: +${kept} UAE IT jobs`)
    } catch (err) {
      console.warn(`  [ats/workable] ${company} failed:`, (err as Error).message)
    }
  }
  return jobs
}

async function fetchSmartRecruiters(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  for (const { slug, company } of SMARTRECRUITERS_BOARDS) {
    try {
      const { data } = await http.get<{
        content?: Array<{
          id: string
          name: string
          releasedDate?: string
          location?: { city?: string; region?: string; country?: string; remote?: boolean }
          typeOfEmployment?: { label?: string }
        }>
      }>(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?limit=100`)

      let kept = 0
      for (const item of data.content ?? []) {
        const locStr = [item.location?.city, item.location?.region, item.location?.country].filter(Boolean).join(', ')
        const isUae = item.location?.country?.toLowerCase() === 'ae' || isUaeLocation(locStr)
        if (!isUae || !isRelevantTechTitle(item.name)) continue

        let description = `${item.name} at ${company}`
        try {
          const det = await http.get<{
            jobAd?: {
              sections?: {
                companyDescription?: { text?: string }
                jobDescription?: { text?: string }
                qualifications?: { text?: string }
                additionalInformation?: { text?: string }
              }
            }
          }>(`https://api.smartrecruiters.com/v1/companies/${slug}/postings/${item.id}`)
          const s = det.data.jobAd?.sections
          const parts = [s?.jobDescription?.text, s?.qualifications?.text, s?.additionalInformation?.text]
            .map(p => blockHtmlToText(p))
            .filter(Boolean)
          if (parts.length > 0) description = parts.join('\n\n')
        } catch { /* keep summary */ }

        const { location, emirate } = normalizeUaeLocation(locStr || 'United Arab Emirates')
        jobs.push({
          externalId: `sr_${slug}_${item.id}`,
          title: item.name.trim(),
          company,
          description,
          location,
          emirate,
          applyUrl: `https://jobs.smartrecruiters.com/${slug}/${item.id}`,
          publisher: company,
          jobType: normalizeJobType(item.typeOfEmployment?.label),
          postedAt: item.releasedDate?.substring(0, 10),
          remoteUae: Boolean(item.location?.remote),
        })
        kept++
      }
      console.log(`  [ats/smartrecruiters] ${company}: +${kept} UAE IT jobs`)
    } catch (err) {
      console.warn(`  [ats/smartrecruiters] ${company} failed:`, (err as Error).message)
    }
  }
  return jobs
}

export async function scrapeUaeAts(): Promise<ScrapedJob[]> {
  const results = [
    ...(await fetchGreenhouse()),
    ...(await fetchLever()),
    ...(await fetchAshby()),
    ...(await fetchWorkable()),
    ...(await fetchSmartRecruiters()),
  ]
  console.log(`  [ats] total scraped: ${results.length}`)
  return results
}
