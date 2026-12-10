# Batan Ada: TikTok LIVE hayatta kalma oyunu

Yorum yazan izleyiciler küçülen bir adaya karakter olarak düşer. Gökten kayalar yağar ve son ayakta kalan kazanır.

| İzleyici hareketi | Oyundaki etkisi |
|---|---|
| Yorum | Adaya düşer (tur sürüyorsa sıradaki tura yazılır) |
| Beğeni | Karakter zıplar; havadayken kaya çarpmaz |
| Her 300 beğeni | Yayıncı kalabalığın ortasına DEV KAYA fırlatır |
| Hediye | Kalkan (1 darbe). 30+ elmaslık hediye: çift kalkan |
| Takip | Ekranda hoş geldin mesajı |

Yayıncı, oyun penceresi seçiliyken klavyeden **B** tuşuna basarak istediği an dev kaya atabilir.

---

## Yayıncı için kurulum (bir kerelik)

Gerekenler: Windows veya Mac bilgisayar, TikTok LIVE Studio (ya da OBS) ve LIVE yayın açabilen bir TikTok hesabı.

1. **Node.js kur:** https://nodejs.org adresinden "LTS" sürümünü indir ve kur. Kurulumda her şeyi varsayılan bırakabilirsin.
2. **Bu klasörü** zip'ten çıkar ve kalıcı bir yere koy, örneğin Masaüstü.

## Her yayında

