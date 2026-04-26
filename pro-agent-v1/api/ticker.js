/* ============================================
   Pro Agents — /api/ticker  (Vercel Serverless Function)
   v0.5.1: Üç katmanlı fallback.
   ============================================
   Strateji:
     1. Yahoo v7 quote endpoint'ini dene (tek istekle tüm semboller).
     2. Olmazsa Yahoo v8 chart endpoint'ine düş (her sembol için ayrı istek, paralel).
     3. O da olmazsa statik yedek değerlerle UI boş kalmasın.

   Response'a "source" alanı eklendi → Burak tarayıcıda
   /api/ticker'ı doğrudan açınca hangi katmanın çalıştığını görür.

   Cache: 60 sn edge cache (s-maxage=60).
   ============================================ */

const TICKER_DEF = [
  { symbol: 'USDTRY=X',  label: 'USD/TRY'    },
  { symbol: 'EURTRY=X',  label: 'EUR/TRY'    },
  { symbol: 'GBPTRY=X',  label: 'GBP/TRY'    },
  { symbol: 'XU100.IS',  label: 'BIST 100'   },
  { symbol: 'BZ=F',      label: 'Brent',      suffix: '$' },
  { symbol: 'GC=F',      label: 'Altın (Ons)',suffix: '$' },
  { symbol: 'SI=F',      label: 'Gümüş',      suffix: '$' }
];

const UA = 'Mozilla/5.0 (compatible; ProAgents/0.5; +https://pro-agents-v2.vercel.app)';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const debug = req.query.debug === '1';

  // --- 1) Yahoo v7 quote (tek istek, tüm semboller) ---
  let source = null;
  let rows = null;
  let v7err = null;

  try {
    rows = await fetchV7(TICKER_DEF.map(t => t.symbol));
    if (rows && rows.length && rows.some(r => typeof r.price === 'number')) {
      source = 'yahoo-v7';
    } else {
      rows = null;
      v7err = 'v7 döndü ama fiyat yok';
    }
  } catch (e) {
    v7err = e.message;
  }

  // --- 2) Fall back to Yahoo v8 chart (paralel, sembol başı) ---
  let v8err = null;
  if (!rows) {
    try {
      rows = await fetchV8AllSymbols(TICKER_DEF.map(t => t.symbol));
      if (rows && rows.some(r => typeof r.price === 'number')) {
        source = 'yahoo-v8';
      } else {
        rows = null;
        v8err = 'v8 döndü ama fiyat yok';
      }
    } catch (e) {
      v8err = e.message;
    }
  }

  // --- 3) Statik yedek ---
  if (!rows) {
    const body = fallback(`v7: ${v7err || '?'} / v8: ${v8err || '?'}`);
    if (debug) body.debug = { v7err, v8err };
    return res.status(200).json(body);
  }

  // rows → TICKER_DEF ile eşle
  const items = TICKER_DEF.map(def => {
    const r = rows.find(x => x.symbol === def.symbol);
    if (!r || typeof r.price !== 'number') {
      return { symbol: def.symbol, label: def.label, price: '--', changePct: 0, suffix: def.suffix || '' };
    }
    return {
      symbol: def.symbol,
      label: def.label,
      price: Number(r.price),
      changePct: Number(r.changePct) || 0,
      suffix: def.suffix || ''
    };
  });

  // Gram altın türet (Ons × USD/TRY) / 31.1035
  const ons = rows.find(r => r.symbol === 'GC=F');
  const usdtry = rows.find(r => r.symbol === 'USDTRY=X');
  if (ons && usdtry && typeof ons.price === 'number' && typeof usdtry.price === 'number') {
    items.push({
      symbol: 'GRAM_ALTIN',
      label: 'Gram Altın',
      price: Number(((ons.price * usdtry.price) / 31.1035).toFixed(2)),
      changePct: Number(((ons.changePct || 0) + (usdtry.changePct || 0)).toFixed(2)),
      suffix: '₺'
    });
  }

  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  const body = {
    ok: true,
    source,
    fetchedAt: new Date().toISOString(),
    items
  };
  if (debug) body.debug = { v7err, v8err, rowCount: rows.length };
  return res.status(200).json(body);
};

// ======== v7 QUOTE (tek istek, çoklu sembol) ========
async function fetchV7(symbols) {
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols.join(','))}`;
  const r = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'application/json' }
  });
  if (!r.ok) throw new Error(`v7 HTTP ${r.status}`);
  const data = await r.json();
  const results = (data && data.quoteResponse && Array.isArray(data.quoteResponse.result))
    ? data.quoteResponse.result : [];
  return results.map(q => ({
    symbol: q.symbol,
    price: typeof q.regularMarketPrice === 'number' ? q.regularMarketPrice : null,
    changePct: typeof q.regularMarketChangePercent === 'number' ? q.regularMarketChangePercent : null
  }));
}

// ======== v8 CHART (paralel, sembol başı bir istek) ========
async function fetchV8AllSymbols(symbols) {
  const results = await Promise.all(symbols.map(s => fetchV8(s).catch(() => null)));
  return results.filter(r => r !== null);
}

async function fetchV8(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
  const r = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'application/json' }
  });
  if (!r.ok) throw new Error(`v8 HTTP ${r.status} for ${symbol}`);
  const data = await r.json();
  const result = data && data.chart && Array.isArray(data.chart.result) ? data.chart.result[0] : null;
  if (!result || !result.meta) return null;

  const meta = result.meta;
  const price = typeof meta.regularMarketPrice === 'number' ? meta.regularMarketPrice : null;
  const prev  = typeof meta.chartPreviousClose === 'number' ? meta.chartPreviousClose
              : (typeof meta.previousClose === 'number' ? meta.previousClose : null);

  let changePct = null;
  if (price !== null && prev && prev !== 0) {
    changePct = ((price - prev) / prev) * 100;
  }
  return { symbol, price, changePct };
}

// ======== STATİK YEDEK ========
function fallback(reason) {
  return {
    ok: true,
    source: 'fallback',
    fallback: true,
    fallbackReason: reason,
    fetchedAt: new Date().toISOString(),
    items: [
      { symbol: 'USDTRY=X',  label: 'USD/TRY',     price: 34.85, changePct: 0.42 },
      { symbol: 'EURTRY=X',  label: 'EUR/TRY',     price: 37.92, changePct: 0.28 },
      { symbol: 'GBPTRY=X',  label: 'GBP/TRY',     price: 44.10, changePct: 0.31 },
      { symbol: 'XU100.IS',  label: 'BIST 100',    price: 10245, changePct: -1.15 },
      { symbol: 'BZ=F',      label: 'Brent',       price: 82.14, changePct: 0.65, suffix: '$' },
      { symbol: 'GC=F',      label: 'Altın (Ons)', price: 2384,  changePct: -0.15, suffix: '$' },
      { symbol: 'SI=F',      label: 'Gümüş',       price: 31.20, changePct: 1.80, suffix: '$' },
      { symbol: 'GRAM_ALTIN',label: 'Gram Altın',  price: 2672,  changePct: 0.22, suffix: '₺' }
    ]
  };
}
