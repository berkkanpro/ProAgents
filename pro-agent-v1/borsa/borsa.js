/* ============================================
   Pro Agents — Borsa sayfası (v0.8)
   ============================================
   3 mini grafik (kullanıcı seçimli) + gruplu fiyat tabloları.
   Veri kaynakları: /api/history (Yahoo v8 chart) + /api/quote (Yahoo v7).
   Altın TL varyasyonları: XAU=GC=F (USD ons) × USD/TRY ÷ 31.1035 × gram-faktörü.

   Kalıcılık: 3 grafik seçimi localStorage'a kaydedilir
              ('proagents.borsa.charts').
   ============================================ */

const TROY_OZ_GRAMS = 31.1035;
const STORAGE_CHARTS = 'proagents.borsa.charts';
const QUOTE_REFRESH_MS = 60_000;       // 60 sn — fiyat tablosu
const CHART_REFRESH_MS = 5 * 60_000;   // 5 dk — mini grafikler

// State
const slots = [
  { code: 'USDTRY', range: '1mo', chart: null, points: null },
  { code: 'BTC',    range: '1mo', chart: null, points: null },
  { code: 'XAUUSD', range: '1mo', chart: null, points: null }
];
let lastQuotes = {};   // { yahoo: {price, changePct, currency} }
let goldUsdCache = null; // {price, time}
let usdTryCache = null;  // {price, time}

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
  loadSlotsFromStorage();
  bindChartCardEvents();
  renderGroupTables();
  refreshAllCharts();
  refreshQuotes();
  fetchTicker();
  setInterval(refreshQuotes, QUOTE_REFRESH_MS);
  setInterval(refreshAllCharts, CHART_REFRESH_MS);

  document.getElementById('btnRefresh').addEventListener('click', () => {
    refreshAllCharts(true);
    refreshQuotes(true);
  });
});

// ============ STORAGE ============
function loadSlotsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_CHARTS);
    if (!raw) return;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return;
    arr.slice(0, 3).forEach((s, i) => {
      if (s && typeof s.code === 'string' && window.PA_BORSA_FIND(s.code)) {
        slots[i].code = s.code;
        if (s.range) slots[i].range = s.range;
      }
    });
  } catch (_) {}
  // DOM'a yansıt
  slots.forEach((s, i) => applySlotToDom(i));
}
function persistSlots() {
  try {
    localStorage.setItem(STORAGE_CHARTS, JSON.stringify(
      slots.map(s => ({ code: s.code, range: s.range }))
    ));
  } catch (_) {}
}

