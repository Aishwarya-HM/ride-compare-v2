import { useState, useEffect, Suspense, lazy } from 'react';
import { useSearchParams } from 'react-router-dom';
import TripForm from '../components/compare/TripForm.jsx';
import RideTypeSelector from '../components/compare/RideTypeSelector.jsx';
import RainToggle from '../components/compare/RainToggle.jsx';
import AgentChat from '../components/compare/AgentChat.jsx';
import AgentTimeline from '../components/compare/AgentTimeline.jsx';
import RecommendationBanner from '../components/compare/RecommendationBanner.jsx';
import SortToggle from '../components/compare/SortToggle.jsx';
import ResultCard from '../components/compare/ResultCard.jsx';
import ResultCardSkeleton from '../components/compare/ResultCardSkeleton.jsx';
import BookingConfirmModal from '../components/compare/BookingConfirmModal.jsx';
import { postCompare, streamAgent } from '../lib/api.js';
import { getCoords } from '../lib/places.js';

const RouteMap = lazy(() => import('../components/compare/RouteMap.jsx'));

function sortResults(results, by) {
  const a = results.filter(r=>r.available), na = results.filter(r=>!r.available);
  const sorted = [...a].sort((x,y) => {
    if (by==='cheapest') return x.fare-y.fare || x.service.localeCompare(y.service);
    if (by==='fastest')  return x.eta-y.eta   || x.service.localeCompare(y.service);
    const fares=[...a.map(r=>r.fare)], etas=[...a.map(r=>r.eta)];
    const mn=v=>Math.min(...v), mx=v=>Math.max(...v);
    const nf=(v,vals)=>mx(vals)===mn(vals)?0:(v-mn(vals))/(mx(vals)-mn(vals));
    return (0.6*nf(x.fare,fares)+0.4*nf(x.eta,etas)) - (0.6*nf(y.fare,fares)+0.4*nf(y.eta,etas));
  });
  return [...sorted, ...na];
}

