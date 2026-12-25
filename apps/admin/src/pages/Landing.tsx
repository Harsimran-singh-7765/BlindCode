import { useNavigate } from 'react-router-dom'
import './Landing.css'

const features = [
  {
    id: 'blur',
    span: 'bento-span-2',
    label: '01 / EDITOR ENGINE',
    title: 'Progressive Blind Coding',
    desc: 'Frosted Monaco editor hides code behind dynamic line blur. Participants rely on mental models and pay point penalties for temporary 10-second full reveals or partial snippet peeks.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
        <path d="M4 4l16 16" />
      </svg>
    ),
  },
  {
    id: 'sockets',
    span: '',
    label: '02 / REAL-TIME',
    title: 'Socket.IO Sync',
    desc: 'Live participant heartbeats, instant leaderboard updates, and room-isolated Force End broadcast in under 50ms.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
      </svg>
    ),
  },
  {
    id: 'sandbox',
    span: '',
    label: '03 / EXECUTION',
    title: 'Sandboxed Compiler',
    desc: 'Isolated Docker Piston engine on AWS EC2 compiles and runs C and C++ with strict CPU, memory, and network caps.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M8 9l-4 3 4 3" />
        <path d="M16 9l4 3-4 3" />
        <path d="M14 5l-4 14" />
      </svg>
    ),
  },
  {
    id: 'kiosk',
    span: '',
    label: '04 / SECURITY',
    title: 'Kiosk Anti-Cheat',
    desc: 'Tauri desktop lock enforces fullscreen, blocks copy/paste/DevTools/close requests, and flags window blur events.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <rect x="4" y="11" width="16" height="10" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    ),
  },
  {
    id: 'scoring',
    span: '',
    label: '05 / INTEGRITY',
    title: 'Atomic Score Engine',
    desc: 'Recalculates scores from scratch on every submission — deducting reveals and wrong attempts with zero drift.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <path d="M4 19h16" />
        <path d="M6 15v-4" />
        <path d="M12 15V7" />
        <path d="M18 15v-6" />
      </svg>
    ),
  },
  {
    id: 'admin',
    span: 'bento-span-3',
    label: '06 / OPERATIONS',
    title: 'Complete Contest Lifecycle — Built for Labs',
    desc: 'Upload teams in bulk via CSV, manage your private problem bank with hidden test cases, pause and resume contests with reload-proof timers, and export ranked results in one click.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter">
        <rect x="3" y="4" width="18" height="16" />
        <path d="M3 9h18" />
        <path d="M9 9v11" />
      </svg>
    ),
  },
]

const DOWNLOAD_URL =
  import.meta.env.VITE_DESKTOP_DOWNLOAD_URL ||
  'https://github.com/Harsimran-singh-7765/BlindCode/releases/latest'