// ============ CHART CARD EVENTS ============
function bindChartCardEvents() {
  document.querySelectorAll('.chart-card').forEach(card => {
    const slotIdx = Number(card.dataset.slot);
    const symBtn = card.querySelector('.cc-symbol');
    const searchBox = card.querySelector('.cc-search');
    const searchInput = card.querySelector('.cc-search-input');
    const searchResults = card.querySelector('.cc-search-results');

    // Sembol seçim popup'ını aç/kapa
    symBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = !searchBox.hidden;
      closeAllSearch();
      if (!open) openSearch(card, slotIdx);
    });

    searchInput.addEventListener('input', () => {
      renderSearchResults(card, slotIdx, searchInput.value);
    });
    searchInput.addEventListener('keydown', e => {
      const items = searchResults.querySelectorAll('.csr-item');
      const cur = searchResults.querySelector('.csr-item.hover');
      let idx = cur ? Array.from(items).indexOf(cur) : -1;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        idx = Math.min(items.length - 1, idx + 1);
        items.forEach(x => x.classList.remove('hover'));
        if (items[idx]) items[idx].classList.add('hover');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        idx = Math.max(0, idx - 1);
        items.forEach(x => x.classList.remove('hover'));
        if (items[idx]) items[idx].classList.add('hover');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const pick = cur || items[0];
        if (pick) selectSymbolForSlot(slotIdx, pick.dataset.code);
      } else if (e.key === 'Escape') {
        closeAllSearch();
      }
    });

    // Aralık butonları
    card.querySelectorAll('.rb').forEach(b => {
      b.addEventListener('click', () => {
        slots[slotIdx].range = b.dataset.range;
        card.querySelectorAll('.rb').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        persistSlots();
        loadChartForSlot(slotIdx);
      });
    });
  });

  // Dışarı tıklanınca arama kapansın
  document.addEventListener('click', e => {
    document.querySelectorAll('.chart-card .cc-search').forEach(box => {
      if (!box.contains(e.target) && !box.parentElement.querySelector('.cc-symbol').contains(e.target)) {
        box.hidden = true;
        const btn = box.parentElement.querySelector('.cc-symbol');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

function closeAllSearch() {
  document.querySelectorAll('.chart-card .cc-search').forEach(b => b.hidden = true);
  document.querySelectorAll('.chart-card .cc-symbol').forEach(b => b.setAttribute('aria-expanded', 'false'));
}

function openSearch(card, slotIdx) {
  const box = card.querySelector('.cc-search');
  const input = card.querySelector('.cc-search-input');
  const btn = card.querySelector('.cc-symbol');
  box.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  input.value = '';
  renderSearchResults(card, slotIdx, '');
  setTimeout(() => input.focus(), 0);
}

function renderSearchResults(card, slotIdx, q) {
  const list = card.querySelector('.cc-search-results');
  let items;
  if (!q || q.length < 1) {
    // Boş arama → ilk 12 popüler
    const popular = ['USDTRY','EURTRY','XAUUSD','GRAMTRY','CEYREK','BTC','ETH','SP500','XU100','TUPRS','THYAO','AAPL'];
    items = popular.map(c => window.PA_BORSA_FIND(c)).filter(Boolean);
  } else {
    items = window.PA_BORSA_SEARCH(q, 30);
  }
  if (!items.length) {
    list.innerHTML = '<div class="csr-empty">Sonuç yok. Farklı yaz.</div>';
    return;
  }
  list.innerHTML = items.map(s => {
    const g = window.PA_BORSA_GROUPS[s.group] || { icon: '', label: s.group };
    return `<div class="csr-item" data-code="${s.code}" role="button" tabindex="0">
      <span class="csr-icon">${g.icon}</span>
      <span class="csr-code">${s.code}</span>
      <span class="csr-name">${escapeHtml(s.name)}</span>
      <span class="csr-group">${g.label}</span>
    </div>`;
  }).join('');
  list.querySelectorAll('.csr-item').forEach(it => {
    it.addEventListener('click', () => selectSymbolForSlot(slotIdx, it.dataset.code));
  });
}

function selectSymbolForSlot(slotIdx, code) {
  const sym = window.PA_BORSA_FIND(code);
  if (!sym) return;
  slots[slotIdx].code = code;
  applySlotToDom(slotIdx);
  closeAllSearch();
  persistSlots();
  loadChartForSlot(slotIdx);
}

function applySlotToDom(slotIdx) {
  const card = document.querySelector(`.chart-card[data-slot="${slotIdx}"]`);
  if (!card) return;
  const sym = window.PA_BORSA_FIND(slots[slotIdx].code);
  if (!sym) return;
  card.querySelector('.cc-code').textContent = sym.code;
  card.querySelector('.cc-name').textContent = sym.name;
  card.querySelectorAll('.rb').forEach(b => {
    b.classList.toggle('active', b.dataset.range === slots[slotIdx].range);
  });
}

// ============ CHART YÜKLE ============
async function refreshAllCharts(force) {
  for (let i = 0; i < slots.length; i++) {
    await loadChartForSlot(i, force);
  }
}

async function loadChartForSlot(slotIdx, force) {
  const card = document.querySelector(`.chart-card[data-slot="${slotIdx}"]`);
  if (!card) return;
  const wrap = card.querySelector('.cc-canvas-wrap');
  wrap.classList.remove('loaded');
  card.querySelector('.cc-loading').textContent = 'Yükleniyor…';

  const sym = window.PA_BORSA_FIND(slots[slotIdx].code);
  if (!sym) {
    card.querySelector('.cc-loading').textContent = 'Sembol bulunamadı';
    return;
  }

  try {
    const points = sym.derive
      ? await fetchDerivedHistory(sym, slots[slotIdx].range)
      : await fetchHistory(sym.yahoo, slots[slotIdx].range);

    if (!points || !points.length) {
      card.querySelector('.cc-loading').textContent = 'Veri yok';
      return;
    }

    slots[slotIdx].points = points;
    drawChart(card, points, sym);
    updatePriceLabels(card, points, sym);
    wrap.classList.add('loaded');
  } catch (e) {
    console.warn('history hatası:', e);
    card.querySelector('.cc-loading').textContent = 'Veri alınamadı';
  }
}

async function fetchHistory(yahooSymbol, range) {
  const interval = range === '1d' ? '5m' : (range === '5d' ? '30m' : '1d');
  const url = `/api/history?symbol=${encodeURIComponent(yahooSymbol)}&range=${encodeURIComponent(range)}&interval=${encodeURIComponent(interval)}`;
  const r = await fetch(url);
  if (!r.ok) {
    // Vercel /api/history fonksiyonu hiç deploy edilmediyse buraya düşeriz
    console.warn('history endpoint bulunamadı (HTTP ' + r.status + ') — api/history.js Vercel\'e yüklendi mi?');
    throw new Error('endpoint yok (HTTP ' + r.status + ')');
  }
  const data = await r.json();
  if (!data.ok || !Array.isArray(data.points) || !data.points.length) {
    console.warn('Yahoo veri vermedi:', data.error || '(detay yok)');
    return [];
  }
  return data.points;
}

async function fetchDerivedHistory(sym, range) {
  // gold-tr: GC=F (USD/oz) × USDTRY=X ÷ 31.1035 × grams
  const [goldPts, fxPts] = await Promise.all([
    fetchHistory('GC=F', range),
    fetchHistory('USDTRY=X', range)
  ]);
  if (!goldPts.length || !fxPts.length) return [];

  // FX'i timestamp-> price haritasına çevir, gold zamanına en yakın FX'i kullan
  const fxByT = new Map(fxPts.map(p => [p.t, p.c]));
  const fxTimes = fxPts.map(p => p.t);
  const grams = (sym.derive && sym.derive.grams) || 1;

  const out = [];
  for (const gp of goldPts) {
    let fx = fxByT.get(gp.t);
    if (typeof fx !== 'number') {
      // En yakın FX'i bul (binary değil; ufak liste, lineer yeterli)
      let best = null, bestDiff = Infinity;
      for (let i = 0; i < fxTimes.length; i++) {
        const d = Math.abs(fxTimes[i] - gp.t);
        if (d < bestDiff) { bestDiff = d; best = fxPts[i].c; }
      }
      fx = best;
    }
    if (typeof fx !== 'number') continue;
    const tryPerGram = (gp.c / TROY_OZ_GRAMS) * fx;
    out.push({ t: gp.t, c: Number((tryPerGram * grams).toFixed(2)) });
  }
  return out;
}

function drawChart(card, points, sym) {
  const canvas = card.querySelector('.cc-canvas');
  const slotIdx = Number(card.dataset.slot);
  const ctx = canvas.getContext('2d');

  if (slots[slotIdx].chart) {
    slots[slotIdx].chart.destroy();
    slots[slotIdx].chart = null;
  }

  const labels = points.map(p => new Date(p.t * 1000));
  const data = points.map(p => p.c);
  const first = data[0];
  const last = data[data.length - 1];
  const isUp = last >= first;
  const lineColor = isUp ? '#2ECC71' : '#E74C3C';
  const fillTop  = isUp ? 'rgba(46,204,113,0.20)' : 'rgba(231,76,60,0.20)';
  const fillBot  = isUp ? 'rgba(46,204,113,0)'    : 'rgba(231,76,60,0)';

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);

  slots[slotIdx].chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data,
        borderColor: lineColor,
        backgroundColor: grad,
        borderWidth: 2,
        fill: true,
        tension: 0.25,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: lineColor,
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 400 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F0F0F',
          borderColor: '#3A3A3A',
          borderWidth: 1,
          titleColor: '#fff',
          bodyColor: '#DEDEDE',
          padding: 8,
          callbacks: {
            title: (ctx) => {
              const d = ctx[0].parsed.x ? new Date(ctx[0].parsed.x) : null;
              return d ? d.toLocaleDateString('tr-TR', { day:'numeric', month:'short', year:'2-digit' }) : '';
            },
            label: (ctx) => formatPrice(ctx.parsed.y, sym.currency)
          }
        }
      },
      scales: {
        x: { type: 'time', display: false },
        y: { display: false }
      }
    }
  });
}

