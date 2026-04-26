# 🚨 Pro Agents v0.8.2 — Acil Hotfix

**Önceki:** v0.8.1 (sadece script + style temizliği)
**Bu sürüm:** Borsa grafikleri + dropdown + kart görselleri

---

## 🎯 3 sorununun karşılığı

| Sorun | Çözüm | Durum |
|---|---|---|
| **Borsa grafikleri "Veri alınamadı"** | `api/history.js` 3 katmanlı yapıldı (Yahoo chart → Yahoo spark → Stooq) + `vercel.json` eklendi | ✅ |
| **Kullanıcı dropdown'u kapanmıyor** | 220ms gecikme silindi — fareyi çekince **anında** kapanıyor | ✅ |
| **Google favicon haber kartlarında** | Tamamen kaldırıldı, yerine **anahtar kelimeye özel büyük emoji** geldi (76px) | ✅ |

---

## 📁 Yüklenecek dosyalar (8)

### 🆕 Yeni dosya (1)
```
vercel.json                    ← root klasöre (api fonksiyonları için config)
```

### ✏️ Değişen dosyalar (7)
```
api/history.js                 ← 3 katmanlı geçmiş veri (KRİTİK)
api/news.js                    ← genişletilmiş emoji haritası
auth-chip.js                   ← dropdown anında kapanma
script.js                      ← favicon kaldırıldı, emoji büyük
style.css                      ← placeholder emoji 76px
borsa/borsa.js                 ← daha bilgilendirici hata mesajı
```

> **Not:** investor/ klasöründe değişiklik yok bu sürümde.

---

## 🚀 Yükleme adımları

**GitHub kullanıyorsan:**
1. `vercel.json`'ı root'a koy.
2. `api/`, `auth-chip.js`, `script.js`, `style.css`, `borsa/borsa.js` değişikliklerini commit et.
3. Push'la — Vercel otomatik deploy yapacak.

**Doğrudan Vercel upload'sa:**
1. **Önce vercel.json**'ı root'a yükle (bu önemli — fonksiyon timeout'unu 20 saniyeye çıkarıyor).
2. Sonra `api/history.js` ve `api/news.js`'i yükle.
3. Sonra root'taki `auth-chip.js`, `script.js`, `style.css` ve `borsa/borsa.js`.
4. Deploy bitince **hard refresh** yap (Ctrl+Shift+R).

---

## ✅ Test listesi

### 1️⃣ Borsa grafikleri (KRİTİK)
- [ ] `/borsa/` aç → 3 grafik **çiziliyor mu**?
- [ ] Hâlâ "Veri alınamadı" görüyorsan → **F12 → Console** sekmesini aç, hangi kaynak başarısız onu göstereceğim ("chart: HTTP 401 | spark: HTTP 200" gibi).

### 2️⃣ Dropdown kapanması
- [ ] "Burak ▾" üzerine fare gel → açıldı mı?
- [ ] Fareyi başka yere kaydır → **anında** kapandı mı? (artık 220ms beklemiyor)

### 3️⃣ Haber kartları
- [ ] "altın" anahtar kelimesi → kartlarda **🥇** görüyor musun?
- [ ] "petrol" / "Tüpraş" → **🛢️** veya **⛽**?
- [ ] "AAPL" → **🍎**?
- [ ] Google News'in renkli G logosu **gitti** mi?

---

## 🔍 Borsa grafikleri hâlâ çalışmazsa (debug)

Yeni `api/history.js` her sembol için **3 farklı kaynağı** sırayla deniyor:

1. **Yahoo Chart** (eski endpoint, en zengin) → query1 sonra query2 sunucusu
2. **Yahoo Spark** (sparkline endpoint, daha hafif)
3. **Stooq.com** (CSV yedeği, günlük veri)

Eğer hâlâ veri gelmezse:
1. Tarayıcıda doğrudan şu URL'i aç: `https://senin-vercel-url.vercel.app/api/history?symbol=BTC-USD&range=1mo&interval=1d`
2. JSON yanıtını gör — `error` alanında hangi kaynak başarısız yazıyor.
3. Bana yapıştır, ona göre 4. katman ekleriz (örn. CoinGecko kripto için, Investing.com scrape vs.).

---

## 🎨 Yeni emoji haritası (özet)

Anahtar kelimene göre artık şunları görebilirsin:

```
altın → 🥇    petrol → 🛢️    Tüpraş → ⛽    BTC → ₿
AAPL → 🍎    Tesla → 🚗    THYAO → ✈️    Aselsan → 🛡️
faiz → 📉    enflasyon → 📈    Fed → 🏛️    seçim → 🗳️
nadir toprak → ⚗️    bakır → 🥉    lityum → 🔋    çelik → ⚙️
```

100+ kelime tanımlı. Eklemek istediğin varsa söyle, server + client iki tarafa da işleriz.

— Pro Agents v0.8.2 ✦ Hotfix
