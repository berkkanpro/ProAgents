/* ============================================
   Pro Agents — /api/news  (Vercel Serverless Function)
   v0.6: Görsel çekme çok daha sağlam.
   ============================================
   Google News RSS'i server-side çeker, temiz JSON olarak döndürür.
   CORS problemini burada çözer (tarayıcı doğrudan RSS çekemez).

   v0.6 iyileştirmeleri (görsel yakalama):
     1. RSS parse: <media:thumbnail>, <media:content>, <enclosure>,
        description içindeki <img>, hepsi denenir.
     2. Description içinden GERÇEK yayıncı URL'i çıkarılıp
        kullanılır (Google News'in news.google.com/rss/articles/...
        encoded URL'i yerine). Bu OG başarı oranını kat kat artırıyor.
     3. OG timeout 2 sn → 4 sn (ara yönlendirmeye vakit tanı).
     4. Tarayıcıya çok benzeyen UA + Accept-Language: tr-TR
        (yayıncı sitelerinin bot-reject'inden kurtulmak için).

   Kullanım:
     GET /api/news?keyword=altın
     GET /api/news?keyword=Tüpraş&lang=tr
     GET /api/news?keyword=X&enrich=0    (OG çekimini kapat)

   Cache: Vercel edge cache 10 dk tutar.
   ============================================ */

const { checkBlocklist } = require('./_blocklist');

const SOURCE_COLORS = [
  '#E85D00', '#3498DB', '#9B59B6', '#E74C3C',
  '#2ECC71', '#F39C12', '#1ABC9C', '#FF6B6B'
];

const KEYWORD_EMOJI = {
  // Değerli metaller
  'altın': '🥇', 'altin': '🥇', 'gold': '🥇', 'ons': '🥇', 'gram altın': '🥇',
  'gümüş': '🥈', 'gumus': '🥈', 'silver': '🥈',
  'platin': '⚪', 'platinum': '⚪',
  'paladyum': '⚪', 'palladium': '⚪',
  // Enerji
  'petrol': '🛢️', 'brent': '🛢️', 'oil': '🛢️', 'opec': '🛢️', 'wti': '🛢️',
  'doğalgaz': '🔥', 'dogalgaz': '🔥', 'gas': '🔥', 'lng': '🔥',
  'enerji': '⚡', 'energy': '⚡', 'elektrik': '⚡',
  // Türk enerji & kimya şirketleri
  'tüpraş': '⛽', 'tupras': '⛽',
  'aygaz': '🔥', 'akenrj': '⚡', 'aksen': '⚡',
  // Endüstriyel metaller
  'bakır': '🥉', 'bakir': '🥉', 'copper': '🥉',
  'çelik': '⚙️', 'celik': '⚙️', 'demir': '⚙️', 'iron': '⚙️', 'steel': '⚙️',
  'alüminyum': '⚙️', 'aluminyum': '⚙️', 'aluminum': '⚙️',
  'çinko': '⚙️', 'cinko': '⚙️', 'zinc': '⚙️',
  'lityum': '🔋', 'lithium': '🔋', 'kobalt': '🔋', 'cobalt': '🔋',
  'nikel': '⚙️', 'nickel': '⚙️',
  // Kimya & nadir toprak
  'nadir toprak': '⚗️', 'elementleri': '⚗️', 'rare earth': '⚗️',
  'kimya': '⚗️', 'kimyasal': '⚗️', 'chemical': '⚗️',
  // Borsa & endeksler
  'bist': '📊', 'borsa': '📊', 'endeks': '📊', 'index': '📊',
  's&p': '📊', 'nasdaq': '📊', 'dow': '📊',
  // Para birimleri
  'dolar': '💵', 'usd': '💵', 'usdtry': '💵',
  'euro': '💶', 'eur': '💶', 'eurtry': '💶',
  'sterlin': '💷', 'gbp': '💷',
  'tl': '🇹🇷', 'lira': '🇹🇷', 'türk lirası': '🇹🇷',
  // Kripto
  'bitcoin': '₿', 'btc': '₿',
  'ethereum': '◆', 'eth': '◆',
  'kripto': '🪙', 'crypto': '🪙', 'ripple': '🪙', 'xrp': '🪙', 'bnb': '🪙',
  // Teknoloji şirketleri
  'apple': '🍎', 'aapl': '🍎',
  'tesla': '🚗', 'tsla': '🚗', 'elon musk': '🚀',
  'microsoft': '🪟', 'msft': '🪟',
  'google': '🔍', 'alphabet': '🔍', 'googl': '🔍',
  'meta': '👥', 'facebook': '👥',
  'amazon': '📦', 'amzn': '📦',
  'nvidia': '🎮', 'nvda': '🎮',
  // Türk hisseleri (popüler)
  'thyao': '✈️', 'türk hava yolları': '✈️', 'thy': '✈️',
  'asels': '🛡️', 'aselsan': '🛡️',
  'sahol': '🏦', 'sabancı': '🏦',
  'akbnk': '🏦', 'akbank': '🏦', 'garan': '🏦', 'garanti': '🏦',
  'isctr': '🏦', 'iş bankası': '🏦', 'yapı kredi': '🏦', 'ykbnk': '🏦',
  // Sektörler
  'savunma': '🛡️', 'defense': '🛡️',
  'otomotiv': '🚗', 'automotive': '🚗',
  'inşaat': '🏗️', 'insaat': '🏗️', 'construction': '🏗️',
  'gayrimenkul': '🏠', 'real estate': '🏠',
  'turizm': '🏖️', 'tourism': '🏖️',
  'tarım': '🌾', 'tarim': '🌾', 'buğday': '🌾', 'mısır': '🌽',
  'pamuk': '🧵', 'cotton': '🧵',
  // Makro
  'enflasyon': '📈', 'inflation': '📈', 'tüfe': '📈',
  'faiz': '📉', 'interest rate': '📉', 'merkez bankası': '🏛️', 'tcmb': '🏛️',
  'fed': '🏛️', 'ecb': '🏛️',
  'işsizlik': '👷', 'unemployment': '👷',
  'gdp': '📊', 'gsyih': '📊', 'büyüme': '📊',
  // Olaylar
  'savaş': '⚔️', 'savas': '⚔️', 'war': '⚔️',
  'seçim': '🗳️', 'secim': '🗳️', 'election': '🗳️',
  'deprem': '🌍', 'earthquake': '🌍'
};

