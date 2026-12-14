import { CloudRain, Clock } from 'lucide-react';

export default function WhatIfPanel({ hour, rain, onHourChange, onRainChange }) {
  const label = h => {
    if (h === 0) return '12 AM';
    if (h < 12) return `${h} AM`;
    if (h === 12) return '12 PM';
    return `${h-12} PM`;
  };
  const isPeak = (h) => (h >= 8 && h < 10) || (h >= 17 && h < 21);
  const isWeekend = false; // simplified; real impl checks date
  const surge = isPeak(hour) ? 1.3 : isWeekend ? 1.1 : 1.0;
  const effectiveSurge = rain ? Math.round((surge + 0.2) * 10) / 10 : surge;

  return (
    <div className="card p-4 space-y-4">
      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color:'var(--color-text-faint)' }}>
        What-if
      </p>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="flex items-center gap-1.5 text-sm font-medium" style={{ color:'var(--color-text)' }}>
            <Clock size={13} style={{ color:'var(--color-brand-500)' }}/> Depart at
          </label>
          <span className="text-sm font-semibold fare" style={{ color:'var(--color-brand-600)' }}>{label(hour)}</span>
        </div>
        <input type="range" min={0} max={23} value={hour} onChange={e => onHourChange(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ background:`linear-gradient(to right, var(--color-brand-500) ${(hour/23)*100}%, var(--color-border) 0)`, accentColor:'var(--color-brand-600)' }}/>
        <div className="flex justify-between text-xs mt-1" style={{ color:'var(--color-text-faint)' }}>
          <span>12 AM</span><span>12 PM</span><span>11 PM</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-sm font-medium cursor-pointer" style={{ color:'var(--color-text)' }}>
          <CloudRain size={13} style={{ color:'var(--color-brand-500)' }}/> Rain
        </label>
        <div className="flex items-center gap-2">
          <div onClick={() => onRainChange(!rain)} className="relative cursor-pointer"
            style={{ width:44, height:24 }}>
            <div className="absolute inset-0 rounded-full transition-colors duration-200"
              style={{ background: rain ? 'var(--color-brand-600)' : 'var(--color-border)' }}/>
            <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
              style={{ transform: rain ? 'translateX(20px)' : 'translateX(2px)' }}/>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor:'var(--color-border)' }}>
        <span className="text-xs" style={{ color:'var(--color-text-muted)' }}>Surge factor</span>
        <span className="fare text-sm font-bold"
          style={{ color: effectiveSurge > 1.0 ? 'var(--color-warning)' : 'var(--color-success)' }}>
          {effectiveSurge}×
        </span>
      </div>
    </div>
  );
}
