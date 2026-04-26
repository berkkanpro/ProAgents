/* ============================================
   Pro Agents — Borsa Sembol Kataloğu (v0.8)
   ============================================
   Burak'ın isteğine göre KISITLI liste — abidik gubidik şeyler yok.
   Tüm BIST hisseleri + sadece 4 büyük kripto + S&P + altın/gümüş/platin +
   altın varyasyonları (Gram/Çeyrek/Yarım/Tam — TL bazında, türetilmiş).

   Yapı:
     { code, yahoo, name, group, currency, derive? }
       group: 'fx' | 'tr' | 'us' | 'crypto' | 'commodity' | 'gold-tr'
       derive: var ise türetme formülü (synthetic)
              { type: 'gram-gold-try', factor: 1.75 } gibi.
   ============================================ */

window.PA_BORSA_SYMBOLS = [

  // ============ FX (Para birimleri — TL bazlı) ============
  { code: 'USDTRY', yahoo: 'USDTRY=X', name: 'Dolar / TL',     group: 'fx', currency: 'TRY' },
  { code: 'EURTRY', yahoo: 'EURTRY=X', name: 'Euro / TL',      group: 'fx', currency: 'TRY' },
  { code: 'GBPTRY', yahoo: 'GBPTRY=X', name: 'Sterlin / TL',   group: 'fx', currency: 'TRY' },
  { code: 'EURUSD', yahoo: 'EURUSD=X', name: 'Euro / Dolar',   group: 'fx', currency: 'USD' },

  // ============ EMTİA — Ons bazlı (USD) ============
  { code: 'XAUUSD', yahoo: 'GC=F', name: 'Altın (Ons)',        group: 'commodity', currency: 'USD' },
  { code: 'XAGUSD', yahoo: 'SI=F', name: 'Gümüş (Ons)',        group: 'commodity', currency: 'USD' },
  { code: 'XPTUSD', yahoo: 'PL=F', name: 'Platin (Ons)',       group: 'commodity', currency: 'USD' },
  { code: 'BRENT',  yahoo: 'BZ=F', name: 'Brent Petrol',       group: 'commodity', currency: 'USD' },

  // ============ ALTIN VARYASYONLARI (TL — türetilmiş) ============
  // Yahoo'da bu sembol yok — XAU=GC=F × USDTRY ÷ 31.1035 üzerinden hesaplanır.
  // factor: 1 troy oz cinsi GR'a çevirilince çarpan.
  // Çeyrek = 1.75 gr, Yarım = 3.50 gr, Tam (Cumhuriyet) = 7.00 gr (Türk standardı).
  { code: 'GRAMTRY', yahoo: 'SYNTH:GRAMTRY', name: 'Gram Altın',    group: 'gold-tr', currency: 'TRY',
    derive: { type: 'gold-tr', grams: 1.0 } },
  { code: 'CEYREK',  yahoo: 'SYNTH:CEYREK',  name: 'Çeyrek Altın',  group: 'gold-tr', currency: 'TRY',
    derive: { type: 'gold-tr', grams: 1.75 } },
  { code: 'YARIM',   yahoo: 'SYNTH:YARIM',   name: 'Yarım Altın',   group: 'gold-tr', currency: 'TRY',
    derive: { type: 'gold-tr', grams: 3.50 } },
  { code: 'TAMALTIN',yahoo: 'SYNTH:TAMALTIN',name: 'Tam Altın (Cumhuriyet)', group: 'gold-tr', currency: 'TRY',
    derive: { type: 'gold-tr', grams: 7.00 } },

  // ============ ABD ENDEKS ============
  { code: 'SP500',  yahoo: '^GSPC', name: 'S&P 500',            group: 'us', currency: 'USD' },
  { code: 'NASDAQ', yahoo: '^IXIC', name: 'Nasdaq Composite',   group: 'us', currency: 'USD' },
  { code: 'DOW',    yahoo: '^DJI',  name: 'Dow Jones',          group: 'us', currency: 'USD' },

  // ============ KRİPTO — sadece 4 büyük (BTC, ETH, BNB, XRP) ============
  { code: 'BTC', yahoo: 'BTC-USD', name: 'Bitcoin',  group: 'crypto', currency: 'USD' },
  { code: 'ETH', yahoo: 'ETH-USD', name: 'Ethereum', group: 'crypto', currency: 'USD' },
  { code: 'BNB', yahoo: 'BNB-USD', name: 'Binance Coin', group: 'crypto', currency: 'USD' },
  { code: 'XRP', yahoo: 'XRP-USD', name: 'Ripple',   group: 'crypto', currency: 'USD' },

  // ============ BIST 100 ENDEKSİ ============
  { code: 'XU100', yahoo: 'XU100.IS', name: 'BIST 100',         group: 'tr', currency: 'TRY' },

  // ============ BIST HİSSELERİ — investor/symbols.js'den senkron ============
  { code: 'AKBNK', yahoo: 'AKBNK.IS', name: 'Akbank',                 group: 'tr', currency: 'TRY' },
  { code: 'ARCLK', yahoo: 'ARCLK.IS', name: 'Arçelik',                group: 'tr', currency: 'TRY' },
  { code: 'ASELS', yahoo: 'ASELS.IS', name: 'Aselsan',                group: 'tr', currency: 'TRY' },
  { code: 'ASUZU', yahoo: 'ASUZU.IS', name: 'Anadolu Isuzu',          group: 'tr', currency: 'TRY' },
  { code: 'BERA',  yahoo: 'BERA.IS',  name: 'Bera Holding',           group: 'tr', currency: 'TRY' },
  { code: 'BIMAS', yahoo: 'BIMAS.IS', name: 'BİM Mağazalar',          group: 'tr', currency: 'TRY' },
  { code: 'BIOEN', yahoo: 'BIOEN.IS', name: 'Biotrend Çevre',         group: 'tr', currency: 'TRY' },
  { code: 'CCOLA', yahoo: 'CCOLA.IS', name: 'Coca-Cola İçecek',       group: 'tr', currency: 'TRY' },
  { code: 'CIMSA', yahoo: 'CIMSA.IS', name: 'Çimsa',                  group: 'tr', currency: 'TRY' },
  { code: 'DOAS',  yahoo: 'DOAS.IS',  name: 'Doğuş Otomotiv',         group: 'tr', currency: 'TRY' },
  { code: 'DOHOL', yahoo: 'DOHOL.IS', name: 'Doğan Holding',          group: 'tr', currency: 'TRY' },
  { code: 'EKGYO', yahoo: 'EKGYO.IS', name: 'Emlak Konut GYO',        group: 'tr', currency: 'TRY' },
  { code: 'ENKAI', yahoo: 'ENKAI.IS', name: 'Enka İnşaat',            group: 'tr', currency: 'TRY' },
  { code: 'EREGL', yahoo: 'EREGL.IS', name: 'Ereğli Demir Çelik',     group: 'tr', currency: 'TRY' },
  { code: 'FROTO', yahoo: 'FROTO.IS', name: 'Ford Otosan',            group: 'tr', currency: 'TRY' },
  { code: 'GARAN', yahoo: 'GARAN.IS', name: 'Garanti BBVA',           group: 'tr', currency: 'TRY' },
  { code: 'GUBRF', yahoo: 'GUBRF.IS', name: 'Gübre Fabrikaları',      group: 'tr', currency: 'TRY' },
  { code: 'HALKB', yahoo: 'HALKB.IS', name: 'Halkbank',               group: 'tr', currency: 'TRY' },
  { code: 'HEKTS', yahoo: 'HEKTS.IS', name: 'Hektaş',                 group: 'tr', currency: 'TRY' },
  { code: 'ISCTR', yahoo: 'ISCTR.IS', name: 'İş Bankası (C)',         group: 'tr', currency: 'TRY' },
  { code: 'KCHOL', yahoo: 'KCHOL.IS', name: 'Koç Holding',            group: 'tr', currency: 'TRY' },
  { code: 'KOZAA', yahoo: 'KOZAA.IS', name: 'Koza Anadolu Metal',     group: 'tr', currency: 'TRY' },
  { code: 'KOZAL', yahoo: 'KOZAL.IS', name: 'Koza Altın',             group: 'tr', currency: 'TRY' },
  { code: 'KRDMD', yahoo: 'KRDMD.IS', name: 'Kardemir (D)',           group: 'tr', currency: 'TRY' },
  { code: 'MGROS', yahoo: 'MGROS.IS', name: 'Migros',                 group: 'tr', currency: 'TRY' },
  { code: 'ODAS',  yahoo: 'ODAS.IS',  name: 'Odaş Elektrik',          group: 'tr', currency: 'TRY' },
  { code: 'OYAKC', yahoo: 'OYAKC.IS', name: 'Oyak Çimento',           group: 'tr', currency: 'TRY' },
  { code: 'PETKM', yahoo: 'PETKM.IS', name: 'Petkim',                 group: 'tr', currency: 'TRY' },
  { code: 'PGSUS', yahoo: 'PGSUS.IS', name: 'Pegasus',                group: 'tr', currency: 'TRY' },
  { code: 'SAHOL', yahoo: 'SAHOL.IS', name: 'Sabancı Holding',        group: 'tr', currency: 'TRY' },
  { code: 'SASA',  yahoo: 'SASA.IS',  name: 'Sasa Polyester',         group: 'tr', currency: 'TRY' },
  { code: 'SISE',  yahoo: 'SISE.IS',  name: 'Şişecam',                group: 'tr', currency: 'TRY' },
  { code: 'SOKM',  yahoo: 'SOKM.IS',  name: 'Şok Marketler',          group: 'tr', currency: 'TRY' },
  { code: 'TAVHL', yahoo: 'TAVHL.IS', name: 'TAV Havalimanları',      group: 'tr', currency: 'TRY' },
  { code: 'TCELL', yahoo: 'TCELL.IS', name: 'Turkcell',               group: 'tr', currency: 'TRY' },
  { code: 'THYAO', yahoo: 'THYAO.IS', name: 'Türk Hava Yolları',      group: 'tr', currency: 'TRY' },
  { code: 'TKFEN', yahoo: 'TKFEN.IS', name: 'Tekfen Holding',         group: 'tr', currency: 'TRY' },
  { code: 'TOASO', yahoo: 'TOASO.IS', name: 'Tofaş',                  group: 'tr', currency: 'TRY' },
  { code: 'TTKOM', yahoo: 'TTKOM.IS', name: 'Türk Telekom',           group: 'tr', currency: 'TRY' },
  { code: 'TTRAK', yahoo: 'TTRAK.IS', name: 'Türk Traktör',           group: 'tr', currency: 'TRY' },
  { code: 'TUKAS', yahoo: 'TUKAS.IS', name: 'Tukaş',                  group: 'tr', currency: 'TRY' },
  { code: 'TUPRS', yahoo: 'TUPRS.IS', name: 'Tüpraş',                 group: 'tr', currency: 'TRY' },
  { code: 'ULKER', yahoo: 'ULKER.IS', name: 'Ülker Bisküvi',          group: 'tr', currency: 'TRY' },
  { code: 'VAKBN', yahoo: 'VAKBN.IS', name: 'Vakıfbank',              group: 'tr', currency: 'TRY' },
  { code: 'VESTL', yahoo: 'VESTL.IS', name: 'Vestel',                 group: 'tr', currency: 'TRY' },
  { code: 'YKBNK', yahoo: 'YKBNK.IS', name: 'Yapı Kredi',             group: 'tr', currency: 'TRY' },
  { code: 'ZOREN', yahoo: 'ZOREN.IS', name: 'Zorlu Enerji',           group: 'tr', currency: 'TRY' },
  { code: 'AGHOL', yahoo: 'AGHOL.IS', name: 'Anadolu Grubu Holding',  group: 'tr', currency: 'TRY' },
  { code: 'ALARK', yahoo: 'ALARK.IS', name: 'Alarko Holding',         group: 'tr', currency: 'TRY' },
  { code: 'ASTOR', yahoo: 'ASTOR.IS', name: 'Astor Enerji',           group: 'tr', currency: 'TRY' },
  { code: 'BRSAN', yahoo: 'BRSAN.IS', name: 'Borusan Boru',           group: 'tr', currency: 'TRY' },
  { code: 'CWENE', yahoo: 'CWENE.IS', name: 'CW Enerji',              group: 'tr', currency: 'TRY' },
  { code: 'EUREN', yahoo: 'EUREN.IS', name: 'Euro Yatırım Menkul',    group: 'tr', currency: 'TRY' },
  { code: 'KONTR', yahoo: 'KONTR.IS', name: 'Kontrolmatik Teknoloji', group: 'tr', currency: 'TRY' },
  { code: 'MAVI',  yahoo: 'MAVI.IS',  name: 'Mavi Giyim',             group: 'tr', currency: 'TRY' },
  { code: 'OTKAR', yahoo: 'OTKAR.IS', name: 'Otokar',                 group: 'tr', currency: 'TRY' },
  { code: 'SDTTR', yahoo: 'SDTTR.IS', name: 'SDT Uzay ve Savunma',    group: 'tr', currency: 'TRY' },
  { code: 'SMRTG', yahoo: 'SMRTG.IS', name: 'Smart Güneş Teknolojileri', group: 'tr', currency: 'TRY' }
];

