# 🚀 Pro Agents Investor v0.7 — Yükleme Rehberi

**Tarih:** 25 Nisan 2026
**Önceki sürüm:** v0.6 (kart tabanlı portföy + login yok)
**Bu sürümde:** Login gate, AL/SAT işlem modeli, satır tablosu, hareketler geçmişi, sembol autocomplete

---

## 🎁 Kullanıcı için ne değişti?

### 1. 🔐 Üye girişi (login gate)
- `investor/` klasörüne giren herkes önce **login.html**'e yönlendirilir.
- Beta hesabı: `burak@proagents.com.tr` / `burak2026` (alternatif: kullanıcı adı `burak` veya `burakberkkan@gmail.com`).
- 7 gün boyunca otomatik girişli kalır (localStorage token).
- "Şifremi unuttum" + "Üye Ol" butonları → **404 "henüz açılmadık"** modalı (beta uyarısı).
- Header'da **kullanıcı çipi** (avatar + isim + ⏻ çıkış butonu).
- Arkadaşlarına haber linkini paylaşırsan portföyünü kimse göremez.

### 2. 💼 AL ↔ SAT işlemleri
- Pozisyon ekle → **+ ALIŞ** veya **− SATIŞ** seçimi.
- Modalda yeşil/kırmızı segment toggle.
- Aynı sembolden çoklu alış: ortalama maliyet **ağırlıklı ortalama**la güncellenir.
- Satınca: pozisyon adetinden düşülür, **gerçekleşen K/Z** hesaplanır.
- Tamamı satılınca pozisyon otomatik kapanır.
- Modal canlı önizleme: "TUPRS Satış: 30 lot × 280₺ = 8.400₺ • Mevcut: 65 lot — Satıştan sonra: 35 lot"

### 3. 🧠 Sembol autocomplete (.IS gizli)
- Input'a yazmaya başla → katalog dropdown açılır.
- TUPRS yazınca → "**TUPRS** — Tüpraş — BIST" gösterilir.
- Seçince input'ta **TUPRS** kalır, ama arka planda **TUPRS.IS** olarak saklanır.
- ⬇/⬆ + Enter ile klavyeden seçim.
- Katalogda: ~57 BIST + 30 ABD + 8 kripto.
- Liste dışı sembol de yazabilirsin (örn: `SOMET.IS`) — yine çalışır.

### 4. 📋 Satır tablosu pozisyonlar
- Eski kart düzeni → **tablo** (Sembol | Adet | Maliyet | Anlık | Değer | K/Z | Günlük | Tutuyor | İşlem).
- Her satırda **+ Al** ve **− Sat** butonları (o pozisyona özel).
- Mobilde yatay scroll.

### 5. 📜 Hareketler sekmesi (yeni)
- Pozisyonların altında **tüm işlemler** kronolojik liste.
- Tarih filtresi: **1 AY / 3 AY / 6 AY / TÜMÜ**.
- AL = yeşil, SAT = kırmızı badge.
- Notlar görünür ("1Q raporu sonrası" vs.).
- × ile tek tek silebilirsin (pozisyon yeniden hesaplanır).

### 6. 💸 Gerçekleşen K/Z kartı
- Portföy özetinde **4. kart** olarak eklendi.
- Tüm satışlardan toplam realize edilmiş kâr/zarar (TRY veya USD).
- Yeni rozet: **Gerçekleşen Kâr** 🏦.

---

## 📦 Eski v0.6 verisi ne olur?

**Otomatik göç var.** Eğer daha önce v0.6 ile pozisyon eklediysen:
- Sayfa açıldığında her eski pozisyon → "**ALIŞ trade'i**" olarak hareketler geçmişine taşınır.
- Pozisyon listesi ve K/Z aynen görünmeye devam eder.
- Bir kerelik "🔄 Eski pozisyonlar taşındı" toast'u görürsün.
- Hareketlerde notu **(v0.6 göç)** olarak kaydedilir → ayırt etmek kolay.

**Veri kaybı yok.** Yine de yükleme öncesi `⬇ Yedekle` butonundan JSON yedek almanı öneriyorum.

---

## 📂 GitHub'a yüklenecek dosyalar

Aşağıdaki **5 dosya yeni veya değişti**:

| Dosya | Durum | Açıklama |
|---|---|---|
| `investor/index.html` | ✏️ değişti | Login guard, kullanıcı çipi, kind toggle, autocomplete, tablolar |
| `investor/investor.js` | 🔄 baştan yazıldı | Trade modeli, autocomplete, derived positions, göç |
| `investor/investor.css` | 🔄 baştan yazıldı | Tablo, autocomplete dropdown, kind toggle, user chip |
| `investor/login.html` | ✨ YENİ | Email/şifre formu + 404 modal |
| `investor/login.js` | ✨ YENİ | Hardcoded beta hesap + token üretimi |
| `investor/symbols.js` | ✨ YENİ | BIST/ABD/Kripto sembol kataloğu (~95 sembol) |

