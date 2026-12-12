import { useState } from 'react';
import { ChevronDown, ChevronUp, Zap, ExternalLink } from 'lucide-react';

const BADGE_CLS = { Cheapest:'badge-cheapest', Fastest:'badge-fastest', 'Best Value':'badge-bestvalue' };
const SERVICE_COLORS = { ola:'🟡', uber:'⚫', nammaYatri:'🟢' };

export default function ResultCard({ result, onBook }) {
  const [expanded, setExpanded] = useState(false);
  const { displayName, service, available, fare, fareMin, fareMax, eta, surgeFactor, badges, breakdown } = result;

  return (
    <div className={`card p-5 transition-all ${badges?.length ? 'ring-2 ring-accent-500/30' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{SERVICE_COLORS[service]||'🚗'}</span>
          <h3 className="font-semibold text-gray-900 dark:text-white">{displayName}</h3>
        </div>
        <div className="flex gap-1.5 flex-wrap justify-end">
          {badges?.map(b => <span key={b} className={`badge ${BADGE_CLS[b]||''}`}>{b}</span>)}
        </div>
      </div>

      {!available ? (
        <p className="text-sm text-gray-400 italic py-2">Not available for this ride type</p>
      ) : (
        <>
          {surgeFactor > 1.0 && (
            <div className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 mb-3">
              <Zap size={12}/> {surgeFactor}× surge active
            </div>
          )}

          <div className="flex items-end justify-between gap-4 mb-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-1">
                <span className="badge badge-estimated">Estimated</span>
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">₹{fareMin} – ₹{fareMax}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 uppercase tracking-wider">ETA</p>
              <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">{eta} min</p>
            </div>
          </div>

          {/* Fare breakdown */}
          <button onClick={() => setExpanded(e=>!e)}
            className="flex items-center gap-1 text-xs text-accent-600 dark:text-accent-400 font-medium mb-3 hover:underline focus-visible:ring-2 focus-visible:ring-accent-500 rounded">
            {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
            How this fare was calculated
          </button>

          {expanded && breakdown && (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-xs space-y-1 mb-3">
              <div className="flex justify-between"><span className="text-gray-500">Base fare</span><span>₹{breakdown.baseFare}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Distance ({breakdown.distanceKm?.toFixed(1)} km)</span><span>₹{breakdown.distanceCharge}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Time (~{Math.ceil(breakdown.durationMinutes)} min)</span><span>₹{breakdown.timeCharge}</span></div>
              <div className="flex justify-between font-medium border-t border-gray-200 dark:border-gray-700 pt-1 mt-1">
                <span>× Surge</span><span>{breakdown.surgeFactor}×</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Estimated total</span><span>₹{fare}</span>
              </div>
              <p className="text-gray-400 pt-1">Range shown is ±10% of estimated total.</p>
            </div>
          )}

          <button onClick={() => onBook(result)} className="btn-primary w-full flex items-center justify-center gap-2">
            <ExternalLink size={15}/> Book with {displayName}
          </button>
          <p className="text-xs text-center text-gray-400 mt-2">Prices are estimates and may differ from the actual fare in each app.</p>
        </>
      )}
    </div>
  );
}
