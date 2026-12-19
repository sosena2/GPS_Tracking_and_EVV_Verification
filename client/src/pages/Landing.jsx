import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, CircleX, MapPinned, Image as ImageIcon } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useTheme from '../hooks/useTheme'
import ThemeToggle from '../components/ui/ThemeToggle'

const MAP = { w: 400, h: 320 }
const CENTER = { x: 200, y: 160 }
const PX_PER_METER = 0.8
const RADIUS_M = 100
const MAX_ACCURACY_M = 500

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/* ------------------------------------------------------------------ */
/* PHOTOS: fill in `src` for each slot.                                */
/* Put files in client/public/images/landing/ and use paths like       */
/*   '/images/landing/hero.webp'                                       */
/* Empty slots show a dashed placeholder while running `npm run dev`   */
/* and are hidden completely in the production build.                  */
/* ------------------------------------------------------------------ */
const PHOTOS = {
  hero: {
    src: '',
    alt: "A caregiver checking in on a phone at a client's front door",
    caption: '',
    ratio: '21 / 9',
    hint: "Wide photo (about 2100x900). A caregiver at a client's door with a phone in hand.",
  },
  adminDashboard: {
    src: '',
    alt: 'Admin dashboard showing active visits on a map with open alerts',
    caption: 'Live dashboard: active visits on the map, open alerts and daily totals.',
    ratio: '16 / 10',
    hint: 'Screenshot of the admin dashboard with the map and a few active visits (demo data only).',
  },
  caregiverPhone: {
    src: '',
    alt: 'Caregiver check-in screen on a phone showing distance from the client address',
    caption: 'Caregiver view: one tap to check in, with the distance shown.',
    ratio: '3 / 4',
    hint: 'Phone screenshot or phone mockup of the check-in screen.',
  },
  alerts: {
    src: '',
    alt: 'Alerts page listing flagged visits with severity and resolve buttons',
    caption: 'Alerts: each flag comes with the evidence, and admins can resolve it.',
    ratio: '16 / 10',
    hint: 'Screenshot of the alerts page with a few open and resolved alerts.',
  },
  reports: {
    src: '',
    alt: 'Reports page with a visit report table and an export button',
    caption: 'Reports: visits, attendance and fraud, exportable for audits.',
    ratio: '16 / 10',
    hint: 'Screenshot of a generated report with the export button visible.',
  },
  auditLog: {
    src: '',
    alt: 'A single visit record showing check-in and check-out details',
    caption: 'Every visit keeps its times, coordinates and verification result.',
    ratio: '16 / 10',
    hint: 'Screenshot of a visit detail or audit record.',
  },
  admins: {
    src: '',
    alt: 'A care coordinator reviewing visits on a computer',
    caption: '',
    ratio: '3 / 2',
    hint: 'Photo of a coordinator at a desk with the dashboard open.',
  },
  caregivers: {
    src: '',
    alt: 'A caregiver using a phone during a home visit',
    caption: '',
    ratio: '3 / 2',
    hint: 'Photo of a caregiver using the phone during a visit.',
  },
}

const showPhoto = (photo) => Boolean(photo.src) || import.meta.env.DEV

const palettes = {
  light: {
    '--paper': '#f3f7f5',
    '--surface': '#ffffff',
    '--line': '#d3dfd9',
    '--text': '#0f2a24',
    '--muted': '#51675f',
    '--fern': '#167a57',
    '--on-fern': '#ffffff',
    '--flag': '#c4402a',
    '--map': '#e2ece6',
    '--street': '#f6faf8',
    '--fence': 'rgba(22, 122, 87, 0.13)',
    '--halo': 'rgba(15, 42, 36, 0.09)',
  },
  dark: {
    '--paper': '#0b1a17',
    '--surface': '#12261f',
    '--line': '#24403a',
    '--text': '#e7f0ec',
    '--muted': '#9db5ac',
    '--fern': '#3dc08f',
    '--on-fern': '#06231a',
    '--flag': '#ff7a5f',
    '--map': '#10241e',
    '--street': '#17302a',
    '--fence': 'rgba(61, 192, 143, 0.14)',
    '--halo': 'rgba(231, 240, 236, 0.1)',
  },
}

const display = "font-['Bricolage_Grotesque','DM_Sans',sans-serif] font-extrabold"

