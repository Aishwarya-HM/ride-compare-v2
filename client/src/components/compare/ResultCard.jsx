import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Zap, ExternalLink, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const BADGE = { Cheapest:'badge-green', Fastest:'badge-blue', 'Best Value':'badge-amber' };
const RIDE  = { auto:'Auto', cabMini:'Cab Mini', cabSedan:'Cab Sedan', bike:'Bike' };

export default function ResultCard({ result, rideType, onBook, globalMin=0, globalMax=1, index=0 }) {
  const [open, setOpen] = useState(false);
  const { displayName, available, fare, fareMin, fareMax, eta, surgeFactor, badges=[], breakdown } = result;
  const isFeatured = badges.length > 0;
  const barLeft  = globalMax > globalMin ? ((fareMin - globalMin) / (globalMax - globalMin)) * 100 : 0;
  const barWidth = globalMax > globalMin ? ((fareMax - fareMin) / (globalMax - globalMin)) * 100 : 40;

  return (
    <motion.div layout
      initial={{ opacity:0, y:10 }}
      animate={{ opacity:1, y:0 }}
      transition={{ duration:0.25, delay:index*0.05, ease:[0.16,1,0.3,1] }}
      className={`result-card${isFeatured ? ' featured' : ''}`}>

      <div className="result-card-header">
        <div>
          <div className="service-name">{displayName}</div>
          <div style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:2 }}>{RIDE[rideType]||rideType}</div>
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:4, justifyContent:'flex-end' }}>
          {badges.map(b => (
            <motion.span key={b} className={`badge ${BADGE[b]||'badge-gray'}`}
              initial={{ scale:0.8, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.15 }}>
              {b}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="result-card-body">
        {!available ? (
          <div style={{ padding:'10px 0', fontSize:14, color:'var(--text-tertiary)', fontStyle:'italic' }}>Not available for this ride type</div>
        ) : (
          <>
            {surgeFactor > 1.0 && (
              <div style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:12, fontWeight:500, color:'var(--warning)', background:'var(--warning-bg)', padding:'3px 8px', borderRadius:999, marginBottom:10 }}>
                <Zap size={11}/> {surgeFactor}× surge
              </div>
            )}

            {/* Fare + ETA row */}
            <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:12 }}>
              <div>
                <div className="fare-label">Estimated</div>
                <div className="fare-main">₹{fareMin} – ₹{fareMax}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:11, color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:2 }}>ETA</div>
                <div className="eta-value">{eta} min</div>
              </div>
            </div>

            {/* Price bar */}
            <div className="price-bar">
              <div className="price-bar-fill" style={{ marginLeft:`${barLeft}%`, width:`${Math.max(barWidth,6)}%` }}/>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--text-tertiary)', marginBottom:12 }}>
              <span className="mono">₹{globalMin}</span>
              <span style={{ display:'flex', alignItems:'center', gap:3 }}>
                <Info size={10}/> Range across services
              </span>
              <span className="mono">₹{globalMax}</span>
            </div>

            {/* Breakdown toggle */}
            <button onClick={() => setOpen(o=>!o)} style={{ display:'flex', alignItems:'center', gap:4, fontSize:13, color:'var(--brand)', background:'none', border:'none', cursor:'pointer', padding:'4px 0', marginBottom:open?12:16, fontWeight:500 }}>
              {open ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
              How this was calculated
            </button>

            <AnimatePresence>
              {open && breakdown && (
                <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.2 }} style={{ overflow:'hidden' }}>
                  <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'12px 14px', marginBottom:12, fontSize:13 }}>
                    {[
                      ['Base fare',                                       `₹${breakdown.baseFare}`],
                      [`Distance (${breakdown.distanceKm?.toFixed(1)} km)`, `₹${breakdown.distanceCharge}`],
                      [`Time (~${Math.ceil(breakdown.durationMinutes)} min)`,`₹${breakdown.timeCharge}`],
                      ['Surge multiplier',                                 `${breakdown.surgeFactor}×`],
                    ].map(([k,v]) => (
                      <div key={k} className="breakdown-row">
                        <span style={{ color:'var(--text-secondary)' }}>{k}</span>
                        <span className="mono" style={{ color:'var(--text)', fontVariantNumeric:'tabular-nums', fontWeight:500 }}>{v}</span>
                      </div>
                    ))}
                    <div className="breakdown-row" style={{ fontWeight:600, marginTop:4 }}>
                      <span style={{ color:'var(--text)' }}>Total estimate</span>
                      <span className="mono" style={{ color:'var(--text)', fontVariantNumeric:'tabular-nums' }}>₹{fare}</span>
                    </div>
                    <div style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:8 }}>
                      ±10% range shown. <Link to="/methodology" style={{ color:'var(--brand)' }}>Methodology →</Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button onClick={() => onBook(result)} className="btn btn-primary" style={{ width:'100%', fontWeight:600, gap:6 }}>
              <ExternalLink size={14}/> Book with {displayName}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}
