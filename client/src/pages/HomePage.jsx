import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Flag, Zap, Shield, BarChart2, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { suggest } from '../lib/places.js';
import { getCoords } from '../lib/places.js';

const SAMPLE = [
  { service:'ola', displayName:'Ola', emoji:'🟡', fareMin:180, fareMax:220, eta:25, surge:1.3, badges:['Fastest'] },
  { service:'uber', displayName:'Uber', emoji:'⚫', fareMin:165, fareMax:202, eta:28, surge:1.3, badges:['Best Value','Cheapest'] },
  { service:'nammaYatri', displayName:'Namma Yatri', emoji:'🟢', fareMin:170, fareMax:208, eta:30, surge:1.3, badges:[] },
];

const STEPS = [
  { n:'1', title:'Enter your trip', desc:'Type pickup and drop locations, choose ride type. Or just ask the agent in plain English.' },
  { n:'2', title:'Agent compares all services', desc:'The AI agent estimates fares from transparent rate cards, applies surge, and ranks options.' },
  { n:'3', title:'Book with one click', desc:'Pick your preferred service. We hand off to their app with everything prefilled.' },
];

const FEATURES = [
  { icon:Zap, title:'AI Agent', desc:'Natural language. Ask "cheapest auto to the airport at 6 PM" and get a full comparison.' },
  { icon:BarChart2, title:'Transparent fare breakdown', desc:'See exactly how the fare is calculated — base, distance, time, and surge.' },
  { icon:ArrowRight, title:'One-click handoff', desc:'Book button opens the service app prefilled. No re-entering pickup and drop.' },
  { icon:Shield, title:'No scraping, no guessing', desc:'All fares come from published rate cards. Every price shows an "Estimated" label.' },
];

const FAQS = [
  { q:'Are the fares accurate?', a:'Fares are estimates based on published rate cards. Actual fares may vary due to live surge, tolls, or service changes. Every price shows an "Estimated" label.' },
  { q:'Does RideCompare book rides directly?', a:'No. Clicking Book opens the service app or website with your trip prefilled. The final booking and payment happen there.' },
  { q:'What is surge pricing?', a:'During peak hours (8–10 AM and 5–9 PM on weekdays) or on weekends, a surge multiplier is applied to the base fare. You can also toggle Rain to add +0.2× surge.' },
  { q:'Which services are supported?', a:'Currently Ola, Uber, and Namma Yatri in Bengaluru.' },
  { q:'Is my location stored?', a:'Location is used only after you click "Use my location", and only to fill the pickup field. No personal data is stored.' },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 dark:border-gray-800">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex justify-between items-center py-4 text-left font-medium text-gray-800 dark:text-gray-200 hover:text-accent-600 dark:hover:text-accent-400 transition-colors min-h-[44px]">
        {q}
        {open ? <ChevronUp size={18} className="flex-shrink-0 text-gray-400"/> : <ChevronDown size={18} className="flex-shrink-0 text-gray-400"/>}
      </button>
      {open && <p className="pb-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{a}</p>}
    </div>
  );
}

