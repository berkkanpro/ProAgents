/* ============================================
   Pro Agents Investor — v0.7
   ============================================
   Yenilikler (v0.6 → v0.7):
   - Auth guard: token yoksa login.html'e gönder.
   - Trade modeli: trades[] (BUY + SELL); positions[] otomatik türetilir.
   - Sembol autocomplete: kullanıcı TUPRS yazar, biz arka planda TUPRS.IS sakla.
   - Pozisyonlar tablo (satır listesi) — kart değil.
   - Hareketler sekmesi: 1 AY / 3 AY / 6 AY / TÜMÜ filtreleri.
   - Gerçekleşen K/Z (FIFO yaklaşımı) ayrı kart.
   - Eski state otomatik göç eder (positions[] → her biri BUY trade'i).
   ============================================ */

'use strict';

const STORAGE_KEY = 'proagents.investor.v1';
const AUTH_KEY    = 'proagents.investor.auth';
const REFRESH_MS  = 30 * 1000;
const TICKER_MS   = 60 * 1000;

// ============ STATE ============
let state = {
  trades: [],            // [{ id, symbol(yahoo), code(display), name, kind:'buy'|'sell', qty, price, date, addedAt, note, currency }]
  badges: {},
  priceCache: {},
  preferTRY: true,
  filterRange: '1m'
};

let timers = { price: null, ticker: null };
let modalKind = 'buy';   // 'buy' | 'sell'
let acIndex = -1;        // autocomplete keyboard cursor

// ============ BADGES ============
const BADGE_DEFS = [
  {
    id: 'first_trade',
    icon: '🎯',
    title: 'İlk İşlem',
    desc: 'İlk alış işlemini yaptın.',
    check: ctx => ctx.trades.some(t => t.kind === 'buy')
  },
  {
    id: 'first_sell',
    icon: '💸',
    title: 'İlk Satış',
    desc: 'İlk kez bir pozisyonu sattın.',
    check: ctx => ctx.trades.some(t => t.kind === 'sell')
  },
  {
    id: 'hold_2d',
    icon: '⏳',
    title: '2 Gün Tut',
    desc: 'Bir pozisyonu 2 gün boyunca elde tut.',
    check: ctx => ctx.positions.some(p => daysSince(p.firstBuyDate) >= 2)
  },
  {
    id: 'hold_1w',
    icon: '📅',
    title: '1 Hafta Tut',
    desc: 'Bir pozisyonu 7 gün boyunca elde tut.',
    check: ctx => ctx.positions.some(p => daysSince(p.firstBuyDate) >= 7)
  },
  {
    id: 'hold_1m',
    icon: '🗓️',
    title: '1 Ay Tut',
    desc: 'Bir pozisyonu 30 gün boyunca elde tut.',
    check: ctx => ctx.positions.some(p => daysSince(p.firstBuyDate) >= 30)
  },
  {
    id: 'diversified_3',
    icon: '🧩',
    title: 'Çeşitlendirici',
    desc: '3 farklı sembolde pozisyonun oldu.',
    check: ctx => ctx.positions.length >= 3
  },
  {
    id: 'thousand_usd',
    icon: '💵',
    title: '1000$ Eşiği',
    desc: 'Portföy toplam değeri 1000 USD\'yi aştı.',
    check: ctx => ctx.totalValueUSD >= 1000
  },
  {
    id: 'green_day',
    icon: '🟢',
    title: 'Yeşil Gün',
    desc: 'Bir pozisyonun günlük %3 üstünde kazandırdı.',
    check: ctx => ctx.positions.some(p => {
      const pc = ctx.priceMap[p.symbol];
      return pc && typeof pc.changePct === 'number' && pc.changePct >= 3;
    })
  },
  {
    id: 'profitable',
    icon: '📈',
    title: 'Kârda',
    desc: 'Toplam kâr/zararın artıya geçti.',
    check: ctx => ctx.totalPnlTRY > 0 && ctx.positions.length > 0
  },
  {
    id: 'realized_profit',
    icon: '🏦',
    title: 'Gerçekleşen Kâr',
    desc: 'Satıştan ilk kez kâr realize ettin.',
    check: ctx => ctx.totalRealizedTRY > 0
  }
];

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
  if (!authCheck()) return;  // guard
  loadState();
  migrateLegacy();
  bindEvents();
  renderAll();
  fetchPrices();
  fetchTicker();
  timers.price  = setInterval(fetchPrices, REFRESH_MS);
  timers.ticker = setInterval(fetchTicker, TICKER_MS);
});

