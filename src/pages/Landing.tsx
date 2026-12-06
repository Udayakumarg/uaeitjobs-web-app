import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  Database,
  Globe2,
  LayoutGrid,
  LineChart,
  MapPin,
  Search,
  Server,
  Shield,
  Sparkles,
  TrendingUp,
  Users2,
  Zap,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState, type FormEvent } from 'react'
import { jobsApi } from '../services/api'
import { CompanyLogo } from '../components/CompanyLogo'
import { Button, Container } from '../components/ui'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import type { Job } from '../types'
import { experienceLabel, labelize, locationLabel, money, parseSkills, relativeTime } from '../utils/format'

// ── Design tokens (matches Jobs page exactly) ─────────────────────────────────
const PINK      = 'var(--accent)'
const PINK_HOV  = 'var(--accent-hover)'
const PINK_BG   = 'var(--accent-soft)'
const PINK_RING = 'var(--accent-ring)'
const PINK_FILL = 'var(--accent-fill)'      // solid fills that carry white text
const PINK_FILL_HOV = 'var(--accent-fill-hover)'

// ── Static data ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { icon: Code2,       label: 'Software Engineering', sub: 'Java · Node · Python · Go',  to: '/jobs/backend'        },
  { icon: Cloud,       label: 'Cloud & DevOps',       sub: 'AWS · Azure · Kubernetes',   to: '/jobs/devops'         },
  { icon: Database,    label: 'Data & AI',             sub: 'ML · Analytics · BI',        to: '/jobs/data-ml'        },
  { icon: Shield,      label: 'Cybersecurity',         sub: 'SOC · GRC · AppSec',         to: '/jobs/security'       },
  { icon: LayoutGrid,  label: 'Product & Design',      sub: 'PM · UX · UI',               to: '/jobs/product-design' },
  { icon: Server,      label: 'IT & Infrastructure',   sub: 'SysAdmin · Networks',        to: '/jobs/it-support'     },
]

const LOCATION_HUBS = [
  { label: 'Dubai IT Jobs',          to: '/jobs/dubai'          },
  { label: 'Abu Dhabi IT Jobs',      to: '/jobs/abu-dhabi'      },
  { label: 'Sharjah IT Jobs',        to: '/jobs/sharjah'        },
  { label: 'Remote UAE IT Jobs',     to: '/jobs/remote-uae'     },
  { label: 'DevOps in Dubai',        to: '/jobs/devops-dubai'   },
  { label: 'Backend in Dubai',       to: '/jobs/backend-dubai'  },
  { label: 'Data & AI in Dubai',     to: '/jobs/data-ml-dubai'  },
  { label: 'Hiring Companies (Career Pages)', to: '/companies'           },
]

const HOW_IT_WORKS_SEEKER = [
  { icon: Users2,    title: 'Build a verified profile', body: 'Upload your CV, auto-parse skills, and let recruiters discover you directly.' },
  { icon: Zap,       title: 'Apply in one click',       body: 'Save roles, track your applications, and draft a cover letter with your own AI key.' },
  { icon: LineChart, title: 'Track every step',         body: 'See application status, recruiter views, and shortlist progress from one dashboard.' },
]

const HOW_IT_WORKS_HR = [
  { icon: Building2,   title: 'Post or import jobs',    body: 'Write once, or paste a LinkedIn URL — our parser extracts everything in seconds.' },
  { icon: TrendingUp,  title: 'Reach UAE-ready talent', body: 'Filter by skill, level, and location. Stop wasting time on irrelevant inbound.' },
  { icon: Award,       title: 'Hire faster, smarter',   body: 'Score applicants, shortlist, and track pipeline progress with a single workspace.' },
]

const FAQ = [
  { q: 'Is uaeitjobs free for job seekers?',           a: 'Yes — creating an account, applying to roles, and saving jobs are all completely free for candidates.' },
  { q: 'Are employers verified?',                       a: 'Every HR account is verified before they can post jobs. We confirm the company exists and the recruiter is authorised.' },
  { q: 'How is uaeitjobs different from LinkedIn or Bayt?', a: 'We focus exclusively on UAE IT and technology hiring. Cleaner roles, less noise, faster shortlists — and a LinkedIn job import for HR.' },
  { q: 'Where are roles based?',                        a: 'Dubai, Abu Dhabi, Sharjah, and remote-UAE roles. We also surface relocation packages clearly.' },
]