export default function ComparePage() {
  const [sp] = useSearchParams();
  const [rideType, setRideType] = useState(sp.get('rideType')||'auto');
  const [rain, setRain]         = useState(false);
  const [sortBy, setSortBy]     = useState('bestValue');
  const [status, setStatus]     = useState('idle');
  const [results, setResults]   = useState([]);
  const [rec, setRec]           = useState(null);
  const [agentSteps, setSteps]  = useState([]);
  const [modal, setModal]       = useState(null);
  const [tripCoords, setCoords] = useState(null);
  const [addresses, setAddresses] = useState({ pickup:'', drop:'' });
  const [errorMsg, setError]    = useState('');

  // Auto-run from URL params
  useEffect(() => {
    const pu = sp.get('pickup'), dr = sp.get('drop'), rt = sp.get('rideType');
    if (pu && dr) runCompare({ pickupAddress:pu, dropAddress:dr, pickupLat:+sp.get('pickupLat')||12.9716, pickupLng:+sp.get('pickupLng')||77.5946, dropLat:+sp.get('dropLat')||12.9352, dropLng:+sp.get('dropLng')||77.6245 }, rt||'auto');
  }, []);

  async function runCompare(formData, rt=rideType, rainOn=rain) {
    setStatus('loading'); setError(''); setRec(null); setSteps([]);
    setAddresses({ pickup: formData.pickupAddress, drop: formData.dropAddress });
    setCoords({ pickupLat:formData.pickupLat, pickupLng:formData.pickupLng, dropLat:formData.dropLat, dropLng:formData.dropLng });
    try {
      const data = await postCompare({ ...formData, rideType:rt, rainToggle:rainOn, timestamp:new Date().toISOString() });
      setResults(data.results);
      const best = data.results.find(r=>r.badges?.includes('Best Value'));
      if (best) setRec({ recommendation:best.displayName, reason:'', saving:0 });
      setStatus('success');
    } catch(e) { setError(e.message); setStatus('error'); }
  }

  function runAgent(query) {
    setStatus('loading'); setSteps([]); setError(''); setRec(null);
    const cancel = streamAgent(query, 'anon', ev => {
      if (ev.type==='step_start') setSteps(s=>[...s,{ tool:ev.tool, status:'running' }]);
      if (ev.type==='step_done')  setSteps(s=>s.map(x=>x.tool===ev.tool&&x.status==='running'?{...x,status:'done',durationMs:ev.durationMs}:x));
      if (ev.type==='step_error') setSteps(s=>s.map(x=>x.tool===ev.tool&&x.status==='running'?{...x,status:'error',summary:ev.error}:x));
      if (ev.type==='done') {
        setResults(ev.results||[]);
        setRec({ recommendation:ev.recommendedDisplay, reason:ev.reason, saving:ev.saving||0 });
        setAddresses({ pickup:ev.places?.pickupAddress||'', drop:ev.places?.dropAddress||'' });
        if (ev.places) setCoords({ pickupLat:ev.places.pickupCoords.lat, pickupLng:ev.places.pickupCoords.lng, dropLat:ev.places.dropCoords.lat, dropLng:ev.places.dropCoords.lng });
        setStatus('success');
      }
      if (ev.type==='error') { setError(ev.error); setStatus('error'); }
    });
    return cancel;
  }

  const sorted = sortResults(results, sortBy);
  const mapPickup = tripCoords ? { lat:tripCoords.pickupLat, lng:tripCoords.pickupLng } : null;
  const mapDrop   = tripCoords ? { lat:tripCoords.dropLat,   lng:tripCoords.dropLng   } : null;

  return (
    <div className="container py-6">
      <div className="flex gap-6 items-start" style={{ minHeight:'calc(100vh - 160px)' }}>

        {/* LEFT PANEL — 40% */}
        <div className="w-full lg:w-[40%] flex-shrink-0 space-y-5">
          <div className="card p-5 space-y-5">
            <TripForm onSubmit={d=>runCompare(d)} loading={status==='loading'}
              initialValues={{ pickup:addresses.pickup||sp.get('pickup')||'', drop:addresses.drop||sp.get('drop')||'' }}/>
            <RideTypeSelector value={rideType} onChange={v=>{setRideType(v); setResults([]); setRec(null);}}/>
            <RainToggle value={rain} onChange={setRain}/>
          </div>

          <div className="card p-5">
            <AgentChat onQuery={runAgent} loading={status==='loading'}/>
          </div>

          {agentSteps.length>0 && (
            <div className="card p-5">
              <AgentTimeline steps={agentSteps}/>
            </div>
          )}
        </div>

        {/* RIGHT PANEL — 60% */}
        <div className="hidden lg:flex flex-col flex-1 gap-5">
          {/* Map */}
          <div className="h-64 xl:h-80 w-full rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800">
            <Suspense fallback={<div className="h-full skeleton rounded-xl"/>}>
              <RouteMap pickup={mapPickup} drop={mapDrop}/>
            </Suspense>
          </div>

          {/* Results */}
          <div className="space-y-4">
            {rec && <RecommendationBanner {...rec}/>}

            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                {status==='success' ? `${results.filter(r=>r.available).length} services available` : 'Comparison Results'}
              </h2>
              {status==='success' && <SortToggle value={sortBy} onChange={setSortBy}/>}
            </div>

            {status==='loading' && <>{[1,2,3].map(i=><ResultCardSkeleton key={i}/>)}</>}

            {status==='error' && (
              <div className="card p-5 bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
                <p className="text-red-600 dark:text-red-400 text-sm mb-3">⚠ {errorMsg||'Something went wrong.'}</p>
                <button onClick={()=>setStatus('idle')} className="btn-secondary text-sm">Dismiss</button>
              </div>
            )}

            {status==='success' && sorted.map(r=>(
              <ResultCard key={r.service} result={r} onBook={setModal}/>
            ))}

            {status==='idle' && (
              <div className="card p-10 text-center">
                <p className="text-gray-400 text-sm">Enter a trip above to compare fares across Ola, Uber and Namma Yatri.</p>
              </div>
            )}

            {status==='success' && (
              <p className="text-xs text-center text-gray-400 py-2">
                Prices are estimates and may differ from the actual fare in each app.
              </p>
            )}
          </div>
        </div>

        {/* Mobile results (stacked below form) */}
        {status!=='idle' && (
          <div className="lg:hidden w-full space-y-4">
            {rec && <RecommendationBanner {...rec}/>}
            {status==='loading' && [1,2,3].map(i=><ResultCardSkeleton key={i}/>)}
            {status==='success' && sorted.map(r=><ResultCard key={r.service} result={r} onBook={setModal}/>)}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {modal && (
        <BookingConfirmModal result={modal} tripCoords={tripCoords}
          pickupAddress={addresses.pickup} dropAddress={addresses.drop}
          onClose={()=>setModal(null)}/>
      )}
    </div>
  );
}
