import express from 'express';
import cors from 'cors';
import { loadRateCards } from './config/loadRateCards.js';
import { initDb } from './db/database.js';
import compareRouter from './routes/compare.js';
import agentRouter   from './routes/agent.js';
import bookRouter    from './routes/book.js';
import historyRouter from './routes/history.js';
import insightsRouter from './routes/insights.js';

loadRateCards();
initDb();

const app  = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.use('/api/v1/compare',  compareRouter);
app.use('/api/v1/agent',    agentRouter);
app.use('/api/v1/book',     bookRouter);
app.use('/api/v1/history',  historyRouter);
app.use('/api/v1/insights', insightsRouter);
app.get('/api/v1/health',   (_,res) => res.json({ status:'ok', uptime: process.uptime(), version:'2.0.0' }));

app.listen(PORT, () => console.log(`[server] RideCompare v2 → http://localhost:${PORT}`));
