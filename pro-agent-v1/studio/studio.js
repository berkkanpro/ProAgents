/* ============================================
   Pro Agents Studio — JavaScript
   Soft kilit + tab yönetimi + localStorage görüntüleme.
   ============================================ */

// ⚠ GEÇİCİ ŞİFRE: burak2026 (base64 → YnVyYWsyMDI2)
// Değiştirmek için: btoa('yeni-sifre') komutunun sonucunu aşağıya yapıştır.
// Gerçek güvenlik Supabase magic-link ile Aşama 3'te geliyor.
const PASSWORD_B64 = 'YnVyYWsyMDI2';

const SKEY_UNLOCK = 'pa_studio_unlocked_v1';
const LKEY_BLOCKLIST = 'pa_studio_local_bl_v1';
const LKEY_LOGS = 'pa_studio_logs_v1';

// Kullanıcı uygulamasının kullandığı localStorage anahtarları (okumak için)
const UAPP_KEYWORDS = 'pa_keywords_v1';
const UAPP_STARRED  = 'pa_starred_v1';

// ======== KILIT ========
document.getElementById('unlockBtn').addEventListener('click', tryUnlock);
document.getElementById('pwd').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });

if (sessionStorage.getItem(SKEY_UNLOCK) === '1') {
  showPanel();
} else {
  // odaklan
  setTimeout(() => document.getElementById('pwd')?.focus(), 150);
}

function tryUnlock() {
  const val = document.getElementById('pwd').value;
  const err = document.getElementById('lockErr');
  if (!val) { err.textContent = 'Kod gerekli.'; return; }
  try {
    if (btoa(val) === PASSWORD_B64) {
      sessionStorage.setItem(SKEY_UNLOCK, '1');
      err.textContent = '';
      showPanel();
    } else {
      err.textContent = 'Yanlış kod.';
    }
  } catch (e) {
    err.textContent = 'Hata: ' + e.message;
  }
}

function showPanel() {
  document.getElementById('lock').classList.add('hidden');
  document.getElementById('studio').classList.remove('hidden');
  init();
}

// ======== TAB ========
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === name));
  const titles = {
    overview: 'Genel bakış',
    blocklist: 'Yasaklı kelimeler',
    keywords: 'Keyword izleri',
    sources: 'Kaynak sağlığı',
    logs: 'Hata kayıtları'
  };
  document.getElementById('tabTitle').textContent = titles[name] || name;
}
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', e => { e.preventDefault(); switchTab(tab.dataset.tab); });
});

// ======== INIT ========
function init() {
  renderOverview();
  loadServerBlocklist();
  renderLocalBlocklist();
  renderKeywordTable();
  renderLogs();

  document.getElementById('blAddBtn').addEventListener('click', addLocalBl);
  document.getElementById('blAdd').addEventListener('keydown', e => { if (e.key === 'Enter') addLocalBl(); });
  document.getElementById('srcBtn').addEventListener('click', testSource);
  document.getElementById('blTestBtn').addEventListener('click', testBlocklist);
  document.getElementById('logClearBtn').addEventListener('click', () => {
    localStorage.removeItem(LKEY_LOGS);
    renderLogs();
  });
}

// ======== OVERVIEW ========
function renderOverview() {
  // Kullanıcı uygulamasının verilerini oku
  const kws = safeParse(localStorage.getItem(UAPP_KEYWORDS), []);
  const starred = safeParse(localStorage.getItem(UAPP_STARRED), []);
  document.getElementById('sKw').textContent = Array.isArray(kws) ? kws.length : 0;
  document.getElementById('sStar').textContent = Array.isArray(starred) ? starred.length : 0;
  // Son çekim: bilmiyoruz ama hızlı approximation
  document.getElementById('sFetch').textContent = new Date().toLocaleTimeString('tr-TR');
}

// ======== BLOCKLIST (SUNUCU) ========
async function loadServerBlocklist() {
  const box = document.getElementById('blList');
  box.textContent = 'Yükleniyor…';
  try {
    const r = await fetch('/api/blocklist');
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const data = await r.json();
    document.getElementById('sBl').textContent = data.count ?? '—';
    box.innerHTML = '';
    (data.items || []).forEach(word => {
      const chip = document.createElement('span');
      chip.className = 'chip srv';
      chip.textContent = word;
      box.appendChild(chip);
    });
  } catch (err) {
    box.innerHTML = `<span class="muted">Yüklenemedi: ${err.message}</span>`;
    logError('blocklist load failed: ' + err.message);
  }
}

// ======== BLOCKLIST (YEREL) ========
function getLocalBl() { return safeParse(localStorage.getItem(LKEY_BLOCKLIST), []); }
function setLocalBl(list) { localStorage.setItem(LKEY_BLOCKLIST, JSON.stringify(list)); }

