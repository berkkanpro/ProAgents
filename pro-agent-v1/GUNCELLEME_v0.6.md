# 📊 Pro Agents v0.6 — Investor Modülü + Görsel Yaması

İki paket tek sprintte:
1. **Görsel yaması** — Haber kartlarındaki görsellerin gelme oranını kat kat artırdık (`api/news.js` revize).
2. **Pro Agents Investor** — Tam işler portföy takipçisi + rozet sistemi. localStorage ile, backend olmadan, **$0 maliyetle**.

---

## 🎁 Paket 1 — Görsel Yaması (api/news.js)

**Sorun neydi?** Haber kartlarının çoğunda görsel görünmüyordu. Üç neden vardı:

1. Google News linki `news.google.com/rss/articles/...` → oradan gerçek yayıncıya yönlendiriyor, 2 saniyemiz ara-zıplamaya yetmiyordu.
2. User-Agent "ProAgents/0.5" yazıyordu → bazı haber siteleri bot UA'sını 403'le reddediyordu.
3. RSS'te gelen `<media:thumbnail>` ve `<enclosure>` etiketleri okunmuyordu.

**Bu sürümde:**

| Değişiklik | Etki |
|---|---|
| RSS'in description'ından **gerçek yayıncı URL'i çıkarılıyor** ve OG fetch o URL'e gidiyor | Google News redirect zincirini tamamen atladık |
| Timeout **2 sn → 4 sn** | Yavaş siteler için nefes alanı |
| User-Agent **tarayıcı-benzeri Chrome 120** | Bot-reject oranı büyük ölçüde düşer |
| RSS parse: `<media:thumbnail>`, `<media:content>`, `<enclosure>`, description img — hepsi sırayla | RSS'in kendi görseli daha çok yakalanır |
| OG patterns: `twitter:image:src`, `itemprop=image`, `link rel=image_src` eklendi | Farklı CMS'lerde daha yüksek isabet |
| HTML içinde OG yoksa **ilk büyük `<img>`'ı fallback** | Son çare de var |

**Risk:** Yok. `enrich` hâlâ sessiz-başarısızlığa sahip (bir haber için çekim başarısız olursa null döner, placeholder emoji göster). İndirme 80 KB'a sınırlı, bandwidth patlaması yok.

---

## 🎁 Paket 2 — Pro Agents Investor (yeni modül)

### Özellikler

- **Portföy Özeti Kartı** — Toplam değer, günlük %, kâr/zarar, pozisyon sayısı
- **Pozisyon ekleme** — Sembol + adet + alış fiyatı + tarih (ve opsiyonel isim)
- **Canlı fiyat** — Yahoo Finance (v7/v8 fallback), her 30 sn'de tazelenir
- **Pozisyon kartları** — Her pozisyon için anlık fiyat, günlük %, K/Z tutarı + %, kaç gündür tuttuğun, düzenle/sil
- **Rozet sistemi (ilk 8 rozet)** — otomatik açılır + toast ile kutlar:
  - 🎯 İlk Pozisyon
  - ⏳ 2 Gün Tut
  - 📅 1 Hafta Tut
  - 🗓️ 1 Ay Tut
  - 🧩 Çeşitlendirici (3 farklı sembol)
  - 💵 1000$ Eşiği
  - 🟢 Yeşil Gün (bir pozisyon ≥%3)
  - 📈 Kârda (toplam K/Z artıda)
- **Yedekleme** — Portföyü JSON olarak indir (başka cihazda geri yükleme ileride)
- **Currency toggle** — ₺ / $ arası anlık geçiş (Yahoo'dan gelen USD/TRY ile dönüştürür)

### Ne henüz yok (bilerek)

- **Broker API entegrasyonu** — manuel giriş. Ticari sürümde otomatik doldurma.
- **Haftalık leaderboard + 1000 TL ödül** — Supabase gerektiriyor (Aşama 3).
- **Temettü takibi** — Aşama 2-C'de manuel kayıt butonu eklenecek.
- **Topluluk** — Trader modülüne saklı.

### Nerede?

Haberler sayfasındaki üst nav'da **📊 Yatırım** tabına tıkla → `/investor/` açılır. Sayfa tamamen bağımsız; News modülünü bozmaz.

---

## 📁 Değişen / Yeni Dosyalar

### Değişenler (2 dosya)
- `index.html` — nav'daki "Yatırım" disabled yerine `investor/` linki; "YENİ" badge
- `api/news.js` — görsel yaması (bkz. Paket 1)
- `script.js` — disabled alert mantığı temizlendi (ufak kozmetik)

### Yeniler (4 dosya)
- `api/quote.js` — dinamik fiyat endpoint'i (`?symbols=AAPL,MSFT`)
- `investor/index.html` — Investor sayfası iskeleti
- `investor/investor.css` — Investor'a özel stiller (ana `style.css`'i genişletir)
- `investor/investor.js` — tüm portföy + rozet mantığı (~430 satır)

---

## 📤 GitHub'a Yükleme — 3 Adımda

### Adım 1: Kök dosyaları yeniden yükle (2 dosya)

Repo kökünde **Add file → Upload files**. Şunları sürükle (`pro-agent-v1/` klasöründen):

- `index.html`
- `script.js`

Commit mesajı: `v0.6 — nav'da Yatırım linki + temizlik`

