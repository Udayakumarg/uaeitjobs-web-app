import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  Database,
  LayoutGrid,
  LineChart,
  MapPin,
  Search,
  Server,
  Shield,
  TrendingUp,
  Users2,
  Zap,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState, type FormEvent } from 'react'
import { jobsApi } from '../services/api'
import { CompanyLogo } from '../components/CompanyLogo'
import { Container } from '../components/ui'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import type { Job } from '../types'
import { experienceLabel, locationLabel, money, parseSkills, relativeTime } from '../utils/format'

const ACCENT = 'var(--accent)'
const ACCENT_FILL = 'var(--accent-fill)'
const ACCENT_FILL_HOV = 'var(--accent-fill-hover)'
const ACCENT_SOFT = 'var(--accent-soft)'
const ACCENT_RING = 'var(--accent-ring)'
const GOLD = 'var(--gold)'

const CATEGORIES = [
  { num: '01', icon: Code2,      label: 'Software Engineering', sub: 'Java · Node · Python · Go', to: '/jobs/backend'        },
  { num: '02', icon: Cloud,      label: 'Cloud & DevOps',       sub: 'AWS · Azure · Kubernetes',  to: '/jobs/devops'         },
  { num: '03', icon: Database,   label: 'Data, AI & ML',        sub: 'LLMs · Analytics · MLOps',  to: '/jobs/data-ml'        },
  { num: '04', icon: Shield,     label: 'Cybersecurity & GRC',  sub: 'SOC · IAM · AppSec',        to: '/jobs/security'       },
  { num: '05', icon: LayoutGrid, label: 'Product & Design',     sub: 'PM · UX · Design Systems',  to: '/jobs/product-design' },
  { num: '06', icon: Server,     label: 'IT & Infrastructure',  sub: 'SysAdmin · Networks · ERP', to: '/jobs/it-support'     },
]

const FEATURED_EMPLOYERS = [
  { name: 'Careem',               domain: 'careem.com',        sub: 'Super App · Dubai',           tag: 'Direct ATS' },
  { name: 'First Abu Dhabi Bank', domain: 'bankfab.com',       sub: 'Banking Tech · Abu Dhabi',    tag: 'Direct Portal' },
  { name: 'Emirates NBD',         domain: 'emiratesnbd.com',   sub: 'Digital Banking · Dubai',     tag: 'Direct Portal' },
  { name: 'Etihad Airways',       domain: 'etihad.com',        sub: 'Cloud & Data · Abu Dhabi',    tag: 'Direct ATS' },
  { name: 'Aldar Properties',     domain: 'aldar.com',         sub: 'PropTech & AI · Abu Dhabi',   tag: 'Direct ATS' },
  { name: 'Lean Technologies',    domain: 'leantech.me',       sub: 'Open Banking · Hub71',        tag: 'Direct ATS' },
]

const LOCATION_HUBS = [
  { label: 'Dubai IT Jobs',      to: '/jobs/dubai'         },
  { label: 'Abu Dhabi IT Jobs',  to: '/jobs/abu-dhabi'     },
  { label: 'Sharjah IT Jobs',    to: '/jobs/sharjah'       },
  { label: 'Remote UAE IT Jobs', to: '/jobs/remote-uae'    },
  { label: 'DevOps in Dubai',    to: '/jobs/devops-dubai'  },
  { label: 'Backend in Dubai',   to: '/jobs/backend-dubai' },
  { label: 'Data & AI in Dubai', to: '/jobs/data-ml-dubai' },
  { label: 'Hiring Companies',   to: '/companies'          },
]

const EMIRATE_SELECT = [
  { value: '',          label: 'All Emirates' },
  { value: 'dubai',     label: 'Dubai'        },
  { value: 'abu_dhabi', label: 'Abu Dhabi'    },
  { value: 'sharjah',   label: 'Sharjah'      },
  { value: 'remote',    label: 'Remote UAE'   },
]

const HOW_IT_WORKS_SEEKER = [
  { icon: Users2,    title: 'Build a verified profile', body: 'Upload your CV, parse your core stack, and stay visible to UAE hiring managers.' },
  { icon: Zap,       title: 'Apply directly & track',   body: 'Skip middlemen with direct company ATS links, saved searches, and AI cover letter drafts.' },
  { icon: LineChart, title: 'Follow every stage',       body: 'Monitor applications, saved openings, and recruiter updates from one clean workspace.' },
]

