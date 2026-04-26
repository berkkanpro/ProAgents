/* ============================================
   Pro Agents v0.5 — JavaScript
   Yenilikler:
   - Sunucuyla birebir aynı blocklist normalize + OSA-1 mantığı (prono, p0rno yakalanır)
   - Keyword'e tıkla → o keyword'ün haberleri süzülsün (çoklu seçim mümkün)
   - Keyword üzerindeki × → sadece silme (filtreleme tetiklemez)
   - Refresh (↻) → tüm filtreleri sıfırlar + haberleri tekrar çeker
   - Canlı ticker (/api/ticker) 60 sn'de bir tazelenir
   ============================================ */

/* ============================================================
   BLOCKLIST — Sunucudaki _blocklist.js ile birebir aynı mantık.
   Buradaki amaç: kullanıcı Enter'a basmadan uyaralım, yine de
   sunucuda ikinci kapı var (spoof edilirse orada durur).
   ============================================================ */
const CLIENT_BLOCKLIST = [
  // --- Türkçe küfür / argo ---
  'sik', 'sikis', 'sikim', 'amcik', 'amina',
  'orospu', 'kahpe', 'pic', 'ibne', 'gavat', 'got deligi',
  'yarrak', 'yarak', 'tasak', 'fahise',
  // --- Porno / yetişkin ---
  'porno', 'porn', 'pornografi', 'xxx', 'hardcore', 'nude', 'ciplak',
  'seks', 'seksi', 'sex', 'sexy', 'erotik', 'erotic', 'hentai', 'fetis',
  'onlyfans', 'camgirl', 'escort', 'eskort', 'masoz',
  'travesti', 'anal', 'oral seks',
  // --- Tanınmış yetişkin oyuncular ---
  'mia khalifa', 'riley reid', 'sasha grey', 'abella danger', 'lana rhoades',
  'asa akira', 'johnny sins', 'brandi love',
  // --- Uyuşturucu ---
  'esrar nasil', 'kokain satin', 'eroin satin',
  // --- Şiddet / nefret ---
  'kendimi oldur', 'intihar nasil'
];

const TR_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
const LEET_MAP = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '$': 's', '@': 'a', '!': 'i' };

function trToAscii(s) { return s.replace(/[çğıöşüâîû]/g, ch => TR_MAP[ch] || ch); }
function leetToLetters(s) { return s.replace(/[0134578$@!]/g, ch => LEET_MAP[ch] || ch); }
function collapseRepeats(s) { return s.replace(/([a-z])\1+/g, '$1'); }

