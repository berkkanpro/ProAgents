# 🔄 Pro Agents v0.3 — Güncelleme Rehberi

Küçük bir dokunuş: Haber akışının üstüne **"Kart / Liste" görünüm butonu** ekledim. İsteyen kart şeklinde görür, isteyen alt alta liste şeklinde.

## ⚡ Değişen Dosyalar

Aşağıdaki **3 dosya** güncellendi:

- `index.html` — "Tümü" filtresinin soluna iki yeni buton eklendi: ▦ (kart) ve ☰ (liste)
- `style.css` — yeni buton stili + liste görünümü için yatay kart düzeni (görsel solda 200px, yazı sağda) eklendi. Mobilde liste görünümü de dikey kart gibi davranıyor (ekran dar çünkü)
- `script.js` — butona basınca haber akışının görünümünü değiştiren kod eklendi

Diğer dosyalar (manifest.json, favicon.svg, icon-192.png, icon-512.png, README.md, KURULUM_ADIMLARI.md, GUNCELLEME_v0.2.md) **değişmedi**.

## 📤 GitHub'a Yükleme — 4 Adım

Aynı v0.2'deki gibi, sadece bu sefer 3 dosya var:

1. **GitHub'daki repo'nu aç.** Tarayıcıda `github.com/berkkanpro/ProAgentsV-2` (veya senin repo adın ne ise).

2. Sağ üstte **"Add file" → "Upload files"** tıkla.

3. Büyük kutuya şu **3 dosyayı** sürükle bırak (Pro Agent → pro-agent-v1 klasöründen):
   - index.html
   - style.css
   - script.js

4. Alt kısma gel:
   - Mesaj kutusuna yaz: `v0.3 — Kart/Liste görünüm butonu eklendi`
   - Yeşil **"Commit changes"** butonuna bas.

## ⏱️ Bekle ve Kontrol Et

Vercel 30-60 saniye içinde kendi kendine canlıya alır. Sonra `pro-agents-v2.vercel.app` sayfanı **Ctrl + F5** ile tazele.

## ✅ Yeni Halinde Göreceklerin

- "Tümü / 🔴 Yüksek / 🟡 Orta / 🟢 Düşük / ⭐ Yıldızlı" filtrelerinin **solunda iki küçük buton**: ▦ ve ☰
- ▦ tıklayınca → alışık olduğun **kart görünümü** (şu anki hali)
- ☰ tıklayınca → **liste görünümü**: her haber tek satır, solda küçük görsel, sağda başlık + özet. Hızlıca taramak için ideal.
- Aktif olan buton turuncuya döner, diğeri gri kalır.
- Mobil telefonda liste görünümü de dikey kart gibi açılır (ekran dar çünkü iki sütun sıkıştırmanın anlamı yok).

## 🔮 Sırada Ne Var?

v0.3 canlı olunca haber bana yaz. Görünüm tarafı bu seviyede olgunlaştıktan sonra **Aşama 2**'ye geçiyoruz:

- **Gerçek haberler:** Google News RSS'den — yazdığın her keyword için canlı akış
- **Claude AI özet:** Her habere 2 cümlelik Türkçe özet
- **Gerçek görseller:** RSS'den gelen thumbnail'ler kartın üstünde
- **Otomatik yenileme:** 5-10 dk aralıklarla arka planda
- **Studio (admin) paneli:** `/studio` adresinde sadece senin göreceğin kontrol paneli

---

**⚡ Pro Agents** — Burak © 2026