const TRUSTED_SOURCES = [
  'Reuters', 'Bloomberg', 'Bloomberg HT', 'BBC', 'Anadolu',
  'AA', 'CNBC', 'Financial Times', 'Wall Street Journal',
  'Hürriyet', 'Milliyet', 'Dünya', 'Ekonomist'
];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(200).end(); return; }

  const keyword = (req.query.keyword || '').toString();
  const lang = (req.query.lang || 'tr').toString();
  const enrich = req.query.enrich !== '0'; // default: on
  const debug = req.query.debug === '1';

  const check = checkBlocklist(keyword);
  if (check.blocked) {
    return res.status(403).json({ ok: false, error: check.reason, keyword });
  }

  const geo = lang === 'tr' ? '&hl=tr&gl=TR&ceid=TR:tr' : '&hl=en-US&gl=US&ceid=US:en';
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(keyword)}${geo}`;

  try {
    const rssRes = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ProAgents/0.5; +https://pro-agents-v2.vercel.app)' }
    });
    if (!rssRes.ok) {
      return res.status(502).json({ ok: false, error: `RSS kaynağı ${rssRes.status} döndü`, keyword });
    }
    const xml = await rssRes.text();

    const rawItems = parseRSS(xml);

    // Tarih + benzerlik filtresi
    const now = Date.now();
    const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
    const seen = new Set();
    const stage1 = [];

    for (const it of rawItems) {
      const ts = new Date(it.pubDate).getTime();
      if (!isFinite(ts) || now - ts > SEVEN_DAYS) continue;
      const key = it.title.toLowerCase().replace(/[^a-z0-9çğıöşüâ ]/gi, '').replace(/\s+/g, ' ').slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      stage1.push({ ...it, ts });
    }

    // En yeni en üstte, en fazla 30 haber
    stage1.sort((a, b) => b.ts - a.ts);
    const top = stage1.slice(0, 30);

    // OpenGraph görsel zenginleştirme (sadece ilk 12 haberde, paralel)
    if (enrich) {
      const needsImage = top.slice(0, 12).filter(it => !it.image);
      if (needsImage.length) {
        await Promise.all(needsImage.map(async it => {
          // Önce gerçek yayıncı URL'ini dene (Google News'in encoded link'i yerine)
          const targetUrl = it.publisherLink || it.link;
          const result = await tryFetchOgImage(targetUrl);
          if (result.ok && result.image) it.image = result.image;
          if (debug) {
            it._og = {
              tried: targetUrl,
              status: result.status,
              ms: result.ms,
              finalUrl: result.finalUrl || null
            };
          }
        }));
      }
    }

    const items = top.map(it => {
      const ageMs = now - it.ts;
      const priority = assignPriority(ageMs, it.source);
      const sourceColor = SOURCE_COLORS[hashCode(it.source || 'other') % SOURCE_COLORS.length];
      const emoji = pickEmoji(keyword, it.title);
      return {
        id: hashCode(it.link).toString(36),
        title: it.title,
        link: it.link,
        source: it.source || extractSourceFromTitle(it.title) || 'Kaynak',
        sourceColor,
        pubDate: it.pubDate,
        time: timeAgoTR(ageMs),
        summary: it.description || '',
        image: it.image || null,
        imgEmoji: emoji,
        imgClass: `g${(hashCode(it.link) % 5) + 1}`,
        priority,
        matched: keyword
      };
    });

    if (debug) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=300');
    }
    res.status(200).json({
      ok: true,
      keyword,
      count: items.length,
      items,
      fetchedAt: new Date().toISOString(),
      ...(debug ? { debug: { ogSummary: summarizeOgStatuses(top.slice(0, 12)) } } : {})
    });

  } catch (err) {
    console.error('news api error:', err);
    res.status(500).json({ ok: false, error: 'RSS çekilirken hata oldu', detail: err.message, keyword });
  }
};

// ======== HELPERS ========

function parseRSS(xml) {
  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRe.exec(xml)) !== null) {
    const block = m[1];

    const title       = pickTag(block, 'title');
    const link        = pickTag(block, 'link');
    const pubDate     = pickTag(block, 'pubDate');
    const source      = pickTag(block, 'source');
    const descriptionRaw = pickTag(block, 'description');
    const description = descriptionRaw
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();

    // RSS içinden görsel yakala — çok katmanlı.
    let image = null;
    let mm;
    // <media:thumbnail url="...">
    if (!image && (mm = block.match(/<media:thumbnail[^>]*url=["']([^"']+)["']/i))) image = mm[1];
    // <media:content url="...">
    if (!image && (mm = block.match(/<media:content[^>]*url=["']([^"']+)["']/i))) image = mm[1];
    // <enclosure url="..." type="image/...">
    if (!image && (mm = block.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*type=["']image\//i))) image = mm[1];
    // description içindeki <img src="...">
    if (!image) {
      const imgMatch = descriptionRaw.match(/<img[^>]*src=["']([^"']+)["']/i);
      if (imgMatch) image = imgMatch[1];
    }

    // Google News description'ı genelde yayıncının gerçek URL'ine link verir.
    // Bunu yakalayıp publisherLink olarak ayrı tutarız — OG fetch bu URL'e gider.
    let publisherLink = null;
    const hrefMatch = descriptionRaw.match(/<a[^>]*href=["']([^"']+)["']/i);
    if (hrefMatch && hrefMatch[1] && !/news\.google\.com/.test(hrefMatch[1])) {
      publisherLink = hrefMatch[1];
    }

    if (title && link) {
      items.push({
        title: cleanText(title),
        link,
        publisherLink,       // OG fetch için — Google News redirect'ini atla
        pubDate,
        source: cleanText(source),
        description,
        image
      });
    }
  }
  return items;
}

function pickTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`);
  const match = block.match(re);
  if (!match) return '';
  return match[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
}

