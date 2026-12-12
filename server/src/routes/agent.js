import { Router } from 'express';
import { runAgent } from '../agent/orchestrator.js';

const router = Router();

router.post('/run', async (req, res) => {
  const { query, sessionId='anon' } = req.body;
  if (!query) return res.status(400).json({ error: 'query is required' });

  res.setHeader('Content-Type','text/event-stream');
  res.setHeader('Cache-Control','no-cache');
  res.setHeader('Connection','keep-alive');
  res.setHeader('X-Accel-Buffering','no');
  res.flushHeaders();

  const send = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  await runAgent(query, sessionId, send);
  res.end();
});

export default router;
