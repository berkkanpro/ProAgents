/* ============================================
   Pro Agents — /api/history  (Vercel Serverless Function)
   v0.8.2: 3 katmanlı geçmiş veri (Yahoo v7 spark → Yahoo v8 chart → Stooq)
   ============================================
   Kullanım:
     GET /api/history?symbol=AAPL&range=1mo&interval=1d
     GET /api/history?symbol=BTC-USD&range=5d&interval=1h
     GET /api/history?symbol=THYAO.IS&range=3mo&interval=1d

   Geçerli range: 1d, 5d, 1mo, 3mo, 6mo, 1y, 5y
   Geçerli interval: 1m, 5m, 15m, 30m, 1h, 1d, 1wk, 1mo

   Yanıt:
     {
       ok: true,
       symbol: "AAPL",
       currency: "USD",
       range: "1mo",
       interval: "1d",
       source: "yahoo-spark" | "yahoo-chart" | "stooq",
       points: [{ t: 1234567890, c: 175.2 }, ...],
       first: 168.0, last: 175.2, changePct: 4.28
     }

   Cache: 5 dk edge (mini grafikler için yeterli sıklık).
   ============================================ */

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const COMMON_HEADERS = {
  'User-Agent': UA,
  'Accept': 'application/json,text/plain,*/*',
  'Accept-Language': 'en-US,en;q=0.9,tr;q=0.8',
  'Referer': 'https://finance.yahoo.com/'
};

const ALLOWED_RANGES = new Set(['1d', '5d', '1mo', '3mo', '6mo', '1y', '5y']);
const ALLOWED_INTERVALS = new Set(['1m', '5m', '15m', '30m', '1h', '1d', '1wk', '1mo']);

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const symbol = (req.query.symbol || '').toString().trim().toUpperCase();
  let range = (req.query.range || '1mo').toString().trim();
  let interval = (req.query.interval || '1d').toString().trim();

  if (!symbol || !/^[A-Z0-9._=\-^]+$/.test(symbol)) {
    return res.status(200).json({ ok: false, error: 'Geçerli symbol parametresi gerekli', points: [] });
  }
  if (!ALLOWED_RANGES.has(range)) range = '1mo';
  if (!ALLOWED_INTERVALS.has(interval)) interval = '1d';

  const errors = [];

  // Katman 1: Yahoo v8 chart (en zengin veri, bazen 401)
  try {
    const out = await fetchYahooChart(symbol, range, interval);
    if (out && out.points && out.points.length) {
      return ok(res, out, 'yahoo-chart');
    }
    errors.push('chart: boş seri');
  } catch (e) { errors.push('chart: ' + e.message); }

  // Katman 2: Yahoo v7 spark (sparkline endpoint, daha hafif)
  try {
    const out = await fetchYahooSpark(symbol, range, interval);
    if (out && out.points && out.points.length) {
      return ok(res, out, 'yahoo-spark');
    }
    errors.push('spark: boş seri');
  } catch (e) { errors.push('spark: ' + e.message); }

  // Katman 3: Stooq (sadece günlük veri için)
  try {
    const out = await fetchStooq(symbol, range);
    if (out && out.points && out.points.length) {
      return ok(res, out, 'stooq');
    }
    errors.push('stooq: boş seri');
  } catch (e) { errors.push('stooq: ' + e.message); }

  return res.status(200).json({
    ok: false,
    symbol,
    range,
    interval,
    error: errors.join(' | ') || 'tüm kaynaklar başarısız',
    points: []
  });
};

function ok(res, out, source) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  return res.status(200).json({
    ok: true,
    source,
    fetchedAt: new Date().toISOString(),
    ...out
  });
}

// ============ KATMAN 1: Yahoo v8 chart ============
async function fetchYahooChart(symbol, range, interval) {
  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  let lastErr = null;
  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;
      const r = await fetch(url, { headers: COMMON_HEADERS });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      const result = data && data.chart && Array.isArray(data.chart.result) ? data.chart.result[0] : null;
      if (!result) throw new Error('result yok');

      const meta = result.meta || {};
      const ts = result.timestamp || [];
      const closes = (result.indicators && result.indicators.quote && result.indicators.quote[0] && result.indicators.quote[0].close) || [];

      const points = [];
      for (let i = 0; i < ts.length; i++) {
        const c = closes[i];
        if (typeof c === 'number' && isFinite(c)) {
          points.push({ t: ts[i], c: Number(c.toFixed(4)) });
        }
      }
      if (!points.length) throw new Error('boş seri');
      return packResult(symbol, range, interval, meta.currency, meta.shortName || meta.longName, points);
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('chart: tüm hostlar başarısız');
}

