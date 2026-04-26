# 🚀 Pro Agents v0.8 — Yükleme Rehberi

**Tarih:** 25 Nisan 2026
**Önceki sürüm:** v0.7 (login + AL/SAT işlem modeli + autocomplete + tablo)
**Bu sürümde:** Haber görsel kalıcı çözüm, ProStudio dropdown, Borsa sayfası (Arşiv yerine), api/history endpoint

---

## 🎁 Kullanıcı için ne değişti?

### 1. 📰 Haber görsellerinde kesin çözüm
- Artık **her haberin görseli olur**. RSS'ten gerçek görsel gelirse onu gösteririz.
- Gelmediği zaman **kaynak markalı bir kart** çıkar:
  - Üstte yayıncının küçük favicon'u (Google'ın favicon servisinden, %100 başarılı).
  - Ortada konuya uygun emoji (📰 / 💰 / 🏭 vb.)
  - Altta yayıncı adı kapital harflerle ("HÜRRİYET", "BLOOMBERG HT" gibi).
  - Arka planda yayıncıya özel canlı bir gradient.
- Bunun avantajı: Türk yayıncıları Vercel sunucu IP'lerini sık reddediyor (botlar buradan geçiyor sanıyorlar). Eskiden bu yüzden görseller gelmiyordu. Şimdi gelse de gelmese de **kart hiçbir zaman çıplak görünmüyor.**
- "Debug url'sini aç bana" dememe artık gerek yok — sorun zaten çözüldü.

### 2. 👤 ProStudio dropdown'u (Investor sağ üst)
- Investor sayfasında sağ üstteki "**Burak**" yazısına tıkla.
- Aşağıda küçük bir pencere açılır:
  - 🛠 **ProStudio** → admin paneline direkt giriş.
  - 📰 **Haberler** → ana sayfaya dön.
  - ⏻ **Çıkış Yap** → e-mailini gösterir, onaylayınca login'e döner.
- Eski ⏻ butonu hâlâ orada — hızlı çıkış için.
- Caret oku (▾) menü açıkken döner, kapalıyken aşağı bakar.

### 3. 📈 Borsa sayfası (Arşiv yerine geldi)
- Ana navigasyondaki **Arşiv** kaldırıldı, yerine **Borsa** geldi.
- URL: `/borsa/`
- **Üstte 3 mini grafik** (varsayılan: Dolar/TL, BTC, AAPL):
  - Her grafiğin başlığına tıkla → küçük bir arama kutusu açılır.
  - Sembol yaz veya popüler listeden seç → grafik anında değişir.
  - 1A / 3A / 6A / 1Y / 5Y aralık butonlarıyla zaman penceresini değiştirebilirsin.
  - Yeşil çizgi = yükseliş, kırmızı = düşüş, gradyanlı dolgu.
  - **Seçimin tarayıcına kaydedilir** → yarın aynı sayfayı açtığında 3 grafik son seçtiğin sembollerle gelir.
