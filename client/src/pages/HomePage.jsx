import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';
import { MapPin, Flag, Zap, Shield, BarChart2, ArrowRight, ChevronDown, ChevronUp,
         CheckCircle2, Sparkles, Terminal, Clock, TrendingDown } from 'lucide-react';
import { suggest, getCoords } from '../lib/places.js';

/* ── Fade-in on scroll ──────────────────────────────── */
function FadeIn({ children, delay = 0, className = '' }) {
  const ref  = useRef(null);
  const inView = useInView(ref, { once:true, margin:'-60px' });
  const rm   = useReducedMotion();
  return (
    <motion.div ref={ref} className={className}
      initial={rm ? false : { opacity:0, y:16 }}
      animate={inView || rm ? { opacity:1, y:0 } : {}}
      transition={{ duration:0.4, delay, ease:[0.16,1,0.3,1] }}>
      {children}
    </motion.div>
  );
}

/* ── Animated counter ───────────────────────────────── */
function Counter({ to, prefix='', suffix='' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once:true });
  const rm = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (rm) { setN(to); return; }
    let start = 0;
    const dur = 1400, steps = 50;
    const id = setInterval(() => {
      start++;
      setN(Math.round(to * (start/steps)));
      if (start >= steps) clearInterval(id);
    }, dur/steps);
    return () => clearInterval(id);
  }, [inView, rm, to]);
  return <span ref={ref}>{prefix}{n.toLocaleString('en-IN')}{suffix}</span>;
}

/* ── Live demo widget ───────────────────────────────── */
const QUERY  = 'Cheapest auto to airport at 6 PM';
const STEPS  = ['parse_request','resolve_places','get_route','estimate_fares','rank_options','explain_recommendation'];
const CARDS  = [
  { name:'Ola',         fare:'₹180–220', eta:'25 min', badge:'Fastest',    bc:'badge-blue'  },
  { name:'Uber',        fare:'₹165–202', eta:'28 min', badge:'Best Value', bc:'badge-amber' },
  { name:'Namma Yatri', fare:'₹170–208', eta:'30 min', badge:null,         bc:'' },
];

