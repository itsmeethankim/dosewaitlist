import { useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { getWaitlistErrorMessage, hasSupabaseEnv, insertWaitlistSignup, isDevelopment } from './lib/supabase'

/* ── Starfield ─────────────────────────────────────────── */
function Starfield() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf
    let w, h

    function resize() {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }

    resize()

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.2,
      baseAlpha: Math.random() * 0.5 + 0.12,
      twinkleSpeed: Math.random() * 0.8 + 0.3,
      phase: Math.random() * Math.PI * 2,
      driftY: -(Math.random() * 0.12 + 0.03),
      driftX: (Math.random() - 0.5) * 0.04,
    }))

    const shootingStars = []
    let lastShootTime = 0

    function spawnShootingStar(t) {
      shootingStars.push({
        x: Math.random() * w * 0.8 + w * 0.1,
        y: Math.random() * h * 0.4,
        vx: (Math.random() * 3 + 2) * (Math.random() > 0.5 ? 1 : -1),
        vy: Math.random() * 2 + 1.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        length: Math.random() * 40 + 30,
        born: t,
      })
      lastShootTime = t
    }

    const nebulae = Array.from({ length: 3 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.7,
      rx: Math.random() * 200 + 150,
      ry: Math.random() * 120 + 80,
      driftX: (Math.random() - 0.5) * 0.15,
      driftY: (Math.random() - 0.5) * 0.08,
      hue: Math.random() > 0.5 ? '160, 210, 190' : '130, 180, 200',
      alpha: Math.random() * 0.015 + 0.008,
      phase: Math.random() * Math.PI * 2,
    }))

    function draw(t) {
      ctx.clearRect(0, 0, w, h)

      for (const n of nebulae) {
        const pulse = Math.sin(t * 0.0003 + n.phase) * 0.004 + n.alpha
        n.x += n.driftX
        n.y += n.driftY
        if (n.x > w + n.rx) n.x = -n.rx
        if (n.x < -n.rx) n.x = w + n.rx
        if (n.y > h + n.ry) n.y = -n.ry
        if (n.y < -n.ry) n.y = h + n.ry

        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.rx)
        grad.addColorStop(0, `rgba(${n.hue}, ${pulse})`)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(n.x, n.y, n.rx, n.ry, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const s of stars) {
        s.y += s.driftY
        s.x += s.driftX
        if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w }
        if (s.x < -4) s.x = w + 4
        if (s.x > w + 4) s.x = -4

        const twinkle = Math.sin(t * 0.001 * s.twinkleSpeed + s.phase) * 0.35 + 0.65
        const alpha = s.baseAlpha * twinkle
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(220, 235, 230, ${alpha})`
        ctx.fill()

        if (s.r > 1 && alpha > 0.3) {
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(200, 230, 220, ${alpha * 0.08})`
          ctx.fill()
        }
      }

      if (t - lastShootTime > 3000 + Math.random() * 3000) {
        spawnShootingStar(t)
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i]
        ss.x += ss.vx
        ss.y += ss.vy
        ss.life -= ss.decay

        if (ss.life <= 0) {
          shootingStars.splice(i, 1)
          continue
        }

        const tailX = ss.x - ss.vx * ss.length * 0.3
        const tailY = ss.y - ss.vy * ss.length * 0.3
        const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y)
        grad.addColorStop(0, `rgba(255, 255, 255, 0)`)
        grad.addColorStop(1, `rgba(255, 255, 255, ${ss.life * 0.6})`)

        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(ss.x, ss.y)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.2
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(ss.x, ss.y, 1.2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${ss.life * 0.8})`
        ctx.fill()
      }

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="starfield" />
}

/* ── Phone Mockup (3D) ─────────────────────────────────── */
function PhoneMockup({ src, alt, className = '' }) {
  return (
    <div className={`phone-device ${className}`}>
      {/* Side edge for 3D depth */}
      <div className="phone-edge phone-edge--right" />
      <div className="phone-edge phone-edge--bottom" />
      <div className="phone-body">
        <div className="phone-notch" />
        {/* Speaker grille */}
        <div className="phone-speaker" />
        <div className="phone-screen">
          <img src={src} alt={alt} loading="lazy" />
        </div>
        {/* Power button */}
        <div className="phone-btn phone-btn--power" />
        {/* Volume buttons */}
        <div className="phone-btn phone-btn--vol-up" />
        <div className="phone-btn phone-btn--vol-down" />
      </div>
    </div>
  )
}

/* ── Scrolling Marquee ─────────────────────────────────── */
const marqueeItems = [
  'BPC-157', 'Semaglutide', 'Tirzepatide', 'CJC-1295',
  'Ipamorelin', 'TB-500', 'GHK-Cu', 'AOD-9604',
  'Sermorelin', 'PT-141', 'Selank', 'Epithalon',
  'NAD+', 'KPV', 'Dihexa', 'DSIP',
]

const heroSignals = [
  'Private early access',
  'Personalized protocols',
  'Dose math handled',
]

const previewCallouts = [
  {
    title: 'Protocol builder',
    desc: 'Turn goals, compounds, and timing into one structured plan.',
    className: 'preview-callout preview-callout--left',
  },
  {
    title: 'Cycle clarity',
    desc: 'See today, the current cycle, and what changes next at a glance.',
    className: 'preview-callout preview-callout--top',
  },
  {
    title: 'Less manual math',
    desc: 'Keep dose and reconstitution details in one place instead of scattered notes.',
    className: 'preview-callout preview-callout--right',
  },
]

const proofItems = [
  {
    title: 'Protocol builder',
    desc: 'Build a plan around your goals instead of stitching together advice from chats and spreadsheets.',
  },
  {
    title: 'Dose calculator',
    desc: 'Review exact dose sizes and reconstitution math before you start a cycle.',
  },
  {
    title: 'Cycle tracking',
    desc: 'Keep your active protocol, recent doses, and progress in one calmer daily view.',
  },
]

function Marquee() {
  return (
    <div className="marquee-wrap">
      <div className="marquee-fade marquee-fade--left" />
      <div className="marquee-track">
        {[0, 1].map((set) => (
          <div className="marquee-set" key={set} aria-hidden={set === 1}>
            {marqueeItems.map((item) => (
              <span className="marquee-item" key={`${set}-${item}`}>
                <span className="marquee-dot" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="marquee-fade marquee-fade--right" />
    </div>
  )
}

/* ── Waitlist Form ─────────────────────────────────────── */
function WaitlistForm({ id = 'email-hero' }) {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const disabled = !hasSupabaseEnv || status === 'submitting'
  const buttonLabel = !hasSupabaseEnv
    ? isDevelopment
      ? 'Configure Supabase'
      : 'Unavailable'
    : status === 'submitting'
      ? 'Joining...'
      : 'Get Notified'

  async function handleSubmit(event) {
    event.preventDefault()

    if (website.trim()) {
      setStatus('success')
      setMessage("You're in. We'll send launch updates to your inbox.")
      setEmail('')
      setWebsite('')
      return
    }

    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail) {
      setStatus('error')
      setMessage('Enter an email to join the waitlist.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }

    if (!hasSupabaseEnv) {
      setStatus('error')
      setMessage(isDevelopment ? 'Supabase is not configured yet.' : 'The waitlist is temporarily unavailable.')
      return
    }

    try {
      setStatus('submitting')
      setMessage('')

      const { error } = await insertWaitlistSignup(trimmedEmail)

      if (error) {
        const mapped = getWaitlistErrorMessage(error)

        if (mapped === 'already_joined') {
          setStatus('success')
          setMessage("You're already on the list. We'll keep you posted.")
          return
        }

        if (mapped === 'waitlist_unavailable') {
          setStatus('error')
          setMessage(isDevelopment ? 'Supabase is not configured yet.' : 'The waitlist is temporarily unavailable.')
          return
        }

        throw error
      }

      setStatus('success')
      setMessage("You're in. We'll send launch updates to your inbox.")
      setEmail('')
      setWebsite('')
    } catch {
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <>
      <form className="waitlist-form" onSubmit={handleSubmit}>
        <div className="field-shell">
          <label className="sr-only" htmlFor={id}>
            Email address
          </label>
          <input
            id={id}
            className="email-input"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="Your Email Address"
            required
            aria-describedby={`${id}-note`}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            className="honeypot-input"
            type="text"
            name="company"
            tabIndex="-1"
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
          <button
            className="cta-button"
            type="submit"
            disabled={disabled}
            aria-busy={status === 'submitting'}
          >
            {buttonLabel}
          </button>
        </div>
      </form>
      <p id={`${id}-note`} className={`form-note ${status}`} aria-live="polite">
        {message || (hasSupabaseEnv
          ? 'Join the waitlist for launch updates and first access.'
          : isDevelopment
            ? 'Add your Supabase URL and anon key to enable signups.'
            : 'The signup flow is temporarily offline.'
        )}
      </p>
    </>
  )
}

/* ── Section wrapper ───────────────────────────────────── */
function Section({ children, className = '', id }) {
  return (
    <section className={`section ${className}`} id={id}>
      {children}
    </section>
  )
}

/* ── Feature Card ──────────────────────────────────────── */
const features = [
  {
    eyebrow: 'Why it feels different',
    title: 'Built around real protocol decisions',
    desc: 'DoseAI is designed for the questions people usually solve with screenshots, notes, spreadsheets, and mental math.',
    points: [
      'Goal-based protocol setup',
      'Clear cycle planning and timing',
      'One place for dose context and tracking',
    ],
    className: 'feature-card feature-card--hero',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Review exact dosing and timing',
    desc: 'Get dose sizes, cycle length, and reconstitution details in a format that feels controlled instead of improvised.',
    className: 'feature-card',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    title: 'Track each cycle with less guesswork',
    desc: 'Keep your active plan, recent doses, and progress in one daily workflow as your protocol evolves.',
    className: 'feature-card',
  },
]

/* ── How It Works Steps ────────────────────────────────── */
const steps = [
  {
    num: '01',
    title: 'Set your goals and protocol context',
    desc: 'Share your goals, experience, and preferred compounds so DoseAI can assemble a protocol that feels considered instead of generic.',
    img: '/images/mockups/landing.png',
  },
  {
    num: '02',
    title: 'Review exact dosing and timing',
    desc: 'See dose sizes, cycle length, and reconstitution math laid out clearly before you begin.',
    img: '/images/mockups/plan-reveal.png',
  },
  {
    num: '03',
    title: 'Track each cycle in one place',
    desc: 'Log doses, follow your progress, and keep the important details easy to revisit as your protocol evolves.',
    img: '/images/mockups/dashboard.png',
  },
]

/* ── App ───────────────────────────────────────────────── */
export default function App() {
  const shouldReduceMotion = useReducedMotion()

  const fade = {
    initial: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
  }

  const heroFade = {
    initial: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
  }

  return (
    <div className="page">
      <Starfield />
      <div className="ambient-glow" />

      {/* Planet horizon */}
      <div className="horizon-wrap">
        <div className="horizon-planet" />
        <div className="horizon-glow" />
        <div className="horizon-rim" />
      </div>

      {/* ─── Hero ─── */}
      <Section className="section-hero" id="hero">
        <div className="hero-content">
          <motion.div
            {...heroFade}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="badge">
              <span className="badge-icon">
                <img src="/brand-mark.svg" alt="" />
              </span>
              <span className="badge-sep" />
              <span className="badge-brand">DoseAI</span> Waitlist
            </div>
          </motion.div>

          <motion.h1
            className="headline"
            {...heroFade}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            Your peptides, <em>dialed in.</em>
          </motion.h1>

          <motion.p
            className="subtext"
            {...heroFade}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            DoseAI builds your protocol, lays out the dosing math, and keeps each cycle organized in one calmer workflow.
          </motion.p>

          <motion.div
            {...heroFade}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <WaitlistForm id="email-hero" />
            <p className="hero-note">Join the private waitlist for first access. No spam, just launch updates and product milestones.</p>
            <div className="hero-signals" aria-label="DoseAI highlights">
              {heroSignals.map((item) => (
                <span className="hero-signal" key={item}>
                  <span className="hero-signal-dot" />
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="scroll-indicator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
        >
          <svg width="20" height="28" viewBox="0 0 20 28" fill="none">
            <rect x="1" y="1" width="18" height="26" rx="9" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <motion.circle
              cx="10"
              cy="8"
              r="2.5"
              fill="rgba(255,255,255,0.4)"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>
        </motion.div>
      </Section>

      {/* ─── Marquee ─── */}
      <motion.div
        {...fade}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: '100%', zIndex: 1, position: 'relative' }}
      >
        <Marquee />
      </motion.div>

      {/* ─── App Preview ─── */}
      <Section className="section-preview">
        <motion.p
          className="section-label"
          {...fade}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          Inside DoseAI
        </motion.p>
        <motion.h2
          className="section-heading"
          {...fade}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          Product proof, not just a promise
        </motion.h2>
        <motion.p
          className="preview-copy"
          {...fade}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          The product should feel like the premium object on the page. This view shows how DoseAI turns a protocol into a clean daily dashboard.
        </motion.p>
        <motion.div
          className="preview-stage"
          {...fade}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          {previewCallouts.map((item) => (
            <div className={item.className} key={item.title}>
              <span className="preview-callout-label">{item.title}</span>
              <p>{item.desc}</p>
            </div>
          ))}
          <PhoneMockup
            src="/images/mockups/dashboard.png"
            alt="DoseAI dashboard showing dose tracking and cycle progress"
            className="preview-phone"
          />
          <div className="preview-glow" />
        </motion.div>
        <motion.div
          className="proof-strip"
          {...fade}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          {proofItems.map((item) => (
            <article className="proof-card" key={item.title}>
              <span className="proof-card-kicker">{item.title}</span>
              <p>{item.desc}</p>
            </article>
          ))}
        </motion.div>
      </Section>

      {/* ─── Features ─── */}
      <Section className="section-features" id="features">
        <motion.p
          className="section-label"
          {...fade}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          Why join
        </motion.p>
        <motion.h2
          className="section-heading"
          {...fade}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          A more controlled protocol workflow
        </motion.h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <motion.div
              className={f.className}
              key={f.title}
              {...fade}
              transition={{ duration: 0.6, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              {f.icon ? <div className="feature-icon">{f.icon}</div> : null}
              {f.eyebrow ? <p className="feature-eyebrow">{f.eyebrow}</p> : null}
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
              {f.points ? (
                <ul className="feature-points">
                  {f.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ─── How It Works ─── */}
      <Section className="section-steps" id="how-it-works">
        <motion.p
          className="section-label"
          {...fade}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          How it works
        </motion.p>
        <motion.h2
          className="section-heading"
          {...fade}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          From goals to a cleaner cycle in 3 steps
        </motion.h2>

        <div className="steps-list">
          {steps.map((step, i) => (
            <motion.div
              className={`step-row ${i % 2 === 1 ? 'step-row--reverse' : ''}`}
              key={step.num}
              {...fade}
              transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="step-text">
                <span className="step-num">{step.num}</span>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </div>
              <div className="step-mockup">
                <PhoneMockup src={step.img} alt={step.title} />
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ─── Bottom CTA ─── */}
      <Section className="section-cta" id="join">
        <motion.div
          className="cta-panel"
          {...fade}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="section-label">Private Waitlist</p>
          <h2 className="section-heading">
            Get first access when DoseAI opens
          </h2>
          <p className="subtext">
            Join for launch updates, early invites, and product milestones. Your inbox only gets what is relevant to the waitlist.
          </p>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <WaitlistForm id="email-bottom" />
          </div>
        </motion.div>
      </Section>

      <Section className="section-trust">
        <motion.p
          className="section-label"
          {...fade}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          Trust
        </motion.p>
        <motion.h2
          className="section-heading"
          {...fade}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          Responsible by design
        </motion.h2>
        <motion.div
          className="trust-grid"
          {...fade}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <article className="trust-card trust-card--disclaimer">
            <span className="trust-card-label">Medical responsibility</span>
            <p>
              DoseAI is for educational and informational purposes only and is not a substitute for advice from a licensed healthcare provider.
            </p>
          </article>
          <article className="trust-card">
            <span className="trust-card-label">Privacy</span>
            <p>
              Join the waitlist with your email and receive launch-related updates only. No extra lists, no noisy drip sequence.
            </p>
          </article>
        </motion.div>
      </Section>

      {/* Footer */}
      <footer className="site-footer">
        <span>&copy; 2026 DoseAI</span>
        <span className="footer-sep">&middot;</span>
        <a href="/privacy.html">Privacy</a>
        <span className="footer-sep">&middot;</span>
        <a href="/terms.html">Terms</a>
        <span className="footer-sep">&middot;</span>
        <a href="mailto:support@doseai.app">Contact</a>
      </footer>
    </div>
  )
}
