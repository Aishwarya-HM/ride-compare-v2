import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

function HealthDot() {
  const [ok, setOk] = useState(null);
  useEffect(() => {
    fetch('/api/v1/health').then(r => setOk(r.ok)).catch(() => setOk(false));
  }, []);
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:12, color:'var(--text-tertiary)' }}>
      <span className="status-dot" style={{ background: ok===true ? 'var(--success)' : ok===false ? 'var(--danger)' : 'var(--warning)' }}/>
      {ok===true ? 'All systems operational' : ok===false ? 'Service unavailable' : 'Checking…'}
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12, fontWeight:700, fontSize:16, color:'var(--text)' }}>
              <div style={{ width:24, height:24, background:'var(--brand)', borderRadius:6, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M7 1L13 7L7 13L1 7L7 1Z" fill="white"/></svg>
              </div>
              RideCompare
            </div>
            <p style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.6, maxWidth:260, marginBottom:16 }}>
              AI-powered fare comparison for Bengaluru commuters. No scraping. Transparent estimates.
            </p>
            <p style={{ fontSize:12, color:'var(--text-tertiary)', lineHeight:1.5, padding:'10px 12px', background:'var(--warning-bg)', borderRadius:'var(--radius)', border:'1px solid var(--border)' }}>
              Prices are estimates and may differ from the actual fare in each app.
            </p>
          </div>
          <div>
            <p className="footer-heading">Product</p>
            <Link className="footer-link" to="/compare">Compare</Link>
            <Link className="footer-link" to="/history">History</Link>
            <Link className="footer-link" to="/insights">Insights</Link>
          </div>
          <div>
            <p className="footer-heading">Company</p>
            <Link className="footer-link" to="/about">About</Link>
            <Link className="footer-link" to="/methodology">Methodology</Link>
          </div>
          <div>
            <p className="footer-heading">Legal</p>
            <Link className="footer-link" to="/terms">Terms</Link>
            <Link className="footer-link" to="/privacy">Privacy</Link>
            <Link className="footer-link" to="/disclaimer">Disclaimer</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <HealthDot/>
          <span>Rate cards: Dec 2024 · v2.0.0</span>
          <span>© {new Date().getFullYear()} RideCompare — for informational purposes only</span>
        </div>
      </div>
    </footer>
  );
}