// ============ AUTH ============
function authCheck() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) { window.location.replace('./login.html'); return false; }
    const t = JSON.parse(raw);
    if (!t || !t.expiresAt || new Date(t.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(AUTH_KEY);
      window.location.replace('./login.html');
      return false;
    }
    window.__authToken = t;
    return true;
  } catch (_) {
    window.location.replace('./login.html');
    return false;
  }
}
function logout() {
  try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
  window.location.replace('./login.html');
}
// User chip + dropdown artık auth-chip.js (root) tarafından render ediliyor.

// ============ STORAGE ============
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = Object.assign(state, parsed);
      }
    }
  } catch (e) { console.warn('state yüklenemedi:', e); }
  if (!Array.isArray(state.trades)) state.trades = [];
  if (!state.badges || typeof state.badges !== 'object') state.badges = {};
  if (!state.priceCache || typeof state.priceCache !== 'object') state.priceCache = {};
  if (!state.filterRange) state.filterRange = '1m';
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { console.warn('state kaydedilemedi:', e); }
}

/** v0.6 -> v0.7 göç: positions[] varsa her biri BUY trade'ine çevrilir. */
function migrateLegacy() {
  if (!Array.isArray(state.positions) || !state.positions.length) {
    delete state.positions;
    return;
  }
  let migrated = 0;
  state.positions.forEach(p => {
    if (!p || !p.symbol || !p.qty || !p.buyPrice) return;
    const cat = window.PA_SYMBOLS_FIND ? window.PA_SYMBOLS_FIND(p.symbol) : null;
    state.trades.push({
      id: 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      symbol: cat ? cat.yahoo : p.symbol.toUpperCase(),
      code:   cat ? cat.code  : p.symbol.toUpperCase().replace(/\.IS$/, ''),
      name:   cat ? cat.name  : (p.name || null),
      kind:   'buy',
      qty:    Number(p.qty),
      price:  Number(p.buyPrice),
      date:   p.buyDate || todayISO(),
      addedAt: p.addedAt || new Date().toISOString(),
      note:   '(v0.6 göç)',
      currency: cat ? cat.currency : (p.currency || guessCurrency(p.symbol))
    });
    migrated++;
  });
  delete state.positions;
  saveState();
  if (migrated) {
    setTimeout(() => toast('🔄 Eski pozisyonlar taşındı', `${migrated} pozisyon → işlem geçmişine eklendi.`), 600);
  }
}

// ============ EVENTS ============
function bindEvents() {
  $('#btnAddBuy').addEventListener('click', () => openModal('buy'));
  $('#btnAddSell').addEventListener('click', () => openModal('sell'));
  $('#modalClose').addEventListener('click', closeModal);
  $('#btnCancel').addEventListener('click', closeModal);
  $('#btnSave').onclick = saveTrade;
  $('#modalBackdrop').addEventListener('click', e => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  $('#btnRefresh').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.classList.add('spinning');
    setTimeout(() => btn.classList.remove('spinning'), 900);
    fetchPrices();
    fetchTicker();
  });

  $('#btnExport').addEventListener('click', exportBackup);

  // (Logout işlemi auth-chip.js tarafından yönetiliyor)

  // Boş durum örnek sembolleri
  document.querySelectorAll('.positions-empty .sugg').forEach(b => {
    b.addEventListener('click', () => {
      openModal('buy', { code: b.dataset.sym, name: b.dataset.name || '' });
    });
  });

  // Modal: kind toggle (BUY/SELL)
  document.querySelectorAll('.kind-btn').forEach(b => {
    b.addEventListener('click', () => setModalKind(b.dataset.kind));
  });

  // ESC tuşu modal kapat
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#modalBackdrop').hasAttribute('hidden')) closeModal();
  });

  // Currency toggle
  document.querySelectorAll('.cur-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cur-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.preferTRY = btn.dataset.cur === 'TRY';
      saveState();
      renderAll();
    });
  });

  // Tarih filtresi
  document.querySelectorAll('.dfilter').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.dfilter').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.filterRange = b.dataset.range;
      saveState();
      renderTrades();
    });
  });

  // Sembol input — autocomplete
  const inp = $('#inpSymbol');
  inp.addEventListener('input', () => {
    acIndex = -1;
    renderAutocomplete(inp.value);
    updateTradePreview();
  });
  inp.addEventListener('focus', () => renderAutocomplete(inp.value));
  inp.addEventListener('keydown', onAutocompleteKeydown);
  inp.addEventListener('blur', () => setTimeout(hideAutocomplete, 150));

  // Adet & fiyat değişince satış preview'i güncellesin
  $('#inpQty').addEventListener('input', updateTradePreview);
  $('#inpPrice').addEventListener('input', updateTradePreview);
}