const POPULAR = ['DevOps Engineer', 'Data Scientist', 'QA Engineer', 'AI Engineer', 'Java Developer']

// ── Component ─────────────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({ totalJobs: 0, companies: 0, countriesRepresented: 0 })
  const [featured, setFeatured] = useState<Job[]>([])
  const [sources, setSources] = useState<{ key: string; label: string; count: number }[]>([])
  const [search, setSearch] = useState('')

  useDocumentMeta({
    title: 'UAEITJOBS — Tech & IT jobs in Dubai, Abu Dhabi, Sharjah',
    raw: true,
    description:
      'UAE-focused IT and technology hiring. Verified employers, curated software, DevOps, data, security, QA and product roles. Filter by visa, emirate, immediate joiner and remote-UAE.',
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
    jobsApi.stats().then(({ data }) => { if (data && typeof data === 'object' && 'totalJobs' in data) setStats(data) }).catch(() => undefined)
    jobsApi.filterMulti({ page: 0, size: 6, sort: 'newest' }).then(({ data }) => { if (Array.isArray(data?.content)) setFeatured(data.content) }).catch(() => undefined)
    jobsApi.publishers().then(({ data }) => { if (Array.isArray(data)) setSources(data.filter(p => p.count > 0)) }).catch(() => undefined)
  }, [])

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault()
    navigate(search.trim() ? `/jobs?q=${encodeURIComponent(search.trim())}` : '/jobs')
  }

  return (
    <div className="bg-white">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="hero-stage relative px-4 pb-28 pt-16 text-white sm:px-6 lg:px-8 lg:pt-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.22fr_0.95fr] lg:items-center">
            <div className="animate-fade-in-up">

              {/* Eyebrow */}
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                UAE Technology Careers · Live Index
              </span>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-[3.75rem]">
                Where UAE&apos;s <span className="gradient-text">tech talent</span>{' '}
                meets opportunity.
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-300 sm:text-[17px] sm:leading-8">
                Curated software, cloud, data, AI, cybersecurity, and product roles across Dubai,
                Abu Dhabi, and Sharjah — indexed directly from UAE employers and leading boards.
              </p>

              {/* Elevated high-contrast search bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_50px_-12px_rgba(2,6,23,0.6)] ring-1 ring-white/20 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3 px-3.5">
                  <Search size={17} className="shrink-0 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Role, skill, or company (e.g. DevOps, QA)"
                    className="w-full bg-transparent py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="shrink-0 rounded-xl px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-colors"
                  style={{ background: PINK_FILL }}
                  onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.background = PINK_FILL_HOV)}
                  onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = PINK_FILL)}
                >
                  Search jobs
                </button>
              </form>

              {/* Popular searches */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Trending:</span>
                {POPULAR.map((q) => (
                  <Link
                    key={q}
                    to={`/jobs?q=${encodeURIComponent(q)}`}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-slate-200 transition hover:border-blue-400/50 hover:bg-white/10 hover:text-white"
                  >
                    {q}
                  </Link>
                ))}
              </div>

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/jobs">
                  <Button
                    size="lg"
                    className="rounded-xl border-0 text-white shadow-lg shadow-blue-950/30"
                    style={{ background: PINK_FILL }}
                  >
                    Browse open roles <ArrowRight size={16} />
                  </Button>
                </Link>
                <Link to="/companies">
                  <Button size="lg" variant="ghost" className="rounded-xl border border-white/15 bg-white/[0.04] !text-white hover:bg-white/10">
                    Hiring companies
                  </Button>
                </Link>
                <Link to="/register?type=hr">
                  <Button size="lg" variant="ghost" className="rounded-xl !text-slate-300 hover:bg-white/[0.06] hover:!text-white">
                    Post a role →
                  </Button>
                </Link>
              </div>
            </div>

            {/* Live Hero Spotlight Card (populated from real API data) */}
            {(() => {
              const heroJob = featured[0]
              const heroSkills = heroJob ? parseSkills(heroJob.skills).slice(0, 3) : ['Java', 'Spring Boot', 'AWS']
              const heroSalary = heroJob ? money(heroJob.salaryMin, heroJob.salaryMax, heroJob.salaryCurrency) : ''
              const heroPosted = heroJob ? relativeTime(heroJob.postedAt ?? heroJob.createdAt) : 'Today'
              return (
                <div className="relative hidden lg:block">
                  <div
                    className="pointer-events-none absolute -inset-6 rounded-3xl blur-3xl opacity-70"
                    style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(37, 99, 235, 0.35) 0%, transparent 70%)' }}
                    aria-hidden="true"
                  />
                  <div className="relative rounded-2xl border border-white/12 bg-slate-900/80 p-6 shadow-2xl backdrop-blur-xl">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-300">
                        <Sparkles size={12} /> Latest Verified Opening
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                        {heroPosted || 'Active'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
                      {heroJob ? (
                        <CompanyLogo logoUrl={heroJob.companyLogoUrl} companyName={heroJob.companyName} size="md" className="shrink-0 bg-white" />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
                          <Building2 size={20} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base font-bold text-white">
                          {heroJob ? heroJob.title : 'Senior Cloud & Platform Engineer'}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-300">
                          {heroJob
                            ? `${heroJob.companyName} · ${locationLabel(heroJob.locationUae) || 'UAE'}`
                            : 'UAE Enterprise Tech · Dubai'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 py-4 text-xs">
                      {[
                        ['Location', heroJob ? (locationLabel(heroJob.locationUae) || 'UAE') : 'Dubai, UAE'],
                        ['Level', heroJob?.experienceLevel ? experienceLabel(heroJob.experienceLevel) : 'Senior (5+ yrs)'],
                        ['Type', heroJob?.jobType ? labelize(heroJob.jobType) : 'Full-time'],
                        ['Compensation', heroSalary || (heroJob?.remoteUae ? 'Remote UAE' : 'Competitive AED')],
                      ].map(([label, val]) => (
                        <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                          <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
                          <p className="mt-1 truncate text-xs font-semibold text-white">{val}</p>
                        </div>
                      ))}
                    </div>

                    {heroSkills.length > 0 && (
                      <div className="mb-4 flex flex-wrap gap-1.5">
                        {heroSkills.map((sk) => (
                          <span key={sk} className="rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-slate-200">
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2.5">
                      <Link
                        to={heroJob ? `/jobs/${heroJob.id}` : '/jobs'}
                        className="flex-1 rounded-xl px-4 py-2.5 text-center font-sans text-xs font-semibold text-white transition"
                        style={{ background: PINK_FILL }}
                        onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.background = PINK_FILL_HOV)}
                        onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.background = PINK_FILL)}
                      >
                        View opening →
                      </Link>
                      <Link
                        to="/jobs"
                        className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-center font-sans text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                      >
                        All roles
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        </Container>
      </section>

      {/* ── Stats strip ───────────────────────────────────────────────────── */}
      <Container className="relative z-10 -mt-12 pb-16">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-200/80 shadow-[var(--shadow-elevated)] sm:grid-cols-3">
          {[
            { icon: BriefcaseBusiness, label: 'Active UAE Tech Roles', value: stats.totalJobs ? stats.totalJobs.toLocaleString() : '—' },
            { icon: Building2,         label: 'Verified Employers',    value: stats.companies ? stats.companies.toLocaleString() : '—' },
            { icon: Globe2,            label: 'Direct & Board Sources', value: sources.length ? String(sources.length) : '—' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 bg-white px-7 py-6">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset"
                style={{ background: PINK_BG, color: PINK, borderColor: PINK_RING }}
              >
                <Icon size={20} />
              </span>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight tabular-nums text-slate-900">{value}</p>
                <p className="text-xs font-medium text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>

      {/* ── Categories ────────────────────────────────────────────────────── */}
      <section className="border-t border-[var(--border)] bg-[var(--surface-2)] px-4 py-16 sm:px-6">
        <Container>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>Explore</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                Roles built for the UAE tech ecosystem
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                From product engineers in DIFC to security analysts in Yas Island.
              </p>
            </div>
            <Link
              to="/jobs"
              className="hidden shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition sm:flex"
              style={{ color: PINK }}
              onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK_HOV)}
              onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK)}
            >
              Browse all <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map(({ icon: Icon, label, sub, to }) => (
              <Link
                key={label}
                to={to}
                className="group flex items-center gap-4 rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-ring)] hover:shadow-md"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors"
                  style={{ background: PINK_BG, borderColor: PINK_RING, color: PINK }}
                >
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
                </div>
                <ArrowRight
                  size={15}
                  className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                />
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mr-1">By location &amp; focus:</span>
            {LOCATION_HUBS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-[var(--accent-ring)] hover:text-pink-700"
              >
                {label}
              </Link>
            ))}
          </div>

          <div className="mt-6 text-center sm:hidden">
            <Link
              to="/jobs"
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: PINK }}
            >
              Browse all roles →
            </Link>
          </div>
        </Container>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────── */}
      <section className="border-t border-[var(--border)] px-4 py-16 sm:px-6">
        <Container>
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>How it works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">Two workspaces. One platform.</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">
              Built ground-up for candidates and recruiters in the UAE — not adapted from a generic job board.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">

            {/* Job seeker */}
            <div className="rounded-2xl border border-slate-200/90 bg-[var(--surface-2)] p-7 shadow-[var(--shadow-card)]">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>For job seekers</p>
              <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">Land your next UAE role</h3>
              <ol className="mt-6 grid gap-5">
                {HOW_IT_WORKS_SEEKER.map(({ icon: Icon, title, body }, idx) => (
                  <li key={title} className="flex gap-4">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-white shadow-2xs"
                      style={{ borderColor: PINK_RING, color: PINK }}
                    >
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        <span className="mr-2 font-mono text-xs" style={{ color: PINK }}>0{idx + 1}</span>
                        {title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link to="/register" className="mt-7 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-sans text-sm font-semibold text-white shadow-sm transition"
                style={{ background: PINK_FILL }}
                onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.background = PINK_FILL_HOV)}
                onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.background = PINK_FILL)}
              >
                Create job seeker account <ArrowRight size={15} />
              </Link>
            </div>

            {/* HR */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-7 text-white shadow-lg">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-300">For HR &amp; recruiters</p>
              <h3 className="mt-2 text-xl font-bold tracking-tight">Post a role in minutes</h3>
              <ol className="mt-6 grid gap-5">
                {HOW_IT_WORKS_HR.map(({ icon: Icon, title, body }, idx) => (
                  <li key={title} className="flex gap-4">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/15 text-blue-300"
                    >
                      <Icon size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-bold">
                        <span className="mr-2 font-mono text-xs text-blue-400">0{idx + 1}</span>
                        {title}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-400">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link to="/register?type=hr" className="mt-7 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-sans text-sm font-semibold text-white transition hover:border-slate-600 hover:bg-slate-800">
                Start hiring <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Featured jobs ─────────────────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="border-t border-[var(--border)] bg-[var(--surface-2)] px-4 py-16 sm:px-6">
          <Container>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>Latest</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">Open roles right now</h2>
                <p className="mt-1 text-sm text-gray-500">Refreshed continuously across UAE's leading technology employers.</p>
              </div>
              <Link
                to="/jobs"
                className="hidden shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition sm:flex"
                style={{ color: PINK }}
                onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK_HOV)}
                onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK)}
              >
                See all <ArrowRight size={13} />
              </Link>
            </div>

            {/* Jobs list */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
              <div className="divide-y divide-slate-100">
                {featured.map((job) => {
                  const skills = parseSkills(job.skills).slice(0, 3)
                  const posted = relativeTime(job.postedAt ?? job.createdAt)
                  return (
                    <Link
                      key={job.id}
                      to={`/jobs/${job.id}`}
                      className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50/90"
                    >
                      <CompanyLogo logoUrl={job.companyLogoUrl} companyName={job.companyName} size="sm" className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-600">{job.companyName}</span>
                          {posted && <span className="text-[11px] text-slate-400">· {posted}</span>}
                        </div>
                        <p className="mt-0.5 text-[15px] font-semibold text-slate-900 transition-colors group-hover:text-[var(--accent)]">
                          {job.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {skills.length ? skills.join(' · ') : (locationLabel(job.locationUae) || 'UAE')}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {job.locationUae && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                            <MapPin size={11} /> {locationLabel(job.locationUae)}
                          </span>
                        )}
                        {job.remoteUae && !/^remote/i.test(job.locationUae ?? '') && (
                          <span className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: PINK_BG, color: PINK }}>
                            Remote UAE
                          </span>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
              <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider transition"
                  style={{ color: PINK }}
                  onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK_HOV)}
                  onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = PINK)}
                >
                  View all open roles →
                </Link>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── Why uaeitjobs ─────────────────────────────────────────────────── */}
      <section className="border-t border-[var(--border)] px-4 py-16 sm:px-6">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>Why uaeitjobs</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                Built for serious tech hiring in the UAE.
              </h2>
              <p className="mt-3 text-sm leading-7 text-gray-500">
                Generic job boards bury IT roles under retail and admin. We don't.
                uaeitjobs is exclusively technology — and exclusively the UAE.
              </p>
              <ul className="mt-7 grid gap-3">
                {[
                  'A directory of UAE employers with direct careers-page links',
                  'LinkedIn job import — paste a URL, post in seconds',
                  'Roles from LinkedIn, NaukriGulf, Indeed and remote boards in one list',
                  'Separate dashboards built for candidates and HR teams',
                  'Plain-English, mobile-first — works on the worst Wi-Fi',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: PINK }} />
                    <span className="text-sm font-medium text-gray-700">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Real numbers only: counts come from the API, never typed in here. */}
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Open roles', value: stats.totalJobs ? stats.totalJobs.toLocaleString() : '—', sub: 'across all sources' },
                  { label: 'Employers hiring', value: stats.companies ? stats.companies.toLocaleString() : '—', sub: 'with active roles' },
                ].map(({ label, value, sub }) => (
                  <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-5">
                    <p className="text-xs font-medium text-gray-500">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-black">{value}</p>
                    <p className="mt-1 text-xs text-gray-500">{sub}</p>
                  </div>
                ))}
              </div>
              {sources.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] bg-white p-5">
                  <p className="mb-4 text-sm font-semibold text-black">Where the roles come from</p>
                  <div className="grid gap-3">
                    {[...sources].sort((a, b) => b.count - a.count).slice(0, 6).map(({ key, label, count }) => {
                      const top = Math.max(...sources.map(x => x.count))
                      return (
                        <div key={key}>
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-medium text-gray-700">{label}</span>
                            <span className="font-semibold tabular-nums text-gray-500">{count.toLocaleString()}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]">
                            <div className="h-full rounded-full" style={{ width: `${Math.max(4, (count / top) * 100)}%`, background: PINK_FILL }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section className="border-t border-[var(--border)] bg-[var(--surface-2)] px-4 py-16 sm:px-6">
        <Container>
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: PINK }}>FAQ</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">Questions, answered.</h2>
          </div>
          <div className="mx-auto grid max-w-3xl gap-2">
            {FAQ.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-lg border border-[var(--border)] bg-white p-5 transition open:border-[var(--accent-ring)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-black">
                  {q}
                  <ChevronDown
                    size={16}
                    className="shrink-0 text-gray-500 transition group-open:rotate-180"
                    style={{ color: 'inherit' }}
                  />
                </summary>
                <p className="mt-3 text-sm leading-6 text-gray-500">{a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────────── */}
      <section className="border-t border-[var(--border)] px-4 py-16 sm:px-6">
        <Container>
            <div className="relative overflow-hidden rounded-2xl bg-slate-950 px-8 py-14 text-white shadow-xl sm:px-12">
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              aria-hidden="true"
              style={{
                background: 'radial-gradient(640px 320px at 88% 20%, rgba(37, 99, 235, 0.35), transparent 62%), radial-gradient(500px 260px at 10% 90%, rgba(14, 165, 233, 0.18), transparent 60%)',
              }}
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Get started</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Your next role — or your next hire — is one click away.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                  Join uaeitjobs free. Create a profile in 60 seconds, save jobs you love,
                  and apply the moment something fits.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-sans text-sm font-bold text-black transition hover:bg-slate-100"
                >
                  Create free account <ArrowRight size={16} />
                </Link>
                <Link
                  to="/jobs"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 font-sans text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Browse jobs
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

    </div>
  )
}
