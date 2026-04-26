/* ============================================
   Pro Agents Investor — Symbol Catalog (v0.7)
   ============================================
   Kullanıcı dostu sembol arama için katalog.
   Türk hisseleri: kullanıcı "TUPRS" yazsın → arka planda "TUPRS.IS" saklansın.
   ABD hisseleri: aynı kodla zaten Yahoo'da çalışır.
   Kripto: -USD eki ile.

   Liste: BIST 100 + ek likit hisseler + en popüler ABD + büyük kriptolar.
   İhtiyaca göre genişlet — JS file olduğu için anında güncellenir.
   ============================================ */

window.PA_SYMBOLS = [
  // ============ BIST (TR hisseleri) — kullanıcı .IS yazmaz, biz ekleriz ============
  { code: 'AKBNK', yahoo: 'AKBNK.IS', name: 'Akbank',                 market: 'BIST', currency: 'TRY' },
  { code: 'ARCLK', yahoo: 'ARCLK.IS', name: 'Arçelik',                market: 'BIST', currency: 'TRY' },
  { code: 'ASELS', yahoo: 'ASELS.IS', name: 'Aselsan',                market: 'BIST', currency: 'TRY' },
  { code: 'ASUZU', yahoo: 'ASUZU.IS', name: 'Anadolu Isuzu',          market: 'BIST', currency: 'TRY' },
  { code: 'BERA',  yahoo: 'BERA.IS',  name: 'Bera Holding',           market: 'BIST', currency: 'TRY' },
  { code: 'BIMAS', yahoo: 'BIMAS.IS', name: 'BİM Mağazalar',          market: 'BIST', currency: 'TRY' },
  { code: 'BIOEN', yahoo: 'BIOEN.IS', name: 'Biotrend Çevre',         market: 'BIST', currency: 'TRY' },
  { code: 'CCOLA', yahoo: 'CCOLA.IS', name: 'Coca-Cola İçecek',       market: 'BIST', currency: 'TRY' },
  { code: 'CIMSA', yahoo: 'CIMSA.IS', name: 'Çimsa',                  market: 'BIST', currency: 'TRY' },
  { code: 'DOAS',  yahoo: 'DOAS.IS',  name: 'Doğuş Otomotiv',         market: 'BIST', currency: 'TRY' },
  { code: 'DOHOL', yahoo: 'DOHOL.IS', name: 'Doğan Holding',          market: 'BIST', currency: 'TRY' },
  { code: 'EKGYO', yahoo: 'EKGYO.IS', name: 'Emlak Konut GYO',        market: 'BIST', currency: 'TRY' },
  { code: 'ENKAI', yahoo: 'ENKAI.IS', name: 'Enka İnşaat',            market: 'BIST', currency: 'TRY' },
  { code: 'EREGL', yahoo: 'EREGL.IS', name: 'Ereğli Demir Çelik',     market: 'BIST', currency: 'TRY' },
  { code: 'FROTO', yahoo: 'FROTO.IS', name: 'Ford Otosan',            market: 'BIST', currency: 'TRY' },
  { code: 'GARAN', yahoo: 'GARAN.IS', name: 'Garanti BBVA',           market: 'BIST', currency: 'TRY' },
  { code: 'GUBRF', yahoo: 'GUBRF.IS', name: 'Gübre Fabrikaları',      market: 'BIST', currency: 'TRY' },
  { code: 'HALKB', yahoo: 'HALKB.IS', name: 'Halkbank',               market: 'BIST', currency: 'TRY' },
  { code: 'HEKTS', yahoo: 'HEKTS.IS', name: 'Hektaş',                 market: 'BIST', currency: 'TRY' },
  { code: 'ISCTR', yahoo: 'ISCTR.IS', name: 'İş Bankası (C)',         market: 'BIST', currency: 'TRY' },
  { code: 'KCHOL', yahoo: 'KCHOL.IS', name: 'Koç Holding',            market: 'BIST', currency: 'TRY' },
  { code: 'KOZAA', yahoo: 'KOZAA.IS', name: 'Koza Anadolu Metal',     market: 'BIST', currency: 'TRY' },
  { code: 'KOZAL', yahoo: 'KOZAL.IS', name: 'Koza Altın',             market: 'BIST', currency: 'TRY' },
  { code: 'KRDMD', yahoo: 'KRDMD.IS', name: 'Kardemir (D)',           market: 'BIST', currency: 'TRY' },
  { code: 'MGROS', yahoo: 'MGROS.IS', name: 'Migros',                 market: 'BIST', currency: 'TRY' },
  { code: 'ODAS',  yahoo: 'ODAS.IS',  name: 'Odaş Elektrik',          market: 'BIST', currency: 'TRY' },
  { code: 'OYAKC', yahoo: 'OYAKC.IS', name: 'Oyak Çimento',           market: 'BIST', currency: 'TRY' },
  { code: 'PETKM', yahoo: 'PETKM.IS', name: 'Petkim',                 market: 'BIST', currency: 'TRY' },
  { code: 'PGSUS', yahoo: 'PGSUS.IS', name: 'Pegasus',                market: 'BIST', currency: 'TRY' },
  { code: 'SAHOL', yahoo: 'SAHOL.IS', name: 'Sabancı Holding',        market: 'BIST', currency: 'TRY' },
  { code: 'SASA',  yahoo: 'SASA.IS',  name: 'Sasa Polyester',         market: 'BIST', currency: 'TRY' },
  { code: 'SISE',  yahoo: 'SISE.IS',  name: 'Şişecam',                market: 'BIST', currency: 'TRY' },
  { code: 'SOKM',  yahoo: 'SOKM.IS',  name: 'Şok Marketler',          market: 'BIST', currency: 'TRY' },
  { code: 'TAVHL', yahoo: 'TAVHL.IS', name: 'TAV Havalimanları',      market: 'BIST', currency: 'TRY' },
  { code: 'TCELL', yahoo: 'TCELL.IS', name: 'Turkcell',               market: 'BIST', currency: 'TRY' },
  { code: 'THYAO', yahoo: 'THYAO.IS', name: 'Türk Hava Yolları',      market: 'BIST', currency: 'TRY' },
  { code: 'TKFEN', yahoo: 'TKFEN.IS', name: 'Tekfen Holding',         market: 'BIST', currency: 'TRY' },
  { code: 'TOASO', yahoo: 'TOASO.IS', name: 'Tofaş',                  market: 'BIST', currency: 'TRY' },
  { code: 'TTKOM', yahoo: 'TTKOM.IS', name: 'Türk Telekom',           market: 'BIST', currency: 'TRY' },
  { code: 'TTRAK', yahoo: 'TTRAK.IS', name: 'Türk Traktör',           market: 'BIST', currency: 'TRY' },
  { code: 'TUKAS', yahoo: 'TUKAS.IS', name: 'Tukaş',                  market: 'BIST', currency: 'TRY' },
  { code: 'TUPRS', yahoo: 'TUPRS.IS', name: 'Tüpraş',                 market: 'BIST', currency: 'TRY' },
  { code: 'ULKER', yahoo: 'ULKER.IS', name: 'Ülker Bisküvi',          market: 'BIST', currency: 'TRY' },
  { code: 'VAKBN', yahoo: 'VAKBN.IS', name: 'Vakıfbank',              market: 'BIST', currency: 'TRY' },
  { code: 'VESTL', yahoo: 'VESTL.IS', name: 'Vestel',                 market: 'BIST', currency: 'TRY' },
  { code: 'YKBNK', yahoo: 'YKBNK.IS', name: 'Yapı Kredi',             market: 'BIST', currency: 'TRY' },
  { code: 'ZOREN', yahoo: 'ZOREN.IS', name: 'Zorlu Enerji',           market: 'BIST', currency: 'TRY' },
  { code: 'AGHOL', yahoo: 'AGHOL.IS', name: 'Anadolu Grubu Holding',  market: 'BIST', currency: 'TRY' },
  { code: 'ALARK', yahoo: 'ALARK.IS', name: 'Alarko Holding',         market: 'BIST', currency: 'TRY' },
  { code: 'ASTOR', yahoo: 'ASTOR.IS', name: 'Astor Enerji',           market: 'BIST', currency: 'TRY' },
  { code: 'BRSAN', yahoo: 'BRSAN.IS', name: 'Borusan Boru',           market: 'BIST', currency: 'TRY' },
  { code: 'CWENE', yahoo: 'CWENE.IS', name: 'CW Enerji',              market: 'BIST', currency: 'TRY' },
  { code: 'EUREN', yahoo: 'EUREN.IS', name: 'Euro Yatırım Menkul',    market: 'BIST', currency: 'TRY' },
  { code: 'KONTR', yahoo: 'KONTR.IS', name: 'Kontrolmatik Teknoloji', market: 'BIST', currency: 'TRY' },
  { code: 'MAVI',  yahoo: 'MAVI.IS',  name: 'Mavi Giyim',             market: 'BIST', currency: 'TRY' },
  { code: 'OTKAR', yahoo: 'OTKAR.IS', name: 'Otokar',                 market: 'BIST', currency: 'TRY' },
  { code: 'SDTTR', yahoo: 'SDTTR.IS', name: 'SDT Uzay ve Savunma',    market: 'BIST', currency: 'TRY' },
  { code: 'SMRTG', yahoo: 'SMRTG.IS', name: 'Smart Güneş Teknolojileri',market: 'BIST', currency: 'TRY' },

  // ============ ABD HİSSELERİ ============
  { code: 'AAPL', yahoo: 'AAPL', name: 'Apple Inc.',          market: 'NASDAQ', currency: 'USD' },
  { code: 'MSFT', yahoo: 'MSFT', name: 'Microsoft',           market: 'NASDAQ', currency: 'USD' },
  { code: 'GOOGL',yahoo: 'GOOGL',name: 'Alphabet (A)',        market: 'NASDAQ', currency: 'USD' },
  { code: 'AMZN', yahoo: 'AMZN', name: 'Amazon',              market: 'NASDAQ', currency: 'USD' },
  { code: 'META', yahoo: 'META', name: 'Meta Platforms',      market: 'NASDAQ', currency: 'USD' },
  { code: 'NVDA', yahoo: 'NVDA', name: 'NVIDIA',              market: 'NASDAQ', currency: 'USD' },
  { code: 'TSLA', yahoo: 'TSLA', name: 'Tesla',               market: 'NASDAQ', currency: 'USD' },
  { code: 'AMD',  yahoo: 'AMD',  name: 'AMD',                 market: 'NASDAQ', currency: 'USD' },
  { code: 'INTC', yahoo: 'INTC', name: 'Intel',               market: 'NASDAQ', currency: 'USD' },
  { code: 'NFLX', yahoo: 'NFLX', name: 'Netflix',             market: 'NASDAQ', currency: 'USD' },
  { code: 'DIS',  yahoo: 'DIS',  name: 'Disney',              market: 'NYSE',   currency: 'USD' },
  { code: 'BABA', yahoo: 'BABA', name: 'Alibaba',             market: 'NYSE',   currency: 'USD' },
  { code: 'V',    yahoo: 'V',    name: 'Visa',                market: 'NYSE',   currency: 'USD' },
  { code: 'MA',   yahoo: 'MA',   name: 'Mastercard',          market: 'NYSE',   currency: 'USD' },
  { code: 'JPM',  yahoo: 'JPM',  name: 'JPMorgan Chase',      market: 'NYSE',   currency: 'USD' },
  { code: 'BAC',  yahoo: 'BAC',  name: 'Bank of America',     market: 'NYSE',   currency: 'USD' },
  { code: 'KO',   yahoo: 'KO',   name: 'Coca-Cola',           market: 'NYSE',   currency: 'USD' },
  { code: 'PEP',  yahoo: 'PEP',  name: 'PepsiCo',             market: 'NASDAQ', currency: 'USD' },
  { code: 'PG',   yahoo: 'PG',   name: 'Procter & Gamble',    market: 'NYSE',   currency: 'USD' },
  { code: 'JNJ',  yahoo: 'JNJ',  name: 'Johnson & Johnson',   market: 'NYSE',   currency: 'USD' },
  { code: 'WMT',  yahoo: 'WMT',  name: 'Walmart',             market: 'NYSE',   currency: 'USD' },
  { code: 'XOM',  yahoo: 'XOM',  name: 'Exxon Mobil',         market: 'NYSE',   currency: 'USD' },
  { code: 'CVX',  yahoo: 'CVX',  name: 'Chevron',             market: 'NYSE',   currency: 'USD' },
  { code: 'PFE',  yahoo: 'PFE',  name: 'Pfizer',              market: 'NYSE',   currency: 'USD' },
  { code: 'BA',   yahoo: 'BA',   name: 'Boeing',              market: 'NYSE',   currency: 'USD' },
  { code: 'F',    yahoo: 'F',    name: 'Ford',                market: 'NYSE',   currency: 'USD' },
  { code: 'GM',   yahoo: 'GM',   name: 'General Motors',      market: 'NYSE',   currency: 'USD' },
  { code: 'COIN', yahoo: 'COIN', name: 'Coinbase',            market: 'NASDAQ', currency: 'USD' },
  { code: 'PLTR', yahoo: 'PLTR', name: 'Palantir',            market: 'NYSE',   currency: 'USD' },
  { code: 'UBER', yahoo: 'UBER', name: 'Uber',                market: 'NYSE',   currency: 'USD' },

  // ============ KRİPTO ============
  { code: 'BTC-USD', yahoo: 'BTC-USD', name: 'Bitcoin',     market: 'CRYPTO', currency: 'USD' },
  { code: 'ETH-USD', yahoo: 'ETH-USD', name: 'Ethereum',    market: 'CRYPTO', currency: 'USD' },
  { code: 'SOL-USD', yahoo: 'SOL-USD', name: 'Solana',      market: 'CRYPTO', currency: 'USD' },
  { code: 'BNB-USD', yahoo: 'BNB-USD', name: 'BNB',         market: 'CRYPTO', currency: 'USD' },
  { code: 'XRP-USD', yahoo: 'XRP-USD', name: 'Ripple',      market: 'CRYPTO', currency: 'USD' },
  { code: 'DOGE-USD',yahoo: 'DOGE-USD',name: 'Dogecoin',    market: 'CRYPTO', currency: 'USD' },
  { code: 'ADA-USD', yahoo: 'ADA-USD', name: 'Cardano',     market: 'CRYPTO', currency: 'USD' },
  { code: 'AVAX-USD',yahoo: 'AVAX-USD',name: 'Avalanche',   market: 'CRYPTO', currency: 'USD' }
];

