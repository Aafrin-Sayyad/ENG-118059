# Real-Time Bidding POC

**Ticket:** ENG-118059 · Core Infrastructure Overhaul
**For:** Charity Auction floor staff — replacing paper/Excel bid tracking

A single-page console that floor staff can pull up on a laptop or tablet to
track live bids, with built-in handling for slow/spotty venue Wi-Fi.

## What's inside

- **React 18 + Vite** — fast dev server and production build
- **Tailwind CSS** — utility styling, monochromatic corporate palette
- **lucide-react** — icon set
- Simulated real-time layer (`src/App.jsx`) standing in for a WebSocket
  server: other bidders' updates arrive on an interval, the connection
  randomly drops and reconnects to model spotty 3G/venue Wi-Fi, and any
  updates that arrive while "offline" are queued and replayed on reconnect
  instead of being lost.

> **Note:** This is the POC phase. There is no real backend yet — the
> bidding feed is simulated entirely in the browser so the UX and edge-case
> handling can be validated before a real WebSocket service is built. No API
> keys or secrets are required to run it (see `.env.example`).

## Requirements

- Node.js 18+ and npm 9+ (check with `node -v` and `npm -v`)

## Run it locally

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`) — open it in
your browser. The page hot-reloads as you edit files.

Other scripts:

```bash
npm run build     # production build → dist/
npm run preview   # serve the production build locally
npm run lint      # ESLint — should report zero warnings
```

## Project structure

```
realtime-bidding-poc/
├── index.html            # HTML shell
├── src/
│   ├── main.jsx           # React entry point
│   ├── App.jsx            # Bidding console (all app logic + UI)
│   └── index.css          # Tailwind entry + reduced-motion support
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── eslint.config.js
├── .env.example           # placeholder for a future real WS endpoint
└── package.json
```

## Feature checklist (matches the TRD)

- [x] Empty state ("No lots found") when a search filters out every lot
- [x] Loading indicators on bid submission (simulated slow-network delay)
- [x] Form validation: empty / non-numeric / below-minimum bids are blocked
      and the field is outlined in red with an inline error message
- [x] Connection status indicator + queued/replayed updates during simulated
      disconnects, so the UI never crashes on a dropped connection
- [x] ARIA labels, `aria-live` regions, and visible keyboard focus throughout
- [x] `console.log("[Analytics] User interacted with Real-Time Bidding POC", …)`
      fires whenever a bid is successfully placed
- [x] User-entered text (paddle/team name) is sanitized before it's stored
      or rendered
- [x] Monochromatic palette, no stray hex values, spacing on 16/32px steps

