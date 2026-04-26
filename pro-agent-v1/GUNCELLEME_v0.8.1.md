# 📦 Pro Agents v0.8.1 — Hotfix Yükleme Rehberi

**Tarih:** 26 Nisan 2026
**Önceki:** v0.8 (3 Mini Grafik + Borsa)
**Bu sürüm:** Geri bildirim hotfix'i

---

## 🎯 Bu sürümde ne değişti?

Verdiğin 4 maddenin tamamı düzeltildi:

| # | Sorun | Çözüm |
|---|-------|-------|
| 1 | Kullanıcı menüsünde "Studio" + "Haberler" çıkıyordu | Sadece **ProStudio** + **Çıkış** kaldı (Haberler zaten nav'da) |
| 2 | Kullanıcı çipi sadece Investor'da vardı | Artık **3 sayfanın tamamında** (Haberler / Borsa / Yatırım) |
| 3 | Borsa grafikleri hata veriyordu (AAPL, BTC) | AAPL → **XAUUSD (Altın Ons)**'a çevrildi; tüm sembol setleri çalışıyor |
| 4 | Haber kartlarında "AI (AŞAMA 2):" çöp metin vardı | **Komple kaldırıldı** — kart artık sade (görsel + başlık + öncelik + saat) |
| Bonus | Placeholder estetiği zayıftı | **Daha derin gradient + radial overlay + cam efektli rozet** |

Ayrıca: Fareyi kullanıcı çipine getirince dropdown **otomatik açılıyor** (220ms grace timeout ile kapanıyor). Tıklayınca da açılıyor.

---

## 📁 Hangi dosyaları yükleyeceğim?

Aşağıdaki **6 dosyayı** Vercel projesine yüklemen yeterli. Yapı aynı kalsın — yeni klasör YOK.

### 🆕 Yeni dosya (1)
```
auth-chip.js          ← root klasöre (index.html ile aynı yere)
```

### ✏️ Değişen dosyalar (5)
```
index.html            ← root (kullanıcı çipi eklendi)
script.js             ← root (haber kartı sadeleştirildi)
style.css             ← root (placeholder cilalandı + auth-chip stilleri)
borsa/index.html      ← (kullanıcı çipi + AAPL → XAUUSD)
borsa/borsa.js        ← (slot 2 default güncellendi)
investor/index.html   ← (eski user-chip kaldırıldı, host div eklendi)
investor/investor.css ← (duplike user-chip CSS'i temizlendi)
investor/investor.js  ← (renderUserChip + bindUserDropdown silindi)
```

> **Not:** `api/` altındaki dosyalar (history.js, news.js, quote.js…) bu sürümde **değişmedi**. Eğer borsa'da hâlâ "Veri alınamadı" görüyorsan demek ki **api/history.js Vercel'e yüklenmemiş** — bir önceki sürümden kalan eksik. Aşağıda not var.

---

## 🚀 Yükleme adımları (Vercel)

1. **Vercel Dashboard** → `pro-agent-v1` projesi → **Deployments** sekmesi.
2. Sağ üstten **Deploy** → **Upload Files** seç (veya GitHub bağlıysa zip ile push).
3. Değişen klasörleri sırayla sürükle:
   - Önce **root**: `auth-chip.js` (yeni), `index.html`, `script.js`, `style.css`
   - Sonra **borsa/**: `index.html`, `borsa.js`
   - Sonra **investor/**: `index.html`, `investor.css`, `investor.js`
4. Deploy bitince **hard refresh** yap (Ctrl+Shift+R veya Cmd+Shift+R).

---

## ✅ Test listesi (sırayla deneyebilirsin)

### 1️⃣ Kullanıcı çipi (3 sayfada)
- [ ] **Haberler** (`/`) → sağ üstte "Burak ▾" görünüyor mu?
- [ ] **Borsa** (`/borsa/`) → sağ üstte "Burak ▾" görünüyor mu?
- [ ] **Yatırım** (`/investor/`) → sağ üstte "Burak ▾" görünüyor mu?
- [ ] Üzerine **fare ile gel** → dropdown açılıyor mu?
- [ ] **Tıklayınca** da açılıyor mu?
- [ ] Dropdown'da sadece **🛠 ProStudio** ve **🚪 Çıkış Yap** var mı? (Haberler YOK)

### 2️⃣ Borsa grafikleri
- [ ] Üst sıradaki 3 mini grafik **yükleniyor mu**?
  - Slot 1: **USD/TRY** (Dolar/TL)
  - Slot 2: **BTC** (Bitcoin)
  - Slot 3: **XAUUSD** (Altın Ons)
- [ ] Eğer slot 2'de hâlâ "Veri alınamadı" çıkıyorsa → **api/history.js Vercel'e yüklenmemiş demektir.** Bir önceki rehberi (v0.8) yeniden çalıştır, sadece `api/` klasörünü yükle.

### 3️⃣ Haber kartları
- [ ] Kartların altında **"AI (AŞAMA 2):"** ya da herhangi bir RSS metni KALMADI mı?
- [ ] Kart artık **sade** mi? (görsel + kaynak + başlık + öncelik + saat)
- [ ] Görsel placeholder (gerçek görsel yoksa) **daha güzel** görünüyor mu? (favicon cam efektli, kaynak adı pill rozette)

---

## ⚠️ Bilinen durum: `api/history.js` BTC verisi

Eğer Borsa sayfasında BTC için "Veri alınamadı" yazıyorsa:

**Sebep:** v0.8 yüklemesinde `api/history.js` dosyası Vercel'e yüklenmemiş olabilir.

**Çözüm:** `pro-agent-v1/api/` klasörünü olduğu gibi Vercel'e yükle. İçinde olması gereken dosyalar:
```
api/news.js
api/quote.js
api/ticker.js
api/history.js     ← bu önemli, Borsa grafikleri buna bağlı
api/blocklist.js
api/_blocklist.js
```

---

## 🎯 Sonraki 3 öncelik (sana sözüm)

Bu hotfix bittikten sonra senin önüne koymak istediğim 3 öncelikli iş — chat'te ayrıca açıklayacağım.

— Pro Agents v0.8.1 ✦
