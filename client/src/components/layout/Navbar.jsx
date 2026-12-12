import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Moon, Sun, Menu, X, Zap } from 'lucide-react';

const LINKS = [
  { to:'/compare',  label:'Compare' },
  { to:'/#how',     label:'How it works' },
  { to:'/history',  label:'History' },
  { to:'/insights', label:'Insights' },
  { to:'/about',    label:'About' },
];

export default function Navbar() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-950/90 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 font-bold text-lg text-accent-600 dark:text-accent-400">
          <Zap size={22} className="fill-accent-600 dark:fill-accent-400" />
          RideCompare
        </NavLink>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? 'text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-900/20'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'}`
              }>{l.label}</NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-ghost p-2 min-w-[44px]" aria-label="Toggle theme">
            {dark ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
          <button onClick={() => nav('/compare')} className="btn-primary hidden md:inline-flex text-sm">
            Start comparing
          </button>
          <button onClick={() => setOpen(o=>!o)} className="btn-ghost p-2 md:hidden min-w-[44px]" aria-label="Menu">
            {open ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 px-4 pb-4">
          {LINKS.map(l => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="block py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-accent-600 dark:hover:text-accent-400">
              {l.label}
            </NavLink>
          ))}
          <button onClick={() => { nav('/compare'); setOpen(false); }} className="btn-primary w-full mt-2">
            Start comparing
          </button>
        </div>
      )}
    </header>
  );
}