// ============ MODAL ============
function setModalKind(kind) {
  modalKind = kind === 'sell' ? 'sell' : 'buy';
  document.querySelectorAll('.kind-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.kind === modalKind);
  });
  $('#modalTitle').textContent = modalKind === 'sell' ? 'Satış İşlemi' : 'Alış İşlemi';
  updateTradePreview();
}

function openModal(kind, prefill) {
  prefill = prefill || {};
  setModalKind(kind || 'buy');
  $('#inpSymbol').value = prefill.code || '';
  $('#inpQty').value    = '';
  $('#inpPrice').value  = '';
  $('#inpDate').value   = prefill.date || todayISO();
  $('#inpNote').value   = '';
  hideMsg();
  hideAutocomplete();
  $('#tradePreview').hidden = true;
  $('#modalBackdrop').removeAttribute('hidden');
  setTimeout(() => $('#inpSymbol').focus(), 50);
  if (prefill.code) updateTradePreview();
}
function closeModal() {
  $('#modalBackdrop').setAttribute('hidden', '');
  hideAutocomplete();
}
function showMsg(text, kind) {
  const el = $('#modalMsg');
  el.textContent = text;
  el.className = 'modal-msg ' + (kind || 'error');
  el.hidden = false;
}
function hideMsg() {
  const el = $('#modalMsg');
  el.hidden = true;
  el.textContent = '';
}