function normalizeKW(s) {
  if (!s || typeof s !== 'string') return '';
  let t = s.toLowerCase().trim();
  t = trToAscii(t);
  t = leetToLetters(t);
  t = t.replace(/[^a-z0-9 ]/g, '');
  t = collapseRepeats(t);
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

// Pre-collapse: collapseRepeats atlanır — "xxx" → "xxx" korunur.
function normalizeKWPreCollapse(s) {
  if (!s || typeof s !== 'string') return '';
  let t = s.toLowerCase().trim();
  t = trToAscii(t);
  t = leetToLetters(t);
  t = t.replace(/[^a-z0-9 ]/g, '');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

function osaDistance(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = [];
  for (let i = 0; i <= m; i++) dp.push(new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function clientCheckBlocklist(text) {
  if (!text || typeof text !== 'string') return { blocked: true, reason: 'Geçersiz kelime.' };
  const raw = text.trim();
  if (raw.length < 2) return { blocked: true, reason: 'Çok kısa kelime.' };
  if (raw.length > 80) return { blocked: true, reason: 'Çok uzun (max 80 karakter).' };
  const norm = normalizeKW(raw);
  const normPre = normalizeKWPreCollapse(raw);
  if (!norm && !normPre) return { blocked: true, reason: 'Geçersiz kelime.' };
  const normNoSpace = norm.replace(/\s/g, '');
  const normPreNoSpace = normPre.replace(/\s/g, '');
  const tokens = norm.split(' ').filter(Boolean);
  const tokensPre = normPre.split(' ').filter(Boolean);

  const REASON = 'Bu kelime iş kapsamı dışında.';

  for (const bad of CLIENT_BLOCKLIST) {
    const isMulti = bad.includes(' ');
    const isShort = !isMulti && bad.length <= 4;

    // Uzun tek kelimeli: substring + OSA
    if (!isMulti && !isShort) {
      if (norm.includes(bad) || normPre.includes(bad)) return { blocked: true, reason: REASON, matched: bad };
      if (normNoSpace.includes(bad) || normPreNoSpace.includes(bad)) return { blocked: true, reason: REASON, matched: bad };
      if (normNoSpace.length >= 4
          && Math.abs(normNoSpace.length - bad.length) <= 1
          && osaDistance(normNoSpace, bad) <= 1) {
        return { blocked: true, reason: REASON, matched: bad };
      }
      for (const tok of tokens) {
        if (tok.length < 4) continue;
        if (Math.abs(tok.length - bad.length) > 1) continue;
        if (osaDistance(tok, bad) <= 1) {
          return { blocked: true, reason: REASON, matched: bad };
        }
      }
    }

    // Kısa (≤4 harf): sadece tam-token eşitliği — yanlış-pozitif (analiz, picasso) önlenir
    if (isShort) {
      if (tokens.includes(bad) || tokensPre.includes(bad)) {
        return { blocked: true, reason: REASON, matched: bad };
      }
    }

    // Çok kelimeli girdi
    if (isMulti) {
      if (norm.includes(bad) || normPre.includes(bad)) return { blocked: true, reason: REASON, matched: bad };
      if (osaDistance(norm, bad) <= 1) return { blocked: true, reason: REASON, matched: bad };
    }
  }
  return { blocked: false };
}

// ======== VARSAYILAN KEYWORD'LER ========
const defaultKeywords = [
  { text: 'Tüpraş',                   color: '#E85D00' },
  { text: 'nadir toprak elementleri', color: '#9B59B6' },
  { text: 'altın',                    color: '#F1C40F' }
];

const KW_COLORS = ['#E85D00','#3498DB','#9B59B6','#E74C3C','#2ECC71','#F39C12','#1ABC9C','#FF6B6B','#FFA502','#7B68EE'];

// ======== STATE ========
let keywords       = loadKeywords();
let starredIds     = loadStarred();
let newsByKeyword  = {};
let activeFilter   = 'all';        // priority filtresi (all / high / mid / low / starred)
let activeKeywords = new Set();    // kullanıcı hangi keyword'lere tıkladıysa (çoklu)
let currentView    = 'grid';
let tickerTimer    = null;

// ======== PERSISTENCE ========
const LS_KEYWORDS = 'pa_keywords_v1';
const LS_STARRED  = 'pa_starred_v1';

function loadKeywords() {
  try {
    const raw = localStorage.getItem(LS_KEYWORDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return [...defaultKeywords];
}
function saveKeywords() {
  try { localStorage.setItem(LS_KEYWORDS, JSON.stringify(keywords)); } catch (_) {}
}
function loadStarred() {
  try {
    const raw = localStorage.getItem(LS_STARRED);
    if (raw) return new Set(JSON.parse(raw));
  } catch (_) {}
  return new Set();
}
function saveStarred() {
  try { localStorage.setItem(LS_STARRED, JSON.stringify([...starredIds])); } catch (_) {}
}

// ======== DOM HAZIR ========
document.addEventListener('DOMContentLoaded', () => {
  renderKeywords();
  renderNews();
  bindEvents();
  fetchAllNews();
  startTicker();
  console.log('⚡ Pro Agents v0.5 hazır. Hoş geldin Burak!');
});

// ======== KEYWORD RENDER ========
function renderKeywords() {
  const container = document.getElementById('keywords');
  const count = document.getElementById('kwCount');
  container.innerHTML = '';

  keywords.forEach((kw, idx) => {
    const isActive = activeKeywords.has(kw.text);
    const pill = document.createElement('span');
    pill.className = 'kw' + (isActive ? ' active' : '');
    pill.title = isActive ? 'Süzmeyi kaldır' : 'Sadece bu kelimenin haberlerini göster';
    pill.style.setProperty('--kw-color', kw.color);

    pill.innerHTML = `
      <span class="dot" style="background:${kw.color}"></span>
      <span class="kw-text">${escapeHtml(kw.text)}</span>
      <button class="kw-x" aria-label="Sil" title="Sil">×</button>
    `;

    // Gövdeye tıklama → süzme aç/kapa
    pill.addEventListener('click', (e) => {
      if (e.target.closest('.kw-x')) return; // × butonu ayrı işlenir
      toggleKeywordFilter(kw.text);
    });

    // × butonuna tıklama → silme (filtreyi tetiklemez)
    pill.querySelector('.kw-x').addEventListener('click', (e) => {
      e.stopPropagation();
      removeKeyword(idx);
    });

    container.appendChild(pill);
  });

  count.textContent = keywords.length;
}

function toggleKeywordFilter(kwText) {
  if (activeKeywords.has(kwText)) activeKeywords.delete(kwText);
  else activeKeywords.add(kwText);
  renderKeywords();
  renderNews();
}

function addKeyword(textOverride) {
  const input = document.getElementById('newKeyword');
  const text = (textOverride || input.value).trim();
  if (!text) return;

  const check = clientCheckBlocklist(text);
  if (check.blocked) {
    flashInputError(check.reason);
    return;
  }

  const lower = text.toLowerCase();
  if (keywords.some(k => k.text.toLowerCase() === lower)) {
    input.value = '';
    flashInputError('Bu kelime zaten listede.');
    return;
  }

  keywords.push({ text, color: KW_COLORS[keywords.length % KW_COLORS.length] });
  input.value = '';
  saveKeywords();
  renderKeywords();
  fetchNewsFor(text);
  renderNews();
}

function removeKeyword(idx) {
  const removed = keywords.splice(idx, 1)[0];
  if (removed) {
    delete newsByKeyword[removed.text];
    activeKeywords.delete(removed.text);
  }
  saveKeywords();
  renderKeywords();
  renderNews();
}

function flashInputError(msg) {
  const input = document.getElementById('newKeyword');
  const original = input.placeholder;
  input.value = '';
  input.placeholder = '⚠ ' + msg;
  input.classList.add('err');
  setTimeout(() => {
    input.placeholder = original;
    input.classList.remove('err');
  }, 2200);
}

// ======== HABER ÇEKME ========
async function fetchNewsFor(keyword) {
  newsByKeyword[keyword] = { status: 'loading', items: [], error: null };
  renderNews();
  try {
    const url = `/api/news?keyword=${encodeURIComponent(keyword)}&lang=tr`;
    const r = await fetch(url);
    const data = await r.json();
    if (!r.ok || !data.ok) {
      newsByKeyword[keyword] = { status: 'error', items: [], error: data.error || `HTTP ${r.status}` };
    } else {
      newsByKeyword[keyword] = {
        status: 'ok',
        items: data.items || [],
        loadedAt: data.fetchedAt,
        error: null
      };
    }
  } catch (err) {
    newsByKeyword[keyword] = { status: 'error', items: [], error: err.message || 'Ağ hatası' };
  }
  renderNews();
}

function fetchAllNews() {
  keywords.forEach(k => fetchNewsFor(k.text));
}

function mergedItems() {
  const all = [];
  const seenLinks = new Set();
  for (const kw of keywords) {
    const bucket = newsByKeyword[kw.text];
    if (!bucket || bucket.status !== 'ok') continue;
    for (const it of bucket.items) {
      if (seenLinks.has(it.link)) continue;
      seenLinks.add(it.link);
      all.push({ ...it, matchedColor: kw.color });
    }
  }
  all.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
  return all;
}

function anyLoading() { return Object.values(newsByKeyword).some(b => b && b.status === 'loading'); }

// ======== HABER RENDER ========
function renderNews() {
  const container = document.getElementById('newsList');
  container.innerHTML = '';

  const all = mergedItems();

  // Önce keyword-süzme, sonra priority-süzme
  const kwFiltered = activeKeywords.size === 0
    ? all
    : all.filter(n => n.matched && activeKeywords.has(n.matched));

  const filtered = kwFiltered.filter(n => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'starred') return starredIds.has(n.id);
    return n.priority === activeFilter;
  });

  if (anyLoading() && all.length === 0) {
    container.innerHTML = `
      <div class="news-state loading">
        <div class="spinner"></div>
        <div>Haberler çekiliyor… Google News RSS'ten canlı akış hazırlanıyor.</div>
      </div>`;
    return;
  }

  if (filtered.length === 0) {
    const errorKws = Object.entries(newsByKeyword)
      .filter(([, b]) => b.status === 'error')
      .map(([k, b]) => `<b>${escapeHtml(k)}</b> (${escapeHtml(b.error)})`);
    const kwHint = activeKeywords.size > 0
      ? `Süzme aktif: <b>${[...activeKeywords].map(escapeHtml).join(', ')}</b>. Kaldırmak için keyword'e tekrar tıkla ya da ↻ ile sıfırla.`
      : (keywords.length === 0
          ? 'Önce sol panelden bir anahtar kelime ekle.'
          : 'Bu filtrede haber bulunamadı.');
    container.innerHTML = `
      <div class="news-state empty">
        <div style="font-size:42px;">${activeFilter === 'starred' ? '⭐' : '🔍'}</div>
        <div>${activeFilter === 'starred'
          ? 'Henüz yıldızladığın haber yok. Kartların üstündeki ☆ ikonuna bas.'
          : kwHint}</div>
        ${errorKws.length ? `<div class="errlist">⚠ Hata: ${errorKws.join(', ')}</div>` : ''}
      </div>`;
    return;
  }

  if (anyLoading()) {
    const bar = document.createElement('div');
    bar.className = 'news-state loading-strip';
    bar.innerHTML = `<div class="spinner small"></div><span>Bazı keyword'ler hâlâ yükleniyor…</span>`;
    container.appendChild(bar);
  }

  filtered.forEach(n => {
    const starred = starredIds.has(n.id);
    const matchedKw = keywords.find(k => k.text.toLowerCase() === (n.matched || '').toLowerCase());
    const card = document.createElement('article');
    card.className = 'news-card' + (starred ? ' starred' : '');
    card.dataset.id = n.id;

    // v0.8.2: Görsel — anahtar kelimeye/başlığa göre büyük emoji + gradient rozet.
    // Google favicon kaldırıldı (Burak'ın isteği: "otantik" görsel).
    // Server emoji vermediyse client-side fallback haritasından bakılır.
    const emoji = pickClientEmoji(matchedKw && matchedKw.text, n.title, n.imgEmoji);
    const placeholderHtml = `
      <div class="news-img-placeholder ${n.imgClass || 'g1'}">
        <div class="ph-emoji">${emoji}</div>
        <div class="ph-source">${escapeHtml((n.source || 'Haber').toUpperCase())}</div>
      </div>`;
    const imgHtml = n.image
      ? `<img class="news-img-real" src="${escapeAttr(n.image)}" alt="" loading="lazy" onerror="this.onerror=null;const ph=this.parentElement;this.remove();ph.insertAdjacentHTML('afterbegin', ${JSON.stringify(placeholderHtml)});">`
      : placeholderHtml;

    card.innerHTML = `
      <div class="priority-bar ${n.priority}"></div>
      <div class="news-img">
        ${imgHtml}
        <button class="star" data-id="${n.id}" aria-label="Yıldızla" title="Yıldızla">${starred ? '★' : '☆'}</button>
      </div>
      <div class="news-body">
        <div class="news-meta">
          ${matchedKw
            ? `<span class="news-tag matched" style="background:${matchedKw.color}22; color:${matchedKw.color}; border-color:${matchedKw.color}55;">🔑 ${escapeHtml(matchedKw.text)}</span>`
            : `<span class="news-tag">HABER</span>`}
          <span class="news-source">
            <span class="src-dot" style="background:${n.sourceColor}"></span>${escapeHtml(n.source || 'Kaynak')}
          </span>
        </div>
        <h3 class="news-title">
          <a href="${escapeAttr(n.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(stripSourceSuffix(n.title))}</a>
        </h3>
        <div class="news-footer">
          <span class="priority-label ${n.priority}">${priorityLabel(n.priority)}</span>
          <span>${escapeHtml(n.time || '')}</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('.star').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (starredIds.has(id)) starredIds.delete(id);
      else starredIds.add(id);
      saveStarred();
      renderNews();
    });
  });
}

function stripSourceSuffix(title) {
  const parts = (title || '').split(' - ');
  if (parts.length > 1) return parts.slice(0, -1).join(' - ');
  return title;
}

function priorityLabel(p) {
  return { high: '🔴 Yüksek', mid: '🟡 Orta', low: '🟢 Düşük' }[p] || '🟡 Orta';
}

// ======== FİLTRELER / EVENT'LER ========
function bindEvents() {
  document.getElementById('addKeywordBtn').addEventListener('click', () => addKeyword());
  document.getElementById('newKeyword').addEventListener('keydown', e => {
    if (e.key === 'Enter') addKeyword();
  });

  document.querySelectorAll('.sugg').forEach(btn => {
    btn.addEventListener('click', () => addKeyword(btn.dataset.kw));
  });

  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderNews();
    });
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentView = btn.dataset.view;
      const list = document.getElementById('newsList');
      if (currentView === 'list') list.classList.add('list-view');
      else list.classList.remove('list-view');
    });
  });

  document.querySelectorAll('.cur-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cur-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('refreshBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.classList.add('spinning');
    setTimeout(() => btn.classList.remove('spinning'), 900);

    // Tüm filtreleri sıfırla
    activeKeywords.clear();
    activeFilter = 'all';
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    const allBtn = document.querySelector('.filter[data-filter="all"]');
    if (allBtn) allBtn.classList.add('active');

    renderKeywords();
    fetchAllNews();
    fetchTicker();
  });

  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('mainNav').classList.toggle('open');
  });

  // Disabled nav artık kalmadı (Yatırım → /investor/ canlı). İleride başka disabled tab eklenirse yine çalışır.
  document.querySelectorAll('.nav-item.disabled').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Bu modül sonraki aşamalarda devreye girecek.');
    });
  });
}

// ======== CANLI TICKER ========
function startTicker() {
  fetchTicker();
  if (tickerTimer) clearInterval(tickerTimer);
  tickerTimer = setInterval(fetchTicker, 60 * 1000); // her dakika
}

async function fetchTicker() {
  try {
    const r = await fetch('/api/ticker');
    if (!r.ok) return;
    const data = await r.json();
    if (!data.ok || !Array.isArray(data.items)) return;
    renderTicker(data.items);
  } catch (_) {
    // sessiz geç — eski statik değerler kalmaya devam eder
  }
}

function renderTicker(items) {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  const makeSpan = it => {
    const arrow = it.changePct >= 0 ? '▲' : '▼';
    const cls = it.changePct >= 0 ? 'up' : 'down';
    const pct = Math.abs(it.changePct).toFixed(2);
    const price = formatPrice(it.price, it.symbol);
    const suffix = it.suffix ? ` ${it.suffix}` : '';
    return `<span class="tick"><b>${escapeHtml(it.label)}</b> ${price}${suffix} <span class="${cls}">${arrow} ${pct}%</span></span>`;
  };
  // Kesintisiz akış için iki kez basıyoruz
  track.innerHTML = items.map(makeSpan).join('') + items.map(makeSpan).join('');
}

function formatPrice(v, symbol) {
  if (typeof v !== 'number') return v;
  // BIST 100 gibi binli değerler
  if (v >= 1000) return v.toLocaleString('tr-TR', { maximumFractionDigits: 0 });
  return v.toFixed(2);
}

// ======== YARDIMCI ========
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

/**
 * v0.8.2: Anahtar kelimeye / başlığa göre konuya özel emoji seç.
 * Server tarafı (api/news.js) henüz redeploy edilmediyse bu client fallback devreye girer.
 * Eşleşme yoksa generic 📰 döner.
 */
const CLIENT_EMOJI_MAP = {
  // Değerli metaller
  'altın':'🥇','altin':'🥇','gold':'🥇','ons':'🥇','gram altın':'🥇',
  'gümüş':'🥈','gumus':'🥈','silver':'🥈',
  'platin':'⚪','platinum':'⚪','paladyum':'⚪','palladium':'⚪',
  // Enerji
  'petrol':'🛢️','brent':'🛢️','oil':'🛢️','opec':'🛢️','wti':'🛢️',
  'doğalgaz':'🔥','dogalgaz':'🔥','gas':'🔥','lng':'🔥',
  'enerji':'⚡','energy':'⚡','elektrik':'⚡',
  // Türk enerji & kimya
  'tüpraş':'⛽','tupras':'⛽',
  'aygaz':'🔥','akenrj':'⚡','aksen':'⚡',
  // Endüstriyel metaller
  'bakır':'🥉','bakir':'🥉','copper':'🥉',
  'çelik':'⚙️','celik':'⚙️','demir':'⚙️','iron':'⚙️','steel':'⚙️',
  'alüminyum':'⚙️','aluminyum':'⚙️','aluminum':'⚙️',
  'çinko':'⚙️','cinko':'⚙️','zinc':'⚙️',
  'lityum':'🔋','lithium':'🔋','kobalt':'🔋','cobalt':'🔋',
  'nikel':'⚙️','nickel':'⚙️',
  // Kimya & nadir toprak
  'nadir toprak':'⚗️','elementleri':'⚗️','rare earth':'⚗️',
  'kimya':'⚗️','kimyasal':'⚗️','chemical':'⚗️',
  // Borsa & endeksler
  'bist':'📊','borsa':'📊','endeks':'📊','index':'📊',
  's&p':'📊','nasdaq':'📊','dow':'📊',
  // Para birimleri
  'dolar':'💵','usd':'💵','usdtry':'💵',
  'euro':'💶','eur':'💶','eurtry':'💶',
  'sterlin':'💷','gbp':'💷',
  'tl':'🇹🇷','lira':'🇹🇷','türk lirası':'🇹🇷',
  // Kripto
  'bitcoin':'₿','btc':'₿',
  'ethereum':'◆','eth':'◆',
  'kripto':'🪙','crypto':'🪙','ripple':'🪙','xrp':'🪙','bnb':'🪙',
  // Tech
  'apple':'🍎','aapl':'🍎',
  'tesla':'🚗','tsla':'🚗','elon musk':'🚀',
  'microsoft':'🪟','msft':'🪟',
  'google':'🔍','alphabet':'🔍','googl':'🔍',
  'meta':'👥','facebook':'👥',
  'amazon':'📦','amzn':'📦',
  'nvidia':'🎮','nvda':'🎮',
  // Türk hisseleri
  'thyao':'✈️','türk hava yolları':'✈️','thy':'✈️',
  'asels':'🛡️','aselsan':'🛡️',
  'sahol':'🏦','sabancı':'🏦',
  'akbnk':'🏦','akbank':'🏦','garan':'🏦','garanti':'🏦',
  'isctr':'🏦','iş bankası':'🏦','yapı kredi':'🏦','ykbnk':'🏦',
  // Sektör
  'savunma':'🛡️','defense':'🛡️',
  'otomotiv':'🚗','automotive':'🚗',
  'inşaat':'🏗️','insaat':'🏗️','construction':'🏗️',
  'gayrimenkul':'🏠','real estate':'🏠',
  'turizm':'🏖️','tourism':'🏖️',
  'tarım':'🌾','tarim':'🌾','buğday':'🌾','mısır':'🌽',
  'pamuk':'🧵','cotton':'🧵',
  // Makro
  'enflasyon':'📈','inflation':'📈','tüfe':'📈',
  'faiz':'📉','interest rate':'📉','merkez bankası':'🏛️','tcmb':'🏛️',
  'fed':'🏛️','ecb':'🏛️',
  'işsizlik':'👷','unemployment':'👷',
  'gdp':'📊','gsyih':'📊','büyüme':'📊',
  // Olaylar
  'savaş':'⚔️','savas':'⚔️','war':'⚔️',
  'seçim':'🗳️','secim':'🗳️','election':'🗳️',
  'deprem':'🌍','earthquake':'🌍'
};

function pickClientEmoji(matchedKw, title, fromServer) {
  // Server'dan anlamlı bir emoji geldiyse (📰 dışı) onu kullan
  if (fromServer && fromServer !== '📰') return fromServer;
  const text = ((matchedKw || '') + ' ' + (title || '')).toLowerCase();
  for (const k in CLIENT_EMOJI_MAP) {
    if (text.includes(k)) return CLIENT_EMOJI_MAP[k];
  }
  return '📰';
}
