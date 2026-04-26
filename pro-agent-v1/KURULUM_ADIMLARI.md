# 🚀 Pro Agent'i Canlıya Alma — Adım Adım Rehber

Bu rehber, hiç kod bilmeden **tamamen tarayıcından** yapacaksın. CMD açmana, program kurmana gerek yok. Sonunda Pro Agent'in kendi internet adresi olacak.

**Toplam süre:** 10-15 dakika.
**Gerekli:** GitHub + Vercel hesabın (zaten açtın).

---

## 1. Adım — GitHub'da Proje Klasörü (Repository) Aç

GitHub'daki bir "repository" (kısaca **repo**), dosyalarını koyduğun klasördür.

1. Tarayıcında **github.com/new** adresine git.
2. Karşına çıkan formu şöyle doldur:
   - **Repository name:** `pro-agent`
   - **Description (opsiyonel):** `Kişisel iş zekası platformu`
   - **Public / Private:** **Private** seç (sadece sen görürsün).
   - **Initialize this repository with:** Hiçbir kutucuğu işaretleme — hepsi boş kalsın.
3. Sağ alttaki yeşil **"Create repository"** butonuna bas.

✅ Açılan sayfada "Quick setup" yazısını göreceksin. Bu sayfayı kapatma, bir sonraki adımda lazım olacak.

---

## 2. Adım — Dosyaları GitHub'a Yükle (Sürükle-Bırak)

1. O aynı sayfada (pro-agent repo'nun boş ekranında), ortada şöyle bir yazı var:
   > "uploading an existing file"

   Bu yazıya tıkla.

2. Açılan sayfada büyük bir kutu var: **"Drag files here"**.
3. Bilgisayarında **"Pro Agent" klasörünü** aç, içindeki **pro-agent-v1** alt klasörünü aç.
4. İçinde 7 dosya var:
   - index.html
   - style.css
   - script.js
   - manifest.json
   - favicon.svg
   - icon-192.png
   - icon-512.png
   - README.md
   - KURULUM_ADIMLARI.md (bu dosya)

   **Hepsini seç** (Ctrl+A) ve **GitHub penceresindeki büyük kutuya sürükle**.

5. Dosyaların yüklendiğini görünce aşağı in. "Commit changes" başlığı altında:
   - İlk kutu: `Pro Agent v0.1 ilk yüklenme` yaz.
   - **"Commit changes"** yeşil butonuna bas.

✅ Birkaç saniye sonra tüm dosyaların listelendiği bir sayfa açılır. Tebrikler — kodların artık GitHub'da!

---

## 3. Adım — Vercel'e GitHub'ı Bağla (İlk sefer bir kerelik)

Bu adım sadece ilk defa yaparken gerekli. Sonraki değişikliklerde otomatik olacak.

1. **vercel.com** adresine git, hesabınla giriş yap.
2. Ekranın sağ üstünde **"Add New..."** → **"Project"** tıkla.
3. Karşına GitHub repo'larının listesi çıkar. Eğer çıkmazsa:
   - Üstteki **"Import Git Repository"** bölümünde **"Adjust GitHub App Permissions"** veya **"Install"** gibi bir link vardır.
   - Bu linke tıkla → GitHub sana "Vercel'e hangi repo'lara izin vereceksin?" diye sorar.
   - **"Only select repositories"** → **pro-agent** seç → **"Install"** veya **"Save"**.

4. Vercel ekranına geri döndüğünde **pro-agent** repo'sunu göreceksin. Yanındaki **"Import"** butonuna bas.

---

## 4. Adım — Vercel'de Deploy Et

1. "Configure Project" ekranına geldin.
2. **Hiçbir ayarı değiştirme.** Vercel otomatik olarak "bu statik HTML" diye anlayacak.
3. En altta **"Deploy"** butonuna bas.
4. Ekranda havai fişek gibi görsel animasyon başlar — 30-60 saniye sürer.

---

## 5. Adım — Canlıya Çıktı! 🎉

1. Deploy bittikten sonra "Congratulations" yazan bir ekran görürsün.
2. **"Visit"** butonuna veya sağ üstteki `pro-agent-xxxxx.vercel.app` linkine tıkla.
3. Pro Agent karşında açılır!

**İlk kontroller:**
- Üstte siyah bar ve turuncu ⚡ logo görüyor musun?
- Kur ticker'ı sağdan sola akıyor mu?
- Sol tarafta 7 anahtar kelime var mı?
- Ortada 8 haber kartı listeleniyor mu?
- Bir habere "☆" tıklayınca turuncu yıldız oluyor mu?

Hepsi tamam ise — **ilk prototip ayakta!**

---

## 📱 Telefonda Nasıl Açarım?

Sana bir üstteki vercel.app linki verdi ya, işte o link her cihazdan çalışır.

**Android (Chrome):**
1. Linki Chrome'da aç.
2. Sağ üstteki 3 nokta menüsüne bas.
3. **"Ana ekrana ekle"** veya **"Uygulama yükle"** seç.
4. Telefon ana ekranında Pro Agent ikonu belirir.

**iPhone (Safari):**
1. Linki Safari'de aç.
2. Alt ortadaki "paylaş" butonuna bas (kare + yukarı ok).
3. **"Ana Ekrana Ekle"** seç.

Artık telefonundan uygulama gibi açılıyor.

---

## 🔄 İleride Nasıl Değişiklik Yaparım?

Aşama 2'ye geçtiğimizde yeni/değişmiş dosyalar olacak. O zaman:

1. GitHub'daki **pro-agent** repo'sunu aç.
2. Üstte **"Add file"** → **"Upload files"** de.
3. Yeni dosyaları sürükle-bırak.
4. Alt kısımdaki "Commit changes" e bas.
5. Vercel otomatik olarak 30 saniye içinde yeni halini canlıya yayınlar.

**Sen sadece dosyayı değiştiriyorsun. Vercel her seferinde kendi kendine güncel halini servis ediyor.**

---

## 🆘 Takıldığın Noktada

Her adımda ekran görüntüsü alıp bana gönderebilirsin. Hata mesajı, tuhaf bir ekran, "butonu bulamadım" — hepsi kolay çözülür.

İşimiz **pro-agent-xxxxx.vercel.app** adresini alana kadar. O adres eline geçtiğinde bana yaz — Aşama 2'ye geçeriz.

---

**⚡ Pro Agent** — Burak © 2026
