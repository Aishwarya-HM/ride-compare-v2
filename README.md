# RideCompare v2

A professional **desktop-first website** that uses an AI agent to compare estimated fares across **Ola, Uber, and Namma Yatri** in Bengaluru, then facilitates booking with the user's chosen service.

![RideCompare](https://img.shields.io/badge/status-live-brightgreen) ![Node](https://img.shields.io/badge/node-24%2B-blue) ![React](https://img.shields.io/badge/react-18-blue) ![Tailwind](https://img.shields.io/badge/tailwind-3-blue)

---

## Features

- 🤖 **AI Agent** — natural language input ("cheapest auto to the airport at 6 PM") parsed into a full comparison
- 📊 **Split-screen Compare workspace** — left panel (form + agent chat + activity timeline) + right panel (Leaflet map + result cards)
- 💰 **Transparent fare breakdown** — base fare, distance charge, time charge, surge multiplier
- 🏷️ **"Estimated" label on every price** — ±10% range shown
- ⚡ **Surge pricing** — 1.3× weekday peak, 1.1× weekends, +0.2× rain toggle
- 🔖 **Badges** — Cheapest, Fastest, Best Value (configurable weights)
- 📋 **Booking confirmation modal** — no redirect without explicit user confirmation
- 📜 **Search history** — SQLite-backed, paginated table with CSV export
- 📈 **Insights dashboard** — fare-by-hour chart, cheapest-wins breakdown
- 🌙 **Light / dark theme**
- 📱 **Fully responsive** — desktop-first (1280px+), works on tablet and mobile

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, React-Leaflet, Recharts, Lucide |
| Backend | Node.js 24, Express, `node:sqlite` (built-in) |
| Agent | Custom plan→act→observe orchestrator with MockLLMProvider |
| Config | `config/rateCards.json` — edit fares without touching code |

---

## Quick Start

### Prerequisites
- Node.js 22+ (uses built-in `node:sqlite`)

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Start the servers

```bash
# Terminal 1 — API server (port 3002)
cd server
node --experimental-sqlite src/index.js

# Terminal 2 — React dev server (port 5175)
cd client
npm run dev
```

### 3. Open the app

```
http://localhost:5175
```

---

## Environment Variables

Create `server/.env` (see `.env.example`):

```env
PORT=3002
BECKN_ENABLED=false
WATSONX_ENABLED=false
# WATSONX_API_KEY=
# WATSONX_PROJECT_ID=
# WATSONX_URL=
```

---

## Project Structure

```
ride-compare-v2/
├── config/
│   └── rateCards.json        ← edit fares, weights, deep links here
├── server/
│   └── src/
│       ├── agent/            ← orchestrator + tools
│       ├── adapters/         ← BookingAdapters (Ola, Uber, Namma Yatri)
│       ├── engine/           ← pure fare engine
│       ├── providers/        ← DistanceProvider, PlaceSearchProvider
│       ├── routes/           ← compare, agent, book, history, insights
│       └── db/               ← SQLite via node:sqlite
├── client/
│   └── src/
│       ├── pages/            ← Home, Compare, History, Insights, About
│       ├── components/       ← Navbar, Footer, ResultCard, AgentTimeline…
│       └── lib/              ← api.js, places.js
└── .kiro/specs/ride-compare-v2/  ← requirements, design, tasks
```

---

## Updating Fare Rates

Edit `config/rateCards.json` and restart the server. No code changes needed.

---

## Disclaimer

> Prices are estimates and may differ from the actual fare in each app. RideCompare is not affiliated with Ola, Uber, or Namma Yatri.
