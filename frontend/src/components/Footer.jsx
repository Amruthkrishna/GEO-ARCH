import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-left">
        <span className="footer-copy">
          © 2026 <strong>GEO-ARCH</strong> Mineral Intelligence Platform • SIH 2026 Edition
        </span>
        <span className="footer-bullet">•</span>
        <span className="footer-sub">
          AI & Space Technology for Manganese Reserves Identification & Shortfall Overcoming
        </span>
      </div>
      <div className="footer-right">
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="footer-link">Privacy Policy</a>
        <span className="footer-sep">|</span>
        <a href="#terms" onClick={(e) => e.preventDefault()} className="footer-link">Terms of Exploration</a>
        <span className="footer-sep">|</span>
        <a href="#spatial" onClick={(e) => e.preventDefault()} className="footer-link">Spatial Intelligence</a>
        <span className="footer-sep">|</span>
        <span className="footer-status-pill">
          <span className="footer-status-dot" />
          <span>Central India Grid Synced</span>
        </span>
      </div>
    </footer>
  )
}