function updatePriceLabels(card, points, sym) {
  const last = points[points.length - 1].c;
  const first = points[0].c;
  const changePct = first ? ((last - first) / first) * 100 : 0;

  const priceEl = card.querySelector('.cc-price');
  const changeEl = card.querySelector('.cc-change');
  priceEl.textContent = formatPrice(last, sym.currency);

  const cls = changePct > 0.01 ? 'up' : (changePct < -0.01 ? 'down' : 'flat');
  const arrow = cls === 'up' ? '▲' : (cls === 'down' ? '▼' : '◆');
  changeEl.className = 'cc-change ' + cls;
  changeEl.textContent = `${arrow} ${changePct.toFixed(2)}%`;
}

// ============ FİYAT TABLOLARI ============
async function refreshQuotes(force) {
  // Tüm gerçek (non-derive) sembolleri quote endpoint'inden topla
  const realSymbols = window.PA_BORSA_SYMBOLS
    .filter(s => !s.derive)
    .map(s => s.yahoo);

  const chunks = chunkArray(realSymbols, 40);
  const results = {};
  for (const chunk of chunks) {
    try {
      const url = `/api/quote?symbols=${encodeURIComponent(chunk.join(','))}`;
      const r = await fetch(url);
      const data = await r.json();
      if (data && Array.isArray(data.items)) {
        data.items.forEach(it => {
          if (it && it.symbol) results[it.symbol] = it;
        });
      }
    } catch (e) {
      console.warn('quote chunk hatası:', e);
    }
  }
  lastQuotes = results;

  // gold-tr için cache güncelle (GC=F + USDTRY=X)
  const goldQ = results['GC=F'];
  const fxQ = results['USDTRY=X'];
  if (goldQ && typeof goldQ.price === 'number') goldUsdCache = goldQ;
  if (fxQ && typeof fxQ.price === 'number')    usdTryCache = fxQ;

  populateGroupTables();
}

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// ============ GRUP TABLOLARI ============
function renderGroupTables() {
  const host = document.getElementById('groupTables');
  // Burak'ın istediği sıra: TR Borsa, Emtia + Altın TL, ABD Borsa, Kripto, Döviz
  const order = ['fx', 'commodity', 'gold-tr', 'us', 'crypto', 'tr'];
  const groups = order.map(g => {
    const meta = window.PA_BORSA_GROUPS[g];
    const items = window.PA_BORSA_SYMBOLS.filter(s => s.group === g);
    return { g, meta, items };
  }).filter(x => x.items.length);

  host.innerHTML = groups.map(({ g, meta, items }) => `
    <div class="gt-card" data-group="${g}">
      <div class="gt-head">
        <span class="gt-icon">${meta.icon}</span>
        <h3>${meta.label}</h3>
        <span class="gt-count">${items.length}</span>
      </div>
      <div class="gt-body">
        <table class="gt-table">
          <thead>
            <tr>
              <th>Sembol</th>
              <th class="num">Fiyat</th>
              <th class="num">Değişim</th>
            </tr>
          </thead>
          <tbody>
            <tr class="gt-loading"><td colspan="3">Yükleniyor…</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `).join('');
}