// ============ AUTOCOMPLETE ============
function renderAutocomplete(q) {
  const box = $('#autocomplete');
  if (!q || q.length < 1) { box.hidden = true; box.innerHTML = ''; return; }
  const results = window.PA_SYMBOLS_SEARCH ? window.PA_SYMBOLS_SEARCH(q, 8) : [];
  if (!results.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.innerHTML = results.map((s, i) => `
    <div class="ac-item ${i === acIndex ? 'active' : ''}" data-code="${esc(s.code)}" data-yahoo="${esc(s.yahoo)}" data-name="${esc(s.name)}" data-currency="${esc(s.currency)}">
      <span class="ac-code">${esc(s.code)}</span>
      <span class="ac-name">${esc(s.name)}</span>
      <span class="ac-market">${esc(s.market)}</span>
    </div>
  `).join('');
  box.hidden = false;
  box.querySelectorAll('.ac-item').forEach(el => {
    el.addEventListener('mousedown', e => {
      e.preventDefault();
      pickAutocomplete(el);
    });
  });
}
function hideAutocomplete() {
  const box = $('#autocomplete');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  acIndex = -1;
}
function pickAutocomplete(el) {
  const code = el.dataset.code;
  $('#inpSymbol').value = code;  // kullanıcı TUPRS görür, .IS yazmayız
  hideAutocomplete();
  $('#inpQty').focus();
  updateTradePreview();
}
function onAutocompleteKeydown(e) {
  const box = $('#autocomplete');
  if (box.hidden) return;
  const items = box.querySelectorAll('.ac-item');
  if (!items.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    acIndex = (acIndex + 1) % items.length;
    items.forEach((x, i) => x.classList.toggle('active', i === acIndex));
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    acIndex = (acIndex - 1 + items.length) % items.length;
    items.forEach((x, i) => x.classList.toggle('active', i === acIndex));
  } else if (e.key === 'Enter' && acIndex >= 0) {
    e.preventDefault();
    pickAutocomplete(items[acIndex]);
  }
}

// ============ TRADE PREVIEW (modal) ============
function updateTradePreview() {
  const box = $('#tradePreview');
  const codeRaw = ($('#inpSymbol').value || '').trim().toUpperCase();
  const qty = parseFloat($('#inpQty').value);
  const price = parseFloat($('#inpPrice').value);
  if (!codeRaw || !isFinite(qty) || qty <= 0 || !isFinite(price) || price <= 0) {
    box.hidden = true;
    return;
  }
  const cat = window.PA_SYMBOLS_FIND ? window.PA_SYMBOLS_FIND(codeRaw) : null;
  const cur = cat ? cat.currency : guessCurrency(codeRaw);
  const sym = cur === 'TRY' ? '₺' : (cur === 'EUR' ? '€' : (cur === 'GBP' ? '£' : '$'));
  const total = qty * price;
  const yahoo = cat ? cat.yahoo : codeRaw;

  // Satışta mevcut pozisyonu göster
  const positions = derivePositions(state.trades);
  const pos = positions.find(p => p.symbol === yahoo);
  let extra = '';
  if (modalKind === 'sell') {
    if (!pos || pos.qty <= 0) {
      extra = `<div class="tp-warn">⚠ ${codeRaw} için açık pozisyonun yok. Yine de satış kaydedebilirsin (kısa pozisyon).</div>`;
    } else {
      const remain = pos.qty - qty;
      extra = `<div class="tp-info">📊 Mevcut: ${formatNumber(pos.qty)} lot — Satıştan sonra: ${formatNumber(remain)} lot</div>`;
      if (remain < 0) {
        extra += `<div class="tp-warn">⚠ Satılan adet, mevcut adetten fazla.</div>`;
      }
    }
  }
  const verb = modalKind === 'sell' ? 'Satış' : 'Alış';
  box.innerHTML = `
    <div class="tp-line"><b>${esc(codeRaw)}</b> ${verb}: ${formatNumber(qty)} lot × ${sym}${formatNumber(price)} = <b>${sym}${formatMoney(total)}</b></div>
    ${extra}
  `;
  box.hidden = false;
}

// ============ SAVE TRADE ============
function saveTrade() {
  const codeRaw = ($('#inpSymbol').value || '').trim().toUpperCase();
  const qty   = parseFloat($('#inpQty').value);
  const price = parseFloat($('#inpPrice').value);
  const date  = $('#inpDate').value;
  const note  = ($('#inpNote').value || '').trim();

  if (!codeRaw || !/^[A-Z0-9._=\-^]{1,20}$/.test(codeRaw)) {
    return showMsg('Sembol geçersiz. Listeden seç ya da TUPRS / AAPL / BTC-USD gibi yaz.');
  }
  if (!isFinite(qty) || qty <= 0) return showMsg('Adet pozitif olmalı.');
  if (!isFinite(price) || price <= 0) return showMsg('Fiyat pozitif olmalı.');
  if (!date) return showMsg('Tarih zorunlu.');

  const cat = window.PA_SYMBOLS_FIND ? window.PA_SYMBOLS_FIND(codeRaw) : null;
  const yahoo = cat ? cat.yahoo : codeRaw;
  const code  = cat ? cat.code  : codeRaw.replace(/\.IS$/, '');
  const name  = cat ? cat.name  : null;
  const cur   = cat ? cat.currency : guessCurrency(codeRaw);

  // Satışta uyarı: mevcut yetmiyorsa engelle (kullanıcı yine de zorlamak isterse note ile geçer)
  if (modalKind === 'sell') {
    const positions = derivePositions(state.trades);
    const pos = positions.find(p => p.symbol === yahoo);
    const have = pos ? pos.qty : 0;
    if (qty > have + 1e-9) {
      return showMsg(`Satış adeti mevcuttan fazla. Mevcut: ${formatNumber(have)} lot. Tüm pozisyonu kapatmak istiyorsan adeti ${formatNumber(have)} olarak gir.`);
    }
  }

  const trade = {
    id: 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    symbol: yahoo,
    code,
    name,
    kind: modalKind,
    qty,
    price,
    date,
    addedAt: new Date().toISOString(),
    note: note || null,
    currency: cur
  };
  state.trades.push(trade);
  saveState();
  closeModal();
  renderAll();
  fetchPrices();
  toast(modalKind === 'sell' ? '💸 Satış kaydedildi' : '📍 Alış kaydedildi', `${code} • ${formatNumber(qty)} lot × ${formatMoney(price)}`);
}

function deleteTrade(id) {
  const t = state.trades.find(x => x.id === id);
  if (!t) return;
  if (!confirm(`Bu işlemi silmek istediğine emin misin?\n${t.code} ${t.kind === 'sell' ? 'SATIŞ' : 'ALIŞ'} • ${formatNumber(t.qty)} lot`)) return;
  state.trades = state.trades.filter(x => x.id !== id);
  saveState();
  renderAll();
  toast('🗑️ İşlem silindi', `${t.code} ${t.kind === 'sell' ? 'satış' : 'alış'}`);
}

// ============ POSITION DERIVATION (weighted-avg cost basis) ============
/**
 * trades[] -> positions[]
 * Her sembol için: BUY ile qty++ ve maliyeti ağırlıklı ortalamayla güncelle.
 * SELL ile qty-- (cost basis aynı kalır, FIFO yerine WAC kullanıyoruz — yatırımcı için sezgisel).
 * Kapalı pozisyonlar (qty ≈ 0) listede gözükmez.
 * Ayrıca realized P/L (TRY) toplam hesaplanır.
 */
function derivePositions(trades) {
  const map = new Map();
  // Kronolojik sırala (date + addedAt)
  const sorted = [...trades].sort((a, b) => {
    const d = (a.date || '').localeCompare(b.date || '');
    if (d !== 0) return d;
    return (a.addedAt || '').localeCompare(b.addedAt || '');
  });
  sorted.forEach(t => {
    let p = map.get(t.symbol);
    if (!p) {
      p = {
        symbol: t.symbol,
        code: t.code || t.symbol.replace(/\.IS$/, ''),
        name: t.name || null,
        currency: t.currency || guessCurrency(t.symbol),
        qty: 0,
        avgCost: 0,
        firstBuyDate: null,
        realizedNative: 0   // satıştan gelen kümülatif kâr/zarar (sembolün para birimi)
      };
      map.set(t.symbol, p);
    }
    if (!p.name && t.name) p.name = t.name;
    if (!p.code && t.code) p.code = t.code;
    if (t.kind === 'buy') {
      const newQty = p.qty + Number(t.qty);
      if (newQty > 0) {
        p.avgCost = ((p.avgCost * p.qty) + (Number(t.price) * Number(t.qty))) / newQty;
      }
      p.qty = newQty;
      if (!p.firstBuyDate) p.firstBuyDate = t.date;
    } else if (t.kind === 'sell') {
      const sellQty = Math.min(p.qty, Number(t.qty));
      const realized = (Number(t.price) - p.avgCost) * sellQty;
      p.realizedNative += realized;
      p.qty = p.qty - Number(t.qty);
      // Tüm pozisyon kapandıysa avgCost sıfırlanır (yeniden alımda yeniden hesap)
      if (p.qty <= 1e-9) { p.qty = 0; p.avgCost = 0; p.firstBuyDate = null; }
    }
  });
  // Sadece açık pozisyonları döndür (kapanmışlar için realized listesi ayrı)
  const positions = [];
  const realized = [];
  map.forEach(p => {
    if (p.qty > 1e-9) positions.push(p);
    if (Math.abs(p.realizedNative) > 1e-6) {
      realized.push({ symbol: p.symbol, code: p.code, currency: p.currency, realizedNative: p.realizedNative });
    }
  });
  positions.realizedAll = realized;
  return positions;
}

// ============ PRICE FETCH ============
async function fetchPrices() {
  const positions = derivePositions(state.trades);
  const syms = [...new Set(positions.map(p => p.symbol))];
  if (!syms.length) { renderAll(); return; }
  try {
    const r = await fetch('/api/quote?symbols=' + encodeURIComponent(syms.join(',')));
    if (!r.ok) return;
    const data = await r.json();
    if (!data || !Array.isArray(data.items)) return;
    const now = Date.now();
    data.items.forEach(it => {
      if (it && typeof it.price === 'number') {
        state.priceCache[it.symbol] = {
          price: it.price,
          changePct: typeof it.changePct === 'number' ? it.changePct : 0,
          currency: it.currency || null,
          name: it.name || null,
          at: now
        };
      }
    });
    saveState();
    renderAll();
  } catch (e) { console.warn('fiyat çekilemedi:', e); }
}

async function fetchTicker() {
  try {
    const r = await fetch('/api/ticker');
    if (!r.ok) return;
    const data = await r.json();
    if (!data.ok || !Array.isArray(data.items)) return;
    renderTicker(data.items);
  } catch (_) {}
}

function renderTicker(items) {
  // USD/TRY kurunu cache'e yaz
  const usd = items.find(x => x.symbol === 'USDTRY=X');
  if (usd && typeof usd.price === 'number') {
    state.priceCache['USDTRY=X'] = {
      price: usd.price, changePct: usd.changePct || 0, currency: 'TRY', at: Date.now()
    };
  }
  const track = $('#tickerTrack');
  if (!track) return;
  const makeSpan = it => {
    const arrow = (it.changePct || 0) >= 0 ? '▲' : '▼';
    const cls   = (it.changePct || 0) >= 0 ? 'up' : 'down';
    const pct   = Math.abs(it.changePct || 0).toFixed(2);
    const price = formatNumber(it.price, it.symbol);
    const suffix = it.suffix ? ` ${it.suffix}` : '';
    return `<span class="tick"><b>${esc(it.label)}</b> ${price}${suffix} <span class="${cls}">${arrow} ${pct}%</span></span>`;
  };
  track.innerHTML = items.map(makeSpan).join('') + items.map(makeSpan).join('');
}

// ============ RENDER ============
function renderAll() {
  renderSummary();
  renderPositions();
  renderTrades();
  renderBadges();
}

function getUsdTryRate() {
  const cached = state.priceCache['USDTRY=X'];
  if (cached && cached.price) return cached.price;
  return 40;
}

function computeTotals() {
  const positions = derivePositions(state.trades);
  let totalValueTRY = 0, totalValueUSD = 0, totalCostTRY = 0, totalCostUSD = 0;
  let totalRealizedTRY = 0, totalRealizedUSD = 0;
  const usdTry = getUsdTryRate();

  positions.forEach(p => {
    const pc = state.priceCache[p.symbol];
    const cur = (pc && pc.currency) || p.currency || guessCurrency(p.symbol);
    const nowPrice = pc && typeof pc.price === 'number' ? pc.price : p.avgCost;
    const valueNative = nowPrice * p.qty;
    const costNative  = p.avgCost * p.qty;
    if (cur === 'TRY') {
      totalValueTRY += valueNative; totalCostTRY += costNative;
      totalValueUSD += valueNative / usdTry; totalCostUSD += costNative / usdTry;
    } else {
      totalValueUSD += valueNative; totalCostUSD += costNative;
      totalValueTRY += valueNative * usdTry; totalCostTRY += costNative * usdTry;
    }
  });

  (positions.realizedAll || []).forEach(r => {
    if (r.currency === 'TRY') {
      totalRealizedTRY += r.realizedNative;
      totalRealizedUSD += r.realizedNative / usdTry;
    } else {
      totalRealizedUSD += r.realizedNative;
      totalRealizedTRY += r.realizedNative * usdTry;
    }
  });

  return {
    positions, usdTry,
    totalValueTRY, totalValueUSD,
    totalCostTRY, totalCostUSD,
    totalPnlTRY: totalValueTRY - totalCostTRY,
    totalPnlUSD: totalValueUSD - totalCostUSD,
    totalPnlPct: totalCostTRY > 0 ? ((totalValueTRY - totalCostTRY) / totalCostTRY) * 100 : 0,
    totalRealizedTRY, totalRealizedUSD
  };
}

function renderSummary() {
  const t = computeTotals();
  const useTRY = state.preferTRY;
  const totalValue = useTRY ? t.totalValueTRY : t.totalValueUSD;
  const totalPnl   = useTRY ? t.totalPnlTRY   : t.totalPnlUSD;
  const totalReal  = useTRY ? t.totalRealizedTRY : t.totalRealizedUSD;
  const sym = useTRY ? '₺' : '$';

  $('#psTotal').textContent = t.positions.length ? `${sym}${formatMoney(totalValue)}` : '—';

  const pctEl = $('#psToday');
  if (!t.positions.length) {
    pctEl.textContent = 'İlk pozisyonu bekliyor';
    pctEl.className = 'ps-sub';
  } else {
    const todayPct = weightedTodayChange(t.positions);
    const arrow = todayPct >= 0 ? '▲' : '▼';
    pctEl.textContent = `${arrow} ${Math.abs(todayPct).toFixed(2)}% bugün`;
    pctEl.className = 'ps-sub ' + (todayPct >= 0 ? 'up' : 'down');
  }

  const pnlEl = $('#psPnl');
  const pnlPctEl = $('#psPnlPct');
  if (!t.positions.length) {
    pnlEl.textContent = '—';
    pnlPctEl.textContent = '—';
    pnlPctEl.className = 'ps-sub';
  } else {
    const sign = totalPnl >= 0 ? '+' : '−';
    pnlEl.textContent = `${sign}${sym}${formatMoney(Math.abs(totalPnl))}`;
    const pct = t.totalPnlPct;
    const arrow = pct >= 0 ? '▲' : '▼';
    pnlPctEl.textContent = `${arrow} ${Math.abs(pct).toFixed(2)}%`;
    pnlPctEl.className = 'ps-sub ' + (pct >= 0 ? 'up' : 'down');
  }

  // Realized
  const realEl = $('#psRealized');
  const realSubEl = $('#psRealizedSub');
  if (Math.abs(totalReal) < 1e-6) {
    realEl.textContent = '—';
    realSubEl.textContent = 'Henüz satış yok';
    realEl.className = 'ps-value';
  } else {
    const sign = totalReal >= 0 ? '+' : '−';
    realEl.textContent = `${sign}${sym}${formatMoney(Math.abs(totalReal))}`;
    realEl.className = 'ps-value ' + (totalReal >= 0 ? 'up' : 'down');
    realSubEl.textContent = totalReal >= 0 ? 'satıştan kâr' : 'satıştan zarar';
  }

  $('#psCount').textContent = t.positions.length;
  const freshest = freshestPriceAt();
  $('#psUpdated').textContent = freshest ? 'Fiyat: ' + timeAgoTR(Date.now() - freshest) : 'Fiyat bekleniyor…';

  $('#positionsCount').textContent = t.positions.length
    ? `${t.positions.length} açık pozisyon`
    : 'Henüz açık pozisyon yok';
}

function weightedTodayChange(positions) {
  let num = 0, den = 0;
  positions.forEach(p => {
    const pc = state.priceCache[p.symbol];
    if (!pc || typeof pc.price !== 'number') return;
    const value = pc.price * p.qty;
    const ch = typeof pc.changePct === 'number' ? pc.changePct : 0;
    num += value * ch;
    den += value;
  });
  return den > 0 ? num / den : 0;
}

function freshestPriceAt() {
  let latest = 0;
  Object.values(state.priceCache).forEach(p => {
    if (p && typeof p.at === 'number' && p.at > latest) latest = p.at;
  });
  return latest || null;
}

// ============ POSITIONS TABLE ============
function renderPositions() {
  const positions = derivePositions(state.trades);
  const tbody = $('#positionsTbody');
  const empty = $('#positionsEmpty');
  const wrap = $('#positionsTableWrap');
  tbody.innerHTML = '';
  if (!positions.length) {
    empty.hidden = false;
    wrap.style.display = 'none';
    return;
  }
  empty.hidden = true;
  wrap.style.display = '';

  // En çok değerlisi üstte
  positions.sort((a, b) => {
    const va = (state.priceCache[a.symbol]?.price || a.avgCost) * a.qty;
    const vb = (state.priceCache[b.symbol]?.price || b.avgCost) * b.qty;
    return vb - va;
  });

  positions.forEach(p => {
    const pc = state.priceCache[p.symbol];
    const cur = (pc && pc.currency) || p.currency || guessCurrency(p.symbol);
    const curSym = cur === 'TRY' ? '₺' : (cur === 'EUR' ? '€' : (cur === 'GBP' ? '£' : '$'));
    const nowPrice = pc && typeof pc.price === 'number' ? pc.price : p.avgCost;
    const value = nowPrice * p.qty;
    const cost  = p.avgCost * p.qty;
    const pnl   = value - cost;
    const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
    const dayPct = pc && typeof pc.changePct === 'number' ? pc.changePct : 0;
    const days = daysSince(p.firstBuyDate);
    const pnlClass = pnl >= 0 ? 'up' : 'down';
    const dayClass = Math.abs(dayPct) < 0.005 ? 'flat' : (dayPct >= 0 ? 'up' : 'down');

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="cell-sym">
          <b>${esc(p.code)}</b>
          ${p.name ? `<small>${esc(p.name)}</small>` : ''}
        </div>
      </td>
      <td class="num">${formatNumber(p.qty)}</td>
      <td class="num">${curSym}${formatNumber(p.avgCost)}</td>
      <td class="num">${pc ? curSym + formatNumber(nowPrice) : '—'}</td>
      <td class="num"><b>${curSym}${formatMoney(value)}</b></td>
      <td class="num ${pnlClass}">
        <div>${pnl >= 0 ? '+' : '−'}${curSym}${formatMoney(Math.abs(pnl))}</div>
        <small>${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(2)}%</small>
      </td>
      <td class="num ${dayClass}">${dayPct >= 0 ? '▲' : '▼'} ${Math.abs(dayPct).toFixed(2)}%</td>
      <td class="num">${days}g</td>
      <td>
        <div class="row-actions">
          <button class="row-btn" data-act="sell-pos" data-code="${esc(p.code)}" title="Bu pozisyondan sat">− Sat</button>
          <button class="row-btn" data-act="buy-more" data-code="${esc(p.code)}" title="Bu pozisyondan al">+ Al</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('[data-act="sell-pos"]').forEach(b => {
    b.addEventListener('click', () => openModal('sell', { code: b.dataset.code }));
  });
  tbody.querySelectorAll('[data-act="buy-more"]').forEach(b => {
    b.addEventListener('click', () => openModal('buy', { code: b.dataset.code }));
  });
}

// ============ TRADES TABLE ============
function renderTrades() {
  const tbody = $('#tradesTbody');
  const empty = $('#tradesEmpty');
  tbody.innerHTML = '';
  const range = state.filterRange || '1m';
  const cutoff = computeRangeCutoff(range);
  const filtered = state.trades
    .filter(t => !cutoff || (t.date && new Date(t.date).getTime() >= cutoff))
    .sort((a, b) => {
      const d = (b.date || '').localeCompare(a.date || '');
      if (d !== 0) return d;
      return (b.addedAt || '').localeCompare(a.addedAt || '');
    });

  if (!filtered.length) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  filtered.forEach(t => {
    const cur = t.currency || guessCurrency(t.symbol);
    const curSym = cur === 'TRY' ? '₺' : (cur === 'EUR' ? '€' : (cur === 'GBP' ? '£' : '$'));
    const total = t.qty * t.price;
    const kindCls = t.kind === 'sell' ? 'kind-sell' : 'kind-buy';
    const kindLbl = t.kind === 'sell' ? 'SAT' : 'AL';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDateTR(t.date)}</td>
      <td><span class="trade-kind ${kindCls}">${kindLbl}</span></td>
      <td><b>${esc(t.code || t.symbol.replace(/\.IS$/, ''))}</b>${t.note ? `<small class="trade-note">${esc(t.note)}</small>` : ''}</td>
      <td class="num">${formatNumber(t.qty)}</td>
      <td class="num">${curSym}${formatNumber(t.price)}</td>
      <td class="num"><b>${curSym}${formatMoney(total)}</b></td>
      <td class="num"><button class="row-btn danger" data-act="del-trade" data-id="${esc(t.id)}" title="İşlemi sil">×</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('[data-act="del-trade"]').forEach(b => {
    b.addEventListener('click', () => deleteTrade(b.dataset.id));
  });
}

function computeRangeCutoff(range) {
  const now = Date.now();
  if (range === '1m') return now - 31 * 86400000;
  if (range === '3m') return now - 92 * 86400000;
  if (range === '6m') return now - 183 * 86400000;
  return null; // all
}

// ============ BADGES ============
function renderBadges() {
  const ctx = buildBadgeContext();
  const list = $('#badgesList');
  if (!list) return;
  list.innerHTML = '';
  const newlyUnlocked = [];
  BADGE_DEFS.forEach(def => {
    let unlocked = !!(state.badges[def.id] && state.badges[def.id].unlockedAt);
    if (!unlocked) {
      try {
        if (def.check(ctx)) {
          state.badges[def.id] = { unlockedAt: new Date().toISOString() };
          unlocked = true;
          newlyUnlocked.push(def);
        }
      } catch (_) {}
    }
    const row = state.badges[def.id];
    const el = document.createElement('div');
    el.className = 'badge' + (unlocked ? ' unlocked' : '');
    el.innerHTML = `
      <div class="badge-icon">${def.icon}</div>
      <div class="badge-title">${esc(def.title)}</div>
      <div class="badge-desc">${esc(def.desc)}</div>
      ${unlocked && row && row.unlockedAt ? `<div class="badge-date">${formatDateTR(row.unlockedAt)}</div>` : ''}
    `;
    list.appendChild(el);
  });
  if (newlyUnlocked.length) {
    saveState();
    newlyUnlocked.forEach(def => toast(`🏆 Rozet açıldı: ${def.title}`, def.desc, 'badge-toast'));
  }
}

function buildBadgeContext() {
  const t = computeTotals();
  const priceMap = {};
  Object.entries(state.priceCache).forEach(([s, v]) => { priceMap[s] = v; });
  return {
    trades: state.trades,
    positions: t.positions,
    priceMap,
    totalValueTRY: t.totalValueTRY,
    totalValueUSD: t.totalValueUSD,
    totalPnlTRY: t.totalPnlTRY,
    totalRealizedTRY: t.totalRealizedTRY,
    now: Date.now(),
    state
  };
}

// ============ BACKUP ============
function exportBackup() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Pro Agents Investor',
    version: '0.7',
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pro-agents-portfolio-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('⬇ Yedek indirildi', 'JSON dosyası hazır.');
}

// ============ TOAST ============
function toast(title, desc, extraClass) {
  const host = $('#toastHost');
  const el = document.createElement('div');
  el.className = 'toast ' + (extraClass || '');
  el.innerHTML = `
    <div class="toast-body">
      <strong>${esc(title)}</strong>
      ${desc ? `<small>${esc(desc)}</small>` : ''}
    </div>
  `;
  host.appendChild(el);
  setTimeout(() => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 260);
  }, 3600);
}

// ============ HELPERS ============
function $(sel) { return document.querySelector(sel); }

function esc(s) {
  const d = document.createElement('div');
  d.textContent = s == null ? '' : String(s);
  return d.innerHTML;
}
function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function daysSince(dateStr) {
  if (!dateStr) return 0;
  const d = new Date(dateStr).getTime();
  if (!isFinite(d)) return 0;
  return Math.max(0, Math.floor((Date.now() - d) / 86400000));
}
function formatNumber(n) {
  if (typeof n !== 'number' || !isFinite(n)) return '—';
  if (Math.abs(n) >= 1000) return n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  return n.toFixed(2);
}
function formatMoney(n) {
  if (typeof n !== 'number' || !isFinite(n)) return '—';
  return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatDateTR(iso) {
  const d = new Date(iso);
  if (!isFinite(d.getTime())) return '';
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: '2-digit' });
}
function timeAgoTR(ms) {
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec} sn önce`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min} dk önce`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} sa önce`;
  return `${Math.round(hr / 24)} gün önce`;
}
function guessCurrency(symbol) {
  if (!symbol) return 'USD';
  const s = symbol.toUpperCase();
  if (s.endsWith('.IS')) return 'TRY';
  if (s.endsWith('.L'))  return 'GBP';
  if (s.endsWith('.DE') || s.endsWith('.PA') || s.endsWith('.MI')) return 'EUR';
  if (s.endsWith('-USD')) return 'USD';
  return 'USD';
}