const btn =
  'inline-flex h-11 items-center justify-center rounded-lg border border-transparent px-5 text-[0.95rem] font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--fern)] motion-reduce:transition-none'
const btnPrimary =
  'bg-[var(--fern)] text-[color:var(--on-fern)] hover:brightness-95'
const btnGhost =
  'border-[color:var(--line)] text-[color:var(--text)] hover:border-[color:var(--muted)]'

const street =
  'fill-none stroke-[color:var(--street)] [stroke-width:12] [stroke-linecap:round]'

const checks = [
  {
    name: 'Location',
    confirms: "The caregiver is within 100 m of the client's address.",
    fails: 'Check-in is rejected and a high-severity alert is raised.',
  },
  {
    name: 'GPS signal',
    confirms: 'The reading is accurate enough to trust (500 m or better).',
    fails: 'Check-in is rejected and a critical alert is raised.',
  },
  {
    name: 'Device',
    confirms: 'Check-out comes from the same device as check-in.',
    fails: 'A medium alert is raised for review.',
  },
  {
    name: 'Duration',
    confirms: 'The visit lasted at least 70% of the scheduled time.',
    fails: 'A medium alert is raised for review.',
  },
  {
    name: 'Duplicates',
    confirms: 'The caregiver has not started another visit in the last 10 minutes.',
    fails: 'A high-severity alert is raised.',
  },
]

const adminPoints = [
  'Add clients with their service address and GPS location',
  'Schedule visits and assign them to caregivers',
  'See active visits as they happen',
  'Review alerts and mark them resolved',
  'Pull attendance, visit and fraud reports',
]

const caregiverPoints = [
  "See today's assigned visits",
  'Check in and out with one tap',
  'Add notes when a visit ends',
  'Work from the phone browser, no app to install',
]

/* A photo or screenshot with a placeholder while no image is set. */
function PhotoSlot({ photo, className = '' }) {
  const [failed, setFailed] = useState(false)
  const hasImage = Boolean(photo.src) && !failed

  if (!hasImage && !import.meta.env.DEV) return null

  return (
    <figure className={className}>
      {hasImage ? (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="w-full rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] object-cover"
          style={{ aspectRatio: photo.ratio }}
        />
      ) : (
        <div
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[color:var(--line)] bg-[var(--surface)] p-6 text-center text-[color:var(--muted)]"
          style={{ aspectRatio: photo.ratio }}
        >
          <ImageIcon size={28} aria-hidden="true" />
          <p className="text-[0.85rem] font-semibold">Photo slot</p>
          <p className="max-w-[36ch] text-[0.8rem]">{photo.hint}</p>
        </div>
      )}
      {hasImage && photo.caption && (
        <figcaption className="mt-2.5 text-[0.85rem] text-[color:var(--muted)]">
          {photo.caption}
        </figcaption>
      )}
    </figure>
  )
}

