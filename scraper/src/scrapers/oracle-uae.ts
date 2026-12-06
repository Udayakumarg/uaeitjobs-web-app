/**
 * Oracle Recruiting Cloud scraper for major UAE enterprise career portals
 * (banks, data centers, conglomerates, Big-4 Gulf practices).
 *
 * Uses Oracle HCM Cloud public JSON endpoints directly — zero Cloudflare/WAF,
 * rich HTML job descriptions, and direct official company portal apply links.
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

interface OraclePortal {
  slug: string
  company: string
  host: string
  siteNumber: string
  maxPages?: number
}

const PORTALS: OraclePortal[] = [
  { slug: 'fab',        company: 'First Abu Dhabi Bank (FAB)',    host: 'https://ehjd.fa.em2.oraclecloud.com',           siteNumber: 'fabCareers', maxPages: 2 },
  { slug: 'enbd',       company: 'Emirates NBD',                  host: 'https://fa-evlo-saasfaprod1.fa.ocs.oraclecloud.com', siteNumber: 'CX_1', maxPages: 1 },
  { slug: 'mashreq',    company: 'Mashreq',                       host: 'https://hcld.fa.em2.oraclecloud.com',           siteNumber: 'CX_1',       maxPages: 2 },
  { slug: 'adib',       company: 'Abu Dhabi Islamic Bank (ADIB)', host: 'https://hciq.fa.em2.oraclecloud.com',           siteNumber: 'CX',         maxPages: 2 },
  { slug: 'damac',      company: 'Damac Properties',              host: 'https://ejwe.fa.em2.oraclecloud.com',           siteNumber: 'CX_1',       maxPages: 2 },
  { slug: 'khazna',     company: 'Khazna Data Centers',           host: 'https://iaarey.fa.ocs.oraclecloud.com',         siteNumber: 'CX_1001',    maxPages: 1 },
  { slug: 'kpmg',       company: 'KPMG Lower Gulf',               host: 'https://elzw.fa.em8.oraclecloud.com',           siteNumber: 'CX_1001',    maxPages: 2 },
  { slug: 'dpworld',    company: 'DP World',                      host: 'https://ehpv.fa.em2.oraclecloud.com',           siteNumber: 'CX_1',       maxPages: 3 },
  { slug: 'seha',       company: 'SEHA',                          host: 'https://fa-eutv-saasfaprod1.fa.ocs.oraclecloud.com', siteNumber: 'CX_1', maxPages: 1 },
]

const PAGE_SIZE = 50
const http = axios.create({
  timeout: 15_000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; UAEITJOBS/1.0; +https://www.uaeitjobs.com)',
    Accept: 'application/json',
  },
})

interface OracleRequisition {
  Id: string | number
  Title?: string
  PrimaryLocation?: string
  PostedDate?: string
  ShortDescriptionStr?: string
}

interface OracleDetail {
  ExternalDescriptionStr?: string
  ExternalResponsibilitiesStr?: string
  ExternalQualificationsStr?: string
  WorkplaceType?: string
  WorkplaceTypeCode?: string
  JobSchedule?: string
}

function sleep(ms: number) { return new Promise(r => setTimeout(r, ms)) }

async function fetchDetail(portal: OraclePortal, id: string): Promise<OracleDetail | null> {
  try {
    const url = `${portal.host}/hcmRestApi/resources/latest/recruitingCEJobRequisitionDetails` +
      `?expand=all&onlyData=true&finder=ById;Id=%22${encodeURIComponent(id)}%22,siteNumber=${portal.siteNumber}`
    const { data } = await http.get<{ items?: OracleDetail[] }>(url)
    return data.items?.[0] ?? null
  } catch {
    return null
  }
}

export async function scrapeOracleUae(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = []
  const seen = new Set<string>()

  for (const portal of PORTALS) {
    let kept = 0
    const pages = portal.maxPages ?? 1
    for (let page = 0; page < pages; page++) {
      const offset = page * PAGE_SIZE
      const url = `${portal.host}/hcmRestApi/resources/latest/recruitingCEJobRequisitions` +
        `?onlyData=true&expand=requisitionList.secondaryLocations` +
        `&finder=findReqs;siteNumber=${portal.siteNumber},limit=${PAGE_SIZE},offset=${offset},sortBy=POSTING_DATES_DESC`

      let list: OracleRequisition[]
      try {
        const { data } = await http.get<{ items?: Array<{ requisitionList?: OracleRequisition[] }> }>(url)
        list = data.items?.[0]?.requisitionList ?? []
      } catch (err) {
        console.warn(`  [oracle/${portal.slug}] page ${page + 1} failed:`, (err as Error).message)
        break
      }
      if (list.length === 0) break

      for (const req of list) {
        const id = String(req.Id)
        const key = `${portal.slug}_${id}`
        if (seen.has(key)) continue
        seen.add(key)

        const title = (req.Title ?? '').trim()
        const rawLoc = req.PrimaryLocation ?? ''
        if (!isUaeLocation(rawLoc) || !isRelevantTechTitle(title)) continue

        const detail = await fetchDetail(portal, id)
        await sleep(150)

        const parts = [
          detail?.ExternalDescriptionStr,
          detail?.ExternalResponsibilitiesStr,
          detail?.ExternalQualificationsStr,
        ]
          .map(h => blockHtmlToText(h))
          .filter(Boolean)

        const { location, emirate } = normalizeUaeLocation(rawLoc)
        const description = parts.length > 0
          ? parts.join('\n\n')
          : (req.ShortDescriptionStr?.trim() || `${title} at ${portal.company} — ${location}`)

        jobs.push({
          externalId: key,
          title,
          company: portal.company,
          description,
          location,
          emirate,
          applyUrl: `${portal.host}/hcmUI/CandidateExperience/en/sites/${portal.siteNumber}/job/${id}`,
          publisher: portal.company,
          jobType: normalizeJobType(detail?.JobSchedule),
          postedAt: req.PostedDate?.substring(0, 10),
          remoteUae: /remote/i.test(detail?.WorkplaceType ?? '') || detail?.WorkplaceTypeCode === 'ORA_REMOTE',
        })
        kept++
      }

      if (list.length < PAGE_SIZE) break
    }
    console.log(`  [oracle] ${portal.company}: +${kept} UAE IT jobs`)
  }

  console.log(`  [oracle] total scraped: ${jobs.length}`)
  return jobs
}
