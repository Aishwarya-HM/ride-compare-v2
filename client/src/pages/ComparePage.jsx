import { useState, useEffect, Suspense, lazy } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Flag, Navigation, Zap, CloudRain, Terminal, CheckCircle2, XCircle,
         Loader2, ChevronDown, ChevronUp, Sparkles, ExternalLink, RotateCcw, Clock, AlertCircle } from 'lucide-react';
import ResultCard from '../components/compare/ResultCard.jsx';
import BookingConfirmModal from '../components/compare/BookingConfirmModal.jsx';
import CommandPalette from '../components/compare/CommandPalette.jsx';
import { postCompare, streamAgent } from '../lib/api.js';
import { suggest, getCoords } from '../lib/places.js';

const RouteMap = lazy(() => import('../components/compare/RouteMap.jsx'));

const RIDE_TYPES = [
  { k:'auto', l:'Auto' }, { k:'cabMini', l:'Cab Mini' },
  { k:'cabSedan', l:'Cab Sedan' }, { k:'bike', l:'Bike' },
];
const TOOL_LABEL = {
  parse_request:'Parsing request', resolve_places:'Resolving places',
  get_route:'Calculating route', estimate_fares:'Estimating fares',
  rank_options:'Ranking options', explain_recommendation:'Building recommendation',
};

function sortResults(results, by) {
  const a = results.filter(r=>r.available), na = results.filter(r=>!r.available);
  const mn=arr=>Math.min(...arr), mx=arr=>Math.max(...arr);
  const sorted = [...a].sort((x,y) => {
    if (by==='cheapest') return x.fare-y.fare || x.service.localeCompare(y.service);
    if (by==='fastest')  return x.eta-y.eta   || x.service.localeCompare(y.service);
    const fares=a.map(r=>r.fare), etas=a.map(r=>r.eta);
    const nf=(v,vals)=>mx(vals)===mn(vals)?0:(v-mn(vals))/(mx(vals)-mn(vals));
    return (0.6*nf(x.fare,fares)+0.4*nf(x.eta,etas))-(0.6*nf(y.fare,fares)+0.4*nf(y.eta,etas));
  });
  return [...sorted, ...na];
}

/* ── Skeleton card ───────────────────────────────── */
function CardSkeleton() {
  return (
    <div className="card" style={{ padding:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16 }}>
        <div className="skeleton" style={{ height:18, width:100 }}/>
        <div className="skeleton" style={{ height:18, width:60, borderRadius:999 }}/>
      </div>
      <div className="skeleton" style={{ height:28, width:160, marginBottom:12 }}/>
      <div className="skeleton" style={{ height:4, width:'100%', marginBottom:16 }}/>
      <div className="skeleton" style={{ height:40, width:'100%', borderRadius:'var(--radius)' }}/>
    </div>
  );
}

/* ── Section label ───────────────────────────────── */
function SectionLabel({ children }) {
  return <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--text-tertiary)', marginBottom:8 }}>{children}</div>;
}

