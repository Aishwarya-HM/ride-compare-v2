import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchHistory } from '../lib/api.js';
import { Search, Download, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

function fmt(iso) { return new Date(iso).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}); }
function cheapest(results) {
  const a=(results||[]).filter(r=>r.available);
  return a.length ? a.reduce((m,r)=>r.fare<m.fare?r:m,a[0]) : null;
}

export default function HistoryPage() {
  const nav = useNavigate();
  const [data, setData]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const LIMIT = 20;

  async function load(p=page, s=search) {
    setLoading(true);
    try {
      const res = await fetchHistory({ page:p, limit:LIMIT, search:s });
      setData(res.data||[]); setTotal(res.total||0);
    } catch(e) { setError(e.message); }
    setLoading(false);
  }

  useEffect(()=>{ load(); },[]);

  function handleSearch(e) { e.preventDefault(); setPage(1); load(1, search); }

  function exportCsv() {
    const rows = [['Date','Pickup','Drop','Ride Type','Cheapest Service','Est. Fare','Recommendation']];
    data.forEach(r => {
      const c = cheapest(r.results);
      rows.push([fmt(r.created_at), r.pickup, r.drop_addr, r.ride_type, c?.displayName||'', c?`₹${c.fareMin}-₹${c.fareMax}`:'', r.agent_recommendation||'']);
    });
    const csv = rows.map(r=>r.map(v=>`"${v}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    a.download = 'ridecompare-history.csv'; a.click();
  }

  const totalPages = Math.ceil(total/LIMIT);

  const RIDE_LABELS = {auto:'Auto',cabMini:'Cab Mini',cabSedan:'Cab Sedan',bike:'Bike'};

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Search History</h1>
        <div className="flex gap-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input className="input-field pl-9 w-56" placeholder="Search pickup or drop…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
            <button type="submit" className="btn-secondary text-sm">Search</button>
          </form>
          <button onClick={exportCsv} className="btn-secondary text-sm flex items-center gap-1.5"><Download size={15}/>Export CSV</button>
        </div>
      </div>

      {error && <div className="card p-4 bg-red-50 dark:bg-red-900/10 text-red-600 text-sm mb-4">{error}</div>}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>{['Date/Time','Pickup → Drop','Ride Type','Cheapest','Agent Rec.',''].map(h=>(
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                [...Array(5)].map((_,i)=>(
                  <tr key={i}>{[...Array(6)].map((_,j)=>(
                    <td key={j} className="px-4 py-3"><div className="skeleton h-4 w-24 rounded"/></td>
                  ))}</tr>
                ))
              ) : data.length===0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">No searches yet. <button onClick={()=>nav('/compare')} className="text-accent-600 hover:underline">Compare rides</button> to build history.</td></tr>
              ) : data.map(row => {
                const c = cheapest(row.results);
                return (
                  <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500 dark:text-gray-400 text-xs">{fmt(row.created_at)}</td>
                    <td className="px-4 py-3 max-w-[220px]">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{row.pickup}</p>
                      <p className="text-xs text-gray-400 truncate">{row.drop_addr}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{RIDE_LABELS[row.ride_type]||row.ride_type}</td>
                    <td className="px-4 py-3">
                      {c ? <><p className="font-medium text-gray-900 dark:text-white">{c.displayName}</p><p className="text-xs text-gray-400"><span className="badge badge-estimated mr-1">Est.</span>₹{c.fareMin}–₹{c.fareMax}</p></> : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 capitalize">{row.agent_recommendation||'—'}</td>
                    <td className="px-4 py-3">
                      <button onClick={()=>nav(`/compare?pickup=${encodeURIComponent(row.pickup)}&drop=${encodeURIComponent(row.drop_addr)}&rideType=${row.ride_type}`)}
                        className="btn-ghost text-xs flex items-center gap-1 min-h-[36px] text-accent-600 dark:text-accent-400">
                        <RotateCcw size={12}/>Re-run
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-400">{total} results · Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <button disabled={page<=1} onClick={()=>{setPage(p=>p-1);load(page-1);}} className="btn-ghost p-2 min-w-[36px] min-h-[36px]"><ChevronLeft size={16}/></button>
              <button disabled={page>=totalPages} onClick={()=>{setPage(p=>p+1);load(page+1);}} className="btn-ghost p-2 min-w-[36px] min-h-[36px]"><ChevronRight size={16}/></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