function cleanText(s) {
  return (s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .trim();
}

function extractSourceFromTitle(title) {
  const parts = (title || '').split(' - ');
  if (parts.length > 1) return parts[parts.length - 1].trim();
  return null;
}

function assignPriority(ageMs, source) {
  const HOUR = 60 * 60 * 1000;
  const trusted = TRUSTED_SOURCES.some(s => (source || '').toLowerCase().includes(s.toLowerCase()));
  if (ageMs < 2 * HOUR && trusted) return 'high';
  if (ageMs < 6 * HOUR) return 'mid';
  if (ageMs > 48 * HOUR) return 'low';
  return 'mid';
}

function pickEmoji(keyword, title) {
  const text = ((keyword || '') + ' ' + (title || '')).toLowerCase();
  for (const [k, v] of Object.entries(KEYWORD_EMOJI)) {
    if (text.includes(k)) return v;
  }
  return '📰';
}

function timeAgoTR(ms) {
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec} sn önce`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} dk önce`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} saat önce`;
  const day = Math.round(hr / 24);
  return `${day} gün önce`;
}

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/**
 * Bir haber linkine kısa süre (4 sn) istek atıp <meta property="og:image"> çek.
 * Her zaman { ok, image, status, ms, finalUrl } objesi döndürür — debug için.
 * Tarayıcı-benzeri User-Agent kullanır (yayıncı sitelerinin bot-reject'ini atlat).
 */
async function tryFetchOgImage(url) {
  const t0 = Date.now();
  if (!url || typeof url !== 'string') {
    return { ok: false, image: null, status: 'no-url', ms: 0, finalUrl: null };
  }
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 4000);
    const r = await fetch(url, {
      headers: {
        // Tarayıcı-benzeri UA: yayıncı siteleri bot UA'larını 403 ile döner
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
        'Accept-Encoding': 'identity'
      },
      signal: ctrl.signal,
      redirect: 'follow'
    });
    clearTimeout(to);
    const finalUrl = r.url || url;
    if (!r.ok) {
      return { ok: false, image: null, status: 'http-' + r.status, ms: Date.now() - t0, finalUrl };
    }
    const buf = await r.arrayBuffer();
    const head = Buffer.from(buf.slice(0, 80 * 1024)).toString('utf8');
    const image = extractOgImage(head, finalUrl);
    return {
      ok: !!image,
      image,
      status: image ? 'ok' : 'no-meta',
      ms: Date.now() - t0,
      finalUrl
    };
  } catch (e) {
    const status = (e && e.name === 'AbortError') ? 'timeout' : 'error';
    return { ok: false, image: null, status, ms: Date.now() - t0, finalUrl: null };
  }
}

function summarizeOgStatuses(items) {
  const counts = {};
  items.forEach(it => {
    const s = (it._og && it._og.status) || (it.image ? 'rss-image' : 'no-attempt');
    counts[s] = (counts[s] || 0) + 1;
  });
  return counts;
}

function extractOgImage(html, pageUrl) {
  if (!html) return null;
  // og:image, og:image:secure_url, twitter:image, itemprop=image — sırayla dene
  const patterns = [
    /<meta[^>]+property=["']og:image:secure_url["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+name=["']twitter:image:src["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+itemprop=["']image["'][^>]+content=["']([^"']+)["']/i,
    // ters sıra (content önce, property sonra)
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i,
    // link rel="image_src"
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m && m[1]) {
      const u = absolutize(m[1], pageUrl);
      if (u) return u;
    }
  }
  // Son çare: HTML içindeki ilk "büyük görünümlü" <img> (width ≥ 300 veya CDN path'i)
  const imgRe = /<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp)(?:\?[^"']*)?)["']/gi;
  let im;
  while ((im = imgRe.exec(html)) !== null) {
    const src = im[1];
    if (/logo|icon|sprite|pixel|blank|avatar/i.test(src)) continue;
    return absolutize(src, pageUrl);
  }
  return null;
}

function absolutize(src, base) {
  try {
    return new URL(src, base).toString();
  } catch (_) {
    return src;
  }
}
