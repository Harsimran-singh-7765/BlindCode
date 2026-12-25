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
            <a href="#benchmarks">Benchmarks</a>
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

        {/* Verified Load Test Benchmarks */}
        <section id="benchmarks" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-eyebrow">VERIFIED LOAD TEST · 2026-12-25</span>
            <h2 className="lp-h2">Tested at 100 concurrent teams.</h2>
          </div>

          <div className="lp-bench-grid">
            <div className="lp-bench-stat">
              <div className="lp-bench-val">100%</div>
              <div className="lp-bench-lbl">Success rate · 333 / 333 calls</div>
            </div>
            <div className="lp-bench-stat">
              <div className="lp-bench-val">0</div>
              <div className="lp-bench-lbl">Failures across 30s load run</div>
            </div>
            <div className="lp-bench-stat">
              <div className="lp-bench-val">508.9ms</div>
              <div className="lp-bench-lbl">Heartbeat p50 latency</div>
            </div>
            <div className="lp-bench-stat">
              <div className="lp-bench-val">100/100</div>
              <div className="lp-bench-lbl">Solved visible on leaderboard</div>
            </div>
          </div>

          <div className="lp-table-wrap">
            <table className="lp-table">
              <thead>
                <tr>
                  <th>Endpoint Workload</th>
                  <th>Calls</th>
                  <th>p50</th>
                  <th>p95</th>
                  <th>p99</th>
                  <th>Failures</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Heartbeat (status sync)</td>
                  <td>165</td>
                  <td>508.9 ms</td>
                  <td>789.9 ms</td>
                  <td>1,677.5 ms</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Submission (score recalc)</td>
                  <td>165</td>
                  <td>1,314.9 ms</td>
                  <td>1,550.4 ms</td>
                  <td>2,705.0 ms</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Leaderboard read (100 rows)</td>
                  <td>1</td>
                  <td>986.0 ms</td>
                  <td>986.0 ms</td>
                  <td>986.0 ms</td>
                  <td>0</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="lp-bench-note">
            Run <code>LOAD-my329tli-96a3e</code> · 100 participants · concurrency 10 · 30s sustained window · live Render API + MongoDB Atlas.
          </p>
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
              <div className="lp-os-head">
                <div className="lp-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M2 4.5L10.2 3.3v8H2V4.5zm9.3-1.35L22 1.6v9.7H11.3V3.15zM2 12.7h8.2v8L2 19.5v-6.8zm9.3 0H22v9.7l-10.7-1.55V12.7z" />
                  </svg>
                </div>
                <span className="lp-step-num" style={{ marginBottom: 0 }}>WINDOWS · X64</span>
              </div>
              <h3>Installer (.msi / .exe)</h3>
              <p>Native WebView2 desktop client (~8 MB). Enforces fullscreen kiosk lock and supports C &amp; C++.</p>
              <a className="lp-dl-link" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download for Windows →</a>
            </div>
            <div className="lp-step">
              <div className="lp-os-head">
                <div className="lp-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12.5 2c-2.1 0-3.3 1.7-3.3 4.3 0 1 .2 2 .2 2.8-.9 1.3-2.5 3.6-2.8 5.6-.3 1.6.1 2.9.9 3.6-.3.3-.8.6-1.2.8-.5.3-.5.9-.1 1.2.5.4 1.6.4 2.8.1.7-.2 1.3-.5 1.8-.3.5.2 1.1.3 1.7.3s1.2-.1 1.7-.3c.5-.2 1.1.1 1.8.3 1.2.3 2.3.3 2.8-.1.4-.3.4-.9-.1-1.2-.4-.2-.9-.5-1.2-.8.8-.7 1.2-2 .9-3.6-.3-2-1.9-4.3-2.8-5.6 0-.8.2-1.8.2-2.8C15.8 3.7 14.6 2 12.5 2zm-1.1 4.2a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zm2.2 0a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zm-1.1 1.7c.7 0 1.3.3 1.3.7s-.6.7-1.3.7-1.3-.3-1.3-.7.6-.7 1.3-.7zm0 2.5c1.7 0 3 2.3 3 4.6 0 1.8-.9 3.1-3 3.1s-3-1.3-3-3.1c0-2.3 1.3-4.6 3-4.6z" />
                  </svg>
                </div>
                <span className="lp-step-num" style={{ marginBottom: 0 }}>LINUX · X64</span>
              </div>
              <h3>AppImage / .deb</h3>
              <p>Lightweight native WebKitGTK binary built with Tauri v1. Ready for lab machines and laptops.</p>
              <a className="lp-dl-link" href={DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">Download for Linux →</a>
            </div>
            <div className="lp-step">
              <div className="lp-os-head">
                <div className="lp-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M16.36 12.84c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.46-1.6-2.99-1.62-1.27-.13-2.49.75-3.13.75-.65 0-1.65-.73-2.71-.71-1.4.02-2.68.81-3.4 2.06-1.45 2.51-.37 6.23 1.04 8.27.69 1 1.51 2.12 2.59 2.08 1.04-.04 1.43-.67 2.69-.67 1.25 0 1.61.67 2.71.65 1.12-.02 1.83-1.02 2.51-2.02.79-1.16 1.12-2.28 1.14-2.34-.03-.01-2.18-.84-2.21-3.35zM14.3 6.72c.57-.69.96-1.66.85-2.62-.82.03-1.82.55-2.41 1.24-.53.61-.99 1.6-.87 2.54.92.07 1.86-.47 2.43-1.16z" />
                  </svg>
                </div>
                <span className="lp-step-num" style={{ marginBottom: 0 }}>MACOS · UNIVERSAL</span>
              </div>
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
          <div className="lp-footer-muted">© 2026 BlindCode Arena</div>
        </div>
      </footer>
    </div>
  )
}
