import { Router } from 'express';
import { getInsights } from '../db/database.js';

const router = Router();
router.get('/', (_req, res) => {
  try { res.json(getInsights()); }
  catch(e) { res.status(500).json({ error: e.message }); }
});
export default router;
