import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle2, Copy, Check, ExternalLink } from 'lucide-react';
import { confirmBooking } from '../../lib/api.js';

const STEPS = ['Review', 'Confirm', 'Booked'];

function sub(tpl, c) {
  return tpl
    .replace('{pickupLat}', c.pickupLat.toFixed(6)).replace('{pickupLng}', c.pickupLng.toFixed(6))
    .replace('{dropLat}',   c.dropLat.toFixed(6)).replace('{dropLng}',   c.dropLng.toFixed(6));
}

const LINKS = {
  ola:        { n:'olacabs://book?pickup_lat={pickupLat}&pickup_lng={pickupLng}&drop_lat={dropLat}&drop_lng={dropLng}',          w:'https://book.olacabs.com/?pickup_lat={pickupLat}&pickup_lng={pickupLng}&drop_lat={dropLat}&drop_lng={dropLng}' },
  uber:       { n:'uber://?action=setPickup&pickup[latitude]={pickupLat}&pickup[longitude]={pickupLng}&dropoff[latitude]={dropLat}&dropoff[longitude]={dropLng}', w:'https://m.uber.com/ul/?pickup[latitude]={pickupLat}&pickup[longitude]={pickupLng}&dropoff[latitude]={dropLat}&dropoff[longitude]={dropLng}' },
  nammaYatri: { n:'yatri://booking?slat={pickupLat}&slng={pickupLng}&dlat={dropLat}&dlng={dropLng}',                             w:'https://nammayatri.in/link/rider/SJ8D?source_lat={pickupLat}&source_lng={pickupLng}&dest_lat={dropLat}&dest_lng={dropLng}' },
};

export default function BookingConfirmModal({ result, tripCoords, pickupAddress, dropAddress, onClose }) {
  const [step, setStep]       = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState(false);

  if (!result) return null;

  async function handleConfirm() {
    setLoading(true);
    try { await confirmBooking(result.service, tripCoords, null); } catch {}
    setStep(2);
    setLoading(false);

    const links = LINKS[result.service];
    if (links && tripCoords) {
      window.location.assign(sub(links.n, tripCoords));
      setTimeout(() => { if (!document.hidden) window.open(sub(links.w, tripCoords), '_blank', 'noopener'); }, 2000);
    }
  }

  const summary = `${result.displayName} · ${pickupAddress} → ${dropAddress} · Est. ₹${result.fareMin}–₹${result.fareMax}`;
  function copySummary() {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background:'rgba(0,0,0,0.55)', backdropFilter:'blur(6px)', zIndex:'var(--z-modal)' }}
      onClick={onClose}>
      <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }}
        exit={{ scale:0.95, opacity:0 }} transition={{ duration:0.18 }}
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{ background:'var(--color-surface)', boxShadow:'var(--shadow-3)', border:'1px solid var(--color-border)' }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor:'var(--color-border)' }}>
          <h2 className="font-semibold text-base" style={{ color:'var(--color-text)' }}>Book with {result.displayName}</h2>
          <button onClick={onClose} className="btn-ghost p-2" style={{ minWidth:36, minHeight:36 }}><X size={16}/></button>
        </div>

        {/* Stepper */}
        <div className="flex items-center px-6 py-3 border-b gap-0" style={{ borderColor:'var(--color-border)' }}>
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors"
                  style={{
                    background: i <= step ? 'var(--color-brand-600)' : 'var(--color-surface-2)',
                    color: i <= step ? '#fff' : 'var(--color-text-faint)',
                    border: `1px solid ${i <= step ? 'var(--color-brand-700)' : 'var(--color-border)'}`,
                  }}>{i < step ? <Check size={12}/> : i+1}</div>
                <span className="text-xs font-medium hidden sm:block"
                  style={{ color: i === step ? 'var(--color-text)' : 'var(--color-text-faint)' }}>{s}</span>
              </div>
              {i < STEPS.length-1 && <div className="flex-1 h-px mx-2" style={{ background:'var(--color-border)' }}/>}
            </div>
          ))}
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="review" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }} transition={{ duration:0.15 }}>
                <div className="rounded-xl p-4 space-y-2 mb-4" style={{ background:'var(--color-surface-2)', border:'1px solid var(--color-border)' }}>
                  <div className="flex justify-between text-sm"><span style={{ color:'var(--color-text-muted)' }}>From</span><span className="font-medium max-w-[180px] truncate text-right">{pickupAddress}</span></div>
                  <div className="flex justify-between text-sm"><span style={{ color:'var(--color-text-muted)' }}>To</span><span className="font-medium max-w-[180px] truncate text-right">{dropAddress}</span></div>
                  <div className="flex justify-between text-sm pt-2 border-t" style={{ borderColor:'var(--color-border)' }}>
                    <span style={{ color:'var(--color-text-muted)' }}>Estimated fare</span>
                    <span className="fare font-bold" style={{ color:'var(--color-text)', fontVariantNumeric:'tabular-nums' }}>₹{result.fareMin} – ₹{result.fareMax}</span>
                  </div>
                </div>
                <button onClick={() => setStep(1)} className="btn-primary w-full">Next: Confirm</button>
              </motion.div>
            )}
            {step === 1 && (
              <motion.div key="confirm" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }} transition={{ duration:0.15 }}>
                <div className="flex gap-2 items-start rounded-xl p-3 mb-4"
                  style={{ background:'var(--color-warning-bg)', border:'1px solid var(--color-border)' }}>
                  <AlertTriangle size={15} style={{ color:'var(--color-warning)', flexShrink:0, marginTop:1 }}/>
                  <p className="text-xs leading-relaxed" style={{ color:'var(--color-warning)' }}>
                    You will be redirected to {result.displayName}. The final price is set by {result.displayName}. RideCompare only provides estimates.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
                  <button onClick={handleConfirm} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <ExternalLink size={14}/> {loading ? 'Opening…' : 'Confirm & Book'}
                  </button>
                </div>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="booked" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} transition={{ duration:0.2 }}
                className="text-center py-2">
                <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:200, delay:0.1 }}
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ background:'var(--color-success-bg)' }}>
                  <CheckCircle2 size={28} style={{ color:'var(--color-success)' }}/>
                </motion.div>
                <p className="font-semibold text-base mb-1" style={{ color:'var(--color-text)' }}>Booking initiated</p>
                <p className="text-sm mb-4" style={{ color:'var(--color-text-muted)' }}>
                  {result.displayName} should open in a moment. Final booking happens there.
                </p>
                <div className="text-left rounded-xl p-3 mb-4 text-xs" style={{ background:'var(--color-surface-2)', border:'1px solid var(--color-border)' }}>
                  <p style={{ color:'var(--color-text)', fontFamily:'var(--font-mono)', wordBreak:'break-all' }}>{summary}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={copySummary} className="btn-secondary flex-1 flex items-center justify-center gap-1.5 text-sm">
                    {copied ? <Check size={13}/> : <Copy size={13}/>} {copied ? 'Copied!' : 'Copy summary'}
                  </button>
                  <button onClick={onClose} className="btn-primary flex-1 text-sm">Done</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
