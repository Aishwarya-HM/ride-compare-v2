import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Car, CloudRain, Clock, BarChart2, X } from 'lucide-react';
import { BENGALURU_PLACES } from '../../lib/places.js';

const ACTIONS = [
  { group:'Ride type', items:[
    { label:'Switch to Auto',      icon:Car,  action:'rideType:auto' },
    { label:'Switch to Cab Mini',  icon:Car,  action:'rideType:cabMini' },
    { label:'Switch to Cab Sedan', icon:Car,  action:'rideType:cabSedan' },
    { label:'Switch to Bike',      icon:Car,  action:'rideType:bike' },
  ]},
  { group:'Toggle', items:[
    { label:'Toggle Rain (+0.2× surge)', icon:CloudRain, action:'toggle:rain' },
  ]},
  { group:'Navigate', items:[
    { label:'Go to History',  icon:Clock,     action:'nav:/history' },
    { label:'Go to Insights', icon:BarChart2, action:'nav:/insights' },
  ]},
];

export default function CommandPalette({ open, onClose, onAction, query, setQuery, results }) {
  const nav = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [onClose]);

  if (!open) return null;

  const q = (query || '').toLowerCase();
  const placeResults = q.length >= 1
    ? BENGALURU_PLACES.filter(p => p.toLowerCase().includes(q)).slice(0, 5)
    : [];

  function handleSelect(action) {
    if (action.startsWith('nav:')) { nav(action.slice(4)); }
    else { onAction?.(action); }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
      style={{ background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)' }}
      onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl"
        style={{ background:'var(--color-surface)', border:'1px solid var(--color-border)' }}
        onClick={e => e.stopPropagation()}>

        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor:'var(--color-border)' }}>
          <Search size={16} style={{ color:'var(--color-text-faint)', flexShrink:0 }}/>
          <input ref={inputRef} className="flex-1 bg-transparent outline-none text-sm"
            style={{ color:'var(--color-text)', fontFamily:'var(--font-ui)' }}
            placeholder="Search places, switch ride type, navigate…"
            value={query} onChange={e => setQuery(e.target.value)}/>
          <button onClick={onClose} className="btn-ghost p-1" style={{ minWidth:28, minHeight:28 }}>
            <X size={14}/>
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {placeResults.length > 0 && (
            <div>
              <p className="px-4 py-1 text-xs font-semibold uppercase tracking-widest"
                style={{ color:'var(--color-text-faint)' }}>Places</p>
              {placeResults.map(p => (
                <button key={p} onClick={() => { onAction?.(`place:${p}`); onClose(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors hover:bg-[var(--color-surface-2)]"
                  style={{ color:'var(--color-text)', minHeight:44 }}>
                  <MapPin size={14} style={{ color:'var(--color-brand-500)', flexShrink:0 }}/>
                  {p}
                </button>
              ))}
            </div>
          )}

          {ACTIONS.map(group => (
            <div key={group.group}>
              <p className="px-4 py-1 text-xs font-semibold uppercase tracking-widest"
                style={{ color:'var(--color-text-faint)' }}>{group.group}</p>
              {group.items.filter(i => !q || i.label.toLowerCase().includes(q)).map(item => (
                <button key={item.label} onClick={() => handleSelect(item.action)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors hover:bg-[var(--color-surface-2)]"
                  style={{ color:'var(--color-text)', minHeight:44 }}>
                  <item.icon size={14} style={{ color:'var(--color-brand-500)', flexShrink:0 }}/>
                  {item.label}
                </button>
              ))}
            </div>
          ))}

          {!placeResults.length && !q && (
            <p className="px-4 py-6 text-sm text-center" style={{ color:'var(--color-text-faint)' }}>
              Type to search places or actions
            </p>
          )}
        </div>

        <div className="px-4 py-2 border-t flex gap-4 text-xs" style={{ borderColor:'var(--color-border)', color:'var(--color-text-faint)' }}>
          <span>↑↓ navigate</span><span>↵ select</span><span>Esc close</span>
        </div>
      </div>
    </div>
  );
}
