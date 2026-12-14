import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Moon, Sun, Menu, X, Command } from 'lucide-react';

const NAV = [
  { to:'/compare',     label:'Compare' },
  { to:'/history',     label:'History' },
  { to:'/insights',    label:'Insights' },
  { to:'/about',       label:'About' },
];

export default function Navbar({ onPaletteOpen }) {
  const { dark, toggle } = useTheme();
  const [open, setOpen]   = useState(false);
  const nav = useNavigate();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="nav-logo">
          <div className="nav-logo-icon">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L13 7L7 13L1 7L7 1Z" fill="white" strokeWidth="0"/>
            </svg>
          </div>
          RideCompare
        </NavLink>

        <nav className="nav-links" style={{ display:'flex' }}>
          {NAV.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button onClick={onPaletteOpen}
            className="btn btn-ghost btn-sm"
            style={{ gap:6, fontSize:12, color:'var(--text-tertiary)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'0 10px', minHeight:32 }}
            aria-label="Open command palette">
            <Command size={12}/>
            <span style={{ fontSize:11 }}>⌘K</span>
          </button>

          <button onClick={toggle} className="btn btn-ghost btn-icon" aria-label="Toggle theme">
            {dark ? <Sun size={16}/> : <Moon size={16}/>}
          </button>

          <button onClick={() => nav('/compare')} className="btn btn-primary btn-sm" style={{ minHeight:34 }}>
            Start comparing
          </button>

          <button onClick={() => setOpen(o=>!o)} className="btn btn-ghost btn-icon"
            style={{ display:'none' }} aria-label="Menu">
            {open ? <X size={18}/> : <Menu size={18}/>}
          </button>
        </div>
      </div>
    </header>
  );
}