function populateGroupTables() {
  document.querySelectorAll('.gt-card').forEach(card => {
    const g = card.dataset.group;
    const items = window.PA_BORSA_SYMBOLS.filter(s => s.group === g);
    const tbody = card.querySelector('tbody');

    tbody.innerHTML = items.map(sym => {
      let price = null, changePct = null, currency = sym.currency;

      if (sym.derive && sym.derive.type === 'gold-tr') {
        // Türetilmiş: GC=F × USDTRY ÷ 31.1035 × grams
        if (goldUsdCache && usdTryCache) {
          const gramTry = (goldUsdCache.price / TROY_OZ_GRAMS) * usdTryCache.price;
          price = gramTry * sym.derive.grams;
          // Yaklaşık değişim: ons altın USD ile USDTRY değişimlerinin toplamı
          const goldChg = goldUsdCache.changePct || 0;
          const fxChg = usdTryCache.changePct || 0;
          changePct = goldChg + fxChg;
        }
      } else {
        const q = lastQuotes[sym.yahoo];
        if (q) {
          price = q.price;
          changePct = q.changePct;
        }
      }

      const priceStr = price !== null ? formatPrice(price, currency) : '—';
      const chCls = changePct == null ? 'na'
                  : changePct > 0.01 ? 'up'
                  : changePct < -0.01 ? 'down'
                  : 'flat';
      const chArrow = chCls === 'up' ? '▲' : chCls === 'down' ? '▼' : (chCls === 'flat' ? '◆' : '');
      const chStr = changePct == null ? '—' : `${chArrow} ${changePct.toFixed(2)}%`;

      return `<tr>
        <td>
          <span class="sym">${sym.code}</span>
          <span class="nm">${escapeHtml(sym.name)}</span>
        </td>
        <td class="num pr">${priceStr}</td>
        <td class="num ch ${chCls}">${chStr}</td>
      </tr>`;
    }).join('');
  });
}

