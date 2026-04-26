/* ============================================
   Pro Agents — Ortak Auth Chip (v0.8.1)
   ============================================
   Header'ın sağında "Burak ▾" chip'ini render eder.
   Tüm sayfalardan (Haberler / Borsa / Investor) aynı dosya kullanılır.

   Kullanım:
     <div id="authChipHost"
          data-login-href="./investor/login.html"
          data-studio-href="./studio/"></div>
     <script src="./auth-chip.js"></script>

   Davranış:
     - Login varsa → "Burak ▾" chip + dropdown (Studio + Çıkış)
     - Login yoksa → "Giriş Yap" linki
     - Tıklama ile açılır/kapanır
     - Fareyi chip'in DIŞINA çıkarınca anında kapanır (no grace)
   ============================================ */

(function () {
  const AUTH_KEY = 'proagents.investor.auth';

  function getToken() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const t = JSON.parse(raw);
      if (t && t.expiresAt && new Date(t.expiresAt).getTime() > Date.now()) return t;
    } catch (_) {}
    return null;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function render(host) {
    const loginHref  = host.dataset.loginHref  || './investor/login.html';
    const studioHref = host.dataset.studioHref || './studio/';
    const t = getToken();

    if (!t) {
      host.innerHTML = `<a class="auth-login-btn" href="${escapeHtml(loginHref)}">Giriş Yap</a>`;
      return;
    }

    const name = t.name || (t.email || '').split('@')[0] || '—';
    const av   = (name[0] || '?').toUpperCase();
    const email = t.email || '';

    host.innerHTML = `
      <div class="user-chip" id="paUserChip">
        <button class="user-chip-main" id="paUserChipMain" type="button" aria-haspopup="true" aria-expanded="false">
          <span class="user-avatar">${escapeHtml(av)}</span>
          <span class="user-name">${escapeHtml(name)}</span>
          <span class="user-caret">▾</span>
        </button>
        <div class="user-dropdown" id="paUserDropdown" hidden>
          <a class="user-drop-item" href="${escapeHtml(studioHref)}">
            <span class="udi-icon">🛠</span>
            <span class="udi-body">
              <span class="udi-title">ProStudio</span>
              <span class="udi-sub">Yönetim paneli</span>
            </span>
          </a>
          <button class="user-drop-item user-drop-logout" type="button" id="paUserDropLogout">
            <span class="udi-icon">⏻</span>
            <span class="udi-body">
              <span class="udi-title">Çıkış Yap</span>
              <span class="udi-sub">${escapeHtml(email)}</span>
            </span>
          </button>
        </div>
      </div>
    `;
    bind(loginHref);
  }

  function bind(loginHref) {
    const chip   = document.getElementById('paUserChip');
    const main   = document.getElementById('paUserChipMain');
    const drop   = document.getElementById('paUserDropdown');
    const logout = document.getElementById('paUserDropLogout');
    if (!chip || !main || !drop) return;

    function show() {
      drop.hidden = false;
      main.setAttribute('aria-expanded', 'true');
    }
    function hide() {
      drop.hidden = true;
      main.setAttribute('aria-expanded', 'false');
    }

    // Tıklama → toggle
    main.addEventListener('click', e => {
      e.stopPropagation();
      if (drop.hidden) show(); else hide();
    });

    // Fare chip'in dışına çıkınca anında kapansın (gecikme yok)
    chip.addEventListener('mouseleave', hide);

    // Dış tıklama → kapan
    document.addEventListener('click', e => {
      if (!chip.contains(e.target)) hide();
    });
    // Esc → kapan
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hide();
    });

    if (logout) {
      logout.addEventListener('click', () => {
        if (confirm('Çıkış yapmak istediğine emin misin?')) {
          try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
          window.location.replace(loginHref);
        }
      });
    }
  }

  function init() {
    const host = document.getElementById('authChipHost');
    if (host) render(host);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Dışa aç (test/debug için)
  window.PA_AuthChip = { render, getToken };
})();