function CheckInDemo() {
  const svgRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [pin, setPin] = useState({ x: 232, y: 138 })
  const [accuracy, setAccuracy] = useState(12)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const distance = Math.round(
    Math.hypot(pin.x - CENTER.x, pin.y - CENTER.y) / PX_PER_METER
  )

  let verdict
  if (distance > RADIUS_M) {
    verdict = {
      tone: 'bad',
      title: 'Check-in rejected',
      detail: `You are ${distance} m from the client. The limit is ${RADIUS_M} m.`,
    }
  } else if (accuracy > MAX_ACCURACY_M) {
    verdict = {
      tone: 'bad',
      title: 'Check-in rejected',
      detail: 'GPS signal is too weak to trust. Move to an open area and try again.',
    }
  } else {
    verdict = {
      tone: 'good',
      title: 'Check-in approved',
      detail: `You are ${distance} m from the client, inside the ${RADIUS_M} m limit.`,
    }
  }
  const isGood = verdict.tone === 'good'

  const moveTo = (clientX, clientY) => {
    const rect = svgRef.current.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * MAP.w
    const y = ((clientY - rect.top) / rect.height) * MAP.h
    setPin({ x: clamp(x, 14, MAP.w - 14), y: clamp(y, 14, MAP.h - 14) })
  }

  const handlePointerDown = (e) => {
    svgRef.current.setPointerCapture(e.pointerId)
    setDragging(true)
    moveTo(e.clientX, e.clientY)
  }

  const handlePointerMove = (e) => {
    if (dragging) moveTo(e.clientX, e.clientY)
  }

  const stopDragging = () => setDragging(false)

  const handleKeyDown = (e) => {
    const step = e.shiftKey ? 24 : 6
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    setPin((p) => ({
      x: clamp(p.x + move[0], 14, MAP.w - 14),
      y: clamp(p.y + move[1], 14, MAP.h - 14),
    }))
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[color:var(--line)] bg-[var(--surface)]">
      <div className="px-5 pt-[18px] pb-3.5">
        <p className={`${display} text-[1.1rem]`}>Try a check-in</p>
        <p className="mt-1 text-[0.9rem] text-[color:var(--muted)]">
          Drag the pin out of the circle, or make the GPS signal worse, and watch the decision change.
        </p>
      </div>

      <svg
        ref={svgRef}
        className="block aspect-[400/320] h-auto w-full cursor-crosshair touch-none select-none"
        viewBox={`0 0 ${MAP.w} ${MAP.h}`}
        role="group"
        aria-label="Map showing the client's address and the caregiver's position"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <rect width={MAP.w} height={MAP.h} className="fill-[var(--map)]" />

        <path className={street} d="M-10 66 H410" />
        <path className={street} d="M-10 262 H410" />
        <path className={street} d="M84 -10 V330" />
        <path className={street} d="M326 -10 V330" />
        <path className={street} d="M410 200 C 330 190 300 250 240 330" />

        <circle
          cx={CENTER.x}
          cy={CENTER.y}
          r={RADIUS_M * PX_PER_METER}
          className={`origin-center fill-[var(--fence)] stroke-[color:var(--fern)] [stroke-dasharray:6_5] [stroke-width:2] [transform-box:fill-box] transition-all duration-700 ease-out motion-reduce:transition-none ${
            mounted ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          }`}
        />
        <text
          x={CENTER.x}
          y={CENTER.y - RADIUS_M * PX_PER_METER - 8}
          textAnchor="middle"
          className="fill-[var(--muted)] text-[11px] font-semibold"
        >
          {RADIUS_M} m limit
        </text>

        <g transform={`translate(${CENTER.x} ${CENTER.y})`}>
          <path className="fill-[var(--text)]" d="M-12 3 L0 -10 L12 3 V13 H-12 Z" />
        </g>
        <text
          x={CENTER.x}
          y={CENTER.y + 32}
          textAnchor="middle"
          className="fill-[var(--muted)] text-[11px] font-semibold"
        >
          Client's address
        </text>

        <line
          x1={CENTER.x}
          y1={CENTER.y}
          x2={pin.x}
          y2={pin.y}
          className="stroke-[color:var(--muted)] [stroke-dasharray:3_4] [stroke-width:1.5]"
        />
        <circle
          cx={pin.x}
          cy={pin.y}
          r={Math.min(accuracy * PX_PER_METER, 150)}
          className="fill-[var(--halo)]"
        />

        <g
          className="group cursor-grab outline-none active:cursor-grabbing"
          tabIndex={0}
          aria-label="Caregiver position. Use the arrow keys to move it."
          onKeyDown={handleKeyDown}
        >
          <circle
            cx={pin.x}
            cy={pin.y}
            r="17"
            className="fill-none stroke-[color:var(--text)] opacity-0 [stroke-width:2] group-focus-visible:opacity-100"
          />
          <circle
            cx={pin.x}
            cy={pin.y}
            r="9"
            className={`stroke-[color:var(--surface)] [stroke-width:3] transition-colors motion-reduce:transition-none ${
              isGood ? 'fill-[var(--fern)]' : 'fill-[var(--flag)]'
            }`}
          />
        </g>
      </svg>

      <div className="px-5 pt-[18px] pb-5">
        <div
          className={`flex items-start gap-3 ${
            isGood ? 'text-[color:var(--fern)]' : 'text-[color:var(--flag)]'
          }`}
          role="status"
          aria-live="polite"
        >
          {isGood ? (
            <CircleCheck size={24} className="mt-0.5 shrink-0" />
          ) : (
            <CircleX size={24} className="mt-0.5 shrink-0" />
          )}
          <div>
            <p className={`${display} text-[1.15rem]`}>{verdict.title}</p>
            <p className="mt-0.5 text-[0.92rem] font-normal text-[color:var(--muted)]">
              {verdict.detail}
            </p>
          </div>
        </div>

        <dl className="my-[18px] grid grid-cols-3 gap-3 border-y border-[color:var(--line)] py-3.5">
          <div>
            <dt className="text-[0.8rem] text-[color:var(--muted)]">Distance</dt>
            <dd className={`${display} mt-0.5 text-xl tabular-nums`}>{distance} m</dd>
          </div>
          <div>
            <dt className="text-[0.8rem] text-[color:var(--muted)]">Limit</dt>
            <dd className={`${display} mt-0.5 text-xl tabular-nums`}>{RADIUS_M} m</dd>
          </div>
          <div>
            <dt className="text-[0.8rem] text-[color:var(--muted)]">GPS error</dt>
            <dd className={`${display} mt-0.5 text-xl tabular-nums`}>±{accuracy} m</dd>
          </div>
        </dl>

        <label className="grid gap-1.5 text-[0.9rem] font-semibold" htmlFor="lp-accuracy">
          <span>GPS signal quality</span>
          <input
            id="lp-accuracy"
            type="range"
            min="5"
            max="800"
            step="5"
            value={accuracy}
            onChange={(e) => setAccuracy(Number(e.target.value))}
            className="w-full accent-[color:var(--fern)] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[color:var(--fern)]"
          />
          <span className="text-[0.8rem] font-normal text-[color:var(--muted)]">
            A reading with more than {MAX_ACCURACY_M} m of error is rejected.
          </span>
        </label>
      </div>
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { theme } = useTheme()

  const ctaPath = useMemo(() => {
    if (!user) return '/demo'
    return user.role === 'admin' ? '/admin/dashboard' : '/caregiver/dashboard'
  }, [user])

  const ctaLabel = user ? 'Open my dashboard' : 'Explore interactive demo'

  const showcaseVisible = [
    PHOTOS.adminDashboard,
    PHOTOS.caregiverPhone,
    PHOTOS.alerts,
    PHOTOS.reports,
  ].some(showPhoto)

  return (
    <div
      id="top"
      className="min-h-screen bg-[var(--paper)] font-['DM_Sans',sans-serif] leading-relaxed text-[color:var(--text)]"
      style={palettes[theme] ?? palettes.dark}
    >
      <div className="mx-auto w-full max-w-[1120px] px-6">
        <header className="flex items-center justify-between py-5">
          <div className={`${display} flex items-center gap-2.5 text-[1.05rem] tracking-tight`}>
            <span className="grid size-[34px] place-items-center rounded-[10px] bg-[var(--fern)] text-[color:var(--on-fern)]">
              <MapPinned size={18} />
            </span>
            EVV Tracking
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {!user && (
              <button
                type="button"
                className={`${btn} ${btnGhost}`}
                onClick={() => navigate('/login')}
              >
                Sign in
              </button>
            )}
          </div>
        </header>

        <main>
          <section className="grid items-center gap-10 pt-8 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-16 lg:pt-14 lg:pb-24">
            <div>
              <h1
                className={`${display} max-w-[13ch] text-[length:clamp(2.4rem,5.2vw,4.2rem)] leading-[1.02] tracking-[-0.025em]`}
              >
                Know every home visit really happened.
              </h1>
              <p className="mt-5 max-w-[46ch] text-lg text-[color:var(--muted)]">
                Caregivers check in from the client's address. The system measures how far away they
                are, checks the time and the device, and flags visits that don't add up.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={`${btn} ${btnPrimary}`}
                  onClick={() => navigate(ctaPath)}
                >
                  {ctaLabel}
                </button>
                <a className={`${btn} ${btnGhost}`} href="#checks">
                  See what gets checked
                </a>
              </div>
              <p className="mt-5 max-w-[46ch] text-[0.9rem] text-[color:var(--muted)]">
                Check-in and check-out times come from the server clock, not the caregiver's phone.
              </p>
            </div>

            <CheckInDemo />
          </section>

          {/* Photo: wide banner under the hero */}
          {showPhoto(PHOTOS.hero) && (
            <section className="pb-14 lg:pb-[72px]">
              <PhotoSlot photo={PHOTOS.hero} />
            </section>
          )}

          {/* Screenshots: what the product looks like in use */}
          {showcaseVisible && (
            <section className="border-t border-[color:var(--line)] py-14 lg:py-[72px]" id="screens">
              <h2
                className={`${display} max-w-[20ch] text-[length:clamp(1.7rem,3.2vw,2.4rem)] leading-[1.1] tracking-[-0.02em]`}
              >
                See it in use
              </h2>
              <p className="mt-3.5 max-w-[56ch] text-[color:var(--muted)]">
                The admin dashboard, the caregiver's phone screen, and the alerts and reports behind
                every visit.
              </p>

              <div className="mt-10 grid items-start gap-6 md:grid-cols-3">
                <PhotoSlot photo={PHOTOS.adminDashboard} className="md:col-span-2" />
                <PhotoSlot photo={PHOTOS.caregiverPhone} />
              </div>
              <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
                <PhotoSlot photo={PHOTOS.alerts} />
                <PhotoSlot photo={PHOTOS.reports} />
              </div>
            </section>
          )}

          <section className="border-t border-[color:var(--line)] py-14 lg:py-[72px]" id="checks">
            <h2
              className={`${display} max-w-[20ch] text-[length:clamp(1.7rem,3.2vw,2.4rem)] leading-[1.1] tracking-[-0.02em]`}
            >
              Five checks on every visit
            </h2>
            <p className="mt-3.5 max-w-[56ch] text-[color:var(--muted)]">
              The same rules run for every caregiver. When one fails, an admin gets an alert with the
              evidence.
            </p>

            <div className="mt-10">
              <div
                className="hidden pb-2.5 text-[0.85rem] text-[color:var(--muted)] md:grid md:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)] md:gap-6"
                aria-hidden="true"
              >
                <span>Check</span>
                <span>What it confirms</span>
                <span>If it fails</span>
              </div>
              <ul className="border-t border-[color:var(--line)]">
                {checks.map((check) => (
                  <li
                    key={check.name}
                    className="grid gap-1 border-b border-[color:var(--line)] py-5 md:grid-cols-[160px_minmax(0,1fr)_minmax(0,1fr)] md:gap-6"
                  >
                    <h3 className={`${display} text-[1.1rem]`}>{check.name}</h3>
                    <p>{check.confirms}</p>
                    <p className="text-[color:var(--muted)]">{check.fails}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="border-t border-[color:var(--line)] py-14 lg:py-[72px]">
            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-16">
              <div>
                <h2
                  className={`${display} max-w-[20ch] text-[length:clamp(1.7rem,3.2vw,2.4rem)] leading-[1.1] tracking-[-0.02em]`}
                >
                  Every visit leaves a record
                </h2>
                <p className="mt-3.5 max-w-[56ch] text-[color:var(--muted)]">
                  Each check-in and check-out is saved with the time, coordinates, distance from the
                  address and GPS accuracy. Admins can see exactly where and when a visit happened
                  without calling anyone.
                </p>
              </div>

              <div className="grid gap-6">
                <div className="rounded-2xl border border-[color:var(--line)] bg-[var(--surface)] p-6">
                  <p className={`${display} text-[1.05rem]`}>Sample visit record</p>
                  <ol className="mt-5 border-l-2 border-[color:var(--line)] pl-[22px]">
                    <li className="relative pb-[22px] before:absolute before:top-1.5 before:-left-[29px] before:size-3 before:rounded-full before:border-2 before:border-[color:var(--fern)] before:bg-[var(--surface)] before:content-['']">
                      <time className="font-bold tabular-nums" dateTime="09:00">
                        09:00 to 10:00
                      </time>
                      <p className="mt-0.5 text-[0.95rem] text-[color:var(--muted)]">Visit scheduled</p>
                    </li>
                    <li className="relative pb-[22px] before:absolute before:top-1.5 before:-left-[29px] before:size-3 before:rounded-full before:border-2 before:border-[color:var(--fern)] before:bg-[var(--surface)] before:content-['']">
                      <time className="font-bold tabular-nums" dateTime="08:57">
                        08:57
                      </time>
                      <p className="mt-0.5 text-[0.95rem] text-[color:var(--muted)]">
                        Checked in, 38 m from the address, GPS error ±12 m
                      </p>
                    </li>
                    <li className="relative pb-[22px] before:absolute before:top-1.5 before:-left-[29px] before:size-3 before:rounded-full before:border-2 before:border-[color:var(--fern)] before:bg-[var(--surface)] before:content-['']">
                      <time className="font-bold tabular-nums" dateTime="10:02">
                        10:02
                      </time>
                      <p className="mt-0.5 text-[0.95rem] text-[color:var(--muted)]">
                        Checked out after 65 minutes, same device
                      </p>
                    </li>
                    <li className="relative before:absolute before:top-1.5 before:-left-[29px] before:size-3 before:rounded-full before:border-2 before:border-[color:var(--fern)] before:bg-[var(--surface)] before:content-['']">
                      <span className="inline-block rounded-full bg-[var(--fence)] px-3 py-0.5 text-[0.9rem] font-bold text-[color:var(--fern)]">
                        Approved
                      </span>
                      <p className="mt-0.5 text-[0.95rem] text-[color:var(--muted)]">No alerts raised</p>
                    </li>
                  </ol>
                </div>

                <PhotoSlot photo={PHOTOS.auditLog} />
              </div>
            </div>
          </section>

          <section className="border-t border-[color:var(--line)] py-14 lg:py-[72px]">
            <h2
              className={`${display} max-w-[20ch] text-[length:clamp(1.7rem,3.2vw,2.4rem)] leading-[1.1] tracking-[-0.02em]`}
            >
              Built for the two people who use it
            </h2>
            <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
              <div>
                <PhotoSlot photo={PHOTOS.admins} className="mb-6" />
                <h3 className={`${display} mb-3.5 text-[1.3rem]`}>Admins</h3>
                <ul>
                  {adminPoints.map((point) => (
                    <li key={point} className="border-t border-[color:var(--line)] py-3.5">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <PhotoSlot photo={PHOTOS.caregivers} className="mb-6" />
                <h3 className={`${display} mb-3.5 text-[1.3rem]`}>Caregivers</h3>
                <ul>
                  {caregiverPoints.map((point) => (
                    <li key={point} className="border-t border-[color:var(--line)] py-3.5">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-8 border-t border-[color:var(--line)]" role="contentinfo">
          <div className="grid gap-10 py-10 md:grid-cols-[minmax(0,1.5fr)_minmax(140px,0.8fr)_minmax(180px,1fr)] md:py-12">
            <div>
              <div className={`${display} flex items-center gap-2.5 text-[1.05rem] tracking-tight`}>
                <span className="grid size-[34px] place-items-center rounded-[10px] bg-[var(--fern)] text-[color:var(--on-fern)]">
                  <MapPinned size={18} />
                </span>
                EVV Tracking
              </div>
              <p className="mt-4 max-w-[42ch] text-[0.9rem] text-[color:var(--muted)]">
                Location-aware visit verification for home-care teams. Know when visits happen,
                where check-ins occur, and which events need a closer look.
              </p>
            </div>

            <nav aria-label="Footer navigation">
              <h2 className={`${display} text-[0.95rem]`}>Explore</h2>
              <ul className="mt-3 space-y-2 text-[0.9rem] text-[color:var(--muted)]">
                <li><a className="transition-colors hover:text-[color:var(--fern)]" href="#checks">Verification checks</a></li>
                {showcaseVisible && <li><a className="transition-colors hover:text-[color:var(--fern)]" href="#screens">Product screens</a></li>}
                <li><a className="transition-colors hover:text-[color:var(--fern)]" href="#top">Back to top</a></li>
              </ul>
            </nav>

            <div>
              <h2 className={`${display} text-[0.95rem]`}>Want to take a look?</h2>
              <p className="mt-2 text-[0.9rem] text-[color:var(--muted)]">
                Open the workspace to explore the admin or caregiver experience.
              </p>
              <button
                type="button"
                className={`${btn} ${btnPrimary} mt-4 w-full sm:w-auto`}
                onClick={() => navigate(ctaPath)}
              >
                {ctaLabel}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-[color:var(--line)] py-5 text-[0.8rem] text-[color:var(--muted)] sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} EVV Tracking System</span>
            <span>Built with React, Express and PostgreSQL · Demo uses fictional sample data</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