// ============ TICKER (header altı) ============
async function fetchTicker() {
  try {
    const r = await fetch('/api/ticker');
    if (!r.ok) return;
    const data = await r.json();
    if (!data || !Array.isArray(data.items)) return;
    const track = document.getElementById('tickerTrack');
    if (!track) return;
    const buildTicks = () => data.items.map(it => {
      const cls = (it.changePct || 0) >= 0 ? 'up' : 'down';
      const arrow = (it.changePct || 0) >= 0 ? '▲' : '▼';
      const pct = typeof it.changePct === 'number' ? it.changePct.toFixed(2) : '0.00';
      const price = typeof it.price === 'number'
        ? it.price.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
        : '—';
      return `<span class="tick"><b>${escapeHtml(it.label || it.symbol)}</b> ${price} <span class="${cls}">${arrow} ${pct}%</span></span>`;
    }).join('');
    track.innerHTML = buildTicks() + buildTicks();
  } catch (_) {}
}

// ============ HELPERS ============
function formatPrice(v, currency) {
  if (typeof v !== 'number' || !isFinite(v)) return '—';
  let frac = 2;
  if (v < 1) frac = 4;
  if (v >= 1000) frac = 2;
  if (v >= 100000) frac = 0;
  const s = v.toLocaleString('tr-TR', {
    minimumFractionDigits: frac, maximumFractionDigits: frac
  });
  if (currency === 'TRY') return s + ' ₺';
  if (currency === 'USD') return '$' + s;
  if (currency === 'EUR') return '€' + s;
  return s;
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
