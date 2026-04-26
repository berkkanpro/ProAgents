# 🔄 Pro Agents v0.2 — Güncelleme Rehberi

Yeni güncellemede değiştirilen dosyaları GitHub'a yükleyeceksin. Vercel kendiliğinden 30-60 saniye içinde canlıya alacak.

## ⚡ Değişen Dosyalar

Aşağıdaki **4 dosya** güncellendi:

- `index.html` — marka "Pro Agents", ticker'dan Styrene/Silikon çıktı, kaynaklar paneli kaldırıldı, yenile butonu eklendi, keyword öneri butonları eklendi
- `style.css` — haber akışı grid kart düzenine çevrildi (2-3 sütun), kartlara görsel alanı eklendi
- `script.js` — varsayılan keyword'ler evrensele çevrildi (Tüpraş, altın, nadir toprak elementleri), haberler güncellendi, yenile butonu çalışıyor
- `manifest.json` — isim "Pro Agents" olarak güncellendi

Diğer dosyalar (favicon.svg, icon-192.png, icon-512.png, README.md, KURULUM_ADIMLARI.md) **değişmedi**. Onları tekrar yüklemene gerek yok.

## 📤 GitHub'a Yükleme — 4 Adım

1. **GitHub'daki repo'nu aç.** Tarayıcında git: `github.com/berkkanpro/ProAgentsV-2` (kendi repo adın ne ise).

2. **Sağ üstte "Add file" → "Upload files"** tıkla.

3. **Büyük kutuya 4 dosyayı sürükle bırak:**
   - Pro Agent klasöründen pro-agent-v1 klasörüne git
   - Şu 4 dosyayı seç:
     - index.html
     - style.css
     - script.js
     - manifest.json
   - Hepsini GitHub penceresindeki kutuya sürükle.

4. **Alt kısma gel:**
   - Mesaj kutusuna yaz: `v0.2 — Pro Agents güncellemesi (grid görünüm, ticker sade)`
   - Yeşil **"Commit changes"** butonuna bas.

## ⏱️ Bekle ve Kontrol Et

Vercel sayfana git — `vercel.com/dashboard` veya e-mail'ine gelen linkten. "Building..." yazısını göreceksin, 30-60 saniye sonra yeşil "Ready" olacak.

Sonra `pro-agents-v2.vercel.app` adresini tarayıcında **Ctrl + F5** ile tazele (cache temizlesin).

## ✅ Yeni Halinde Göreceklerin

- Üstte "Pro**Agents**" logosu (çoğul "s")
- Ticker'da sadece temel kurlar: USD/TRY, EUR/TRY, GBP/TRY, BIST 100, Brent, Altın (Ons + Gram), Gümüş
- Sol panelde artık "Aktif Kaynaklar" listesi yok
- Keyword panelinde "Örnek:" satırı var — tek tıkla öneri ekleyebiliyorsun (Tüpraş, nadir toprak elementleri, altın, AAPL, metal fiyatları)
- Haber akışı yan yana 2-3 kartlık grid şeklinde
- Her kartın üstünde görsel alanı (şimdilik degradeli placeholder + ilgili emoji; Aşama 2'de gerçek haber görselleri buraya gelecek)
- Her haberin sağ üstünde büyük yıldız butonu (karta girmeden direkt yıldızlıyor)
- Haber akışı başlığı yanında yenile butonu (↻) — tıklayınca dönüş animasyonu
- Haberler artık sektöre özel değil, evrensel (Tüpraş, Apple M5, bakır, Brent, BIST 100, nadir toprak, altın)

## 🔮 Sırada Ne Var? (Aşama 2 Planı)

Sen şu an v0.2'yi canlıya aldığında "görünüş" olgunlaştı demektir. Aşama 2'de **arka plan** devreye giriyor:

- **Gerçek haber çekme:** Google News RSS'den — yazdığın her keyword için (örn "nadir toprak elementleri") canlı haber akışı
- **Claude AI özet:** Her habere 2 cümlelik Türkçe özet
- **Haberdeki gerçek görseller:** RSS'den gelen thumbnail'ler kartın üst kısmında gösterilir
- **Otomatik yenileme:** Her 5-10 dakikada arka plan yeni haberleri kontrol eder
- **Studio (admin) planı başlangıcı:** /studio adresinde sadece senin görebileceğin bir panel — hangi keyword'ler popüler, hangi kaynaklar aktif, sistem ne öğreniyor

v0.2 ayakta kalır kalmaz bana yaz, Aşama 2'ye başlayalım.

---

**⚡ Pro Agents** — Burak © 2026