- **Aşağıda gruplu tablolar** (Burak'ın kısıtlamasına göre, abidik gubidik yok):
  - **Döviz**: USD/TRY, EUR/TRY, GBP/TRY, EUR/USD
  - **Emtia**: Altın (Ons), Gümüş (Ons), Platin (Ons), Brent Petrol
  - **Altın (TL)**: Gram, Çeyrek (1.75gr), Yarım (3.50gr), Tam Cumhuriyet (7.00gr)
  - **ABD Borsa**: S&P 500, Nasdaq, Dow Jones
  - **Kripto**: BTC, ETH, BNB, Ripple (XRP) — sadece bu 4'ü
  - **TR Borsa**: BIST 100 endeksi + 56 BIST hissesi (Investor'daki katalogla senkron)
- Tablolarda her satır: sembol/isim, anlık fiyat, % değişim (yeşil/kırmızı).
- Altın TL varyasyonları otomatik hesaplanır:
  - Formül: `(Ons Altın USD ÷ 31.1035) × USD/TRY × gram-ağırlığı`
  - Yani Yahoo'da "Çeyrek Altın" diye sembol yok ama biz dakikalık değeri hesaplıyoruz.

### 4. 💾 Verilerin kalıcılığı (önemli)
- Investor portföyün, anahtar kelimelerin, Borsa grafik seçimlerin, login token'ın — **hepsi senin tarayıcında saklanıyor**.
- Bu demektir ki:
  - **Aynı bilgisayar + aynı tarayıcı** → her şey yerli yerinde, oturum açılı kalır.
  - **Başka bilgisayardan giriş yapsan** → portföy boş gelir (çünkü o tarayıcının kendi hafızası).
  - **Inkognito sekme** → her şey sıfır.
- "Yedekle" butonuyla JSON olarak indirebilirsin → istediğinde geri yükle.
- **Sonraki adım (v0.9 - v1.0):** Supabase ile bulut senkronizasyonu — her cihazdan girince aynı portföyü göreceksin. Şu an zero-budget prototip aşamasındayız, Supabase free tier'da kalacak.

---

## 📂 GitHub'a yüklenecek dosyalar

### ✨ YENİ (5 dosya)
| Dosya | Açıklama |
|---|---|
| `borsa/index.html` | Borsa sayfası HTML iskeleti |
| `borsa/borsa.css` | Borsa stilleri (mini grafik kartları, gruplu tablolar) |
| `borsa/borsa.js` | Grafik mantığı, autocomplete, fiyat tabloları, türetilmiş altın |
| `borsa/borsa-symbols.js` | Borsa sembol kataloğu (~70 sembol — kısıtlı) |
| `api/history.js` | Yahoo v8 chart endpoint (geçmiş veri) |

### ✏️ DEĞİŞTİ (6 dosya)
| Dosya | Ne değişti |
|---|---|
| `index.html` | Nav: Arşiv → Borsa (data-tab + ikon + YENİ rozeti) |
| `script.js` | Haber kartı: yeni `placeholderHtml` (favicon + emoji + kaynak adı), `buildFaviconUrl()` helper |
| `style.css` | `.news-img-placeholder` flex-column layout, `.src-favicon`, `.ph-emoji`, `.ph-source`, daha canlı gradyanlar; list-view için ufaltılmış varyantlar |
| `investor/index.html` | User chip: `userChipMain` butonu + `userDropdown` menüsü (ProStudio + Haberler + Çıkış) |
| `investor/investor.js` | `bindUserDropdown()`, dropdown event handler, e-mail gösterimi |
| `investor/investor.css` | `.user-chip-main`, `.user-caret`, `.user-dropdown` ve `.user-drop-item` blokları |

> **Not:** `api/news.js`, `api/quote.js`, `api/ticker.js`, `api/_blocklist.js` v0.7'den değişmedi — bunları tekrar yüklemen gerekmiyor.

---

## 🪜 Adım adım GitHub yükleme

### Yöntem A: GitHub web arayüzü (en kolay)

1. **github.com** → repo → **"Add file" → "Upload files"**
2. **Yeni klasör (`borsa/`) için**: bilgisayarda `borsa/` klasörünü olduğu gibi sürükle, içinde 4 dosya gelsin:
   - `borsa/index.html`
   - `borsa/borsa.css`
   - `borsa/borsa.js`
   - `borsa/borsa-symbols.js`
3. **`api/history.js`** dosyasını da yükle (mevcut `api/` klasörüne).
4. **Değişen dosyaları** sürükle:
   - `index.html` (kök)
   - `script.js`
   - `style.css`
   - `investor/index.html`
   - `investor/investor.js`
   - `investor/investor.css`
   - `GUNCELLEME_v0.8.md`
5. Commit mesajı: `feat: v0.8 — borsa sayfası + prostudio dropdown + haber görsel kalıcı çözüm`
6. **"Commit changes"** → ~30 sn bekle, Vercel deploy eder.

### Yöntem B: Git CLI

```bash
cd pro-agent-v1
git add borsa/ api/history.js \
        index.html script.js style.css \
        investor/index.html investor/investor.js investor/investor.css \
        GUNCELLEME_v0.8.md
git commit -m "feat: v0.8 — borsa sayfası + prostudio dropdown + haber görsel kalıcı çözüm"
git push origin main
```

---

## ✅ Yükleme sonrası test listesi

### Haberler sayfası (ana sayfa)
1. Ana sayfayı aç → her haber kartında ya gerçek görsel ya da **kaynak-markalı placeholder** olmalı (favicon + emoji + yayıncı adı).
2. Üstteki nav: "Haberler", "**Borsa** YENİ", "Yatırım" görünmeli — Arşiv olmamalı.
3. Borsa'ya tıkla → `/borsa/` sayfası açılmalı.

### Borsa sayfası
4. 3 mini grafik gözükmeli (USD/TRY, BTC, AAPL).
5. Bir grafiğin başlığına (örn. "USDTRY ▾") tıkla → arama kutusu açılmalı.
6. "TUPRS" yaz → listede çıkmalı, tıkla → grafik TUPRS'a dönmeli.
7. **3A** butonuna tıkla → grafik 3 ay aralığa dönmeli.
8. Sayfayı kapat-aç → grafik seçimlerin korunmalı.
9. Aşağıdaki tablolarda **Çeyrek Altın** satırını gör → değer ~3000-4000₺ aralığında olmalı (XAUUSD × USDTRY ÷ 31.1 × 1.75).
10. **Kripto** tablosunda sadece BTC/ETH/BNB/XRP olmalı — Solana/Cardano vb. yok.
11. **TR Borsa** tablosunda 50+ hisse + BIST 100 endeksi olmalı.

### Investor (login sonrası)
12. Login ol → sağ üstte **Burak ▾** chip'i.
13. **Burak** yazısına tıkla → dropdown açılmalı (ProStudio + Haberler + Çıkış Yap).
14. **ProStudio** → `/studio/` panelinin açılmalı.
15. **Çıkış Yap** → e-mailin görünmeli, onayla → login.html'e dönmeli.
16. ⏻ butonu hâlâ tek tıkla çıkış için aktif olmalı.

---

## 🐛 Eğer çalışmazsa

| Belirti | Çözüm |
|---|---|
| Borsa sayfası 404 | `borsa/` klasörü ve içindeki 4 dosya doğru yola yüklendi mi? Vercel deploy log'unda 404 var mı? |
| Grafikler boş | F12 → Network → `/api/history` çağrısı 200 mi? Yoksa Yahoo IP banı yapmış olabilir (nadir). |
| Çeyrek Altın "—" | `GC=F` ve `USDTRY=X` quote'u gelmemiş demektir. Tablo 60 sn'de yenilenir, biraz bekle. |
| Chart.js yüklenmiyor | Sayfa Cloudflare CDN'i bloke etmiş olabilir → AdBlock'u kapat, sekmeyi yenile. |
| Dropdown menü açılmıyor | Eski sekmede kalmış olabilirsin. F5 ile yenile veya Ctrl+Shift+R (sert yenile). |
| Haber görseli placeholder gelmedi | Tarayıcı önbelleği. Ctrl+Shift+R yap. |

---

## 🧠 Teknik detaylar (merak edersen)

### Görsel placeholder mantığı
- `script.js`'te `buildFaviconUrl(link, source)` fonksiyonu Google'ın `s2/favicons` API'sini kullanır. Bu Google servisi neredeyse hiç başarısız olmaz.
- Render sırası: önce gerçek görsel denenir (`<img class="news-img-real">`), bu yüklenmezse `onerror` ile placeholder otomatik girer.
- Gradyanlar 5 farklı (g1-g5), kart sırasına göre döner.

### Borsa veri akışı
- Mini grafik: `/api/history?symbol=XXX&range=1mo&interval=1d` → Yahoo v8 chart → `points[{t, c}]` array.
- Türetilmiş altın grafikleri: GC=F + USDTRY=X paralel çekilir, timestamp eşleşmesiyle birleştirilir.
- Tablo fiyatları: `/api/quote?symbols=AAPL,MSFT,...` 40 sembol/parça halinde gönderilir, 60 sn'de yenilenir.

### Veri kalıcılığı (özet)
- localStorage anahtarları:
  - `proagents.investor.v1` → portföy state (trades + badges + cache)
  - `proagents.investor.auth` → login token (7 gün)
  - `proagents.borsa.charts` → 3 grafik seçimi
  - `proagents.keywords` → ana sayfa anahtar kelimeler
  - `proagents.news.starred` → yıldızlı haberler
- v0.9 hedefi: Supabase free tier ile cloud sync (her cihazdan aynı veri).

---

## 🧭 Sırada ne var? (v0.9 planı)

- ☁️ **Supabase entegrasyonu**: Cloud sync + multi-device.
- 🏆 **Hiyerarşik rozet sistemi**: Acemi → Öğrenen → Bilir Kişi → Uzman → Kapitalist.
- 🔔 **Push-style toast bildirimleri** (rozet kazandığında, fiyat alarmında).
- 🤖 **Claude AI özet entegrasyonu**: Haber kartlarında 2 cümlelik özet.
- 📊 **Borsa: arama + favori sembol marker'ları** (tabloda kalp ikonu).

---

🎉 **Hayırlı olsun!** v0.8'le birlikte 3 sayfalı bir platform halini aldı: Haberler / Borsa / Yatırım. Veri kalıcılığı netleşti, görsel sorunu kapanıyor, admin paneline direkt erişim var.
