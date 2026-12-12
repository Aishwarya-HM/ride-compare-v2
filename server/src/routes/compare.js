import { Router } from 'express';
import { getRateCards } from '../config/loadRateCards.js';
import { MockDistanceProvider } from '../providers/MockDistanceProvider.js';
import { getSurgeFactor, computeFare, computeEta, computeBadges } from '../engine/fareEngine.js';
import { saveSearch } from '../db/database.js';

const router = Router();
const REQUIRED = ['pickupLat','pickupLng','dropLat','dropLng','pickupAddress','dropAddress','rideType','timestamp','rainToggle'];

router.post('/', async (req, res) => {
  const missing = REQUIRED.filter(f => req.body[f] === undefined || req.body[f] === null);
  if (missing.length) return res.status(400).json({ error: `Missing: ${missing.join(', ')}` });

  const { pickupLat,pickupLng,dropLat,dropLng,pickupAddress,dropAddress,rideType,timestamp,rainToggle } = req.body;
  const dt = new Date(timestamp);
  let route;
  try { route = await MockDistanceProvider.getDistance({lat:pickupLat,lng:pickupLng},{lat:dropLat,lng:dropLng},dt); }
  catch(e) { return res.status(500).json({ error: e.message }); }

  const config = getRateCards();
  const surge  = getSurgeFactor(dt, !!rainToggle);
  const preliminary = Object.entries(config.services).map(([key,svc]) => {
    const card = svc.rideTypes?.[rideType];
    if (!card) return { service:key, displayName:svc.displayName, available:false, fare:0, eta:0 };
    const { fare,fareMin,fareMax,breakdown } = computeFare(card, route.distanceKm, route.durationMinutes, surge);
    return { service:key, displayName:svc.displayName, available:true, fare, fareMin, fareMax, eta:computeEta(card.pickupWaitMinutes,route.durationMinutes), surgeFactor:surge, breakdown };
  });

  const badgeMap = computeBadges(preliminary, config.bestValueWeights);
  const results  = preliminary.map(r=>({ ...r, badges: badgeMap.get(r.service)||[] }));

  try { saveSearch({ sessionId:'anon', pickup:pickupAddress, dropAddr:dropAddress, pickupLat,pickupLng,dropLat,dropLng, rideType, results, recommendation: results.find(r=>r.badges.includes('Best Value'))?.service||null }); }
  catch(e) { console.error('[history]',e.message); }

  res.json({ results });
});

export default router;
