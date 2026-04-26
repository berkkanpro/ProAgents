/* ============================================
   Pro Agents — /api/blocklist  (read-only)
   ============================================
   Studio panelinde yasaklı kelimeleri göstermek için kullanılır.
   Kullanıcı uygulaması bu endpoint'i kullanmaz (istemci tarafında kendi
   kopyasıyla hızlıca kontrol eder, sunucu yine ikinci kapıda kontrol eder).
   ============================================ */

const { BLOCKLIST } = require('./_blocklist');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=3600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({
    ok: true,
    count: BLOCKLIST.length,
    items: BLOCKLIST,
    note: 'Bu liste hardcoded (v0.4). Supabase devreye girince Studio\'dan canlı düzenlenebilir olacak.'
  });
};
