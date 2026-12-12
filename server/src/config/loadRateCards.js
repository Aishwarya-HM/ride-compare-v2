import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
let rateCards = null;

export function loadRateCards() {
  const p = resolve(__dirname, '../../../config/rateCards.json');
  try { rateCards = JSON.parse(readFileSync(p, 'utf-8')); }
  catch (e) { console.error('[FATAL] Cannot load rateCards.json:', e.message); process.exit(1); }
  console.log('[config] Rate cards loaded —', rateCards.lastUpdated);
  return rateCards;
}
export function getRateCards() {
  if (!rateCards) throw new Error('Rate cards not loaded');
  return rateCards;
}