const HOW_IT_WORKS_HR = [
  { icon: Building2,  title: 'Post or import in seconds', body: 'Publish natively or paste a LinkedIn URL — structured fields are parsed automatically.' },
  { icon: TrendingUp, title: 'Reach UAE-ready engineers', body: 'Target candidates by emirate, stack, seniority, and visa eligibility with zero noise.' },
  { icon: Award,      title: 'Shortlist with clarity',    body: 'Review structured profiles, score applicants, and run your pipeline from one workspace.' },
]

const FAQ = [
  { q: 'Is uaeitjobs free for job seekers?',             a: 'Yes — browsing, searching, saving jobs, and creating a candidate profile are completely free.' },
  { q: 'Where do listings come from?',                   a: 'We index direct UAE employer portals (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Oracle HCM) alongside major regional boards, prioritizing direct company apply links.' },
  { q: 'How is uaeitjobs different from generic boards?', a: 'Exclusively UAE technology and IT roles. Smart synonym search (QA/SDET, k8s, GenAI) and strict title/skills precision keep non-tech and irrelevant listings out of your results.' },
  { q: 'Which emirates are covered?',                    a: 'Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, Umm Al Quwain, and UAE-eligible remote roles.' },
]

const POPULAR = ['DevOps Engineer', 'Data Scientist', 'QA Engineer', 'AI Engineer', 'Backend Developer']

