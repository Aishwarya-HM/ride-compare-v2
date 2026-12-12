import { MockPlaceSearchProvider } from '../providers/MockPlaceSearchProvider.js';
import { MockDistanceProvider }    from '../providers/MockDistanceProvider.js';
import { getSurgeFactor, computeFare, computeEta, computeBadges } from '../engine/fareEngine.js';
import { getRateCards } from '../config/loadRateCards.js';

export async function parse_request(text) {
  const lower = text.toLowerCase();
  const rideTypes = { auto:'auto', 'cab mini':'cabMini', 'cab sedan':'cabSedan', bike:'bike', moto:'bike' };
  let rideType = 'auto';
  for (const [k,v] of Object.entries(rideTypes)) { if (lower.includes(k)) { rideType=v; break; } }

  const timeMatch = lower.match(/(\d{1,2})\s*(am|pm)/);
  let time = new Date().toISOString();
  if (timeMatch) {
    let h = parseInt(timeMatch[1]);
    if (timeMatch[2]==='pm' && h!==12) h+=12;
    const d = new Date(); d.setHours(h,0,0,0);
    time = d.toISOString();
  }

  const airportWords = ['airport','kia','kempegowda'];
  const known = ['mg road','koramangala','indiranagar','whitefield','electronic city','jayanagar','hsr','marathahalli','hebbal','majestic','lalbagh','ub city','jp nagar','rajajinagar'];
  let pickup='', drop='';
  if (lower.includes('to')) {
    const parts = lower.split(/\bto\b/);
    pickup = parts[0].replace(/cheapest|fastest|best|book|compare|auto|cab|bike|ride|at|\d+\s*(am|pm)/g,'').trim();
    drop   = parts[1]?.replace(/at\s*\d+\s*(am|pm)/g,'').trim() || '';
  }
  if (!pickup) pickup = 'mg road, bengaluru';
  if (!drop)   drop   = airportWords.some(w=>lower.includes(w)) ? 'kempegowda international airport, bengaluru' : 'koramangala, bengaluru';
  if (!pickup.includes('bengaluru')) pickup += ', bengaluru';
  if (!drop.includes('bengaluru'))   drop   += ', bengaluru';

  return { pickup, drop, rideType, time, preference: lower.includes('cheap')?'cheapest':lower.includes('fast')?'fastest':'bestValue' };
}

export async function resolve_places(pickup, drop) {
  const pc = MockPlaceSearchProvider.resolve(pickup);
  const dc = MockPlaceSearchProvider.resolve(drop);
  return { pickupCoords: pc, dropCoords: dc, pickupAddress: pickup, dropAddress: drop };
}

export async function get_route(pickupCoords, dropCoords, time) {
  const dt = new Date(time||Date.now());
  return MockDistanceProvider.getDistance(pickupCoords, dropCoords, dt);
}

export async function estimate_fares(route, rideType, time, rain) {
  const config = getRateCards();
  const dt = new Date(time||Date.now());
  const surge = getSurgeFactor(dt, !!rain);
  const weights = config.bestValueWeights;

  const preliminary = Object.entries(config.services).map(([key,svc]) => {
    const card = svc.rideTypes?.[rideType];
    if (!card) return { service:key, displayName:svc.displayName, available:false, fare:0, eta:0 };
    const { fare, fareMin, fareMax, breakdown } = computeFare(card, route.distanceKm, route.durationMinutes, surge);
    const eta = computeEta(card.pickupWaitMinutes, route.durationMinutes);
    return { service:key, displayName:svc.displayName, available:true, fare, fareMin, fareMax, eta, surgeFactor:surge, breakdown };
  });

  const badgeMap = computeBadges(preliminary, weights);
  return preliminary.map(r => ({ ...r, badges: badgeMap.get(r.service)||[] }));
}

export async function rank_options(results) {
  const avail = results.filter(r=>r.available);
  if (!avail.length) return { recommendation: null, reason: 'No services available' };
  const best = avail.find(r=>r.badges.includes('Best Value')) || avail[0];
  const priciest = avail.reduce((m,r)=>r.fare>m.fare?r:m, avail[0]);
  const saving = Math.round(priciest.fare - best.fare);
  return { recommendation: best.service, recommendedDisplay: best.displayName, saving };
}

export async function explain_recommendation(recommendation, results, saving) {
  const r = results.find(x=>x.service===recommendation);
  if (!r) return { reason: 'Best overall option available.' };
  const badges = r.badges.join(' and ');
  const surgeNote = r.surgeFactor > 1.0 ? ` Surge pricing (${r.surgeFactor}×) is active.` : '';
  const saveNote  = saving > 0 ? ` Saves ₹${saving} vs the most expensive option.` : '';
  return { reason: `${r.displayName} is the ${badges} for this trip. Estimated fare ₹${r.fareMin}–₹${r.fareMax}, ETA ${r.eta} min.${surgeNote}${saveNote}` };
}
