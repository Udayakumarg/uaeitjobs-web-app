import axios from 'axios'
import { ScrapedJob, IngestResult } from './types'

const BASE = (process.env.BACKEND_URL ?? 'http://localhost:8080').replace(/\/$/, '')

let _token: string | null = null

async function getToken(): Promise<string> {
  if (_token) return _token
  const { data } = await axios.post(`${BASE}/api/v1/auth/login`, {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  })
  _token = data.accessToken as string
  console.log('  ✓ Authenticated as', process.env.ADMIN_EMAIL)
  return _token
}

// LLM description formatting runs asynchronously after commit, so a single 200-job
// batch finishes in <2s and records one clean row in ingest_run_log per run.
const BATCH_SIZE = 200

export async function fetchKeywords(): Promise<string[]> {
  try {
    const token = await getToken()
    const { data } = await axios.get<string[]>(`${BASE}/api/v1/admin/ingest/keywords`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10_000,
    })
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

async function postBatch(source: string, jobs: ScrapedJob[]): Promise<IngestResult> {
  const token = await getToken()
  const url = `${BASE}/api/v1/admin/ingest/external`
  const opts = { headers: { Authorization: `Bearer ${token}` }, timeout: 90_000 }
  try {
    const { data } = await axios.post<IngestResult>(url, { source, jobs }, opts)
    return data
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      console.log('  Token expired — re-authenticating and retrying once')
      _token = null
      const fresh = await getToken()
      const { data } = await axios.post<IngestResult>(
        url,
        { source, jobs },
        { headers: { Authorization: `Bearer ${fresh}` }, timeout: 90_000 },
      )
      return data
    }
    throw err
  }
}

export async function postJobs(source: string, jobs: ScrapedJob[]): Promise<IngestResult> {
  if (jobs.length <= BATCH_SIZE) {
    return postBatch(source, jobs)
  }

  const total: IngestResult = { source, fetched: 0, inserted: 0, duplicates: 0, rejected: 0 }
  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    const chunk = jobs.slice(i, i + BATCH_SIZE)
    const part = await postBatch(source, chunk)
    total.fetched += part.fetched
    total.inserted += part.inserted
    total.duplicates += part.duplicates
    total.rejected += part.rejected
  }
  return total
}
