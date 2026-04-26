/* ============================================
   Yasaklı Kelime Listesi — Hem frontend hem backend kullanır
   v0.5: yazım hatası + leet (p0rno, prono, poooorno) dayanıklılığı
   ============================================ */

const BLOCKLIST = [
  // --- Türkçe küfür / argo ---
  'sik', 'sikis', 'sikim', 'amcik', 'amina',
  'orospu', 'kahpe', 'pic', 'ibne', 'gavat', 'got deligi',
  'yarrak', 'yarak', 'tasak', 'fahise',

  // --- Porno / yetişkin (TR + EN) ---
  'porno', 'porn', 'pornografi', 'xxx', 'hardcore', 'nude', 'ciplak',
  'seks', 'seksi', 'sex', 'sexy', 'erotik', 'erotic', 'hentai', 'fetis',
  'onlyfans', 'camgirl', 'escort', 'eskort', 'masoz',
  'travesti', 'anal', 'oral seks',

  // --- Tanınmış yetişkin içerik oyuncuları ---
  'mia khalifa', 'riley reid', 'sasha grey', 'abella danger', 'lana rhoades',
  'asa akira', 'johnny sins', 'brandi love',

  // --- Uyuşturucu aramaları ---
  'esrar nasil', 'kokain satin', 'eroin satin',

  // --- Şiddet / nefret ---
  'kendimi oldur', 'intihar nasil'
];

/**
 * Türkçe → ASCII
 */
const TR_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
function trToAscii(s) {
  return s.replace(/[çğıöşüâîû]/g, ch => TR_MAP[ch] || ch);
}

/**
 * Leet karakter çözümü: 0→o, 1→i, 3→e, 4→a, 5→s, 7→t, $→s, @→a
 */
const LEET_MAP = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '$': 's', '@': 'a', '!': 'i' };
function leetToLetters(s) {
  return s.replace(/[0134578$@!]/g, ch => LEET_MAP[ch] || ch);
}

/**
 * Art arda tekrar eden harfleri sıkıştır: "poooorno" → "porno"
 */
function collapseRepeats(s) {
  return s.replace(/([a-z])\1+/g, '$1');
}

/**
 * Normalize (v0.5): lowercase → türkçe ascii → leet çözme → tekrar sıkıştır → boşlukları temizle.
 * Not: collapseRepeats tek harfe kadar indirdiği için "xxx" → "x" oluyor.
 * Kısa, tekrarlı blocklist terimlerini (xxx gibi) kaçırmamak için
 * çağıran taraf ayrıca pre-collapse formu kontrol eder.
 */
function normalize(s) {
  if (!s || typeof s !== 'string') return '';
  let t = s.toLowerCase().trim();
  t = trToAscii(t);
  t = leetToLetters(t);
  t = t.replace(/[^a-z0-9 ]/g, '');
  t = collapseRepeats(t);
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

/**
 * Pre-collapse form: collapseRepeats ADIMI ATLANIR.
 * "xxx" → "xxx" korunur. "poooorno" → "poooorno" (collapse yok).
 */
function normalizePreCollapse(s) {
  if (!s || typeof s !== 'string') return '';
  let t = s.toLowerCase().trim();
  t = trToAscii(t);
  t = leetToLetters(t);
  t = t.replace(/[^a-z0-9 ]/g, '');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

/**
 * Optimal String Alignment distance (Damerau-Levenshtein'ın OSA varyantı).
 * Komşu harf yer değiştirmesini (porno↔prono) tek operasyon sayar.
 */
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
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,        // silme
        dp[i][j - 1] + 1,        // ekleme
        dp[i - 1][j - 1] + cost  // değiştirme
      );
      // komşu transpose
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

/**
 * Ana kontrol — bir kelimenin engellenip engellenmediğini söyler.
 * Hem tam match (substring) hem yakın match (Levenshtein 1) bakılır.
 *
 * @returns {{ blocked: boolean, reason?: string, matched?: string }}
 */
function checkBlocklist(keyword) {
  if (!keyword || typeof keyword !== 'string') {
    return { blocked: true, reason: 'Geçersiz kelime.' };
  }
  const raw = keyword.trim();
  if (raw.length < 2) return { blocked: true, reason: 'Çok kısa kelime.' };
  if (raw.length > 80) return { blocked: true, reason: 'Kelime çok uzun (max 80 karakter).' };

  const norm = normalize(raw);
  const normPre = normalizePreCollapse(raw);
  if (!norm && !normPre) return { blocked: true, reason: 'Geçersiz kelime.' };

  const normNoSpace = norm.replace(/\s/g, '');
  const normPreNoSpace = normPre.replace(/\s/g, '');
  const tokens = norm.split(' ').filter(Boolean);
  const tokensPre = normPre.split(' ').filter(Boolean);

  const REASON = 'Bu kelime iş ve yatırım kapsamı dışında görünüyor.';

  for (const bad of BLOCKLIST) {
    const isMulti = bad.includes(' ');
    const isShort = !isMulti && bad.length <= 4;

    // --- Uzun (≥5 harf) tek kelimeli girdiler: substring + OSA ---
    if (!isMulti && !isShort) {
      // 1) Substring — collapse'li ve collapse'siz formda
      if (norm.includes(bad) || normPre.includes(bad)) {
        return { blocked: true, reason: REASON, matched: bad };
      }
      // 1b) Boşlukları silip substring
      if (normNoSpace.includes(bad) || normPreNoSpace.includes(bad)) {
        return { blocked: true, reason: REASON, matched: bad };
      }
      // 1c) OSA-1 boşluksuz karşılaştırma (prono ↔ porno gibi tek hata)
      if (normNoSpace.length >= 4
          && Math.abs(normNoSpace.length - bad.length) <= 1
          && osaDistance(normNoSpace, bad) <= 1) {
        return { blocked: true, reason: REASON, matched: bad };
      }
      // 1d) Token-bazlı OSA-1
      for (const tok of tokens) {
        if (tok.length < 4) continue;
        if (Math.abs(tok.length - bad.length) > 1) continue;
        if (osaDistance(tok, bad) <= 1) {
          return { blocked: true, reason: REASON, matched: bad };
        }
      }
    }

    // --- Kısa (≤4 harf) girdiler: sadece tam-token eşitliği ---
    // Aksi halde 'anal' → 'analiz', 'pic' → 'picasso' gibi yanlış-pozitifler çıkar.
    if (isShort) {
      if (tokens.includes(bad) || tokensPre.includes(bad)) {
        return { blocked: true, reason: REASON, matched: bad };
      }
    }

    // --- Çok kelimeli girdiler (örn. "mia khalifa"): tam norm karşılaştırması ---
    if (isMulti) {
      if (norm.includes(bad) || normPre.includes(bad)) {
        return { blocked: true, reason: REASON, matched: bad };
      }
      if (osaDistance(norm, bad) <= 1) {
        return { blocked: true, reason: REASON, matched: bad };
      }
    }
  }
  return { blocked: false };
}

module.exports = { BLOCKLIST, checkBlocklist, normalize, normalizePreCollapse, osaDistance };
