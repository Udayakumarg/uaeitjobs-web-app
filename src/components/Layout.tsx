import { Activity, Bookmark, Briefcase, Building2, ChevronDown, Compass, LayoutDashboard, LogIn, Menu, Search, UserCog, UserRound, Users, Users2, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { SEO_HUBS } from '../utils/seoHubs'
import { ThemeMenu } from './ThemeMenu'
import { Toasts } from './Toast'
import { Button, Container } from './ui'

const EMIRATE_LINKS = SEO_HUBS.slice(0, 8)
const STACK_LINKS = SEO_HUBS.slice(8, 18)
const COMBO_LINKS = SEO_HUBS.slice(18, 24)

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-tight transition-colors ${
    isActive
      ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-inset ring-[var(--accent-ring)]'
      : 'text-[var(--text-body)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
  }`

export function Layout() {
  const [open, setOpen] = useState(false)
  const [hubsOpen, setHubsOpen] = useState(false)
  const hubsRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  useEffect(() => {
    setHubsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!hubsOpen) return
    const onDown = (e: MouseEvent) => {
      if (hubsRef.current && !hubsRef.current.contains(e.target as Node)) setHubsOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setHubsOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [hubsOpen])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const links = (
    <>
      <NavLink to="/jobs" className={navClass}>
        <Search className="h-4 w-4" />
        Browse jobs
      </NavLink>
      <div ref={hubsRef} className="relative hidden md:block">
        <button
          type="button"
          onClick={() => setHubsOpen((v) => !v)}
          aria-expanded={hubsOpen}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-medium tracking-tight transition-colors ${
            hubsOpen
              ? 'bg-pink-50 text-pink-700 ring-1 ring-inset ring-pink-200/70'
              : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
          }`}
        >
          <Compass className="h-4 w-4" />
          Explore UAE
          <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${hubsOpen ? 'rotate-180' : ''}`} />
        </button>
        {hubsOpen && (
          <div className="absolute left-0 top-full mt-2.5 w-[560px] rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-elevated)] z-50">
            <div className="grid grid-cols-3 gap-5">
              <div>
                <p className="px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">By Emirate</p>
                <ul className="mt-2 space-y-0.5">
                  {EMIRATE_LINKS.map((h) => (
                    <li key={h.slug}>
                      <Link to={`/jobs/${h.slug}`} className="block rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-pink-50 hover:text-pink-700">
                        {h.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">By Stack</p>
                <ul className="mt-2 space-y-0.5">
                  {STACK_LINKS.map((h) => (
                    <li key={h.slug}>
                      <Link to={`/jobs/${h.slug}`} className="block rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-pink-50 hover:text-pink-700">
                        {h.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="px-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">Popular Hubs</p>
                <ul className="mt-2 space-y-0.5">
                  {COMBO_LINKS.map((h) => (
                    <li key={h.slug}>
                      <Link to={`/jobs/${h.slug}`} className="block rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-pink-50 hover:text-pink-700">
                        {h.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-slate-100 pt-2.5">
                  <Link to="/companies" className="block rounded-lg px-2 py-1.5 text-xs font-semibold text-pink-700 transition-colors hover:bg-pink-50">
                    All Hiring Companies →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <NavLink to="/companies" className={navClass}>
        <Building2 className="h-4 w-4" />
        Hiring Companies
      </NavLink>
      {user?.userType === 'job_seeker' ? (
        <>
          <NavLink to="/seeker" className={navClass} end>
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>
          <NavLink to="/seeker/profile" className={navClass}>
            <UserCog className="h-4 w-4" />
            Profile
          </NavLink>
          <NavLink to="/seeker/saved" className={navClass}>
            <Bookmark className="h-4 w-4" />
            Saved jobs
          </NavLink>
        </>
      ) : null}
      {user?.userType === 'hr' ? (
        <>
          <NavLink to="/hr" className={navClass}>
            <Users2 className="h-4 w-4" />
            HR workspace
          </NavLink>
          <NavLink to="/hr/profile" className={navClass}>
            <UserCog className="h-4 w-4" />
            Profile
          </NavLink>
        </>
      ) : null}
      {user?.userType === 'admin' ? (
        <>
          <NavLink to="/admin/ingest" className={navClass}>
            <Zap className="h-4 w-4" />
            Ingest
          </NavLink>
          <NavLink to="/admin/jobs" className={navClass}>
            <Briefcase className="h-4 w-4" />
            Jobs
          </NavLink>
          <NavLink to="/admin/users" className={navClass}>
            <Users className="h-4 w-4" />
            Users
          </NavLink>
          <NavLink to="/admin/activity" className={navClass}>
            <Activity className="h-4 w-4" />
            Activity
          </NavLink>
          <NavLink to="/admin/companies" className={navClass}>
            <Building2 className="h-4 w-4" />
            Companies
          </NavLink>
        </>
      ) : null}
    </>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Toasts />

      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg-subtle)]/92 backdrop-blur-lg">
        <Container className="flex h-[68px] items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-3 transition-opacity hover:opacity-90"
            onClick={() => setOpen(false)}
            aria-label="uaeitjobs home"
          >
            <img
              src="/logo-horizontal.png"
              alt="UAE IT Jobs"
              className="h-8 w-auto sm:h-9"
              loading="eager"
              decoding="async"
            />
            <span className="hidden xl:inline-flex items-center rounded-full border border-[var(--gold-ring)] bg-[var(--gold-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--gold)' }}>
              UAE Index
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">{links}</nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeMenu />
            {user ? (
              <>
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-body)] transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      className="h-5 w-5 rounded-full object-cover ring-1 ring-slate-300"
                    />
                  ) : (
                    <UserRound className="h-3.5 w-3.5" />
                  )}
                  {user.displayName || user.email}
                </Link>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="rounded-full" onClick={() => navigate('/login')}>
                  <LogIn className="h-3.5 w-3.5" /> Sign in
                </Button>
                <Button variant="accent" size="sm" className="rounded-full px-4" onClick={() => navigate('/register')}>
                  Get started
                </Button>
              </>
            )}
          </div>

          <button
            className="rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </Container>

        {open ? (
          <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <nav className="grid gap-4" onClick={() => setOpen(false)}>
              {links}
              <div className="border-t border-slate-100 pt-3">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Explore by Emirate &amp; Stack</p>
                <div className="mt-2 flex flex-wrap gap-1.5 px-2">
                  {[...EMIRATE_LINKS.slice(0, 4), ...STACK_LINKS.slice(0, 6)].map((h) => (
                    <Link
                      key={h.slug}
                      to={`/jobs/${h.slug}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-pink-200 hover:text-pink-700"
                    >
                      {h.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>
            <div className="mt-4 flex items-center gap-2">
              <ThemeMenu align="left" />
              {user ? (
                <Button className="w-full" variant="secondary" onClick={handleLogout}>
                  Logout
                </Button>
              ) : (
                <>
                  <Button className="w-full" variant="secondary" onClick={() => navigate('/login')}>
                    Sign in
                  </Button>
                  <Button className="w-full" onClick={() => navigate('/register')}>
                    Get started
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* ───── Footer ───────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface-2)]">
        <Container className="py-14">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
            <div className="sm:col-span-2 lg:col-span-4">
              <Link to="/" className="inline-flex items-center" aria-label="uaeitjobs home">
                <img
                  src="/logo-full.png"
                  alt="UAEITJOBS.com — Connecting IT Talent with Opportunities"
                  className="h-14 w-auto"
                  loading="lazy"
                  decoding="async"
                />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--text-body)]">
                The dedicated UAE technology careers index — direct career-page links and curated
                engineering roles across Dubai, Abu Dhabi, Sharjah, and remote-UAE.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-body)]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Live Index · Direct ATS &amp; Verified Boards
              </div>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                By Emirate
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                {EMIRATE_LINKS.map((h) => (
                  <li key={h.slug}>
                    <Link to={`/jobs/${h.slug}`} className="text-slate-700 hover:text-pink-700">
                      {h.label} IT jobs
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                By Tech Stack
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                {STACK_LINKS.slice(0, 7).map((h) => (
                  <li key={h.slug}>
                    <Link to={`/jobs/${h.slug}`} className="text-slate-700 hover:text-pink-700">
                      {h.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/companies" className="font-medium text-pink-700 hover:text-pink-800">
                    Hiring companies
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                For candidates
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                <li>
                  <Link to="/jobs" className="text-slate-700 hover:text-pink-700">
                    Browse all jobs
                  </Link>
                </li>
                <li>
                  <Link to="/jobs/devops-dubai" className="text-slate-700 hover:text-pink-700">
                    DevOps in Dubai
                  </Link>
                </li>
                <li>
                  <Link to="/jobs/backend-dubai" className="text-slate-700 hover:text-pink-700">
                    Backend in Dubai
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-slate-700 hover:text-pink-700">
                    Create profile
                  </Link>
                </li>
                <li>
                  <Link to="/seeker/applications" className="text-slate-700 hover:text-pink-700">
                    My applications
                  </Link>
                </li>
                <li>
                  <Link to="/seeker/saved" className="text-slate-700 hover:text-pink-700">
                    Saved jobs
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Employers &amp; Company
              </p>
              <ul className="mt-4 grid gap-2 text-sm">
                <li>
                  <Link
                    to={user?.userType === 'hr' ? '/hr/jobs/new' : '/register?type=hr'}
                    className="text-slate-700 hover:text-pink-700"
                  >
                    Post a job
                  </Link>
                </li>
                <li>
                  <Link to="/hr" className="text-slate-700 hover:text-pink-700">
                    HR workspace
                  </Link>
                </li>
                <li>
                  <Link
                    to={user?.userType === 'hr' ? '/hr/linkedin-import' : '/register?type=hr'}
                    className="text-slate-700 hover:text-pink-700"
                  >
                    LinkedIn import
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-slate-700 hover:text-pink-700">
                    Contact
                  </Link>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/company/uaeitjobs/"
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="text-slate-700 hover:text-pink-700"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href="mailto:hello@uaeitjobs.com?subject=Privacy%20%26%20Terms%20enquiry" className="text-slate-700 hover:text-pink-700">
                    Privacy &amp; Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
            <span>© {new Date().getFullYear()} uaeitjobs. All rights reserved.</span>
            <span className="uppercase tracking-[0.18em]">
              Dubai · Abu Dhabi · Sharjah · Remote UAE
            </span>
          </div>
        </Container>
      </footer>
    </div>
  )
}