export default function Landing() {
  const navigate = useNavigate()
  const hasToken = Boolean(localStorage.getItem('bc_admin_token'))

  return (
    <div className="lp-root">
      {/* Minimal Sticky Top Navbar */}
      <header className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="lp-mark">BC</span>
            <span className="lp-brand-name">BlindCode</span>
          </div>

          <nav className="lp-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#download">Download</a>
            <a href="#architecture">Workflow</a>
          </nav>

          <button
            className="lp-nav-cta"
            onClick={() => navigate(hasToken ? '/home' : '/login')}
          >
            {hasToken ? 'Open Console' : 'Admin Sign In'}
          </button>
        </div>
      </header>

      {/* Centered Hero Section */}
      <main>
        <section className="lp-hero">
          <div className="lp-eyebrow">CONTROLLED BLIND CODING ARENA</div>
          <h1 className="lp-title">
            Code with precision.
            <br />
            Without seeing the screen.
          </h1>
          <p className="lp-sub">
            A distraction-free competition platform for college labs, hackathons, and technical assessments. Run locked-down contests with real-time monitoring and isolated code execution.
          </p>
          <div className="lp-hero-actions">
            <a className="lp-btn-primary" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
              Download Desktop App ↓
            </a>
            <button
              className="lp-btn-secondary"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(hasToken ? '/home' : '/login')}
            >
              {hasToken ? 'Open Admin Console →' : 'Admin Sign In →'}
            </button>
          </div>
          <div className="lp-meta-row">
            <span>Tauri Desktop Client</span>
            <span className="lp-dot" />
            <span>Socket.IO Real-Time</span>
            <span className="lp-dot" />
            <span>Docker Piston Sandbox</span>
          </div>
        </section>

        {/* 3-Column Bento Grid */}
        <section id="features" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">PLATFORM CAPABILITIES</span>
            <h2 className="lp-h2">Built for serious lab contests.</h2>
          </div>

          <div className="lp-bento">
            {features.map((f) => (
              <article key={f.id} className={`lp-card ${f.span}`}>
                <div className="lp-card-top">
                  <div className="lp-icon">{f.icon}</div>
                  <span className="lp-card-label">{f.label}</span>
                </div>
                <h3 className="lp-card-title">{f.title}</h3>
                <p className="lp-card-desc">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Minimal Workflow Strip */}
        <section id="architecture" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">HOW IT WORKS</span>
            <h2 className="lp-h2">Three steps to go live.</h2>
          </div>
          <div className="lp-steps">
            <div className="lp-step">
              <div className="lp-step-num">01</div>
              <h3>Create &amp; Import</h3>
              <p>Add problems with hidden test cases, create a contest code, and bulk-upload teams via CSV.</p>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">02</div>
              <h3>Monitor Live</h3>
              <p>Track coding status, reveal counts, and penalties in real time over persistent WebSockets.</p>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">03</div>
              <h3>Lock &amp; Export</h3>
              <p>End contests instantaneously across all desktops and export ranked CSV results.</p>
            </div>
          </div>
        </section>

        {/* Download Desktop App Section */}
        <section id="download" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">DESKTOP CLIENT</span>
            <h2 className="lp-h2">Download BlindCode Arena.</h2>
          </div>
          <div className="lp-steps">
            <div className="lp-step">
              <div className="lp-step-num">WINDOWS · X64</div>
              <h3>Installer (.msi / .exe)</h3>
              <p>Native WebView2 desktop client (~8 MB). Enforces fullscreen kiosk lock and supports C &amp; C++.</p>
              <a className="lp-dl-link" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download for Windows →</a>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">LINUX · X64</div>
              <h3>AppImage / .deb</h3>
              <p>Lightweight native WebKitGTK binary built with Tauri v1. Ready for lab machines and laptops.</p>
              <a className="lp-dl-link" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download for Linux →</a>
            </div>
            <div className="lp-step">
              <div className="lp-step-num">MACOS · UNIVERSAL</div>
              <h3>Disk Image (.dmg)</h3>
              <p>Uses native WKWebView with zero Chromium bloat. Grab the latest release build from GitHub.</p>
              <a className="lp-dl-link" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download for macOS →</a>
            </div>
          </div>
        </section>

        {/* Admin Portal CTA Band */}
        <section id="access" className="lp-section">
          <div className="lp-cta-panel">
            <div>
              <span className="lp-eyebrow">ORGANIZER ACCESS</span>
              <h2 className="lp-h2" style={{ marginTop: 10 }}>Ready to run your contest?</h2>
              <p className="lp-sub" style={{ margin: '10px 0 0', textAlign: 'left' }}>
                Authenticate with your admin ID and password to manage problems, lobbies, and live sessions.
              </p>
            </div>
            <button
              className="lp-btn-primary"
              onClick={() => navigate(hasToken ? '/home' : '/login')}
            >
              {hasToken ? 'Open Console →' : 'Sign In with ID & Password →'}
            </button>
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-brand">
            <span className="lp-mark">BC</span>
            <span className="lp-footer-muted">BlindCode Arena</span>
          </div>
          <div className="lp-footer-muted">Monochrome Edition · Built for focused engineering</div>
        </div>
      </footer>
    </div>
  )
}