1. **Önce TikTok LIVE yayınını başlat.** Program sadece açık bir yayına bağlanabilir.
2. **Klasördeki `BASLAT.bat` dosyasına çift tıkla** (Mac'te `baslat-mac.command`).
   - İlk seferde gerekli dosyaları indirir ve TikTok kullanıcı adını sorar. Adı **@ olmadan** yaz. Sonraki seferlerde bunu hatırlar.
   - Siyah pencerede `@kullaniciadi yayınına bağlandı` yazısını görmelisin. **Bu pencereyi yayın bitene kadar kapatma.**
   - Oyun tarayıcıda kendiliğinden açılır.
3. **Oyunu yayına ekle.** Bunun için iki yol var:
   - **LIVE Studio'da:** Kaynak ekle → **Link / Web sayfası** seçeneği varsa, adres olarak `http://localhost:3000/?live&overlay` gir.
   - **Bu seçenek yoksa:** Kaynak ekle → **Pencere yakalama** seç ve oyunun açık olduğu tarayıcı penceresini seç. Tarayıcıda F11'e basarak tam ekran yaparsan kenarlıklar görünmez.
4. Ekranda "Yorum yaz, adaya düş!" yazısı çıkar. En az 2 kişi yorum yazınca 15 saniyelik geri sayım başlar.

Oyun sayfasının altındaki durum satırı bağlantının çalışıp çalışmadığını gösterir. Overlay modunda gizlidir, kontrol etmek için adresi `?live` olarak (overlay olmadan) aç.

## Telefondan yayın (Mobil Oyun modu)

TikTok'un telefondaki **Mobil Oyun** LIVE modu telefon ekranını yayınlar. Oyunu telefonun tarayıcısında açarsan izleyiciler oyunu görür. Oyunun yorum ve beğenileri alabilmesi için programın yine bir bilgisayarda çalışması gerekir. Bilgisayardan yayın açmana gerek yok, sadece açık kalması yeterli.

1. Bilgisayarda `BASLAT.bat` dosyasını çalıştır. Siyah pencerede `Telefondan (aynı Wi-Fi'da): http://192.168.x.x:3000/?live&overlay` gibi bir satır görürsün.
2. Telefon **aynı Wi-Fi'a** bağlı olmalı. Telefonun tarayıcısında bu adresi aç (adresi pencerede yazdığı gibi gir).
3. TikTok'ta: **+ → LIVE → Mobil Oyun** seç ve **Yayına başla**'ya dokun. Ekran kaydı izni ver, sonra tarayıcıdaki oyuna geç.
4. Yayından önce: **Rahatsız Etmeyin** modunu aç (bildirimler yayında görünmesin) ve ekranın kendiliğinden kapanmasını engelle.

Adres telefonda açılmıyorsa: bilgisayarın güvenlik duvarı Node.js'e izin vermiyor olabilir. Windows sorduğunda "Özel ağlar"a izin ver.

## Bilgisayarsız: Render'da çalıştırma (sadece telefon)

Bu yöntemde program internette çalışır. Oyun sabit bir adresten açılır, bilgisayara gerek kalmaz. Kurulum bir kerelik, yaklaşık 15 dakika sürer.

### A) Dosyaları GitHub'a yükle
1. https://github.com adresinden ücretsiz hesap aç.
2. Sağ üstteki **+ → New repository** seç. İsim olarak `batan-ada` yaz, **Public** veya **Private** seçebilirsin. **Create repository** de.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla.
4. Zip'ten çıkardığın klasörün **içindekileri** sürükleyip bırak: `public` klasörü, `server.js`, `package.json` (diğer dosyalar da olabilir). `node_modules` klasörü varsa onu **yükleme**.
5. Aşağıdaki **Commit changes** düğmesine bas.

### B) Render'da yayına al
1. https://render.com adresinde **GitHub ile giriş yap** (Sign in with GitHub).
2. **New + → Web Service** seç, listeden `batan-ada` deposunu seç (görünmüyorsa "Configure GitHub" ile izin ver).
3. Ayarları şöyle doldur:
   - **Runtime / Language:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free
4. **Environment Variables** bölümüne ekle:
   - `TIKTOK_USERNAME` → arkadaşının TikTok kullanıcı adı (@ olmadan)
   - (gerekirse) `SIGN_API_KEY` → Euler Stream anahtarı
5. **Deploy Web Service** de. Birkaç dakika sonra üstte `https://batan-ada-xxxx.onrender.com` gibi bir adres çıkar.

### Tam ekran için (bir kerelik)
Tarayıcının adres çubuğu yayında görünmesin diye oyunu ana ekrana uygulama gibi ekle:
- **iPhone (Safari):** `https://batan-ada-xxxx.onrender.com/?live&overlay` adresini aç → alttaki **Paylaş** düğmesi → **Ana Ekrana Ekle**.
- **Android (Chrome):** aynı adresi aç → sağ üstteki **⋮** menüsü → **Ana ekrana ekle**.
Bundan sonra oyunu her zaman ana ekrandaki **Batan Ada** simgesinden aç. Adres çubuğu olmadan tam ekran açılır ve yayın sırasında ekranın kapanmasını da engeller.

### C) Her yayında
1. Yayından **1-2 dakika önce** telefonda `https://batan-ada-xxxx.onrender.com/?live&overlay` adresini aç. Ücretsiz sunucu boştayken uyur; ilk açılışta yaklaşık bir dakika "yükleniyor" sayfası görebilirsin, bu normal.
2. TikTok'ta **+ → LIVE → Mobil Oyun → Yayına başla**, sonra tarayıcıdaki oyuna geç. Program yayını 15 saniye içinde bulup bağlanır.
3. Oyun açık kaldığı sürece sunucuya dakikada bir sinyal gönderir, bu yüzden yayın sırasında sunucu uyumaz.

Bağlantıyı kontrol etmek için adresi `?live` ile (overlay olmadan) aç: altta durum satırı görünür. Render panelindeki **Logs** sekmesinde de `yayınına bağlandı` yazısını görebilirsin.

Kullanıcı adını değiştirmek için: Render → servis → **Environment** → `TIKTOK_USERNAME` değerini değiştir ve kaydet. Servis kendini yeniden başlatır.

**Bilinmesi gerekenler:** TikTok, bulut sunuculardan gelen bağlantıları bazen engelleyebiliyor. Logs'ta sürekli "Room ID" ya da "sign" hatası görürsen Euler Stream anahtarını `SIGN_API_KEY` olarak ekle. Yine olmazsa bilgisayarlı yönteme dön.

## Tur klipleri

Canlı modda (`?live`) oyun her turun son 15-30 saniyesini ve kazanan ekranını otomatik olarak kaydeder. Klipler sunucuya gönderilir ve MP4'e çevrilir.

- Klipleri görmek ve indirmek için herhangi bir tarayıcıda şu adresi aç: `https://batan-ada.onrender.com/klipler` (bilgisayarda çalıştırıyorsan `http://localhost:3000/klipler`).
- Her klibin altında **İndir** düğmesi var. İndirdiğin klibi TikTok'a normal video gibi yükle.
- **Render'da:** ücretsiz sunucu uyuyunca ya da yeniden başlayınca klipler silinir. Yayın bitince beğendiklerini hemen indir.
- **Bilgisayarda (BASLAT.bat):** klipler proje klasöründeki `klipler` klasöründe kalıcı olarak durur.
- En fazla 40 klip tutulur, eskiler kendiliğinden silinir (`CLIP_KEEP` ortam değişkeniyle değiştirilebilir).

## Bağlantı sorunları

- **"Bağlanamadı… Yayın açık mı?"** Yayın gerçekten açık mı ve kullanıcı adı doğru mu kontrol et. Kullanıcı adı yanlışsa klasördeki `kullanici.txt` dosyasını sil ve programı yeniden başlat.
- **İmza / kota / "sign" hatası:** [Euler Stream](https://www.eulerstream.com) sitesinden ücretsiz bir API anahtarı al. Sonra `BASLAT.bat` dosyasını Not Defteri ile aç ve `node server.js` satırından önce şu satırı ekle:
  `set SIGN_API_KEY=buraya_anahtar`
- **Daha önce çalışıyordu, birden çalışmıyor:** Klasörde terminal açıp `npm update` çalıştır. Bağlantı kütüphanesi resmi olmadığı için TikTok'taki değişikliklerden sonra güncelleme gerekebiliyor.
- **Bilgisayar uyarı verirse:** Windows "bilinmeyen uygulama" uyarısı gösterebilir. "Ek bilgi → Yine de çalıştır" seçebilirsin. Güvenlik duvarı sorarsa izin ver; program sadece kendi bilgisayarında çalışır.

## Ayarlar

Oyunun ayarları `public/index.html` dosyasındaki script'in en başında:

- `LOBBY`: turdan önce bekleme süresi (sn)
- `SHRINK`: adanın küçülme süresi (sn)
- `LIKE_GOAL`: dev kaya için gereken beğeni sayısı
- `MAXP`: en fazla oyuncu sayısı

## Kurallar

Hediyeler oyunda sadece görsel ve anında bir avantaj verir. Para karşılığı rastgele ödül ya da çekiliş yoktur. Bunu böyle tutman, TikTok LIVE kurallarıyla sorun yaşamaman için önemli.