function renderLocalBlocklist() {
  const box = document.getElementById('blLocal');
  const list = getLocalBl();
  box.innerHTML = '';
  if (list.length === 0) {
    box.innerHTML = '<span class="muted">Henüz yerel kayıt yok.</span>';
    return;
  }
  list.forEach((word, idx) => {
    const chip = document.createElement('span');
    chip.className = 'chip local';
    chip.innerHTML = `${escapeHtml(word)} <span class="x" data-idx="${idx}">×</span>`;
    box.appendChild(chip);
  });
  box.querySelectorAll('.x').forEach(x => {
    x.addEventListener('click', () => {
      const idx = Number(x.dataset.idx);
      const cur = getLocalBl();
      cur.splice(idx, 1);
      setLocalBl(cur);
      renderLocalBlocklist();
    });
  });
}

function addLocalBl() {
  const input = document.getElementById('blAdd');
  const val = input.value.trim().toLowerCase();
  if (!val) return;
  const cur = getLocalBl();
  if (!cur.includes(val)) cur.push(val);
  setLocalBl(cur);
  input.value = '';
  renderLocalBlocklist();
}

// ======== KEYWORD TABLOSU ========
function renderKeywordTable() {
  const tbody = document.getElementById('kwTable');
  const kws = safeParse(localStorage.getItem(UAPP_KEYWORDS), []);
  tbody.innerHTML = '';
  if (!Array.isArray(kws) || kws.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="muted">Kullanıcı henüz keyword eklememiş.</td></tr>';
    return;
  }
  kws.forEach((k, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${escapeHtml(k.text || '')}</td>
      <td><span class="sw" style="background:${escapeAttr(k.color || '#888')}"></span> <code>${escapeHtml(k.color || '')}</code></td>
      <td><a href="../?q=${encodeURIComponent(k.text)}" target="_blank" class="muted">ana ekranda aç →</a></td>
    `;
    tbody.appendChild(tr);
  });
}

// ======== KAYNAK TEST ========
async function testSource() {
  const kw = document.getElementById('srcTest').value.trim();
  const out = document.getElementById('srcOut');
  if (!kw) { out.textContent = 'keyword gerekli'; return; }
  out.classList.remove('ok', 'err');
  out.textContent = 'İstek atılıyor...';
  const t0 = performance.now();
  try {
    const r = await fetch(`/api/news?keyword=${encodeURIComponent(kw)}&lang=tr`);
    const data = await r.json();
    const dt = Math.round(performance.now() - t0);
    const ok = r.ok && data.ok;
    out.classList.add(ok ? 'ok' : 'err');
    const sample = (data.items || []).slice(0, 3).map(it => `• ${it.title}\n    ${it.source} • ${it.time}`).join('\n');
    out.textContent =
`Status: ${r.status} (${dt} ms)
OK: ${ok}
Count: ${data.count ?? '—'}
Error: ${data.error || '—'}

${sample || '(haber yok)'}`;
  } catch (err) {
    out.classList.add('err');
    out.textContent = 'Ağ hatası: ' + err.message;
    logError('source test failed: ' + err.message);
  }
}

// ======== BLOCKLIST TEST ========
async function testBlocklist() {
  const kw = document.getElementById('blTest').value.trim();
  const out = document.getElementById('blTestOut');
  if (!kw) { out.textContent = 'kelime gerekli'; return; }
  out.classList.remove('ok', 'err');
  // Yerel liste kontrolü
  const local = getLocalBl();
  const inLocal = local.some(b => kw.toLowerCase().includes(b));
  // Sunucu kontrolü
  try {
    const r = await fetch(`/api/news?keyword=${encodeURIComponent(kw)}&lang=tr`);
    const data = await r.json();
    const serverBlocked = r.status === 403 || (data.ok === false && /kapsam/i.test(data.error || ''));
    const blocked = inLocal || serverBlocked;
    out.classList.add(blocked ? 'err' : 'ok');
    out.textContent =
`Kelime: ${kw}
Yerelde engelli: ${inLocal ? 'EVET' : 'hayır'}
Sunucuda engelli: ${serverBlocked ? 'EVET' : 'hayır'}
Sonuç: ${blocked ? '🚫 ENGELLENDİ' : '✅ Geçerli'}
Sunucu mesajı: ${data.error || '—'}`;
  } catch (err) {
    out.classList.add('err');
    out.textContent = 'Ağ hatası: ' + err.message;
  }
}

// ======== LOGS ========
function logError(msg) {
  const list = safeParse(localStorage.getItem(LKEY_LOGS), []);
  list.unshift({ t: Date.now(), msg });
  localStorage.setItem(LKEY_LOGS, JSON.stringify(list.slice(0, 20)));
  renderLogs();
}
function renderLogs() {
  const box = document.getElementById('logList');
  const list = safeParse(localStorage.getItem(LKEY_LOGS), []);
  if (!list.length) { box.innerHTML = '<div class="muted">Henüz kayıt yok.</div>'; return; }
  box.innerHTML = '';
  list.forEach(e => {
    const d = new Date(e.t);
    const div = document.createElement('div');
    div.className = 'log-item err';
    div.innerHTML = `<span class="t">${d.toLocaleString('tr-TR')}</span>${escapeHtml(e.msg)}`;
    box.appendChild(div);
  });
}

// ======== YARDIMCI ========
function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch (_) { return fallback; }
}
function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : String(str);
  return d.innerHTML;
}
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}
