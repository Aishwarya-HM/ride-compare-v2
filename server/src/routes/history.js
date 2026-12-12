import { Router } from 'express';
import { getHistory } from '../db/database.js';

const router = Router();
router.get('/', (req, res) => {
  try {
    const { page, limit, search, from, to } = req.query;
    res.json(getHistory({ page:+page||1, limit:+limit||20, search:search||'', from:from||'', to:to||'' }));
  } catch(e) { res.status(500).json({ error: e.message }); }
});
export default router;
