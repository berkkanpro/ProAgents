/* ============================================
   Pro Agents Investor — Login (v0.7)
   ============================================
   Şu an beta: tek hardcoded test hesabı + 7 günlük localStorage token.
   Üye Ol / Şifremi Unuttum şimdilik 404 ("henüz açılmadık").
   Aşama 3'te Supabase magic-link auth ile değişecek.
   ============================================ */

'use strict';

const AUTH_KEY = 'proagents.investor.auth';
const TOKEN_DAYS = 7;

// Beta test hesapları — büyük/küçük harf duyarsız.
// İleride Supabase'e taşınacak; şimdilik hardcoded.
const ACCOUNTS = [
  { id: 'burak', email: 'burak@proagents.com.tr', altLogins: ['burak', 'burakberkkan@gmail.com'], pwd: 'burak2026', name: 'Burak' }
];

document.addEventListener('DOMContentLoaded', () => {
  // Zaten giriş yaptıysa direkt portföye gönder
  if (isAuthed()) {
    window.location.replace('./');
    return;
  }
  bind();
});

function bind() {
  const form = document.getElementById('authForm');
  const msg  = document.getElementById('authMsg');
  const inpE = document.getElementById('inpEmail');
  const inpP = document.getElementById('inpPwd');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const id  = (inpE.value || '').trim().toLowerCase();
    const pwd = inpP.value || '';

    if (!id || !pwd) {
      return showMsg(msg, 'E-posta/kullanıcı adı ve şifre gerekli.', 'error');
    }
    const acc = ACCOUNTS.find(a => a.email.toLowerCase() === id || a.altLogins.includes(id));
    if (!acc) {
      return showMsg(msg, 'Bu hesap kayıtlı değil. Beta sırasında sadece davetli kullanıcılar giriş yapabilir.', 'error');
    }
    if (acc.pwd !== pwd) {
      return showMsg(msg, 'Şifre hatalı. Tekrar dene.', 'error');
    }

    // Başarılı
    const token = {
      id: acc.id,
      email: acc.email,
      name: acc.name,
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + TOKEN_DAYS * 86400000).toISOString()
    };
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(token)); } catch (_) {}

    showMsg(msg, '✓ Giriş başarılı. Portföye yönlendiriliyorsun…', 'info');
    setTimeout(() => window.location.replace('./'), 600);
  });

  // 404 modal trigger'ları
  document.getElementById('lnkForgot').addEventListener('click', e => {
    e.preventDefault();
    showSoon('🔑', 'Şifre sıfırlama henüz açık değil',
      'Beta sürecinde şifre sıfırlama linkleri çalışmıyor. Erişim sorunu yaşıyorsan Burak\'a yaz, biz hallederiz.');
  });
  document.getElementById('lnkRegister').addEventListener('click', e => {
    e.preventDefault();
    showSoon('🚧', 'Üye alımları henüz başlamadı',
      'Pro Agents Investor şu an kapalı beta. Yakında hesap açma ekranı buraya gelecek. Şimdilik beta erişimle test ediyoruz. 😊');
  });
  document.getElementById('soonClose').addEventListener('click', () => {
    document.getElementById('soonModal').setAttribute('hidden', '');
  });
}

function showSoon(emoji, title, text) {
  document.getElementById('soonEmoji').textContent = emoji;
  document.getElementById('soonTitle').textContent = title;
  document.getElementById('soonText').textContent  = text;
  document.getElementById('soonModal').removeAttribute('hidden');
}

function showMsg(el, text, kind) {
  el.textContent = text;
  el.className = 'auth-msg ' + (kind || 'info');
  el.hidden = false;
}

function isAuthed() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return false;
    const t = JSON.parse(raw);
    if (!t || !t.expiresAt) return false;
    return new Date(t.expiresAt).getTime() > Date.now();
  } catch (_) { return false; }
}
