import { useState, useEffect, useRef, useCallback } from "react";
import { Wifi, WifiOff, Search, AlertTriangle, Gavel, Loader2, RadioTower } from "lucide-react";

// ---- Design tokens (monochromatic corporate system, 16/32px padding steps) ----
const C = {
  bg: "#F5F6F8",
  panel: "#FFFFFF",
  ink: "#15181C",
  slate: "#4B5563",
  steel: "#8A93A3",
  line: "#E2E5EA",
  lineStrong: "#C7CCD4",
  accent: "#22314F", // deep ledger navy — the one "signal" tone
  accentSoft: "#EAEDF3",
  danger: "#A3241D",
  dangerSoft: "#FBEBEA",
};

const sanitize = (str) =>
  String(str).replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));

const currency = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const INITIAL_LOTS = [
  { id: "lot-01", title: "Vintage Gibson Guitar", category: "Music", currentBid: 1200, increment: 50, bidder: "Floor" },
  { id: "lot-02", title: "Napa Valley Weekend", category: "Travel", currentBid: 2400, increment: 100, bidder: "Paddle 12" },
  { id: "lot-03", title: "18-Karat Gold Watch", category: "Jewelry", currentBid: 3150, increment: 150, bidder: "Paddle 04" },
  { id: "lot-04", title: "Round of Golf w/ Pro", category: "Experience", currentBid: 600, increment: 25, bidder: "Floor" },
  { id: "lot-05", title: "Original Oil Painting", category: "Art", currentBid: 1800, increment: 75, bidder: "Paddle 09" },
  { id: "lot-06", title: "Courtside NBA Tickets", category: "Sports", currentBid: 2100, increment: 100, bidder: "Paddle 21" },
];

function useId(prefix) {
  const ref = useRef(`${prefix}-${Math.random().toString(36).slice(2, 9)}`);
  return ref.current;
}

function ConnectionBadge({ status }) {
  const live = status === "live";
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide"
      style={{
        background: live ? C.accentSoft : C.dangerSoft,
        color: live ? C.accent : C.danger,
        border: `1px solid ${live ? C.accent : C.danger}22`,
      }}
    >
      {live ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
      {live ? "Live — connected" : "Reconnecting…"}
    </div>
  );
}

function EmptyState({ query }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center rounded-lg py-16 px-8"
      style={{ background: C.panel, border: `1px dashed ${C.lineStrong}` }}
    >
      <Search size={28} style={{ color: C.steel }} aria-hidden="true" />
      <p className="mt-4 font-semibold" style={{ color: C.ink }}>
        No lots found
      </p>
      <p className="mt-1 text-sm" style={{ color: C.slate }}>
        {query ? `Nothing matches “${sanitize(query)}”. Try a different lot name or category.` : "There are no lots to display right now."}
      </p>
    </div>
  );
}

