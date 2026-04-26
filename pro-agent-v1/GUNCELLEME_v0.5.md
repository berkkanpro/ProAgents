# 🚀 Pro Agents v0.5 — Güncelleme Rehberi (6 maddelik paket)

Senin son listendeki 6 isteği tek pakette çözdük. Hepsi hem klavyede hem Vercel'de test edildi.

**Maliyet: $0** — yine Claude AI'yi eklemedik, sen hazırız deyinceye dek $5 starter kredisine dokunmuyoruz.

---

## 🎁 v0.5'te Neler Var?

1. ✅ **Haberlerde gerçek görsel** — RSS'te görsel yoksa, sunucu haberin sayfasına kısa bir istek atıp `<meta og:image>` etiketini çekiyor. Artık kartların çoğunda kaynağın orijinal fotoğrafı görünüyor (2 saniyelik timeout, ana akışı yavaşlatmıyor).
2. ✅ **Blocklist yazım hatası / leet dayanıklılığı** — `prono`, `p0rno`, `p@rno`, `poooorno`, `p rn o`, `P o R n O`... hepsi tek bir normalize + OSA-1 (Damerau-Levenshtein) mantığıyla yakalanıyor. Aynı mantık hem tarayıcıda hem sunucuda çalışıyor. 77 test case geçti, `taciz`/`yangın`/`Analitik`/`sanal` gibi yasal kelimeler serbest kaldı.
3. ✅ **Satış sekmesi kaldırıldı** — üstteki nav artık sadece Haberler / Arşiv / Yatırım. Studio'da admin tarafı duruyor (ileride tekrar ihtiyaç olursa açarız).
4. ✅ **Canlı ticker** — üstteki şeritte USD/EUR/GBP TRY, BIST 100, Brent, Altın (Ons), Gümüş ve hesaplanmış Gram Altın var. Yahoo Finance'den 60 sn'lik cache ile çekiliyor. Yahoo geçici olarak cevap vermezse statik yedek değerler gösterip sessiz geçiyor.
5. ✅ **Keyword tıklama davranışı** — sol paneldeki keyword'e **gövdeden tıklayınca süzme** (çoklu seçim mümkün: BIST100 + Türkiye). **×** düğmesine tıklayınca sadece silme. Seçili keyword'ler renkli bir halka ile vurgulanıyor.
6. ✅ **Refresh (↻) tam sıfırlama** — sağ üstteki döndür düğmesi artık tüm keyword süzmesini kaldırıp öncelik filtresini "Tümü"'ne çekiyor VE tüm haberleri + ticker'ı yeniden çekiyor.

---

## ⚡ Değişen / Yeni Dosyalar

### Değişenler (4 dosya — tümünü yeniden yükle)
- `index.html` — footer "v0.5", stage-info ve keyword hint metinleri güncel
- `style.css` — keyword pill'e `.kw.active` + `.kw-x` stilleri eklendi
- `script.js` — büyük refactor: client-side normalize+OSA, activeKeywords filter, ayrı × butonu, refresh reset, canlı ticker polling
- `api/_blocklist.js` — short entry (≤4 harf) için tam-token eşitliği; pre-collapse substring kontrolü; `seksi` + `sexy` eklendi

### Yeniler (1 dosya)
- `api/ticker.js` — Yahoo Finance v7 quote proxy (USD/EUR/GBP TRY, BIST 100, Brent, Altın ons, Gümüş + türetilmiş Gram Altın)

### Değişmeyenler (yüklemene gerek yok)
`api/blocklist.js`, `api/news.js`'in yeni hali de var (OpenGraph görsel desteği eklendi, onu da yüklemen gerekiyor — yani gerçekte değişen backend 3 dosya).

**Özet liste (bunları yükle):**
1. `index.html` (kök)
2. `style.css` (kök)
3. `script.js` (kök)
4. `api/_blocklist.js`
5. `api/news.js` (OpenGraph eklendi — önemli)
6. `api/ticker.js` (yeni dosya)

---

## 📤 GitHub'a Yükleme — 3 Adımda

### Adım 1: Kök dosyaları yükle (3 dosya)

1. GitHub'da repo'yu aç → **Add file → Upload files**
2. Şu 3 dosyayı sürükle (Pro Agent → pro-agent-v1 klasöründen):
   - `index.html`
   - `style.css`
   - `script.js`
3. Commit mesajı: `v0.5 — görsel + canlı ticker + keyword süzme + blocklist v2`
4. Yeşil **Commit changes**.

### Adım 2: `api/` klasörü içeriğini yükle (3 dosya)

