import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT) || 8080;
const SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA'];
const POLL_MS = Number(process.env.POLL_MS) || 4000;
const YAHOO_URL = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${SYMBOLS.join(',')}`;

/** @type {object[] | null} */
let lastPayload = null;

async function fetchYahooQuotes() {
  const res = await fetch(YAHOO_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; StockDashboard/1.0)',
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`Yahoo HTTP ${res.status}`);
  }
  const json = await res.json();
  const results = json?.quoteResponse?.result;
  if (!Array.isArray(results)) {
    throw new Error('Unexpected Yahoo response shape');
  }
  const now = Date.now();
  return results.map((r) => ({
    symbol: r.symbol,
    name: r.shortName || r.longName || r.symbol,
    currentPrice: Number(r.regularMarketPrice ?? r.regularMarketPreviousClose ?? 0),
    dayHigh: Number(r.regularMarketDayHigh ?? 0),
    dayLow: Number(r.regularMarketDayLow ?? 0),
    week52High: Number(r.fiftyTwoWeekHigh ?? 0),
    week52Low: Number(r.fiftyTwoWeekLow ?? 0),
    updatedAt: now,
  }));
}

function broadcast(wss, payload) {
  const msg = JSON.stringify({ type: 'quotes', payload });
  for (const client of wss.clients) {
    if (client.readyState === 1) {
      client.send(msg);
    }
  }
}

async function pollAndBroadcast(wss) {
  try {
    const quotes = await fetchYahooQuotes();
    lastPayload = quotes;
    broadcast(wss, quotes);
    console.log(`[${new Date().toISOString()}] Broadcast ${quotes.length} quotes`);
  } catch (err) {
    console.error('Quote fetch failed:', err.message || err);
    if (lastPayload) {
      broadcast(wss, lastPayload);
    }
  }
}

const wss = new WebSocketServer({ port: PORT });
console.log(`Stock WebSocket server on ws://localhost:${PORT} (symbols: ${SYMBOLS.join(', ')})`);

wss.on('connection', (socket) => {
  if (lastPayload) {
    socket.send(JSON.stringify({ type: 'quotes', payload: lastPayload }));
  }
});

pollAndBroadcast(wss);
setInterval(() => pollAndBroadcast(wss), POLL_MS);