function LiveDemo() {
  const rm = useReducedMotion();
  const [typed, setTyped]   = useState('');
  const [step,  setStep]    = useState(-1);
  const [doneSteps, setDone]= useState([]);
  const [cards, setCards]   = useState(false);

  useEffect(() => {
    if (rm) { setTyped(QUERY); setDone(STEPS.map((_,i)=>i)); setCards(true); return; }
    let t;
    const reset = () => { setTyped(''); setStep(-1); setDone([]); setCards(false); };
    const typeChar = (i) => {
      if (i >= QUERY.length) { t = setTimeout(() => runSteps(0), 300); return; }
      setTyped(QUERY.slice(0,i+1));
      t = setTimeout(() => typeChar(i+1), 40);
    };
    const runSteps = (i) => {
      if (i >= STEPS.length) { t = setTimeout(() => setCards(true), 200); setTimeout(() => reset(), 5000); return; }
      setStep(i);
      t = setTimeout(() => { setDone(d => [...d, i]); runSteps(i+1); }, 550);
    };
    t = setTimeout(() => typeChar(0), 400);
    const loop = setInterval(() => {
      reset();
      setTimeout(() => typeChar(0), 400);
    }, 12000);
    return () => { clearTimeout(t); clearInterval(loop); };
  }, [rm]);

  return (
    <div className="card" style={{ width:'100%', maxWidth:360, overflow:'hidden' }}>
      {/* Title bar */}
      <div style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', background:'var(--bg-secondary)', display:'flex', alignItems:'center', gap:8 }}>
        <div style={{ display:'flex', gap:5 }}>
          {['#ff5f56','#ffbd2e','#27c93f'].map(c=><div key={c} style={{ width:10, height:10, borderRadius:'50%', background:c }}/>)}
        </div>
        <span style={{ fontSize:12, color:'var(--text-tertiary)', fontFamily:'JetBrains Mono, monospace' }}>ridecompare — agent</span>
      </div>

      {/* Query input */}
      <div style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', minHeight:48 }}>
        <div style={{ fontSize:13, fontFamily:'JetBrains Mono, monospace', color:'var(--text-secondary)' }}>
          <span style={{ color:'var(--brand)', marginRight:8 }}>›</span>
          {typed}<span style={{ animation:'blink 1s step-end infinite', borderLeft:'1.5px solid var(--brand)' }}/>
        </div>
      </div>

      {/* Steps */}
      <div style={{ padding:'10px 14px', borderBottom: cards ? '1px solid var(--border)' : 'none' }}>
        {STEPS.map((s, i) => {
          const done   = doneSteps.includes(i);
          const active = step === i && !done;
          return (
            <motion.div key={s} initial={{ opacity:0 }} animate={{ opacity: (done||active) ? 1 : 0.25 }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0' }}>
              <div style={{ width:14, height:14, borderRadius:'50%', border:`1.5px solid ${done?'var(--success)':active?'var(--brand)':'var(--border)'}`, background: done?'var(--success-bg)':active?'var(--brand-light)':'transparent', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                {done && <CheckCircle2 size={9} color="var(--success)"/>}
                {active && <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:0.8, ease:'linear' }}><Zap size={8} color="var(--brand)"/></motion.div>}
              </div>
              <span style={{ fontSize:12, fontFamily:'JetBrains Mono, monospace', color: done?'var(--text)':'var(--text-tertiary)' }}>{s}</span>
            </motion.div>
          );
        })}
      </div>

      {/* Result cards */}
      <AnimatePresence>
        {cards && (
          <motion.div initial={{ height:0 }} animate={{ height:'auto' }} exit={{ height:0 }} style={{ overflow:'hidden' }}>
            {CARDS.map((c, i) => (
              <motion.div key={c.name} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.1 }}
                style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', borderTop:'1px solid var(--border)' }}>
                <div>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{c.name}</span>
                  {c.badge && <span className={`badge ${c.bc}`} style={{ marginLeft:6, fontSize:10 }}>{c.badge}</span>}
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontFamily:'JetBrains Mono, monospace', fontSize:13, fontWeight:600, color:'var(--text)', fontVariantNumeric:'tabular-nums' }}>{c.fare}</div>
                  <div style={{ fontSize:11, color:'var(--text-tertiary)' }}>{c.eta}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}

/* ── FAQ ────────────────────────────────────────────── */
function FAQ({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom:'1px solid var(--border)' }}>
      <button onClick={() => setOpen(o=>!o)} style={{ width:'100%', display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 0', background:'none', border:'none', cursor:'pointer', textAlign:'left', gap:12, minHeight:44 }}>
        <span style={{ fontSize:15, fontWeight:500, color:'var(--text)' }}>{q}</span>
        {open ? <ChevronUp size={16} color="var(--text-tertiary)"/> : <ChevronDown size={16} color="var(--text-tertiary)"/>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.2 }} style={{ overflow:'hidden' }}>
            <p style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.7, paddingBottom:16 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const FAQS = [
  { q:'Are the fares accurate?', a:'Fares are estimates computed from published rate cards using a standard formula. Actual fares depend on live surge, tolls, and driver availability. Every price is clearly labeled "Estimated".' },
  { q:'Does RideCompare book rides?', a:'No. Clicking Book opens the service app or website with your trip prefilled. The final booking and payment happen on the service platform.' },
  { q:'How does surge pricing work?', a:'We apply 1.3× during weekday peak hours (8–10 AM, 5–9 PM), 1.1× on weekends, and 1.0× otherwise. Enable the Rain toggle to add +0.2× on top.' },
  { q:'Which services are supported?', a:'Ola, Uber, and Namma Yatri in Bengaluru. More cities and services can be added by updating the rate card config.' },
  { q:'Is my location stored?', a:'Location is used only after you click "Use my location" to fill the pickup field. No personal data is stored or transmitted to any third party.' },
  { q:'How often are rates updated?', a:'Rate cards are manually updated from published tariff sources. Each entry carries a "last updated" date visible on the Methodology page.' },
];

/* ══════════════════════════════════════════════════════
   HOME PAGE
══════════════════════════════════════════════════════ */
export default function HomePage() {
  const nav  = useNavigate();
  const [pickup, setPickup] = useState('');
  const [drop,   setDrop]   = useState('');
  const [pSug,   setPSug]   = useState([]);
  const [dSug,   setDSug]   = useState([]);
  const [agent,  setAgent]  = useState('');

  function goCompare(e) {
    e.preventDefault();
    if (!pickup || !drop) return;
    const pc = getCoords(pickup), dc = getCoords(drop);
    nav(`/compare?pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}&pickupLat=${pc.lat}&pickupLng=${pc.lng}&dropLat=${dc.lat}&dropLng=${dc.lng}`);
  }
  function goAgent(e) {
    e.preventDefault();
    if (!agent.trim()) return;
    nav(`/compare?agentQuery=${encodeURIComponent(agent.trim())}`);
  }

  return (
    <>
      {/* ── HERO ─────────────────────────────────────── */}
      <section className="hero">
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:48, alignItems:'center' }}>
            <div style={{ maxWidth:560 }}>
              <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>
                <div className="hero-eyebrow">
                  <Zap size={11}/> AI-powered · Free · No scraping
                </div>
                <h1 className="hero-title">
                  Compare all ride<br/>options. <span>Instantly.</span>
                </h1>
                <p className="hero-subtitle">
                  One screen shows Ola, Uber and Namma Yatri fares side by side. AI agent. Transparent pricing. One-click handoff.
                </p>

                <div className="search-box">
                  <form onSubmit={goCompare}>
                    <div className="search-row">
                      <div style={{ flex:1, position:'relative' }}>
                        <MapPin size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }}/>
                        <input className="input" style={{ paddingLeft:34 }} placeholder="Pickup location"
                          value={pickup} onChange={e=>{setPickup(e.target.value);setPSug(suggest(e.target.value));}} list="p-list" autoComplete="off"/>
                        <datalist id="p-list">{pSug.map(s=><option key={s} value={s}/>)}</datalist>
                      </div>
                      <div style={{ flex:1, position:'relative' }}>
                        <Flag size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }}/>
                        <input className="input" style={{ paddingLeft:34 }} placeholder="Drop location"
                          value={drop} onChange={e=>{setDrop(e.target.value);setDSug(suggest(e.target.value));}} list="d-list" autoComplete="off"/>
                        <datalist id="d-list">{dSug.map(s=><option key={s} value={s}/>)}</datalist>
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width:'100%', marginTop:8, minHeight:40, fontWeight:600 }}>
                      Compare rides
                    </button>
                  </form>

                  <div className="search-divider">or ask the agent</div>

                  <form onSubmit={goAgent} style={{ display:'flex', gap:8 }}>
                    <input className="input" style={{ flex:1 }} placeholder='e.g. "Cheapest auto to the airport at 6 PM"'
                      value={agent} onChange={e=>setAgent(e.target.value)}/>
                    <button type="submit" className="btn btn-primary" style={{ minWidth:60, minHeight:44 }}>Ask</button>
                  </form>
                </div>
              </motion.div>
            </div>

            {/* Demo widget */}
            <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5, delay:0.2 }}
              style={{ display:'flex', justifyContent:'center' }}>
              <LiveDemo/>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── SERVICES STRIP ───────────────────────────── */}
      <FadeIn>
        <div style={{ borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)', background:'var(--bg-secondary)', padding:'14px 0' }}>
          <div className="container" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, flexWrap:'wrap' }}>
            <span style={{ fontSize:12, color:'var(--text-tertiary)', fontWeight:500, marginRight:8 }}>Compares across</span>
            {['Ola','Uber','Namma Yatri'].map(s => (
              <span key={s} style={{ padding:'5px 14px', border:'1px solid var(--border)', borderRadius:999, fontSize:13, fontWeight:500, color:'var(--text-secondary)', background:'var(--surface)' }}>{s}</span>
            ))}
            <span style={{ fontSize:12, color:'var(--text-tertiary)', marginLeft:4 }}>— text marks, no implied partnership</span>
          </div>
        </div>
      </FadeIn>

      {/* ── STATS ────────────────────────────────────── */}
      <FadeIn>
        <div style={{ background:'var(--bg-secondary)', padding:'40px 0' }}>
          <div className="container" style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:0, maxWidth:560, margin:'0 auto', textAlign:'center' }}>
            {[{ n:12480, l:'Rides compared', p:'', s:'' },{ n:48, l:'Avg. saving', p:'₹', s:'' },{ n:3, l:'Services', p:'', s:'' }].map((item,i) => (
              <div key={item.l} style={{ padding:'0 24px', borderRight: i<2 ? '1px solid var(--border)' : 'none' }}>
                <div className="mono" style={{ fontSize:32, fontWeight:700, color:'var(--text)', fontVariantNumeric:'tabular-nums' }}>
                  <Counter to={item.n} prefix={item.p} suffix={item.s}/>
                </div>
                <div style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:4, fontWeight:500 }}>{item.l}</div>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>

      {/* ── HOW IT WORKS ─────────────────────────────── */}
      <section className="section" style={{ background:'var(--bg)' }}>
        <div className="container">
          <FadeIn><div style={{ textAlign:'center', marginBottom:48 }}>
            <div className="section-label">How it works</div>
            <div className="section-title">From question to booking in seconds</div>
          </div></FadeIn>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24 }}>
            {[
              { n:'01', icon:Terminal, t:'Enter your trip', d:'Type pickup and drop, choose ride type, or just ask the agent in plain English.' },
              { n:'02', icon:Sparkles, t:'Agent compares', d:'The AI estimates fares from rate cards, applies surge, and ranks Ola, Uber and Namma Yatri.' },
              { n:'03', icon:ArrowRight, t:'Book with one click', d:'Choose your preferred service. We hand off to their app prefilled.' },
            ].map((s,i) => (
              <FadeIn key={s.n} delay={i*0.1}>
                <div className="card" style={{ padding:'24px', height:'100%' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                    <span className="mono" style={{ fontSize:12, color:'var(--text-tertiary)' }}>{s.n}</span>
                    <div className="feature-icon" style={{ marginBottom:0 }}><s.icon size={16} color="var(--brand)"/></div>
                  </div>
                  <div style={{ fontSize:15, fontWeight:600, color:'var(--text)', marginBottom:8 }}>{s.t}</div>
                  <div style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.6 }}>{s.d}</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────── */}
      <section className="section" style={{ background:'var(--bg-secondary)' }}>
        <div className="container">
          <FadeIn><div style={{ textAlign:'center', marginBottom:48 }}>
            <div className="section-label">Features</div>
            <div className="section-title">Built for real commuters</div>
          </div></FadeIn>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:16 }}>
            {[
              { icon:Sparkles,     t:'AI Agent',              d:'Natural language input. Ask anything about your trip and get a full ranked comparison.' },
              { icon:BarChart2,    t:'Transparent pricing',   d:'Every fare component is shown — base, distance, time, and surge multiplier.' },
              { icon:Shield,       t:'No scraping',           d:'Only published rate cards. No unofficial APIs. Every price labeled "Estimated".' },
              { icon:TrendingDown, t:'Fare insights',         d:'See how fares vary by hour, which service wins cheapest most often, and your savings history.' },
            ].map((f,i) => (
              <FadeIn key={f.t} delay={i*0.07}>
                <div className="card card-hover" style={{ padding:'24px', display:'flex', gap:16 }}>
                  <div className="feature-icon" style={{ flexShrink:0 }}><f.icon size={16} color="var(--brand)"/></div>
                  <div>
                    <div style={{ fontSize:15, fontWeight:600, color:'var(--text)', marginBottom:6 }}>{f.t}</div>
                    <div style={{ fontSize:14, color:'var(--text-secondary)', lineHeight:1.6 }}>{f.d}</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── MANUAL vs RC ─────────────────────────────── */}
      <section className="section" style={{ background:'var(--bg)' }}>
        <div className="container" style={{ maxWidth:800 }}>
          <FadeIn><div style={{ textAlign:'center', marginBottom:40 }}>
            <div className="section-label">Why RideCompare</div>
            <div className="section-title">One screen beats three apps</div>
          </div></FadeIn>
          <FadeIn>
            <div className="card" style={{ overflow:'hidden' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr' }}>
                {[
                  { label:'Without RideCompare', items:['Open Ola, check fare','Open Uber, check fare','Open Namma Yatri, check fare','Compare mentally','Pick one and book'], bad:true },
                  { label:'With RideCompare',    items:['Enter pickup and drop once','See all fares instantly','Agent recommends best option','Confirm and hand off'], bad:false },
                ].map((col,ci) => (
                  <div key={col.label} style={{ padding:24, borderRight: ci===0 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ fontSize:13, fontWeight:600, marginBottom:14, color: col.bad ? 'var(--danger)' : 'var(--success)', display:'flex', alignItems:'center', gap:6 }}>
                      {col.bad ? '✗' : '✓'} {col.label}
                    </div>
                    {col.items.map((item,i) => (
                      <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:8, marginBottom:10 }}>
                        {col.bad
                          ? <span style={{ fontSize:12, color:'var(--danger)', fontWeight:600, minWidth:16, marginTop:1 }}>{i+1}.</span>
                          : <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink:0, marginTop:2 }}/>}
                        <span style={{ fontSize:14, color: col.bad ? 'var(--text-secondary)' : 'var(--text)', lineHeight:1.5 }}>{item}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── SAMPLE COMPARISON ────────────────────────── */}
      <section className="section-sm" style={{ background:'var(--bg-secondary)' }}>
        <div className="container" style={{ maxWidth:600 }}>
          <FadeIn><div style={{ textAlign:'center', marginBottom:28 }}>
            <div className="section-label">Live example</div>
            <div className="section-title" style={{ fontSize:24 }}>MG Road → Koramangala, Auto, 6 PM</div>
          </div></FadeIn>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { n:'Ola',         f:'₹180',min:180,max:220,eta:25,badge:'Fastest',   bc:'badge-blue'  },
              { n:'Uber',        f:'₹165',min:165,max:202,eta:28,badge:'Best Value',bc:'badge-amber' },
              { n:'Namma Yatri', f:'₹170',min:170,max:208,eta:30,badge:null,        bc:'' },
            ].map((r,i) => (
              <FadeIn key={r.n} delay={i*0.08}>
                <div className="card card-hover" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 20px', gap:16 }}>
                  <div>
                    <span style={{ fontSize:15, fontWeight:600, color:'var(--text)' }}>{r.n}</span>
                    {r.badge && <span className={`badge ${r.bc}`} style={{ marginLeft:8 }}>{r.badge}</span>}
                  </div>
                  <div style={{ flex:1, textAlign:'center' }}>
                    <div style={{ fontSize:11, color:'var(--text-tertiary)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:2 }}>Estimated</div>
                    <div className="mono" style={{ fontSize:16, fontWeight:600, color:'var(--text)', fontVariantNumeric:'tabular-nums' }}>₹{r.min}–₹{r.max}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div className="mono" style={{ fontSize:14, fontWeight:500, color:'var(--text-secondary)', fontVariantNumeric:'tabular-nums' }}>{r.eta} min</div>
                    <div style={{ fontSize:11, color:'var(--text-tertiary)', marginTop:2 }}>1.3× surge</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
          <FadeIn>
            <div style={{ textAlign:'center', marginTop:20 }}>
              <button onClick={()=>nav('/compare')} className="btn btn-primary btn-lg">Try with your route →</button>
              <p style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:10 }}>Prices are estimates and may differ from the actual fare in each app.</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────── */}
      <section className="section" style={{ background:'var(--bg)' }}>
        <div className="container" style={{ maxWidth:640 }}>
          <FadeIn><div style={{ textAlign:'center', marginBottom:40 }}>
            <div className="section-label">FAQ</div>
            <div className="section-title">Frequently asked questions</div>
          </div></FadeIn>
          <FadeIn>
            <div>{FAQS.map(f => <FAQ key={f.q} {...f}/>)}</div>
          </FadeIn>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────── */}
      <FadeIn>
        <section style={{ padding:'64px 0', background:'var(--brand)', textAlign:'center' }}>
          <div className="container">
            <div style={{ fontSize:28, fontWeight:700, color:'#fff', marginBottom:12, letterSpacing:'-0.02em' }}>Ready to compare?</div>
            <p style={{ fontSize:16, color:'rgba(255,255,255,0.8)', marginBottom:28 }}>Enter your trip and see all fares in under 3 seconds.</p>
            <button onClick={()=>nav('/compare')} className="btn btn-lg"
              style={{ background:'#fff', color:'var(--brand)', border:'none', fontWeight:700 }}>
              Start comparing →
            </button>
          </div>
        </section>
      </FadeIn>
    </>
  );
}