> **Not:** `api/news.js` ve `api/quote.js` v0.6'dan değişmedi — bunları tekrar yüklemen gerekmiyor.

---

## 🪜 Adım adım GitHub yükleme

### Yöntem A: GitHub web arayüzü (en kolay)

1. **github.com** → repo'na gir → `investor/` klasörü
2. **"Add file" → "Upload files"**
3. Bilgisayardan şu 6 dosyayı sürükle-bırak:
   - `investor/index.html`
   - `investor/investor.js`
   - `investor/investor.css`
   - `investor/login.html` ← **yeni**
   - `investor/login.js` ← **yeni**
   - `investor/symbols.js` ← **yeni**
4. Commit mesajı: `feat(investor): v0.7 — login + AL/SAT + tablo + autocomplete`
5. **"Commit changes"**
6. ⏳ ~30 sn bekle → Vercel otomatik deploy edecek.
7. Tarayıcıdan `https://senin-domain.vercel.app/investor/` aç → login.html'e yönleniyor olmalı.

### Yöntem B: Git CLI

```bash
cd pro-agent-v1
git add investor/index.html investor/investor.js investor/investor.css \
        investor/login.html investor/login.js investor/symbols.js \
        GUNCELLEME_v0.7.md
git commit -m "feat(investor): v0.7 — login + AL/SAT + tablo + autocomplete"
git push origin main
```

---

## ✅ Yükleme sonrası test listesi

1. `https://senin-domain.vercel.app/investor/` → **login.html'e yönlenmeli** (boş tab'da bile).
2. `burak@proagents.com.tr` / `burak2026` ile giriş → portföy açılmalı.
3. Header sağda **B** avatarı + "Burak" + ⏻ çıkış butonu görmeli.
4. **+ Alış Ekle** → input'a `TUPR` yaz → autocomplete'te "TUPRS — Tüpraş — BIST" çıkmalı.
5. Seç → input "**TUPRS**" gözükür (`.IS` yok). 100 lot × 250₺ kaydet.
6. Yeniden + Alış → bu sefer satır butonu **"+ Al"** ile aç → 50 lot × 280₺.
7. Pozisyon tek satır görünmeli, ortalama maliyet **~260₺** civarında.
8. **− Satış** → 60 lot × 290₺ → "Mevcut: 150 lot — Satıştan sonra: 90 lot" preview'i çıkmalı.
9. Hareketler tablosunda 3 işlem görünmeli (1 SAT + 2 AL).
10. **Gerçekleşen** kartı: ~+1.800₺ artıda olmalı (60 × (290-260)).
11. Tarih filtresi **3 AY / 6 AY / TÜMÜ** → çalışmalı.
12. ⏻ → onay sonrası login.html'e dönmeli.
13. 7 gün sonra otomatik token sona erip yeniden login isteyecek (test için tarihi ileri sar).

---

## 🐛 Eğer çalışmazsa

| Belirti | Çözüm |
|---|---|
| `investor/` direkt portföyü gösteriyor (login'e gitmiyor) | Eski tab'ı kapat, yeni inkognito sekmesinde aç. localStorage'da eski token olmamalı. |
| Autocomplete açılmıyor | `symbols.js` yüklenmiş mi? F12 → Network → `symbols.js` 200 dönüyor mu kontrol et. |
| "Bu hesap kayıtlı değil" hatası | E-posta küçük harfle yaz: `burak@proagents.com.tr`. Boşluk olmamalı. |
| Eski pozisyonlar gözükmüyor | F12 → Console → "Eski pozisyonlar taşındı" mesajı çıkmış mı? Çıkmadıysa Application → Local Storage → `proagents.investor.v1` anahtarına bak. |
| Modal'da "Sembol geçersiz" diyor | Liste dışı sembol için tüm Yahoo formatında yaz: `XYZ.IS` veya `XYZ`. Boşluk yok. |

---

## 🧭 Sırada ne var? (v0.8 planı)

- 🏆 **Hiyerarşik rozet sistemi**: Acemi → Öğrenen → Bilir Kişi → Uzman → Kapitalist (görev tabanlı).
- 🔁 **Tekrarlı görevler**: Haftalık yatırım × 4 hafta = aylık yatırım rozeti.
- 🔔 **Ödül bildirimleri** (push-style toast).
- 🖼️ **Haber görselleri**: news.js v0.7 debug çıktısına göre kalıcı çözüm.
- 🤖 **AI özet entegrasyonu**: Claude API ile haber özetleri.

---

🎉 **Hayırlı olsun!** v0.7 büyük bir adım: tek kullanıcılı kapalı beta artık çok daha gerçek bir ürüne benziyor.
