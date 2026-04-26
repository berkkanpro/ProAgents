# 🚀 Pro Agents v0.4 — Güncelleme Rehberi (Büyük adım)

Bu güncelleme, "oyuncak" modundan "ciddi" moda geçiş. Artık **gerçek haberler** Google News'ten canlı akıyor, **yasaklı kelime** filtresi devrede, ve **Studio admin panelin** ilk hali canlı.

**Maliyet: $0** — Claude AI'yi şimdilik eklemedim (sen öyle istedin). Sıradaki sprintte hazır olduğunda $5 starter kredisiyle açarız.

---

## 🎁 v0.4'te Ne Var?

- ✅ **Gerçek Google News akışı** — her keyword için canlı haber (eskiden sahte 9 haber vardı, artık RSS'ten dinamik gelir)
- ✅ **Blocklist** — porno/küfür/uygunsuz kelimeler hem tarayıcıda hem sunucuda engelleniyor (68 kayıt + Studio'dan ek yapabilirsin)
- ✅ **Yıldız ve keyword'ler tarayıcıda kalıcı** — sayfa kapanıp açılsa gitmiyor (localStorage)
- ✅ **Studio paneli** — `/studio` adresinde (şifre: `burak2026`). İçinde: genel istatistikler, blocklist görüntüleme, RSS kaynak testi, kullanıcı keyword tablosu, hata log'ları
- ✅ **Haber başlıkları tıklanınca kaynağa gidiyor** — yeni sekmede açılır
- ✅ **RSS'den gerçek görsel** (varsa) — yoksa şık placeholder

---

## ⚡ Değişen / Yeni Dosyalar

### Değişenler (3 dosya)
- `index.html` — footer güncellendi (Studio linki + v0.4), sidebar sürüm metni güncellendi
- `style.css` — loading/spinner/error stilleri + Studio link stili eklendi
- `script.js` — büyük refactor: gerçek API'ye bağlandı, localStorage kalıcılık, blocklist kontrolü

### Yeniler (7 dosya)
- `package.json` (repo kökü) — Node sürümü pin (Vercel için)
- `api/news.js` — serverless function, Google News RSS çeker
- `api/_blocklist.js` — yasaklı kelime listesi (paylaşımlı modül)
- `api/blocklist.js` — Studio'ya blocklist'i gösteren endpoint
- `studio/index.html` — admin paneli HTML
- `studio/studio.css` — admin paneli stili
- `studio/studio.js` — admin paneli mantığı

### Değişmeyenler (yüklemene gerek yok)
`manifest.json`, `favicon.svg`, `icon-192.png`, `icon-512.png`, `README.md`, `KURULUM_ADIMLARI.md`, `GUNCELLEME_v0.2.md`, `GUNCELLEME_v0.3.md`

---

## 📤 GitHub'a Yükleme — Dikkatli Adımlar

### Adım 1: Önce değişen 3 dosyayı yükle (alıştığın gibi)

1. GitHub'daki repo'nu aç (`github.com/berkkanpro/ProAgentsV-2` veya senin adın).
2. Sağ üstte **"Add file" → "Upload files"**.
3. Büyük kutuya **şu 3 dosyayı** sürükle (Pro Agent → pro-agent-v1 klasöründen):
   - `index.html`
   - `style.css`
   - `script.js`
4. Commit mesajı: `v0.4 — canlı RSS + blocklist + studio iskeleti`
5. Yeşil **"Commit changes"** butonuna bas.

### Adım 2: `package.json`'u yükle (yeni dosya, kökten gider)

Aynı uploads sayfasına geri dön, bu sefer **sadece `package.json`**'u sürükle, commit et.

### Adım 3: `api` klasörünü yükle (yeni klasör)

**Dikkat — burası yeni:** Bir klasör oluşturman lazım.

GitHub'da iki yol var, sen kolayına bak:

**🌟 Yol A (drag-drop — tavsiye):**
1. Bilgisayarında `Pro Agent/pro-agent-v1/api` klasörünü aç.
2. GitHub'da **"Add file" → "Upload files"**'ı aç.
3. `api` klasörünün **kendisini** (klasörün üstündeki ikonu) sürükle kutuya. Chrome/Edge/Firefox klasörü olduğu gibi yüklüyor. İçindeki 3 dosya (news.js, _blocklist.js, blocklist.js) otomatik yolu korur: `api/news.js` olacak.
4. Commit et: `v0.4 — api folder (serverless)`

**Yol B (tek tek dosya — A olmazsa):**
1. GitHub'da repo kökünde **"Add file" → "Create new file"**.
2. Üstteki dosya adı kutusuna yaz: `api/news.js` (slash'ı yazar yazmaz GitHub `api` klasörünü otomatik yapar).
3. Aşağıdaki içerik kutusuna `Pro Agent/pro-agent-v1/api/news.js` dosyasının içeriğini yapıştır.
4. Commit et.
5. Aynı işlemi `api/_blocklist.js` ve `api/blocklist.js` için tekrarla.

### Adım 4: `studio` klasörünü yükle (yine yeni klasör)

Adım 3'tekiyle aynı yöntem. `studio` klasöründe 3 dosya var: `index.html`, `studio.css`, `studio.js`.

Yol A ile drag-drop veya Yol B ile tek tek (bu sefer dosya adı yazarken `studio/index.html`, `studio/studio.css`, `studio/studio.js`).

---

## ⏱️ Vercel Otomatik Deploy Olur

GitHub'a commit her attığında Vercel 30-60 sn içinde yeni sürümü canlıya alır. `api/` klasöründeki `.js` dosyaları **otomatik olarak serverless function** olarak deploy olur, ek ayar gerekmez.

### Deploy kontrolü

1. `vercel.com/dashboard` → projen → Deployments
2. En üstteki deployment'ta **Functions** sekmesine bak. `api/news`, `api/blocklist` görmelisin. Yeşil tikler varsa tamam.
3. Eğer "Build failed" yeşil değilse, "View Function Logs" deki hatayı bana gönder.

---

## ✅ Canlıda Neleri Test Et

`pro-agents-v2.vercel.app` (veya senin domain'in) adresini **Ctrl + F5** ile tazele, sonra:

1. **Haberler gerçek mi?** Varsayılan 3 keyword (Tüpraş, altın, nadir toprak elementleri) için gerçek Google News başlıkları gelsin. Kartların bazılarında gerçek görsel olmalı.
2. **Tıklama:** Bir haber başlığına tıkla → yeni sekmede kaynağa açılsın.
3. **Yenile:** Sağ üstteki ↻ butonuna bas → dönüş animasyonu + yeni haberler gelir.
4. **Blocklist:** Sol panelde "Yeni kelime ekle..." kutusuna `porno` yaz, Enter'a bas. Placeholder'a "⚠ Bu kelime iş kapsamı dışında." yazmalı, kelime eklenmemeli.
5. **Kalıcılık:** Bir haberi yıldızla ⭐. Sayfayı kapat, tekrar aç. Yıldız duruyor mu?
6. **Studio:** Footer'da **🛠 Studio** linkine tıkla. Şifre: `burak2026`. İçeride:
   - "Genel bakış"ta keyword sayın ve yıldızlı haberlerin gözüksün
   - "Yasaklı kelimeler"de 68 kelime listelensin (kırmızımsı chip'ler)
   - "Kaynak sağlığı"nda "Test et" → 200 OK ve örnek haberler
   - "Keyword izleri"nde senin keyword'lerin tablo olarak

---

## 🔐 Studio Şifresi — Nasıl Değiştiririm?

`studio/studio.js` dosyasının 6. satırında `PASSWORD_B64 = 'YnVyYWsyMDI2'` var. Yeni şifreyi base64'e çevirip yerine yaz:

Chrome dev console'da (F12):
```js
btoa('senin-yeni-sifren')   // çıktıyı kopyala
```

Çıktıyı `'...'` arasına yapıştır → commit → deploy. Bu geçici bir çözüm — **gerçek güvenlik Supabase magic-link ile Aşama 3'te gelecek**, o zaman bu kalkacak.

---

## 💰 Maliyet Durumu

| Kalem | Durum | Aylık |
|---|---|---|
| Vercel Hobby | Ücretsiz | $0 |
| Google News RSS | Ücretsiz | $0 |
| Claude API | **Yok** (v0.4'te atlandı) | $0 |
| **Toplam v0.4** |  | **$0** |

Vercel Hobby sınırları (aşman uzak):
- 100k function invocation / ay → Pro Agents'in hayatta böyle bir trafiği olmayacak
- 100 GB compute-hour → bizimki ms seviyesi, yıllarca yetecek

---

## 🔮 Sıradaki Sprint (Aşama 2-B)

Sen hazırım dediğinde:

1. **Claude AI 2 cümlelik özet** — her habere (gerektiğinde $5 starter kredisiyle)
2. **Marjinal haber filtresi** — "yangın" gibi jenerik keyword'lerde AI ile ilgisiz sonuçları ayıkla
3. **Supabase bağlantısı** — yıldızlar + blocklist + kullanıcı keyword sayımları sunucuda, gerçek login

---

**⚡ Pro Agents v0.4** — Burak © 2026
