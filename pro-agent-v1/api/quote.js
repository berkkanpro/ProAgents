/* ============================================
   Pro Agents — /api/quote  (Vercel Serverless Function)
   v0.6: Investor modülü için dinamik fiyat endpoint'i.
   ============================================
   Kullanım:
     GET /api/quote?symbols=AAPL,MSFT,THYAO.IS

   Strateji (ticker.js ile aynı 3-katmanlı yaklaşım):
     1. Yahoo v7 quote (tek istek, birden çok sembol)
     2. Yahoo v8 chart (paralel, her sembol için)
     3. Bulunamazsa ilgili sembol null döner — UI eski değeri korur.

   Cache: 30 sn edge (portföy günü boyunca hızlı tazeleme).
   ============================================ */

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const MAX_SYMBOLS = 50;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const raw = (req.query.symbols || '').toString().trim();
  if (!raw) {
    return res.status(400).json({ ok: false, error: 'symbols parametresi zorunlu. Örn: /api/quote?symbols=AAPL,MSFT' });
  }

  const symbols = raw
    .split(',')
    .map(s => s.trim().toUpperCase())
    .filter(s => /^[A-Z0-9._=\-^]+$/.test(s))
    .slice(0, MAX_SYMBOLS);

  if (!symbols.length) {
    return res.status(400).json({ ok: false, error: 'Geçerli sembol yok' });
  }

  let rows = null;
  let source = null;
  let v7err = null, v8err = null;

  // Katman 1: v7 (tek istek)
  try {
    rows = await fetchV7(symbols);
    if (rows && rows.some(r => typeof r.price === 'number')) {
      source = 'yahoo-v7';
    } else { rows = null; v7err = 'v7 boş'; }
  } catch (e) { v7err = e.message; }

  // Katman 2: v8 (paralel)
  if (!rows) {
    try {
      rows = await fetchV8Many(symbols);
      if (rows && rows.some(r => typeof r.price === 'number')) {
        source = 'yahoo-v8';
      } else { rows = null; v8err = 'v8 boş'; }
    } catch (e) { v8err = e.message; }
  }

  if (!rows) {
    return res.status(200).json({
      ok: false,
      source: 'none',
      error: `Fiyat alınamadı (v7: ${v7err || '?'} / v8: ${v8err || '?'})`,
      items: symbols.map(s => ({ symbol: s, price: null, changePct: null, currency: null }))
    });
  }

  // Her istenen sembol için satır döndür — eksikse null
  const items = symbols.map(s => {
    const r = rows.find(x => x.symbol === s);
    if (!r || typeof r.price !== 'number') {
      return { symbol: s, price: null, changePct: null, currency: null, name: null };
    }
    return {
      symbol: s,
      price: Number(r.price),
      changePct: typeof r.changePct === 'number' ? Number(r.changePct.toFixed(3)) : null,
      currency: r.currency || null,
      name: r.name || null
    };
  });

  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  res.status(200).json({
    ok: true,
    source,
    fetchedAt: new Date().toISOString(),
    items
  });
};

// ========= v7 =========
async function fetchV7(symbols) {
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols.join(','))}`;
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  if (!r.ok) throw new Error(`v7 HTTP ${r.status}`);
  const data = await r.json();
  const results = data && data.quoteResponse && Array.isArray(data.quoteResponse.result)
    ? data.quoteResponse.result : [];
  return results.map(q => ({
    symbol: q.symbol,
    price: typeof q.regularMarketPrice === 'number' ? q.regularMarketPrice : null,
    changePct: typeof q.regularMarketChangePercent === 'number' ? q.regularMarketChangePercent : null,
    currency: q.currency || null,
    name: q.shortName || q.longName || null
  }));
}

// ========= v8 =========
async function fetchV8Many(symbols) {
  const results = await Promise.all(symbols.map(s => fetchV8One(s).catch(() => null)));
  return results.filter(r => r !== null);
}

async function fetchV8One(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  if (!r.ok) throw new Error(`v8 HTTP ${r.status}`);
  const data = await r.json();
  const result = data && data.chart && Array.isArray(data.chart.result) ? data.chart.result[0] : null;
  if (!result || !result.meta) return null;

  const meta = result.meta;
  const price = typeof meta.regularMarketPrice === 'number' ? meta.regularMarketPrice : null;
  const prev = typeof meta.chartPreviousClose === 'number' ? meta.chartPreviousClose
             : (typeof meta.previousClose === 'number' ? meta.previousClose : null);

  let changePct = null;
  if (price !== null && prev && prev !== 0) {
    changePct = ((price - prev) / prev) * 100;
  }
  return { symbol, price, changePct, currency: meta.currency || null, name: meta.shortName || null };
}
