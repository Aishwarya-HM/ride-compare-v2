import { Router } from 'express';
import { getRateCards } from '../config/loadRateCards.js';
import { getAdapter } from '../adapters/BookingAdapters.js';
import { saveBookingConfirmation } from '../db/database.js';

const router = Router();

router.post('/prepare', (req, res) => {
  const { service, tripData } = req.body;
  if (!service || !tripData) return res.status(400).json({ error: 'service and tripData required' });
  try {
    const adapter = getAdapter(service, getRateCards());
    res.json({ preview: adapter.prepare(tripData) });
  } catch(e) { res.status(400).json({ error: e.message }); }
});

router.post('/confirm', async (req, res) => {
  const { service, tripData, searchId } = req.body;
  if (!service || !tripData) return res.status(400).json({ error: 'service and tripData required' });
  try {
    const adapter = getAdapter(service, getRateCards());
    const result  = await adapter.book(tripData);
    saveBookingConfirmation({ searchId, service, type: result.type, bookingId: result.bookingId||null });
    res.json(result);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id/status', (req, res) => {
  res.json({ bookingId: req.params.id, status: 'confirmed', message: 'Booking confirmed via redirect.' });
});

export default router;
