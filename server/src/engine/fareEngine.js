const IST = 5.5 * 3600000;

export function getSurgeFactor(datetime, rain) {
  const ist = new Date(datetime.getTime() + IST);
  const day = ist.getUTCDay(), h = ist.getUTCHours(), m = ist.getUTCMinutes();
  const t = h + m / 60;
  const weekday = day >= 1 && day <= 5;
  const peak = weekday && ((t >= 8 && t < 10) || (t >= 17 && t < 21));
  const weekend = day === 0 || day === 6;
  let s = peak ? 1.3 : weekend ? 1.1 : 1.0;
  if (rain) s = r2(s + 0.2);
  return s;
}

export function computeFare(card, distKm, durMin, surge) {
  if (distKm <= 0) throw new Error('distanceKm must be > 0');
  if (durMin < 0)  throw new Error('durationMinutes must be >= 0');
  const base = card.baseFare + card.perKmRate * distKm + card.perMinuteRate * durMin;
  const fare = r2(base * surge);
  return {
    fare, fareMin: r2(fare * 0.9), fareMax: r2(fare * 1.1),
    breakdown: {
      baseFare: card.baseFare,
      distanceCharge: r2(card.perKmRate * distKm),
      timeCharge: r2(card.perMinuteRate * durMin),
      surgeFactor: surge, distanceKm: distKm, durationMinutes: durMin
    }
  };
}

export function computeEta(waitMin, durMin) { return Math.ceil(waitMin + durMin); }

export function normalise(values) {
  if (!values.length) return [];
  const mn = Math.min(...values), mx = Math.max(...values);
  if (mx === mn) return values.map(() => 0);
  return values.map(v => (v - mn) / (mx - mn));
}

export function computeBadges(results, weights) {
  const map = new Map(results.map(r => [r.service, []]));
  const avail = results.filter(r => r.available);
  if (!avail.length) return map;
  const asc = (a, b, k) => a[k] !== b[k] ? a[k] - b[k] : a.service.localeCompare(b.service);
  map.get([...avail].sort((a,b)=>asc(a,b,'fare'))[0].service).push('Cheapest');
  map.get([...avail].sort((a,b)=>asc(a,b,'eta'))[0].service).push('Fastest');
  const nF = normalise(avail.map(r=>r.fare)), nE = normalise(avail.map(r=>r.eta));
  const best = avail.map((r,i)=>({ service:r.service, score: weights.price*nF[i]+weights.time*nE[i] }))
    .sort((a,b)=>a.score!==b.score?a.score-b.score:a.service.localeCompare(b.service))[0];
  map.get(best.service).push('Best Value');
  return map;
}

function r2(n) { return Math.round(n * 100) / 100; }