function LotCard({ lot, connectionLive, onSubmitBid, flash }) {
  const [amount, setAmount] = useState("");
  const [paddle, setPaddle] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputId = useId("bid-amount");
  const paddleId = useId("bid-paddle");
  const errorId = useId("bid-error");
  const minNext = lot.currentBid + lot.increment;

  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = amount.trim();
    const value = Number(raw);

    if (!raw) {
      setError("Enter a bid amount.");
      return;
    }
    if (!Number.isFinite(value) || Number.isNaN(value)) {
      setError("Bid must be a number.");
      return;
    }
    if (value < minNext) {
      setError(`Minimum next bid is ${currency(minNext)}.`);
      return;
    }
    if (!connectionLive) {
      setError("Connection is reconnecting. Try again in a moment.");
      return;
    }

    setError("");
    setSubmitting(true);

    // Simulate a slow / spotty 3G round trip rather than instant local update.
    const delay = 500 + Math.random() * 1000;
    setTimeout(() => {
      setSubmitting(false);
      onSubmitBid(lot.id, value, sanitize(paddle || "Floor"));
      console.log("[Analytics] User interacted with Real-Time Bidding POC", {
        action: "place_bid",
        lot: lot.id,
        amount: value,
      });
      setAmount("");
      setPaddle("");
    }, delay);
  };

  return (
    <div
      className="rounded-lg p-8 flex flex-col gap-4"
      style={{ background: C.panel, border: `1px solid ${C.line}`, boxShadow: flash ? `0 0 0 2px ${C.accent}` : "none", transition: "box-shadow 300ms ease" }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.steel }}>
            {lot.category}
          </p>
          <h3 className="text-lg font-bold mt-1" style={{ color: C.ink }}>
            {lot.title}
          </h3>
        </div>
        <Gavel size={18} style={{ color: C.steel }} aria-hidden="true" />
      </div>

      <div className="flex items-baseline justify-between rounded-md px-4 py-3" style={{ background: C.bg }}>
        <div>
          <p className="text-xs" style={{ color: C.slate }}>
            Current bid
          </p>
          <p className="font-mono text-2xl font-bold tabular-nums" style={{ color: C.ink }}>
            {currency(lot.currentBid)}
          </p>
        </div>
        <p className="text-xs text-right" style={{ color: C.slate }}>
          Leading
          <br />
          <span className="font-semibold" style={{ color: C.ink }}>
            {lot.bidder}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={inputId} className="text-xs font-medium" style={{ color: C.slate }}>
            Your bid (min {currency(minNext)})
          </label>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(ev) => setAmount(ev.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            placeholder={`${minNext}`}
            className="rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus-visible:ring-2"
            style={{
              border: `1px solid ${error ? C.danger : C.lineStrong}`,
              background: error ? C.dangerSoft : "#FFF",
              color: C.ink,
            }}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={paddleId} className="text-xs font-medium" style={{ color: C.slate }}>
            Paddle / team name (optional)
          </label>
          <input
            id={paddleId}
            type="text"
            value={paddle}
            onChange={(ev) => setPaddle(ev.target.value)}
            placeholder="Paddle 07"
            className="rounded-md px-3 py-2 text-sm focus:outline-none focus-visible:ring-2"
            style={{ border: `1px solid ${C.lineStrong}`, color: C.ink }}
          />
        </div>

        {error && (
          <p id={errorId} role="alert" className="flex items-center gap-1 text-xs font-medium" style={{ color: C.danger }}>
            <AlertTriangle size={13} aria-hidden="true" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-label={`Place bid on ${lot.title}`}
          className="rounded-md px-4 py-2 text-sm font-semibold flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed"
          style={{ background: submitting ? C.steel : C.accent, color: "#fff" }}
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              Placing bid…
            </>
          ) : (
            "Place bid"
          )}
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [lots, setLots] = useState(INITIAL_LOTS);
  const [query, setQuery] = useState("");
  const [connection, setConnection] = useState("live");
  const [activity, setActivity] = useState([
    { id: "seed", text: "Bidding floor is open. Live updates will appear here.", kind: "info" },
  ]);
  const [flashLot, setFlashLot] = useState(null);
  const queueRef = useRef([]);

  const pushActivity = useCallback((text, kind = "info") => {
    setActivity((prev) => [{ id: `${Date.now()}-${Math.random()}`, text, kind }, ...prev].slice(0, 30));
  }, []);

  const applyBidUpdate = useCallback((lotId, amount, bidder) => {
    setLots((prev) => prev.map((l) => (l.id === lotId ? { ...l, currentBid: amount, bidder } : l)));
    setFlashLot(lotId);
    setTimeout(() => setFlashLot(null), 600);
  }, []);

  const onSubmitBid = useCallback(
    (lotId, amount, bidder) => {
      applyBidUpdate(lotId, amount, bidder);
      const lot = lots.find((l) => l.id === lotId);
      pushActivity(`${bidder} bid ${currency(amount)} on ${lot ? lot.title : "a lot"}.`, "you");
    },
    [applyBidUpdate, pushActivity, lots]
  );

  // Simulated WebSocket: other bidders broadcasting, queued while "offline".
  useEffect(() => {
    const broadcastTimer = setInterval(() => {
      setLots((prevLots) => {
        const idx = Math.floor(Math.random() * prevLots.length);
        const lot = prevLots[idx];
        const bump = lot.increment * (1 + Math.floor(Math.random() * 2));
        const event = {
          lotId: lot.id,
          amount: lot.currentBid + bump,
          bidder: `Paddle ${String(Math.floor(Math.random() * 30) + 1).padStart(2, "0")}`,
          title: lot.title,
        };
        if (connection !== "live") {
          queueRef.current.push(event);
          return prevLots;
        }
        applyBidUpdate(event.lotId, event.amount, event.bidder);
        pushActivity(`${event.bidder} bid ${currency(event.amount)} on ${event.title}.`, "other");
        return prevLots;
      });
    }, 4500 + Math.random() * 2500);

    const flakeTimer = setInterval(() => {
      setConnection("reconnecting");
      pushActivity("Connection unstable — pausing live updates.", "warn");
      const back = 2000 + Math.random() * 2500;
      setTimeout(() => {
        setConnection("live");
        const queued = queueRef.current.splice(0, queueRef.current.length);
        if (queued.length) {
          queued.forEach((event) => {
            applyBidUpdate(event.lotId, event.amount, event.bidder);
          });
          pushActivity(`Reconnected — synced ${queued.length} update${queued.length > 1 ? "s" : ""}.`, "info");
        } else {
          pushActivity("Reconnected — you're back live.", "info");
        }
      }, back);
    }, 18000 + Math.random() * 6000);

    return () => {
      clearInterval(broadcastTimer);
      clearInterval(flakeTimer);
    };
  }, [connection, applyBidUpdate, pushActivity]);

  const filteredLots = lots.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return l.title.toLowerCase().includes(q) || l.category.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen w-full" style={{ background: C.bg, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div className="max-w-5xl mx-auto px-8 py-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.steel }}>
              Charity Auction · Floor System
            </p>
            <h1 className="text-2xl font-bold mt-1" style={{ color: C.ink }}>
              Real-Time Bidding
            </h1>
          </div>
          <ConnectionBadge status={connection} />
        </header>

        {/* Search */}
        <div className="mb-8">
          <label htmlFor="lot-search" className="sr-only">
            Search lots
          </label>
          <div className="relative">
            <Search size={16} style={{ color: C.steel }} className="absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="lot-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lots by name or category…"
              className="w-full rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus-visible:ring-2"
              style={{ border: `1px solid ${C.lineStrong}`, background: C.panel, color: C.ink }}
            />
          </div>
        </div>

        {/* Lots grid or empty state */}
        {filteredLots.length === 0 ? (
          <EmptyState query={query} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
            {filteredLots.map((lot) => (
              <LotCard
                key={lot.id}
                lot={lot}
                connectionLive={connection === "live"}
                onSubmitBid={onSubmitBid}
                flash={flashLot === lot.id}
              />
            ))}
          </div>
        )}

        {/* Live activity ticker — signature element */}
        <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${C.line}`, background: C.ink }}>
          <div className="flex items-center gap-2 px-6 py-3" style={{ borderBottom: `1px solid #FFFFFF22` }}>
            <RadioTower size={14} style={{ color: "#AEB6C2" }} aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#AEB6C2" }}>
              Live activity
            </p>
          </div>
          <ul aria-live="polite" className="max-h-56 overflow-y-auto font-mono text-xs px-6 py-4 flex flex-col gap-2">
            {activity.map((a) => (
              <li key={a.id} className="flex items-start gap-3" style={{ color: a.kind === "warn" ? "#E3A75B" : "#D7DBE2" }}>
                <span style={{ color: "#5B6472" }}>›</span>
                <span>{a.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