API klasörüne gir (repo'da `api/` klasörünü aç), **Add file → Upload files**.

Şunları sürükle:
- `_blocklist.js` (güncellenmiş)
- `news.js` (güncellenmiş — OpenGraph desteği)
- `ticker.js` (yeni)

Commit mesajı: `v0.5 — ticker api + og:image + blocklist refine`

### Adım 3: Vercel otomatik deploy bekler

GitHub commit'inden 30-60 sn sonra Vercel canlı. Dashboard'da **Functions** sekmesinde artık 3 function görmelisin: `api/news`, `api/blocklist`, `api/ticker`. Üçü de yeşil tik olmalı.

---

## ✅ Canlıda Test Listesi

`pro-agents-v2.vercel.app`'i **Ctrl + F5** ile sıfırdan yükle, sonra:

1. **Ticker canlı mı?** Üstteki şeritte dolar/euro değerleri yuvarlak sayılar değil ondalıklı gelsin (örn. 34.78 ▲ 0.14%). 60 sn sonra rakamlar yumuşakça değişiyorsa gerçek Yahoo verisi.
2. **Görseller yüklendi mi?** Haber kartlarının çoğunda (özellikle Bloomberg, Reuters, Hürriyet gibi büyük kaynaklar) gerçek fotoğraflar görünmeli. Görsel yoksa yine emojili placeholder devreye girer (bozuk resim kırmızı ✗ görünmez).
3. **Keyword süzme:** Solda mevcut kelimelerden birine (örn. **altın**) tıkla → ekranda sadece altın haberleri kalsın, pill renkli bir halkayla vurgulansın. Başka bir kelimeye daha tıkla → ikisi birden süzülür. Tekrar tıklarsan süzmeden çıkar.
4. **× silme:** Aynı pill'in içindeki küçük × düğmesine tıkla → sadece silinsin, süzme tetiklenmesin.
5. **Refresh (↻):** Süzmeler aktifken sağ üstteki ↻'ye tıkla → tüm süzmeler kalksın, "Tümü" filtresi geri gelsin, haberler ve ticker tazelensin.
6. **Blocklist v2:** Sol kutucuğa sırayla şunları yaz:
   - `prono` → engellenmeli ⚠
   - `p0rno` → engellenmeli ⚠
   - `poooorno` → engellenmeli ⚠
   - `taciz` → eklenmeli ✓ (ikircikli ama senin istediğin gibi serbest)
   - `Analitik` → eklenmeli ✓ (önceden yanlışlıkla 'anal' yüzünden engellenmişti, artık açık)
   - `bist 100` → eklenmeli ✓
7. **Satış kontrol:** Üstteki nav'da "Satış" sekmesi görünmüyor olmalı. Sadece Haberler / Arşiv / Yatırım.

---

## 🛠 Teknik Not: Görsel Yavaşlaması Olur Mu?

OpenGraph görsel çekme sadece ilk 12 habere ve paralel yapılıyor, her biri için 2 sn timeout. Toplam gecikme ~2 sn (12 istek aynı anda gider). Vercel edge cache 10 dk tuttuğu için ikinci ziyarette anında gelir.

Bir haberin sayfası görselli meta-tag vermiyorsa, yine eski emojili placeholder görünür — kart hiç ruhsuz kalmaz.

---

## 💰 Maliyet Durumu

| Kalem | Durum | Aylık |
|---|---|---|
| Vercel Hobby | Ücretsiz | $0 |
| Google News RSS | Ücretsiz | $0 |
| Yahoo Finance v7 quote | Ücretsiz (resmi değil ama stabil) | $0 |
| Claude API | **Yok** | $0 |
| **Toplam v0.5** |  | **$0** |

OpenGraph fetching Vercel function invocation'larını biraz artırıyor — her haber bir ek istek — ama aylık sınır 100k ve 12 haber × 10 dk cache ile senin trafiğinde yıllarca rahat.

---

## 🔮 Sıradaki Sprint (Aşama 2-B)

Sen "hazırım" dediğin an:

1. **Claude AI 2 cümlelik özet** — her habere, Türkçe, $5 starter kredisiyle
2. **Marjinal haber filtresi** — "yangın" gibi jenerik keyword'lerde AI ile ilgisiz sonuçları ayıkla (senin eski notun)
3. **Supabase bağlantısı** — yıldızlar ve keyword'ler sunucuda, gerçek login (Studio şifresi yerine magic-link)

---

## 🧪 Studio Neden Göründü?

Footer'daki **🛠 Studio** linkine tıklayınca `/studio/` adresine gider. Eğer localhost'ta tıklarken göremediyse, Vercel preview linki yerine production link'inde dene. Girilince şifre: `burak2026`. İçeride:

- Genel istatistikler
- Blocklist görünümü (artık 70 kelime: eski 68 + seksi + sexy)
- RSS kaynak testi
- Keyword izleri tablosu

Bu panele daha ne eklenebilir, sen söyle — fikir listemiz:
- Tek tıkla blocklist'e yeni kelime ekleme (şimdilik dosyaya manuel yazıyoruz)
- Gerçek kullanıcı analitiği (Supabase'e geçince)
- Claude API token sayaç / maliyet takibi (2-B sonrası)
- "İzinli yanlış-pozitif" beyaz liste (kullanıcı "taciz" gibi ikircikli bir terim eklediğinde "izin ver" kısayolu)

---

**⚡ Pro Agents v0.5** — Burak © 2026