// ============ KATMAN 2: Yahoo v7 spark ============
async function fetchYahooSpark(symbol, range, interval) {
  const hosts = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
  let lastErr = null;
  for (const host of hosts) {
    try {
      const url = `https://${host}/v7/finance/spark?symbols=${encodeURIComponent(symbol)}&range=${range}&interval=${interval}`;
      const r = await fetch(url, { headers: COMMON_HEADERS });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      const node = data && data[symbol];
      if (!node) throw new Error('sembol döndürülmedi');

      const ts = node.timestamp || [];
      const closes = node.close || [];
      const points = [];
      for (let i = 0; i < ts.length; i++) {
        const c = closes[i];
        if (typeof c === 'number' && isFinite(c)) {
          points.push({ t: ts[i], c: Number(c.toFixed(4)) });
        }
      }
      if (!points.length) throw new Error('boş seri');
      return packResult(symbol, range, interval, null, null, points);
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('spark: tüm hostlar başarısız');
}

// ============ KATMAN 3: Stooq (CSV, günlük veri yedeği) ============
async function fetchStooq(symbol, range) {
  const stq = mapStooqSymbol(symbol);
  if (!stq) throw new Error('stooq mapping yok');
  // Stooq sadece daily CSV — küçük seri yeterli (1mo ~ 30 satır, 5y ~ 1300)
  const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(stq)}&i=d`;
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const text = await r.text();
  // CSV: Date,Open,High,Low,Close,Volume
  const lines = text.split(/\r?\n/).slice(1).filter(Boolean);
  if (!lines.length) throw new Error('csv boş');

  const cutoffDays = rangeToDays(range);
  const cutoff = Date.now() - cutoffDays * 24 * 3600 * 1000;
  const points = [];
  for (const line of lines) {
    const parts = line.split(',');
    if (parts.length < 5) continue;
    const t = new Date(parts[0]).getTime();
    const c = parseFloat(parts[4]);
    if (!isFinite(t) || !isFinite(c)) continue;
    if (t < cutoff) continue;
    points.push({ t: Math.floor(t / 1000), c: Number(c.toFixed(4)) });
  }
  if (!points.length) throw new Error('aralık dışı');
  return packResult(symbol, range, 'd', null, null, points);
}

function mapStooqSymbol(symbol) {
  // Türk hisseleri: THYAO.IS → thyao  (Stooq'ta WSE şirketleri var; BIST listesi sınırlı ama
  //                                    çoğu majör hisse var)
  // ABD hisseleri: AAPL → aapl.us
  // FX: USDTRY=X → usdtry
  // Endeksler: ^GSPC → ^spx (Stooq notation differs — atlıyoruz)
  // Kripto: BTC-USD → btcusd
  // Emtia: GC=F (gold) → gc.f  /  CL=F (oil) → cl.f
  if (symbol.endsWith('-USD')) return symbol.replace('-USD', 'usd').toLowerCase();
  if (symbol.endsWith('=X')) return symbol.replace('=X', '').toLowerCase();
  if (symbol.endsWith('=F')) return symbol.replace('=F', '.f').toLowerCase();
  if (symbol.endsWith('.IS')) return symbol.replace('.IS', '').toLowerCase();
  if (symbol.startsWith('^')) return null; // endeks mapping kaymalı, atla
  if (/^[A-Z]+$/.test(symbol)) return symbol.toLowerCase() + '.us';
  return null;
}

function rangeToDays(range) {
  return { '1d': 2, '5d': 7, '1mo': 35, '3mo': 100, '6mo': 200, '1y': 380, '5y': 1900 }[range] || 35;
}

function packResult(symbol, range, interval, currency, name, points) {
  const first = points[0].c;
  const last = points[points.length - 1].c;
  const changePct = first ? ((last - first) / first) * 100 : 0;
  return {
    symbol,
    range,
    interval,
    currency: currency || null,
    name: name || null,
    points,
    first,
    last,
    changePct: Number(changePct.toFixed(3))
  };
}
