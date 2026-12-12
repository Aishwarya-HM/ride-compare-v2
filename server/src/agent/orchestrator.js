import { randomUUID } from 'crypto';
import { parse_request, resolve_places, get_route, estimate_fares, rank_options, explain_recommendation } from './tools.js';
import { saveSearch } from '../db/database.js';

export async function runAgent(query, sessionId, sendEvent) {
  const traceId = randomUUID();
  const steps = [];

  async function step(tool, fn) {
    sendEvent({ type:'step_start', tool, traceId });
    const t0 = Date.now();
    try {
      const output = await Promise.race([fn(), timeout(10000)]);
      const ms = Date.now()-t0;
      steps.push({ tool, output, ms });
      sendEvent({ type:'step_done', tool, output, durationMs:ms, traceId });
      return output;
    } catch(e) {
      sendEvent({ type:'step_error', tool, error:e.message, traceId });
      throw e;
    }
  }

  try {
    const parsed  = await step('parse_request',         () => parse_request(query));
    const places  = await step('resolve_places',        () => resolve_places(parsed.pickup, parsed.drop));
    const route   = await step('get_route',             () => get_route(places.pickupCoords, places.dropCoords, parsed.time));
    const results = await step('estimate_fares',        () => estimate_fares(route, parsed.rideType, parsed.time, false));
    const ranking = await step('rank_options',          () => rank_options(results));
    const explain = await step('explain_recommendation',() => explain_recommendation(ranking.recommendation, results, ranking.saving));

    const searchId = saveSearch({
      sessionId, pickup: places.pickupAddress, dropAddr: places.dropAddress,
      pickupLat: places.pickupCoords.lat, pickupLng: places.pickupCoords.lng,
      dropLat: places.dropCoords.lat, dropLng: places.dropCoords.lng,
      rideType: parsed.rideType, results,
      recommendation: ranking.recommendation
    });

    sendEvent({ type:'done', results, recommendation: ranking.recommendation,
      recommendedDisplay: ranking.recommendedDisplay, reason: explain.reason,
      saving: ranking.saving, searchId, parsed, places, traceId });
  } catch(e) {
    sendEvent({ type:'error', error: e.message, traceId });
  }
}

function timeout(ms) {
  return new Promise((_,rej)=>setTimeout(()=>rej(new Error(`Step timed out after ${ms}ms`)),ms));
}