// Hızlı arama yardımcısı
window.PA_BORSA_FIND = function (q) {
  if (!q) return null;
  const k = q.toUpperCase().trim().replace(/\.IS$/, '');
  return window.PA_BORSA_SYMBOLS.find(s =>
    s.code === k || s.yahoo.toUpperCase() === q.toUpperCase()
  ) || null;
};

window.PA_BORSA_SEARCH = function (q, limit = 10) {
  if (!q || q.length < 1) return [];
  const k = q.toUpperCase().trim();
  const list = window.PA_BORSA_SYMBOLS;
  const exact = [], starts = [], contains = [];
  for (const s of list) {
    const code = s.code.toUpperCase();
    const name = s.name.toUpperCase();
    if (code === k) { exact.push(s); }
    else if (code.startsWith(k) || name.startsWith(k)) { starts.push(s); }
    else if (code.includes(k) || name.includes(k)) { contains.push(s); }
  }
  return [...exact, ...starts, ...contains].slice(0, limit);
};

// Group label sözlüğü
window.PA_BORSA_GROUPS = {
  fx:        { label: 'Döviz',      icon: '💱' },
  tr:        { label: 'TR Borsa',   icon: '🇹🇷' },
  us:        { label: 'ABD Borsa',  icon: '🇺🇸' },
  crypto:    { label: 'Kripto',     icon: '₿'  },
  commodity: { label: 'Emtia',      icon: '🪙' },
  'gold-tr': { label: 'Altın (TL)', icon: '🥇' }
};