/**
 * Sembol kodundan katalog girişi bul.
 * "TUPRS", "TUPRS.IS", "tuprs", "tuprs.is" → aynı sonuç.
 */
window.PA_SYMBOLS_FIND = function (input) {
  if (!input) return null;
  const norm = String(input).trim().toUpperCase();
  if (!norm) return null;
  // Tam code, yahoo, .IS'siz hali — hepsini dene
  return window.PA_SYMBOLS.find(s =>
    s.code === norm ||
    s.yahoo === norm ||
    s.code === norm.replace(/\.IS$/, '') ||
    s.yahoo === (norm.endsWith('.IS') ? norm : norm + '.IS')
  ) || null;
};

/**
 * Autocomplete arama — code + name içinde fuzzy ara.
 * En fazla `limit` sonuç döner. code'la başlayanlar üstte.
 */
window.PA_SYMBOLS_SEARCH = function (query, limit) {
  limit = limit || 8;
  const q = String(query || '').trim().toUpperCase();
  if (!q) return [];
  const startsCode = [];
  const containsCode = [];
  const containsName = [];
  for (const s of window.PA_SYMBOLS) {
    if (s.code.startsWith(q)) startsCode.push(s);
    else if (s.code.includes(q)) containsCode.push(s);
    else if (s.name.toUpperCase().includes(q)) containsName.push(s);
    if (startsCode.length >= limit) break;
  }
  return [...startsCode, ...containsCode, ...containsName].slice(0, limit);
};