export default function HomePage() {
  const nav = useNavigate();
  const [pickup, setPickup] = useState('');
  const [drop,   setDrop]   = useState('');
  const [pSug,   setPSug]   = useState([]);
  const [dSug,   setDSug]   = useState([]);
  const [agent,  setAgent]  = useState('');

  function handleCompare(e) {
    e.preventDefault();
    if (!pickup || !drop) return;
    const pc = getCoords(pickup), dc = getCoords(drop);
    nav(`/compare?pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}&pickupLat=${pc.lat}&pickupLng=${pc.lng}&dropLat=${dc.lat}&dropLng=${dc.lng}`);
  }

  function handleAgent(e) {
    e.preventDefault();
    if (!agent.trim()) return;
    nav(`/compare?agentQuery=${encodeURIComponent(agent.trim())}`);
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-accent-50/30 to-white dark:from-gray-950 dark:via-accent-900/10 dark:to-gray-950 py-20 md:py-28">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 bg-accent-50 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Zap size={12}/> AI-powered · No scraping · Free
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
            Compare Ola, Uber and<br className="hidden md:block"/> Namma Yatri in seconds
          </h1>
          <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto mb-10">
            Save time and money. See all estimated fares side by side. Book with one click.
          </p>

          {/* Search bar */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 p-5 max-w-2xl mx-auto">
            <form onSubmit={handleCompare} className="flex flex-col md:flex-row gap-3 mb-3">
              <div className="relative flex-1">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input className="input-field pl-9" placeholder="Pickup location" value={pickup}
                  onChange={e=>{setPickup(e.target.value);setPSug(suggest(e.target.value));}} list="h-pickup-list"/>
                <datalist id="h-pickup-list">{pSug.map(s=><option key={s} value={s}/>)}</datalist>
              </div>
              <div className="relative flex-1">
                <Flag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input className="input-field pl-9" placeholder="Drop location" value={drop}
                  onChange={e=>{setDrop(e.target.value);setDSug(suggest(e.target.value));}} list="h-drop-list"/>
                <datalist id="h-drop-list">{dSug.map(s=><option key={s} value={s}/>)}</datalist>
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap">Compare Rides</button>
            </form>
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-2"><span className="flex-1 h-px bg-gray-100 dark:bg-gray-800"/><span>or ask the agent</span><span className="flex-1 h-px bg-gray-100 dark:bg-gray-800"/></div>
            <form onSubmit={handleAgent} className="flex gap-2">
              <input className="input-field flex-1" placeholder='e.g. "Cheapest auto to the airport at 6 PM"'
                value={agent} onChange={e=>setAgent(e.target.value)}/>
              <button type="submit" className="btn-primary px-4">Ask</button>
            </form>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="section bg-gray-50 dark:bg-gray-900/50">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map(s => (
              <div key={s.n} className="text-center">
                <div className="w-12 h-12 rounded-full bg-accent-100 dark:bg-accent-900/40 text-accent-600 dark:text-accent-400 font-bold text-lg flex items-center justify-center mx-auto mb-4">{s.n}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">Why RideCompare</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="card p-5">
                <div className="w-10 h-10 rounded-lg bg-accent-50 dark:bg-accent-900/30 flex items-center justify-center mb-3">
                  <f.icon size={18} className="text-accent-600 dark:text-accent-400"/>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE COMPARISON */}
      <section className="section bg-gray-50 dark:bg-gray-900/50">
        <div className="container max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">Sample comparison</h2>
          <p className="text-center text-sm text-gray-400 mb-8">MG Road → Koramangala · Auto · Weekday 6 PM</p>
          <div className="space-y-3">
            {SAMPLE.map(r => (
              <div key={r.service} className={`card p-4 flex items-center justify-between gap-4 ${r.badges.length?'ring-2 ring-accent-500/30':''}`}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">{r.emoji}</span>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{r.displayName}</p>
                    <p className="text-xs text-amber-600 dark:text-amber-400">{r.surge}× surge</p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-0.5"><span className="badge badge-estimated text-xs">Estimated</span></p>
                  <p className="font-bold text-gray-900 dark:text-white">₹{r.fareMin}–₹{r.fareMax}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{r.eta} min</p>
                  <div className="flex gap-1 justify-end mt-1">
                    {r.badges.map(b=><span key={b} className={`badge ${b==='Fastest'?'badge-fastest':b==='Cheapest'?'badge-cheapest':'badge-bestvalue'}`}>{b}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <button onClick={()=>nav('/compare')} className="btn-primary">Try with your route →</button>
          </div>
          <p className="text-xs text-center text-gray-400 mt-4">Prices are estimates and may differ from the actual fare in each app.</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container max-w-2xl">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900 dark:text-white mb-10">Frequently asked questions</h2>
          <div>{FAQS.map(f=><FAQItem key={f.q} {...f}/>)}</div>
        </div>
      </section>
    </div>
  );
}