### Adım 2: `api/` klasörüne gir (2 dosya)

`api/` klasörünü aç → **Add file → Upload files**:

- `news.js` (güncellendi — görsel yaması)
- `quote.js` (**yeni dosya**)

Commit mesajı: `v0.6 — news görsel yaması + quote endpoint`

### Adım 3: `investor/` klasörünü oluştur + içeriği yükle (3 dosya)

Repo kökünde **Add file → Create new file**. Dosya adı kutusuna:

```
investor/index.html
```

yaz. Sonra hemen silsen de olur (bu sadece boş klasör oluşturmanın hilesi) — ama direkt **Upload** da yapabiliyorsan daha kolay: `Add file → Upload files` açtıktan sonra 3 dosyayı sürükle:

- `investor/index.html`
- `investor/investor.css`
- `investor/investor.js`

**Önemli:** GitHub'ın yükleme arayüzü klasörü tanıyor — eğer sürüklediğin dosyalar bilgisayarında `investor/` klasörünün içindeyse (ki öyle), klasör yapısı korunur. Yine de commit mesajı girince yüklenen dosya listesinde `investor/index.html`, `investor/investor.css`, `investor/investor.js` yazdığını doğrula.

Commit mesajı: `v0.6 — Investor modülü (portföy + rozet)`

### Adım 4: Vercel otomatik deploy

Son commit'ten **30-60 sn sonra** Vercel canlı. Dashboard → Functions listesinde artık **4 function** görmelisin:
- `api/news` ✓
- `api/blocklist` ✓
- `api/ticker` ✓
- `api/quote` ✓ **(yeni)**

---

## ✅ Canlıda Test Listesi

`pro-agents-v2.vercel.app`'i **Ctrl+F5** ile sıfırla, sonra:

### News tarafı (Paket 1)
1. Keyword olarak **altın** veya **Tüpraş** ekle → en az 8-10 kartta gerçek görsel çıksın. Özellikle Hürriyet, Bloomberg HT, Dünya, Reuters gibi büyük yayıncılarda yüzde 70+ isabet beklenir.
2. Görsel yoksa eski emojili placeholder devreye girer → kart asla "kırık resim" göstermesin.

### Investor tarafı (Paket 2)
3. Üst nav'daki **📊 Yatırım** linkine tıkla → `/investor/` açılsın.
4. **+ Pozisyon Ekle** → aşağıdakini dene:
   - Sembol: `THYAO.IS`, Adet: `100`, Alış: `250`, Tarih: bugün
   - Kaydet → portföy değeri hesaplansın, "🎯 İlk Pozisyon" rozeti açılsın (toast görmeli)
5. İkinci pozisyon: `AAPL`, 10 adet, 180 alış → "🧩 Çeşitlendirici" açılması için 3. sembol lazım. Bir tane daha ekle (ASELS.IS örn.) → rozet patlasın.
6. **↻ Tazele** → fiyatlar güncel gelsin, "Fiyat: x sn önce" etiketi yenilensin.
7. **Sil** butonuna bas → confirm diyaloğu çıksın, "Evet"e tıklayınca kart kaybolsun.
8. **⬇ Yedekle** → `.json` dosyası inmeli.
9. **₺ ↔ $** değiştir → rakamlar dönüşüm yapsın.
10. Sayfayı kapat, geri aç → portföyün yerinde dursun (localStorage).

### Geriye dönüş
11. Investor'daki "← Haberlere dön" linki → ana sayfaya döner, portföy kaybolmaz.

---

## 💰 Maliyet Durumu

| Kalem | Aylık | Not |
|---|---|---|
| Vercel Hobby | $0 | 100k function invocation, fazlasıyla yeter |
| Yahoo Finance v7/v8 | $0 | Resmi değil ama stabil, iki katmanlı fallback var |
| Google News RSS | $0 | Değişmedi |
| Claude API | **$0** | Hâlâ kullanılmıyor — $5 kredi el değmemiş |
| **Toplam v0.6** | **$0** | |

Investor tarafında **hiç backend DB yok** — her şey tarayıcında. Kullanıcı başka cihazda erişmek isterse JSON yedeği taşır. (Supabase → Aşama 3'te.)

---

## 🔮 Sıradaki Aşamalar

### Aşama 2-B (Claude AI) — hazır olduğunda
- Her habere 2 cümlelik Türkçe özet
- "yangın" gibi jenerik keyword'lerde alakasız filtreleme
- Investor için: Pozisyona günlük AI yorumu ("AAPL bugün +2% — genel piyasa düşüşünde ters yönde")

### Aşama 2-C (Investor genişletme)
- Manuel temettü kaydı → "💸 Temettü Toplayıcı" rozeti
- Pozisyon geçmiş grafiği (son 30 gün)
- Portföy dağılım pasta grafiği

### Aşama 3 (Supabase + Auth)
- Magic-link girişi (Studio şifresi ortadan kalkar)
- localStorage → Supabase senkronu
- Haftalık leaderboard + 1000 TL ödül mekanizması
- Investor verisi cihazlar arası

### Aşama 4 (Trader)
- İndikatör sinyalleri endpoint'i
- "Yatırım tavsiyesi değil" disclaimer'ı
- Kullanıcı yorumlarına like/dislike
- Doğrulanan trader için abonelik indirimi

---

**⚡ Pro Agents v0.6** — Burak © 2026