/* ══════════════════════════════════════════════════
   COMPARE PAGE
══════════════════════════════════════════════════ */
export default function ComparePage() {
  const [sp] = useSearchParams();
  const [pickup,  setPickup] = useState(sp.get('pickup')||'');
  const [drop,    setDrop]   = useState(sp.get('drop')||'');
  const [pErr,    setPErr]   = useState('');
  const [dErr,    setDErr]   = useState('');
  const [geoMsg,  setGeoMsg] = useState('');
  const [pSug,    setPSug]   = useState([]);
  const [dSug,    setDSug]   = useState([]);
  const [rideType,setRT]     = useState(sp.get('rideType')||'auto');
  const [rain,    setRain]   = useState(false);
  const [sortBy,  setSort]   = useState('bestValue');
  const [agentQ,  setAgentQ] = useState('');
  const [status,  setStatus] = useState('idle');
  const [results, setResults]= useState([]);
  const [rec,     setRec]    = useState(null);
  const [steps,   setSteps]  = useState([]);
  const [modal,   setModal]  = useState(null);
  const [coords,  setCoords] = useState(null);
  const [addrs,   setAddrs]  = useState({ pickup:'', drop:'' });
  const [err,     setErr]    = useState('');
  const [palOpen, setPalOpen]= useState(false);
  const [palQ,    setPalQ]   = useState('');

  // Cmd+K
  useEffect(() => {
    const fn = e => { if ((e.metaKey||e.ctrlKey) && e.key==='k') { e.preventDefault(); setPalOpen(o=>!o); } };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);

  // Auto-run from URL
  useEffect(() => {
    const ag = sp.get('agentQuery');
    if (ag) { runAgent(ag); return; }
    const pu=sp.get('pickup'), dr=sp.get('drop');
    if (pu && dr) runCompare({ pickupAddress:pu, dropAddress:dr, pickupLat:+sp.get('pickupLat')||12.9716, pickupLng:+sp.get('pickupLng')||77.5946, dropLat:+sp.get('dropLat')||12.9352, dropLng:+sp.get('dropLng')||77.6245 }, sp.get('rideType')||'auto');
  }, []);

  function handleGeo() {
    if (!navigator.geolocation) return setGeoMsg('Geolocation not supported.');
    setGeoMsg('Requesting location…');
    const timer = setTimeout(() => setGeoMsg('Timed out. Please type your pickup.'), 10000);
    navigator.geolocation.getCurrentPosition(
      p => { clearTimeout(timer); setPickup(`${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`); setGeoMsg(''); },
      ()  => { clearTimeout(timer); setGeoMsg('Location denied. Please type your pickup.'); },
      { timeout:10000 }
    );
  }

  async function runCompare(fd, rt=rideType, rainOn=rain) {
    if (!fd.pickupAddress.trim()) { setPErr('Pickup is required'); return; }
    if (!fd.dropAddress.trim())   { setDErr('Drop is required');   return; }
    setStatus('loading'); setErr(''); setRec(null); setSteps([]);
    setAddrs({ pickup:fd.pickupAddress, drop:fd.dropAddress });
    setCoords({ pickupLat:fd.pickupLat, pickupLng:fd.pickupLng, dropLat:fd.dropLat, dropLng:fd.dropLng });
    try {
      const data = await postCompare({ ...fd, rideType:rt, rainToggle:rainOn, timestamp:new Date().toISOString() });
      setResults(data.results);
      const best = data.results.find(r=>r.badges?.includes('Best Value')) || data.results.filter(r=>r.available)[0];
      if (best) setRec({ name:best.displayName, reason:'', saving: data.results.filter(r=>r.available).length>1 ? Math.round(Math.max(...data.results.filter(r=>r.available).map(r=>r.fare)) - best.fare) : 0 });
      setStatus('success');
    } catch(e) { setErr(e.message); setStatus('error'); }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!pickup.trim()) { setPErr('Pickup is required'); return; }
    if (!drop.trim())   { setDErr('Drop is required');   return; }
    const pc=getCoords(pickup), dc=getCoords(drop);
    runCompare({ pickupAddress:pickup, dropAddress:drop, pickupLat:pc.lat, pickupLng:pc.lng, dropLat:dc.lat, dropLng:dc.lng });
  }

  function runAgent(q) {
    if (!q.trim()) return;
    setStatus('loading'); setSteps([]); setErr(''); setRec(null);
    streamAgent(q, 'anon', ev => {
      if (ev.type==='step_start') setSteps(s=>[...s,{ tool:ev.tool, status:'running' }]);
      if (ev.type==='step_done')  setSteps(s=>s.map(x=>x.tool===ev.tool&&x.status==='running'?{...x,status:'done',ms:ev.durationMs}:x));
      if (ev.type==='step_error') setSteps(s=>s.map(x=>x.tool===ev.tool&&x.status==='running'?{...x,status:'error'}:x));
      if (ev.type==='done') {
        setResults(ev.results||[]); setStatus('success');
        if (ev.recommendedDisplay) setRec({ name:ev.recommendedDisplay, reason:ev.reason, saving:ev.saving||0 });
        if (ev.places) { setAddrs({ pickup:ev.places.pickupAddress, drop:ev.places.dropAddress }); setCoords({ pickupLat:ev.places.pickupCoords.lat, pickupLng:ev.places.pickupCoords.lng, dropLat:ev.places.dropCoords.lat, dropLng:ev.places.dropCoords.lng }); }
      }
      if (ev.type==='error') { setErr(ev.error); setStatus('error'); }
    });
  }

  function handlePalette(action) {
    if (action.startsWith('rideType:')) { setRT(action.split(':')[1]); setResults([]); setRec(null); }
    if (action==='toggle:rain') setRain(r=>!r);
    if (action.startsWith('place:')) { const p=action.slice(6); if(!pickup) setPickup(p); else setDrop(p); }
    setPalOpen(false);
  }

  const sorted    = sortResults(results, sortBy);
  const avail     = sorted.filter(r=>r.available);
  const globalMin = avail.length ? Math.min(...avail.map(r=>r.fareMin)) : 0;
  const globalMax = avail.length ? Math.max(...avail.map(r=>r.fareMax)) : 1;
  const mapP = coords ? { lat:coords.pickupLat, lng:coords.pickupLng } : null;
  const mapD = coords ? { lat:coords.dropLat,   lng:coords.dropLng   } : null;

  /* ── LEFT PANEL ─────────────────────────────────── */
  const Left = (
    <div style={{ padding:20, display:'flex', flexDirection:'column', gap:16, height:'100%', overflowY:'auto' }}>

      {/* Trip form */}
      <div>
        <SectionLabel>Your trip</SectionLabel>
        <form onSubmit={handleFormSubmit} style={{ display:'flex', flexDirection:'column', gap:8 }}>
          <div>
            <div style={{ position:'relative', display:'flex', gap:6 }}>
              <div style={{ position:'relative', flex:1 }}>
                <MapPin size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }}/>
                <input className={`input${pErr?' error':''}`} style={{ paddingLeft:34 }} placeholder="Pickup"
                  value={pickup} onChange={e=>{setPickup(e.target.value);setPErr('');setPSug(suggest(e.target.value));}} list="cl-p" autoComplete="off"/>
                <datalist id="cl-p">{pSug.map(s=><option key={s} value={s}/>)}</datalist>
              </div>
              <button type="button" onClick={handleGeo} className="btn btn-secondary btn-icon" title="Use my location"><Navigation size={14}/></button>
            </div>
            {pErr  && <div style={{ fontSize:12, color:'var(--danger)', marginTop:4 }}>{pErr}</div>}
            {geoMsg && <div style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:4 }}>{geoMsg}</div>}
          </div>
          <div>
            <div style={{ position:'relative' }}>
              <Flag size={14} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }}/>
              <input className={`input${dErr?' error':''}`} style={{ paddingLeft:34 }} placeholder="Drop"
                value={drop} onChange={e=>{setDrop(e.target.value);setDErr('');setDSug(suggest(e.target.value));}} list="cl-d" autoComplete="off"/>
              <datalist id="cl-d">{dSug.map(s=><option key={s} value={s}/>)}</datalist>
            </div>
            {dErr && <div style={{ fontSize:12, color:'var(--danger)', marginTop:4 }}>{dErr}</div>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={status==='loading'} style={{ fontWeight:600 }}>
            {status==='loading' ? <><Loader2 size={14} className="animate-spin"/>Comparing…</> : 'Compare rides'}
          </button>
        </form>
      </div>

      {/* Ride type */}
      <div>
        <SectionLabel>Ride type</SectionLabel>
        <div className="ride-pills">
          {RIDE_TYPES.map(t => (
            <button key={t.k} className={`ride-pill${rideType===t.k?' active':''}`}
              onClick={() => { setRT(t.k); if(status==='success'){setResults([]); setRec(null); setStatus('idle');} }}>
              {t.l}
            </button>
          ))}
        </div>
      </div>

      {/* Rain toggle */}
      <div style={{ background:'var(--bg-secondary)', borderRadius:'var(--radius)', padding:'2px 10px' }}>
        <div className="toggle-row">
          <label className="toggle-label" htmlFor="rain-toggle" style={{ cursor:'pointer' }}>
            <CloudRain size={15} color={rain?'var(--brand)':'var(--text-tertiary)'}/>
            Rain (+0.2× surge)
          </label>
          <label className="toggle-switch">
            <input id="rain-toggle" type="checkbox" checked={rain} onChange={e=>setRain(e.target.checked)}/>
            <div className="toggle-track"/>
            <div className="toggle-thumb"/>
          </label>
        </div>
      </div>

      {/* Agent */}
      <div>
        <SectionLabel>Ask the agent</SectionLabel>
        <div style={{ display:'flex', gap:6 }}>
          <div style={{ position:'relative', flex:1 }}>
            <Terminal size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-tertiary)', pointerEvents:'none' }}/>
            <input className="input" style={{ paddingLeft:30, fontSize:13 }}
              placeholder='e.g. "Cheapest auto at 6 PM"'
              value={agentQ} onChange={e=>setAgentQ(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&runAgent(agentQ)}
              disabled={status==='loading'}/>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={()=>runAgent(agentQ)} disabled={status==='loading'||!agentQ.trim()}>
            Ask
          </button>
        </div>
      </div>

      {/* Timeline */}
      {steps.length > 0 && (
        <div>
          <SectionLabel>Agent activity</SectionLabel>
          <div style={{ maxHeight:200, overflowY:'auto' }}>
            {steps.map((s,i) => (
              <div key={i} className="agent-step">
                <div className={`step-icon${s.status==='done'?' done':s.status==='active'?' active':s.status==='error'?' error':''}`}>
                  {s.status==='done'  && <CheckCircle2 size={11} color="var(--success)"/>}
                  {s.status==='running'&& <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:0.8, ease:'linear' }}><Zap size={10} color="var(--brand)"/></motion.div>}
                  {s.status==='error' && <XCircle size={11} color="var(--danger)"/>}
                </div>
                <div>
                  <div className="step-label">{TOOL_LABEL[s.tool]||s.tool}</div>
                  {s.ms && <div className="step-meta">{s.ms}ms</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ fontSize:12, color:'var(--text-tertiary)', marginTop:'auto', paddingTop:8, borderTop:'1px solid var(--border)', display:'flex', alignItems:'center', gap:4 }}>
        <span>Press</span>
        <kbd style={{ padding:'1px 6px', background:'var(--bg-tertiary)', border:'1px solid var(--border)', borderRadius:4, fontSize:11, fontFamily:'monospace' }}>Ctrl+K</kbd>
        <span>for commands</span>
      </div>
    </div>
  );

  /* ── RIGHT PANEL ────────────────────────────────── */
  const Right = (
    <div style={{ padding:20, display:'flex', flexDirection:'column', gap:16, height:'100%', overflowY:'auto' }}>

      {/* Map */}
      <div className="map-wrap" style={{ height:240, flexShrink:0 }}>
        <Suspense fallback={<div className="skeleton" style={{ height:'100%', borderRadius:'var(--radius-lg)' }}/>}>
          <RouteMap pickup={mapP} drop={mapD}/>
        </Suspense>
      </div>

      {/* Recommendation */}
      {rec && (
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="rec-banner">
          <Sparkles size={16} color="var(--brand)" style={{ flexShrink:0, marginTop:1 }}/>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:2 }}>
              Agent recommends: {rec.name}
              {rec.saving > 0 && <span style={{ marginLeft:8, fontSize:12, fontWeight:400, color:'var(--success)' }}>· saves ₹{rec.saving}</span>}
            </div>
            {rec.reason && <div style={{ fontSize:13, color:'var(--text-secondary)', lineHeight:1.5 }}>{rec.reason}</div>}
          </div>
        </motion.div>
      )}

      {/* Sort + header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
        <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>
          {status==='success' ? `${avail.length} service${avail.length!==1?'s':''} found` : 'Results'}
        </div>
        {status==='success' && (
          <div style={{ display:'flex', gap:4 }}>
            {[{k:'bestValue',l:'Best Value'},{k:'cheapest',l:'Cheapest'},{k:'fastest',l:'Fastest'}].map(o => (
              <button key={o.k} onClick={()=>setSort(o.k)}
                className={`btn btn-sm ${sortBy===o.k?'btn-primary':'btn-secondary'}`}
                style={{ minHeight:32, fontSize:12, padding:'0 10px' }}>
                {o.l}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {status==='loading' && [1,2,3].map(i=><CardSkeleton key={i}/>)}

      {/* Error */}
      {status==='error' && (
        <div style={{ padding:'16px', background:'var(--danger-bg)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', display:'flex', gap:10, alignItems:'flex-start' }}>
          <AlertCircle size={16} color="var(--danger)" style={{ flexShrink:0, marginTop:1 }}/>
          <div>
            <div style={{ fontSize:14, fontWeight:500, color:'var(--danger)' }}>Something went wrong</div>
            <div style={{ fontSize:13, color:'var(--text-secondary)', marginTop:2 }}>{err}</div>
            <button className="btn btn-sm btn-secondary" style={{ marginTop:10, minHeight:32 }} onClick={()=>setStatus('idle')}>Dismiss</button>
          </div>
        </div>
      )}

      {/* Cards */}
      {status==='success' && sorted.map((r,i) => (
        <ResultCard key={r.service} result={r} rideType={rideType} onBook={setModal}
          globalMin={globalMin} globalMax={globalMax} index={i}/>
      ))}

      {/* Idle */}
      {status==='idle' && (
        <div className="empty-state">
          <div className="empty-icon"><Zap size={20} color="var(--text-tertiary)"/></div>
          <div style={{ fontSize:15, fontWeight:500, color:'var(--text)' }}>Enter a trip to compare</div>
          <div style={{ fontSize:14, color:'var(--text-secondary)' }}>Fill in pickup and drop, or ask the agent.</div>
        </div>
      )}

      {/* Disclaimer */}
      {status==='success' && (
        <div style={{ fontSize:12, color:'var(--text-tertiary)', textAlign:'center', paddingBottom:4 }}>
          Prices are estimates and may differ from the actual fare in each app.
        </div>
      )}

      {/* Sticky best bar */}
      {status==='success' && avail.length > 0 && (
        <motion.div initial={{ y:40, opacity:0 }} animate={{ y:0, opacity:1 }} className="sticky-bar">
          <div>
            <div style={{ fontSize:12, color:'var(--text-tertiary)' }}>Best option</div>
            <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>
              {avail[0].displayName} — <span className="mono" style={{ fontVariantNumeric:'tabular-nums' }}>₹{avail[0].fareMin}–₹{avail[0].fareMax}</span>
            </div>
          </div>
          <button onClick={()=>setModal(avail[0])} className="btn btn-primary btn-sm" style={{ gap:5, minHeight:36 }}>
            <ExternalLink size={13}/> Book
          </button>
        </motion.div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop: resizable */}
      <div className="workspace" style={{ display:'none' }} id="desktop-workspace">
        <PanelGroup direction="horizontal" autoSaveId="compare-v2">
          <Panel defaultSize={36} minSize={28} maxSize={52}>
            {Left}
          </Panel>
          <PanelResizeHandle className="resize-handle"/>
          <Panel defaultSize={64} minSize={48}>
            {Right}
          </Panel>
        </PanelGroup>
      </div>

      {/* Always show — fix visibility with inline style */}
      <div style={{ display:'flex', height:'calc(100vh - 60px)', overflow:'hidden' }}>
        <PanelGroup direction="horizontal" autoSaveId="compare-v2-main">
          <Panel defaultSize={36} minSize={26} maxSize={52} style={{ overflow:'hidden' }}>
            {Left}
          </Panel>
          <PanelResizeHandle style={{ width:1, background:'var(--border)', cursor:'col-resize', flexShrink:0, transition:'background 150ms' }}
            onDragging={d => { document.getElementById('resize-h')?.setAttribute('style', d ? 'background:var(--brand)' : 'background:var(--border)') }}/>
          <Panel defaultSize={64} minSize={48} style={{ overflow:'hidden' }}>
            {Right}
          </Panel>
        </PanelGroup>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <BookingConfirmModal result={modal} tripCoords={coords}
            pickupAddress={addrs.pickup} dropAddress={addrs.drop}
            onClose={()=>setModal(null)}/>
        )}
      </AnimatePresence>

      <CommandPalette open={palOpen} onClose={()=>{setPalOpen(false);setPalQ('');}}
        onAction={handlePalette} query={palQ} setQuery={setPalQ}/>
    </>
  );
}
