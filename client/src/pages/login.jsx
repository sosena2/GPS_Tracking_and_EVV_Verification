import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  MapPinned,
  Sparkles,
} from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useTheme from '../hooks/useTheme'
import ThemeToggle from '../components/ui/ThemeToggle'

const palettes = {
  light: {
    '--paper': '#f3f7f5',
    '--surface': '#ffffff',
    '--surface-alt': '#edf4f0',
    '--line': '#d3dfd9',
    '--text': '#0f2a24',
    '--muted': '#51675f',
    '--fern': '#167a57',
    '--on-fern': '#ffffff',
    '--fence': 'rgba(22, 122, 87, 0.12)',
    '--glow': 'rgba(22, 122, 87, 0.14)',
  },
  dark: {
    '--paper': '#0b1a17',
    '--surface': '#12261f',
    '--surface-alt': '#0e1f1a',
    '--line': '#24403a',
    '--text': '#e7f0ec',
    '--muted': '#9db5ac',
    '--fern': '#3dc08f',
    '--on-fern': '#06231a',
    '--fence': 'rgba(61, 192, 143, 0.14)',
    '--glow': 'rgba(61, 192, 143, 0.16)',
  },
}

const display = "font-['Bricolage_Grotesque','DM_Sans',sans-serif] font-extrabold"

export default function Login() {
  const { login } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [showEmail, setShowEmail] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/caregiver/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative min-h-[100dvh] overflow-hidden bg-[var(--paper)] font-['DM_Sans',sans-serif] text-[color:var(--text)] transition-colors"
      style={palettes[theme] ?? palettes.dark}
    >
      {/* Subtle ambient background accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{ background: 'var(--glow)' }}
        />
        <div
          className="absolute -bottom-40 right-0 h-[460px] w-[460px] rounded-full blur-3xl"
          style={{ background: 'var(--glow)' }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[1120px] flex-col px-4 sm:px-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 py-4 sm:py-5">
          <Link
            to="/"
            className={`${display} inline-flex items-center gap-2.5 text-[1.05rem] tracking-tight transition-opacity hover:opacity-85`}
          >
            <span className="grid size-[34px] place-items-center rounded-[10px] bg-[var(--fern)] text-[color:var(--on-fern)]">
              <MapPinned size={18} />
            </span>
            EVV Tracking
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              aria-label="Back to home"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[color:var(--line)] px-3 py-2 text-sm font-medium text-[color:var(--muted)] transition-colors hover:border-[color:var(--muted)] hover:text-[color:var(--text)] sm:px-3.5"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Back to home</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Centered sign-in card */}
        <main className="my-auto flex items-center justify-center py-6 sm:py-8">
          <section className="mx-auto w-full max-w-[440px]">
            <div className="rounded-3xl border border-[color:var(--line)] bg-[var(--surface)] p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.28)] sm:p-9">
              <div className="mb-6">
                <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-[var(--fence)] text-[color:var(--fern)]">
                  <MapPin size={22} />
                </div>
                <h2 className={`${display} text-2xl tracking-[-0.02em]`}>
                  Sign in to your account
                </h2>
                <p className="mt-1.5 text-sm text-[color:var(--muted)]">
                  Enter your email and password to open your workspace.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-[color:var(--muted)] uppercase"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[color:var(--muted)]"
                    />
                    <input
                      id="login-email"
                      type={showEmail ? 'email' : 'password'}
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-[color:var(--line)] bg-[var(--surface-alt)] pr-11 pl-10 text-sm text-[color:var(--text)] placeholder-[color:var(--muted)]/60 transition focus:border-[color:var(--fern)] focus:ring-2 focus:ring-[color:var(--fern)]/25 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEmail((prev) => !prev)}
                      aria-label={showEmail ? 'Hide email' : 'Show email'}
                      title={showEmail ? 'Hide email' : 'Show email'}
                      className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-[color:var(--muted)] transition-colors hover:bg-[var(--fence)] hover:text-[color:var(--fern)] focus-visible:ring-2 focus-visible:ring-[color:var(--fern)] focus-visible:outline-none"
                    >
                      {showEmail ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-[color:var(--muted)] uppercase"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[color:var(--muted)]"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••••••"
                      className="h-11 w-full rounded-xl border border-[color:var(--line)] bg-[var(--surface-alt)] pr-11 pl-10 text-sm text-[color:var(--text)] placeholder-[color:var(--muted)]/60 transition focus:border-[color:var(--fern)] focus:ring-2 focus:ring-[color:var(--fern)]/25 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-[color:var(--muted)] transition-colors hover:bg-[var(--fence)] hover:text-[color:var(--fern)] focus-visible:ring-2 focus-visible:ring-[color:var(--fern)] focus-visible:outline-none"
                    >
                      {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--fern)] px-5 text-sm font-semibold text-[color:var(--on-fern)] transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-[color:var(--fern)] focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Interactive demo CTA */}
              <div className="mt-6 border-t border-[color:var(--line)] pt-5">
                <button
                  type="button"
                  onClick={() => navigate('/demo')}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[color:var(--fern)]/40 bg-[var(--fence)] px-4 text-sm font-semibold text-[color:var(--fern)] transition hover:border-[color:var(--fern)]"
                >
                  <Sparkles size={16} />
                  Explore the interactive demo
                </button>
                <p className="mt-2 text-center text-xs text-[color:var(--muted)]">
                  One click. No account or setup required.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
