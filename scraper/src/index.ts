import 'dotenv/config'
// playwright-extra wraps Playwright with plugin support.
// Using require() avoids ESM interop issues with ts-node + commonjs.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { chromium } = require('playwright-extra')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const StealthPlugin = require('puppeteer-extra-plugin-stealth')

// Wire the stealth plugin — applies ~18 patches before any page is created
chromium.use(StealthPlugin())

import { scrapeBayt } from './scrapers/bayt'
import { scrapeNaukrigulf } from './scrapers/naukrigulf'
import { scrapeGulfTalent } from './scrapers/gulftalent'
import { scrapeLinkedIn } from './scrapers/linkedin'
import { scrapeIndeed } from './scrapers/indeed'
import { scrapeUaeAts } from './scrapers/uae-ats'
import { scrapeOracleUae } from './scrapers/oracle-uae'
import { ScrapedJob } from './types'
import { postJobs } from './api'
import { pickProxy } from './utils/proxy'
import { applyContextStealth } from './utils/stealth'

const HEADED        = process.env.HEADED === 'true'
const SOURCES       = process.env.SOURCES?.split(',').map(s => s.trim().toLowerCase()) ?? ['bayt', 'naukrigulf']
const args          = process.argv.slice(2)
const sourceArg     = args.find(a => a.startsWith('--source='))?.split('=')[1]
// Regression: this used to wrap sourceArg in a single-element array without
// splitting on commas, so `--source=gulftalent,bayt,naukrigulf` produced the
// literal source name "gulftalent,bayt,naukrigulf" — no scraper matched it,
// so npm run scrape:all logged "Unknown source" and scraped nothing.
const activeSources = sourceArg ? sourceArg.split(',').map(s => s.trim().toLowerCase()) : SOURCES

const BROWSER_SOURCES = new Set(['bayt', 'naukrigulf', 'indeed'])

async function createBrowserSession(proxy: ReturnType<typeof pickProxy>) {
  const browser = await chromium.launch({
    headless: !HEADED,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--disable-infobars',
      '--disable-dev-shm-usage',
      '--disable-http2',
    ],
    ...(proxy && { proxy }),
  })

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    locale: 'en-AE',
    timezoneId: 'Asia/Dubai',
    viewport: { width: 1366, height: 768 },
    colorScheme: 'light',
    deviceScaleFactor: 1,
    extraHTTPHeaders: {
      'Accept-Language': 'en-AE,en-US;q=0.9,en;q=0.8',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    },
  })

  await applyContextStealth(context)
  const page = await context.newPage()

  await page.route(
    '**/*.{png,jpg,jpeg,gif,webp,svg,ico,woff,woff2,ttf,eot,mp4,mp3,avi,ogg}',
    (r: import('playwright').Route) => r.abort(),
  )
  await page.route(
    '**/{google-analytics,googletagmanager,hotjar,clarity,doubleclick,facebook.com/tr}**',
    (r: import('playwright').Route) => r.abort(),
  )

  return { browser, page }
}

async function main() {
  const proxy      = pickProxy()
  const proxyLabel = proxy
    ? `${proxy.server} (${proxy.username ? 'authenticated' : 'no-auth'})`
    : 'direct connection'

  console.log(`\n🚀 uaeitjobs scraper`)
  console.log(`   Sources : ${activeSources.join(', ')}`)
  console.log(`   Proxy   : ${proxyLabel}`)
  console.log(`   Headed  : ${HEADED}`)

  const needsBrowser = activeSources.some(s => BROWSER_SOURCES.has(s))
  const session = needsBrowser ? await createBrowserSession(proxy) : null

  const summary: Record<string, object> = {}

  try {
    for (const source of activeSources) {
      console.log(`\n── ${source.toUpperCase()} ──────────────────────────`)

      try {
        let jobs: ScrapedJob[] = []
        if (source === 'bayt') {
          jobs = await scrapeBayt(session!.page)
        } else if (source === 'naukrigulf') {
          jobs = await scrapeNaukrigulf(session!.page)
        } else if (source === 'gulftalent') {
          jobs = await scrapeGulfTalent()
        } else if (source === 'linkedin') {
          jobs = await scrapeLinkedIn()
        } else if (source === 'indeed') {
          jobs = await scrapeIndeed(session!.page)
        } else if (source === 'ats') {
          jobs = await scrapeUaeAts()
        } else if (source === 'oracle') {
          jobs = await scrapeOracleUae()
        } else {
          console.warn(`  Unknown source "${source}" — skipping`)
          continue
        }

        if (jobs.length === 0) {
          console.log(`  No jobs scraped from ${source}`)
          summary[source] = { fetched: 0, inserted: 0, duplicates: 0, rejected: 0 }
          continue
        }

        console.log(`  Posting ${jobs.length} jobs to backend…`)
        const result = await postJobs(source, jobs)
        summary[source] = result
        console.log(`  ✓ ${source}: inserted=${result.inserted} dupes=${result.duplicates} rejected=${result.rejected}`)
      } catch (err) {
        console.error(`  ✗ ${source} failed:`, err instanceof Error ? err.message : err)
        summary[source] = { error: err instanceof Error ? err.message : String(err) }
      }
    }
  } finally {
    if (session) await session.browser.close()
  }

  console.log('\n📊 Summary:')
  console.table(summary)
  console.log('Done.\n')
}

main().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