export default function Landing() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ totalJobs: 0, companies: 0, countriesRepresented: 0 })
  const [featured, setFeatured] = useState<Job[]>([])
  const [sources, setSources] = useState<{ key: string; label: string; count: number }[]>([])
  const [search, setSearch] = useState('')
  const [emirate, setEmirate] = useState('')

  useDocumentMeta({
    title: 'UAEITJOBS — Tech & IT jobs in Dubai, Abu Dhabi, Sharjah',
    raw: true,
    description:
      'UAE-focused IT and technology hiring. Verified employers, curated software, DevOps, data, security, QA and product roles across Dubai, Abu Dhabi, Sharjah and remote-UAE.',
    canonical: 'https://www.uaeitjobs.com/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'UAEITJOBS',
      url: 'https://www.uaeitjobs.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://www.uaeitjobs.com/jobs?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  })

  useEffect(() => {
    jobsApi.stats().then(({ data }) => {
      if (data && typeof data === 'object' && 'totalJobs' in data) setStats(data)
    }).catch(() => undefined)
    jobsApi.filterMulti({ page: 0, size: 6, sort: 'newest' }).then(({ data }) => {
      if (Array.isArray(data?.content)) setFeatured(data.content)
    }).catch(() => undefined)
    jobsApi.publishers().then(({ data }) => {
      if (Array.isArray(data)) setSources(data.filter(p => p.count > 0))
    }).catch(() => undefined)
  }, [])

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (search.trim()) params.set('q', search.trim())
    if (emirate === 'remote') {
      params.set('remote', '1')
    } else if (emirate) {
      params.set('emirate', emirate)
    }
    const qs = params.toString()
    navigate(qs ? `/jobs?${qs}` : '/jobs')
  }

  return (
    <div className="bg-[var(--bg-subtle)] text-[var(--text)]">

      {/* ── Editorial Masthead Hero (Daylight Alabaster & UAE Emerald) ──────── */}
      <section className="hero-editorial border-b border-[var(--border)] px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8 animate-fade-in-up">
              <div
                className="inline-flex items-center gap-2 rounded-full border bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold shadow-2xs"
                style={{ borderColor: 'var(--border-strong)', color: ACCENT }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse-soft" />
                The Definitive UAE Technology Careers Index · Dubai &amp; Abu Dhabi
              </div>

              <h1 className="mt-6 font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.025em] text-[var(--text)] sm:text-5xl lg:text-[3.85rem]">
                Direct access to the UAE&apos;s finest{' '}
                <span className="italic" style={{ color: ACCENT }}>engineering &amp; AI</span>{' '}
                teams.
              </h1>

              <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[var(--text-body)] sm:text-base sm:leading-8">
                Curated software, cloud, data, cybersecurity, QA, and product roles across all seven
                emirates — combining direct employer career portals with smart precision search.
              </p>

              {/* Two-Part Editorial Command Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-2 shadow-[var(--shadow-elevated)] sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3 px-3.5 min-w-0">
                  <Search size={17} className="shrink-0 text-[var(--text-muted)]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Role, skill, or company…"
                    className="w-full min-w-0 bg-transparent py-2.5 text-sm font-medium text-[var(--text)] placeholder:font-normal placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
                <div className="hidden h-7 w-px bg-[var(--border)] sm:block shrink-0" />
                <div className="relative shrink-0 sm:w-[148px]">
                  <MapPin size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <select
                    value={emirate}
                    onChange={(e) => setEmirate(e.target.value)}
                    aria-label="Filter by Emirate"
                    style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none' }}
                    className="appearance-none w-full whitespace-nowrap rounded-xl bg-transparent py-2.5 pl-8 pr-7 text-xs font-semibold text-[var(--text-body)] focus:outline-none cursor-pointer"
                  >
                    {EMIRATE_SELECT.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                </div>
                <button
                  type="submit"
                  className="shrink-0 rounded-xl px-6 py-3 font-sans text-xs font-bold uppercase tracking-[0.08em] text-white shadow-sm transition-colors"
                  style={{ background: ACCENT_FILL }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = ACCENT_FILL_HOV)}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = ACCENT_FILL)}
                >
                  Explore Roles
                </button>
              </form>

              {/* Trending searches */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: GOLD }}>
                  Trending:
                </span>
                {POPULAR.map((q) => (
                  <Link
                    key={q}
                    to={`/jobs?q=${encodeURIComponent(q)}`}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-medium text-[var(--text-body)] transition hover:border-[var(--accent-ring)] hover:text-[var(--accent)]"
                  >
                    {q}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right 4 cols — Live UAE Market Pulse Box */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                    Live UAE Market Pulse
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ background: ACCENT_SOFT, color: ACCENT }}>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse-soft" />
                    Live
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-b border-[var(--border)] pb-5">
                  <div className="border-r border-[var(--border)] pr-3">
                    <p className="font-editorial text-3xl font-bold tabular-nums text-[var(--text)]">
                      {stats.totalJobs ? stats.totalJobs.toLocaleString() : '—'}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">Verified IT Roles</p>
                  </div>
                  <div>
                    <p className="font-editorial text-3xl font-bold tabular-nums" style={{ color: ACCENT }}>
                      {stats.companies ? stats.companies.toLocaleString() : '—'}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">Hiring Employers</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Quick Emirates Access
                  </p>
                  {[
                    { label: 'Dubai · DIFC & Internet City', to: '/jobs/dubai'      },
                    { label: 'Abu Dhabi · ADGM & Hub71',     to: '/jobs/abu-dhabi'  },
                    { label: 'Sharjah & Northern Emirates',  to: '/jobs/sharjah'    },
                    { label: 'Remote UAE Technology Roles',  to: '/jobs/remote-uae' },
                  ].map((hub) => (
                    <Link
                      key={hub.to}
                      to={hub.to}
                      className="group flex items-center justify-between rounded-lg px-2 py-1.5 font-medium text-[var(--text-body)] transition hover:bg-[var(--surface-2)] hover:text-[var(--accent)]"
                    >
                      <span>{hub.label}</span>
                      <ArrowRight size={13} className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Featured Direct UAE Employers Bento Grid ────────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-14 sm:px-6 lg:px-8">
        <Container>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                Direct Employer Index
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                Skip recruiters — explore UAE&apos;s flagship tech employers.
              </h2>
            </div>
            <Link
              to="/companies"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] transition hover:opacity-80"
              style={{ color: ACCENT }}
            >
              Browse full directory <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_EMPLOYERS.map((emp) => (
              <Link
                key={emp.name}
                to={`/jobs?company=${encodeURIComponent(emp.name)}`}
                className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-ring)] hover:bg-[var(--surface)] hover:shadow-[var(--shadow-card)]"
              >
                <CompanyLogo
                  logoUrl={`/api/v1/logos/${emp.domain}`}
                  companyName={emp.name}
                  size="md"
                  className="shrink-0 bg-white"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-display text-sm font-bold text-[var(--text)] group-hover:text-[var(--accent)]">
                      {emp.name}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{emp.sub}</p>
                </div>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                  style={{ background: ACCENT_SOFT, color: ACCENT }}
                >
                  {emp.tag}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Latest Verified Openings (Wide Editorial Rows) ──────────────────── */}
      {featured.length > 0 && (
        <section className="border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-16 sm:px-6 lg:px-8">
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                  Freshly Indexed
                </p>
                <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                  Open roles right now
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Refreshed continuously across direct employer career portals and regional job boards.
                </p>
              </div>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-ring)] bg-[var(--surface)] px-4 py-2 text-xs font-bold transition hover:bg-[var(--accent-soft)]"
                style={{ color: ACCENT }}
              >
                View all {stats.totalJobs ? stats.totalJobs.toLocaleString() : ''} roles <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid gap-3">
              {featured.map((job) => {
                const skills = parseSkills(job.skills).slice(0, 4)
                const salary = money(job.salaryMin, job.salaryMax, job.salaryCurrency)
                const posted = relativeTime(job.postedAt ?? job.createdAt)
                const isDirect = job.source === 'ats' || job.source === 'oracle'
                return (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.id}`}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xs transition-all hover:border-[var(--accent-ring)] hover:shadow-[var(--shadow-card)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <CompanyLogo logoUrl={job.companyLogoUrl} companyName={job.companyName} size="md" className="shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold" style={{ color: ACCENT }}>{job.companyName}</span>
                            {isDirect && (
                              <span className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: ACCENT_SOFT, color: ACCENT }}>
                                Direct Employer
                              </span>
                            )}
                            {posted && <span className="text-xs text-[var(--text-muted)]">· {posted}</span>}
                          </div>
                          <h3 className="mt-1 font-editorial text-lg font-semibold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                            {job.title}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {skills.length > 0 ? (
                              skills.map((sk) => (
                                <span key={sk} className="rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-body)]">
                                  {sk}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-[var(--text-muted)]">
                                {[locationLabel(job.locationUae), job.experienceLevel ? experienceLabel(job.experienceLevel) : null].filter(Boolean).join(' · ') || 'United Arab Emirates'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {salary ? (
                          <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: ACCENT_SOFT, color: ACCENT }}>
                            {salary}
                          </span>
                        ) : job.locationUae ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-body)]">
                            <MapPin size={11} /> {locationLabel(job.locationUae)}
                          </span>
                        ) : null}
                        <span className="text-xs font-semibold text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent)]">
                          Inspect role →
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </Container>
        </section>
      )}

      {/* ── Editorial Specialties Matrix (01–06) ────────────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-16 sm:px-6 lg:px-8">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                By Practice Area
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                Roles built for the UAE tech ecosystem
              </h2>
            </div>
            <Link
              to="/jobs"
              className="text-xs font-bold uppercase tracking-[0.1em] transition hover:opacity-80"
              style={{ color: ACCENT }}
            >
              Explore all categories →
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map(({ num, icon: Icon, label, sub, to }) => (
              <Link
                key={label}
                to={to}
                className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-ring)] hover:bg-[var(--surface)] hover:shadow-[var(--shadow-card)]"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-[var(--surface)]"
                  style={{ borderColor: ACCENT_RING, color: ACCENT }}
                >
                  <Icon size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10.5px] font-semibold" style={{ color: GOLD }}>{num}</p>
                  <p className="text-sm font-bold text-[var(--text)] group-hover:text-[var(--accent)]">{label}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{sub}</p>
                </div>
                <ArrowRight size={15} className="shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
              </Link>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Direct Hubs:
            </span>
            {LOCATION_HUBS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-1 text-xs font-medium text-[var(--text-body)] transition hover:border-[var(--accent-ring)] hover:bg-[var(--surface)] hover:text-[var(--accent)]"
              >
                {label}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Two Workspaces: Candidates & Employers ──────────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-16 sm:px-6 lg:px-8">
        <Container>
          <div className="mb-10 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
              Two Purpose-Built Workspaces
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Crafted for senior engineers and UAE hiring teams.
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Candidate card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-card)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: ACCENT }}>
                For Candidates
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[var(--text)]">
                Land your next UAE engineering role
              </h3>
              <ol className="mt-6 grid gap-5">
                {HOW_IT_WORKS_SEEKER.map(({ icon: Icon, title, body }, idx) => (
                  <li key={title} className="flex gap-4">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                      style={{ borderColor: ACCENT_RING, background: ACCENT_SOFT, color: ACCENT }}
                    >
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">
                        <span className="mr-2 font-mono text-xs" style={{ color: GOLD }}>0{idx + 1}</span>
                        {title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-white shadow-sm transition"
                style={{ background: ACCENT_FILL }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = ACCENT_FILL_HOV)}
                onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.background = ACCENT_FILL)}
              >
                Create candidate profile <ArrowRight size={14} />
              </Link>
            </div>

            {/* HR Luxury Emerald-Obsidian card */}
            <div className="hero-stage rounded-2xl border border-emerald-950 p-8 text-white shadow-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#E6C783]">
                For HR &amp; Recruiting Teams
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-white">
                Reach verified UAE tech talent faster
              </h3>
              <ol className="mt-6 grid gap-5">
                {HOW_IT_WORKS_HR.map(({ icon: Icon, title, body }, idx) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">
                        <span className="mr-2 font-mono text-xs text-[#E6C783]">0{idx + 1}</span>
                        {title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-emerald-100/75">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                to="/register?type=hr"
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-[#06281E] transition hover:bg-emerald-50"
              >
                Start hiring <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Index Transparency & Live Sources ───────────────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-16 sm:px-6 lg:px-8">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                Why UAEITJOBS
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                Built for serious tech hiring in the Emirates.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--text-body)]">
                Generic portals mix software architects with unrelated retail and admin listings.
                UAEITJOBS indexes strictly technology roles across the UAE with high-precision search.
              </p>
              <ul className="mt-6 grid gap-3">
                {[
                  'Direct career-page scraping for top UAE banks, telcos, and startups',
                  'Precision multi-word role search (QA, Data Science, DevOps, AI)',
                  'Deduplicated listings that preserve direct company apply URLs',
                  'One-click LinkedIn URL import and structured applicant workspace for HR',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ACCENT }} />
                    <span className="text-sm font-medium text-[var(--text-body)]">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {sources.length > 0 && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
                  Live Index Coverage
                </p>
                <p className="mt-1 font-editorial text-xl font-semibold text-[var(--text)]">
                  Where active roles come from
                </p>
                <div className="mt-5 grid gap-3.5">
                  {[...sources].sort((a, b) => b.count - a.count).slice(0, 6).map(({ key, label, count }) => {
                    const top = Math.max(...sources.map((x) => x.count))
                    return (
                      <div key={key}>
                        <div className="mb-1.5 flex justify-between text-xs">
                          <span className="font-semibold text-[var(--text)]">{label}</span>
                          <span className="font-mono font-semibold tabular-nums text-[var(--text-muted)]">
                            {count.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${Math.max(4, (count / top) * 100)}%`, background: ACCENT_FILL }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* ── FAQ ─────────────────────────────────────────────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-16 sm:px-6 lg:px-8">
        <Container>
          <div className="mb-8 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: GOLD }}>
              FAQ
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Questions, answered.
            </h2>
          </div>
          <div className="mx-auto grid max-w-3xl gap-2.5">
            {FAQ.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition open:border-[var(--accent-ring)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[var(--text)]">
                  {q}
                  <ChevronDown size={16} className="shrink-0 text-[var(--text-muted)] transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-[var(--text-body)]">{a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Final Editorial CTA ─────────────────────────────────────────────── */}
      <section className="bg-[var(--surface)] px-4 py-16 sm:px-6 lg:px-8">
        <Container>
          <div className="hero-stage relative overflow-hidden rounded-3xl px-8 py-14 text-white shadow-xl sm:px-14">
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <p
                  className="inline-flex rounded-full border px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em]"
                  style={{ borderColor: 'rgba(230, 199, 131, 0.35)', background: 'rgba(230, 199, 131, 0.12)', color: '#E6C783' }}
                >
                  Ready when you are
                </p>
                <h2 className="mt-4 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                  Your next UAE role — or your next hire — starts here.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100/80">
                  Create a free profile in 60 seconds, save roles across Dubai &amp; Abu Dhabi, and
                  apply directly to top technology teams.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#06281E] shadow-sm transition hover:bg-emerald-50"
                >
                  Create free account <ArrowRight size={15} />
                </Link>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-[0.08em] text-white transition hover:bg-white/10"
                >
                  Browse roles
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

    </div>
  )
}
