import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ExternalLink } from 'lucide-react';

export default function StickyBar({ best, saving, onBook }) {
  return (
    <AnimatePresence>
      {best && (
        <motion.div initial={{ y:60, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:60, opacity:0 }}
          transition={{ duration:0.25, ease:'easeOut' }}
          className="sticky bottom-0 left-0 right-0 z-10 border-t"
          style={{
            background: 'rgba(var(--color-surface-rgb,255,255,255),0.95)',
            backdropFilter: 'blur(12px)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-3)',
          }}>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background:'var(--color-brand-50)', border:'1px solid var(--color-brand-200)' }}>
                <Zap size={14} style={{ color:'var(--color-brand-600)' }}/>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color:'var(--color-text-muted)' }}>Best option</p>
                <p className="text-sm font-bold truncate" style={{ color:'var(--color-text)' }}>
                  {best.displayName} — <span className="fare">₹{best.fareMin}–₹{best.fareMax}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {saving > 0 && (
                <span className="hidden sm:block text-xs font-medium px-2 py-1 rounded-full"
                  style={{ background:'var(--color-success-bg)', color:'var(--color-success)' }}>
                  Saves ₹{saving}
                </span>
              )}
              <button onClick={() => onBook(best)} className="btn-primary flex items-center gap-1.5 text-sm px-4"
                style={{ minHeight:38 }}>
                <ExternalLink size={13}/> Book with {best.displayName}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
