# Bilgiç

Reklamsız Android bilgi yarışması. Açık ve koyu tema. 21 kategori, 659 soru.

## İndir

**[bilgic.apk](https://github.com/abdurrahmanayd1n/bilgic/releases/latest/download/bilgic.apk)** (Android 8 ve üstü)

Dosyayı telefonda aç. Android sorarsa tarayıcına "bilinmeyen uygulama yükleme" izni ver.

## Modlar

- **Tek başına:** Canın bitene kadar, 20 saniyelik sorular ve üç joker.
- **Online yarış:** Gerçek rakiplerle 1'e 1 ya da 5'li; emoji tepki, rövanş ve ortak sıralama.
- **Arkadaş odası:** 4 haneli kodla 2-10 kişi, herkes kendi telefonundan.
- **Botla yarış:** 1'e 1 ya da 5'li, internetsiz.
- **Tek telefonda oda:** 2-10 kişi, sırayla.
- **Etkinlikler:** Her gün üç yeni konu, süre sınırı yok.

Online modların sunucusu henüz açılmadı, uygulamada "Yakında" görünür. Açılınca online oynarken adın, avatarın ve puanın sunucuya gider ve diğer oyunculara görünür; kalan ilerleme telefonda saklanır.

## Geliştirme

Oyun `web/` içinde düz HTML, CSS ve JavaScript'tir; `android/` onu WebView ile paketler.

```
node test.js            # soru bankası ve oyun mantığı kontrolü
node sunucu/test.js     # online sunucu kontrolü
node sunucu/sunucu.js   # http://localhost:8765, oyun tarayıcıda da açılır
node ses/paketle.js     # ses/*.mp3 değişince (ffmpeg)
bash android/build.sh   # APK (Windows, Git Bash, Android SDK 35, build-tools 36.1.0, JDK)
bash android/build.sh play   # Google Play paketi (AAB), kendini güncellemez
```

Yeni sürüm: `AndroidManifest.xml` ve `surum.json` içindeki sürümü artır, APK'yı GitHub sürümüne `bilgic.apk` adıyla ekle, **sonra** `surum.json`'ı `main`'e gönder. Uygulama açılışta bu dosyaya bakıp güncellemeyi sorar.

Sunucu kurulumu: [sunucu/kur.sh](sunucu/kur.sh). APK'nın bağlanacağı adres: [web/ayar.js](web/ayar.js).

Ses efektleri ElevenLabs ile üretildi. Bağımsız bir projedir; herhangi bir yayın kuruluşuyla bağlantısı yoktur.
